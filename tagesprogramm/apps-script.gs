/**
 * Datenquelle für die App «Tagesprogramm» (https://doivil.github.io/apps/tagesprogramm/).
 *
 * Liefert
 *  - rows: das Blatt «Baustellen» der Tabelle TAGESPROGRAMM bis zum Abschnitt «Abklärungen (ALLE)»,
 *    Spalten A–K, ohne Telefonnummern und E-Mail-Adressen;
 *  - spez: die Zeilen des Abschnitts «Spezielles/Weiterbildungen/Schulungen» (gleich bereinigt);
 *  - ferien: aus den Ferienlisten (Excel im Drive) die Feiertage und, nur für Personen der Equipen,
 *    Ferien (hellblau) und Schule (violett) im Zeitraum von 5 Wochen zurück bis 13 Monate voraus.
 * Gelesen werden alle Dateien; geschrieben wird nur eines: visierte Absenzmeldungen (Visum LD) werden
 * einmalig in die Spalte «Absenzen» der passenden Equipe im Tagesprogramm eingetragen und in der
 * Antworten-Tabelle in Spalte M als «übertragen» vermerkt.
 * Bereitgestellt als Web-App (Ausführen als: Ich · Zugriff: Jeder).
 */
const SHEET_ID = '1D7_bevvPjkK4LbNuYi120CjII8s0nmu4qiAcg4qyJWk';
const SHEET_NAME = 'Baustellen';

// Ferienlisten pro Jahr (Datei-ID). Fehlt ein Jahr, wird im Drive nach «Pikettliste_<Jahr>» gesucht.
const FERIEN_FILES = {
  2026: '1La5p-WBC-DCb3CTgIsjVDaO7yO9BxSwl',
  2027: '12Peu1ji-qT_jWUWiQ3HxqMMikK05gZ0z',
};
// Eindeutige Zuordnung, wo ein Name in den Equipen mehrdeutig ist
const ALIAS = {
  fernando: 'Da Silva Ribeiro Fernando Manuel',
  jose: 'Da Costa Carneiro Jose Fernando',
};
// Geburtstage (Google-Tabelle im Drive: Nachname, Vorname, Geburtsdatum)
// Absenzmeldungen (Antworten der Absenzen-App); nur visierte Meldungen (Visum LD) werden geliefert, ohne Grund
// ISO-Dokumente: nur PDFs aus den Prozess-Ordnern «1. …», «2. …», «3. …» (keine Mitarbeitergespräche o.ä.)
// Telefonliste Mitarbeiter (Google-Dokument); Freigabe mit den letzten 4 Ziffern der eigenen Handynummer
const TEL_DOC_ID = '1T5gu_2GdnkK9BPeOFkGAWHWwh9UiP5llkFimOzSGOmo';
const ISO_FOLDER_ID = '1_EiSCSvV_k_lG6ZT41-vCtx6I4UAsgrG';
const MELD_SHEET_ID = '1SOYX0DOqCIifcq1mzKxy0WwieeF4xBfECDMj7Mhh_AU';
const GEB_SHEET_ID = '1AOCyvJRXOFd7B5ShUe0cey9tf7kp_Z8my2pyZXhHg3M';

const COLORS = {
  'FF99CCFF': 'Ferien', 'FFA4C2F4': 'Ferien', 'FF00FFFF': 'Ferien',
  'FF9900FF': 'Schule',
  'FFC0C0C0': 'Feiertag',
  'FFFF0000': 'Pikett',
};
// Zusätzlich gilt pro Datei die Legende in den obersten Zeilen (Farbfeld, daneben der Text):
// so werden neue Farben wie «Militär/Zivilschutz» (grün) automatisch übernommen.
const LEGENDE = [[/pikett/i, 'Pikett'], [/milit|zivilschutz/i, 'Militär'], [/schule/i, 'Schule'], [/feiertag/i, 'Feiertag'], [/ferien/i, 'Ferien']];
const MONTHS = { januar: 1, februar: 2, 'märz': 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };

function doGet(e) {
  var P = (e && e.parameter) || {};
  if (P.namen) { try { return json({ ok: true, namen: anmeldeNamen_() }); } catch (err) { return json({ ok: false, error: 'Fehler beim Laden' }); } }
  if (P.login) { try { return json(anmelden_(P.name, P.pin)); } catch (err) { return json({ ok: false, error: 'Fehler bei der Anmeldung' }); } }
  var wer = pruefeAuth_(P.auth);
  if (!wer) return json({ ok: false, auth: false, error: 'Bitte anmelden' });
  if (e && e.parameter && e.parameter.tel != null) { try { return json(telefonliste(String(e.parameter.tel), wer)); } catch (err) { return json({ ok: false, error: 'Fehler beim Laden' }); } }
  if (e && e.parameter && e.parameter.infos) { try { return json({ ok: true, infos: infosListe() }); } catch (err) { return json({ ok: false, error: String(err && err.message || err) }); } }
  if (e && e.parameter && e.parameter.iso) { try { return json({ ok: true, iso: isoListe() }); } catch (err) { return json({ ok: false, error: String(err && err.message || err) }); } }
  try {
    const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    try { meldungenUebertragen(sh); } catch (e) { console.warn('Übertragen: ' + e); }
    const cols = spalten(sh);
    // Spalten A–J unverändert; an Stelle K liefert die App die Spalte «Absenzen» (Infos werden nicht gebraucht)
    const values = sh.getRange(1, 1, sh.getLastRow(), Math.max(cols.abs, cols.info)).getDisplayValues().map(function (r) {
      const a = r.slice(0, 10);
      a.push(String(r[cols.abs - 1] || '').trim());
      a.push(cols.info !== cols.abs ? String(r[cols.info - 1] || '').trim() : '');   // L-Position: Infos
      return a;
    });
    const rows = [];
    for (const r of values) {
      if (/^\s*Abklärungen/i.test(r[0])) break;
      rows.push(r.map(clean));
    }
    const spez = [];
    const si = values.findIndex(function (r) { return /^\s*Spezielles/i.test(r[0]); });
    if (si >= 0) {
      for (let i = si + 1; i < values.length; i++) {
        const r = values[i];
        if (String(r[0]).trim()) break;                 // nächster Abschnitt
        if (r.slice(1).some(function (x) { return String(x).trim(); })) spez.push(r.map(clean));
      }
    }
    const modified = DriveApp.getFileById(SHEET_ID).getLastUpdated().toISOString();
    let ferien = null;
    try { ferien = ferienFuer(rows); } catch (e) { ferien = { error: String(e && e.message || e) }; }
    let geb = [];
    try { geb = geburtstage(); } catch (e) { geb = []; }
    let meld = [];
    try { meld = meldungen(); } catch (e) { meld = []; }
    return json({ ok: true, modified: modified, rows: rows, spez: spez, ferien: ferien, geb: geb, meld: meld });
  } catch (e) {
    return json({ ok: false, error: String(e && e.message || e) });
  }
}

function clean(v) {
  return String(v)
    .replace(/(?:\+41|0)\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}/g, '')   // Telefonnummern
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '')                 // E-Mail-Adressen
    .replace(/[ \t]{2,}/g, '  ')
    .trim();
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- Ferienlisten ---------------- */

