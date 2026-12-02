# Hammerschach-Gamer – Online-System

Stand: 13. September 2026

Der Cloudflare Worker ist das vollständige Online-Backend des Hammerschach-Gamers. Die frühere Ausbaustufe, die nur Räume und Rollen ohne Zugsynchronisierung enthielt, ist überholt.

## Aktueller Funktionsumfang

- synchronisierte Live- und Daily-Partien einschließlich Zuschauerzugang
- klassische Startstellung und Freestyle/Chess960
- registrierte Mitglieder, Gastspieler, Login, E-Mail-Bestätigung, Korrektur einer falsch eingegebenen Registrierungsadresse und Kennwort-Wiederherstellung
- offene Angebote, persönliche Einladungen, Revanchen und E-Mail-Benachrichtigungen
- acht getrennte Ratingbereiche (Classic und Freestyle mit jeweils Daily, Standard, Rapid und Blitz) sowie Partienarchiv und PGN-Ausgabe
- private Gamer-Momente mit optionaler persönlicher Kurznotiz und dauerhaftem Archivschutz
- Mitgliederprofile, Profilbilder, Anwesenheitsstatus, Favoriten und persönliche Nachrichten
- Mitglieder-Chat und privater Partie-Chat einschließlich Moderationsmeldungen
- öffentliche Partien, Hammerschach TV, Info-Center und Lobby-Ticker
- Daily-, Themen-, Gruppen-, Schweizer-, K.-o.- und Arena-Turniere
- Admin-Systemübersicht, Mitgliederverwaltung, Moderation, Fairplay-Daten und Sicherungsschnittstellen

Die eigentliche Spielstellung wird in `GameRoom` Durable Objects synchronisiert. Der globale Mitglieder-Chat verwendet das `GlobalChat` Durable Object. Dauerhafte Account-, Partie-, Nachrichten-, Turnier- und Verwaltungsdaten liegen in D1; Profilbilder werden im R2-Bucket gespeichert.

## Ordner

- `Gamer/` enthält die Weboberfläche und wird als statische Anwendung ausgeliefert.
- `hammerschach-lobby-worker/src/index.js` enthält Worker-Routen, WebSocket-Verbindungen und beide Durable Objects.
- `hammerschach-lobby-worker/src/opening-catalog.js` stellt den serverseitig verwendeten Eröffnungskatalog bereit.
- `wrangler.toml` beschreibt Worker, Cron-Aufruf, D1-, R2- und Durable-Object-Bindings.

## Verbindung der Oberfläche

Die produktive Worker-Adresse steht in `Gamer/js/online-session.js` in `ONLINE_WORKER_URL`. Alternativ kann sie vor dem Laden der Online-Skripte über `window.HAMMERSCHACH_ONLINE_WORKER_URL` gesetzt werden.

Die öffentliche Gamer-Adresse wird im Worker über `GAMER_PUBLIC_URL` konfiguriert. Sie wird unter anderem für Einladungs-, Bestätigungs- und Wiederherstellungslinks verwendet.

Bei einer neuen Registrierung verlangt die Oberfläche die Mailadresse zweimal und weist auf ausgewählte typische Domain-Tippfehler hin. Nach der Registrierung sowie nach einem mit korrektem Kennwort versuchten Login eines noch unbestätigten Accounts zeigt sie die hinterlegte Empfängeradresse ausdrücklich an. Von dort kann die Adresse korrigiert oder die Bestätigungsmail erneut angefordert werden. Die Adresse wird bei einem Loginfehler nur ausgegeben, nachdem das Kennwort erfolgreich geprüft wurde.

## Cloudflare-Bindings

Die mitgelieferte `wrangler.toml` erwartet:

- Durable Object `GAME_ROOM` mit Klasse `GameRoom`
- Durable Object `GLOBAL_CHAT` mit Klasse `GlobalChat`
- D1-Datenbank `DB`
- R2-Bucket `AVATARS`
- täglichen Cron-Aufruf für fällige Hintergrundarbeiten

