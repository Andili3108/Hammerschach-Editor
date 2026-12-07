CREATE TABLE IF NOT EXISTS newsletter_issue (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, articles TEXT NOT NULL CHECK(json_valid(articles)),
 status TEXT NOT NULL DEFAULT 'Entwurf' CHECK(status IN ('Entwurf','Aktiviert','Deaktiviert')),
 automatic INTEGER NOT NULL DEFAULT 0, number INTEGER UNIQUE, published TEXT,
 revision INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_one_auto ON newsletter_issue(automatic)
 WHERE automatic=1 AND status='Entwurf';
-- This register survives deletion. It supplies both the number and the last publication date.
CREATE TABLE IF NOT EXISTS newsletter_register(number INTEGER PRIMARY KEY, published TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS newsletter_used(
 key TEXT PRIMARY KEY, number INTEGER NOT NULL, title TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS newsletter_history(
 id TEXT NOT NULL, revision INTEGER NOT NULL, changed TEXT NOT NULL,
 status TEXT NOT NULL, title TEXT NOT NULL, articles TEXT NOT NULL,
 PRIMARY KEY(id,revision)
);
CREATE TRIGGER IF NOT EXISTS newsletter_record AFTER UPDATE ON newsletter_issue
WHEN NEW.number IS NOT NULL BEGIN
 INSERT OR IGNORE INTO newsletter_register VALUES(NEW.number,NEW.published);
 INSERT INTO newsletter_history VALUES(NEW.id,NEW.revision,NEW.updated,NEW.status,NEW.title,NEW.articles);
 INSERT OR IGNORE INTO newsletter_used(key,number,title)
 SELECT k.value,NEW.number,json_extract(a.value,'$.title')
 FROM json_each(NEW.articles) a, json_each(a.value,'$.keys') k WHERE NEW.status='Aktiviert';
END;
CREATE TRIGGER IF NOT EXISTS newsletter_delete_versions AFTER DELETE ON newsletter_issue BEGIN
 DELETE FROM newsletter_history WHERE id=OLD.id;
END;
