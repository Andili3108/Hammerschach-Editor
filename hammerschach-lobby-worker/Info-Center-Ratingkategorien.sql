-- Nach erfolgreichem Test optional in der bestehenden D1-Datenbank ausführen.
-- Legt nur einen Entwurf an; keine Veröffentlichung und kein E-Mail-Versand.
-- Wiederholter Import überschreibt keine redaktionellen Änderungen.
INSERT OR IGNORE INTO info_center_items
(id,category,title,summary,body,status,starts_at,show_in_ticker,created_by_user_id,created_at,updated_at)
VALUES
('rating-acht-kategorien-20261202','update','Deine Ratings für Classic und Freestyle',
'Im Profil findest du jetzt für jede Schachart vier eigene Wertungen.',
'Unter Meine Ratings und im Mitgliederprofil stehen jeweils Daily, Standard, Rapid und Blitz. Standard ist eine Live-Partie mit klassischer Bedenkzeit. Ein Klick auf eine Wertung öffnet den zugehörigen Verlauf.

Dein bisheriges Live Classic findest du unter Classic · Standard wieder. Hast du Partien im früheren Sammelbereich Live Freestyle gespielt, findest du sie im Profil unter Frühere Wertung. Neue Freestyle-Standard-Partien beginnen in einem eigenen Bereich bei 1500?.

Besucher finden die Ranglisten unter Partien → Rangliste, Mitglieder unter Mitglieder → Rating-Rangliste. Beide Standard-Ranglisten sind auswählbar. Nach fünf gewerteten Partien in einer Kategorie erscheinst du in deren Rangliste. Freestyle Rapid und Blitz zählen bereits getrennt. Ihre Ranglisten werden später freigeschaltet.',
'draft',strftime('%Y-%m-%dT%H:%M:%fZ','now'),0,'system',strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
