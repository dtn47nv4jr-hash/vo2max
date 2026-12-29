# VO₂max Training

Persönliche Trainings-Web-App für das iPhone. Sie bietet jeden Tag die passende Einheit aus einem 12-Wochen-Plan an (Kraft, Zone 2, Intervalle nach ärztlicher Freigabe) und speichert Gewichte, Zeiten, Puls und die morgendliche Erholungsampel.

- Pausen-Timer zwischen den Sätzen (60, 90 oder 120 s), startet beim Abhaken eines Satzes; am Ende Countdown-Ton 3-2-1, langer Schlusston und 3 Sekunden Blinken. Seit 1.14 laufen Hörbuch oder Musik dabei weiter (Ton folgt dann dem Stummschalter); unter „Mehr“ umschaltbar.
- Watt, Trittfrequenz und Widerstandsstufe an den Studiogeräten sowie Einbeinstand in Sekunden je Bein, jeweils mit dem letzten Wert zum Vergleich.
- Monatlicher 30-Sekunden-Aufstehtest im Balance-Block am Sonntag; Bulgarian Split Squats je Bein getrennt erfasst (seit 1.7).
- Sonntag auch zuhause: „Zuhause Claude“ (Zone-2-Zirkel mit Band und Hanteln) oder „Zuhause Mark“ (Mark-Lauren-Videos der Reihe nach, dazu Balance, Griff und Stretch), seit 1.8. Seit 1.12 auch Di und Do: „Zuhause Mark“ als Bodyweight-Variante von Kraft A und B (Liegestütz, Kniebeuge, Rudern mit Band, Hüftheben, Klimmzug mit Fußhilfe, Split Squats, einbeiniges Kreuzheben, Hüftabduktion mit Band).
- Farben je Bereich (seit 1.9): Aufwärmen gelb, Kraft orange, Ausdauer blau, Intervalle rot, Balance violett, Beweglichkeit pink; jeder Baustein als farbige Kachel, Tage in der Wochenansicht mit Farbstreifen.
- Schneller Satz (⚡) bei jeder Kraftübung wählbar: Gewicht etwa 55 %, 8 Wdh.; zählt nicht für den Fortschrittsvorschlag.
- Rudergerät: Zeit, Strecke und Schläge vom Endbildschirm eintragen – die App rechnet Ø /500 m, Ø-Watt und Ø-Schlagzahl aus; eigener Hinweis zu Schlagzahl und Watt für Zone 2.
- Kopfschmerz-Protokoll mit Schmerzmitteln (seit 1.13 auch nachträglich: „+ Kopfschmerz eintragen“ in der Tagesansicht jedes vergangenen Tages), Nackenverspannung, Schlafposition, automatisch ergänztem Training am Vortag, Monatsübersicht und Bericht für den Arzt.
- Haltung (seit 1.11): Haltungsübungen zuhause Mo, Mi, Fr und So (Theraband: Frontziehen, Rudern, Außenrotation; Bodendrücken), Hüftabduktion Di und Do (seit 1.11.1 fester Teil der Einheit), Hüftadduktion Do als Zusatz; Haltungshinweis bei allen Oberkörperübungen.
- Funktioniert nach dem ersten Laden komplett offline (Service Worker).
- Alle Einträge bleiben im Speicher des Geräts; Export als JSON (Backup) und CSV (Excel) über das Teilen-Menü.
- Installation: Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

Bei Änderungen an den Dateien in `sw.js` die Konstante `CACHE` hochzählen.
