#!/usr/bin/env python3
"""Erzeugt für jeden weiteren Haushalt eine eigene feste Adresse, z.B. menueplaner/otw68/.

Jede Adresse hat ein eigenes Manifest (Name, Startadresse) – so bleibt der Haushalt auf dem
Startbildschirm von iPhone und Android garantiert erhalten. Nach jeder Änderung an index.html
erneut ausführen:  python3 menueplaner/haushalte.py
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
HAUSHALTE = [
    # Ordner, Name im Schild, Bereitstellungs-ID der eigenen Tabellen-Kopie
    ("otw68", "OTW68", "AKfycbyR2EGfjDFUsk7_zWZWNY3H75QW4hExwjk72KbSN-Hw4esxfGmBzb0icocCqDIN96sO8g"),
]

src = open(os.path.join(HERE, "index.html"), encoding="utf-8").read()
man = json.load(open(os.path.join(HERE, "manifest.webmanifest"), encoding="utf-8"))


def sub1(pattern, repl, s):
    s2, n = re.subn(pattern, repl, s, count=1)
    assert n == 1, pattern
    return s2


for folder, name, kid in HAUSHALTE:
    h = src
    for f in ("icon-180.png", "icon-192.png", "icon-512.png"):
        h = h.replace('"' + f, '"../' + f)
    h = sub1(r"<title>[^<]*</title>", "<title>Menüplaner " + name + "</title>", h)
    h = sub1(r'var q=new URLSearchParams\(location\.search\), k=\(q\.get\("k"\)\|\|""\)\.trim\(\), n=\(q\.get\("n"\)\|\|""\)\.trim\(\)\.slice\(0,20\);',
             'var k=' + json.dumps(kid) + ', n=' + json.dumps(name, ensure_ascii=False) + '; /* feste Adresse dieses Haushalts */', h)
    h = sub1(r'function appLink\(\)\{ var u="https://doivil\.github\.io/apps/menueplaner/";',
             'function appLink(){ return "https://doivil.github.io/apps/menueplaner/' + folder + '/"; var u="";', h)
    os.makedirs(os.path.join(HERE, folder), exist_ok=True)
    open(os.path.join(HERE, folder, "index.html"), "w", encoding="utf-8").write(h)
    m = dict(man, name="Menüplaner " + name, short_name="Menüplaner " + name, start_url="./", scope="./",
             icons=[dict(i, src="../" + i["src"]) for i in man["icons"]])
    json.dump(m, open(os.path.join(HERE, folder, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", folder)
