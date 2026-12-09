# Gamer-Newsletter · Testpaket vom 7. Dezember 2026

## Testaufbau

Ausgangspunkt ist der freigegebene Ordner Hammerschach-Gamer auf dem Schreibtisch vom 7. Dezember. Das ZIP enthält geänderte und neue Programmdateien, zwei lokale Tests und diese Anleitung. Die Datenbankmigration wird als eigene Datei geliefert.

1. Eine **Kopie** des aktuellen Gesamtordners verwenden. Das ZIP so entpacken, dass die bestehenden Verzeichnisse Gamer und hammerschach-lobby-worker ergänzt werden.
2. Die separat gelieferte Datei gamer-newsletter.sql unter hammerschach-lobby-worker/migrations/gamer-newsletter.sql ablegen.
3. Im Worker-Verzeichnis mit Node 24 die Tests starten. Sie benutzen eine flüchtige SQLite-Datenbank und lokale Quellen. Es werden keine Zugangsdaten benötigt.

        node --test tests/newsletter.test.mjs tests/newsletter-ui.test.mjs

4. Für den Integrationstest mit Wrangler dessen lokale D1-Datenbank in dieser Projektkopie verwenden.

        npx wrangler d1 execute hammerschach-gamer-db --local --file=migrations/gamer-newsletter.sql
        npx wrangler dev --local --test-scheduled

5. Die Testkopie des Frontends auf einen Testserver legen. Vor dem Laden der Gamer-Skripte in der **Testkopie** window.HAMMERSCHACH_ONLINE_WORKER_URL auf die angezeigte lokale Worker-Adresse setzen. Andernfalls verwendet die Gamer-Konfiguration ihren regulären Worker. Für reine Staging-Quellen auch GAMER_PUBLIC_URL der Testumgebung auf deren öffentlich lesbaren Gamer-Pfad mit abschließendem Schrägstrich setzen. Für eigene Testausgaben einen Andili-Testaccount und die bestehenden Admin-Einstellungen der isolierten Testumgebung verwenden.
6. Zuerst als Gast das leere Archiv öffnen. Im Andili-Profil die Admin-Systemübersicht öffnen, eine Ausgabe anlegen, befüllen, anpassen und in der Vorschau lesen. Eine zweite Browsersitzung als Gast für den Sichtbarkeitstest verwenden. Freigabe, Korrektur, Deaktivierung und Reaktivierung mit derselben Ausgabenadresse prüfen. Den bestehenden täglichen Cron mit dem Ausdruck „17 3 * * *“ in der Testumgebung auslösen.
7. Am Desktop, iPad und iPhone die drei Farbschemata, beide Menüs, Hoch-/Querformat, Bildschirmoptimierung, eine mehrseitige Ausgabe im Druckdialog sowie WhatsApp-/Mail-Freigabe prüfen. Bei Geräten mit Teilen-Menü öffnet sich die Systemauswahl. Sonst stehen WhatsApp und E-Mail zur Wahl.

Die Produktionsmigration und die Veröffentlichung des Programms sind eigene Freigabeschritte.

## Bedienung

Im Fragezeichen-Menü steht „Gamer-Newsletter“ direkt unter „Gamer als WebApp“. Dort erscheint die jüngste aktivierte Ausgabe. Das Archiv führt zu älteren aktivierten Ausgaben. Jede Ausgabe besitzt eine kopierbare Adresse mit dem Parameter newsletter und ihrer bleibenden Nummer.

Die Profil-Administration kennzeichnet einen automatisch vorbereiteten Entwurf. „Neue Ausgabe“ legt jederzeit einen weiteren manuellen Entwurf an. Die automatische Befüllung ergänzt im geöffneten Editor passende Beiträge. Erst das Speichern oder Veröffentlichen übernimmt sie. Pro Beitrag lassen sich Rubrik, Überschrift, Text, Bild, Link und Position ändern. Die Artikelreihenfolge bestimmt auch die Reihenfolge der Rubrikenüberschriften. Eine vollständige Rubrik kann entfernt werden.

