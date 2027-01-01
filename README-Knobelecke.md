# Schach-Knobelecke – Änderungspaket

Im Schreibtisch-Projekt sind die Änderungen enthalten. Dieses ZIP ergänzt einen bestehenden Gesamtstand. Beim Einspielen die Ordner zusammenführen. Keine vollständigen Ordner durch die Teilordner aus diesem Paket ersetzen.

## Veröffentlichung

1. Den derzeit verwendeten Lobby-Worker und die DB-Bindung im produktiven Projekt prüfen. Der Standard in Gamer/js/online-session.js ist hammerschach-hammerschach-lobby-worker.webmaster-5bb.workers.dev. Die lokale wrangler.toml nennt hammerschach-gamer-lobby. Keine Umbenennung und kein blindes Deployment auf den abweichenden Namen. Ziel und bisherige Produktionskonfiguration beibehalten.
2. Die drei Dateien unter hammerschach-lobby-worker/src gemeinsam im bestehenden Worker veröffentlichen. Die Tabelle knobel_progress entsteht beim ersten Kontozugriff automatisch in der vorhandenen D1-Datenbank. GET auf /api/account/knobeln muss ohne Anmeldung 401 liefern.
3. Den Inhalt von Gamer einschließlich Knobeln/ mit unveränderter Struktur auf der bestehenden Gamer-Seite veröffentlichen. Die Tests und diese Anleitung gehören nicht ins öffentliche Webverzeichnis.
4. Als Gast und als Mitglied über Training → Knobeln → Schach-Knobelecke öffnen. Es gibt keine Andili-Sperre. Erst nach dem Live-Test den Info-Center-Text einsetzen. Als internes Linkziel gibt es „Training · Schach-Knobelecke“.

## Kurzer Praxistest nach Veröffentlichung

- Desktop, iPad und iPhone: Trainingsmenü, Übersicht, Springer-Auswahl und Rückkehr zur Startseite bzw. Lobby. Auf kleinen Geräten auch ☰ verwenden. Hell, Sanft und Dunkel sowie Brett- und Figurenwechsel prüfen.
- Als Gast eine Dame setzen, neu laden und „Fortsetzen“ wählen. Lösungsvorschau öffnen und zum eigenen Brett zurückkehren. Die eigene Dame muss erhalten bleiben.
- Acht Türme diagonal platzieren. Die Lösung muss ohne Hilfe erkannt werden. Bei einem neuen Versuch vorab „Hinweis“ wählen. Die frühere Bestzeit muss erhalten bleiben.
- Als Mitglied den Gaststand bewusst übernehmen. Nach „Im Konto gespeichert“ auf einem zweiten Gerät prüfen. Beim Abmelden darf der Kontostand im Gastmodus nicht erscheinen.
- Bei einer Springerreise die Musterlösung abspielen, pausieren und schrittweise zurückgehen. Eine erfolglose begrenzte Suche nach einer Fortsetzung bedeutet nicht zwingend eine Sackgasse.

Automatische Prüfungen im Gesamtprojekt mit Node 24 aus dem Worker-Verzeichnis: node --test tests/knobeln.test.mjs
Die Tests verwenden simulierte Klicks und eine temporäre SQLite-Datenbank. Sie ersetzen keinen Sichttest.
