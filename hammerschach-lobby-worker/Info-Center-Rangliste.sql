-- Nach erfolgreichem Test optional in der bestehenden D1-Datenbank ausführen.
-- Legt nur einen Entwurf an; keine Veröffentlichung und kein E-Mail-Versand.
-- Wiederholter Import überschreibt keine redaktionellen Änderungen.
INSERT OR IGNORE INTO info_center_items
(id,category,title,summary,body,status,starts_at,show_in_ticker,created_by_user_id,created_at,updated_at)
VALUES
('rating-rangliste-20261202','update','Die Gamer-Rangliste ist da',
'Entdecke die Platzierungen in Classic und Freestyle.',
'Als Besucher öffnest du die Rangliste unter Partien → Rangliste. Als Mitglied findest du sie unter Mitglieder → Rating-Rangliste und erkennst deinen Platz am Zusatz „du“.

Wähle Classic oder Freestyle und danach die Bedenkzeit. Ab fünf gewerteten Partien in derselben Kategorie erscheint dein Spielername mit Rating und Partienzahl. Bei gleichem angezeigtem Rating teilt ihr euch den Platz.

Alle acht Ranglisten sind zugänglich. Auch Freestyle Rapid und Blitz haben eigene Platzierungen.',
'draft',strftime('%Y-%m-%dT%H:%M:%fZ','now'),0,'system',strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
