# Gamer-Aktuell · Testpaket

## Einspielen

Das ZIP enthält die Änderungen relativ zum bisherigen Projektstamm. Die Verzeichnisse `Gamer/` und `hammerschach-lobby-worker/` werden im Projektstamm mit den gleichnamigen vorhandenen Verzeichnissen zusammengeführt. Vor einem Upload den zu ersetzenden Stand sichern.

1. Für einen getrennten Test Frontend und Lobby-Worker in der Testumgebung zusammen aktualisieren. Die bestehenden Bindungen für D1 und die Anmeldung verwenden. Im Test-Worker muss `GAMER_PUBLIC_URL` auf die zugehörige **statische Gamer-Startseite** mit abschließendem Schrägstrich zeigen. Von dort liest der Worker den Artikelkatalog und die freigegebenen Archivdateien. Der übliche Gamer-API-Endpunkt des Frontends muss zum Test-Worker gehören.
2. Den Lobby-Worker mit seinem vorhandenen Buildverfahren bereitstellen. Die Dateien unter `tests/` sind für lokale Prüfungen bestimmt. Die Frontend-Dateien unter `Gamer/` mit den angegebenen Pfaden übernehmen. Das Paket enthält weder Deployment noch Datenbankexport.
3. Als Andili anmelden. Unter **Mein Profil → Admin-Systemübersicht → Gamer-Aktuell** zunächst „Öffentlich eingeschaltet“ ausgeschaltet lassen. „Neue Meldung“ öffnen, Text und Bereich wählen, bei Bedarf einen Inhalt auswählen, „Meldung aktiviert“ setzen und speichern.
4. Über „Startseite testen“ bzw. „Lobby testen“ die gültigen Meldungen prüfen. Die Startseitenvorschau filtert nach Besucherrechten. Zum Layouttest in der eigenen Lobby „Vorschau auch in meiner Lobby anzeigen“ anhaken und die Verwaltung schließen. Das gilt für den aktuellen Tab bis zum Abschalten, Abmelden oder Neuladen. Die eingebettete Startseitenvorschau bildet die Auswahl und Bedienung ab. Das tatsächliche Besucher-Headerlayout lässt sich im freigeschalteten **Testsystem** mit einem abgemeldeten Browser prüfen.
5. Die spätere öffentliche Freischaltung erfolgt über „Öffentlich eingeschaltet“ und „Einstellungen speichern“. Offene, sichtbare Startseiten und Lobbys fragen Änderungen spätestens beim nächsten regulären Abruf nach etwa einer Minute ab. Ein Klick prüft das Ziel zusätzlich. Bei einem Fehler blendet der Gamer die betroffene Meldung aus.

## Datenbank

Die Einstellungen und Meldungen liegen in der vorhandenen D1-Tabelle `admin_settings` unter dem neuen Schlüssel `gamer_aktuell_v1`. Bis zum ersten Speichern gilt der Ausgangszustand „aus“, acht Sekunden, keine Meldungen. Pro Speichervorgang vergleicht der Worker den gelesenen Stand, damit zwei offene Verwaltungssitzungen sich nicht überschreiben. Ein manueller SQL-Import entfällt. Zum Abschalten genügt der globale Schalter.

## Redaktion und Linkziele

- Die kleinste Positionszahl erscheint zuerst. Start und Ende sind optional. Die Eingabe erfolgt in der Ortszeit des Browsers, die Speicherung in UTC. Das Ende ist exklusiv. Ein unveröffentlichter Inhalt lässt sich vorbereiten, sobald seine Datenquelle einen Entwurf enthält. Die Freigabe des Inhalts erfolgt in seinem Ursprungsmodul.
- Schach aktuell verwendet für bisherige Navigation, Lesestand und Gamer-Aktuell denselben Artikelkatalog. Neue redaktionelle Artikel dort mit stabiler Kennung, Titel und Pfad wie bisher registrieren. Die eigentliche Liste liegt nun in `Gamer/js/schach-aktuell-katalog.js`. Die vorhandenen Menüs im Modul weiterhin wie üblich pflegen. Gamer-Aktuell benötigt keinen zweiten Eintrag. Der Worker prüft die Artikelkennung im Zieldokument.
- Info-Center, Schwarzes Brett, Turniere, TV und persönliche Schachchronik beziehen ihre Inhalte aus den vorhandenen Datenquellen. Ein geänderter Titel behält seine Verknüpfung. Bei einem nicht verfügbaren Ziel zeigt die Verwaltung den Grund. Zum Wiederherstellen ein gültiges Ziel wählen oder die Meldung beenden.
- Bei einer **konkreten persönlichen Chronikpartie** kann Andili eine eigene Partie auswählen. Nur deren Teilnehmer erhalten die Meldung. Die allgemeine Chronik öffnet für jedes Mitglied seine eigene Ansicht „Meine Partien → Beendet“.
- Das **Partienarchiv** bietet die konfigurierten Archive und eine Suche nach Spielern, Turnier oder Datum. „Weitere Partien laden“ erweitert die Auswahl. Der Reader öffnet die konkrete Partie anhand ihrer PGN-GameId oder einer eindeutigen Kombination aus Spielern, Datum, Veranstaltung, Runde und Ort. Mehrdeutige Einträge bleiben bei der Einzelauswahl außen vor. Eine geänderte Archivdatei wird erneut geprüft. Bei großen Archiven kann der erste Zugriff länger dauern.
- Für manuelle Ziele akzeptiert der Worker registrierte interne Adressen, etwa `Trainer/`, einen publizierten Artikelpfad, `?info=…` oder einen internen Bereichsverweis wie `#ziel=webapp`. Die Navigation verwendet die geprüfte Bereichsaktion. Mitgliederschutz und Veröffentlichungsregeln gelten auch hier.
- Der Bereichskatalog liegt in `hammerschach-lobby-worker/src/aktuell-ziele.js`. Ein neuer Bereich mit vorhandener Navigationsschaltfläche benötigt dort eine Kennung, einen Anzeigenamen, die Button-ID und gegebenenfalls die Mitgliederbeschränkung. Die Verwaltung übernimmt ihn automatisch. Individuelle Inhalte erhalten einen Datenquellenadapter und bei Bedarf einen gezielten Öffnungsweg.