function ferienFuer(rows) {
  const today = new Date();
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 35);
  const to = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 400);
  const years = [];
  for (let y = from.getFullYear(); y <= to.getFullYear(); y++) years.push(y);

  const persons = {};      // Name -> {Datum: Art}
  const sources = [];
  for (const y of years) {
    const id = FERIEN_FILES[y] || findFile(y);
    if (!id) continue;
    const f = DriveApp.getFileById(id);
    const stamp = f.getLastUpdated().getTime();
    const key = 'ferien2:' + id + ':' + stamp;   // Version erhöhen, wenn sich das Einlesen ändert
    let parsed = null;
    const cached = CacheService.getScriptCache().get(key);
    if (cached) parsed = JSON.parse(cached);
    else {
      const files = {};
      Utilities.unzip(f.getBlob().setContentType('application/zip')).forEach(function (b) { files[b.getName()] = b.getDataAsString('UTF-8'); });
      parsed = parseFerienliste(files, y);
      try { CacheService.getScriptCache().put(key, JSON.stringify(parsed), 21600); } catch (e) {}
    }
    sources.push({ year: y, modified: new Date(stamp).toISOString() });
    for (const n in parsed) { persons[n] = Object.assign(persons[n] || {}, parsed[n]); }
  }
  const res = buildFerien(rows, persons, ymd(from), ymd(to), sources);
  try { res.winter = winterFuer(); } catch (e) { res.winter = { error: String(e && e.message || e) }; }
  return res;
}

/* ---------------- Winterdienst-Pikettliste ---------------- */

/** Liest die aktuelle «Pikett Winterdienst»-Tabelle: Saison (erster bis letzter Tag mit x) und «ABWESEND»-Einträge. */
function winterFuer() {
  let best = null;
  const it = DriveApp.searchFiles("title contains 'Pikett' and title contains 'Winterdienst' and trashed = false");
  while (it.hasNext()) {
    const f = it.next();
    if (!/^Pikett\s+Winterdienst\s+\d{4}_\d{4}/i.test(f.getName().trim())) continue;
    if (!best || f.getName() > best.getName()) best = f;
  }
  if (!best) return null;
  const stamp = best.getLastUpdated().getTime();
  const key = 'winter:' + best.getId() + ':' + stamp;
  const cached = CacheService.getScriptCache().get(key);
  if (cached) return JSON.parse(cached);
  const files = {};
  Utilities.unzip(best.getBlob().setContentType('application/zip')).forEach(function (b) { files[b.getName()] = b.getDataAsString('UTF-8'); });
  const res = parseWinter(files);
  res.file = best.getName();
  res.modified = new Date(stamp).toISOString();
  try { CacheService.getScriptCache().put(key, JSON.stringify(res), 21600); } catch (e) {}
  return res;
}

function parseWinter(files) {
  const strings = [];
  (files['xl/sharedStrings.xml'] || '').replace(/<si>([\s\S]*?)<\/si>/g, function (_, si) {
    let t = '';
    si.replace(/<t[^>]*>([\s\S]*?)<\/t>/g, function (__, x) { t += x; return ''; });
    strings.push(xmlText(t));
    return '';
  });
  const sheetName = Object.keys(files).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); })
    .sort(function (a, b) { return parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10); })[0];
  const xml = files[sheetName] || '';
  const cells = {};
  const re = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let m;
  while ((m = re.exec(xml))) {
    const t = (m[3].match(/\bt="(\w+)"/) || [])[1];
    let v = ((m[4] || '').match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    if (v != null && t === 's') v = strings[+v];
    else if (v == null) { const is = (m[4] || '').match(/<t[^>]*>([\s\S]*?)<\/t>/); if (is) v = xmlText(is[1]); }
    if (v == null || String(v).trim() === '') continue;
    (cells[+m[2]] = cells[+m[2]] || {})[colNum(m[1])] = String(v).trim();
  }
  const rowNums = Object.keys(cells).map(Number).sort(function (a, b) { return a - b; });
  let month = 0, year = 0, colDate = {};
  let lo = null, hi = null;
  const abw = {};
  for (const r of rowNums) {
    const row = cells[r];
    const head = String(row[3] || '').toLowerCase().match(/^([a-zäöü]+)\s+(\d{4})$/);
    if (head && MONTHS[head[1]]) { month = MONTHS[head[1]]; year = +head[2]; colDate = {}; continue; }
    if (!month) continue;
    if (row[4] != null && /^1(\.0)?$/.test(row[4]) && /^2(\.0)?$/.test(String(row[5] || ''))) {
      colDate = {};
      for (let c = 4; c <= 34; c++) { const d = parseInt(row[c], 10); if (d >= 1 && d <= 31) colDate[c] = year + '-' + ('0' + month).slice(-2) + '-' + ('0' + d).slice(-2); }
      continue;
    }
    const name = row[3];
    if (!name) continue;
    for (const c in colDate) {
      const v = row[c];
      if (!v) continue;
      const d = colDate[c];
      if (/^x$/i.test(v)) { if (!lo || d < lo) lo = d; if (!hi || d > hi) hi = d; }
      else if (/abwesend/i.test(v)) (abw[name] = abw[name] || []).push(d);
    }
  }
  return { season: lo ? [lo, hi] : null, abw: abw };
}

function findFile(year) {
  const it = DriveApp.searchFiles("title contains 'Pikettliste_" + year + "' and trashed = false");
  return it.hasNext() ? it.next().getId() : null;
}

