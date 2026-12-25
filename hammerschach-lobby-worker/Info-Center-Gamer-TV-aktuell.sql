-- Optionaler Entwurf. Keine Veröffentlichung und kein Mailversand.
INSERT OR IGNORE INTO info_center_items
(id,category,title,summary,body,status,starts_at,show_in_ticker,created_by_user_id,created_at,updated_at)
VALUES
('gamer-tv-aktuell-20261225','update','Gamer-TV aktuell – ein Video direkt in der Lobby',
'Jetzt kannst du zwischen Schachaufgaben, aktuellen Videos und dem Mitglieder-Chat wechseln.',
'Schon die Aufgabe des Tages gelöst? Dann schau doch mal bei „Gamer-TV aktuell“ vorbei. Auf der Startseite und in der Lobby kannst du das Video direkt im Reiter starten.

Unter „Schach & Aktuelles“ findest du wie gewohnt die Aufgaben der Woche, den Gamer-Ticker und das Schwarze Brett. Angemeldete Mitglieder erreichen den Chat über einen eigenen Reiter.

Das Video kannst du auch ohne Anmeldung ansehen. Wenn „Weitere Videos ansehen“ eingeblendet ist, öffnet der Direktlink für Mitglieder den passenden Gamer-TV-Sender. Gäste gelangen zur Anmeldung.',
'draft',strftime('%Y-%m-%dT%H:%M:%fZ','now'),0,'system',strftime('%Y-%m-%dT%H:%M:%fZ','now'),strftime('%Y-%m-%dT%H:%M:%fZ','now'));
