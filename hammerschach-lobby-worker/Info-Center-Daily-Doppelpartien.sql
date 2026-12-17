-- Nach erfolgreichem Test optional in der bestehenden D1-Datenbank ausführen.
-- Legt nur einen Entwurf an; keine Veröffentlichung und kein E-Mail-Versand.
-- Wiederholter Import überschreibt keine redaktionellen Änderungen.
INSERT OR IGNORE INTO info_center_items
(id,category,title,summary,body,status,starts_at,show_in_ticker,created_by_user_id,created_at,updated_at)
VALUES
('daily-doppelpartien-20261217','update','Einmal Weiß, einmal Schwarz',
'Du kannst jetzt zwei Daily-Partien gemeinsam anbieten oder ein Mitglied dazu einladen.',
'Öffne „Spielen“ und wähle den Reiter „Daily-Partie“. Mit „Zwei Partien“ spielt ihr gleichzeitig an zwei Brettern. Jeder übernimmt einmal Weiß und einmal Schwarz. Auch bei Freestyle beginnt ihr auf beiden Brettern mit derselben Stellung.

Eine einzige Annahme genügt. Beide Partien findest du unter „Meine Partien“. Jede hat ihre eigene Zugfrist und ihr eigenes Ergebnis. Bei gewerteten Partien zählt jedes Ergebnis einzeln.

Für Blitz, Rapid und Standard wählst du „Live-Partie“. Wenn ihr zu zweit an einem Gerät spielen möchtet, öffnet „Zusammen spielen“.',
'draft',strftime('%Y-%m-%dT%H:%M:%fZ','now'),0,'system',strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