function ymd(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

function xmlText(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

function colNum(letters) {
  let n = 0;
  for (let i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
  return n;
}

/** Liest eine Ferienliste (entpackte xlsx: Pfad -> XML-Text) zu {Name: {JJJJ-MM-TT: Art}}. */
function parseFerienliste(files, year) {
  const strings = [];
  const sst = files['xl/sharedStrings.xml'] || '';
  sst.replace(/<si>([\s\S]*?)<\/si>/g, function (_, si) {
    let t = '';
    si.replace(/<t[^>]*>([\s\S]*?)<\/t>/g, function (__, x) { t += x; return ''; });
    strings.push(xmlText(t));
    return '';
  });
  const styles = files['xl/styles.xml'] || '';
  const fills = [];
  ((styles.match(/<fills[^>]*>([\s\S]*?)<\/fills>/) || [])[1] || '').replace(/<fill>([\s\S]*?)<\/fill>/g, function (_, f) {
    const m = f.match(/patternType="solid"[\s\S]*?<fgColor rgb="([0-9A-Fa-f]{8})"/);
    const th = !m && f.match(/patternType="solid"[\s\S]*?<fgColor theme="(\d+)"/);   // Designfarbe (z. B. Wochenend-Pikett 2027)
    fills.push(m ? m[1].toUpperCase() : th ? 'T' + th[1] : null);
    return '';
  });
  const xfFill = [];
  ((styles.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/) || [])[1] || '').replace(/<xf\b([^>]*)>/g, function (_, a) {
    const m = a.match(/fillId="(\d+)"/);
    xfFill.push(m ? fills[+m[1]] : null);
    return '';
  });
  const sheetName = Object.keys(files).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort()[0];
  const xml = files[sheetName];
  const cells = {};   // Zeile -> {Spalte: {v, fill}}
  const re = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let m;
  while ((m = re.exec(xml))) {
    const attrs = m[3], inner = m[4] || '';
    const s = (attrs.match(/\bs="(\d+)"/) || [])[1];
    const t = (attrs.match(/\bt="(\w+)"/) || [])[1];
    let v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    if (v != null && t === 's') v = strings[+v];
    else if (v == null) { const is = inner.match(/<t[^>]*>([\s\S]*?)<\/t>/); if (is) v = xmlText(is[1]); }
    const fill = s != null ? xfFill[+s] : null;
    if (v == null && !fill) continue;
    const r = +m[2];
    (cells[r] = cells[r] || {})[colNum(m[1])] = { v: v, fill: fill };
  }
  const rowNums = Object.keys(cells).map(Number).sort(function (a, b) { return a - b; });
  const farben = Object.assign({}, COLORS);
  rowNums.filter(function (r) { return r <= 3; }).forEach(function (r) {
    Object.keys(cells[r]).map(Number).sort(function (a, b) { return a - b; }).forEach(function (col) {
      const f = cells[r][col].fill, txt = cells[r][col + 1] && cells[r][col + 1].v;
      if (!f || typeof txt !== 'string') return;
      const l = LEGENDE.filter(function (x) { return x[0].test(txt); })[0];
      if (l) farben[f] = l[1]; else if (/wochenende/i.test(txt)) delete farben[f];
    });
  });
  // Monatsblöcke: Monatsname in Spalte F (6); Tageszahlen zwei Zeilen darunter
  const blocks = [];
  for (const r of rowNums) {
    const c = cells[r][6];
    if (c && typeof c.v === 'string' && MONTHS[c.v.trim().toLowerCase()]) blocks.push({ row: r, month: MONTHS[c.v.trim().toLowerCase()] });
  }
  const out = {};
  blocks.forEach(function (b, bi) {
    const dayRow = cells[b.row + 2] || {};
    const end = bi + 1 < blocks.length ? blocks[bi + 1].row : Infinity;
    const colDate = {};
    let month = b.month, prev = 0;
    Object.keys(dayRow).map(Number).sort(function (a, b2) { return a - b2; }).forEach(function (col) {
      if (col < 6) return;
      const d = parseInt(dayRow[col].v, 10);
      if (!(d >= 1 && d <= 31)) return;
      if (d < prev) month++;
      prev = d;
      if (month > 12) return;
      colDate[col] = year + '-' + ('0' + month).slice(-2) + '-' + ('0' + d).slice(-2);
    });
    for (const r of rowNums) {
      if (r <= b.row + 2 || r >= end) continue;
      const nameCell = cells[r][2];
      const name = nameCell && typeof nameCell.v === 'string' ? nameCell.v.trim() : '';
      if (!name) continue;
      for (const col in colDate) {
        const c = cells[r][col];
        const art = c && c.fill && farben[c.fill];
        if (art) (out[name] = out[name] || {})[colDate[col]] = art;
      }
    }
  });
  return out;
}

function norm(s) {
  return String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[^a-z]/g, '');
}

function dist(a, b) {
  const dp = [];
  for (let i = 0; i <= a.length; i++) { dp[i] = [i]; }
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return dp[a.length][b.length];
}

/** Ordnet Equipen-Namen (z. B. «Fadil, Vincenzo») den Personen der Ferienliste zu. */
function matchPerson(token, names) {
  const t = norm(token);
  if (!t) return null;
  if (ALIAS[t]) return names.indexOf(ALIAS[t]) >= 0 ? ALIAS[t] : null;
  let hits = names.filter(function (n) { return n.split(/[\s-]+/).some(function (w) { return norm(w) === t; }); });
  if (!hits.length && t.length >= 5) hits = names.filter(function (n) { return n.split(/[\s-]+/).some(function (w) { return dist(norm(w), t) <= 1; }); });
  return hits.length === 1 ? hits[0] : null;
}

function buildFerien(rows, persons, from, to, sources) {
  const names = Object.keys(persons);
  // Feiertage: an diesem Tag bei mindestens 60 % der Personen grau
  const count = {};
  names.forEach(function (n) { for (const d in persons[n]) if (persons[n][d] === 'Feiertag') count[d] = (count[d] || 0) + 1; });
  const feiertage = Object.keys(count).filter(function (d) { return count[d] >= names.length * 0.6 && d >= from && d <= to; }).sort();
  const teams = [];
  for (let i = 4; i < rows.length; i++) {
    const r = rows[i], a = String(r[0] || '').trim();
    const body = r.slice(2, 9).some(function (x) { return String(x).trim(); });
    if (!a || body || /einteilen|schächte/i.test(a)) continue;
    const members = [];
    a.replace(/[()]/g, '').split(/\s*[,/]\s*/).forEach(function (tok) {
      const p = matchPerson(tok, names);
      if (p) members.push({ token: tok.trim(), person: p });
    });
    if (members.length) teams.push({ team: a, members: members });
  }
  const abs = [];
  teams.forEach(function (t) {
    t.members.forEach(function (m) {
      const days = persons[m.person];
      Object.keys(days).sort().forEach(function (d) {
        if (d < from || d > to || days[d] === 'Feiertag') return;
        abs.push({ team: t.team, who: m.token, art: days[d], date: d });
      });
    });
  });
  // Wochenendpikett: rot markierte Tage aller Personen (Name wie in den Equipen, sonst Vorname)
  const token = {};
  teams.forEach(function (t) { t.members.forEach(function (m) { if (!token[m.person]) token[m.person] = m.token; }); });
  const pikett = [];
  names.forEach(function (n) {
    for (const d in persons[n]) {
      if (persons[n][d] !== 'Pikett' || d < from || d > to) continue;
      pikett.push({ date: d, who: token[n] || n.split(/\s+/).slice(-1)[0], name: n });
    }
  });
  pikett.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  // Personen ohne Equipe, die oben im Zeitplan in der Zeile «Büro & weitere» erscheinen (nur wenn Einträge vorhanden)
  const weitere = [];
  WEITERE_PERSONEN.forEach(function (p) {
    const n = names.filter(function (x) { const w = x.toLowerCase().split(/\s+/); return w[0] === p[0].toLowerCase() && w.indexOf(p[1].toLowerCase()) > 0; })[0];
    if (n) weitere.push({ person: n, token: p[1] + ' ' + p[0] });
  });
  const wTeam = weitere.map(function (w) { return w.token; }).join(', ');
  weitere.forEach(function (w) {
    const days = persons[w.person];
    Object.keys(days).sort().forEach(function (d) {
      if (d < from || d > to || days[d] === 'Feiertag' || days[d] === 'Pikett') return;
      abs.push({ team: wTeam, who: w.token, art: days[d], date: d });
    });
  });
  return { feiertage: feiertage, abs: abs, pikett: pikett, sources: sources, weitere: weitere.map(function (w) { return w.token; }) };
}
// [Nachname, Vorname] wie in der Ferienliste
const WEITERE_PERSONEN = [['Gasser', 'Elsa'], ['Stirner', 'Amine'], ['Domeniconi', 'Livio'], ['Ibishi', 'Jahi'], ['Slusarz', 'David'], ['Reich', 'Roland']];

/* ---------------- Geburtstage ---------------- */

function geburtstage() {
  const sh = SpreadsheetApp.openById(GEB_SHEET_ID).getSheets()[0];
  const vals = sh.getDataRange().getValues();
  const tz = Session.getScriptTimeZone();
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const nn = String(vals[i][0] || '').trim(), vn = String(vals[i][1] || '').trim(), v = vals[i][2];
    if (!nn && !vn) continue;
    let d = '';
    if (v instanceof Date) d = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
    else {
      const m = String(v).trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
      const m2 = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) d = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
      else if (m2) d = m2[0];
    }
    if (d) out.push({ nn: nn, vn: vn, d: d });
  }
  return out;
}

