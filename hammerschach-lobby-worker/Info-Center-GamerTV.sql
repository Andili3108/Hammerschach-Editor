-- Nach erfolgreichem Test optional in der bestehenden D1-Datenbank ausführen.
-- Legt nur einen Entwurf an; keine Veröffentlichung und kein E-Mail-Versand.
-- Wiederholter Import überschreibt keine redaktionellen Änderungen.
INSERT OR IGNORE INTO info_center_items
(id,category,title,summary,body,status,starts_at,show_in_ticker,created_by_user_id,created_at,updated_at)
VALUES
('gamertv-automatische-videoauswahl-20261201','update',
'Gamer-TV: passende Videos automatisch entdecken',
'Neue Beiträge können jetzt automatisch in einem Gamer-TV-Sender erscheinen. Du wählst bequem aus der Videoliste.',
'Gamer-TV kann passende Videos eines YouTube-Kanals automatisch sammeln. So findest du zum Beispiel Analysen zu einem bestimmten Turnier zusammen auf einem Sender.

Öffne Gamer-TV und wähle wie gewohnt deinen Sender. Bei einer automatischen Videoauswahl öffnet „Videos dieses Kanals“ die Liste mit Vorschaubildern. Tippe auf einen Beitrag, um ihn direkt im Gamer anzusehen. Die Reihenfolge kann mit den neuesten oder den ältesten Beiträgen beginnen.

Neue passende Videos werden ungefähr alle 30 Minuten ergänzt. Dein laufendes Video wird dabei nicht unterbrochen. Bereits gefundene Beiträge bleiben erhalten, wenn neuere Uploads hinzukommen. Sollte YouTube vorübergehend nicht erreichbar sein, bleibt die zuletzt verfügbare Auswahl bestehen.

Die Sammlung beginnt mit den zuletzt von YouTube bereitgestellten Videos; sie ist kein vollständiges Archiv aller früheren Uploads. Einzelne Videos können durch YouTube später entfernt oder für die Wiedergabe hier eingeschränkt werden. Wähle dann einen anderen Beitrag aus der Liste.

Die gewohnte Senderauswahl, einzelne Videos, YouTube-Playlists, Livestreams und Liveboards stehen weiterhin bereit.

Kostenlos. Werbefrei. Einfach Schach erleben.',
'draft',strftime('%Y-%m-%dT%H:%M:%fZ','now'),0,'system',strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
