# Notizen Kneipentour

## Entschieden
- Alle Mitspieler über 18. 2 bis 11 Leute, etwa 1 Stunde. Welt: Kneipentour, Ziel ist der Döner um 4 Uhr.
- Weißer Würfel = Schritte, bunter Würfel = Kartenstapel. Sonderfelder: Wasserfall (ein paar Schlucke), Becherwurf, Unterwegs.
- Striche: Mutprobe geschafft oder genau an einer Kneipe gehalten. 2 Striche = Taxi, 3 Felder extra.
- Alkoholfrei jederzeit wählbar, regelmäßig Wasserrunden, kein Trinken auf Ex.
- Karten sind alle selbst geschrieben, nichts aus gekauften Spielen übernehmen.

## Aufbau
- `regeln.js` reine Regeln, `server.js` Anfragen, `karten.js` Texte, `brett.js`/`figuren.js` Grafik, `netz.js` Verbindung, `app.js` Bildschirme.
- „Ein Gerät“ nutzt denselben Server-Code, nur im Handy.
- Bauen: `node bauen.js`. Tests: `node test/regeln.test.js`, dann `node test/dienst.js` und `python3 test/anzeige.py 6 170`.
- Supabase-Projekt `kneipentour` (Frankfurt), Tabelle `raeume`, Funktion `kneipe` (server/index.ts). Handys kommen nie direkt an die Tabelle.

## Große Runde Extras (27.12.2026, nachmittags)
- „Alle, die …“ ist jetzt das Glücksrad mit 24 Gruppen. Auch der Wasserfall trifft nur eine Gruppe. Nie trinken einfach alle.
- Items: 12 Stück (6 Retter, 6 vor dem Wurf), höchstens 3 in der Tasche, jeder startet mit einem. Inhalt sieht nur der Besitzer (Server schickt anderen nur die Anzahl).
- Nur einer gewinnt den Döner und wählt ein Vorrecht (ERLASS in karten.js).
- `casino.js`: Münzwurf, Gewinn, Verlust, Item-Szenen, Glücksrad, Erklärfilm (8 Bilder, je 6 Sekunden). Texte brauchen Zeit zum Lesen: Einblendungen etwa 5 Sekunden, Tippen beendet sie früher.

## Fernseher und Automat (27.12.2026, später)
- Automat: 35 % Gewinn (5 Schlucke verteilen, frei aufteilbar), 35 % Paar ohne Folgen, 30 % Niete. Wert GEWINN in regeln.js.
- Jede Karte zeigt die Schluckzahl groß (`strafe` in app.js), das Ergebnis zeigt pro Person „trinkt X Schlucke“.
- Item-Szene in zwei Akten, etwa 9 Sekunden. Der Bildschirm wartet mit dem nächsten Zug, bis sie fertig ist (`Casino.frei`).
- Regeltafel, Ticker, Auftritt „Jetzt dran“, Krone für die Führung, Katze und Wolken nur auf dem großen Bildschirm.

## Handy-Ansicht
- Seit 27.12.2026: Das echte Brett ist am Handy immer zu sehen (statt Fortschrittslinie), eigene Figur mit „Du“ markiert. Karten liegen darüber.

## Fallen
- Keine Uhren im Spiel (Wunsch 27.12.2026: kein Stress). Die Aktion „uhr“ in regeln.js ist unbenutzt.
- Brettlänge und Würfelgröße hängen von Leuten und Zeit ab. ZUG_SEK = 42 ist geschätzt, nach dem ersten echten Abend anpassen.
- Neue Karten hinten anhängen und ANZAHL in regeln.js erhöhen.
- Knöpfe schicken die Nummer des Bildes mit, das man gerade sieht. Alte Bilder ändern nichts.

## Extras (27.12.2026)
- Happy Hour: überraschend, eine Runde lang zwei weiße Würfel und doppelte Schlucke (höchstens 4), danach Wasser.
- Spielautomat-Feld, „Doppelt oder nichts“ auf die eigene Strafe (höchstens 5 Schlucke), Konto mit Schlucken zum Verteilen (höchstens 8, einmal pro Zug bis zu 4). Nur Striche und Schlucke, nie Geld.
- Eigene Hausregeln: vorab, im Menü oder direkt auf der Regelkarte. Sie stehen nur im Raum und verschwinden mit ihm.
- Effekte und Geräusche: `effekte.js` (Teilchen auf einer Zeichenfläche, Töne ohne Dateien, Vibration). Handy zeigt nur, was einen selbst betrifft. Im Menü abschaltbar.
- Kartenübersicht: Startseite und „Regeln“.
- Grafik: `grafik.js` (Häuser, Kneipen, Kartenbilder, Walzen), Figuren mit vier Launen. Brett ist ein stehendes Bild, Figuren sind eigene Ebenen. Keine Filter, keine Mischmodi.

## Stand
- Live: https://brunnerraf-ai.github.io/kneipentour/ (GitHub Pages, main, /docs)
- Phase 1 und 3 gebaut, dazu die Extras. Server-Funktion `kneipe` lädt regeln.js und server.js per Commit-Nummer von jsDelivr.

## Stand 27.12., abends
- 6 Stapel mit je 100 Karten, neu: „Ich hab noch nie“ (ersetzt die freie Wahl am bunten Würfel). Unterwegs: 40 Texte, Effekt = Nummer modulo 8, Reihenfolge der Texte also nicht ändern.
- Weißer Würfel: höchstens 4.
- 5 Ereignisse (Happy Hour, Stromausfall, Razzia, Kistenregen, Liebesalarm): kommen zufällig, frühestens nach einer Runde plus 2 Zügen Pause, nie zweimal dasselbe hintereinander.
- Versteckte Fallen: etwa eine auf 9 Felder, jede geht einmal los. Der Server verschickt nur `entdeckt`, nie `fallen`.
- Nach einer Strafe wartet das Spiel, bis alle „Ich trinke, Prost!“ getippt haben. Nach 40 Sekunden Stillstand geht es trotzdem weiter. Keine sichtbare Uhr.
- Alle Handys hören Würfel, Glücksrad und Automat.
- Werbepause: einmal pro Spiel, wenn die Spitze 40 bis 60 % der Strecke geschafft hat. Ansage, Film (15 s, `werbung.mp4`, am Handy `werbung-klein.mp4`), Dank. Der Film ist die Werbung für Rafaels eigenen Pokertisch, Musik: „Acid Trumpet“, Kevin MacLeod, CC BY 4.0 (steht im Film). Danach geht es von selbst weiter. Ton nur am großen Bildschirm, bei wem gerade dran ist und bei Online-Gästen.