/* ---------------- Absenzmeldungen (nur visiert) ---------------- */

function meldungen() {
  const sh = SpreadsheetApp.openById(MELD_SHEET_ID).getSheets()[0];
  const vals = sh.getDataRange().getValues();
  const tz = Session.getScriptTimeZone();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lo = ymd(new Date(today.getTime() - 40 * 864e5)), hi = ymd(new Date(today.getTime() + 400 * 864e5));
  const d = function (v) {
    if (v instanceof Date) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
    const m = String(v || '').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    const m2 = String(v || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m2 ? m2[0].slice(0, 10) : '';
  };
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const r = vals[i];
    const who = String(r[1] || '').trim(), art = String(r[2] || ''), visum = String(r[10] || '').trim();
    if (!who || !visum) continue;
    let von, bis, zeit = '';
    if (/kurz/i.test(art)) { von = bis = d(r[3]); zeit = String(r[4] || '').trim(); }
    else { von = d(r[5]); bis = d(r[6]) || von; }
    if (!von || bis < von || bis < lo || von > hi) continue;
    out.push({ who: who, art: /kurz/i.test(art) ? 'kurz' : 'ferien', von: von, bis: bis, zeit: zeit, ok: true });
  }
  return out;
}

/* ---------------- Visierte Meldungen ins Tagesprogramm eintragen ---------------- */

/** Spaltennummern (1-basiert) von «Infos» und «Absenzen» anhand der Überschrift in den ersten Zeilen. */
function spalten(sh) {
  const head = sh.getRange(1, 1, 6, Math.min(sh.getLastColumn(), 20)).getDisplayValues();
  let abs = 0, info = 0;
  head.forEach(function (r) { r.forEach(function (c, j) { const t = String(c).trim(); if (!abs && /^Absenzen/i.test(t)) abs = j + 1; if (!info && /^Infos?\b/i.test(t)) info = j + 1; }); });
  if (!info) info = 11;
  if (!abs) abs = info;
  return { abs: abs, info: info };
}

function nameWords(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(function (w) { return w.length >= 3; });
}

/** Trägt visierte, noch nicht übertragene Meldungen (ab gestern) in Spalte K der Equipen-Zeile ein. */
function meldungenUebertragen(sh) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const msh = SpreadsheetApp.openById(MELD_SHEET_ID).getSheets()[0];
    const mv = msh.getDataRange().getValues();
    if (!String(mv[0][12] || '').trim()) msh.getRange(1, 13).setValue('Tagesprogramm');
    const tz = Session.getScriptTimeZone();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const lo = Utilities.formatDate(new Date(today.getTime() - 864e5), tz, 'yyyy-MM-dd');
    const d = function (v) {
      if (v instanceof Date) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
      const m = String(v || '').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
      return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
    };
    const dm = function (iso) { const p = iso.split('-'); return p[2] + '.' + p[1] + '.'; };
    // Equipen-Zeilen im Tagesprogramm (Spalte A Name, Spalte E leer), bis «Abklärungen»
    const cols = spalten(sh);
    const tv = sh.getRange(1, 1, sh.getLastRow(), Math.max(cols.abs, cols.info)).getDisplayValues();
    const teams = [];
    for (let i = 0; i < tv.length; i++) {
      const a = String(tv[i][0]).trim();
      if (/^Abklärungen/i.test(a)) break;
      if (!a || /\d{3}/.test(a) || String(tv[i][4]).trim() || /^(Baustelle|Sofortige|Zum Einteilen|Spezielles)/i.test(a)) continue;
      const toks = a.replace(/[()]/g, '').split(/\s*[,\/;]\s*/).map(function (t) { return t.trim(); }).filter(Boolean);
      teams.push({ row: i + 1, toks: toks });
    }
    // Einmalige Bereinigung vom 05.12.2026: doppelter Eintrag (andere Schreibweise als von Hand)
    teams.forEach(function (t) {
      const c = sh.getRange(t.row, cols.abs), v = String(c.getDisplayValue() || '');
      if (/Mehmethaj frei 04\.12/.test(v) && v.indexOf('  Mehmetaj frei 04.12.') >= 0) c.setValue(v.replace('  Mehmetaj frei 04.12.', ''));
    });
    // Einträge, die das Script früher in die Infos-Spalte geschrieben hat, in die Absenzen-Spalte verschieben
    const GEN = /^(\S+ (frei|Ferien) \d\d\.\d\d\.(-\d\d\.\d\d\.)?( Vormittag| Nachmittag)?\s*)+$/;
    if (cols.abs !== cols.info) teams.forEach(function (t) {
      const kc = sh.getRange(t.row, cols.info), k = String(kc.getDisplayValue() || '').trim();
      if (!k || !GEN.test(k)) return;
      const lc = sh.getRange(t.row, cols.abs);let l = String(lc.getDisplayValue() || '').trim();
      (k.match(/\S+ (frei|Ferien) \d\d\.\d\d\.(-\d\d\.\d\d\.)?( Vormittag| Nachmittag)?/g) || []).forEach(function (e) {
        const tk = e.split(' ')[0].toLowerCase(), ds = e.match(/\d\d\.\d\d/g) || [];
        if (!(l.toLowerCase().indexOf(tk) >= 0 && ds.some(function (x) { return l.indexOf(x) >= 0; }))) l = l ? l + '  ' + e : e;
      });
      lc.setValue(l); kc.setValue('');
    });
    for (let i = 1; i < mv.length; i++) {
      const r = mv[i];
      if (!String(r[1] || '').trim() || !String(r[10] || '').trim() || String(r[12] || '').trim()) continue;
      const kurz = /kurz/i.test(String(r[2]));
      const von = kurz ? d(r[3]) : d(r[5]), bis = kurz ? von : (d(r[6]) || von);
      if (!von || bis < lo) continue;
      const ws = nameWords(r[1]);
      let hit = null, tok = '';
      for (const t of teams) {
        for (const k of t.toks) {
          const kw = nameWords(k)[0];
          if (kw && ws.some(function (w) { return w === kw || (w.length >= 5 && kw.length >= 5 && dist(w, kw) <= 1); })) { hit = t; tok = k; break; }
        }
        if (hit) break;
      }
      if (!hit) continue;                       // Person in keiner Equipe: nicht eintragen (wird später erneut versucht)
      let txt;
      if (kurz) {
        const z = String(r[4] || '');
        txt = tok + ' frei ' + dm(von) + (/morgen|vormittag/i.test(z) ? ' Vormittag' : /nachmittag/i.test(z) ? ' Nachmittag' : '');
      } else txt = tok + (von === bis ? ' frei ' + dm(von) : ' Ferien ' + dm(von) + '-' + dm(bis));
      const cell = sh.getRange(hit.row, cols.abs);
      const cur = String(cell.getDisplayValue() || '');
      const tw = nameWords(tok)[0] || tok.toLowerCase();
      const hasName = nameWords(cur).some(function (w) { return w === tw || (w.length >= 5 && tw.length >= 5 && dist(w, tw) <= 1); });
      const already = hasName && (cur.indexOf(dm(von).slice(0, 5)) >= 0 || cur.indexOf(dm(bis).slice(0, 5)) >= 0);
      if (!already) cell.setValue(cur ? cur.replace(/\s+$/, '') + '  ' + txt : txt);
      msh.getRange(i + 1, 13).setValue((already ? 'schon eingetragen ' : 'übertragen ') + Utilities.formatDate(new Date(), tz, 'dd.MM.yyyy HH:mm'));
    }
  } finally { lock.releaseLock(); }
}

