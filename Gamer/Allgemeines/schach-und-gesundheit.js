'use strict';

const CHESS_HEALTH_ARTICLE = `
<article class="knowledge-article knowledge-health">
  <header class="knowledge-hero">
    <div>
      <p class="knowledge-category">Schachwelt · Rund ums Schach</p>
      <h1 id="chessHealthTitle" tabindex="-1">Schach und Gesundheit</h1>
      <p class="knowledge-lead">Ein stiller Raum, zwei Spieler, eine tickende Uhr. Der eine kommt beim Spielen endlich zur Ruhe. Dem anderen klopft in Zeitnot das Herz bis zum Hals. Wie passt beides zusammen? Und was bleibt von einer Partie, wenn die Figuren wieder in der Kiste liegen?</p>
    </div>
    <figure>
      <img src="./Allgemeines/spasski-am-brett.jpg" width="561" height="850" alt="Boris Spasski führt am Turnierbrett einen Zug aus.">
      <figcaption>Boris Spasski in der ersten Runde des IBM-Turniers in Amsterdam, 1973. Foto von Rob Croes / Anefo, Nationaal Archief · <a href="https://commons.wikimedia.org/wiki/File:Eerste_ronde_IBM-schaaktoernooi,_Boris_Spasski,_Bestanddeelnr_926-5521.jpg?uselang=de" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.de" target="_blank" rel="noopener noreferrer">CC0 1.0</a></figcaption>
    </figure>
  </header>
  <div class="knowledge-story">
    <section>
      <h2>Was der Kopf während eines Zuges leistet</h2>
      <p>Der Gegner zieht den Springer zurück. Vor einem Moment war der eigene Plan noch klar: den Turm auf die offene Linie stellen. Jetzt heißt es kurz innehalten. Was hat der Rückzug verändert? Ist die Dame noch gedeckt? Wer sich diese Fragen stellt, lenkt seine Aufmerksamkeit bewusst um. Beim Vorausrechnen muss er die aktuelle Stellung im Blick behalten und zugleich eine zweite im Kopf verändern. Genau darin steckt ein Teil der geistigen Anstrengung einer Partie.</p>
      <p>Warum geht das erfahrenen Spielern oft so schnell von der Hand? Bei Versuchen zum Schachgedächtnis sahen Spieler kurz eine Stellung und bauten sie anschließend aus dem Gedächtnis auf. Könner erinnerten sinnvolle Stellungen besonders gut. Verteilte man die Figuren zufällig, schrumpfte ihr Vorsprung deutlich. Ein vertrautes Mattbild lässt sich eben als Ganzes erkennen. Bei einem wahllosen Durcheinander müssen auch gute Spieler viel mehr Einzelheiten behalten. Das ist ein Befund über Erfahrung am Brett. Wie gut sich dieselben Menschen einen Einkaufszettel merken, war eine andere Frage. <a href="https://pubmed.ncbi.nlm.nih.gov/8757497/" target="_blank" rel="noopener noreferrer">Gedächtnisstudie von Gobet und Simon</a></p>
    </section>
    <section>
      <h2>Ein kleiner Versuch mit vier Figuren</h2>
      <p>Weiß ist am Zug. Finde einen Springerzug, mit dem Weiß gleichzeitig den König und den Turm angreift. Wenn du das Motiv schon kennst, springt dir das Feld vielleicht sofort ins Auge. Falls du es zum ersten Mal siehst, kannst du die möglichen Sprünge einzeln durchgehen. Zwei Wege zur selben Lösung, ganz ohne Uhr.</p>
      <figure class="health-position"><img src="./Allgemeines/springergabel-aufgabe.png" width="566" height="566" loading="lazy" alt="Weiß hat König e1 und Springer b5, Schwarz König e8 und Turm a8. Alle anderen Felder sind frei."><figcaption>Weiß am Zug · Eigene Beispielstellung und Grafik des Hammerschach-Gamers.</figcaption></figure>
      <details><summary>Lösung ansehen</summary><p><strong>Sc7+.</strong> Von c7 aus greift der Springer e8 und a8 an. Schwarz muss das Schach durch einen Königszug beantworten. Danach kann der Springer den Turm auf a8 schlagen.</p></details>
      <p>Beim strategischen Denken reicht der Blick weiter als bis zur nächsten Gabel. Vielleicht will man eine offene Linie besetzen oder eine schwache Bauernstellung angreifen. Dafür braucht man einen Plan, eine Alternative und die Bereitschaft, beide nach der gegnerischen Antwort zu überprüfen. Solche Entscheidungen lassen sich im Schach üben. Ob man dadurch auch außerhalb des Spiels generell besser plant oder länger konzentriert bleibt, ist deutlich unsicherer. Eine Metaanalyse zu Schachunterricht bei Kindern fand zwar Vorteile in verschiedenen Tests. Den Studien fehlten aber oft geeignete Vergleichsgruppen. Auch zusätzliche Aufmerksamkeit im Unterricht oder die Freude an etwas Neuem kommen als Erklärung infrage. Die Ergebnisse lassen sich außerdem nicht einfach auf Erwachsene übertragen. <a href="https://www.sciencedirect.com/science/article/pii/S1747938X16300112" target="_blank" rel="noopener noreferrer">Metaanalyse von Sala und Gobet</a></p>
    </section>
    <section>
      <h2>Feierabend am Brett – oder schon wieder Zeitnot?</h2>
      <p>Nach einem Tag voller Unterbrechungen kann es guttun, sich eine Weile einer einzigen Sache zu widmen. Ein Freund baut eine Stellung auf, der Kaffee wird kalt, und irgendwann merkt man, dass man eine halbe Stunde lang an etwas anderes gedacht hat. Wer Schach so erlebt, hat einen persönlichen Ausgleich gefunden. Eine verlässliche stresssenkende Wirkung für jeden Spieler lässt sich daraus nicht ableiten.</p>
      <p>Derselbe Mensch kann beim Blitzturnier das Gegenteil erleben. Noch zehn Sekunden, der Gegner hat eine Drohung, und beim Griff zur Figur merkt man erst, wie angespannt man ist. Troubat und Kollegen maßen bei 20 männlichen Schachspielern unter anderem die Herzfrequenz. Ihre Untersuchung zeigte, dass sich die Anspannung beim Spielen auch körperlich bemerkbar machen kann. So eine kleine Untersuchung beantwortet weder, wie jemand eine gemütliche Partie empfindet, noch welche Folgen jahrelanges Spielen für seine Gesundheit hat. <a href="https://pubmed.ncbi.nlm.nih.gov/18987876/" target="_blank" rel="noopener noreferrer">Untersuchung zur körperlichen Reaktion beim Schach</a></p>
      <p>Eine praktische Frage nach dem Spiel lautet: Hatte ich den Abend, den ich wollte? Wer abschalten wollte und nach der dritten Blitzniederlage noch über die zweite grübelt, kann beim nächsten Mal eine längere Bedenkzeit wählen. Manchmal ist es schöner, zusammen die eine verpasste Möglichkeit zu finden, als sofort Revanche zu drücken.</p>
    </section>
    <section>
      <h2>Was im Alter zählt</h2>
      <p>Beim Vereinsabend können ein Jugendlicher und eine Achtzigjährige dieselbe Stellung untersuchen. Vielleicht rechnet er schneller. Vielleicht erkennt sie die Falle, weil sie vor dreißig Jahren selbst hineingetappt ist. Für beide steckt ein guter Grund zum Wiederkommen in diesem Austausch. Ein fester Termin gibt der Woche Struktur. Und die Frage „Wo hätte ich anders ziehen können?“ macht es leicht, mit jemandem ins Gespräch zu kommen, den man sonst kaum angesprochen hätte.</p>
      <p>Geistig anregende Tätigkeiten und soziale Kontakte gehören zu den Möglichkeiten, im Alter aktiv zu bleiben. Schach kann beides verbinden. Gerade für jemanden, dem ein Vereinsabend zu anstrengend geworden ist, kann auch eine ruhige Partie zu Hause oder eine verabredete Online-Partie mit einem vertrauten Menschen passen. Ob daraus Nähe entsteht, hängt wesentlich davon ab, wie man miteinander umgeht. Zehn anonyme Blitzpartien und eine Stunde mit einem alten Freund sind für eine Statistik jeweils „Schach“, für den eigenen Abend aber zwei sehr verschiedene Dinge. <a href="https://gesund.bund.de/psychische-gesundheit-im-alter" target="_blank" rel="noopener noreferrer">Bundesgesundheitsportal zu geistiger und sozialer Aktivität im Alter</a></p>
    </section>
    <section>
      <h2>Kann Schach einer Demenz vorbeugen?</h2>
      <p><strong>Dass regelmäßiges Schachspielen allein eine Demenz verhindert oder ihr Auftreten verzögert, ist wissenschaftlich nicht ausreichend belegt.</strong> Woher kommt die verbreitete Vorstellung? Unter anderem aus Langzeitstudien, die ältere Menschen nach ihren Gewohnheiten fragen und über Jahre beobachten, wer später erkrankt. Das französische PAQUID-Projekt untersuchte auf diese Weise Gesellschaftsspiele. Schach war dabei keine gesondert geprüfte Behandlung.</p>
      <p>Zunächst hatten Menschen, die Brettspiele spielten, ein geringeres beobachtetes Demenzrisiko. Als die Forschenden auch die geistige Leistung und depressive Symptome zu Beginn berücksichtigten, war der Unterschied statistisch nicht mehr eindeutig. Die Richtung des Zusammenhangs ist wichtig: Es ist denkbar, dass Spielen anregt. Ebenso kann jemand bereits Jahre vor einer Diagnose seltener spielen, weil ihm die Spiele schwerer fallen. Wer nur Spieler und Nichtspieler vergleicht, kann diese Erklärungen schwer auseinanderhalten. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3758967/" target="_blank" rel="noopener noreferrer">Französische Langzeitstudie von Dartigues und Kollegen</a></p>
      <p>Ein anderer Ansatz wurde in der Studie COGniChESs gewählt. Menschen ab 55 Jahren, die selbst geistige Veränderungen bemerkten oder bei denen eine leichte kognitive Störung festgestellt worden war, wurden per Zufall einem Schachkurs, einem Go-Kurs oder einer Wartegruppe zugeteilt. Die Kurse umfassten zwölf wöchentliche Treffen. Bei den allgemeinen kognitiven Testergebnissen zeigte sich kein eindeutiger Vorteil der Spielgruppen gegenüber der Vergleichsgruppe. Die Studie untersuchte kurzfristige Veränderungen. Ob Jahre später weniger Menschen an einer Demenz erkranken, beantwortet sie nicht. <a href="https://pubmed.ncbi.nlm.nih.gov/41342683/" target="_blank" rel="noopener noreferrer">Ergebnisse der COGniChESs-Studie</a></p>
    </section>
    <section>
      <h2>Nach der Partie dürfen die Beine ran</h2>
      <p>Vier Stunden am Brett können einen müde machen. Der Springer war dabei deutlich mehr unterwegs als sein Besitzer. Ein angespannter Puls in Zeitnot und die regelmäßige Belastung von Muskeln und Kreislauf beim zügigen Gehen sind unterschiedliche Dinge. Wer Schach und Bewegung verbinden möchte, braucht dafür keinen zweiten Vereinsabend: ein Stück zu Fuß zum Spielort, in der Rundenpause einmal um den Block oder die Nachbesprechung auf dem gemeinsamen Heimweg.</p>
      <p>Als Orientierung für Erwachsene nennt das Institut für Qualität und Wirtschaftlichkeit im Gesundheitswesen pro Woche 150 bis 300 Minuten mäßig anstrengende Bewegung oder 75 bis 150 Minuten anstrengende Bewegung. Zügiges Gehen kann zur ersten Kategorie gehören. Wer bislang wenig aktiv ist, kann mit kürzeren Wegen anfangen. Für die nächste Partie darf trotzdem ganz schlicht die Freude am Spiel den Ausschlag geben. Und vielleicht hat der Gegner nachher noch Lust auf die Runde um den Block. <a href="https://www.gesundheitsinformation.de/was-kann-ich-selbst-fuer-herz-und-gefaesse-tun.html" target="_blank" rel="noopener noreferrer">IQWiG zu Bewegung und Herz-Kreislauf-Gesundheit</a></p>
    </section>
    <section class="knowledge-sources">
      <h2>Quellen zum Weiterlesen</h2>
      <p>Die Originalstudien sind bei den jeweiligen Befunden verlinkt. Eine deutschsprachige Einordnung zu Bewegung, geistiger Aktivität und sozialem Austausch bietet die <a href="https://www.nationale-demenzstrategie.de/umsetzung/massnahmen-im-fokus/massnahmen/demenz-vorbeugen-praevention-gemeinsam-gestalten" target="_blank" rel="noopener noreferrer">Nationale Demenzstrategie</a>.</p>
    </section>
  </div>
</article>
`;
