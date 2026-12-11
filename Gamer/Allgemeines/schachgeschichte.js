'use strict';

const CHESS_HISTORY_ARTICLE = `
<article class="knowledge-article chess-history">
  <header class="knowledge-hero">
    <div>
      <p class="knowledge-category">Schachwelt · Rund ums Schach</p>
      <h1 id="chessHistoryTitle" tabindex="-1">Die Geschichte des Schachs</h1>
      <p class="knowledge-lead">Ein Elefant steht neben einem Pferd. Der Berater des Königs schafft gerade einen einzigen Schritt. Wer sich vor gut tausend Jahren an ein Schachbrett gesetzt hätte, hätte manches wiedererkannt – und wohl schon beim ersten Zug mit der Dame Ärger bekommen.</p>
    </div>
    <figure class="history-photo"><img style="aspect-ratio:auto;height:auto" src="./Allgemeines/hummel-schachpartie.jpg" width="1150" height="999" alt="Mehrere Männer verfolgen eine Schachpartie am Tisch bei Kerzenlicht."><figcaption>Eine Schachgesellschaft bei Kerzenlicht, 1818/19. Gemälde von Johann Erdmann Hummel, Alte Nationalgalerie Berlin · <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Johann_Erdmann_Hummel_Schachpartie.jpg?uselang=de">Wikimedia Commons</a> · gemeinfrei</figcaption></figure>
  </header>
  <div class="knowledge-story">
    <section>
      <h2>Ein Heer auf 64 Feldern</h2>
      <p>Wer die allererste Partie gespielt hat, wissen wir nicht. Die Spur führt nach Indien. Dort gab es eine frühe Spielform namens <em>Chaturanga</em>. Der Name verweist auf die vier Teile eines Heeres: Fußsoldaten, Reiterei, Elefanten und Streitwagen. Wer heute die Bauern vor seinen Figuren aufstellt und dahinter die beiden Pferde platziert, kann einen Teil dieser alten Ordnung noch erkennen. Bei Läufer und Turm ist die Verwandtschaft schon schwieriger zu erraten.</p>
      <p>In Persien ist das Spiel seit dem 6. Jahrhundert belegt. Wie es dorthin gekommen sein soll, erzählt das persische Königsbuch in Form eines Rätsels. Ein indischer Herrscher schickt Figuren und Brett an den persischen Hof. Die Spielanleitung behält er für sich. Kann jemand herausfinden, wie die Figuren zusammengehören und was sie dürfen? In der Erzählung löst der kluge Berater Buzurgmihr die Aufgabe. Ob sich eine solche Begegnung je abgespielt hat, ist offen. Die Geschichte verrät immerhin, welche Gabe man einem guten Spieler zutraute: Aus einer Stellung etwas herauszulesen, das den anderen verborgen blieb.</p>
      <figure class="history-photo" style="max-width:28rem"><img src="./Allgemeines/mongolisches-schach.jpg" width="619" height="740" loading="lazy" alt="Zwei Sätze mongolischer Schachfiguren aus Holz und Messing in einer Museumsvitrine."><figcaption>Eine eigene asiatische Schachtradition: mongolische Shatar-Figuren aus Holz und Messing im Nationalmuseum in Ulaanbaatar. Foto von Brücke-Osteuropa, 2010 · <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Mongol_shatar.jpg?uselang=de">Wikimedia Commons</a> · gemeinfrei</figcaption></figure>
    </section>
    <section>
      <h2>Die ersten Schachaufgaben</h2>
      <p>Mit der Ausbreitung der islamischen Welt gelangte das persische Spiel in den arabischen Sprachraum. Dort hieß es <em>Schatrandsch</em>. Wer damals eine Partie beobachtet hätte, hätte vor allem beim Elefanten gestutzt. Er sprang genau zwei Felder diagonal und durfte die Figur dazwischen überspringen. Stand ein eigener Bauer schräg vor ihm, konnte der Elefant hinter ihm landen. Dafür kam der Elefant an viele Felder sein ganzes Leben lang nicht heran.</p>
      <p>Die Spieler untersuchten, was sich mit solchen Figuren anstellen ließ. Sie sammelten Eröffnungsstellungen und komponierten Aufgaben, die als <em>Mansuben</em> überliefert sind. Hier beginnt eine Tradition, die jeder kennt, der schon einmal bei einer Schachaufgabe hängen geblieben ist. Die Figuren stehen bereits auf dem Brett. Irgendjemand behauptet, die Stellung sei gewonnen. Nun sitzt man davor und sucht ausgerechnet den Zug, den man in einer eigenen Partie übersehen hätte.</p>
    </section>
    <section>
      <h2>In Europa bekommt das Spiel neue Gesichter</h2>
      <p>Zwischen dem 9. und dem 11. Jahrhundert erreichte Schach über mehrere Wege das westliche Europa, unter anderem über das maurische Spanien und Italien. Ein besonders schönes Zeugnis hinterließ der kastilische König Alfons X. Er ließ ein aufwendig bebildertes Buch über Brettspiele anfertigen. Als sein <em>Buch der Spiele</em> 1283 fertig war, konnte man darin Schachstellungen studieren. Ein heutiger Vereinsspieler könnte sich also mit einem Leser aus dem Mittelalter über dieselbe Aufgabe beugen. Nur die damals gültigen Züge müsste man vorher klären.</p>
      <p>Auch die geschnitzten Figuren erzählen von dieser Reise. Bei den berühmten Lewis-Schachfiguren aus dem 12. Jahrhundert sitzt die Königin mit einer Hand an der Wange. Einer der Wächter beißt in den Rand seines Schildes. Wer je nach einem schlechten Zug das Gesicht seines Gegenübers beobachtet hat, kann sich dabei einiges denken. Was die Schnitzer mit diesen Gesten ausdrücken wollten, bleibt ihrer Zeit überlassen. Sicher ist: Neben dem König hatte in Europa inzwischen eine Königin Platz genommen. Auf dem Brett erbte sie zunächst die bescheidenen Möglichkeiten des Wesirs.</p>
    </section>
    <section>
      <h2>Der Zug, der alles schneller machte</h2>
      <p>Stell dir ein leeres Brett vor und setze den Wesir auf d4. In einem Zug erreicht er c3, c5, e3 oder e5. Vier Möglichkeiten, und danach ist Schluss. Stelle an dieselbe Stelle eine heutige Dame. Sie kommt bis d8, bis h4, sogar bis h8. Insgesamt sind es 27 mögliche Zielfelder. Beide Figuren stehen neben demselben König, doch zwischen ihren Möglichkeiten liegen Jahrhunderte.</p>
      <div class="history-boards">
        <figure><img src="./Allgemeines/wesir-zugfelder.png" width="320" height="320" loading="lazy" alt="Vom Ring auf d4 führen vier diagonale Einzelschritte zu den markierten Punkten."><figcaption><strong>Der Wesir</strong> · 4 Zielfelder</figcaption></figure>
        <figure><img src="./Allgemeines/dame-zugfelder.png" width="320" height="320" loading="lazy" alt="Vom Ring auf d4 reichen die 27 markierten Zielfelder waagerecht, senkrecht und diagonal bis zum Brettrand."><figcaption><strong>Die heutige Dame</strong> · 27 Zielfelder</figcaption></figure>
      </div>
      <p>Gegen Ende des 15. Jahrhunderts setzten sich in Europa die langen Züge von Dame und Läufer durch. Was das für eine Partie bedeutet, lässt sich vom ersten Zug an sehen. Zieht Weiß den Königsbauern von e2 nach e4, ist plötzlich der Weg von der Dame auf d1 bis h5 offen. Auch der Läufer auf f1 bekommt eine freie Diagonale. Schon mit dem zweiten Zug kann Weiß weit in die gegnerische Hälfte greifen. Derselbe Bauernzug hätte im alten Spiel den unmittelbaren Druck auf den schwarzen König kaum erhöht.</p>
    </section>
    <section>
      <h2>London 1851 – eine Niederlage zum Nachdrucken</h2>
      <p>Wie weit man einen Angriff mit den neuen Figuren treiben konnte, zeigte Adolf Anderssen 1851 in London. Gegen Lionel Kieseritzky spielte er eine freie Partie, die als die „Unsterbliche“ berühmt wurde. In der überlieferten Schlussfolge gibt Weiß beide Türme und schließlich sogar die Dame her. Wer in diesem Augenblick nur die Figuren zählt, erklärt den falschen Spieler zum Sieger. Die schwarze Dame steht fern vom eigenen König, und zum Verteidigen bleibt keine Zeit.</p>
      <p>Der Schluss ist kurz genug fürs eigene Brett: Der schwarze Springer schlägt die weiße Dame auf f6. Darauf zieht der weiße Läufer von d6 nach e7 und setzt matt. Zwei weiße Springer nehmen dem König die Fluchtfelder. Zu ihren ersten Bewunderern gehörte ausgerechnet der Verlierer. Kieseritzky veröffentlichte sie in seiner Zeitschrift. Seine eigene Notation endet allerdings schon beim 20. Zug. Die heute bekannte Mattfolge erschien in einer anderen zeitgenössischen Veröffentlichung. So gehört zu einer der berühmtesten Partien der Welt bis heute eine kleine offene Frage: Wie viele der letzten Züge kamen tatsächlich aufs Brett?</p>
    </section>
    <section>
      <h2>Drei Städte für einen Weltmeistertitel</h2>
      <p>Im Januar 1886 begannen Wilhelm Steinitz und Johannes Zukertort in New York den Wettkampf, der als erste offizielle Weltmeisterschaft gilt. Zehn gewonnene Partien waren für den Titel nötig. Nach dem Auftakt sah es für Steinitz schlecht aus. Er gewann die erste Partie, verlor aber die nächsten vier. Hätte man nach der ersten Station abgerechnet, wäre Zukertort der klare Sieger gewesen.</p>
      <p>In St. Louis holte Steinitz auf. Beim Umzug nach New Orleans stand es nach Siegen vier zu vier. Dort setzte er sich ab und erreichte in der zwanzigsten Partie seinen zehnten Sieg. Fünf Niederlagen und fünf Remis standen ebenfalls auf seinem Zettel. Acht Jahre später nahm ihm Emanuel Lasker den Titel ab. Der Deutsche hielt ihn von 1894 bis 1921. Als 1927 in London der erste Weltmeistertitel der Frauen ausgespielt wurde, gewann Vera Menchik. Sie holte aus elf Partien zehneinhalb Punkte. Siebenmal verteidigte sie später ihren Titel. Neben den einzelnen Weltmeistern bekam das internationale Schach mit den Schacholympiaden auch einen Wettbewerb für Mannschaften.</p>
    </section>
    <section>
      <h2>Während die Meister reisten, spielte ein Dorf schon lange</h2>
      <p>In Ströbeck bei Halberstadt saßen Kinder bereits am Schulschachbrett, als von einer offiziellen Weltmeisterschaft noch keine Rede war. Seit 1823 ist Schach dort als Unterrichtsfach belegt. Beim traditionellen „Kampf um Bretter und Steine“ konnten Schüler ein eigenes Brett samt Figuren gewinnen. Das ist ein ungewöhnlicher Preis: Mit dem Gewinn lässt sich zu Hause genau das weitermachen, wofür man ihn bekommen hat.</p>
      <figure class="history-photo">
      <img loading="lazy" src="./SchachNews/assets/stroebeck-lebendschach-2019.jpg" width="960" height="640" alt="Beim Lebendschach in Ströbeck stehen kostümierte Figuren auf dem Dorfplatz, umringt von Zuschauern.">
      <figcaption>Ein Dorf spielt seine Schachgeschichte. Lebendschach in Ströbeck am 25. Mai 2019. Foto von <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Str%C3%B6beck,_lebendiges_Schach,_Bild_1.jpg?uselang=de">Dguendel · Wikimedia Commons</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a></figcaption>
    </figure>
      <p>Auf dem Foto sieht man, was in Ströbeck daraus noch geworden ist. Beim Lebendschach ziehen kostümierte Menschen über den Dorfplatz. Ein Springer muss seinen Zug also selbst gehen, und ein Bauer bekommt mit, wer für ihn am Brettrand jubelt. 2016 wurde die Ströbecker Schachtradition in das bundesweite Verzeichnis des immateriellen Kulturerbes aufgenommen.</p>
    </section>
    <section>
      <h2>Reykjavík 1972 – zwei Spieler und die Weltpresse</h2>
      <p>Als Boris Spasski seinen Titel gegen Bobby Fischer verteidigte, interessierten sich plötzlich auch Menschen für Schach, die kaum wussten, wie ein Springer zieht. Der Weltmeister kam aus der Sowjetunion, sein Herausforderer aus den USA. Mitten im Kalten Krieg lasen viele das Duell in Island als Wettstreit der beiden Länder. Am Brett aber verlor Fischer die erste Partie aus einem sehr schachlichen Grund. Er nahm mit seinem Läufer einen Bauern auf h2 und bekam den Läufer anschließend nicht mehr heil heraus.</p>
      <div class="history-boards"><figure class="history-photo"><img src="./Allgemeines/fischer-1972.jpg" width="543" height="740" loading="lazy" alt="Schwarzweißporträt von Bobby Fischer in Anzug und gestreifter Krawatte."><figcaption>Bobby Fischer im Januar 1972, einige Monate vor dem WM-Kampf. Foto von Bert Verhoeff / Anefo · <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972.jpg?uselang=de">Wikimedia Commons</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/publicdomain/zero/1.0/deed.de">CC0 1.0</a></figcaption></figure>
        <figure class="history-photo"><img src="./Allgemeines/spasski-1978.jpg" width="490" height="740" loading="lazy" alt="Boris Spasski sitzt über das Brett gebeugt und führt einen Zug aus."><figcaption>Boris Spasski 1978 beim Interpolis-Turnier in seiner Partie gegen Tony Miles. Foto von Koen Suyk / Anefo · <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Interpolis_schaaktoernooi_1e_ronde_Spasski_tijdens_zijn_partij_tegen_Miles,_Bestanddeelnr_929-8809.jpg?uselang=de">Wikimedia Commons</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/publicdomain/zero/1.0/deed.de">CC0 1.0</a></figcaption></figure></div>
      <p>Zur zweiten Partie erschien Fischer nach einem Streit über die Fernsehkameras gar nicht. Spasski führte 2:0, und die Frage war für einen Moment, ob es überhaupt eine dritte Partie geben würde. Sie kam zustande. Fischer holte den Rückstand auf und gewann den Wettkampf mit 12½:8½. Von all dem politischen Lärm ist für Schachspieler auch eine ganz einfache Frage übrig geblieben: Hättest du den Bauern auf h2 genommen?</p>
    </section>
    <section>
      <h2>Vom Rechenzentrum zum Gegner am anderen Ende der Leitung</h2>
      <p>Im Mai 1997 stand in New York eine andere Frage im Raum: Konnte ein Computer den amtierenden Weltmeister in einem ganzen Wettkampf mit regulärer Bedenkzeit schlagen? Im Jahr zuvor hatte Garri Kasparow gegen IBMs Deep Blue noch mit 4:2 gewonnen. Die Revanche ging über sechs Partien. Vor der letzten stand es gleich, dann gewann Deep Blue die Entscheidung. Der Endstand von 3½:2½ machte aus einem technischen Experiment ein Stück Sportgeschichte.</p>
      <figure class="history-photo"><img src="./SchachNews/assets/samarkand-2026-usbekistan.jpg" width="960" height="640" loading="lazy" alt="Die usbekische Mannschaft mit ihrem Kapitän im Spielsaal der Schacholympiade in Samarkand."><figcaption>Schach als Mannschaftssport. Das Team des Gastgebers bei der Schacholympiade in Samarkand, September 2026. Foto von <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:46th_Chess_Olympiad_Uzbekistan_team_open.jpg?uselang=de">TheBoburshokh · Wikimedia Commons</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a></figcaption></figure>
      <p>Für den Vereinsabend hat der Rechner noch etwas anderes verändert. Zwei Menschen können heute dieselbe Stellung vor sich haben, obwohl der eine in Hamm und der andere ganz woanders sitzt. Nach der Partie lässt sich der kritische Moment wieder aufrufen. Vielleicht zeigt die Analyse sofort den Gewinnzug. Warum beide ihn am Brett übersehen haben, ist meistens die interessantere Unterhaltung. Und spätestens wenn einer fragt „Noch eine?“, ist man wieder bei dem, was seit Jahrhunderten funktioniert.</p>
    </section>
    <section class="knowledge-sources">
      <h2>Quellen zum Weiterlesen</h2>
      <ul>
        <li><a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Geschichte_des_Schachspiels">Geschichte des Schachspiels</a> und <a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Libro_de_los_juegos">das Spielebuch von Alfons X.</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Lewis-Schachfiguren">Die Lewis-Schachfiguren und ihre Gesichter</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Unsterbliche_Partie">Anderssen gegen Kieseritzky – die Partie mit Diagrammen und Erläuterungen</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Schachweltmeisterschaft_1886">Der Wettkampf von 1886</a>, <a target="_blank" rel="noopener noreferrer" href="https://www.schachbund.de/erfolge.html">Emanuel Lasker beim Deutschen Schachbund</a> und <a target="_blank" rel="noopener noreferrer" href="https://de.wikipedia.org/wiki/Schachweltmeisterschaft_der_Frauen_1927">die Frauen-WM von 1927</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://www.unesco.de/staette/schachtradition-in-stroebeck/">Die Deutsche UNESCO-Kommission über das Schachdorf Ströbeck</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://de.chessbase.com/post/jede-menge-glanzpartien-spassky-schlaegt-den-sizilianer">ChessBase über Boris Spasski und Reykjavík 1972</a></li>
        <li><a target="_blank" rel="noopener noreferrer" href="https://www.mouseiotn.eu/de/exponate/deep-blue-beats-kasparov/">Deep Blue und Kasparow – der Wettkampf im KI-Museum</a></li>
      </ul>
    </section>
  </div>
</article>
`;