/* ---------------- ISO-Dokumente (Liste für die Startseite) ---------------- */

function isoListe() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('iso:v1');
  if (hit) return JSON.parse(hit);
  const out = [];
  const subs = DriveApp.getFolderById(ISO_FOLDER_ID).getFolders();
  while (subs.hasNext()) {
    const f = subs.next();
    const fname = f.getName().trim();
    if (!/^\d\.\s/.test(fname)) continue;              // nur «1. Managementprozess» usw.
    const files = f.getFiles();
    while (files.hasNext()) {
      const x = files.next();
      if (x.getMimeType() !== 'application/pdf') continue;
      const name = x.getName().replace(/\.pdf$/i, '').trim();
      const m = name.match(/^(\d{2}(?:\.\d{2}){0,2})\s+(.*)$/);
      out.push({ id: x.getId(), nr: m ? m[1] : '', titel: m ? m[2] : name, gruppe: fname, url: 'https://drive.google.com/file/d/' + x.getId() + '/view', geaendert: x.getLastUpdated().toISOString() });
    }
  }
  out.sort(function (a, b) { return (a.nr + a.titel).localeCompare(b.nr + b.titel, 'de'); });
  try { cache.put('iso:v1', JSON.stringify(out), 3600); } catch (e) {}
  return out;
}

/* ---------------- Telefonliste (nur mit PIN) ---------------- */

/** Liest das Dokument: pro Absatz Name, Telefonnummern und E-Mail; Absätze ohne Nummer gelten als Zwischentitel. */
function telefonDaten() {
  const paras = DocumentApp.openById(TEL_DOC_ID).getBody().getParagraphs();
  const out = [];
  let gruppe = 'Mitarbeitende';
  paras.forEach(function (p) {
    const t = p.getText().replace(/\u00a0/g, ' ').trim();
    if (!t || /^TELEFONLISTE/i.test(t) || /^Name\s/i.test(t)) return;
    const mail = (t.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i) || [''])[0];
    const rest = t.replace(mail, ' ');
    const first = rest.search(/[+\d]/);
    if (first < 0) { gruppe = t.replace(/:$/, ''); return; }
    const name = rest.slice(0, first).replace(/[:\s]+$/, '').replace(/\s+/g, ' ').trim();
    // Ziffernblöcke zu Nummern zusammensetzen (CH: 10 Ziffern ab 0; Ausland: 00… 12–13 Ziffern; +…)
    const toks = rest.slice(first).split(/\s+/).filter(function (x) { return /^\+?\d+$/.test(x); });
    const nums = [];
    let cur = '';
    toks.forEach(function (x) {
      cur = cur ? cur + ' ' + x : x;
      const d = cur.replace(/\D/g, '');
      const plus = cur.charAt(0) === '+';
      if ((!plus && d.charAt(0) === '0' && d.charAt(1) !== '0' && d.length >= 10) || (!plus && d.slice(0, 2) === '00' && d.length >= 13) || (plus && d.length >= 11)) { nums.push(cur); cur = ''; }
    });
    if (cur) nums.push(cur);
    out.push({ name: name, nummern: nums, mail: mail, gruppe: /^Büro/i.test(name) ? 'Büro' : gruppe });
  });
  return out;
}

function istHandy(n) {
  const d = String(n).replace(/\D/g, '');
  return /^07[5-9]/.test(d) || /^00417[5-9]/.test(d) || /^417[5-9]/.test(d) || /^00336|^00337|^336|^337/.test(d) || /^00491[5-7]|^491[5-7]/.test(d);
}

function telefonliste(pin, wer) {
  pin = String(pin || '').replace(/\D/g, '');
  if (wer) return { ok: true, liste: telefonDaten().map(function (x) { return { name: x.name, nummern: x.nummern.slice(0, 1), mail: x.mail, gruppe: x.gruppe }; }) };
  const cache = CacheService.getScriptCache();
  const fails = +(cache.get('tel:fails') || 0);
  if (fails >= 10) return { ok: false, error: 'Zu viele Versuche. Bitte in 10 Minuten nochmals.' };
  const liste = telefonDaten();
  const gueltig = pin.length === 4 && liste.some(function (x) { return x.nummern.some(function (n) { return istHandy(n) && String(n).replace(/\D/g, '').slice(-4) === pin; }); });
  if (!gueltig) { cache.put('tel:fails', String(fails + 1), 600); return { ok: false, error: 'PIN stimmt nicht.' }; }
  // Nur die Geschäftsnummer (erste Spalte «Mobile-Geschäft») verlassen das Script; private Nummern nie
  return { ok: true, liste: liste.map(function (x) { return { name: x.name, nummern: x.nummern.slice(0, 1), mail: x.mail, gruppe: x.gruppe }; }) };
}

/* ── Zugang nur für Personen auf der Telefonliste ─────────────────────────────
   Anmeldung: Name (aus der Telefonliste) + letzte 4 Ziffern einer eigenen Handynummer.
   Ergebnis ist ein signierter Schlüssel (HMAC mit geheimem AUTH_SECRET in den Script-Eigenschaften,
   wird beim ersten Aufruf automatisch erzeugt). Jeder Abruf prüft Signatur UND ob der Name noch
   auf der Telefonliste steht → wer gestrichen wird, ist beim nächsten Öffnen draussen.
   Alle abmelden: Script-Eigenschaft AUTH_SECRET löschen. */
