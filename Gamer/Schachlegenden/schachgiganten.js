'use strict';

// Die Reihenfolge organisiert den Lesefluss. Die Namen sind zugleich stabile Sprungziele.
function chessGiantsArticle(){
  const photos = {
    fischer: {src:"./Allgemeines/fischer-1972.jpg", width:543, height:740, year:"1972", credit:"Bert Verhoeff / Anefo", file:"Bobby_Fischer_1972.jpg", license:"cc0"},
    kasparow: {src:"./Schachlegenden/portraets/kasparow.jpg", width:500, height:754, year:"1988", credit:"Rob Croes / Anefo", file:"Optiebeurs_schaakvierkamp_Garri_Kasparov,_Bestanddeelnr_934-2506_(cropped).jpg", license:"cc0"},
    carlsen: {src:"./Schachlegenden/portraets/carlsen.jpg", width:500, height:648, year:"2016", credit:"Andreas Kontokanis", file:"Magnus_Carlsen_2016_(cropped).jpg", license:"2.0"},
    polgar: {src:"./Schachlegenden/portraets/polgar-am-brett.jpg", width:1098, height:1268, year:"2008", credit:"Stefan64", file:"Judit_The_Look_Polgar.jpg", license:"3.0"},
    morphy: {src:"./Schachlegenden/portraets/morphy.jpg", width:482, height:600, year:"vermutlich 1859", credit:"Cleveland Public Library · Fotograf unbekannt", file:"Paul_Morphy_1859_photo_portrait.jpg", license:"pd"},
    lasker: {src:"./Schachlegenden/portraets/lasker.jpg", width:500, height:497, year:"1908", credit:"Světozor · Fotograf unbekannt", file:"Emanuel_Lasker_1.jpg", license:"pd"},
    capablanca: {src:"./Schachlegenden/portraets/capablanca.jpg", width:500, height:687, year:"1920", credit:"Fotograf unbekannt", file:"José_Raúl_Capablanca_1920.jpg", license:"pd"},
    aljechin: {src:"./Schachlegenden/portraets/aljechin.jpg", width:250, height:350, year:"1918", credit:"Fotograf unbekannt", file:"Alexander_Alekhine.jpg", license:"pd"},
    botwinnik: {src:"./Schachlegenden/portraets/botwinnik.jpg", width:500, height:620, year:"1962", credit:"Harry Pot / Anefo", file:"Mikhail_Botvinnik_1962.jpg", license:"3.0/nl"},
    karpow: {src:"./Schachlegenden/portraets/karpow.jpg", width:500, height:757, year:"1979", credit:"Rob Croes / Anefo", file:"Anatoly_Karpov_1979.jpg", license:"cc0"},
    anand: {src:"./Schachlegenden/portraets/anand.jpg", width:500, height:592, year:"2013", credit:"Stefan64", file:"ViswanathanAnand13.jpg", license:"3.0"},
    olympiade: {src:"./Schachlegenden/portraets/olympiade-1954.jpg", width:960, height:693, year:"1954", credit:"Joop van Bilsen / Anefo", file:"Soviet_team_1954_Chess_Olympiad.jpg", license:"cc0"},
  };

  function diagram({position, game, question, answer}){
    const squares = position.replaceAll('/', '').replace(/[1-8]/g, count => '.'.repeat(Number(count)));
    const board = [...squares].map((p, index) => {
      const file = 'abcdefgh'[index % 8], rank = 8 - Math.floor(index / 8);
      const piece = (p === p.toUpperCase() ? 'w' : 'b') + p.toUpperCase();
      const img = p === '.' ? '' : `<img alt="" loading="lazy" src="./assets/pieces/merida/${piece}.svg">`;
      return `<span class="${(index + rank) % 2 ? 'wm-dark' : ''}">${img}${file === 'a' ? '<i>'+rank+'</i>' : ''}${rank === 1 ? '<b>'+file+'</b>' : ''}</span>`;
    }).join('');
    return `<figure class="wm-diagram">
      <div class="wm-board" aria-hidden="true">${board}</div>
      <figcaption><strong>${game}</strong>${question}
        <details><summary>Die Idee zeigen</summary><p>${answer}</p></details></figcaption>
    </figure>`;
  }

  function portrait(name, photo, scene = false){
    const source = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(photo.file);
    const cc0 = photo.license === 'cc0';
    const url = cc0 ? 'https://creativecommons.org/publicdomain/zero/1.0/'
      : `https://creativecommons.org/licenses/by-sa/${photo.license}/`;
    const label = cc0 ? 'CC0 1.0' : 'CC BY-SA ' + photo.license.replace('/nl', ' NL');
    const license = photo.license === 'pd' ? 'Gemeinfrei'
      : `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    return `<figure class="${scene ? 'sg-scene' : 'wm-portrait'}">
      <img src="${photo.src}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async" alt="${name}, ${photo.year}">
      <figcaption>${scene ? name + ', ' : ''}${photo.year} · ${photo.credit}<br>
        <a href="${source}" target="_blank" rel="noopener noreferrer" aria-label="Bildquelle für ${name} bei Wikimedia Commons">Commons</a> · ${license}
      </figcaption>
    </figure>`;
  }

  const features = [
    {
      id:'fischer', name:'Bobby Fischer', years:'1943–2008', title:'Das Jahrhundertgenie',
      text:`
        <p>Wer Bobby Fischers Geschichte in Reykjavík beginnen lässt, verpasst den vielleicht unglaublichsten Teil. Schon ein Jahr vor dem WM-Kampf saßen zwei der besten Schachspieler ihrer Zeit jeweils sechsmal gegen ihn am Brett. Mark Taimanow und Bent Larsen holten zusammen keinen halben Punkt.</p>
        <h3>Ein Junge aus Brooklyn und die Partien der anderen</h3>
        <p>Robert James Fischer kam in Chicago zur Welt und wuchs in Brooklyn auf. Mit seiner Schwester Joan lernte er die Regeln. In den New Yorker Schachklubs traf er als Junge auf Erwachsene, die ihm in Erfahrung weit voraus waren. Zu Hause spielte er die veröffentlichten Partien der Meister nach. Auch sowjetische Schachliteratur gehörte zu seinem Studium.</p>
        <p>1956 saß der Dreizehnjährige beim Rosenwald-Turnier in New York Donald Byrne gegenüber. Was diese Partie berühmt machte, war ein Damenopfer. Bemerkenswert ist, wie Fischer danach die Ordnung behielt. Byrnes Läufer nahm die Dame. Fischer gab dem weißen König mit Läufer und Springer so lange Schach, bis er den Läufer in aller Ruhe zurückgewinnen konnte.</p>
        <h3>Was elf Punkte aus elf Partien bedeuten</h3>
        <p>Mit vierzehn gewann Fischer erstmals die US-Meisterschaft. In der Ausgabe 1963/64 gewann er jede einzelne Partie. Wer selbst Turniere spielt, kennt den Augenblick, in dem ein Remis gegen einen starken Gegner mit Schwarz ein ausgezeichnetes Geschäft wäre. Für elf aus elf muss man auch diese Partien gewinnen. Fischers Beharrlichkeit zeigte sich besonders, wenn er einen scheinbar belanglosen Vorteil bis in ein Endspiel mit nur einem Läufer je Seite mitnahm.</p>
        <p>Seine beiden 6:0 im Kandidatenwettbewerb 1971 gelangen gegen sehr verschiedene Gegner. Taimanow war ein hervorragender Kenner der Eröffnungstheorie. Larsen suchte bewusst ungewöhnliche Stellungen. Exweltmeister Tigran Petrosjan konnte Fischer im Finale eine Partie abnehmen. Am Ende stand es dennoch 6½:2½.</p>
        <h3>Die Überraschung im sechsten Spiel</h3>
        <p>Im Kalten Krieg wurde aus dem Duell mit Boris Spasski 1972 ein politisches Ereignis. Auf dem Brett gelang Fischer eine Überraschung mit einem einzigen Bauernzug. Der überzeugte Anhänger von 1.e4 eröffnete die sechste Partie mit 1.c4. Über eine Zugumstellung entstand ein abgelehntes Damengambit. Wer sich auf scharfe Varianten eingestellt hatte, sah nun, wie Fischer mit einem starken Läufer und beweglichen Bauern Spasskis Figuren Schritt für Schritt zurückdrängte. Mit diesem Sieg ging er erstmals im Match in Führung. Sein 12½:8½ beendete eine Serie, die mit Botwinniks Titelgewinn 1948 begonnen hatte. Seither hatten ausschließlich sowjetische Spieler den Weltmeister gestellt.</p>
        <p>1975 scheiterte die Einigung über die Bedingungen der Titelverteidigung. Fischer trat gegen Karpov nicht an. Seine späteren antisemitischen Äußerungen gehören zum Bild des Menschen Fischer. Seine Arbeit am Schach lebt unter anderem in einer Idee fort, die Gamer-Spieler aus dem Freestyle kennen. 1996 stellte er eine Variante mit ausgeloster Grundstellung vor. Ausgerechnet einer der gründlichsten Eröffnungskenner wollte den Spielern schon im ersten Zug wieder eigene Entscheidungen abverlangen.</p>`,
      board:{
        position:'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R',
        game:'Donald Byrne – Fischer · New York 1956',
        question:'Schwarz am Zug. Der Läufer c5 greift die Dame b6 an. Kann Fischer sie stehen lassen?',
        answer:'<b>17…Le6!</b> Auf 18.Lxb6 folgt 18…Lxc4+. Nach 19.Kg1 Se2+ 20.Kf1 Sxd4+ räumt der Springer mit Schach den Bauern d4 ab. Über e2 kehrt er nach c3 zurück. Erst dann holt …axb6 den Läufer. Die Schachs haben Weiß keine Zeit gelassen, seine Figuren zu ordnen.'
      }
    },
    {
      id:'kasparow', name:'Garry Kasparov', years:'geboren 1963', title:'Der Dominator',
      text:`
        <p>In Sevilla blieb Garry Kasparov 1987 genau eine Partie, um seinen Titel zu retten. Jeder im Saal kannte seine Aufgabe. Er musste gewinnen. Was spielt der gefährlichste Angriffsspieler seiner Generation, wenn sein Gegner mit einem Remis zufrieden sein kann? Wie Fischer in Reykjavík begann er mit 1.c4. Im zweiten Zug folgte der Springer nach f3, erst im fünften der Läufer nach g2. Kasparov ließ sich Zeit.</p>
        <h3>Die Schule von Baku</h3>
        <p>Kasparov wuchs in Baku am Kaspischen Meer auf. Nach dem frühen Tod seines Vaters begleitete seine Mutter Klara seine Laufbahn über Jahrzehnte. Im örtlichen Pionierpalast fand er Gegner und Lehrer, später in Michail Botwinniks Schachschule eine ungewohnte Form der Prüfung. Die Schüler brachten eigene Partien mit und mussten die Entscheidungen darin vor einem Weltmeister vertreten.</p>
        <p>Mit zwölf gewann er die sowjetische Jugendmeisterschaft der unter 18-Jährigen. 1980 wurde er Juniorenweltmeister. Auf dem Weg zum höchsten Titel traf er auf einen Gegner, der jede Ungeduld eines jungen Angreifers auszunutzen wusste.</p>
        <h3>Der Gegner, der ihm das Warten beibrachte</h3>
        <p>Im ersten WM-Kampf gegen Anatoly Karpov 1984/85 lag Kasparov bereits mit fünf Niederlagen zurück, als er seine erste Partie gewann. Wer sechs Siege erreichte, sollte Weltmeister sein. Die vielen Remisen verlängerten das Match auf 48 Partien. Beim umstrittenen Abbruch führte Karpov nach Siegen 5:3. Im neuen Wettkampf 1985 setzte sich der 22-jährige Herausforderer mit 13:11 durch.</p>
        <p>Zwei Jahre später in Sevilla musste also ausgerechnet Kasparov den Gegner zum Mitspielen bewegen. Die ruhige Eröffnung der letzten Partie ließ viele Figuren und lange Zeit mehrere Pläne auf dem Brett. Karpov geriet in Zeitnot. Nach der Vertagung verwertete Kasparov seinen Mehrbauern gegen hartnäckige Gegenwehr. Das 12:12 reichte dem Titelverteidiger. Der junge Mann, der einst fast an Karpovs Geduld gescheitert wäre, hatte mit Karpovs eigener Methode gewonnen.</p>
        <h3>Was vom Labor ans Brett gelangte</h3>
        <p>Kasparovs Mannschaft untersuchte ganze Variantenbäume. Mit Datenbanken ließen sich die Vorlieben eines Gegners immer genauer erfassen. Der praktische Gewinn lag oft weit hinter der Eröffnung. Wer bereits zu Hause herausgefunden hatte, welches Endspiel sich nach einem wilden Opfer ergab, konnte am Brett selbstbewusst Material geben. Der andere musste all das in seiner Bedenkzeit erst entdecken.</p>
        <p>1996 schlug Kasparov IBMs Rechner Deep Blue, 1997 verlor er die Revanche. Während die Öffentlichkeit über das Ende menschlicher Überlegenheit diskutierte, spielte er 1999 in Wijk aan Zee gegen Wesselin Topalow eine der kühnsten Partien seiner Laufbahn. Im selben Jahr erreichte er 2851 Elo. Selbst nach dem Titelverlust an Wladimir Kramnik 2000 blieb er ein Maßstab für die Konkurrenz. Als er 2005 in Linares seinen Rückzug erklärte, führte er die Weltrangliste an. Die intensive Arbeit mit Datenbanken, mit der er sich einst einen Vorsprung verschafft hatte, gehört heute zum Alltag von Turnierspielern.</p>`,
      board:{
        position:'b2r3r/k4p1p/p2q1np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3',
        game:'Kasparov – Topalow · Wijk aan Zee 1999',
        question:'Weiß am Zug. Die siebte Reihe führt zum König auf a7. Wie kommt der Turm e1 mit Schach nach e7?',
        answer:'<b>24.Txd4!</b> Nach 24…cxd4 kann 25.Te7+ folgen. Schlägt die Dame auf e7, dringt die weiße Dame über d4 mit Schach ein. Topalow zog 25…Kb6. Nach 26.Dxd4+ Kxa5 27.b4+ Ka4 stand sein König plötzlich vor dem weißen Damenflügel. Die Annahme des Turmopfers war freiwillig.'
      }
    },
    {
      id:'carlsen', name:'Magnus Carlsen', years:'geboren 1990', title:'Das moderne Schachgenie',
      text:`
        <p>Der weiße Turm kann auf der vierten Reihe bleiben und nach a4 ziehen. Oder ein Bauer kann von b2 nach b4 vorrücken. Eine merkwürdige Stelle, um nach dem Geheimnis von Magnus Carlsen zu suchen. Zumal Carlsen in dieser Stellung Schwarz hatte. Die Entscheidung, an der die sechste WM-Partie 2013 hing, musste Viswanathan Anand treffen.</p>
        <h3>Mit dreizehn in Wijk aan Zee</h3>
        <p>Der Norweger lernte die Regeln von seinem Vater Henrik. Der Großmeister Simen Agdestein begleitete ihn auf dem Weg vom talentierten Kind zum Turnierspieler. Die Familie nahm sich Zeit für eine Reise durch Europa. So bekam Magnus Gelegenheit, fast im Rhythmus eines Berufsspielers gegen immer neue Gegner anzutreten.</p>
        <p>Im Januar 2004 gewann der Dreizehnjährige die C-Gruppe in Wijk aan Zee und erspielte sich seine erste Großmeisternorm. Wenige Wochen später gelang ihm in Reykjavík im Schnellschach ein Remis gegen Kasparov. Noch im selben Frühjahr war er Großmeister. Die Geschwindigkeit des Aufstiegs ließ leicht übersehen, wie angriffslustig der junge Carlsen spielte. Der Ruf des unermüdlichen Endspielers kam später.</p>
        <h3>Warum der sechzigste Zug so schwer war</h3>
        <p>2013 in London beendete Carlsen das Kandidatenturnier punktgleich mit Kramnik. Die größere Zahl gewonnener Partien entschied für ihn. In Chennai, der Heimatstadt des Weltmeisters, brachte ihm die fünfte Partie die Führung. Am nächsten Tag saßen die beiden wieder stundenlang über einem Endspiel.</p>
        <p>Carlsen hatte einen Mehrbauern besessen und einen Bauern zurückgegeben, um Turm und König zu aktivieren. Jetzt stand sein König tief im weißen Lager auf e3. Mit 59…f4 stellte er Anand vor die eingangs beschriebene Wahl. Der unscheinbare weiße b-Bauer war die Rettung. Nach 60.b4! hätte er sich so früh in Bewegung gesetzt, dass Schwarz bei seinem eigenen Vormarsch auf den Wettlauf am anderen Flügel hätte achten müssen.</p>
        <p>Anand spielte 60.Ta4. Nach 60…h3! 61.gxh3 Tg6 rückte der schwarze f-Bauer bis f2 vor. Im 67. Zug gab Anand auf. Wer sich allein am Urteil einer Engine orientiert, sieht lange eine haltbare Stellung. Wer sie mit Weiß spielen muss, hat nach stundenlanger Arbeit plötzlich nur noch einen rettenden Zug. Genau diesen Unterschied machte Carlsen zu einer seiner stärksten Waffen.</p>
        <h3>Viele Wege zum selben Ergebnis</h3>
        <p>Carlsen gewann das Match 6½:3½. Er erreichte in der klassischen Weltrangliste 2882 Elo und blieb zwischen 2018 und 2020 in 125 klassischen Partien ungeschlagen. Schon im Juni 2014 hatte er in Dubai die Weltmeisterschaften im Schnell- und Blitzschach gewonnen und damit alle drei Titel zugleich gehalten. Für die Wahl des richtigen Figurenplatzes braucht er oft nur Augenblicke. Wie schnell er von geduldigem Manövrieren auf eine zwingende Kombination umschalten kann, erlebte Sergej Karjakin in New York. 2022 gab Carlsen bekannt, dass er 2023 auf eine weitere Verteidigung des klassischen Titels verzichten würde. Damit trennte er zwei Fragen, die Schachfreunde oft gleichsetzen. Wer ist Weltmeister? Und wer spielt das stärkste Schach?</p>`,
      board:{
        position:'2R5/4bppk/1p1p4/5R1P/4PQ2/5P2/r4q1P/7K',
        game:'Carlsen – Karjakin · New York 2016',
        question:'Weiß am Zug in der vierten Schnellpartie des WM-Stichkampfs. Schwarz droht selbst Matt. Wie erzwingt Weiß es in zwei Zügen?',
        answer:'<b>50.Dh6+!</b> Karjakin gab auf. Nach 50…Kxh6 setzt 51.Th8 matt. Steht der König noch auf h7, weil der Bauer mit 50…gxh6 geschlagen hat, entscheidet 51.Txf7 matt. Je nachdem, wer die Dame nimmt, setzt ein anderer Turm den Schlusspunkt.'
      }
    },
    {
      id:'polgar', name:'Judit Polgár', years:'geboren 1976', title:'Die Königin des Schachs',
      text:`
        <p>1989 stand in der Januar-Weltrangliste der FIDE auf Platz 55 der Name einer Zwölfjährigen. Wer damals in Budapest einen Blick in die Wohnung der Familie Polgár werfen konnte, sah hinter dieser Zahl die Arbeit einer ganzen Familie. Und er sah drei Schwestern, die aus einer gemeinsamen Ausbildung sehr unterschiedliche Laufbahnen machten.</p>
        <h3>Die Schule in der eigenen Wohnung</h3>
        <p>Schon bevor ihre älteste Tochter zur Welt kam, beschäftigte die Pädagogen László und Klára Polgár die Frage, wie weit sich außergewöhnliche Fähigkeiten durch frühe, intensive Förderung entwickeln lassen. Zsuzsa interessierte sich für Schach. Das Spiel bot den Eltern etwas, das für ihr Vorhaben wichtig war. Die Kinder konnten sich außerhalb der Familie mit anderen messen, und am Ende einer Partie stand ein überprüfbares Ergebnis.</p>
        <p>Judit kam 1976 in Budapest als jüngste Schwester von Zsuzsa und Zsófia zur Welt. Sie wurde zu Hause unterrichtet. Als sie mit fünf Jahren zu spielen begann, gehörten die Bretter, die Sammlungen von Meisterpartien und das gemeinsame Analysieren längst zum Alltag. Was für die älteste Schwester noch ein Versuch gewesen war, erlebte die jüngste als Selbstverständlichkeit. Zwei starke Spielerinnen zum Nachfragen und Wetteifern hatte sie gleich nebenan.</p>
        <h3>Welchen Wettbewerb wählt man?</h3>
        <p>Judit gewann in den offenen Jugendklassen die Weltmeisterschaften U12 und U14. Bei den Frauenolympiaden 1988 und 1990 holte sie mit Ungarn Mannschaftsgold. Für ihre eigene Entwicklung suchte sie vor allem die stärkste erreichbare Gegnerschaft in offenen Turnieren. Zsuzsa wurde später Frauenweltmeisterin. Judit verfolgte ein anderes Ziel.</p>
        <p>1991 gewann sie die ungarische Landesmeisterschaft und wurde mit 15 Jahren und vier Monaten Großmeisterin. Damit unterbot sie Fischers damaligen Altersrekord für den allgemeinen Großmeistertitel. 1996 erreichte sie erstmals die ersten zehn der offenen Weltrangliste. Im Oktober 2005 führte die FIDE sie mit ihrer persönlichen Bestmarke von 2735 Elo auf Platz acht. Zum Vergleich lohnt ein Blick auf die Frauenliste desselben Monats. Zwischen Judit und ihrer zweitplatzierten Schwester Zsuzsa lagen 158 Punkte.</p>
        <h3>Die Angreiferin und die Weltmeister</h3>
        <p>Gegen Kasparov gelang ihr 2002 in Moskau ein Sieg im Schnellschach. Der frühere Weltmeister war damals die Nummer eins der Welt. Drei Jahre später gehörte Polgár in San Luis zum achtköpfigen Feld der offenen FIDE-Weltmeisterschaft. In der dritten Runde schlug sie den amtierenden FIDE-Weltmeister Rustam Kasimdzhanov mit klassischer Bedenkzeit. Die Titel waren damals noch geteilt. Wladimir Kramnik hielt den klassischen WM-Titel. Polgár beendete das doppelrundige Turnier mit 4½ aus 14 auf dem letzten Platz. Der Sieg gegen Kasimdzhanov blieb ihr einziger in San Luis.</p>
        <p>Ihre Angriffslust lässt sich an den Opfern erkennen. Ihre besondere Stärke zeigt sich einen Zug früher. Sie spürte, wann eine gegnerische Bauernbewegung ein Feld für eine ihrer Figuren freigab. Gegen Alexei Schirow ließ sie den Gegner am Königsflügel gleich mehrere Bauern nach vorn werfen und besetzte den Raum dahinter.</p>
        <h3>Was aus der Schule wurde</h3>
        <p>Für uns ist Judit Polgár die stärkste Schachspielerin der bisherigen Geschichte. Sie ist bislang die einzige Frau, die unter die ersten zehn der offenen Weltrangliste vorstieß. Damit gab sie jungen Spielerinnen eine konkrete Antwort auf die Frage, welche Turniere und Titel sie anstreben können. Nach ihrem Rückzug vom Wettkampfschach 2014 übernahm sie die Leitung der ungarischen offenen Nationalmannschaft. Mit ihrer Stiftung, dem Bildungsprogramm „Chess Palace“ und dem Global Chess Festival öffnet sie die Welt ihrer Kindheit für viele Kinder. Heute hilft das Schachbrett auch beim Lernen in anderen Schulfächern.</p>`,
      board:{
        position:'r2qkb1r/1b2nppp/p1npp3/1p6/4PPP1/1NN1BQ2/PPP4P/R3KB1R',
        game:'Schirow – Polgár · Buenos Aires 1994',
        question:'Schwarz am Zug. Der weiße f-Bauer kontrolliert e5. Wie lockte Polgár ihn von dort weg?',
        answer:'<b>10…g5!</b> Auf 11.fxg5 kam 11…Se5 mit Angriff auf die Dame. Nach 12.Dg2 b4 musste auch der Springer c3 weichen. Später erreichte der zweite schwarze Springer über f5 das Feld e3. Von dort gabelte er auf c2 mit Schach König und Turm. Die Partie dauerte nur 29 Züge.'
      }
    }
  ];
  const pioneers = [
    {
      id:'morphy', name:'Paul Morphy', years:'1837–1884', title:'Was kostet ein Tempo?',
      text:`
        <p>Als Johann Löwenthal 1850 nach New Orleans kam, traf der ungarische Meister auf einen Gegner von etwa dreizehn Jahren. Paul Morphy, der das Spiel durch Zuschauen in der Familie gelernt hatte, gewann mindestens zwei Partien gegen den erfahrenen Europäer. Über den genauen Verlauf der Begegnung gehen die Berichte auseinander. Sieben Jahre später lieferte das erste große amerikanische Schachturnier in New York ein wesentlich genaueres Bild seiner Stärke.</p>
        <p>Im Finale dieses K.-o.-Wettbewerbs traf Morphy auf Louis Paulsen. In einer der Partien stellte Morphy seine schwarze Dame mit 17…Dxf3 vor den weißen g-Bauern. Auf 18.gxf3 kam 18…Tg6+. Die Dame hatte mit ihrem Verschwinden eine Linie für den Turm geöffnet. Schaut man nun an den anderen Brettrand, erklärt sich der Preis, den Morphy zahlen konnte. Der weiße Turm a2 und der Läufer c1 konnten am Königsflügel kaum helfen. Schwarz führte den Angriff mit einem lokalen Übergewicht, obwohl er auf dem ganzen Brett Material eingebüßt hatte.</p>
        <h3>Das kurze Fenster für den Angriff</h3>
        <p>1858 reiste Morphy nach Europa. In Paris gewann er gegen Adolf Anderssen sieben Partien, verlor zwei und spielte zweimal remis. Der Amerikaner beendete seine ernsthafte Turnier- und Wettkampflaufbahn schon wenig später. Als Steinitz und Zukertort 1886 um den ersten offiziellen Weltmeistertitel spielten, war Morphy bereits tot.</p>
        <p>Seine berühmte Pariser Opernpartie gegen den Herzog von Braunschweig und Graf Isouard lässt sich als kleine Übung nachspielen. Zählt nach jedem Zug die Figuren, die sofort am Kampf teilnehmen können. Sobald der Gegner alle Figuren ins Spiel bringt, verschwindet ein Entwicklungsvorsprung. Morphy wusste, wann er die Stellung öffnen musste, um diesen flüchtigen Vorteil in einen dauerhaften zu verwandeln.</p>`
    },
    {
      id:'lasker', name:'Emanuel Lasker', years:'1868–1941', title:'Die Stellung aus der Sicht des Gegners',
      text:`
        <p>Als Emanuel Lasker 1914 in St. Petersburg dringend einen Sieg gegen José Raúl Capablanca brauchte, tauschte er schon im vierten Zug seinen spanischen Läufer gegen einen Springer. Wenig später verschwanden auch die Damen. Eine sonderbare Wahl gegen einen Mann, der gerade für seine Endspielkunst gefürchtet war.</p>
        <p>Lasker stammte aus Berlinchen in der Neumark. Sein älterer Bruder Berthold führte ihn in Berlin ans Schach heran. Emanuel finanzierte sich unter anderem durch das Spielen, studierte Mathematik und promovierte in Erlangen. Als er 1894 Wilhelm Steinitz besiegte, begann eine 27 Jahre währende Zeit als Weltmeister. In diese Jahre fielen auch lange Pausen zwischen den Titelkämpfen und der Erste Weltkrieg.</p>
        <h3>Die Lücke hinter dem Bauern</h3>
        <p>In St. Petersburg spielte Lasker 12.f5. Der Bauer konnte nun das Feld e5 nicht mehr kontrollieren. Zugleich nahm er dem schwarzen Läufer das Feld e6 und gewann Raum. Wenig später besetzte ein weißer Springer dieses Feld tief im schwarzen Lager. Capablanca musste auf engem Raum immer wieder abwägen, ob er abwarten oder die Stellung öffnen sollte. Lasker gewann die Partie und schließlich das Turnier.</p>
        <p>Die oft erzählte Legende, Lasker habe absichtlich schlechte Züge gespielt, erklärt diesen Sieg schlecht. Hier erkannte er eine Stellung, in der es für den Gegner besonders mühsam war, einen brauchbaren Plan zu finden. Noch 1924 gewann er in New York vor dem inzwischen amtierenden Weltmeister Capablanca und Aljechin. Nach der Machtübernahme der Nationalsozialisten 1933 musste der jüdische Gelehrte Deutschland verlassen. Über England und die Sowjetunion führte sein Weg schließlich nach New York.</p>`
    },
    {
      id:'capablanca', name:'José Raúl Capablanca', years:'1888–1942', title:'Welcher Bauer darf fallen?',
      text:`
        <p>Wer Capablancas Partien mit einer Sammlung schwieriger Turmendspiele beginnt, übersieht leicht, wie früh er deren Ausgang beeinflusste. Schon im Mittelspiel tauschte er oft genau die Figur ab, die der Gegner zwanzig Züge später zur Verteidigung eines Bauern gebraucht hätte.</p>
        <p>Der in Havanna geborene Kubaner lernte als kleiner Junge beim Zuschauen. Noch als Jugendlicher maß er sich mit dem kubanischen Meister Juan Corzo. Einen internationalen Ruf verschaffte ihm 1909 sein klarer Wettkampfsieg über den US-Meister Frank Marshall. Als Capablanca 1911 im spanischen San Sebastián auf einen großen Teil der europäischen Elite traf, gewann er das Turnier gleich bei seinem Debüt. Damals konnte bereits die Reise über den Atlantik eine Hürde für den regelmäßigen Vergleich der Besten sein.</p>
        <h3>Ein König auf Wanderschaft</h3>
        <p>1921 entthronte Capablanca in Havanna Lasker. Drei Jahre später spielte er in New York gegen Savielly Tartakower ein Turmendspiel, das seinen Ruf als Meister der Vereinfachung auf die Probe stellt. Sein Turm stand auf h7, sein König weit vorn. Hinter ihm konnte der schwarze Turm Bauern einsammeln. Capablanca ließ ihn gewähren und begleitete den eigenen g-Bauern bis kurz vor die Umwandlung.</p>
        <p>Der Bauer blieb auf g7 stehen. Er band den schwarzen König, während der weiße König quer über das Brett zu den Bauern auf der d-Linie marschierte. Plötzlich war ein anderer Bauer der gefährlichste auf dem Brett. Diese wechselnden Aufgaben einer einzigen Figur machen die Partie so lehrreich. Nach der überraschenden WM-Niederlage gegen Aljechin 1927 bekam Capablanca keine Revanche. Wie lange seine Spielstärke anhielt, zeigt der geteilte Turniersieg mit Botwinnik 1936 in Nottingham.</p>`
    },
    {
      id:'aljechin', name:'Alexander Aljechin', years:'1892–1946', title:'Der Angriff beginnt mit dem letzten Turm',
      text:`
        <p>In San Remo 1930 stellte Alexander Aljechin zwei Türme auf der c-Linie hintereinander. Dann zog er auch noch die Dame auf diese Linie, ganz nach hinten auf c1. Wer seine Opferpartien kennt, erwartet hier einen Einschlag mit Schach. Tatsächlich bestand die Kunst darin, noch ein wenig zu warten.</p>
        <p>Aljechin kam in Moskau in einer wohlhabenden Familie zur Welt. Schon vor dem Ersten Weltkrieg spielte er in der internationalen Spitze. Revolution und Bürgerkrieg veränderten seine Lebensumstände grundlegend. 1920 gewann er die erste Meisterschaft Sowjetrusslands, später ließ er sich in Frankreich nieder. Für seinen Wettkampf gegen Capablanca 1927 in Buenos Aires musste der gefürchtete Kombinationsspieler vor allem Ausdauer beweisen. Erst nach 34 Partien war der Titel entschieden.</p>
        <h3>Drei Schwerfiguren auf einer Linie</h3>
        <p>In der Partie gegen Aron Nimzowitsch in San Remo drückten die drei weißen Schwerfiguren auf den schwarzen Springer c6. Fast die gesamte gegnerische Armee war mit seiner Deckung beschäftigt. Mit einem Bauernzug am anderen Flügel konnte Aljechin nun abwarten, bis Schwarz die Verteidigung selbst lockern musste. Nach 30.h4 gab Nimzowitsch auf. Die Aufstellung aus zwei Türmen und der Dame dahinter wurde als „Aljechins Kanone“ bekannt. Er gewann das Turnier mit 14 Punkten aus 15 Partien, dreieinhalb Punkte vor Nimzowitsch.</p>
        <p>1935 verlor Aljechin den Titel an Max Euwe, 1937 gewann er ihn zurück. Zu seiner Biografie gehört auch seine Rolle unter deutscher Besatzung. 1941 erschienen unter seinem Namen in der „Pariser Zeitung“ antisemitische Artikel, die nationalsozialistische Rassenideologie auf Schachstile übertrugen. Der Historiker Christian Rohrer hat die Quellen dazu untersucht. Aljechin starb 1946 in Portugal als amtierender Weltmeister.</p>`
    },
    {
      id:'botwinnik', name:'Michail Botwinnik', years:'1911–1995', title:'Ein Versuch, den man wiederholen kann',
      text:`
        <p>Was schreibt ihr nach einer verlorenen Partie auf? Den Fehler, den besseren Zug oder die Überlegung, die zum Fehler geführt hat? Wer bei Michail Botwinnik in die Schule ging, musste mit Fragen zur dritten Spalte rechnen. Der aus der Gegend von St. Petersburg stammende Elektroingenieur wollte wissen, wie eine Entscheidung zustande kam. Nur dann ließ sich beim nächsten Versuch etwas verändern.</p>
        <p>Botwinnik fand während der sowjetischen Schachbegeisterung der zwanziger Jahre zum Spiel. 1931 gewann er erstmals die Landesmeisterschaft. Beim Turnier in Nottingham 1936 teilte er mit Capablanca den ersten Platz. Zwei Jahre später trafen die beiden beim niederländischen AVRO-Turnier in einer Stellung aufeinander, wie sie in keinem Lehrbuch über technische Nüchternheit besser hätte versteckt sein können.</p>
        <h3>Der Läufer, der plötzlich mitspielte</h3>
        <p>Botwinniks weißer Bauer stand auf e6, die schwarze Dame auf e7 blockierte ihn. Der weiße Läufer b2 blickte auf die eigenen Bauern. Mit 30.La3! kam er von der anderen Seite an die Dame heran. Nach 30…Dxa3 folgte das zweite Opfer 31.Sh5+! Der Springer riss den Schutz des Königs auf. Der Bauer konnte schließlich nach e7 vorrücken und die Dame beim Angriff unterstützen.</p>
        <p>1948 gewann Botwinnik das WM-Turnier in Den Haag und Moskau. Nach Niederlagen gegen Smyslow und Tal holte er sich den Titel jeweils im Rückkampf zurück. Seine Schule prägte unter anderem Kasparov. Für das Computerschach stellte er später eine verwandte Frage. Wie könnte ein Programm aus der Fülle legaler Züge diejenigen herausfiltern, die eine genauere Untersuchung verdienen? Die Suche nach einer Methode verband für ihn Schach, Unterricht und Ingenieurarbeit.</p>`,
      scene:'Die sowjetische Mannschaft bei der Siegerehrung der Schacholympiade in Amsterdam'
    },
    {
      id:'karpow', name:'Anatoly Karpov', years:'geboren 1951', title:'Den besten Zug des anderen finden',
      text:`
        <p>Ein Läufer zieht an den Rand des Brettes und stellt sich unmittelbar vor einen gegnerischen Turm. In der Partie von Anatoly Karpov gegen Wolfgang Unzicker bei der Schacholympiade 1974 in Nizza ist 24.La7 einer jener Züge, die im ersten Augenblick fast wie ein Versehen aussehen. Was tut ein Läufer so weit weg vom König?</p>
        <p>Karpov wuchs in Slatoust im Ural auf. Der spätere Juniorenweltmeister musste in der sowjetischen Konkurrenz schon als junger Spieler gegen eine ganze Generation erfahrener Großmeister bestehen. Im Kandidatenwettbewerb 1974 schlug er Lew Polugajewski, Boris Spasski und Viktor Kortschnoi. Weil Fischer 1975 zur Titelverteidigung nicht antrat, blieb ihm die Gelegenheit verwehrt, die offene Frage am Brett zu beantworten. Seine Antwort verteilte sich über viele Turniere und die beiden gewonnenen Titelkämpfe gegen Kortschnoi 1978 und 1981.</p>
        <h3>Eine Linie für später reservieren</h3>
        <p>In Nizza wollte Schwarz auf der einzigen offenen Linie, der a-Linie, die Türme tauschen und sich so entlasten. Karpov stellte seinen gedeckten Läufer auf a7 genau dazwischen. Der schwarze Turm a8 war ausgesperrt. Weiß konnte sich in Ruhe dem Königsflügel zuwenden und behielt die Möglichkeit, den Läufer zu einem ihm genehmen Zeitpunkt wieder abzuziehen. Schachspieler nennen das vorausschauende Verhindern gegnerischer Pläne Prophylaxe.</p>
        <p>Wie viel Durchschlagskraft in dieser leisen Spielweise lag, zeigte Karpov noch 1994 in Linares. Fast neun Jahre nach dem Verlust seines ersten WM-Titels an Kasparov gewann er neun Partien und spielte viermal remis. Mit 11 aus 13 lag er zweieinhalb Punkte vor Kasparov und Schirow. Wer Karpovs Partien studiert, kann vor jedem seiner Züge kurz die Seite wechseln und überlegen, was der Gegner am liebsten spielen würde.</p>`
    },
    {
      id:'anand', name:'Viswanathan Anand', years:'geboren 1969', title:'Die zweite Überraschung in derselben Variante',
      text:`
        <p>Als Viswanathan Anand mit seiner Familie auf den Philippinen lebte, lief im Fernsehen eine Schachsendung, während er in der Schule war. Seine Mutter Susheela, die ihm die Regeln beigebracht hatte, nahm die Sendung für ihn auf. Der Junge, der in Madras, dem heutigen Chennai, aufwuchs, bekam so auch in Manila seine Schachstunden.</p>
        <p>Schon in indischen Turnieren fiel Anand dadurch auf, wie wenig Zeit er für seine Züge brauchte. 1987 gewann er die Juniorenweltmeisterschaft, anschließend wurde er Indiens erster Großmeister. Den Weg von dort bis zum Titel musste er unter erstaunlich wechselnden Bedingungen finden. 1995 verlor er in New York ein Match gegen Kasparov. 2000 gewann er die FIDE-WM im K.-o.-System, 2007 das Weltmeisterschaftsturnier in Mexiko-Stadt.</p>
        <h3>Was Kramnik in Bonn nicht wissen konnte</h3>
        <p>In der dritten Partie des WM-Kampfs 2008 überraschte Anand Wladimir Kramnik mit Schwarz in der Meraner Variante. Mit 14…Lb7 entwickelte er seinen Läufer auf die lange Diagonale und ließ den Gegner Material nehmen. Nach 15.Lxb5 Ld6 zielten beide schwarzen Läufer in Richtung des kurz rochierten Königs. Auf der offenen g-Linie kam der Turm hinzu. Anand gewann.</p>
        <p>Zwei Partien später ließ Kramnik dieselbe Variante zu. Er hatte Gelegenheit gehabt, die Niederlage mit seinem Team zu analysieren. Nach 14…Lb7 15.Lxb5 änderte Anand die Reihenfolge. Mit 15…Tg8 brachte er diesmal sofort den Turm ins Spiel. Der Läufer konnte warten, bis Weiß sich festgelegt hatte. Anand gewann erneut mit Schwarz. Der schnelle Spieler aus Madras hatte auch den Wettlauf der Analyseteams für sich entschieden.</p>
        <p>Anand gewann das Match 6½:4½. Noch nach der Niederlage gegen Carlsen 2013 qualifizierte er sich mit dem Sieg im Kandidatenturnier 2014 ein weiteres Mal. Heute gibt er in der WestBridge Anand Chess Academy Erfahrungen an indische Talente weiter. Die nächste Generation kann einen Weltmeister aus dem eigenen Land fragen, wie er sich auf eine solche fünfte Partie vorbereitet hat.</p>`
    }
  ];

  const sources = {
    fischer:[
      ['FIDE','https://museum.fide.com/champions/robert-bobby-fischer'],
      ['Laufbahn','https://en.chessbase.com/player/bobby-fischer'],
      ['Byrne (PDF)','https://en.chessbase.com/Portals/All/2020/ff/byrne-fischer-1956.pdf#page=1'],
      ['Reykjavík','https://en.chessbase.com/newsroom/post/bobby-fischer-in-iceland-45-years-ago-6'],
      ['WM 1972','https://en.chessbase.com/newsroom/post/50-years-ago-bobby-fischer-is-the-11th-world-champion'],
      ['Chess960','https://www.fide.com/history-of-chess960/'],
      ['Biografie','https://de.chessbase.com/post/mutmaungen-ber-fischer'],
    ],
    kasparow:[
      ['FIDE','https://museum.fide.com/champions/garry-kasparov'],
      ['Biografie','https://www.kasparov.com/biography/'],
      ['Linares','https://en.chessbase.com/post/garry-kasparov-turns-55'],
      ['Familie','https://en.chessbase.com/newsroom/post/garry-kasparov-talks-about-his-life?page=0'],
      ['Sevilla','https://en.chessbase.com/newsroom/post/wch-matches-highlights-140-years?page=0'],
      ['Partie 24','https://chessmotion.com/explore/famous-chess-games/kasparov-karpov-1987-game-24'],
      ['Wijk aan Zee','https://tutorials3.chessbase.com/en/wijk-aan-zee-classics-great-games-timeless-le/kasparov-topalov-1999'],
      ['Elo','https://en.chessbase.com/newsroom/post/happy-fide-new-year-s-day-ratings-?page=0'],
    ],
    carlsen:[
      ['FIDE','https://museum.fide.com/champions/magnus-carlsen'],
      ['Biografie','https://www.chess.com/players/Magnus-Carlsen'],
      ['Erste Norm','https://www.chess.com/article/view/magnus-carlsens-first-gm-norm'],
      ['Rekorde','https://www.fide.com/fide-world-championship-dubai-2021-10-facts-about-opponents/'],
      ['Dubai','https://en.chessbase.com/newsroom/post/world-blitz-triple-crown-achieved?page=0'],
      ['Titelverzicht','https://www.fide.com/statement-by-fide-president-on-magnus-carlsens-announcement/'],
      ['Chennai','https://en.chessbase.com/post/chennai-g6-carlsen-wins-second-straight/33'],
      ['New York','https://en.chessbase.com/newsroom/post/wch-matches-highlights-140-years?page=0'],
    ],
    polgar:[
      ['FIDE','https://wom.fide.com/judit-polgar/'],
      ['Biografie (PDF)','https://juditpolgar.com/wp-content/uploads/2026/04/Judit-Polgar-PressKit.pdf#page=2'],
      ['Familie','https://en.chessbase.com/post/judit-polgar-i-never-wanted-men-s-pity-/41'],
      ['Buenos Aires','https://en.chessbase.com/post/grandmaster-chef-judit-polgar'],
      ['Moskau','https://www.chess.com/players/Judit-Polgar'],
      ['Ranglisten 2005','https://en.chessbase.com/post/fide-october-2005-rating-lists'],
      ['Ungarn 1991','https://www.chess.com/article/view/judit-polgar-interview-chess?page=9'],
      ['San Luis','https://en.chessbase.com/post/san-luis-r3-slugfest-at-the-world-championship'],
      ['Endstand','https://theweekinchess.com/html/twic571.html'],
      ['Chess Palace','https://de.chessbase.com/newsroom/post/global-chess-festival-2026-wenn-schach-zum-labor-fuer-kritisches-denken-wird?page=0'],
    ],
    morphy:[
      ['Biografie und Opernpartie','https://www.chess.com/players/paul-morphy'],
      ['Paulsen – Morphy','https://www.chessage.com/books/morphys-games-of-chess/paulsen-vs-morphy'],
      ['Anderssen','https://en.chessbase.com/post/world-champions-reclaiming-a-lost-century-2/3737'],
    ],
    lasker:[
      ['FIDE','https://museum.fide.com/champions/emanuel-lasker'],
      ['St. Petersburg','https://de.chessbase.com/post/rueckschau-st-petersburg-2'],
      ['New York','https://en.chessbase.com/post/new-york-1924-round-22-success-for-dr-lasker'],
      ['Exil','https://de.chessbase.com/post/emanuel-lasker-depromoviert-aber-noch-nicht-rehabilitiert'],
    ],
    capablanca:[
      ['FIDE','https://museum.fide.com/champions/jose-raul-capablanca'],
      ['San Sebastián','https://en.chessbase.com/post/110-years-ago-capablanca-wins-in-san-sebastian'],
      ['Turmendspiel','https://share.chessbase.com/SharedGames/game/?p=SZ1W6wFB%2Fx6MdlYPA8kzjgxM+b71diLqd033yQrBxwszJw5l%2FfDIMagflcvpaOIs'],
      ['Nottingham','https://de.chessbase.com/newsroom/post/nottingham-1936-eines-der-groessten-turniere-der-schachgeschichte?page=0'],
    ],
    aljechin:[
      ['FIDE','https://museum.fide.com/champions/alexander-alekhin'],
      ['San Remo','https://en.chessbase.com/newsroom/post/at-the-height-of-his-career-alekhine-wins-san-remo-1930-with-14-out-of-15?page=0'],
      ['Aufstellung','https://www.chess.com/terms/alekhines-gun-chess'],
      ['Historische Studie','https://en.chessbase.com/newsroom/post/alekhine-and-the-nazis-a-historical-investigation-by-dr-christian-rohrer?page=0'],
    ],
    botwinnik:[
      ['Biografie','https://www.chess.com/players/mikhail-botvinnik'],
      ['AVRO','https://de.chessbase.com/post/botvinnik-100'],
      ['Nottingham','https://de.chessbase.com/newsroom/post/nottingham-1936-eines-der-groessten-turniere-der-schachgeschichte?page=0'],
      ['FIDE · Schachcomputer','https://museum.fide.com/champions/michael-botvinnik'],
    ],
    karpow:[
      ['FIDE','https://museum.fide.com/champions/anatoly-karpov'],
      ['Linares','https://en.chessbase.com/post/happy-birthday-anatoly-karpov-turns-sixty'],
      ['Nizza','https://en.chessbase.com/post/review-learning-from-the-world-champions'],
      ['Partie','https://getchess.com/games/karpov-unzicker-1974/'],
    ],
    anand:[
      ['FIDE','https://museum.fide.com/champions/viswanathan-anand'],
      ['Familie','https://indianexpress.com/article/sports/chess/queen-mothers-and-their-prodigal-sons-kasparov-anand-or-now-praggnanandhaa-8909753/'],
      ['Laufbahn','https://www.chess.com/players/viswanathan-anand'],
      ['Bonn','https://en.chessbase.com/post/anand-on-the-world-championship-in-bonn'],
      ['Akademie','https://en.chessbase.com/newsroom/post/westbridge-anand-chess-academy-will-train-indian-talents?page=0'],
    ],
  };
  const jump = (id, label) => `<a href="#sg-${id}" data-wm-jump>${label}</a>`;

  function cover({id, name}){
    const {src, width, height} = photos[id];
    return jump(id, `<img src="${src}" width="${width}" height="${height}" alt="" decoding="async"><span>${name}</span>`);
  }

  function profile({id, name, title, years, text, board, scene}){
    const links = sources[id].map(([label, url]) =>
      `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('');
    return `<section class="wm-player sg-profile" aria-labelledby="sg-${id}">
      <div class="wm-years">${years}</div>
      <h2 tabindex="-1" id="sg-${id}">${name} <span>– ${title}</span></h2>
      ${portrait(name, photos[id])}
      ${text}
      ${board ? diagram(board) : ''}
      ${scene ? portrait(scene, photos.olympiade, true) : ''}
      <div class="wm-foot">
        <details><summary>Quellen zum Porträt</summary><div>${links}</div></details>
        ${jump('auswahl','↑ Zur Auswahl')}
      </div>
    </section>`;
  }

  return `<article class="knowledge-article wm-story sg-story">
    <div class="knowledge-hero">
      <div>
        <p class="knowledge-category">Schachwelt · Schachlegenden</p>
        <h1 id="sg-titel" tabindex="-1">Die größten Schachspieler aller Zeiten</h1>
        <p class="knowledge-lead"><em>Genies, Giganten und eine Königin</em></p>
        <p>Wer hätte gewonnen, wenn Paul Morphy mit einem Laptop nach Paris gereist wäre und Magnus Carlsen seine Eröffnungen aus einer Monatszeitschrift hätte lernen müssen?</p>
        <p>Die Antwort bleibt offen. Was wir vergleichen können, sind die Aufgaben, die ihnen ihre Zeit stellte, und die Ideen, mit denen sie ihre Gegner überraschten.</p>
        ${jump('auswahl','Zur Auswahl der elf Porträts ↓')}
      </div>
      <nav class="sg-cover" aria-label="Direkt zu den vier großen Porträts">
        ${features.map(cover).join('')}
        <small>Die Bildausschnitte führen zu den Porträts mit Bildnachweis.</small>
      </nav>
    </div>
    <div class="knowledge-story">
      <nav class="sg-index" aria-labelledby="sg-auswahl">
        <h2 tabindex="-1" id="sg-auswahl">Die Porträts</h2>
        <div>${features.map(({id,name}) => jump(id,name)).join('')}</div>
        <div>${pioneers.map(({id,name}) => jump(id,name)).join('')}</div>
      </nav>
      <section class="sg-intro">
        <h2>Woran lässt sich Größe erkennen?</h2>
        <p>Morphy musste über den Atlantik reisen, um Europas Beste zu treffen. Botwinnik konnte mit einer ganzen Schachschule arbeiten. Carlsens Gegner können heute an einem Abend Tausende seiner Partien durchsuchen. Auch die Schachtheorie ist gewachsen. Was ein Spieler einst am Brett entdecken musste, lernen Kinder heute im Verein. Eine gemeinsame Rangliste würde eine Genauigkeit vortäuschen, die selbst Elo-Zahlen über diese Zeiträume nicht liefern.</p>
        <p>Für unsere Auswahl zählen die Überlegenheit im eigenen Umfeld, Erfolge im Heimatland und gegen die internationale Spitze, strategischer Weitblick und taktische Fantasie. Ebenso wichtig ist, wer die Art des Trainings veränderte, gesellschaftliche Grenzen verschob oder nachfolgenden Generationen neue Möglichkeiten am Brett zeigte.</p>
        <p><strong>Unsere redaktionelle Wahl fällt zu gleichen Teilen auf Fischer, Kasparov und Carlsen.</strong> Fischer schuf in seiner stärksten Phase einen enormen Abstand zur Konkurrenz. Kasparov blieb über wechselnde Generationen hinweg der Mann, den es zu schlagen galt. Carlsen entdeckte Gewinnchancen, wo selbst Weltmeister die Gefahr kaum noch sahen. Judit Polgár erhält als stärkste Schachspielerin der bisherigen Geschichte ihr eigenes großes Porträt.</p>
        <p>Bei allen vier könnt ihr an einer Schlüsselstellung innehalten. Weiß spielt im Diagramm von unten. Wer erst selbst nachdenken möchte, lässt die Lösung zugeklappt.</p>
      </section>
      ${features.map(profile).join('')}
      <section class="wm-era">
        <h2>Sieben weitere Schachgiganten</h2>
        <p>Von Paul Morphy bis Viswanathan Anand folgen wir den Geburtsjahren. Den Anfang macht ein Spieler, der nie um einen offiziellen Weltmeistertitel kämpfen konnte.</p>
      </section>
      ${pioneers.map(profile).join('')}
      <section class="wm-era">
        <h2>Eine Frage für die nächste Partie</h2>
        <p>Gleich ziehen oder noch warten? Wenn der gegnerische Turm auf a2 und der Läufer auf c1 im Abseits stehen, würde Morphy wohl nach einem Weg zum König suchen. Karpov würde vielleicht zuerst prüfen, wie die beiden ins Spiel kommen könnten. Dieselbe Beobachtung, zwei ganz verschiedene Ideen. Probiert beim nächsten Vereinsabend einmal beide Blickwinkel aus, bevor ihr eine Figur anfasst.</p>
        <div class="wm-back">${jump('auswahl','↑ Zur Auswahl')}</div>
      </section>
    </div>
  </article>`;
}
