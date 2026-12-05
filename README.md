# Interne Web-Apps H. Reich AG

| App | Adresse |
|---|---|
| Absenzen- & Ferienmeldung (leitet ins Tagesprogramm um, Formular dort über «Absenz / Ferien melden») | https://doivil.github.io/apps/absenzen/ |
| **Startseite H. Reich AG** (Kacheln, Einstellungen pro Gerät; neue Kachel in `kacheln.json`) | https://doivil.github.io/apps/ |
| Tagesprogramm | https://doivil.github.io/apps/tagesprogramm/ |
| Telefonliste (PIN = letzte 4 Ziffern der eigenen Handynummer) | https://doivil.github.io/apps/telefon/ |
| ISO-Dokumente (PDFs aus den Prozess-Ordnern 1.–3.) | https://doivil.github.io/apps/iso/ |
| Winterdienst BAG & HRAG | https://doivil.github.io/apps/winterdienst-bvb/ |
| Menüplaner OTW70 (privat) | https://doivil.github.io/apps/menueplaner/ |
| Menüplaner OTW68 (privat) | https://doivil.github.io/apps/menueplaner/otw68/ |
| Entscheidungsfindung (privat) | https://doivil.github.io/apps/entscheidungsfindung/ |

Die Apps speichern keine Daten auf GitHub. Meldungen gehen direkt in die Google-Tabellen der Firma.

Der Menüplaner arbeitet mit dem Apps-Script im Google Sheet «Menüplaner OTW70 – Daten» (Schnittstelle: `menueplaner/apps-script.gs`). Menüs, Einkaufsliste, E-Mail-Empfänger und der Gemini-Schlüssel stehen im Sheet, nicht auf GitHub.

Das Tagesprogramm liest das Blatt «Baustellen» der Google-Tabelle TAGESPROGRAMM über ein Google-Apps-Script (`tagesprogramm/apps-script.gs`), ohne Telefonnummern und E-Mail-Adressen. Einzige Schreibaktion: visierte Absenzmeldungen (Visum LD) werden einmalig in die Spalte «Absenzen» (per Überschrift erkannt, zurzeit L) der Equipe eingetragen und in der Antworten-Tabelle (Spalte M) als «übertragen» vermerkt.

## Winterdienst BVB: Haltestelle hinzufügen

Die Haltestellen stehen in `winterdienst-bvb/haltestellen.json`, nach Linien geordnet.

1. Bild hochladen: auf GitHub im Ordner `winterdienst-bvb/img/` «Add file» → «Upload files» (JPG, am besten unter 500 KB).
2. In `haltestellen.json` (Stift-Symbol) bei der passenden Linie einen Eintrag ergänzen:
   `{"name": "Neue Haltestelle", "ort": "Allschwil", "maps": "Tramhaltestelle Neue Haltestelle Allschwil", "bilder": ["neue-haltestelle.jpg"]}`
   Ohne Bild: `"bilder": []`. Mehrere Bilder: `["a.jpg", "b.jpg"]`.
3. «Commit changes». Nach etwa einer Minute ist die App aktualisiert.

Eine neue Linie ist ein weiterer Block unter `linien` mit `nr`, `titel`, `farbe` und `haltestellen`. Für ein Winterdienst-Objekt statt einer Tramlinie zusätzlich `name` setzen (z.B. "Areal Coop"); bei einem Eintrag zeigt `info` einen kurzen Text unter dem Namen.

Die Telefonliste im Tab «Team» liest die Google-Tabelle «Pikett Winterdienst – Telefonliste» über ein Google-Apps-Script (`winterdienst-bvb/apps-script.gs`), nur lesend und nur mit der Team-PIN. Die Nummern und die PIN stehen nicht auf GitHub.