Bei einem aktiven Heft macht „Korrektur speichern“ die Änderung nach Bestätigung öffentlich. Frühere veröffentlichte Fassungen sind im Editor einsehbar. Das Deaktivieren erhält Nummer und erstes Veröffentlichungsdatum. Beim endgültigen Löschen entfallen Ausgabe und lesbare Fassungen. Das Nummernregister und die Quellenverwendung bleiben bestehen.

In „Gamer-Aktuell“ kann Andili beim Erstellen einer Meldung den Bereich „Gamer-Newsletter“ und die konkrete aktivierte Ausgabe wählen. Der Newsletter schreibt keine Meldungen in die bestehende Konfiguration. Der Quellenkatalog für den Google-News-Ticker gehört nicht zum Newsletter.

## Auswahl der Beiträge

| Bereich | Verarbeitung |
| --- | --- |
| Info-Center | Der Worker liest Titel, Kurzfassung und ID bereits sichtbarer Veröffentlichungen. Gültigkeitsbeginn und Ablauf entsprechen der öffentlichen Leseransicht. Der Link öffnet die betreffende Meldung. |
| Schwarzes Brett | Berücksichtigt wird nur die veröffentlichte Fassung eines aktuell gültigen Aushangs. Der Auszug ist auf 330 Zeichen begrenzt. Der Link öffnet den Aushang. |
| Schach aktuell und Turnierberichte | Aus dem öffentlichen Gamer-Katalog stammen Beitrags-ID, Titel und interner Pfad. Aus der Artikelseite kommen Beschreibung und Datum. Turnierberichte mit einem lesbaren Veranstaltungsdatum können ebenfalls aufgenommen werden. |
| Gamer TV | Aktivierte manuelle Clips mit konkretem Veranstaltungsnamen, Beschreibung, Video-ID und aktuellem Konfigurationsdatum. Der Link zeigt auf den konkreten Clip. Wechselnde Kanäle und Standardbeschreibungen ergeben keinen Beitrag. |
| Gamer-Statistik | Je erreichter neuer Tausendermarke des vorhandenen Partienzählers ist ein Beitrag möglich. Fehlende frühere Tausendermarken werden nicht nachträglich als weitere Beiträge aufgefüllt. |
| Schachchronik, interessante Partien | Die persönliche Chronik ist mitgliedergebunden. Im öffentlichen PGN-Archiv fehlt ein gemeinsames redaktionelles Auswahlmerkmal für neue, besonders interessante Partien. Eine öffentlich freigegebene Partie lässt sich manuell aufnehmen. |
| Turnierverwaltung und Wochenaufgaben | Mitgliederturniere bleiben geschützt. Für Ergebnisse werden öffentliche Berichte verwendet. Die regelmäßige Aufgabenrotation allein ergibt keinen redaktionellen Beitrag. |

Die Automatik verwendet den bestehenden täglichen Wartungslauf um 03:17 UTC. Ein vorhandener automatischer Entwurf oder eine Veröffentlichung innerhalb der letzten 30 Tage beendet die Prüfung vor dem Lesen der Quellen. Ohne frühere Veröffentlichung gilt sofort die Mindestzahl sechs. Bei ausreichender Auswahl werden die neuesten bis zu 30 geeigneten Beiträge übernommen. Pro Prüfung werden bis zu 20 öffentliche Artikelseiten gelesen. Bei einem größeren Katalog wechselt das untersuchte Fenster täglich. Ein Entwurf wird vor der Erstveröffentlichung anhand seiner enthaltenen Quellen nochmals auf Aktualität geprüft.

Redaktionelle Entscheidungen für diese Testfassung sind ein Rückblick von 90 Tagen für datierte Artikel, TV-Empfehlungen und Zählerstände sowie die Tausenderschwelle für Statistiken. Noch gültige Info-Center-Meldungen und Aushänge dürfen länger auf weitere Beiträge warten. Ein schwer erkennbarer inhaltlicher Doppelgänger kann die redaktionelle Freigabe weiterhin erfordern. Die Erkennung verwendet Quellen-IDs, normalisierte Überschriften, identische aussagekräftige Kurztexte und Inhaltslinks. Sie benötigt keinen KI-Dienst.