Die notwendigen Tabellen werden vom Worker bei Bedarf angelegt beziehungsweise ergänzt. Vor einem produktiven Austausch sollte trotzdem eine aktuelle Sicherung vorhanden sein.

## Konfiguration und Secrets

Öffentliche Variablen gehören in `wrangler.toml`; Zugangsdaten werden ausschließlich als Worker-Secrets gesetzt und nicht in das Paket geschrieben.

Je nach verwendeten Funktionen unterstützt der Worker unter anderem:

- `ADMIN_USER_ID`
- `DO_BACKUP_TOKEN`
- `MAIL_PROVIDER`
- `MAILJET_API_KEY`, `MAILJET_SECRET_KEY`, `MAILJET_FROM_EMAIL`, `MAILJET_FROM_NAME`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME`
- `YOUTUBE_API_KEY` für die automatische TV-Kanalsuche

## Lokal testen

Voraussetzungen sind Node.js und eine aktuelle Wrangler-Version. Im Worker-Ordner:

```bash
npm install
npm run dev
```

Danach mindestens `/health`, Registrierung/Login, Raumbeitritt, Zugsynchronisierung und die verwendeten D1-/R2-Funktionen in der lokalen Cloudflare-Umgebung prüfen. Die HTML-Datei sollte über HTTP geladen werden; beim direkten Öffnen als `file:`-Datei muss eine erreichbare Worker-Adresse konfiguriert sein.

Die Korrektur einer falsch eingegebenen Registrierungsadresse verwendet `POST /api/auth/email-correction`. Sie ist ausschließlich für noch nicht bestätigte Accounts verfügbar, verlangt Benutzername und Kennwort und entwertet bei erfolgreicher Anforderung alle vorherigen Registrierungs- und Korrektur-Tokens. Die korrigierte Adresse ersetzt die unbestätigte Fehleingabe sofort, der Account bleibt jedoch bis zum Klick auf den neuen Bestätigungslink gesperrt.

## Deployment

```bash
npm run deploy
```

Nach dem Deployment:

1. `/health` aufrufen.
2. Login und Mitglieder-Lobby prüfen.
3. Eine Testpartie mit zwei getrennten Sitzungen öffnen und mindestens einen Zug synchronisieren.
4. Zuschauerlink, Partie-Chat und Rückkehr zur Lobby prüfen.
5. Bei Änderungen an Datenhaltung, Mail oder Turnieren die betroffenen Verwaltungs- und Sicherungsfunktionen kontrollieren.

Worker und Weboberfläche bilden gemeinsam eine Version. Werden Schnittstellen, Zustände oder sichtbare Online-Funktionen geändert, muss diese Dokumentation zusammen mit dem Gamer aktualisiert werden.


## Update: zentrale Einstellungen (13. September 2026)

Zuerst den Worker mit `src/index.js` und dem neuen Modul `src/gamer-preferences.js` aktualisieren, anschließend die geänderten Gamer-Dateien hochladen. Die vorhandenen übrigen Dateien müssen erhalten bleiben. Das Änderungs-ZIP enthält ausschließlich neue und geänderte Dateien, kein vollständiges Gamerpaket.

Der Worker bietet authentifizierte GET- und POST-Aufrufe auf `/api/account/preferences`. Er legt die D1-Tabelle `gamer_preferences` beim ersten Zugriff selbst an; vorhandene Tabellen werden nicht verändert. POST akzeptiert nur bekannte Felder und Werte und führt Teiländerungen atomar per `json_patch` zusammen. Brettgrößen gehören nicht zu diesen Kontodaten. Neue persönliche Mitgliedereinladungen prüfen die gespeicherte Einladungsregel vor Registrierung und Mailversand. „Lieblingsmitglieder“ bezeichnet die Favoritenliste des Empfängers. Geteilte Raumlinks, Revanchen, Turniere und laufende Partien sind davon unabhängig.

Das Handbuch in `Gamer/index.html`, Abschnitt 16, erklärt das Zahnrad, die Speicherung, die Daily-/Live-Unterschiede und die Werkstatt-Anbindung. Die Darstellungseinstellungen werden auch beim Laden eines bisher ungeöffneten Werkstatt-Bretts übertragen. Eigenständig geöffnete Werkstatt-Seiten behalten ihre örtlichen Auswahlmöglichkeiten.

Ohne den aktualisierten Worker funktionieren lokale Anzeige- und Spieleinstellungen. Die Oberfläche meldet die fehlende Kontosynchronisierung ausdrücklich; geräteübergreifende Speicherung und die Einladungsregel benötigen den aktualisierten Worker. Ein fehlgeschlagener Schreibvorgang bleibt im lokalen Kontocache für einen erneuten Versuch erhalten. Bereits im Cache vorhandene Änderungen können über „Kontospeicherung erneut versuchen“ übertragen werden. Einstellungen werden beim Login/Kontowechsel geladen; die Brettgröße bleibt auf dem Gerät.

### Prüfung dieser Änderung

- JavaScript-Syntax einschließlich eingebetteter Skripte geprüft.
- Lokale Browsertests für Desktop und schmale Mobilansicht; Einstellungsfenster, tatsächliche Farb-/Figurenwechsel, Neuladen und alle acht Werkstatt-Frames geprüft.
- Live-Zugbestätigung und Premove-Freigabe/-Sperre über den vorhandenen Zugablauf geprüft.
- Daily-Vorschau, nachträgliches Abschalten der Bestätigung ohne automatisches Absenden, passende/falsche/doppelte Serverbestätigung und beide Auswahlreihenfolgen mit lokalen Testdaten geprüft.
- Kontosynchronisierung, fehlgeschlagenes Speichern, erneuter Versuch und Wechsel zwischen zwei Accounts mit einer lokalen API-Nachbildung geprüft.
- Backend-Routen mit authentifizierten/unauthentifizierten Testaufrufen, Eingabevalidierung, Teiländerungen und Account-Trennung mit einer lokalen SQLite-Datenbank geprüft; Einladungsregeln einschließlich Empfänger-Favoriten geprüft.

Die lokale Prüfung enthält keine Bereitstellung und keinen Test gegen das produktive Cloudflare-Konto oder echte Mitgliederpartien. Nach der Bereitstellung mit zwei eigenen Testkonten eine Live- und eine Daily-Partie spielen und die Kontosynchronisierung auf einem zweiten Gerät prüfen.


## Update: Partienliste und bestätigter Angebotsfix (6. November 2026)

Die zentrale Einstellung `gamesAsList` ist ein boolesches Kontofeld mit Standard `false`. Die vorhandene lokale Speicherung und GET/POST-Kontosynchronisierung übernehmen es; `src/gamer-preferences.js` muss das Feld akzeptieren. Eine zusätzliche Datenbankmigration ist nicht erforderlich. Ohne Häkchen bleiben Brett-Kacheln erhalten. Mit Häkchen werden eigene und fremde laufende Partien als Zeilen dargestellt, bestehende Chroniklisten verdichtet. Große Partiebretter bleiben unverändert. Erste Schritte und Handbuch (Abschnitte 8 und 16) erläutern die Bedienung.

Öffentliche Daily-Angebote werden in der Oberfläche anhand der bereits geladenen eigenen offenen Angebote erkannt. „Angebot zurückziehen“ nutzt DELETE `/api/open-offers/ROOM`; persönliche Einladungen verwenden weiterhin DELETE `/api/daily-games/ROOM`. Die serverseitigen Eigentümer- und Annahmeprüfungen bleiben bestehen. Die frühere Fehlzuordnung im Client ist korrigiert und vom Nutzer bestätigt. Details und Tests stehen in README-Daily-Angebot-Loeschfix.md im Projektstamm.
