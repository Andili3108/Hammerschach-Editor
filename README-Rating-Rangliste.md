# Rating-Rangliste

Prüfpaket auf Basis des freigegebenen lokalen Projektordners. Zur Einführung Worker und Gamer-Oberfläche gemeinsam aktualisieren. Die SQL-Datei kann anschließend einmalig als Info-Center-Entwurf importiert und im Info-Center redaktionell freigegeben werden.

Classic verwendet Daily Classic, Live Rapid und Live Blitz. Freestyle-Daily verwendet Daily Freestyle. Neue Freestyle-Rapid- und Blitzpartien zählen ab Aktualisierung auf getrennte Ratingkonten ab 1500. Beide Ranglisten sind im Menü sichtbar und noch gesperrt. Der öffentliche Lesezugang unterstützt alle sechs Kategorien. Bereits begonnene Partien behalten ihre festgelegte Wertung. Bestehende Live-Freestyle-Werte und Verläufe bleiben erhalten, klassische Freestyle-Live-Bedenkzeiten zählen weiterhin dort. Es gibt keine rückwirkende Aufteilung.

Ab fünf gewerteten Partien in derselben Kategorie wird eine Platzierung angezeigt. Diese Zugangsschwelle gilt unabhängig von der Unsicherheit des Ratings. Das gerundete Rating bestimmt Rang und Gleichstand, zum Beispiel 1, 1, 3. Bei Gleichstand ordnet der Spielername die Zeilen. Alle Spieler auf Rang 1 bis 3 erhalten die Hervorhebung.

Geprüft mit lokaler SQLite-Testdatenbank und fünf automatisierten Tests zu Ratingverlauf, Kategoriezuordnung und Ranglistenabfrage. Browserprüfung mit Testdaten für Besucher und Mitglieder bei 1440 × 900 (Hell), 820 × 1180 (Sanft) und 390 × 844 (Dunkel) in Chromium. Geprüft wurden Menüaufruf, Datenanzeige, eigene Markierung, gesperrte Freestyle-Auswahl und horizontale Überbreite. Echte Apple-Geräte, produktive Daten, vollständige Onlinepartien und Veröffentlichung waren nicht Teil dieser Prüfung.
