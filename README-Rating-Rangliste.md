# Gamer-Ratings und Ranglisten

Gamer-Dateien und Lobby-Worker gemeinsam aktualisieren. Die bestehenden Tabellen nehmen die neue Kategorie ohne Datenmigration auf. Bei Bedarf legt Info-Center-Ratingkategorien.sql einen neuen Entwurf an. Der Import ist wiederholbar.

| Bedenkzeit | Classic | Freestyle |
|---|---|---|
| Daily | daily_classic | daily_freestyle |
| Standard | live_classic | freestyle_standard |
| Rapid | live_rapid | freestyle_rapid |
| Blitz | live_blitz | freestyle_blitz |

Der Worker legt beim Partiestart Schachart und Bedenkzeit fest. Die Standard-Auswahl verwendet intern weiterhin die bestehende Zeitsteuerung „classic“. Das Glicko-2-Verfahren, der Startwert 1500 und die bisherigen Kriterien für gewertete Partien gelten weiter. Gleichzeitig eintreffende Abschlüsse verarbeitet der zentrale Ratingdienst nacheinander. Eine erneut gemeldete Raum-ID wird nur einmal gewertet.

Classic Standard führt das Konto Live Classic fort. Bereits vorhandene getrennte Rapid-, Blitz- und Daily-Konten bleiben erhalten. Frühere Live-Freestyle-Partien wurden gemeinsam gewertet. Auch die gespeicherte Veränderung einer einzelnen Partie beruht auf diesem gemeinsamen Konto. Deshalb werden diese Werte nicht auf neue Kategorien umgebucht. Ein bereits gestartetes Spiel mit festgeschriebener alter Kategorie schließt auf diesem Konto ab. Im eigenen Konto und im Mitgliederprofil erscheinen Altwert und Verlauf bei mindestens einer solchen Partie unter „Frühere Wertung“. Der Altbestand hat keine Rangliste. Freestyle Standard beginnt eigenständig bei 1500?.

Im eigenen und im Mitgliederprofil stehen Classic links und Freestyle rechts. Daily, Standard, Rapid und Blitz bilden vier gemeinsame Zeilen. Der historische Sammelbereich steht bei vorhandenen Partien darunter.

Alle acht Ranglisten sind auswählbar. Die Platzierung erfordert fünf gewertete Partien je Kategorie und richtet sich nach dem gerundeten Rating, bei Gleichstand etwa 1, 1, 3. Nur eine bestätigte Mitgliedersitzung erhält Profilkennungen und Avatar-Verfügbarkeit bzw. Änderungszeitpunkt. Die Bilder werden über den geschützten Mitgliederzugang beim Scrollen nachgeladen.

## Lokal geprüft

Elf automatisierte Tests mit Testdaten. Die Prüfung umfasst die acht Startkategorien, Speicherung von je fünf Ergebnissen, wiederholte und gleichzeitige Abschlussmeldungen, Zähler, Ratingverlauf, Mindestpartien, Gleichstände, öffentlichen Datenumfang und Abgrenzung des Altbestands. Historische Daten ohne gespeicherten Freestyle-Ratingtyp bleiben im damaligen Sammelbereich.

Chromium mit Testdaten: Besucher- und Mitgliedermenüs, beide Standard-Ranglisten, Sperren, eigene Markierung, Anzeige von acht Profilkarten und optionalem Altbestand im eigenen sowie im Mitgliederprofil. Bildschirmgrößen 1440 × 900 (Hell), 820 × 1180 (Sanft) und 390 × 844 (Dunkel). Für die Prüfung wurden weder produktive Konten noch echte Apple-Geräte verwendet.


Die aktualisierte Kartenansicht wurde mit 80 lokalen Testeinträgen für beide Rollen bei den drei oben genannten Bildschirmgrößen geprüft, einschließlich Freestyle Rapid und Blitz, Profilspalten, Dialogposition und Rückkehr zum Listenanfang. Ein zusätzlicher Chromium-Mausradtest bestätigte die unveränderte Hintergrundposition am Listenende und nach dem Schließen (500 px). Die aktuelle API-Prüfung umfasst sieben bestandene Ratingtests. Produktivdaten und Wischgesten auf physischen Geräten wurden nicht geprüft.