function authSecret_() {
  var pr = PropertiesService.getScriptProperties();
  var s = pr.getProperty('AUTH_SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('AUTH_SECRET', s); }
  return s;
}
function b64u_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ''); }
function signiere_(text) { return b64u_(Utilities.computeHmacSha256Signature(text, authSecret_())).slice(0, 32); }
/** Personen der Telefonliste mit eigener Handynummer (10 Min. zwischengespeichert). */
function anmeldePersonen_() {
  var c = CacheService.getScriptCache(), j = c.get('auth:personen');
  if (j) return JSON.parse(j);
  var out = telefonDaten().filter(function (x) { return x.name && !/^Büro/i.test(x.name) && x.nummern.some(istHandy); })
    .map(function (x) { return { name: x.name, pins: x.nummern.filter(istHandy).map(function (n) { return String(n).replace(/\D/g, '').slice(-4); }) }; });
  c.put('auth:personen', JSON.stringify(out), 600);
  return out;
}
function anmeldeNamen_() {
  return anmeldePersonen_().map(function (x) { return x.name; }).sort(function (a, b) { return a.localeCompare(b, 'de'); });
}
function anmelden_(name, pin) {
  name = String(name || '').trim(); pin = String(pin || '').replace(/\D/g, '');
  var c = CacheService.getScriptCache();
  var kName = 'auth:f:' + norm(name).slice(0, 80), fN = +(c.get(kName) || 0), fA = +(c.get('auth:fall') || 0);
  if (fN >= 5) return { ok: false, error: 'Zu viele falsche Versuche. Bitte in 15 Minuten nochmals.' };
  if (fA >= 40) return { ok: false, error: 'Zu viele Versuche. Bitte später nochmals.' };
  var p = anmeldePersonen_().filter(function (x) { return x.name === name; })[0];
  if (p && pin.length === 4 && p.pins.indexOf(pin) >= 0) {
    c.remove(kName);
    var body = b64u_(Utilities.newBlob(JSON.stringify({ n: name, t: Date.now() })).getBytes());
    return { ok: true, name: name, token: body + '.' + signiere_(body) };
  }
  c.put(kName, String(fN + 1), 900); c.put('auth:fall', String(fA + 1), 600);
  var rest = 4 - fN;
  return { ok: false, error: rest > 0 ? 'PIN stimmt nicht. Noch ' + rest + (rest === 1 ? ' Versuch' : ' Versuche') + ', danach 15 Minuten gesperrt.' : 'PIN stimmt nicht. Jetzt 15 Minuten gesperrt.' };
}
/** Gibt den angemeldeten Namen zurück oder null. */
function pruefeAuth_(token) {
  token = String(token || '');
  var i = token.lastIndexOf('.');
  if (i < 1) return null;
  var body = token.slice(0, i), sig = token.slice(i + 1);
  if (signiere_(body) !== sig) return null;
  var d;
  try { d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(body + '==='.slice((body.length + 3) % 4))).getDataAsString()); } catch (e) { return null; }
  var ok = anmeldePersonen_().some(function (x) { return x.name === d.n; });
  return ok ? d.n : null;
}

/* ── Push-Mitteilungen über OneSignal ───────────────────────────────────────
   Der geheime REST-API-Schlüssel steht NICHT im Code, sondern in
   Projekteinstellungen → Script-Eigenschaften unter ONESIGNAL_KEY.
   ziel: {tag:'werkstatt'} → alle mit diesem Thema · {namen:['jahi.ibishi']} → einzelne Personen */
var ONESIGNAL_APP_ID = '78c1b385-afae-48b2-8858-23640672f9dc';
function push(titel, text, ziel, url) {
  var key = PropertiesService.getScriptProperties().getProperty('ONESIGNAL_KEY');
  if (!key) return { ok: false, fehler: 'ONESIGNAL_KEY fehlt in den Script-Eigenschaften' };
  var body = { app_id: ONESIGNAL_APP_ID, target_channel: 'push',
    headings: { de: titel, en: titel }, contents: { de: text, en: text },
    url: url || 'https://doivil.github.io/apps/' };
  if (ziel && ziel.namen) body.include_aliases = { external_id: pushIds(ziel.namen) };
  else body.filters = [{ field: 'tag', key: (ziel && ziel.tag) || 'alle', relation: '=', value: '1' }];
  var r = UrlFetchApp.fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Key ' + key }, payload: JSON.stringify(body) });
  return { ok: r.getResponseCode() < 300, code: r.getResponseCode(), antwort: r.getContentText() };
}
/** Namen («Livio Domeniconi») → mögliche OneSignal-IDs in beiden Reihenfolgen. */
function pushIds(namen) {
  var out = [];
  namen.forEach(function (n) {
    var w = String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(String);
    if (!w.length) return;
    out.push(w.join('.')); out.push(w.slice().reverse().join('.'));
  });
  return out.filter(function (x, i) { return out.indexOf(x) === i; });
}

/* Wer bekommt welche Push-Mitteilung (bewusst beschränkt) */
var PUSH_WERKSTATT = ['Jahi Ibishi'];        // neue Mängelmeldung
var PUSH_ABSENZ_NEU = ['Livio Domeniconi'];  // neue Absenzmeldung eingetragen

/** Prüft auf neue Absenzmeldungen und schickt eine Push-Mitteilung (ohne Grund). Läuft alle 5 Min. per Trigger. */
function absenzPushCheck() {
  try { infosPushCheck(); } catch (e0) { console.error('Infos-Push: ' + e0); }
  try { projektPushCheck(); } catch (e1) { console.error('Projekt-Push: ' + e1); }
  var props = PropertiesService.getScriptProperties();
  var sh = SpreadsheetApp.openById(MELD_SHEET_ID).getSheets()[0];
  var n = sh.getLastRow();
  var alt = Number(props.getProperty('ABS_PUSH_N') || 0);
  if (!alt) { props.setProperty('ABS_PUSH_N', String(n)); return; }   // erster Lauf: nur merken
  if (n <= alt) { if (n < alt) props.setProperty('ABS_PUSH_N', String(n)); return; }
  var tz = Session.getScriptTimeZone();
  var f = function (v) { return v instanceof Date ? Utilities.formatDate(v, tz, 'd.M.') : String(v || '').trim(); };
  var rows = sh.getRange(alt + 1, 1, n - alt, 7).getValues();
  rows.forEach(function (r) {
    var who = String(r[1] || '').trim(); if (!who) return;
    var kurz = /kurz/i.test(String(r[2] || ''));
    var wann = kurz ? f(r[3]) + (String(r[4] || '').trim() ? ' ' + String(r[4]).trim() : '') : f(r[5]) + (f(r[6]) && f(r[6]) !== f(r[5]) ? '–' + f(r[6]) : '');
    push('📝 Neue Absenzmeldung', who + ' · ' + (kurz ? 'Kurzabsenz ' : 'Ferien ') + wann + ' – bitte visieren',
         { namen: PUSH_ABSENZ_NEU }, 'https://docs.google.com/spreadsheets/d/' + MELD_SHEET_ID + '/edit');
  });
  props.setProperty('ABS_PUSH_N', String(n));
}

/** Einmal von Hand ausführen: richtet den 5-Minuten-Trigger für absenzPushCheck ein. */
/* ── Push an die Equipe, wenn im Tagesprogramm ein Projekt neu bei ihr eingetragen wird ──
   Gilt für ganz neue Projekte und für Projekte, die zu einer Equipe verschoben werden.
   Ein Projekt = Bauherr + Strasse/Ort (Spalten C und E); Änderungen an Termin oder Beschrieb lösen nichts aus.
   Gemerkt wird pro Projekt, welche Personen es schon hatten → Umbenennen der Equipe löst nichts aus.
   Nachts (21–6 Uhr) wird nicht geprüft; was dann eingetragen wird, kommt am Morgen. */
