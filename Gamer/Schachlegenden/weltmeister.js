'use strict';

// Nur redaktionelle Daten. Die Stellungen sind unabhängig von der laufenden Partie.
function worldChampionsArticle(){
  const chapters = [
    {
      id: "anfang",
      title: "Wer durfte sich Weltmeister nennen?",
      text: `<p>Als Adolf Anderssen 1851 das internationale Turnier in London gewann, fehlte eine Instanz, die mit dem ersten Preis auch einen allgemein verbindlichen Titel vergeben konnte. 1858 schlug der Amerikaner Paul Morphy den Deutschen in Paris deutlich. Morphy zog sich bald vom Wettkampfschach zurück. Wen hätte sein Nachfolger herausfordern sollen?</p>
        <p>Wilhelm Steinitz konnte sich auf seinen Sieg gegen Anderssen 1866 berufen. Johannes Zukertort besaß ein ebenso handfestes Argument. Er hatte das große Londoner Turnier 1883 vor Steinitz gewonnen. Die beiden vereinbarten einen Zweikampf bis zum zehnten Sieg. Remis zählten dafür nicht. Auf diesen ausdrücklich um die Weltmeisterschaft gespielten Wettkampf von 1886 geht die heutige Zählung zurück. Der Weltschachbund FIDE entstand erst 38 Jahre später.</p>
        <p><em>Zum historischen Hintergrund</em> · <a href="https://worldchesshof.org/sites/default/files/2024%20FIDE%20Brochure.pdf#page=18" target="_blank" rel="noopener noreferrer">World Chess Hall of Fame</a> · <a href="https://his.fide.com/2026/05/08/chess-in-the-19th-century-milestones-of-1886/" target="_blank" rel="noopener noreferrer">Historische Kommission der FIDE zum Wettkampf 1886</a></p>`
    },
    {
      id: "duelle",
      title: "Die Zeit der persönlich vereinbarten Wettkämpfe",
      text: ``
    },
    {
      number: 1,
      photo: {src:"./Schachlegenden/portraets/steinitz.jpg", width:180, height:250, year:"1870er-Jahre", credit:"Fotograf unbekannt",
        file:"Wilhelm_Steinitz.jpg", license:"pd"},
      name: "Wilhelm Steinitz",
      years: "1886–1894",
      source: "https://museum.fide.com/champions/wilhelm-steinitz",
      text: `<p>Der gebürtige Prager machte sich in Wien und später in London als Angriffsspieler einen Namen. Wer bei Steinitz nur an vorsichtige Bauernzüge denkt, sollte sich seine frühen <a href="https://de.chessbase.com/post/steinitz-als-romantiker" target="_blank" rel="noopener noreferrer">Kombinationen</a> ansehen. Seine spätere Lehre gewann gerade dadurch Gewicht, dass er die Verlockung eines Opfers aus eigener Erfahrung kannte.</p>
        <p>Woran erkennt man, ob ein Angriff Aussicht auf Erfolg hat? Steinitz lenkte den Blick auf die Voraussetzungen. Ist ein Bauer dauerhaft schwach? Kann eine Figur zur Verteidigung zurückkehren? Wer den Gegner zunächst zur Deckung einer Schwäche zwingt, gewinnt an anderer Stelle Zeit. Darin steckt auch ein Trost für den Verteidiger. Gegen einen verfrühten Angriff darf er Material annehmen, wenn er die unmittelbaren Drohungen berechnen kann.</p>
        <p>1886 holte Steinitz seinen Rückstand in St. Louis auf und gewann am Ende zehn Partien bei fünf Niederlagen und fünf Remis. Nach heutiger Punktrechnung ergibt das 12½ zu 7½. Er verteidigte seinen Titel zweimal gegen Michail Tschigorin und einmal gegen Isidor Gunsberg. 1894 begegnete er einem Herausforderer, der seine Lehre sehr genau studiert hatte.</p>`
    },
    {
      number: 2,
      photo: {src:"./Schachlegenden/portraets/lasker.jpg", width:500, height:497, year:"1908", credit:"Světozor · Fotograf unbekannt",
        file:"Emanuel_Lasker_1.jpg", license:"pd"},
      name: "Emanuel Lasker",
      years: "1894–1921",
      source: "https://museum.fide.com/champions/emanuel-lasker",
      text: `<p>Emanuel Lasker kam über Studententurniere zum Wettkampfschach und beschäftigte sich sein Leben lang auch mit Mathematik. Mit 25 Jahren besiegte er Steinitz. Er gewann auch den Rückkampf und blieb rund 27 Jahre Weltmeister. In diese Zeit fielen lange Pausen zwischen den Titelkämpfen und der Erste Weltkrieg. Die Zahl der Amtsjahre allein verrät deshalb wenig darüber, wie oft ein Champion seinen Titel aufs Spiel setzte.</p>
        <p>Wie schwer Lasker zu schlagen war, erlebte Carl Schlechter 1910 in Berlin. Vor der zehnten und letzten Partie führte der Wiener 5 zu 4. In einer wilden Stellung hätte er mit <strong>39…Dh4+</strong> den weißen König nach der <a href="https://de.chessbase.com/newsroom/post/beruehmte-wm-partien?page=0" target="_blank" rel="noopener noreferrer">Analyse von ChessBase</a> in ein Dauerschach treiben können. Er gab das Schach stattdessen auf h1. Laskers König entkam. Lasker gewann und blieb beim Endstand von 5 zu 5 Weltmeister.</p>
        <p>Das Beispiel erklärt viel von Laskers praktischer Stärke. Auch in einer objektiv gefährlichen Stellung fand er Züge, nach denen sein Gegner die richtige Fortsetzung selbst entdecken musste. Zwischen zwei fast gleich aussehenden Damenschachs lag hier ein ganzer Wettkampf.</p>`
    },
    {
      number: 3,
      photo: {src:"./Schachlegenden/portraets/capablanca.jpg", width:500, height:687, year:"1920", credit:"Fotograf unbekannt",
        file:"José_Raúl_Capablanca_1920.jpg", license:"pd"},
      name: "José Raúl Capablanca",
      years: "1921–1927",
      source: "https://museum.fide.com/champions/jose-raul-capablanca",
      diagram: {"position":"r1bq1rk1/2p1bppp/p1n2n2/1p1pp3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1","mark":"d5","game":"New York 1918 · Capablanca – Marshall","note":"Nach 8…d5. Der Vorstoß im Zentrum gibt den schwarzen Figuren freie Bahn zum weißen König."},
      text: `<p>Der Kubaner hatte schon als Junge mit den besten Spielern seiner Heimat konkurriert. Sein Wettkampfsieg über den Amerikaner Frank Marshall machte ihn international bekannt. 1911 gewann er <a href="https://en.chessbase.com/post/110-years-ago-capablanca-wins-in-san-sebastian" target="_blank" rel="noopener noreferrer">in San Sebastián</a>. Bis er Lasker tatsächlich am Brett gegenübersaß, vergingen weitere zehn Jahre. In Havanna gewann Capablanca 1921 vier Partien und remisierte zehn. Er gab keine einzige ab.</p>
        <p>Capablancas berühmte Leichtigkeit lässt sich besonders gut beim Abtausch studieren. Welcher der beiden Türme gehört auf die offene Linie, welcher deckt von der Seite? Bleibt nach dem Tausch der Springer ein guter Läufer übrig? Wer diese Fragen früh beantwortet, erreicht ein Endspiel, in dem sich die nächsten Züge beinahe von selbst ergeben.</p>
        <p>Dass er auch unter unmittelbarem Druck den Überblick behielt, zeigte <a href="https://en.chessbase.com/newsroom/post/learn-to-play-the-marshall-attack?page=0" target="_blank" rel="noopener noreferrer">New York 1918</a>. Marshall öffnete im Spanier mit <strong>8…d5</strong> das Zentrum und gab einen Bauern für einen Angriff auf den König. Capablanca nahm die Herausforderung an, überstand die Drohungen und gewann. Die Angriffsidee blieb trotz dieser Niederlage unter Marshalls Namen in der Eröffnungstheorie.</p>`
    },
    {
      number: 4,
      photo: {src:"./Schachlegenden/portraets/aljechin.jpg", width:250, height:350, year:"1918", credit:"Fotograf unbekannt",
        file:"Alexander_Alekhine.jpg", license:"pd"},
      name: "Alexander Aljechin",
      years: "1927–1935 und 1937–1946",
      source: "https://museum.fide.com/champions/alexander-alekhin",
      text: `<p>Der Moskauer Alexander Aljechin zählte schon vor dem Ersten Weltkrieg zur Spitzengruppe. Turniersiege allein reichten damals für eine Herausforderung nicht aus. Für den Wettkampf in Buenos Aires musste er auch einen Preisfonds von 10.000 Dollar sichern. Bis zum Beginn des Matches 1927 hatte er Capablanca noch nie in einer Turnierpartie bezwungen.</p>
        <p>Gleich in der <a href="https://de.chessbase.com/newsroom/post/beruehmte-wm-partien?page=0" target="_blank" rel="noopener noreferrer">ersten Partie</a> nahm Aljechin mit Schwarz auf c2. Nach <strong>16…Sxc2! 17.Txc2 Dxf4</strong> blieb ihm ein Mehrbauer. Der für seine weiträumigen Kombinationen berühmte Herausforderer konnte auch einen kleinen materiellen Vorteil verwerten. Die Entscheidung fiel erst in Partie 34. Aljechin hatte sechsmal gewonnen, dreimal verloren und 25-mal remis gespielt.</p>
        <p>Zwei Titelverteidigungen gegen Efim Bogoljubow folgten. Zu einem zweiten WM-Kampf mit Capablanca kam es nie. Wie viel ein Rückkampf ausmachen konnte, zeigte Aljechin später selbst. Nach seiner Niederlage gegen Max Euwe eroberte er 1937 als erster Spieler den verlorenen Titel zurück.</p>`
    },
    {
      number: 5,
      photo: {src:"./Schachlegenden/portraets/euwe.jpg", width:878, height:713, year:"1935", credit:"Narodowe Archiwum Cyfrowe · Fotograf unbekannt",
        file:"Euwe_1935.jpg", license:"pd"},
      name: "Max Euwe",
      years: "1935–1937",
      source: "https://museum.fide.com/champions/max-euwe",
      diagram: {"position":"r1q2r1k/p2n2pp/1p1p1b2/2pP1N2/2P1pP2/1QB3P1/PP2P2P/R4R1K","mark":"f5","game":"Zandvoort 1935 · Euwe – Aljechin","note":"Nach 21.Sxf5. Der Springer greift d6 an. Nach 21…Lxc3 22.Sxd6 gewinnt Weiß einen weiteren Bauern."},
      text: `<p>Der niederländische Mathematiklehrer Max Euwe war 1928 Amateurweltmeister geworden. Im Herbst 1935 traf er in einem durch die Niederlande reisenden Wettkampf auf den favorisierten Aljechin. Euwe geriet in Rückstand, holte auf und gewann nach 30 Partien mit 15½ zu 14½. Ein einziger Sieg mehr hatte den Ausschlag gegeben.</p>
        <p>In der 26. Partie, der <a href="https://en.chessbase.com/post/alekhine-euwe-1935-powerful-images" target="_blank" rel="noopener noreferrer">Perle von Zandvoort</a>, schlug Euwe mit <strong>21.Sxf5!</strong> zu. Aljechin ließ den Springer stehen und schlug den Läufer auf c3. Euwes Springer holte auch noch die Bauern auf d6 und e4. Später rollten die weißen Bauern im Zentrum vor. Mit jedem Schritt veränderten sie die Felder, auf denen die schwarzen Figuren noch gegenhalten konnten. Bei einem solchen Angriff hilft das bloße Zählen der Bauern wenig. Man muss sehen, wie viele Züge der Gegner überhaupt noch hat, bevor einer durchläuft.</p>
        <p>Aljechin gewann die Revanche 1937 klar. Euwe blieb der Schachwelt als Verfasser von Lehrbüchern erhalten. In seinen Büchern zerlegte er die Arbeit am Brett in zwei Fragen, die auch im Vereinstraining weiterhelfen. Wie ist die Stellung zu beurteilen? Und welcher Plan folgt daraus? Von <a href="https://de.chessbase.com/post/die-fide-wahlen" target="_blank" rel="noopener noreferrer">1970 bis 1978</a> führte er die FIDE als Präsident.</p>`
    },
    {
      id: "fide",
      title: "Die FIDE übernimmt die Weltmeisterschaft",
      text: `<p>Am 20. Juli 1924 hatten Vertreter nationaler Verbände in Paris die FIDE gegründet. Die Weltmeister bestimmten die Bedingungen ihrer Titelkämpfe zunächst weiter maßgeblich mit. Als Aljechin 1946 als amtierender Weltmeister starb, fehlte der Mann, den der nächste Herausforderer hätte schlagen können.</p>
        <p>1948 lud die FIDE zu einem Turnier in Den Haag und Moskau ein. Michail Botwinnik, Wassili Smyslow, Paul Keres, Samuel Reshevsky und Max Euwe spielten je fünfmal gegeneinander. Jeder bestritt also 20 Partien. Botwinnik gewann. Künftig führte der Weg für die Herausforderer über Qualifikationsturniere bis zur Kandidatenentscheidung. Damit bekam auch ein Spieler, der weit entfernt vom Weltmeister lebte, einen sportlich festgelegten Weg zum Titel.</p>
        <p><em>Zur Neuordnung</em> · <a href="https://museum.fide.com/fide-history" target="_blank" rel="noopener noreferrer">FIDE-Geschichte</a> · <a href="https://worldchesshof.org/wp-content/uploads/2025/02/FIDE-ChampBios.pdf" target="_blank" rel="noopener noreferrer">Wettkämpfe und Biografien der World Chess Hall of Fame</a></p>`
    },
    {
      number: 6,
      photo: {src:"./Schachlegenden/portraets/botwinnik.jpg", width:500, height:620, year:"1962", credit:"Harry Pot / Anefo",
        file:"Mikhail_Botvinnik_1962.jpg", license:"3.0/nl"},
      name: "Michail Botwinnik",
      years: "1948–1957, 1958–1960 und 1961–1963",
      source: "https://museum.fide.com/champions/michael-botvinnik",
      text: `<p>Michail Botwinnik behandelte die Vorbereitung wie eine eigene Disziplin. Zu einer Eröffnungsvariante gehörten für ihn die Bauernstruktur im Mittelspiel und die Endspiele, die daraus entstehen konnten. Bereits 1938 demonstrierte er beim <a href="https://de.chessbase.com/post/botvinnik-100" target="_blank" rel="noopener noreferrer">AVRO-Turnier gegen Capablanca</a>, wie genau er die Möglichkeiten eines einzigen Freibauern verstanden hatte. Mit <strong>30.La3!</strong> lenkte er die schwarze Dame weit vom König weg. Wenige Züge später stand sein e-Bauer unmittelbar vor der Umwandlung.</p>
        <p>Botwinniks Titelbilanz liest sich wie eine Regelfrage. 1951 gegen David Bronstein und 1954 gegen Smyslow lautete das Ergebnis jeweils 12 zu 12. Bei Gleichstand blieb der Titel beim Weltmeister. Verlor er, stand ihm damals ein direkter Rückkampf zu. So holte Botwinnik 1958 den Titel von Smyslow und 1961 von Tal zurück. Nach der Niederlage gegen Petrosjan 1963 gab es dieses Privileg nicht mehr.</p>
        <p>Sein Einfluss reichte weit über die letzte WM-Partie hinaus. In seiner Schachschule lernte unter anderem der junge Garri Kasparow. Eine seiner wertvollsten Anregungen lässt sich mit einem gewöhnlichen Partieformular umsetzen. Erst die eigenen Entscheidungen kommentieren, dann prüfen, an welcher Stelle die Einschätzung am Brett falsch war.</p>`
    },
    {
      number: 7,
      photo: {src:"./Schachlegenden/portraets/smyslow.jpg", width:500, height:692, year:"1977", credit:"Koen Suyk / Anefo",
        file:"Vasily_Smyslov_(cropped).jpg", license:"cc0"},
      name: "Wassili Smyslow",
      years: "1957–1958",
      source: "https://museum.fide.com/champions/vasily-smyslov",
      text: `<p>Wassili Smyslow wurde beim WM-Turnier 1948 Zweiter. Anschließend gewann er zwei der stärksten Turniere seiner Zeit, die Kandidatenturniere von Zürich 1953 und Amsterdam 1956. Im ersten Anlauf fehlte ihm gegen Botwinnik ein halber Punkt zum Titel. Beim zweiten Versuch gewann er 1957 mit 12½ zu 9½. Im Rückkampf ein Jahr später unterlag er mit 10½ zu 12½.</p>
        <p>Wer die drei Wettkämpfe zusammenzählt, entdeckt eine kleine Ironie. Smyslow holte insgesamt 35 Punkte, Botwinnik 34. Trotzdem war Smyslow nur ein Jahr Weltmeister. Als er 1984 noch einmal das Kandidatenfinale erreichte, hieß sein Gegner Kasparow. Der war bei Smyslows Titelgewinn noch gar nicht geboren.</p>
        <p>Was Smyslow unter <a href="https://de.chessbase.com/post/die-harmonie-des-vaily-smyslov" target="_blank" rel="noopener noreferrer">Harmonie</a> verstand, lässt sich an seinen Endspielen nachvollziehen. Der König rückt so vor, dass der Turm seine Deckungsaufgabe abgeben kann. Der frei gewordene Turm gelangt hinter den gegnerischen Bauern. Erst das Zusammenspiel macht aus zwei unscheinbaren Zügen einen Plan.</p>`
    },
    {
      number: 8,
      photo: {src:"./Schachlegenden/portraets/tal.jpg", width:500, height:641, year:"1962", credit:"Harry Pot / Anefo",
        file:"Mikhail_Tal_1962.jpg", license:"3.0/nl"},
      name: "Michail Tal",
      years: "1960–1961",
      source: "https://museum.fide.com/champions/mikhail-tal",
      diagram: {"position":"2r3k1/pp4bp/3p2p1/3Ppb2/1qr2n2/2N1B1PP/PP2QPBK/R1R5","mark":"f4","game":"Moskau 1960 · Botwinnik – Tal","note":"Nach 21…Sf4. Mit 22.gxf4 exf4 öffnet sich die lange Diagonale für den Läufer auf g7."},
      text: `<p>Der junge Meister aus Riga gewann 1959 das Kandidatenturnier in Jugoslawien. Im Frühjahr darauf saß er in Moskau dem gründlich vorbereiteten Botwinnik gegenüber. Tal gewann 12½ zu 8½. Die sechste Partie dieses Wettkampfs lohnt sich besonders, wenn man wissen will, wo die Grenzen der eigenen Variantenberechnung liegen.</p>
        <p>Mit Schwarz stellte Tal seinen Springer durch <strong>21…Sf4!</strong> auf ein Feld, auf dem ihn ein Bauer schlagen konnte. Botwinnik nahm an. Plötzlich musste er entscheiden, wie sich sein König schützen ließ, während weitere schwarze Figuren in den Angriff eingriffen. Die <a href="https://en.chessbase.com/newsroom/post/modern-classics-02-botvinnik-tal-1960?page=0" target="_blank" rel="noopener noreferrer">späteren Analysen</a> zeigen Möglichkeiten zur Verteidigung. Sie am Brett und bei laufender Uhr zu finden war eine andere Aufgabe. Tal gewann.</p>
        <p>1961 verlor er die Revanche mit 8 zu 13. Sein Ruf als risikofreudiger Angreifer verdeckt eine zweite Leistung. 1973 und 1974 blieb Tal in 95 aufeinanderfolgenden Wettkampfpartien ungeschlagen. Wer so lange keine Partie verliert, muss auch wissen, wann er die Stellung beruhigen kann.</p>`
    },
    {
      number: 9,
      photo: {src:"./Schachlegenden/portraets/petrosjan.jpg", width:500, height:705, year:"1962", credit:"Harry Pot / Anefo",
        file:"Petrosian_1962_(cropped).jpg", license:"cc0"},
      name: "Tigran Petrosjan",
      years: "1963–1969",
      source: "https://museum.fide.com/champions/tigran-petrosian",
      text: `<p>Tigran Petrosjan hatte schon drei Kandidatenturniere hinter sich, als er 1962 auf Curaçao gewann. Ein Jahr später löste er Botwinnik ab. Seine besondere Stärke war die Prophylaxe. Noch bevor eine Drohung auf dem Brett stand, nahm er dem Gegner das Feld, die offene Linie oder den Hebel, der die Drohung erst ermöglicht hätte.</p>
        <p>Ein Turm ist gewöhnlich mehr wert als ein Läufer oder Springer. Petrosjan war bereit, diesen Unterschied, die sogenannte Qualität, für die Kontrolle wichtiger Felder zu geben. Gegen Spasski opferte er in einer <a href="https://de.chessbase.com/newsroom/post/beruehmte-wm-partien?page=0" target="_blank" rel="noopener noreferrer">WM-Partie von 1966</a> gleich zweimal die Qualität. Den Abschluss bildete das Damenopfer <strong>30.Dh8+</strong>. Wer bei einem Verteidigungskünstler eine friedliche Partie erwartet hatte, bekam einen Mattangriff zu sehen.</p>
        <p>Petrosjan verteidigte seinen Titel mit 12½ zu 11½. Drei Jahre später saß ihm wieder Spasski gegenüber. Dieses Mal gewann der Herausforderer.</p>`
    },
    {
      number: 10,
      photo: {src:"./Allgemeines/spasski-am-brett.jpg", width:561, height:850, year:"1973", credit:"Rob Croes / Anefo",
        file:"Eerste_ronde_IBM-schaaktoernooi,_Boris_Spasski,_Bestanddeelnr_926-5521.jpg", license:"cc0"},
      name: "Boris Spasski",
      years: "1969–1972",
      source: "https://museum.fide.com/champions/boris-spassky",
      text: `<p>Mit 19 Jahren spielte Boris Spasski 1956 sein erstes Kandidatenturnier. Der Durchbruch gelang ihm erst im nächsten Jahrzehnt. 1965 besiegte er nacheinander Paul Keres, Efim Geller und Michail Tal. Nach der knappen Niederlage gegen Petrosjan musste er sich erneut qualifizieren. 1969 gewann er das zweite Duell in Moskau mit 12½ zu 10½.</p>
        <p>Wie breit sein Repertoire war, zeigt ein Blick zurück nach Leningrad. Bei der sowjetischen Meisterschaft 1960 eröffnete er gegen Bronstein mit dem <a href="https://en.chessbase.com/post/spassky-plays-the-king-s-gambit" target="_blank" rel="noopener noreferrer">Königsgambit</a>. Er opferte einen Springer und ließ sogar zu, dass Bronstein einen Turm mit Schach nahm. Spasski hatte ausgerechnet, wo sein König dem Schach ausweichen und wie der eigene Angriff weitergehen konnte.</p>
        <p>Gegen einen Spieler wie Petrosjan brauchte er die Geduld für lange Positionskämpfe. In Reykjavík 1972 kam noch eine ganz andere Belastung hinzu. Nach zwei Partien führte Spasski 2 zu 0 und wusste zeitweise nicht, ob sein Herausforderer überhaupt weiterspielen würde.</p>`
    },
    {
      id: "reykjavik",
      title: "Reykjavík und der lange Zweikampf um die Spitze",
      text: ``
    },
    {
      number: 11,
      photo: {src:"./Allgemeines/fischer-1972.jpg", width:543, height:740, year:"1972", credit:"Bert Verhoeff / Anefo",
        file:"Bobby_Fischer_1972.jpg", license:"cc0"},
      name: "Bobby Fischer",
      years: "1972–1975",
      source: "https://museum.fide.com/champions/robert-bobby-fischer",
      text: `<p>Mit 16 Jahren spielte der Amerikaner Robert James Fischer bereits 1959 im Kandidatenturnier. Auf seinem nächsten großen Anlauf gewann er 1970 das Interzonenturnier in Palma de Mallorca. 1971 besiegte er Mark Taimanow und Bent Larsen jeweils mit 6 zu 0. Auch Petrosjan konnte ihn im Kandidatenfinale nicht aufhalten. Fischer gewann 6½ zu 2½.</p>
        <p>In Reykjavík verlor Fischer die erste Partie, nachdem er mit seinem Läufer einen vergifteten Bauern genommen hatte. Zur zweiten <a href="https://en.chessbase.com/post/spassky-plays-the-sicilian" target="_blank" rel="noopener noreferrer">trat er im Streit um die Kameras nicht an</a>. Die dritte gewann er mit Schwarz. In der <a href="https://en.chessbase.com/post/50-years-ago-today-fischer-spassky-game-six" target="_blank" rel="noopener noreferrer">sechsten Partie</a> überraschte der für 1.e4 bekannte Fischer seinen Gegner mit <strong>1.c4</strong>. Es entstand ein abgelehntes Damengambit. Weiß legte die schwarzen Bauern fest und öffnete die Stellung erst, als seine Figuren dafür bereitstanden.</p>
        <p>Mit 12½ zu 8½ beendete Fischer 1972 eine seit 1948 andauernde Folge sowjetischer Weltmeister. Die Partie mit 1.c4 zeigt, wie viel Arbeit hinter seinem Ruf als Spezialist steckte. Selbst in einer für ihn ungewöhnlichen Eröffnung konnte er sich auf eine lange strategische Auseinandersetzung einlassen. Zur geplanten Titelverteidigung 1975 kam es nach dem Streit um die Wettkampfbedingungen nicht.</p>`
    },
    {
      number: 12,
      photo: {src:"./Schachlegenden/portraets/karpow.jpg", width:500, height:757, year:"1979", credit:"Rob Croes / Anefo",
        file:"Anatoly_Karpov_1979.jpg", license:"cc0"},
      name: "Anatoli Karpow",
      years: "1975–1985",
      source: "https://museum.fide.com/champions/anatoly-karpov",
      text: `<p>Anatoli Karpow aus Slatoust im Ural hatte in den Kandidatenkämpfen Lew Polugajewski, Spasski und Viktor Kortschnoi ausgeschaltet. Als Fischer nicht antrat, erklärte die FIDE Karpow 1975 zum Weltmeister. Der letzte Gegner aus der Qualifikation sollte ihn noch zweimal um den Titel herausfordern.</p>
        <p>1978 in Baguio zählte wieder nur die Zahl der Siege. Sechs waren nötig. Karpow führte bereits 5 zu 2, als Kortschnoi <a href="https://en.chessbase.com/newsroom/post/jonathan-speelman-pays-tribute-to-viktor-korchnoi?page=0" target="_blank" rel="noopener noreferrer">bis zum 5 zu 5 aufholte</a>. In der 32. Partie holte Karpow den entscheidenden Punkt. Das zweite WM-Duell in Meran 1981 gewann er deutlich.</p>
        <p>In Karpows besten Partien lässt sich oft kaum sagen, welcher einzelne Zug den Ausschlag gab. Ein Turm verteidigt einen Bauern, ein Springer hat kein brauchbares Feld mehr, der befreiende Bauernvorstoß scheitert an einer kleinen Taktik. Die Stellung hält noch, aber der Gegner ist am Zug. Wer Karpows Technik studieren möchte, kann sich vor jedem seiner Züge fragen, welche aktive Möglichkeit die Gegenseite gerade noch hat.</p>`
    },
    {
      number: 13,
      photo: {src:"./Schachlegenden/portraets/kasparow.jpg", width:500, height:754, year:"1988", credit:"Rob Croes / Anefo",
        file:"Optiebeurs_schaakvierkamp_Garri_Kasparov,_Bestanddeelnr_934-2506_(cropped).jpg", license:"cc0"},
      name: "Garri Kasparow",
      years: "1985–2000",
      source: "https://museum.fide.com/champions/garry-kasparov",
      diagram: {"position":"r2qr1k1/5ppp/p4n2/1pbP1bB1/8/N1Nn1B2/PP1Q1PPP/3R1RK1","mark":"d3","game":"Moskau 1985 · Karpow – Kasparow","note":"Nach 16…Sd3. Kein weißer Bauer kann den Springer vertreiben. Der weiße Springer auf a3 ist weit vom Geschehen entfernt."},
      text: `<p>Garri Kasparow aus Baku kam über Siege gegen Alexander Beljawski, Kortschnoi und Smyslow ins WM-Finale. Sein erster Kampf mit Karpow begann im September 1984 und endete im Februar 1985 <a href="https://en.chessbase.com/newsroom/post/forty-years-ago-kasparov-vs-hamburger-sk" target="_blank" rel="noopener noreferrer">nach 48 Partien ohne Sieger</a>. Beim Abbruch führte Karpow nach Siegen 5 zu 3. Der neu angesetzte Wettkampf war auf 24 Partien begrenzt. Kasparow gewann 13 zu 11 und wurde mit 22 Jahren Weltmeister.</p>
        <p>Das berühmteste Bild dieses zweiten Duells ist ein schwarzer Springer mitten im weißen Lager. In Partie 16 zog er <a href="https://en.chessbase.com/newsroom/post/understanding-before-moving-56?page=0" target="_blank" rel="noopener noreferrer">nach d3</a>. Von dort beherrschte er unter anderem b2, c1, e1 und f2. Karpows Schwerfiguren fanden kaum einen Weg ins Spiel. Kasparows Eröffnungsvorbereitung hatte eine Stellung hervorgebracht, in der eine einzige Figur fast die ganze gegnerische Grundreihe beschäftigte.</p>
        <p>1986, 1987 und 1990 verteidigte er den Titel gegen Karpow. In <a href="https://en.chessbase.com/newsroom/post/kasparov-karpov-the-secret-of-the-24th-game?page=0" target="_blank" rel="noopener noreferrer">Sevilla 1987</a> brauchte er in der letzten Partie einen Sieg zum 12 zu 12. Ausgerechnet Kasparow, berühmt für seinen Angriff, musste den Erfolg in einem langen Endspiel erarbeiten. Sechs Jahre später trennte die beiden Rivalen eine Verbandsentscheidung, die das Schach für mehr als ein Jahrzehnt verändern sollte.</p>`
    },
    {
      id: "teilung",
      title: "Zwei Weltmeister zur selben Zeit",
      text: `<p>1993 hatte sich Nigel Short regulär als Herausforderer qualifiziert. Er und Kasparow entschieden, ihren Wettkampf in London unter dem Dach der Professional Chess Association auszutragen. Kasparow gewann 12½ zu 7½. Die FIDE setzte einen eigenen Titelkampf zwischen den beiden Spielern an, die Short im Halbfinale und Finale der Kandidatenkämpfe ausgeschaltet hatte. Karpow besiegte Jan Timman.</p>
        <p>Ab jetzt gab es zwei Antworten auf die Frage nach dem Weltmeister. Die klassische Linie folgte dem Spieler, der den bisherigen Champion im Wettkampf besiegt hatte. Die FIDE vergab ihren Titel nach eigenen Regeln, zeitweise in großen K.-o.-Turnieren. In der klassischen Linie verteidigte Kasparow 1995 gegen Anand und verlor 2000 gegen Kramnik. Parallel dazu wechselte der Verbandstitel wie folgt.</p>
        <ol class="wm-fide"><li><strong>1993–1999 · Anatoli Karpow</strong> Besiegte Timman und verteidigte gegen Gata Kamsky sowie Anand.</li>
<li><strong>1999–2000 · Alexander Chalifman</strong> Gewann in Las Vegas sieben K.-o.-Duelle, zuletzt gegen Wladimir Akopjan.</li>
<li><strong>2000–2002 · Viswanathan Anand</strong> Schlug Alexei Schirow im Finale mit 3½ zu ½.</li>
<li><strong>2002–2004 · Ruslan Ponomarjow</strong> Besiegte mit 18 Jahren seinen ukrainischen Landsmann Wassyl Iwantschuk.</li>
<li><strong>2004–2005 · Rustam Kasimjanov</strong> Setzte sich in Tripolis im Stichkampf gegen Michael Adams durch.</li>
<li><strong>2005–2006 · Wesselin Topalow</strong> Erzielte in San Luis in der ersten Turnierhälfte 6½ aus 7 und gewann das doppelrundige Turnier.</li></ol>
        <p>Karpow und Anand kommen in beiden Reihen vor. Die anderen vier sind FIDE-Weltmeister ihrer Zeit. Sie in der klassischen Zählung zu überspringen, ohne die Teilung zu erwähnen, würde einen wichtigen Teil der <a href="https://worldchesschampionship2023.fide.com/chess-champions" target="_blank" rel="noopener noreferrer">Titelgeschichte</a> ausblenden.</p>`
    },
    {
      number: 14,
      photo: {src:"./Schachlegenden/portraets/kramnik.jpg", width:500, height:500, year:"2005", credit:"steenslag",
        file:"Vladimir_Kramnik_2005.jpg", license:"2.0"},
      name: "Wladimir Kramnik",
      years: "2000–2007",
      source: "https://museum.fide.com/champions/vladimir-kramnik",
      text: `<p>Wladimir Kramnik hatte in der sowjetischen Schachschule bei Botwinnik und Kasparow gelernt. Im Jahr 2000 stand er in London vor einem besonderen Problem. Wie begegnet man mit Schwarz dem Eröffnungswissen des eigenen Lehrers? Auf <strong>1.e4</strong> spielte Kramnik wiederholt die Berliner Verteidigung der Spanischen Partie. In einer wichtigen Variante verliert Schwarz das Rochaderecht, aber die Damen verschwinden früh. Das Läuferpaar und eine solide Stellung entschädigen für den König in der Mitte.</p>
        <p>Kasparow gewann <a href="https://en.chessbase.com/post/25-years-ago-kramnik-beats-kasparov" target="_blank" rel="noopener noreferrer">keine der 15 Partien</a>. Kramnik siegte zweimal und wurde mit 8½ zu 6½ Weltmeister. Die Berliner Verteidigung gehörte fortan wieder zum Repertoire der Weltspitze. Gegen Peter Lékó musste Kramnik 2004 in Brissago die letzte Partie gewinnen. Er schaffte das 7 zu 7 und behielt nach den damaligen Regeln den klassischen Titel.</p>
        <p>2006 trafen in Elista Kramnik und Topalow zur Wiedervereinigung aufeinander. Nach zwölf angesetzten klassischen Partien stand es 6 zu 6. Die fünfte war nach einem Streit über die Bedingungen im Spielbereich kampflos an Topalow gegangen. Im <a href="https://en.chessbase.com/post/elista-tiebreak-vladimir-kramnik-wins-unified-title-" target="_blank" rel="noopener noreferrer">Schnellschach</a> gewann Kramnik mit 2½ zu 1½. Zum ersten Mal seit 1993 gab es wieder einen gemeinsamen Weltmeister.</p>`
    },
    {
      id: "vereint",
      title: "Ein Titel und neue Wege an die Spitze",
      text: ``
    },
    {
      number: 15,
      photo: {src:"./Schachlegenden/portraets/anand.jpg", width:500, height:592, year:"2013", credit:"Stefan64",
        file:"ViswanathanAnand13.jpg", license:"3.0"},
      name: "Viswanathan Anand",
      years: "2007–2013",
      source: "https://museum.fide.com/champions/viswanathan-anand",
      text: `<p>Indiens erster Großmeister war für die Geschwindigkeit bekannt, mit der er komplizierte Stellungen erfasste. Bis zum ungeteilten Titel musste Viswanathan Anand mehrere Anläufe nehmen. Er verlor 1995 gegen Kasparow und 1998 im FIDE-Finale gegen Karpow, gewann 2000 den FIDE-Titel und blieb 2007 beim WM-Turnier in Mexiko-Stadt als einziger Teilnehmer ungeschlagen. Kramnik spielte mit. Anand wurde sein Nachfolger.</p>
        <p>Wie viel Vorbereitung hinter seiner Schnelligkeit steckte, sah man 2008 in Bonn. In der dritten Partie gegen Kramnik gewann Anand mit Schwarz in der Meraner Variante. In der <a href="https://de.chessbase.com/post/schach-wm-fnfte-partie-anand-neuert-erneut" target="_blank" rel="noopener noreferrer">fünften Partie</a> stand nach 14 Zügen wieder dieselbe Stellung auf dem Brett. Anand wich als Erster ab und <a href="https://en.chessbase.com/post/wcc-r05-anand-wins-with-black-in-35-moves" target="_blank" rel="noopener noreferrer">gewann erneut</a>. Selbst wenn der Gegner weiß, welche Stellung ihn erwartet, kann die zweite vorbereitete Idee wirkungsvoller sein als die erste.</p>
        <p>Nach dem 6½ zu 4½ in Bonn verteidigte Anand 2010 gegen Topalow und 2012 gegen Boris Gelfand. Seine Laufbahn verbindet drei Arten, Weltmeister zu werden oder zu bleiben. Er bewährte sich im K.-o.-Wettbewerb, im Rundenturnier und im Zweikampf.</p>`
    },
    {
      number: 16,
      photo: {src:"./Schachlegenden/portraets/carlsen.jpg", width:500, height:648, year:"2016", credit:"Andreas Kontokanis",
        file:"Magnus_Carlsen_2016_(cropped).jpg", license:"2.0"},
      name: "Magnus Carlsen",
      years: "2013–2023",
      source: "https://museum.fide.com/champions/magnus-carlsen",
      text: `<p>Der Norweger Magnus Carlsen gehörte schon als Jugendlicher zur Weltspitze. 2013 gewann er das Kandidatenturnier in London und entthronte Anand in Chennai. 2014 gewann er das zweite Duell. Gegen Sergej Karjakin 2016 und Fabiano Caruana 2018 fiel die Entscheidung jeweils erst im Schnellschach. In London hatten Carlsen und Caruana zuvor <a href="https://en.chessbase.com/post/the-carlsen-years-part-4" target="_blank" rel="noopener noreferrer">alle zwölf klassischen Partien remisiert</a>.</p>
        <p>Was konnte Carlsen aus einer scheinbar ausgeglichenen Stellung noch herausholen? In der <a href="https://www.fide.com/fide-world-championship-2021-are-we-there-yet/" target="_blank" rel="noopener noreferrer">sechsten Partie von Dubai 2021</a> gegen Jan Nepomnjaschtschi blieben ihm schließlich Turm, Springer und zwei Bauern gegen die Dame. Die Dame konnte immer wieder Schach geben. Carlsen musste die eigenen Figuren so eng zusammenhalten, dass der König Schutz fand, und zugleich die Bauern zum Vorrücken bringen. Erst nach 136 Zügen endete die Partie. Es war der erste Sieg nach fünf Remis.</p>
        <p>Das praktische Geheimnis solcher Endspiele liegt oft im Wechsel der Aufgabe. Kaum hat der Verteidiger eine Gefahr gebannt, muss er sich auf eine neue Figurenaufstellung einstellen. Carlsen gewann das Match 7½ zu 3½. <a href="https://www.chess.com/article/view/world-chess-champions" target="_blank" rel="noopener noreferrer">2022 gab er bekannt</a>, seinen Titel im nächsten Wettkampf nicht mehr zu verteidigen. Damit bekam der zweite Platz im Kandidatenturnier plötzlich besonderes Gewicht.</p>`
    },
    {
      number: 17,
      photo: {src:"./Schachlegenden/portraets/ding.jpg", width:500, height:619, year:"2023", credit:"Frans Peeters",
        file:"Ding_Liren_in_2023_(cropped).jpg", license:"2.0"},
      name: "Ding Liren",
      years: "2023–2024",
      source: "https://museum.fide.com/champions/ding-liren",
      text: `<p>Ding Liren wuchs in Wenzhou auf und wurde mit 16 Jahren chinesischer Landesmeister. 2017 und 2018 blieb er in 100 klassischen Partien in Folge ungeschlagen. In der <a href="https://en.chessbase.com/newsroom/post/fide-candidates-2022-r14?page=0" target="_blank" rel="noopener noreferrer">letzten Runde des Kandidatenturniers 2022</a> besiegte er Hikaru Nakamura und wurde Zweiter hinter Nepomnjaschtschi. Nach Carlsens Verzicht spielten genau diese beiden um den Titel.</p>
        <p>Dreimal geriet Ding in Astana 2023 in Rückstand, dreimal glich er aus. Nach 14 Partien stand es 7 zu 7. Die ersten drei Schnellpartien endeten ebenfalls remis. In der vierten hätte Ding mit Schwarz durch einen Königszug eine Zugwiederholung zulassen können. Er zog stattdessen <strong>46…Tg6!</strong>. Der Turm stellte sich zwischen die weiße Dame und den eigenen König. Er war gefesselt, aber die Folge der Schachgebote war unterbrochen.</p>
        <p>Ein Spieler mit einer der längsten Serien ohne Niederlage ging im entscheidenden Augenblick ein Risiko ein. Ding gewann die Partie und wurde als <a href="https://www.fide.com/ding-liren-makes-history-becoming-world-champion/" target="_blank" rel="noopener noreferrer">erster Chinese Weltmeister der offenen Klasse</a>. Im nächsten WM-Kampf war es erneut ein Turmzug, der über den Titel entschied.</p>`
    },
    {
      number: 18,
      photo: {src:"./Schachlegenden/portraets/gukesh.jpg", width:960, height:860, year:"2023", credit:"Stefan64",
        file:"DGukesh23c.jpg", license:"3.0"},
      name: "Dommaraju Gukesh",
      years: "2024–2026",
      source: "https://museum.fide.com/champions/gukesh-dommaraju",
      diagram: {"position":"B7/8/4b3/4kp2/6p1/6P1/1r3R2/6K1","mark":"f2","game":"Singapur 2024 · Ding – Gukesh","note":"Nach 55.Tf2. Der weiße Läufer auf a8 hat nach dem Turmtausch nur eine Diagonale. Der schwarze Läufer kann ihm auf d5 den Weg abschneiden."},
      text: `<p>Dommaraju Gukesh stammt wie Anand aus Chennai. Mit sieben Jahren lernte er Schach, mit zwölf war er Großmeister. 2024 gewann er das Kandidatenturnier in Toronto. Bei der Schacholympiade in Budapest folgten Gold mit Indien und eine individuelle Goldmedaille. Im Dezember spielte er in Singapur gegen Ding.</p>
        <p>Beim Stand von 6½ zu 6½ hatte Gukesh in der letzten Partie mit Schwarz einen Bauern mehr. Auf dem Brett waren noch je ein Turm und ein Läufer. Dings <strong>55.Tf2?</strong> bot den Turmtausch an. Gukesh erkannte, dass danach auch die Läufer verschwinden konnten. Nach <strong>55…Txf2 56.Kxf2 Ld5! 57.Lxd5 Kxd5</strong> war das Bauernendspiel für Schwarz gewonnen. Weiß gab nach dem 58. Zug auf.</p>
        <p>Das <a href="https://www.fide.com/fide-world-championship-game-14-gukesh-d-claims-title/" target="_blank" rel="noopener noreferrer">7½ zu 6½</a> machte Gukesh mit 18 Jahren zum jüngsten Weltmeister der klassischen Linie. Die Partie ist eine gute Warnung für das eigene Spiel. Wer sich durch Abtausch entlasten möchte, muss bis zum letzten möglichen Tausch rechnen. Das Endspiel mit Türmen bot Ding noch Rettungschancen, das reine Bauernendspiel keine mehr.</p>`
    },
    {
      number: 19,
      photo: {src:"./Schachlegenden/portraets/sindarov.jpg", width:960, height:639, year:"2023", credit:"Husniddin Ato",
        file:"Javokhir_Sindarov_chess_player.jpg", license:"4.0"},
      name: "Javokhir Sindarov",
      years: "seit 2026",
      source: "https://worldchampionship.fide.com/javokhir-sindarov",
      text: `<p>Javokhir Sindarov wurde am 8. Dezember 2005 in Taschkent geboren. Mit zwölf Jahren war er Großmeister. 2022 gewann er in Chennai mit Usbekistan die Schacholympiade. Im <a href="https://worldchampionship.fide.com/javokhir-sindarov" target="_blank" rel="noopener noreferrer">Weltcup 2025 in Goa</a> setzte er sich im Finale gegen Wei Yi im Schnellschach durch. Beim Kandidatenturnier 2026 auf Zypern blieb er ungeschlagen und stand schon eine Runde vor Schluss als Sieger fest. Seine Ausbeute betrug zehn Punkte aus 14 Partien.</p>
        <p>In Cologny bei Genf gewann Sindarov die fünfte und sechste Partie. Gukesh verkürzte in der elften mit Schwarz. Gleich in der nächsten musste Sindarov selbst die schwarzen Steine führen. Der weiße König war ins Zentrum gewandert, obwohl beide Damen noch auf dem Brett standen. Mit <strong>26…Le5</strong> verstärkte Sindarov den Druck. Später verdrängte er den weißen Läufer von d4 und entschied die Partie mit einem <a href="https://worldchampionship.fide.com/news/game-12-sindarov-scores-crucial-birthday-victory-MCLF3XK7YTGRDVJPFBZDOAHSPR6M" target="_blank" rel="noopener noreferrer">Damenopfer auf e2</a>. Es war sein 21. Geburtstag.</p>
        <p>Am 10. Dezember wählte er mit Weiß gegen die Sizilianische Verteidigung die Alapin-Variante. Für den Titel brauchte er noch einen halben Punkt. Den holte er nach <a href="https://worldchampionship.fide.com/news/javokhir-sindarov-is-the-new-world-champion-MCKH4C442N2JEGLJR22GGK6R3IJQ" target="_blank" rel="noopener noreferrer">68 Zügen in Partie 13</a>. Endstand <strong>7½ zu 5½</strong>. Usbekistan hatte mit Rustam Kasimjanov schon 2004 einen FIDE-Weltmeister gestellt. Sindarov ist der erste Spieler des Landes, der den wiedervereinigten Titel gewann.</p>`
    },
    {
      id: "modus",
      title: "Wie der Weg zur WM heute aussieht",
      text: `<p>Im <a href="https://www.fide.com/fide-world-championship-cycle-2025-2026/" target="_blank" rel="noopener noreferrer">Zyklus 2025/26</a> führten drei Plätze über den Weltcup, zwei über das Grand Swiss, je einer über den FIDE Circuit 2024 und 2025 und einer über die Wertungszahl ins Kandidatenturnier. Dort spielt jeder der acht Teilnehmer gegen jeden anderen einmal mit Weiß und einmal mit Schwarz. Wer nach 14 Runden vorne liegt, fordert den Weltmeister heraus. Bei Gleichstand an der Spitze entscheidet ein Stichkampf.</p>
        <p>Für das <a href="https://www.fide.com/salesforce-fide-world-championship-match-2026-schedule-format-and-prize-fund-confirmed/" target="_blank" rel="noopener noreferrer">WM-Match 2026</a> waren höchstens 14 klassische Partien vorgesehen. Jeder Spieler hatte 120 Minuten für die ersten 40 Züge, danach weitere 30 Minuten und ab Zug 41 einen Zuschlag von 30 Sekunden pro Zug. Ein Sieg brachte einen Punkt, ein Remis einen halben. Wer 7½ Punkte erreichte, war Weltmeister.</p>
        <p>Bei 7 zu 7 wären zunächst vier Schnellpartien mit 15 Minuten und zehn Sekunden Zuschlag pro Zug gefolgt. Danach waren bei Bedarf zwei Partien mit 10+5 und zwei Blitzpartien mit 3+2 vorgesehen. Bei weiterem Gleichstand hätten einzelne Blitzpartien mit wechselnden Farben bis zum ersten Sieg entschieden.</p>
        <p>Zurück zur Frage vom Anfang. Ein halber Punkt ist in der Tabelle immer gleich viel wert. In Berlin 1910 und in Brissago 2004 musste der Weltmeister die letzte Partie gewinnen, um den Gleichstand im Match zu erreichen. In Astana 2023 lehnte Ding die Gelegenheit zur Zugwiederholung ab. In Genf 2026 genügte Sindarov das Remis. Wer eine WM-Partie nachspielt, sollte deshalb neben der Stellung auch den Zwischenstand kennen.</p>`
    }
  ];
  const intro = `<p>Nach fünf Partien stand es 4 zu 1 für Johannes Zukertort. Wer in New York zugesehen hatte, konnte 1886 mit gutem Grund glauben, gerade den künftigen Weltmeister erlebt zu haben. Fünfzehn Partien später war Wilhelm Steinitz der erste Schachweltmeister. Zukertort hatte auf der Reise über St. Louis nach New Orleans nur noch eine einzige Partie gewonnen.</p>
<p>140 Jahre später saß in der Nähe von Genf ein Herausforderer mit zwei Punkten Vorsprung am Brett. Diesmal genügte ihm ein Remis. Javokhir Sindarov brauchte dafür 68 Züge. Am 10. Dezember 2026 stand fest, dass der Weltmeistertitel von Indien nach Usbekistan wechseln würde.</p>
<p>Die Geschichte dieser 19 Weltmeister führt von privat ausgehandelten Wettkämpfen über einen geteilten Titel bis zum heutigen Kandidatenturnier. Dabei begegnet uns eine Frage, die jeder kennt, der am letzten Spieltag einen halben Punkt für seine Mannschaft holen musste. <strong>Wie spielt man auf Remis, wenn der Gegner unbedingt gewinnen muss?</strong> Manchmal lohnt es sich, die Partie aus der Sicht desjenigen nachzuspielen, dem der halbe Punkt genügt.</p>`;

  const jump = (id, label) => `<a href="#wm-${id}" data-wm-jump>${label}</a>`;
  const timeline = chapters.filter(c => c.number).map(c =>
    `<li>${jump(c.number, `<span>${c.number}</span><b>${c.name}</b><small>${c.years}</small>` )}</li>`
  ).join('');
  const back = `<div class="wm-back">${jump('zeit', '↑ Zur Zeitleiste')}</div>`;

  function diagram({position, mark, game, note}){
    const squares = position.replaceAll('/', '').replace(/[1-8]/g, count => '.'.repeat(Number(count)));
    const board = [...squares].map((p, index) => {
      const file = 'abcdefgh'[index % 8], rank = 8 - Math.floor(index / 8);
      const piece = (p === p.toUpperCase() ? 'w' : 'b') + p.toUpperCase();
      const img = p === '.' ? '' : `<img alt="" loading="lazy" src="./assets/pieces/merida/${piece}.svg">`;
      return `<span class="${(index + rank) % 2 ? 'wm-dark' : ''} ${file + rank === mark ? 'wm-mark' : ''}">${img}${file === 'a' ? '<i>'+rank+'</i>' : ''}${rank === 1 ? '<b>'+file+'</b>' : ''}</span>`;
    }).join('');
    return `<figure class="wm-diagram">
      <div class="wm-board" aria-hidden="true">${board}</div>
      <figcaption><strong>${game}</strong>${note}</figcaption>
    </figure>`;
  }

  function portrait({name, photo}){
    const source = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(photo.file);
    const cc0 = photo.license === 'cc0';
    const url = cc0 ? 'https://creativecommons.org/publicdomain/zero/1.0/'
      : `https://creativecommons.org/licenses/by-sa/${photo.license}/`;
    const label = cc0 ? 'CC0 1.0' : 'CC BY-SA ' + photo.license.replace('/nl', ' NL');
    const license = photo.license === 'pd' ? 'Gemeinfrei'
      : `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    return `<figure class="wm-portrait">
      <img src="${photo.src}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async" alt="${name}, ${photo.year}">
      <figcaption>${photo.year} · ${photo.credit}<br>
        <a href="${source}" target="_blank" rel="noopener noreferrer" aria-label="Bildquelle für ${name} bei Wikimedia Commons">Commons</a> · ${license}
      </figcaption>
    </figure>`;
  }

  function section(c){
    if(!c.number) return `<section class="wm-era">
      <h2 tabindex="-1" id="wm-${c.id}">${c.title}</h2>${c.text}
      ${c.text ? back : ''}
    </section>`;
    return `<section class="wm-player">
      <h3 id="wm-${c.number}" tabindex="-1"><span>${c.number}</span>${c.name}</h3>
      <div class="wm-years">${c.years}</div>
      ${portrait(c)}
      ${c.text}
      ${c.diagram ? diagram(c.diagram) : ''}
      <div class="wm-foot">
        <a href="${c.source}" target="_blank" rel="noopener noreferrer">Quelle · FIDE-Porträt</a>
        ${jump('zeit', '↑ Zur Zeitleiste')}
      </div>
    </section>`;
  }

  return `<article class="knowledge-article wm-story">
    <header class="knowledge-hero">
      <div>
        <p class="knowledge-category">Schachwelt · Schachlegenden</p>
        <h1 id="worldChampionsTitle" tabindex="-1">Die Schachweltmeister</h1>
        <p class="knowledge-lead">Von Wilhelm Steinitz bis Javokhir Sindarov. 140 Jahre Schachgeschichte in 19 Porträts.</p>
        <p class="wm-date">Stand 13. Dezember 2026</p>
        ${jump('zeit','Weltmeister auswählen ↓')}
      </div>
      <figure>
        <div class="wm-photos">
          <img src="./Allgemeines/spasski-1978.jpg" width="490" height="740" alt="Boris Spasski am Turnierbrett 1978">
          <img src="./Allgemeines/fischer-1972.jpg" width="543" height="740" alt="Bobby Fischer im Januar 1972">
        </div>
        <figcaption>Die Gegner von Reykjavík 1972. Boris Spasski (links, 1978) und Bobby Fischer (1972) · ${jump('quellen','Bildnachweise')}</figcaption>
      </figure>
    </header>
    <div class="knowledge-story">
      ${intro}
      <nav class="wm-timeline" aria-label="Weltmeister und Kapitel">
        <h2 id="wm-zeit" tabindex="-1">Zeitleiste der Weltmeister</h2>
        <p>Wähle ein Porträt oder lies der Reihe nach. Wer den Titel zurückgewann, behält seine Nummer. Von 1946 bis 1948 war der Titel vakant.</p>
        <ol>${timeline}</ol>
        <div class="wm-links">${jump('anfang','Vor 1886')} ${jump('fide','Neubeginn 1948')} ${jump('teilung','Geteilter Titel 1993–2006')} ${jump('modus','WM-Modus')} ${jump('quellen','Quellen')}</div>
      </nav>
      ${chapters.map(section).join('')}
      <section class="knowledge-sources">
        <h2 id="wm-quellen" tabindex="-1">Quellen und Bildnachweise</h2>
        <p>Die Zeitleiste folgt der klassischen Linie. Die sechs Titelträger des parallelen FIDE-Zweigs stehen im Kapitel ${jump('teilung','Zwei Weltmeister zur selben Zeit')}. Die Links bei den Porträts führen zu Biografien, Wettkampfberichten und Partieanalysen.</p>
        <ul>
          <li><a href="https://worldchesschampionship2023.fide.com/chess-champions" target="_blank" rel="noopener noreferrer">FIDE · World Champions Timeline</a> und <a href="https://www.chess.com/article/view/world-chess-champions" target="_blank" rel="noopener noreferrer">Chess.com · Titelkämpfe und Ergebnisse</a></li>
          <li><a href="https://de.chessbase.com/newsroom/post/beruehmte-wm-partien" target="_blank" rel="noopener noreferrer">ChessBase · Bemerkenswerte Momente aus 140 Jahren</a></li>
          <li><a href="https://www.fide.com/fide-world-championship-cycle-2025-2026/" target="_blank" rel="noopener noreferrer">FIDE · Qualifikation und Endstand 2026</a></li>
          <li>Fotos aus dem Nationaal Archief über Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:Interpolis_schaaktoernooi_1e_ronde_Spasski_tijdens_zijn_partij_tegen_Miles,_Bestanddeelnr_929-8809.jpg" target="_blank" rel="noopener noreferrer">Spasski 1978</a> von Koen Suyk und <a href="https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972.jpg" target="_blank" rel="noopener noreferrer">Fischer 1972</a> von Bert Verhoeff, beide Anefo · <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.de" target="_blank" rel="noopener noreferrer">CC0 1.0</a></li>
          <li>Eigene Stellungsdiagramme mit dem Figurensatz Merida von Armando Hernandez Marroquin · <a href="./assets/pieces/merida/MERIDA-LIZENZ.txt" target="_blank" rel="noopener">GPL 2.0 oder neuer</a></li>
        </ul>
        ${back}
      </section>
    </div>
  </article>`;
}

// Innerhalb des Beitrags navigieren, ohne die URL der Lobby zu verändern.
function bindChampionNavigation(article){
  article.addEventListener('click', event => {
    const link = event.target.closest('a[data-wm-jump]');
    if(!link) return;
    const target = article.querySelector(link.hash);
    if(!target) return;
    event.preventDefault();
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  });
}