## Datenbank, Bilder und Sicherung

| Neue Tabelle | Zweck |
| --- | --- |
| newsletter_issue | Aktueller Bearbeitungsstand, Status, Revision, Nummer, Zeitpunkt und Artikel einschließlich Bilddaten |
| newsletter_register | Unveränderliche vergebene Nummern und erste Veröffentlichung, auch nach Löschung |
| newsletter_used | Dauerhafte Quellen-, Titel-, Text- und Linkreferenzen der veröffentlichten Beiträge |
| newsletter_history | Fassungen ab erster Veröffentlichung, einschließlich späterer Korrekturen und Zustandswechsel |

Ein partieller eindeutiger Index erlaubt höchstens einen automatischen Entwurf. Datenbanktrigger führen bei der Veröffentlichung Nummernregister, Quellenverwendung und Fassung innerhalb desselben Schreibvorgangs nach. Änderungen benötigen die geladene Revisionsnummer. Das schützt die Arbeit in zwei gleichzeitig geöffneten Editoren. Die Migration legt ausschließlich Newsletter-Objekte an, ist erneut ausführbar und wird vom Worker nicht selbst aufgerufen.

Ausgaben enthalten Text und strukturierte Felder. Die Leseransicht erzeugt DOM-Elemente. Freitexte werden als Text dargestellt, manuelle Links müssen vollständige HTTPS-Adressen ohne Zugangsdaten sein. Für freigegebene Bilder akzeptiert der Editor JPEG, PNG und WebP und erzeugt eine verkleinerte JPEG-Kopie im Heft. Es gibt keine Übernahme fremder Artikelbilder. Die Bildgrenze beträgt 270.000 Zeichen je eingebetteter Kopie, das Datenlimit einer Ausgabe rund 950 KB. Dadurch bleiben Bilder Bestandteil der Sicherung. Weiterführende Links können mit dem Ursprungsinhalt verschwinden.

Für Backups einen vollständigen D1-SQL-Export einschließlich Schema, Triggern, allen vier Tabellen und Daten verwenden. Bei einer selektiven Sicherung müssen alle vier Tabellen sowie Index und Trigger enthalten sein. Der Systempunkt „SQL-Export als erledigt markieren“ vermerkt nur einen Zeitpunkt. Wiederherstellung zuerst isoliert prüfen, vor allem Nummernregister und Quellenhistorie.

## Geänderte und neue Dateien

| Datei | Aufgabe |
| --- | --- |
| Gamer/index.html | Beide Hilfe-Menüs, Admin-Schaltfläche, Handbuch, Laden der Module |
| Gamer/js/admin-overview.js | Entwurfshinweis beim Öffnen der Administration |
| Gamer/js/gamer-aktuell.js | Navigation zur ausgewählten Ausgabe |
| hammerschach-lobby-worker/src/index.js | API-Anbindung und täglicher Aufruf |
| hammerschach-lobby-worker/src/aktuell-ziele.js | Öffentliches Newsletter-Ziel und Mitbenutzung des vorhandenen Lesers für Gamer-Dateien |
| Gamer/js/newsletter.js · neu | Magazin, Archiv, Direktlinks, Teilen und Drucken |
| Gamer/js/admin-newsletter.js · neu | Verwaltung, Bearbeitung, Bildkopien und Vorschau |
| Gamer/css/newsletter.css · neu | Magazin-, Mobil- und Drucklayout mit Gamer-Farbvariablen |
| hammerschach-lobby-worker/src/newsletter.js · neu | Quellenauswahl, Rechte, Automatik und Ausgabenzustände |
| hammerschach-lobby-worker/tests/newsletter.test.mjs · neu | Datenbank-, Quellen- und Routentests |
| hammerschach-lobby-worker/tests/newsletter-ui.test.mjs · neu | Bedienabläufe im simulierten DOM |
| hammerschach-lobby-worker/migrations/gamer-newsletter.sql · neu und separat geliefert | Additive Migration |
| README-Gamer-Newsletter-Test.md · neu | Testaufbau, Bedienung und Befund |

