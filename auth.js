/* Zugang nur für Personen auf der Telefonliste.
   Anmeldung mit Name + letzten 4 Ziffern der eigenen Handynummer; das Script gibt einen
   persönlichen Schlüssel zurück, der hier gespeichert und an jeden Script-Aufruf angehängt wird.
   Wer nicht (mehr) auf der Telefonliste steht, bekommt vom Script {auth:false} → Anmeldefenster. */
(function () {
  if (true) return; // AUS bis Script bereitgestellt
  var ID = 'AKfycbwPsAg7WNbRlGyYQJqQJyf_D4OONOAeYe0XL7-uDukdVO7kSsOY1Zm7mGKpWDgbZ7gbPA';
  var EXEC = 'https://script.google.com/macros/s/' + ID + '/exec';
  var KEY = 'app.auth';
  var DATEN = ['tpg.data', 'infos.data', 'iso.data', 'tel.pin'];
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ''; return s.replace(/auth\.js.*$/, ''); })();
  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) {}
  window.APP_AUTH = st && st.token ? st : null;

  var of = window.fetch;
  window.fetch = function (u, o) {
    var ist = typeof u === 'string' && u.indexOf(ID) >= 0;
    if (ist && window.APP_AUTH) u += (u.indexOf('?') >= 0 ? '&' : '?') + 'auth=' + encodeURIComponent(window.APP_AUTH.token);
    var p = of.call(this, u, o);
    if (ist) p.then(function (r) { r.clone().json().then(function (d) { if (d && d.auth === false) abmelden(); }).catch(function () {}); }).catch(function () {});
    return p;
  };

  function abmelden() {
    try { localStorage.removeItem(KEY); DATEN.forEach(function (k) { localStorage.removeItem(k); }); } catch (_) {}
    window.APP_AUTH = null;
    zeigen();
  }
  window.appAbmelden = function () { abmelden(); };

  var css = 'html.nologin body>*:not(#auth){display:none!important}html.nologin body{overflow:hidden}' +
    '#auth{position:fixed;inset:0;z-index:10000;overflow:auto;background:#ffeea0;color:#1b1b1b;font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#auth .ahd{background:#f2c200;padding:calc(34px + env(safe-area-inset-top,0px)) 20px 18px;position:relative}' +
    '#auth .ahd::before{content:"";position:absolute;top:env(safe-area-inset-top,0px);left:0;right:0;height:18px;background:repeating-linear-gradient(-45deg,#f2c200 0 18px,#1b1b1b 18px 36px)}' +
    '#auth .ahd img{display:block;width:min(100%,400px);height:auto;border-radius:4px;box-shadow:0 2px 0 rgba(0,0,0,.18);margin:0 auto}' +
    '#auth main{padding:22px 16px 40px;max-width:460px;margin:0 auto}' +
    '#auth .card{background:#fff;border:3px solid #1b1b1b;border-radius:16px;box-shadow:0 6px 0 #1b1b1b;padding:20px 18px}' +
    '#auth h2{margin:0 0 4px;font:700 28px/1.05 "Barlow Condensed","IBM Plex Sans",sans-serif;letter-spacing:0;text-transform:none;color:#1b1b1b}' +
    '#auth p.t{margin:0 0 18px;font:500 14px/1.4 inherit;color:#444}' +
    '#auth label{display:block;font:700 12px/1.2 inherit;letter-spacing:.08em;text-transform:uppercase;color:#5a4b00;margin:14px 0 6px}' +
    '#auth select{width:100%;-webkit-appearance:none;appearance:none;border:2px solid #1b1b1b;border-radius:10px;padding:12px 40px 12px 14px;font:600 17px inherit;color:#1b1b1b;background:#fffbe6 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2714%27 height=%2710%27%3E%3Cpath d=%27M0 0h14L7 10z%27 fill=%27%231b1b1b%27/%3E%3C/svg%3E") no-repeat right 14px center}' +
    '#auth .pin{position:relative;display:flex;gap:10px}' +
    '#auth .pin span{flex:1;height:58px;border:2px solid #1b1b1b;border-radius:10px;display:grid;place-items:center;font:700 30px "Barlow Condensed",sans-serif;background:#fffbe6}' +
    '#auth .pin span.f{background:#fff3c4}#auth .pin span.c{box-shadow:0 0 0 3px #f2c200}' +
    '#auth .pin.bad span{border-color:#d0021b;background:#fff0f0}' +
    '#auth .pin input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0}' +
    '#auth .hint{font:500 12px/1.4 inherit;color:#666;margin-top:8px}' +
    '#auth button{width:100%;margin-top:20px;background:#1b1b1b;color:#f2c200;border:0;border-radius:12px;padding:15px;font:700 20px "Barlow Condensed",sans-serif;letter-spacing:.03em;box-shadow:0 5px 0 #000;cursor:pointer}' +
    '#auth button:disabled{opacity:.6}' +
    '#auth .err{margin-top:14px;background:#ffe3e3;border:2px solid #d0021b;color:#a10015;border-radius:10px;padding:10px 12px;font:600 13px/1.35 inherit}' +
    '#auth .foot{text-align:center;font:500 12px inherit;color:#6b5a00;margin-top:18px}' +
    '#auth .frei{display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap}' +
    '#auth .frei a{font:600 13px inherit;color:#1b1b1b;text-decoration:none;background:#fff;border:2px solid #1b1b1b;border-radius:999px;padding:6px 14px}';

  function zeigen() {
    document.documentElement.classList.add('nologin');
    if (!document.getElementById('authcss')) { var s = document.createElement('style'); s.id = 'authcss'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
    if (!document.body) { document.addEventListener('DOMContentLoaded', zeigen); return; }
    if (document.getElementById('auth')) return;
    var d = document.createElement('div'); d.id = 'auth';
    d.innerHTML = '<div class="ahd"><img src="' + BASE + 'logo.jpg?v=2" alt="H. Reich AG"></div><main><form class="card" id="af" autocomplete="off">' +
      '<h2>Anmelden</h2><p class="t">Die App ist nur für Mitarbeitende der Hans Reich AG. Einmal anmelden – danach bleibst du angemeldet.</p>' +
      '<label for="an">Name</label><select id="an"><option value="">Lade Namen …</option></select>' +
      '<label for="ap">PIN</label><div class="pin" id="apb"><span></span><span></span><span></span><span></span><input id="ap" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="one-time-code"></div>' +
      '<div class="hint">Die letzten 4 Ziffern deiner Handynummer.</div><div id="ae"></div>' +
      '<button type="submit" id="ab">Anmelden</button></form>' +
      '<div class="foot">Nicht auf der Liste? Bitte im Büro melden.</div>' +
      '<div class="frei"><a href="' + BASE + 'notfall/">Notfallnummern</a><a href="' + BASE + 'arbeitszeit/">Arbeitszeiten</a></div></main>';
    document.body.appendChild(d);
    var sel = d.querySelector('#an'), pin = d.querySelector('#ap'), box = d.querySelector('#apb'), err = d.querySelector('#ae'), btn = d.querySelector('#ab');
    var letzt = ''; try { letzt = localStorage.getItem('app.name') || ''; } catch (_) {}
    function boxen() {
      var v = pin.value.replace(/\D/g, '').slice(0, 4); if (v !== pin.value) pin.value = v;
      [].forEach.call(box.children, function (s, i) { if (s.tagName !== 'SPAN') return; s.textContent = i < v.length ? '•' : ''; s.className = (i < v.length ? 'f' : '') + (i === v.length && document.activeElement === pin ? ' c' : ''); });
    }
    pin.addEventListener('input', function () { box.classList.remove('bad'); err.innerHTML = ''; boxen(); });
    pin.addEventListener('focus', boxen); pin.addEventListener('blur', boxen);
    function fehler(t) { err.innerHTML = '<div class="err"></div>'; err.firstChild.textContent = t; }
    of.call(window, EXEC + '?namen=1', { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw 0;
      sel.innerHTML = '<option value="">Bitte wählen …</option>' + j.namen.map(function (n) { var o = document.createElement('option'); o.value = n; o.textContent = n; if (n === letzt) o.selected = true; return o.outerHTML; }).join('');
    }).catch(function () { sel.innerHTML = '<option value="">Keine Verbindung</option>'; fehler('Die Namen konnten nicht geladen werden. Bitte Verbindung prüfen und neu öffnen.'); });
    d.querySelector('#af').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!sel.value) return fehler('Bitte deinen Namen wählen.');
      if (pin.value.length !== 4) return fehler('Bitte genau 4 Ziffern eingeben.');
      btn.disabled = true; btn.textContent = 'Prüfe …';
      of.call(window, EXEC + '?login=1&name=' + encodeURIComponent(sel.value) + '&pin=' + encodeURIComponent(pin.value), { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok && j.token) {
            try { localStorage.setItem(KEY, JSON.stringify({ name: j.name, token: j.token })); localStorage.setItem('app.name', j.name); } catch (_) {}
            location.reload(); return;
          }
          btn.disabled = false; btn.textContent = 'Anmelden'; box.classList.add('bad'); pin.value = ''; boxen();
          fehler(j && j.error || 'Anmeldung nicht möglich.');
        }).catch(function () { btn.disabled = false; btn.textContent = 'Anmelden'; fehler('Keine Verbindung.'); });
    });
  }
  if (!window.APP_AUTH) zeigen();
})();