## Anzeige

Auf Touchgeräten im Hochformat erscheint die öffentliche Besuchermeldung im Header unter der Statusanzeige. Ihr Text darf umbrechen. Am Desktop nutzt die Besucherleiste die erste Zeile des bestehenden Desktop-Headergitters vor den Symbolen. Der große Besucher-Header beginnt im aktuellen Layout bei 1101 CSS-Pixeln. In der Mitglieder-Lobby steht die Leiste auf Touchgeräten im Hochformat zwischen Chat und Online-Anzeige. Der Text darf dort umbrechen. Auf dem Desktop und auf Tablets im Querformat steht sie ab 950 CSS-Pixeln im aktiven Header über der Begrüßung. Im großen Header erhält sie bei aktivem Weihnachtsmodus Platz zwischen den Tannenzweigen. Auf Touchgeräten berücksichtigt sie zusätzlich Geräteformat und Ausrichtung. Ohne passende Meldungen erscheint keine Leiste. Bei reduzierter Bewegung beginnt die Rotation pausiert und lässt sich ohne Überblendung starten.

## Durchgeführte Prüfungen

82 lokale automatisierte Prüfungen bestanden, davon zehn neue Tests. Verwendet wurden Node.js 24, eine lokale SQLite-Testdatenbank mit D1-Schnittstelle, lokale Gamer-Dateien und für die Oberflächenlogik simulierte DOM-, Geräte- und Timerzustände.

- Worker-Einstieg, echte Sitzungsauflösung gegen Testdaten, Zugriffsschutz, Standardeinstellung „aus“, Andili-Vorschau, Freigabe und Speicherung, Reihenfolge, Zeitfilter, Änderungen, Löschung und Versionskonflikt.
- Dynamische Auswahl, Entwürfe, geänderte Titel, entfernte Ziele, Mitgliederschutz auch bei manuellen Adressen, persönliche Chronik, Turnierfreigabe, TV-Kanäle, Archivsuche mit lokaler PGN-Datei und Aktualisierung des Artikelkatalogs.
- Auswahl der Oberfläche für Desktop, Tablet, kompakten Besucher-Header und Telefon, Rotation, Pause, Fortsetzen, reduzierte Bewegung, Einzelmeldung, Meldung ohne Link und leerer Zustand.
- Ausgewählte bestehende Tests für Artikel-Lesestand, Besucherschutz, Schachecke einschließlich Nachrichtenticker, Schwarzes Brett, TV-Automatik, Bildschirmoptimierung, Farbwahl und Weihnachtsmodus.

## Offene Sicht- und Integrationstests

Der lokale Browserstart und der Zugriff des eingebauten Browsers auf lokale Dateien waren in der Arbeitsumgebung gesperrt. Die automatisierten Gerätetests prüfen daher die Anzeigelogik. Offen sind die geometrische und optische Kontrolle im tatsächlich gerenderten Header, die vollständige Bedienung des Adminformulars und der Ende-zu-Ende-Klick in den einzelnen Originalmodulen. Ein Deployment auf Cloudflare und Tests mit der produktiven Datenbank wurden nicht durchgeführt.

Für die Abnahme im Testsystem:

1. Eine verlinkte Meldung sowie eine reine Textmeldung anlegen. Mit einer einzelnen Meldung beginnen, anschließend beide aktivieren. Reihenfolge, Pause, Fortsetzen, Ein- und Ausschalten sowie Ausblenden nach einem kurzen Gültigkeitsende prüfen.
2. Am Desktop alle drei Farbmodi, Weihnachtsmodus an/aus und automatische Bildschirmoptimierung an/aus durchsehen. Logo, Status, Symbolleiste, Chat und Online-Anzeige sollen an ihren ursprünglichen Positionen bleiben. Den Gamer-Ticker separat öffnen.
3. Auf dem iPad hoch und quer sowie auf dem Smartphone in beiden Ausrichtungen prüfen. Im kompakten Besucher-Header die Zeile unter der Begrüßung im Hochformat und die Ausblendung im Querformat prüfen. Die Lobby separat prüfen.
4. Gast, Mitglied und Andili getrennt testen. Je einen konkreten Bericht, Info-Center-Beitrag, Aushang, TV-Kanal, ein Turnier, einen eigenen Chronikeintrag und eine Archivpartie öffnen. Im Testsystem einen Entwurf freigeben, umbenennen und wieder ausblenden. Die angebotenen Ziele und Meldungen entsprechend kontrollieren.