## Prüfergebnis

56 gezielte Node-Tests bestanden. Dazu gehören die zwei neuen Newsletter-Testdateien mit mehreren Einzelprüfungen und 54 vorhandene Regressionstests aus Gamer-Aktuell, Schwarzem Brett, Farbmodi, Screen-Fit-Zugriff, Besucherzugang und TV-Automatik.

Geprüft wurden 5, 6 und 7 geeignete Beiträge, identische Überschriften, erstmalige Erstellung, parallele Entwurfsprüfung, Schutz vor veralteten Schreibvorgängen, mehrere manuelle Entwürfe, 30 Tage einschließlich exakter Grenze, manuelle Veröffentlichung mit einem Beitrag, Rollenprüfung am Handler, abgelaufene Quellen, Entwurfslöschung, Deaktivierung, Reaktivierung, Korrekturhistorie, feste Nummern und dauerhafte Sperre bereits verwendeter Quellen. Quelllöschung nach Veröffentlichung ließ den gespeicherten Artikel bestehen. Bildbytes, Archivreihenfolge und Weiterleitung aus Gamer-Aktuell wurden ebenfalls geprüft. Ein zusätzlicher SQLite-Export mit Wiederherstellung ergab gleiche Inhalte in allen vier Tabellen.

Im DOM-Modell wurden öffentliche Übersicht, Archiv, Kopieren, E-Mail-Fallback, Aufruf der Druckfunktion, automatische Ergänzung, Überschriftenänderung, Vorschau und Speichern durchgespielt. Das prüft Programmabläufe. Die hier verfügbare Browserumgebung konnte die lokale Testseite nicht darstellen. Offen sind die visuelle Geräteprüfung, Safari und iOS-Systemdialoge, Druckseitenumbrüche und der tatsächliche PDF-Export sowie das Zusammenspiel mit realer Anmeldung, D1 und Cloudflare-Cron in der Testumgebung. Die Produktivdatenbank wurde nicht angesprochen.

## E-Mail-Abonnement

Der bestehende Worker enthält SMTP- und Mailjet-Versand für bestehende Plattformfunktionen. Welcher Zugang produktiv genutzt wird, welches Restkontingent besteht und ob der Vertrag Newsletter-Versand umfasst, geht aus der Projektkopie nicht hervor. Die bestehenden Kontoadressen sind keine Newsletter-Abonnentenliste.

Eine gesonderte Erweiterung kann eine öffentliche Anmeldung mit neutraler Rückmeldung, zeitlich begrenztem einmaligem Bestätigungslink, dokumentierter Einwilligung, sofort wirksamer Abmeldung sowie einer Sperre weiterer Zustellversuche vorsehen. Hinzu kommen Anfragelimits, sparsame Speicherung und Löschfristen, eine getrennte manuelle Versandfreigabe, Versandkontingente, Wiederholungsschutz und Behandlung unzustellbarer Adressen. Vor der Entscheidung sind Anbieter, tatsächlich verfügbarer Tarif, Datenschutzinformationen und Auftragsverarbeitung zu prüfen. Für diese Testfassung gibt es weder Versandaufträge noch eine öffentliche Adresssammlung.

Mailjet nennt 200 E-Mails täglich und 6.000 monatlich im Free-Tarif. Der vorhandene Systemversand müsste bei einem gemeinsam genutzten Konto mitgerechnet werden. Das ist keine Aussage über den tatsächlich gebuchten Tarif. Quellen: Mailjet Help Center, „Mailjet Subscription Management“, „How can I maintain a list of responsive contacts?“ und „How to add an unsubscribe link to your newsletter“.

https://documentation.mailjet.com/hc/en-us/articles/8625025643803-Mailjet-Subscription-Management
https://documentation.mailjet.com/hc/en-us/articles/360043176253-How-can-I-maintain-a-list-of-responsive-contacts
https://documentation.mailjet.com/hc/en-us/articles/360042707434-How-to-add-an-unsubscribe-link-to-your-newsletter