function projektPushCheck() {
  var h = Number(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'H'));
  if (h < 6 || h >= 21) return;
  var props = PropertiesService.getScriptProperties();
  var vals = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME).getRange(1, 1, SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME).getLastRow(), 9).getDisplayValues();
  var tel = anmeldeNamen_();
  var jetzt = {}, info = {}, team = null;
  for (var i = 4; i < vals.length; i++) {
    var r = vals[i], a = String(r[0] || '').trim();
    if (/^\s*Abklärungen/i.test(a)) break;
    var body = r.slice(2, 9).some(function (x) { return String(x).trim(); });
    if (a && !body) { team = /einteilen|schächte|spezielles/i.test(a) ? null : equipeNamen_(a, tel); continue; }
    if (!team || !team.length || !body) continue;
    var bh = String(r[2] || '').trim(), wo = String(r[4] || '').trim(), was = String(r[6] || '').trim();
    var key = norm(bh + '|' + (wo || was.slice(0, 30)));
    if (key === '|') continue;
    var hsh = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, key)).slice(0, 10);
    jetzt[hsh] = (jetzt[hsh] || []).concat(team);
    info[hsh] = { bh: bh, wo: wo, was: was.split('\n')[0].slice(0, 60), wann: String(r[8] || '').trim() };
  }
  var altTxt = props.getProperty('PROJ_STAND');
  props.setProperty('PROJ_STAND', JSON.stringify(jetzt));
  if (!altTxt) return;                                   // erster Lauf: nur merken
  var alt = JSON.parse(altTxt), proPerson = {};
  Object.keys(jetzt).forEach(function (k) {
    jetzt[k].forEach(function (n) {
      if (alt[k] && alt[k].indexOf(n) >= 0) return;
      (proPerson[n] = proPerson[n] || []).indexOf(k) < 0 && proPerson[n].push(k);
    });
  });
  var gruppen = {};
  Object.keys(proPerson).forEach(function (n) { var sig = proPerson[n].sort().join(','); (gruppen[sig] = gruppen[sig] || []).push(n); });
  Object.keys(gruppen).forEach(function (sig) {
    var ks = sig.split(','), x = info[ks[0]];
    var titel = ks.length === 1 ? '🚧 Neues Projekt für deine Equipe' : '🚧 ' + ks.length + ' neue Projekte für deine Equipe';
    var text = ks.length === 1 ? [x.bh, x.wo, x.was].filter(String).join(' · ') + (x.wann ? ' – ' + x.wann : '')
      : ks.slice(0, 4).map(function (k) { return info[k].wo || info[k].bh; }).join(' · ') + (ks.length > 4 ? ' …' : '');
    push(titel, text.slice(0, 180), { namen: gruppen[sig] }, 'https://doivil.github.io/apps/tagesprogramm/');
  });
}
/** Equipe-Kopfzeile («Veli/Sylvio», «Fernando, Jose») → Namen wie in der Telefonliste. */
function equipeNamen_(kopf, tel) {
  var out = [];
  kopf.replace(/[()]/g, '').split(/\s*[,/&+]\s*|\s+und\s+/).forEach(function (tok) {
    var t = norm(tok); if (!t) return;
    var w = function (n) { return n.split(/[\s-]+/).map(norm); };
    var hits = tel.filter(function (n) { return w(n).indexOf(t) >= 0; });
    if (hits.length !== 1 && ALIAS[t]) { var aw = w(ALIAS[t]); hits = tel.filter(function (n) { return w(n).every(function (x) { return aw.indexOf(x) >= 0; }); }); }
    if (!hits.length && t.length >= 5) hits = tel.filter(function (n) { return w(n).some(function (x) { return dist(x, t) <= 1; }); });
    if (hits.length === 1 && out.indexOf(hits[0]) < 0) out.push(hits[0]);
  });
  return out;
}
/** Zum Prüfen im Editor: zeigt, welche Equipe welchen Personen zugeordnet wird (sendet nichts). */
function projektPushZuordnung() {
  var tel = anmeldeNamen_();
  var vals = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME).getDataRange().getDisplayValues();
  vals.forEach(function (r, i) { var a = String(r[0] || '').trim(); if (i >= 4 && a && !r.slice(2, 9).some(function (x) { return String(x).trim(); })) console.log(a + ' → ' + JSON.stringify(equipeNamen_(a, tel))); });
}
function pushTriggerEinrichten() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'absenzPushCheck') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('absenzPushCheck').timeBased().everyMinutes(5).create();
  absenzPushCheck();
}

function pushTest() {
  Logger.log(JSON.stringify(push('🔔 Test', 'Push-Mitteilungen der H. Reich AG App funktionieren!', { tag: 'alle' })));
}

/* ── Mängel- / Reparaturmeldungen (Kachel «Reparatur melden») ───────────────
   Die App schickt per POST: {art:'mangel', geraet, txt, prio, wer, wo, fotos:[{type,data(base64)}]}.
   → Zeile in «Reparaturmeldungen» (Werkstatt → Reparaturen), Fotos in «Reparaturen → Fotos»,
     Push + Mail an die Werkstatt (Jahi). */
var WERKSTATT_SHEET_ID = '1hrTAMOjalSnTq9lJLBbFtkPE7TsGwMGxS8ziclGIu2k';   // Werkstatt → Reparaturen → «Reparaturmeldungen»
var WERKSTATT_FOTO_ID = '1iuyu5Jt8x8IiBT8lmRqVkyIURlYo5dph';     // Werkstatt → Reparaturen → Fotos
var WERKSTATT_MAIL = 'ji@reich.ch';

function doPost(e) {
  try {
    if (!pruefeAuth_(e && e.parameter && e.parameter.auth)) return json({ ok: false, auth: false, error: 'Bitte anmelden' });
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.art === 'mangel') return json(mangelMelden(d));
    return json({ ok: false, error: 'unbekannt' });
  } catch (err) { return json({ ok: false, error: String(err && err.message || err) }); }
}

