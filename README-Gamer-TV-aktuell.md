# Gamer-TV aktuell in der Lobby

## Einspielen und einschalten

1. Im bestehenden Lobby-Worker die beiden Dateien unter `src/` übernehmen und den Worker wie gewohnt bereitstellen. Die vorhandene D1-Tabelle `admin_settings` und der bestehende Zeitplan `*/30 * * * *` werden weiterverwendet. Eine neue Datenbankmigration ist nicht nötig.
2. Die fünf Dateien aus `Gamer/` in der angegebenen Ordnerstruktur aktualisieren. Die Dateien unter `tests/` sind für lokale Prüfungen vorgesehen.
3. Als Andili die Lobby öffnen. „Regie“ steht links neben der Online-Anzeige, auch bei ausgeschaltetem Videobereich. Die Quelle ist mit @Schachakte vorbelegt. Falls die Regie ein fehlendes Worker-Secret meldet, wird für den bestehenden Worker ein gültiger YOUTUBE_API_KEY mit Zugriff auf die YouTube Data API v3 benötigt. Den Schlüssel ausschließlich als Secret hinterlegen.
4. Zum Test bei deaktivierter Anzeige „Jetzt aktualisieren“ wählen und den Titel prüfen. Bei einem Quellenwechsel zuerst speichern. Für die Veröffentlichung die Anzeige anhaken, bei Bedarf TV 3 wählen und speichern. Auf Wunsch lässt sich der Senderverweis komplett ausblenden. Bei deaktiviertem Zielsender bleibt er automatisch verborgen.
5. Optional nach erfolgreichem Test die SQL-Datei im Worker-Ordner in D1 ausführen. Sie legt einmalig einen unveröffentlichten Info-Center-Entwurf an. Der Beitrag kann im Editor angepasst und veröffentlicht werden.

## Prüfen

- Als Gast und als Mitglied öffnet sich zuerst „Schach & Aktuelles“. Das Video lädt beim Öffnen seines Reiters ohne Autoplay. Der direkte Senderverweis öffnet für Gäste die Registrierung und Anmeldung. Der bisherige öffentliche Zugang über das Hauptmenü bleibt erhalten.
- Als Mitglied den Wechsel zwischen Aufgaben, Video und Chat testen. Der Player wird beim Verlassen entfernt. Der Chat bleibt angemeldeten Spielern vorbehalten.
- „Jetzt aktualisieren“ prüft die gespeicherte Quelle. Bei einer fehlgeschlagenen Umstellung auf eine andere aktive Quelle bleiben die vorherigen Einstellungen erhalten. Bei einem Abruffehler für dieselbe Quelle bleibt das zuletzt ausgewählte Video gespeichert. Die Regie zeigt Fehler und letzte erfolgreiche Prüfung.
- Der Worker prüft täglich oder montags um 03:00 Uhr deutscher Zeit. „Nur manuell“ überspringt den Zeitplan. Beim Aktivieren oder Wechseln der aktiven Quelle erfolgt eine erste Prüfung. Bereits geöffnete Lobbys lesen den gespeicherten Stand periodisch nach, solange das Video nicht geöffnet ist.
- Bei Playlists zählt die Veröffentlichung des Videos, unabhängig von der Reihenfolge. Große Listen brauchen mehrere API-Aufrufe. Bei einem Abruffehler wird keine Teilauswahl gespeichert.
- Der Shorts-Filter nutzt Dauer und Playerformat. Bis einschließlich drei Minuten werden nur Videos mit erkennbarem Querformat berücksichtigt. Damit können auch normale kurze Videos mit unbekanntem Format entfallen. YouTube kann die Wiedergabe einzelner Videos nachträglich einschränken.