function mangelMelden(d) {
  var kurz = function (s, n) { return String(s || '').trim().slice(0, n); };
  var geraet = kurz(d.geraet, 120), txt = kurz(d.txt, 2000), wer = kurz(d.wer, 80), wo = kurz(d.wo, 120);
  var prio = ['Steht still', 'Mangel', 'Info'].indexOf(d.prio) >= 0 ? d.prio : 'Mangel';
  if (!geraet || !txt || !wer) return { ok: false, error: 'Angaben fehlen' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var tz = Session.getScriptTimeZone(), jetzt = new Date();
    var stempel = Utilities.formatDate(jetzt, tz, 'yyyy-MM-dd HH-mm');
    // Fotos ablegen
    var links = [], blobs = [];
    var fotos = (d.fotos || []).slice(0, 4);
    if (fotos.length) {
      var ordner = DriveApp.getFolderById(WERKSTATT_FOTO_ID);
      fotos.forEach(function (f, i) {
        var bytes = Utilities.base64Decode(String(f.data || ''));
        if (!bytes.length || bytes.length > 8e6) return;
        var blob = Utilities.newBlob(bytes, 'image/jpeg', stempel + ' ' + geraet.replace(/[\\/:*?"<>|]/g, '') + ' ' + (i + 1) + '.jpg');
        var file = ordner.createFile(blob);
        links.push(file.getUrl()); blobs.push(blob);
      });
    }
    var sh = SpreadsheetApp.openById(WERKSTATT_SHEET_ID).getSheetByName('Meldungen');
    var fotoZelle = links.length ? '=HYPERLINK("' + links[0] + '";"Foto' + (links.length > 1 ? 's (' + links.length + ')' : '') + '")' : '';
    sh.appendRow([Utilities.formatDate(jetzt, tz, 'dd.MM.yyyy HH:mm'), 'Neu', prio, geraet, txt, fotoZelle, wer, wo, '', '']);
    var sheetUrl = 'https://docs.google.com/spreadsheets/d/' + WERKSTATT_SHEET_ID + '/edit';
    var icon = prio === 'Steht still' ? '⛔' : prio === 'Mangel' ? '⚠️' : 'ℹ️';
    // Push an Jahi
    try { push(icon + ' ' + prio + ': ' + geraet, txt.slice(0, 120) + (wo ? ' – ' + wo : ''), { namen: PUSH_WERKSTATT }, sheetUrl); } catch (e1) {}
    // Mail an die Werkstatt
    try {
      var html = '<h2 style="margin:0 0 8px;color:' + (prio === 'Steht still' ? '#d0021b' : prio === 'Mangel' ? '#e07b00' : '#0f7c86') + '">' + icon + ' Reparatur gemeldet – ' + prio + '</h2>' +
        '<p><b>Gerät:</b> ' + esc(geraet) + '<br><b>Was ist kaputt:</b> ' + esc(txt).replace(/\n/g, '<br>') + '<br><b>Standort:</b> ' + esc(wo || '–') +
        '<br><b>Gemeldet von:</b> ' + esc(wer) + ' · ' + Utilities.formatDate(jetzt, tz, 'dd.MM.yyyy HH:mm') + '</p>' +
        links.map(function (l, i) { return '<p><a href="' + l + '">Foto ' + (i + 1) + ' öffnen</a></p>'; }).join('') +
        '<p><a href="' + sheetUrl + '">→ Alle Meldungen in der Werkstatt-Liste</a></p>';
      MailApp.sendEmail({ to: WERKSTATT_MAIL, subject: icon + ' Reparatur: ' + geraet + ' (' + prio + ')', htmlBody: html, attachments: blobs, name: 'H. Reich AG App' });
    } catch (e2) {}
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }


/* ── Infos an die Mitarbeitenden (Kachel «Infos») ────────────────────────────
   Tabelle «Infos App» in der geteilten Ablage «03_App Daten», Blatt «Beiträge»:
   A Datum · B Titel · C Text · D Wichtig (ja/nein) · E Von · F Bild/Anhang (Link) · G Sichtbar bis · H Push gesendet */
var INFOS_SHEET_ID = '1QOWboNTN3Ya7g7Fe3_8TkZL4x3NIRn5yD7nH2nhowdg';

function infosRows_() {
  var sh = SpreadsheetApp.openById(INFOS_SHEET_ID).getSheetByName('Beiträge');
  var n = sh.getLastRow(); if (n < 2) return { sh: sh, rows: [] };
  return { sh: sh, rows: sh.getRange(2, 1, n - 1, 8).getValues() };
}
function infosId_(datum, titel) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(datum) + '|' + String(titel));
  return raw.slice(0, 6).map(function (b) { return ((b + 256) % 256).toString(16); }).join('');
}

/** Sichtbare Beiträge für die App, neueste zuerst. */
function infosListe() {
  var tz = Session.getScriptTimeZone(), heute = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var iso = function (v) { return v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : String(v || '').trim(); };
  var out = [];
  infosRows_().rows.forEach(function (r) {
    var titel = String(r[1] || '').trim(); if (!titel) return;
    var datum = iso(r[0]) || heute;
    if (datum > heute) return;                                    // geplante Beiträge erst ab Datum
    var bis = iso(r[6]); if (bis && bis < heute) return;          // abgelaufen
    out.push({ id: infosId_(datum, titel), datum: datum, titel: titel, text: String(r[2] || '').trim(),
      wichtig: /^(ja|x|1|true)$/i.test(String(r[3] || '').trim()), von: String(r[4] || '').trim(), link: '' , medien: infosMedien_(r[5]) });
  });
  out.sort(function (a, b) { return a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0; });
  return out;
}

/** Neue Beiträge → Push an alle (Thema «alle»), einmalig; Spalte H wird gesetzt. Läuft mit dem 5-Minuten-Trigger. */
function infosPushCheck() {
  var tz = Session.getScriptTimeZone(), heute = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var x = infosRows_();
  x.rows.forEach(function (r, i) {
    var titel = String(r[1] || '').trim();
    if (!titel || String(r[7] || '').trim()) return;
    var datum = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'yyyy-MM-dd') : String(r[0] || '').trim();
    if (datum && datum > heute) return;
    var text = String(r[2] || '').replace(/\s+/g, ' ').trim();
    var res = push((/^(ja|x|1|true)$/i.test(String(r[3] || '').trim()) ? '❗ ' : '📣 ') + titel,
                   text.length > 140 ? text.slice(0, 137) + '…' : (text || 'Neue Info in der App'),
                   { tag: 'alle' }, 'https://doivil.github.io/apps/infos/');
    x.sh.getRange(i + 2, 8).setValue(Utilities.formatDate(new Date(), tz, 'dd.MM.yyyy HH:mm') + (res && res.ok ? '' : ' (Fehler)'));
  });
}

/** Spalte F: ein oder mehrere Links (Zeilenumbruch, Leerzeichen oder Komma getrennt).
    Drive-Ordner-Link → alle Dateien darin. Ergebnis: [{id, name, bild, url}] */
function infosMedien_(zelle) {
  var urls = String(zelle || '').split(/[\s,;]+/).filter(function (u) { return /^https?:\/\//.test(u); });
  var out = [];
  urls.forEach(function (u) {
    var m = u.match(/\/folders\/([\w-]{20,})/);
    if (m) {
      try {
        var it = DriveApp.getFolderById(m[1]).getFiles(), list = [];
        while (it.hasNext()) { var f = it.next(); list.push(f); }
        list.sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; });
        list.slice(0, 30).forEach(function (f) {
          out.push({ id: f.getId(), name: f.getName(), bild: /^image\//.test(f.getMimeType()), url: f.getUrl() });
        });
      } catch (e) { out.push({ id: '', name: 'Ordner', bild: false, url: u }); }
      return;
    }
    var id = (u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/) || [])[1] || '';
    var name = '', bild = /\.(jpe?g|png|gif|webp|heic)(\?|$)/i.test(u);
    if (id) { try { var f = DriveApp.getFileById(id); name = f.getName(); bild = /^image\//.test(f.getMimeType()); } catch (e) {} }
    out.push({ id: id, name: name, bild: bild, url: u });
  });
  return out;
}
