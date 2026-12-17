'use strict';

function legendGamesArticle(){
  const photos = {
  topalov: {"src": "./Schachlegenden/portraets/topalov.jpg", "width": 500, "height": 701, "year": "2012", "credit": "Stefan64", "file": "VeselinTopalov12a.jpg", "license": "3.0"},
  anderssen: {"src": "./Schachlegenden/portraets/anderssen.jpg", "width": 859, "height": 1167, "year": "um 1860", "credit": "Fotograf unbekannt", "file": "Anderssen_Adolf.jpg", "license": "pd"},
  kieseritzky: {"src": "./Schachlegenden/portraets/kieseritzky.jpg", "width": 400, "height": 656, "year": "historische Zeichnung", "credit": "Urheber unbekannt", "file": "Kieseritzky.jpg", "license": "pd"},
  karjakin: {"src": "./Schachlegenden/portraets/karjakin.jpg", "width": 500, "height": 560, "year": "2010", "credit": "Stefan64", "file": "SergeyKarjakin10.jpg", "license": "3.0"},
  short: {"src": "./Schachlegenden/portraets/short.jpg", "width": 1024, "height": 768, "year": "2005", "credit": "steenslag", "file": "Nigel_Short_(2005).jpg", "license": "2.0"},
  timman: {"src": "./Schachlegenden/portraets/timman.jpg", "width": 500, "height": 322, "year": "Luzern 1982", "credit": "Krtschil", "file": "Jan_Timman,_Chess_Olympiad_Luzern,_Switzerland,_1982.jpg", "license": "4.0"},
  aronian: {"src": "./Schachlegenden/portraets/aronian.jpg", "width": 500, "height": 536, "year": "2010", "credit": "Stefan64", "file": "LevonAronian10.jpg", "license": "3.0"},
  wei: {"src": "./Schachlegenden/portraets/wei.jpg", "width": 500, "height": 750, "year": "2024", "credit": "Frans Peeters", "file": "Wei_Yi_in_2024.jpg", "license": "2.0"},
  bruzon: {"src": "./Schachlegenden/portraets/bruzon.jpg", "width": 500, "height": 679, "year": "2012", "credit": "Stefan64", "file": "LazaroBruzon12.jpg", "license": "3.0"},
  unzicker: {"src": "./Schachlegenden/portraets/unzicker.jpg", "width": 800, "height": 1000, "year": "Bad Liebenzell 1995", "credit": "Gerhard Hund (GFHund)", "file": "Unzicker_1995_Bad_Liebenzell.jpg", "license": "by"},
  tartakower: {"src": "./Schachlegenden/portraets/tartakower.jpg", "width": 836, "height": 569, "year": "mit Edward Lasker · New York 1924", "credit": "Bain News Service / Library of Congress · Fotograf unbekannt", "file": "Savielly_Tartakower_and_Edward_Lasker.jpg", "license": "pd"},
  rotlewi: {"src": "./Schachlegenden/portraets/rotlewi.jpg", "width": 223, "height": 297, "year": "vor 1910", "credit": "Fotograf unbekannt", "file": "Gersz_Rotlewi_(cropped).jpg", "license": "pd"},
  rubinstein: {"src": "./Schachlegenden/portraets/rubinstein.jpg", "width": 725, "height": 511, "year": "vor 1923", "credit": "Wilhelm Willinger / ÖNB", "file": "Akiba_Rubinstein_(1880–1961)_©_Wilhelm_Willinger_(1879–1943)_OeNB_14648920.jpg", "license": "pd"},
  dubov: {"src": "./Schachlegenden/portraets/dubov.jpg", "width": 500, "height": 674, "year": "", "credit": "Stefan64", "file": "DaniilDubov13.jpg", "license": "3.0"},
  fischer: {src:"./Allgemeines/fischer-1972.jpg", width:543, height:740, year:"1972", credit:"Bert Verhoeff / Anefo", file:"Bobby_Fischer_1972.jpg", license:"cc0"},
  kasparow: {src:"./Schachlegenden/portraets/kasparow.jpg", width:500, height:754, year:"1988", credit:"Rob Croes / Anefo", file:"Optiebeurs_schaakvierkamp_Garri_Kasparov,_Bestanddeelnr_934-2506_(cropped).jpg", license:"cc0"},
  carlsen: {src:"./Schachlegenden/portraets/carlsen.jpg", width:500, height:648, year:"2016", credit:"Andreas Kontokanis", file:"Magnus_Carlsen_2016_(cropped).jpg", license:"2.0"},
  polgar: {src:"./Schachlegenden/portraets/polgar-am-brett.jpg", width:1098, height:1268, year:"2008", credit:"Stefan64", file:"Judit_The_Look_Polgar.jpg", license:"3.0"},
  morphy: {src:"./Schachlegenden/portraets/morphy.jpg", width:482, height:600, year:"vermutlich 1859", credit:"Cleveland Public Library · Fotograf unbekannt", file:"Paul_Morphy_1859_photo_portrait.jpg", license:"pd"},
  capablanca: {src:"./Schachlegenden/portraets/capablanca.jpg", width:500, height:687, year:"1920", credit:"Fotograf unbekannt", file:"José_Raúl_Capablanca_1920.jpg", license:"pd"},
  botwinnik: {src:"./Schachlegenden/portraets/botwinnik.jpg", width:500, height:620, year:"1962", credit:"Harry Pot / Anefo", file:"Mikhail_Botvinnik_1962.jpg", license:"3.0/nl"},
  karpow: {src:"./Schachlegenden/portraets/karpow.jpg", width:500, height:757, year:"1979", credit:"Rob Croes / Anefo", file:"Anatoly_Karpov_1979.jpg", license:"cc0"},
  anand: {src:"./Schachlegenden/portraets/anand.jpg", width:500, height:592, year:"2013", credit:"Stefan64", file:"ViswanathanAnand13.jpg", license:"3.0"},
  tal: {src:"./Schachlegenden/portraets/tal.jpg", width:500, height:641, year:"1962", credit:"Harry Pot / Anefo",
        file:"Mikhail_Tal_1962.jpg", license:"3.0/nl"},
  spasski: {src:"./Allgemeines/spasski-am-brett.jpg", width:561, height:850, year:"1973", credit:"Rob Croes / Anefo",
        file:"Eerste_ronde_IBM-schaaktoernooi,_Boris_Spasski,_Bestanddeelnr_926-5521.jpg", license:"cc0"}
  };
  const games = [
  { title: "Kasparovs Unsterbliche", white: "Garry Kasparov", black: "Veselin Topalov", short: "Kasparov – Topalov", year: 1999,
    event: "Wijk aan Zee · Hoogovens · Runde 4", opening: "Pirc-Verteidigung", result: "1-0",
    portraits: ["kasparow", "topalov"], sources: ["https://chessmotion.com/explore/famous-chess-games/kasparov-immortal", "https://en.chessbase.com/newsroom/post/throwback-thursday-kasparov-wijjk-1999?page=0"],
    paragraphs: [
      "Ein Weltmeister, der seinen Gegner über das halbe Brett jagt, und ein künftiger Weltmeister, der unterwegs noch Figuren einsammelt. In der vierten Runde des niederländischen Winterturniers brauchte Garry Kasparov beides für seine wohl berühmteste Kombination. Veselin Topalov nahm die Herausforderung an und stellte ihm bis tief in die Partie hinein neue Aufgaben.",
      "Nach der Pirc-Verteidigung deutet alles auf einen weißen Angriff am Königsflügel hin. Kasparov tauscht den Läufer auf h6, rochiert lang und hat die Dame schon beim gegnerischen Turm. Dann rochiert auch Topalov lang. Nun muss Weiß die Richtung wechseln. Sein Springer wandert von e2 über c1 und b3 nach a5. Der schwarze Läufer weicht bis a8 zurück. Auf den ersten Blick steht der Springer am Rand. Bald wird entscheidend sein, dass er dort überhaupt geschlagen werden kann.",
      "Topalov gewinnt mit …d5 und …d4 Raum. Nach 23…Dd6 trennt der Bauer c5 die weiße Dame von der Diagonale zum König auf a7. Jetzt kommt 24. Txd4!! Wenn Schwarz mit dem c-Bauern zurücknimmt, kann die Dame später genau diesen Bauern mit Schach schlagen. Das erklärt den ersten Turm. Warum kommt nach 24…cxd4 nicht sofort das Damenschach?",
      "Mit 25. Te7+!! stellt Kasparov auch den zweiten Turm ein. Die Dame f4 zielt über e5 auf d6. Der Turm kann auf der siebten Reihe bis a7 gelangen. Auf 25…Dxe7 folgt 26. Dxd4+ mit Mattangriff. Zum Beispiel endet 26…Kb8 27. Db6+ Lb7 28. Sc6+ Ka8 mit 29. Da7 matt. Topalov wählt 25…Kb6. Erst jetzt folgt 26. Dxd4+ Kxa5. Der König schlägt den Springer und betritt dabei den Abschnitt des Brettes, auf dem ihm die eigenen Figuren am wenigsten helfen können.",
      "27. b4+ Ka4. Wer hier nur Schachs berechnet, verpasst 28. Dc3! Weiß droht Db3 matt. Der unscheinbare Bauer c2 schützt die Dame auf diesem Feld. Mit …Dxd5 deckt Topalov b3 über c4. Jetzt greift der Turm auf a7 ein, der Läufer muss auf b7 dazwischengehen. Mit 30. Txb7 verschwindet er. Und nun findet Topalov …Dc4! Die Dame bietet den Tausch an. Kasparov lässt sie stehen und nimmt den Springer f6. Von dort aus erreicht seine Dame a6 und kann den König weiter vor sich hertreiben.",
      "Über a3, b4, c3 und d2 läuft der schwarze König bis d1. Die Könige stehen jetzt auf derselben Grundreihe. 36. Lf1! greift die Dame auf c4 an. Nach …Td2 37. Td7! Txd7 38. Lxc4 bxc4 hat der letzte weiße Turm seine Arbeit erledigt. Erinnerst du dich an den Turm, den Kasparovs Dame in der Eröffnung von h6 aus betrachtete? Im 39. Zug holt sie ihn von b2 aus ab. Nach 44. Da7 gab Topalov auf.",
      "Für den ersten Platz gibt die Vielfalt der Entscheidungen den Ausschlag. Ein lokaler Gegencheck mit Stockfish bevorzugt bei begrenzter Suchtiefe 24…Kb6 gegenüber der Annahme. Der ganze Marsch war also keineswegs von Anfang an erzwungen. Spiele beide Antworten nach und achte darauf, wie lange der weiße Turm auf e7 in der Hauptpartie scheinbar untätig bleibt."
    ]
  },
  { title: "Die Partie des Jahrhunderts", white: "Donald Byrne", black: "Bobby Fischer", short: "Byrne – Fischer", year: 1956,
    event: "New York · Rosenwald-Turnier · Runde 8", opening: "Grünfeld-Indisch", result: "0-1",
    portraits: ["fischer"], sources: ["https://www.chessage.com/famous-games/game-of-the-century", "https://www.chessbase.in/news/bobby-fischer-part-i"],
    paragraphs: [
      "Donald Byrne war ein erfahrener amerikanischer Meister und hatte schon die US Open gewonnen. Sein Gegner im Rosenwald-Turnier war dreizehn. Wer die Partie mit dem Wissen um Fischers späteren WM-Titel betrachtet, übersieht leicht, wie verwegen der Auftritt eines Jungen gegen diesen Gegner im Herbst 1956 wirkte. Hans Kmoch gab der Begegnung den Namen, unter dem sie berühmt wurde.",
      "Byrne baut sich mit c4, d4 und e4 ein eindrucksvolles Zentrum auf. In der Grünfeld-Verteidigung ist genau dieses Zentrum das Angriffsziel. Die weiße Dame hat sich auf c5 weit hinausgewagt. Mit 11…Sa4! gewinnt Fischer Zeit gegen sie. Nach 12. Da3 Sxc3 13. bxc3 Sxe4 sind aus der geschlossenen Bauernfront einzelne Ziele geworden. Während Byrne auf e7 zugreift, steht sein König noch in der Mitte.",
      "16…Tfe8+ 17. Kf1. Der Läufer c5 greift die schwarze Dame an. Fischer antwortet mit 17…Le6!! und lässt die Dame stehen. Auf 18. Lxb6 folgt …Lxc4+. Jetzt ist es wichtig, den Läufer auf c4 im Auge zu behalten. Sobald der Springer von e2 wieder abzieht, öffnet er die Diagonale zum König auf f1. Fischer kann mit Schach den Bauern d4 abräumen und den Springer wieder nach c3 führen.",
      "Im 23. Zug holt der a-Bauer den Läufer auf b6 ab. Die geöffnete a-Linie wird zur Einfahrt für den Turm. Nach 25…Sxd1 hat sich die Abrechnung grundlegend verändert. Byrne besitzt noch seine Dame, doch jede schwarze Leichtfigur findet ein Ziel. Zum Schluss treiben Läufer und Springer den König von g1 bis c1. Der Turm setzt auf c2 matt.",
      "Decke beim Nachspielen ab dem Damenopfer die Zugliste ab. Markiere gedanklich nach jedem Schach, welche Figur beim nächsten Zug eine Linie freigibt. Wer diese Abzüge erkennt, muss viel weniger Einzelzüge auswendig wissen."
    ]
  },
  { title: "Als selbst der Gegner applaudierte", white: "Bobby Fischer", black: "Boris Spasski", short: "Fischer – Spasski", year: 1972,
    event: "Reykjavík · Weltmeisterschaft · Runde 6", opening: "Abgelehntes Damengambit · Tartakower-System", result: "1-0",
    portraits: ["fischer", "spasski"], sources: ["https://getchess.com/games/fischer-spassky-1972-g6/", "https://www.chess.com/article/view/fischer-spassky-iceland-1972"],
    paragraphs: [
      "Vor der sechsten Partie stand es 2½ zu 2½. Fischer hatte die erste verloren, war zur zweiten nicht angetreten und hatte den Rückstand wieder aufgeholt. Im Kalten Krieg wurde aus dem Zweikampf des Amerikaners mit dem sowjetischen Titelverteidiger ein öffentliches Kräftemessen zweier Systeme. Am 23. Juli genügten Fischer zunächst zwei Felder auf der c-Linie, um die Aufmerksamkeit wieder ganz aufs Brett zu lenken.",
      "1. c4. Ausgerechnet Fischer, dessen Name so eng mit 1. e4 verbunden war, steuert über die Englische Eröffnung ins abgelehnte Damengambit. Spasski kennt den Aufbau mit …b6 genau. Nach dem Abtausch auf c5 besitzt er zwei bewegliche Bauern auf c5 und d5. Solange sie zusammen vorrücken können, sind sie gefährlich. Fischer zwingt seinen Gegner, über andere Dinge nachzudenken. 18. Sd4 und 19. Sxe6 verändern die Bauernstruktur.",
      "Auf 20. e4 schiebt Spasski den d-Bauern bis d4. Das sieht bedrohlich aus. Doch hinter ihm geht die Tür zu. Mit f4 und e5 verschafft sich Weiß Raum am anderen Flügel. Von c4 aus stützt der Läufer den späteren Vormarsch nach e6. Nach 26. f5 exf5 27. Txf5 verdoppelt Fischer die Türme auf der f-Linie. Der Freibauer d4 steht immer noch auf seinem Feld.",
      "Selbst als alle auf den Durchbruch warten, spielt Fischer noch a4 und führt einen Turm über f2 nach f3. Erst nach 37…Sf6 gibt er auf f6 die Qualität. Der zweite Turm gelangt mit Schach auf dasselbe Feld. Nach 41. Df4 gab Spasski auf. Die Partie ist eine Einladung, im eigenen Spiel vor einem Opfer erst die am schlechtesten platzierte Figur zu verbessern.",
      "Berichten zufolge erhob sich Spasski und applaudierte zusammen mit dem Publikum seinem Gegner. Fischer hatte erstmals in diesem Match die Führung übernommen. Gerade in diesem Moment würdigte der Titelverteidiger die Leistung des Mannes, an den er wenige Wochen später seine Krone verlieren sollte."
    ]
  },
  { title: "Die unsterbliche Partie", white: "Adolf Anderssen", black: "Lionel Kieseritzky", short: "Anderssen – Kieseritzky", year: 1851,
    event: "London · Freie Partie", opening: "Königsgambit · Läufergambit", result: "1-0",
    portraits: ["anderssen", "kieseritzky"], sources: ["https://chessmotion.com/explore/famous-chess-games/immortal-game", "https://www.chesshistory.com/winter/extra/immortal.html"],
    paragraphs: [
      "London war 1851 Schauplatz der ersten Weltausstellung und eines internationalen Schachturniers, das der Breslauer Adolf Anderssen gewann. Seine berühmteste Begegnung mit dem in Paris lebenden Lionel Kieseritzky entstand bei einer freien Partie. Die Überlieferung ist weniger eindeutig, als es der Beiname vermuten lässt. Wir zeigen die verbreitete Fassung bis zum Matt. Beim genauen Spieltag und der Frage, wie viel vom Schluss am Brett ausgeführt wurde, ist Vorsicht geboten.",
      "Das Königsgambit kostet Weiß sofort den f-Bauern. Auf …Dh4+ muss der König nach f1, und bald geht auch der Läufer auf b5 verloren. Anderssen jagt unterdessen die Dame mit Bauern und Springern. Im 14. Zug steht der schwarze Königsspringer wieder auf g8. Vergleiche die weißen Springer nach 17. Sd5 mit den beiden schwarzen auf ihren Ausgangsfeldern. Hier liegt das Kapital für die kommenden Opfer.",
      "Kieseritzkys Dame hat auf b2 einen Bauern erbeutet. Mit 18. Ld6! lässt Anderssen beide Türme im Stich. Die Reihenfolge ist heikel. Die direkte Annahme mit 18…Lxg1 gibt Weiß Zeit für 19. e5! Dieser Bauer versperrt der Dame b2 den Rückweg über die lange Diagonale nach g7. Ein sofortiges …Dxa1+ hätte Weiß vor eine andere Aufgabe gestellt. Auch Stockfish zieht in unserer Stichprobe dieses Schach vor.",
      "Nach 19…Dxa1+ 20. Ke2 Sa6 21. Sxg7+ Kd8 folgt 22. Df6+! Sxf6 23. Le7 matt. Nur drei weiße Leichtfiguren vollenden das Bild. Der Springer d5 bewacht c7 und e7, sein Kollege g7 kontrolliert e8. Versuche einmal, den Bauern e5 vom Brett wegzudenken. Auf einmal könnte die vermeintlich abseits stehende schwarze Dame in den Kampf eingreifen. So viel stille Vorbereitung steckt in dieser romantischen Partie."
    ]
  },
  { title: "Das königliche Damenopfer", white: "Magnus Carlsen", black: "Sergej Karjakin", short: "Carlsen – Karjakin", year: 2016,
    event: "New York · WM-Stichkampf · Schnellschach · Runde 4", opening: "Sizilianische Verteidigung", result: "1-0",
    portraits: ["carlsen", "karjakin"], sources: ["https://chessmotion.com/explore/famous-chess-games/carlsen-karjakin-2016-tiebreak", "https://en.chessbase.com/post/newsblog-wcc-carlsen-karjakin-2016-11-30-en"],
    paragraphs: [
      "Am 30. November, seinem 26. Geburtstag, reichte Magnus Carlsen ein Remis zur Titelverteidigung. Nach zwölf klassischen Partien hatte es 6 zu 6 gestanden. Zwei Remis und ein Sieg des Norwegers im Schnellschach ließen Sergej Karjakin vor der vierten Partie nur einen Weg. Er musste mit Schwarz gewinnen. Das erklärt manches Risiko auf dem Weg zum spektakulären Finale.",
      "Im Sizilianer befestigt Carlsen e4 mit f3 und nimmt mit c4 das Feld d5 unter Kontrolle. Karjakin treibt den a-Bauern bis a4. Der weiße Springer muss nach c1 zurück. Als die a-Linie aufgeht, dringt ein schwarzer Turm bis a3 vor. Doch der vertriebene Springer kehrt über d3 zurück. Mehrfach zwingt er den Turm, sich mit ihm zu beschäftigen.",
      "Mit 35. Sd4 gewinnt Carlsen dank einer Gabel die Qualität. Schwarz bekommt Bauern und gefährliches Gegenspiel. Ab dem 45. Zug wechseln die weißen Türme ihre Aufgaben. Einer zieht über d5 nach f5, der andere geht nach c1. Auf 48…Df2 stehen schwarze Dame und Turm auf der zweiten Reihe. Wer jetzt nur nach einer Deckung für h2 sucht, übersieht die Stärke der eigenen Türme.",
      "49. Tc8+ Kh7. Halte hier an. Ein Turm beherrscht die achte Reihe, der andere kann auf der f-Linie mit Schach nach oben ziehen. Welcher Zug zwingt Schwarz, sich selbst eine der beiden Verteidigungsmöglichkeiten zu nehmen?",
      "50. Dh6+!! Karjakin gab auf. Nach 50…Kxh6 steht der König selbst auf der h-Linie und 51. Th8 ist matt. Nach 50…gxh6 verschwindet der Bauer von g7 und 51. Txf7 ist matt, weil das Schach nun ungehindert über g7 bis h7 reicht. Zwei verschiedene Linien, zwei verschiedene Türme, ein einziges Feld für die Dame. Beide Abschlüsse kannst du im Reader ausprobieren."
    ]
  },
  { title: "Die legendäre Königswanderung", white: "Nigel Short", black: "Jan Timman", short: "Short – Timman", year: 1991,
    event: "Tilburg · Interpolis-Turnier · Runde 4", opening: "Aljechin-Verteidigung", result: "1-0",
    portraits: ["short", "timman"], sources: ["https://lavichess.com/famous-games/short-timman-1991", "https://historicchessgames.com/games/tilburg-1991-short-timman-14/"],
    paragraphs: [
      "Zwei Jahre bevor sie im Kandidatenfinale um das Recht spielten, Garry Kasparov herauszufordern, trafen Nigel Short und Jan Timman beim Interpolis-Turnier in den Niederlanden aufeinander. Der Engländer spielte Weiß. Ausgerechnet gegen den niederländischen Großmeister, der selbst ein großer Kenner von Endspielstudien ist, fand Short eine Idee, die wie eine komponierte Aufgabe wirkt.",
      "Die Aljechin-Verteidigung lädt Weiß ein, seine Bauern weit vorzuschieben. Timman tauscht auf e5 und erobert mit seiner Dame den Bauern d4. Doch die Dame muss anschließend immer wieder ziehen. Short besetzt mit einem Turm die offene d-Linie und bringt die Dame nach h4. Nun kommt 23. Lh6. Der schwarze Läufer weicht nach h8, der Turm fährt bis d8, sein Partner folgt auf d1.",
      "Nach dem Läufertausch auf g7 und 29. Df6+ Kg8 steckt der König fest. Für Weiß wäre es praktisch, eine weitere Figur nach h6 zu bringen, damit die Dame auf g7 mattsetzen kann. Beide Springer sind längst getauscht, ebenso beide Läufer. Timman blockiert nach 30. h4 mit …h5 auch den weißen h-Bauern. Short hat aber noch eine Figur.",
      "31. Kh2, 32. Kg3, 33. Kf4, 34. Kg5. Timman gab auf. Jetzt droht Kh6 mit anschließendem Dg7 matt. Das Erstaunliche ist die Zeit, die Short sich nehmen kann. Gehe den Weg noch einmal ab und suche jeweils ein wirksames schwarzes Schach. Die eigenen Bauern und die Bindung der schwarzen Türme machen den Spaziergang erst möglich. Darin steckt auch die Sicherheitsprüfung für die eigene Königswanderung."
    ]
  },
  { title: "Die Opernpartie", white: "Paul Morphy", black: "Herzog von Braunschweig und Graf Isouard", short: "Morphy – Braunschweig / Isouard", year: 1858,
    event: "Paris · Beratungspartie in der Oper", opening: "Philidor-Verteidigung", result: "1-0",
    portraits: ["morphy"], sources: ["https://chessmotion.com/explore/famous-chess-games/opera-game-1858", "https://en.chessbase.com/post/edward-winter-s-che-explorations-46-"],
    paragraphs: [
      "Während seiner Europareise 1858 spielte der Amerikaner Paul Morphy in Paris gegen zwei Herren, die sich über ihre Züge beraten durften. Herzog Karl von Braunschweig und Graf Isouard saßen gemeinsam auf der schwarzen Seite. Die Partie in der Oper hat viele Ausschmückungen erfahren. Welches Werk an diesem Abend auf dem Spielplan stand, lassen wir offen. Die siebzehn Züge erzählen eine erstaunlich vollständige Geschichte über Zeit.",
      "In der Philidor-Verteidigung gibt der Läufer auf f3 schon früh seinen Einfluss auf die hellen Felder auf. Die weiße Dame schlägt zurück und greift gemeinsam mit dem Läufer c4 den Punkt f7 an. Nach 7. Db3 De7 könnte Morphy auf b7 zugreifen. Er spielt 8. Sc3. Ein Ausflug der Dame würde den Schwarzen Gelegenheit geben, durch einen Damentausch Luft zu bekommen. Der Springer hingegen macht den Weg zur langen Rochade frei.",
      "Mit …b5 wollen die beiden Berater den Läufer vertreiben. 10. Sxb5! cxb5 11. Lxb5+ Sbd7 bringt stattdessen den Springer d7 in eine Fesselung. Morphy rochiert lang. In einem Zug ist sein König in Sicherheit und sein Turm vor dem wichtigsten Ziel. 13. Txd7 Txd7 14. Td1. Der zweite Turm übernimmt sofort die Aufgabe des ersten.",
      "Nach 15. Lxd7+ Sxd7 steht nur noch der Springer im Weg. 16. Db8+! Sxb8 17. Td8 matt. Der Läufer g5, seit dem neunten Zug unbewegt, deckt das entscheidende Feld d8. Zähle zum Schluss, wie viele Züge der schwarze Königsturm gemacht hat. Diese Null erklärt die Niederlage fast so gut wie das Damenopfer."
    ]
  },
  { title: "Der Triumph der Schachkönigin", white: "Judit Polgár", black: "Garry Kasparov", short: "Polgár – Kasparov", year: 2002,
    event: "Moskau · Russland gegen den Rest der Welt · Schnellschach · Runde 5", opening: "Spanische Partie · Berliner Verteidigung", result: "1-0",
    portraits: ["polgar", "kasparow"], sources: ["https://share.chessbase.com/SharedGames/frame/?p=kEM+RlpsclMfSnVF5sD1g+nuBL2jblIe5ctKP2g%2FI%2FtCRlqw6ebvAg9SAUm4CPTG", "https://en.chessbase.com/post/20-years-ago-russia-vs-the-rest-of-the-world"],
    paragraphs: [
      "Moskau, fünfte Runde des Mannschaftskampfes Russland gegen den Rest der Welt. Judit Polgár saß mit Weiß dem Weltranglistenersten gegenüber. Garry Kasparov war zu diesem Zeitpunkt bereits Exweltmeister. Polgárs erster Sieg über ihn gelang im Schnellschach. Das Format gehört zur Geschichte, ebenso die Art des Sieges. Wer von der berühmten Angriffsspielerin ein Opferfeuerwerk erwartet, erlebt eine Überraschung.",
      "Kasparov wählt die Berliner Verteidigung. In eben dieser Eröffnung hatte ihn Wladimir Kramnik beim WM-Kampf 2000 mit Schwarz vor große Probleme gestellt. Nun führt Kasparov selbst die schwarzen Steine. Nach acht Zügen sind die Damen verschwunden. Schwarz hat das Läuferpaar, Weiß einen Raumvorteil durch e5 und klare Ziele für seine Türme.",
      "Polgár spielt g4, stellt den Springer nach f5 und führt ihren König trotz der offenen h-Linie weit nach vorn. Nach 24…Lxf5 25. gxf5 fxe5 öffnet sich die e-Linie. Der Turm nutzt sie sofort. Dann legt 28. c4 die Grundlage für die nächste Verwandlung. Auf …c5 und den Tausch auf d6 bleibt dort ein schwarzer Bauer zurück, den Weiß mit beiden Türmen angreifen kann.",
      "30. Te6! und 31. Texd6+ gewinnen den Bauern. Kasparov verdoppelt seine Türme auf der h-Linie, doch der weiße König entkommt den Schachs bis e4. Polgárs Türme finden ein besseres Ziel. Sie besetzen die siebte Reihe mit Tempo gegen den schwarzen König. Die überlieferte Notation endet hier nach 42…Kc8 mit einem weißen Sieg.",
      "Polgár hatte sich über Jahre den stärksten Gegnern in offenen Wettbewerben gestellt. Dieser Sieg machte weithin sichtbar, wie weit sie dort gekommen war. Für den eigenen Vereinsspielabend lohnt eine konkrete Frage. Wenn beide Seiten ihre Türme verdoppeln, wessen König kann den Schachs ausweichen?"
    ]
  },
  { title: "Vishys taktisches Meisterwerk", white: "Levon Aronian", black: "Viswanathan Anand", short: "Aronian – Anand", year: 2013,
    event: "Wijk aan Zee · Tata Steel Masters · Runde 4", opening: "Halbslawische Verteidigung · Meraner Variante", result: "0-1",
    portraits: ["aronian", "anand"], sources: ["https://chessmotion.com/explore/famous-chess-games/anand-aronian-2013", "https://en.chessbase.com/post/tata-r04-carlsen-anand-and-caruana-score/15"],
    paragraphs: [
      "Dass der amtierende Weltmeister in der vierten Runde in nur 23 Zügen gewinnen würde, war nach der Eröffnung schwer zu ahnen. Der Armenier Levon Aronian, selbst mehrfacher Sieger in Wijk aan Zee, hatte mit Weiß bereits Dame, Läufer und Springer auf Anands Königsflügel ausgerichtet. Den ersten Bauern vor dem gegnerischen König schlägt tatsächlich Aronian.",
      "Die Meraner Variante führt zu einem Wettlauf. Schwarz hat mit …dxc4 und …b5 den weißen Läufer Zeit gekostet, dafür steht der eigene König scheinbar allein. 12. Sg5 c5 13. Sxh7. Anand zieht den Springer von f6 nach g4, mit Blick auf h2. Dort droht ein Einschlag mit Unterstützung des Läufers d6. Aronian muss mit 14. f4 die Diagonale schließen. Im Zentrum verschwindet nach …cxd4 und exd4 zugleich der weiße Bauer von e3.",
      "15…Lc5! stellt den Läufer vor den Bauern d4. Nimmt der Bauer, öffnet sich die d-Linie für die schwarze Dame. Aronian zieht seinen Läufer nach e2 und schlägt nach 16…Sde5 den Springer g4. Erst kommt …Lxd4+ und dann springt der zweite Springer nach g4. Im Vergleich zur Stellung vor dem Tausch hat Schwarz einen Läufer mit Schach auf die Diagonale zum König gebracht.",
      "Als 19. Sxf8 den Turm erbeutet, antwortet Anand gelassen mit …f5. Die Dame gelangt über f6 und g6 nach h5. Nach 23. Dd3 Le3! gab Aronian auf. Der Läufer verstellt die dritte Reihe zwischen Dame und h3, während der andere Läufer von b7 aus g2 ins Visier nimmt. Versuche die Schlussstellung aus der Sicht des Verteidigers zu lösen. Wie viele weiße Figuren können h2 überhaupt noch rechtzeitig erreichen?"
    ]
  },
  { title: "Der Magier von Riga", white: "Michail Botwinnik", black: "Michail Tal", short: "Botwinnik – Tal", year: 1960,
    event: "Moskau · Weltmeisterschaft · Runde 6", opening: "Königsindische Verteidigung · Fianchetto", result: "0-1",
    portraits: ["botwinnik", "tal"], sources: ["https://chessmotion.com/explore/famous-chess-games/tal-botvinnik-game-six", "https://en.chessbase.com/newsroom/post/wch-matches-highlights-140-years?page=0"],
    paragraphs: [
      "In der sechsten Partie der WM 1960 trafen zwei sehr unterschiedliche Vorstellungen davon aufeinander, welche Stellung man einem Gegner zumuten sollte. Titelverteidiger Michail Botwinnik war berühmt für seine systematische Vorbereitung. Der 23-jährige Herausforderer aus Riga hatte die erste Partie gewonnen. Nach vier Remis ging Michail Tal mit Schwarz erneut ein erhebliches Risiko ein.",
      "Im Königsinder steht der weiße Bauer weit vorn auf d5. Tal verdoppelt zunächst die Türme auf der c-Linie. Erst dann bricht er mit …f5 am anderen Flügel auf. Nach 21. Ta1 wäre ein Rückzug des Springers von h5 gut zu verstehen. Stattdessen kommt 21…Sf4! Der Springer bedroht die Dame. Schlägt Weiß mit dem g-Bauern, verliert der König einen Teil seines Schutzes.",
      "22. gxf4 exf4. Die Materialbilanz spricht zunächst für Botwinnik. Aber gleichzeitig hängen der Läufer e3 und der Zusammenhalt des Damenflügels in der Luft. Hier lohnt der längste Aufenthalt im Reader. In unserer begrenzten Stockfish-Analyse ist 23. a3 eine ernsthafte Ressource gegen die Dame b4. Ein erzwungener Sieg lässt sich aus dem Springeropfer allein nicht ableiten.",
      "Botwinnik wählt 23. Ld2 Dxb2 24. Tab1. Jetzt scheint die Dame gefangen. Mit …f3! greift Tal seinerseits die weiße Dame an. Nach 25. Txb2 fxe2 sind beide verschwunden, aber der schwarze Bauer steht einen Schritt vor der Umwandlung. Weiß muss seine Figuren neu ordnen, während Tals Türme zugreifen.",
      "Die Partie endet erst nach 46…Kd4. Ein ganz anderer Bauer, der inzwischen bis c3 gelangt ist, entscheidet. Tals Kunst zeigt sich auch im Übergang. Sobald der Angriff seinen Zweck erfüllt hat, führt er die Partie mit König und Freibauern zu Ende."
    ]
  },
  { title: "Die Unsterbliche des 21. Jahrhunderts", white: "Wei Yi", black: "Lázaro Bruzón", short: "Wei Yi – Bruzón", year: 2015,
    event: "Danzhou · Internationales Großmeisterturnier · Runde 2", opening: "Sizilianische Verteidigung · Taimanow-System", result: "1-0",
    portraits: ["wei", "bruzon"], sources: ["https://chessmotion.com/explore/famous-chess-games/wei-yi-bruzon-2015", "https://en.chessbase.com/post/two-chinese-brilliancies"],
    paragraphs: [
      "Im Sommer 2015 traf der frisch gekürte chinesische Landesmeister Wei Yi in der zweiten Runde auf Hainan auf den kubanischen Großmeister Lázaro Bruzón. Wei Yi war gerade sechzehn. Die Versuchung ist groß, seine Leistung an der Länge der Königsjagd zu messen. Besonders beeindruckend sind aber jene Momente, in denen der gejagte König gar nicht im Schach steht.",
      "Bruzón wählt einen flexiblen Sizilianer mit …e6 und …a6. Weiß bringt seine Dame über e1 und g3 nach h3. Nun wird die Reihenfolge wichtig. Nach 20. fxg6 hxg6 21. Sd5 Sxd5 könnte der e-Bauer sofort zurückschlagen. Wei Yi schiebt 22. Txf7! Kxf7 23. Dh7+ Ke6 dazwischen. Erst jetzt kommt exd5 mit Schach. Der König muss plötzlich mitten im Zentrum Entscheidungen treffen.",
      "24…Kxd5 25. Le4+ Kxe4. Weiß hat einen Turm und einen Läufer in den Angriff gesteckt. Nun spielt er 26. Df7! Die Dame hält unter anderem d5 unter Kontrolle. Als der Läufer e3 im nächsten Zug nach d2 geht, gibt der Turm von e1 aus Schach. Der Läufer kehrt mit Schach nach e3 zurück. Was hat sich geändert? Schwarz musste inzwischen den Läufer nach f6 stellen.",
      "29. Db3! verlegt das Geschehen an den anderen Brettrand. Nach …Kf5 30. Tf1+ Kg4 folgt mit 31. Dd3 wieder ein stiller Zug. Bruzón schafft es mit …Lxg2+ und …Da8+ sogar, den weißen König zu Schritten zu zwingen. Doch die schwarze Dame fehlt jetzt bei der Verteidigung.",
      "Nach 34. De2+ Kh4 35. Lf2+ Kh3 spielt Weiß 36. Le1! und Bruzón gibt auf. Von e1 deckt der Läufer h4 für die Dame und öffnet dem Turm die f-Linie. Suche beim Nachspielen vor jedem stillen Zug ein Fluchtfeld, das verschwinden muss. So wird die lange Kombination in überschaubare Aufgaben zerlegt."
    ]
  },
  { title: "Die Kunst der positionellen Dominanz", white: "Anatoly Karpov", black: "Wolfgang Unzicker", short: "Karpov – Unzicker", year: 1974,
    event: "Nizza · Schacholympiade · Endrunde A · Runde 3", opening: "Spanische Partie · Tschigorin-Variante", result: "1-0",
    portraits: ["karpow", "unzicker"], sources: ["https://chessmotion.com/explore/famous-chess-games/karpov-unzicker-1974", "https://share.chessbase.com/SharedGames/game/?p=5SQPg+vJhIzg6l5%2F+kILDqHpK1iHHLxZp2OvFvR8S0w3MqN1yddbpjbpIJtXKu0H"],
    paragraphs: [
      "Bei der Olympiade in Nizza spielte der sowjetische Großmeister Anatoly Karpov gegen Wolfgang Unzicker aus der Bundesrepublik. Karpov stand noch vor seinem Kandidatenfinale gegen Viktor Kortschnoi. Was ihn bald bis an die Weltspitze bringen sollte, ist in dieser Partie besonders gut zu beobachten. Er erkennt früh, wo sein Gegner einmal aktiv werden könnte, und nimmt ihm diese Möglichkeit lange vor dem eigenen Angriff.",
      "Aus der Spanischen Partie entsteht nach 13. d5 ein geschlossenes Zentrum. Mit a4 und dem Abtausch auf b5 öffnet Weiß die a-Linie. Beide Seiten stellen dort einen Turm auf. Sobald Schwarz auf a2 tauscht, verliert Weiß einen Teil seines Drucks. Nach 22…c4 23. Lb1 Dd8 steht Karpov daher vor einer ungewöhnlichen Aufgabe. Wie behält man die einzige offene Linie, ohne sie sofort zu benutzen?",
      "24. La7! Der Läufer zieht von e3 über d4, c5 und b6 direkt vor den gegnerischen Turm. Gedeckt vom Turm a2 blockiert er nun die Linie. Weiß kann die Sperre später selbst aufheben. Unzicker kann das nur um den Preis der Qualität. Im 26. Zug steht auch Karpovs zweiter Turm auf der a-Linie. Dort bleiben beträchtliche schwarze Kräfte gebunden.",
      "Jetzt hat Karpov Zeit für f4 und f5. Den auf b1 geparkten Läufer führt er über c2 und d1 bis h5. Ein Springer geht über h2 und g4 nach e3. Jede dieser Reisen wäre gefährlich, wenn Schwarz auf der anderen Seite durchbrechen könnte. Genau deshalb geschah der Läuferzug nach a7 zuerst.",
      "Nach 44. Sh5 gab Unzicker auf. Schau in der Schlussstellung noch einmal auf a7. Zwanzig Züge war der Läufer dort geblieben. Frage bei einer scheinbar passiven Figur zuerst, welche gegnerischen Züge sie verhindert."
    ]
  },
  { title: "Die Vollendung der Endspielkunst", white: "José Raúl Capablanca", black: "Savielly Tartakower", short: "Capablanca – Tartakower", year: 1924,
    event: "New York · Internationales Meisterturnier · Runde 6", opening: "Holländische Verteidigung", result: "1-0",
    portraits: ["capablanca", "tartakower"], sources: ["https://chessmotion.com/explore/famous-chess-games/capablanca-tartakower-1924", "https://lichess.org/study/embed/M3mZMe8l/MshiKf1G"],
    paragraphs: [
      "Der amtierende Weltmeister José Raúl Capablanca wurde beim großen New Yorker Turnier 1924 Zweiter hinter seinem Vorgänger Emanuel Lasker. Eine der eindrucksvollsten Lektionen des Turniers gab der Kubaner in der sechsten Runde. Sein Gegner Savielly Tartakower, selbst ein einfallsreicher Spieler und später viel gelesener Autor, bekommt ein Turmendspiel, in dem er anscheinend alles richtig macht. Er aktiviert seinen Turm und gewinnt Bauern. Dennoch verliert er.",
      "In der Holländischen Verteidigung hat Schwarz früh mit …f5 Raum genommen. Capablanca öffnet mit e4 das Zentrum. Während Damen und ein Turmpaar vom Brett verschwinden, arbeitet der h-Bauer schon an der künftigen Einbruchsstelle. Nach 27. h5 und 28. hxg6 hxg6 ist die h-Linie frei. Zwei Züge später steht der weiße Turm auf h7.",
      "34. Lxf5! gxf5. Weiß überlässt dem gegnerischen Turm die Bauern c3 und f4. Capablanca nimmt sich dennoch Zeit für 35. Kg3 und 36. Kh4. Nach …Tf3 schiebt er 37. g6! ein. Erst wenn der schwarze Turm auf f4 mit Schach schlägt, erkennt man, wie willkommen dieses Schach ist. Der König wollte ohnehin nach g5.",
      "39. Kf6. Der König unterstützt den g-Bauern und bedroht zugleich f5. Nun kann der Turm nach einem Schach auf g7 quer über die siebte Reihe Bauern einsammeln. Der g-Bauer gelangt bis g7 und bindet den schwarzen König. Die Entscheidung fällt woanders. Capablanca holt auf d5 einen Bauern ab und begleitet den eigenen d-Bauern bis d6.",
      "Zähle nach 34…gxf5 einmal die nötigen Königszüge beider Seiten bis zum g-Bauern. Diese einfache Rechnung verrät mehr über die Stellung als das Zählen der Bauern, die Tartakowers Turm auf dem Weg erobert."
    ]
  },
  { title: "Rubinsteins Unsterbliche", white: "Georg Rotlewi", black: "Akiba Rubinstein", short: "Rotlewi – Rubinstein", year: 1907,
    event: "Łódź · Turnier in Łódź", opening: "Damengambit · Tarrasch-Verteidigung", result: "0-1",
    portraits: ["rotlewi", "rubinstein"], sources: ["https://chessmotion.com/explore/famous-chess-games/rotlewi-rubinstein-immortal", "https://zeitnot-chess.com/en/musee/rotlewi-rubinstein-1907"],
    paragraphs: [
      "Akiba Rubinstein gilt als einer der großen Meister des Turmendspiels. Gegen seinen jungen Landsmann Georg Rotlewi zeigte er in Łódź, was zwei Türme weit vor dem Endspiel leisten können. Die Stadt gehörte damals zum Russischen Reich. Wir folgen der verbreiteten Datierung auf Dezember 1907. Die genaue Zuordnung zu einem der damaligen Turniere und der Spieltag sind in den Quellen uneinheitlich.",
      "Nach dem symmetrischen Beginn im Damengambit sehen die beiden Läuferpaare fast wie Spiegelbilder aus. Der Unterschied liegt bei den Türmen. Während die weißen noch auf a1 und f1 warten, hat Rubinstein die offenen Linien c und d besetzt. Rotlewi schiebt seine Bauern nach f4 und e5. Sie gewinnen Raum, doch der König kann sich hinter ihnen kaum noch verstecken.",
      "Auf 20…Sg4 21. Le4 Dh4 greift 22. g3 die schwarze Dame an. Rubinstein rechnet über ihren Verlust hinaus. 22…Txc3! beseitigt den Springer, der den Läufer e4 deckt. Schwarz braucht genau diese Diagonale von b7 zum König h1. Noch könnte die weiße Dame von e2 aus auf e4 zurückschlagen.",
      "23. gxh4 Td2! Nun steht auch der andere Turm zum Schlagen bereit. Nach 24. Dxd2 Lxe4+ ist die lange Diagonale offen und die weiße Dame ein Feld zu weit weg. Sie kommt mit 25. Dg2 gerade noch dazwischen. Der Turm, der auf c3 den Springer schlug, fährt bis h3. Rotlewi gibt auf.",
      "Spiele die Kombination rückwärts durch. Für den Mattangriff braucht Schwarz die Fesselung auf g2, dafür den Läufer auf e4, dafür die Ablenkung der Dame und die Beseitigung des Springers. So lässt sich eine ganze Kette von Opfern aus einem einzigen Ziel entwickeln."
    ]
  },
  { title: "Kreativität trifft Schachgenie", white: "Daniil Dubov", black: "Sergej Karjakin", short: "Dubov – Karjakin", year: 2020,
    event: "Moskau · Russische Meisterschaft · Superfinale · Runde 11", opening: "Italienische Partie", result: "1-0",
    portraits: ["dubov", "karjakin"], sources: ["https://share.chessbase.com/SharedGames/game/?p=9gyYPsLRQbNTPSH4fDgow5otiF7FFFx5YKkRsAYLKpjAyB3R0LUcJK3h6ttnvhPU", "https://en.chessbase.com/post/russian-superfinals-2020-r11"],
    paragraphs: [
      "In der Schlussrunde der russischen Meisterschaft 2020 in Moskau hatte Sergej Karjakin noch Chancen auf den Titel. Sein Gegner Daniil Dubov stellte ihm schon im sechsten Zug eine Frage, die auch in einem Schachcafé des 19. Jahrhunderts verstanden worden wäre. Wie viele Bauern darf Schwarz in der Eröffnung nehmen, bevor sein König in Gefahr gerät? Am Ende gewann Dubov die Partie und Jan Nepomnjaschtschi das Turnier.",
      "Die Italienische Partie wird mit 5. d4 und 6. b4 zum Gambit. Bereits nach neun Zügen steht ein schwarzer Bauer auf c3, während Weiß seinen c- und d-Bauern verloren hat. Dubov entwickelt mit Tempo, bringt den Turm nach e1 und setzt den Läufer nach f6. Karjakin schiebt unbeeindruckt den a-Bauern vor. Selbst der Läufer auf b3 muss noch einmal umziehen.",
      "17. Dd3 d5. Jetzt nutzt Dubov die einzige Gelegenheit, en passant zu schlagen. Das räumt die e-Linie und schafft einen weit vorgerückten Bauern auf d6. Nach 18…Le6 stehen auf dieser Linie der weiße Turm, der schwarze Läufer und dahinter die Dame e8. Der Springer g6 versperrt der weißen Dame den Zugang zum König.",
      "19. Dxg6!! fxg6 20. Txe6. Der Turm greift die Dame an. Nach …Df7 holt sich der Läufer auf c3 den alten Störenfried ab. Weiß gewinnt mit 23. Te7 erneut Zeit gegen die Dame. Der Tausch auf g8 und 25. dxc7 verwandeln die Lage. Ein einziger Schritt fehlt dem Bauern zur Umwandlung.",
      "Karjakin findet Gegenspiel gegen den weißen König. Doch nach 34. Txg7+ Kxf5 35. Txg8 muss der Läufer den c-Bauern aufhalten und geht selbst verloren. Nach 38. Td8 gab Schwarz auf. Vergleiche diese Partie mit Morphys Opernpartie. Dort führt die geopferte Dame unmittelbar zum Matt. Hier muss man beim Opfer schon abschätzen, welche Kraft ein Freibauer sechs Züge später entwickeln wird."
    ]
  }
  ];
  const link = (url,text) => '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
  const jump = (id,text) => '<a data-wm-jump href="#'+id+'">'+text+'</a>';
  function portrait(key,name){
    const p = photos[key];
    const commons = 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);
    const cc = 'https://creativecommons.org/';
    const license = p.license === 'pd' ? 'gemeinfrei'
      : p.license === 'cc0' ? link(cc+'publicdomain/zero/1.0/','CC0')
      : p.license === 'by' ? link(cc+'licenses/by/3.0/','CC BY 3.0')
      : link(cc+'licenses/by-sa/'+p.license+'/','CC BY-SA '+p.license.replace('/nl',' NL'));
    return `<figure><img loading="lazy" decoding="async" src="${p.src}" width="${p.width}" height="${p.height}" alt="${name}">
      <figcaption><strong>${name}</strong>${p.year ? ' · '+p.year : ''}<br>${link(commons,p.credit)} · ${license}</figcaption></figure>`;
  }
  function report(g,i){
    const captions = g.portraits.length === 1 && i === 1 ? [g.black] : [g.white,g.black];
    const pictures = g.portraits.map((key,j)=>portrait(key,captions[j])).join('');
    const sources = g.sources.map((url,j)=>link(url,j?new URL(url).hostname.replace(/^www\./,''):'Partienotation')).join(' · ');
    return `<section class="wm-era lp-game" id="lp-game-${i}" tabindex="-1">
      <div class="knowledge-category">Platz ${i+1} · ${g.year}</div>
      <h2>${g.title}</h2>
      <div class="lp-players">${g.white} – ${g.black}</div>
      <div class="wm-date">${g.event}<br>${g.opening} · ${g.result}</div>
      ${i ? '<div class="lp-pictures">'+pictures+'</div>' : ''}
      ${g.paragraphs.map(p=>'<p>'+p+'</p>').join('')}
      <div class="lp-actions"><button type="button" class="button-flat" data-replay="${i}">Partie nachspielen</button>
        ${jump('lp-overview','↑ Übersicht')}${i<14 ? jump('lp-game-'+(i+1),'Platz '+(i+2)+' →') : ''}</div>
      <div class="lp-sources">Zum Nachlesen · ${sources}</div>
    </section>`;
  }
  return `<article class="knowledge-article wm-story lp-story" aria-labelledby="lp-title">
    <header class="knowledge-hero">
      <div><p class="knowledge-category">Schachwelt · Schachlegenden</p>
        <h1 id="lp-title" tabindex="-1">Legendäre Schachpartien</h1>
        <p class="knowledge-lead"><em>15 Meisterwerke – eine persönliche Wertung des Gamers</em></p>
        <p>Was bleibt von einer Schachpartie? Manchmal ein einziger Zug. Manchmal das Bild eines Weltmeisters, der aufsteht und seinem Bezwinger applaudiert.</p>
        ${jump('lp-overview','Zu den 15 Partien')} · ${jump('lp-reader','Direkt zum Reader')}</div>
      <div class="lp-pictures">${portrait('kasparow','Garry Kasparov')}${portrait('topalov','Veselin Topalov')}</div>
    </header>
    <div class="knowledge-story">
      <p>Von London 1851 bis Moskau 2020 liegen fast 170 Jahre Schachgeschichte vor uns. Für unsere Auswahl zählt, was uns an einer Partie immer wieder ans Brett zurückholt. Das kann die Jagd auf einen König sein, ein Läufer, der zwanzig Züge lang stehen bleibt, oder ein Zeichen von Fairness im entscheidenden Augenblick.</p>
      <p><strong>Diese Reihenfolge ist die persönliche Wertung des Hammerschach-Gamers.</strong> Eine objektive Rangliste lässt sich daraus ebenso wenig ableiten wie aus den Zahlen einer Engine. Gerade ein riskantes Opfer kann einen Menschen vor besonders schwierige Entscheidungen stellen.</p>
      <nav class="wm-timeline" id="lp-overview" tabindex="-1" aria-label="Alle 15 Meisterwerke">
        <h2>Die Partien im Überblick</h2>
        <ol>${games.map((g,i)=>`<li><a data-wm-jump href="#lp-game-${i}"><span>${String(i+1).padStart(2,'0')}</span><b>${g.short}<small>${g.year} · ${g.title}</small></b></a></li>`).join('')}</ol>
      </nav>
      <details class="lp-method"><summary>Zur Notation, den Bildern und der Analyse</summary>
        <p>Im Text stehen die deutschen Figurenkürzel. In der PGN-Datei und den englischen Zugkürzeln des Readers entsprechen K, Q, R, B und N dem König, der Dame, dem Turm, dem Läufer und dem Springer. Ein + bedeutet Schach, # bedeutet Matt. Unbekannte Datumsanteile bleiben in der PGN mit Fragezeichen offen.</p>
        <p>Die Kommentare und Varianten sind eigene Erläuterungen. Für ausgewählte Stellungen haben wir Stockfish 17.1 lokal bis Tiefe 16 rechnen lassen. Das ist eine Gegenprobe, kein abschließendes Urteil. Über „Engine“ kannst du die Stellung selbst weiter untersuchen.</p>
        <p>Die Bildnisse zeigen die Beteiligten zu unterschiedlichen Zeiten. Sie dokumentieren keine der hier beschriebenen Begegnungen. Über den Urheber gelangst du zum Bildnachweis bei Wikimedia Commons. Für Donald Byrne und Morphys beide Beratungspartner konnten wir keine geeigneten frei nutzbaren Fotos verifizieren. Von Lionel Kieseritzky zeigen wir eine historische Zeichnung.</p>
      </details>
      ${games.map(report).join('')}
    </div>
    <section class="lp-reader" id="lp-reader" tabindex="-1" aria-label="Partien nachspielen">
      <h2>Am Brett</h2>
      <div class="lp-actions"><a data-wm-jump data-return href="#lp-game-0">↑ Zum Bericht · Kasparov – Topalov</a>${jump('lp-overview','Übersicht')}</div>
      <div class="board-tool-surface">
        <iframe title="Gamer-Reader · 15 legendäre Partien" loading="lazy" data-src="./Reader/index.html?collection=legenden&amp;v=20261216-kommentar"></iframe>
      </div>
    </section>
  </article>`;
}

function bindLegendGames(article){
  const reader = article.querySelector('.lp-reader');
  const frame = reader.querySelector('iframe');
  const back = reader.querySelector('[data-return]');
  const names = article.querySelectorAll('.wm-timeline li b');
  let ready = false, pending = null;
  const send = () => {
    if(!ready || pending === null) return;
    frame.contentWindow.postMessage({type:'legenden-open',index:pending},location.origin === 'null' ? '*' : location.origin);
    pending = null;
  };
  // Die Höhe des eingebetteten Readers entspricht seinem Inhalt. Nur die
  // umgebende Seite kennt die sichtbare Höhe und die Skalierung des Gamers.
  const header = document.getElementById('mobileNavTestHeader');
  let lastHeight = 0;
  function fitReader(){
    if(frame.clientWidth < 981){
      reader.style.removeProperty('scroll-margin-top');
      return;
    }
    const scale = window.HammerschachScreenFit?.scale || 1;
    const sticky = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    const top = sticky + 14;
    reader.style.scrollMarginTop = top+'px';
    if(!ready) return;
    let viewport = window.innerHeight;
    if(parent !== window){
      try { viewport = Math.min(viewport, parent.innerHeight); } catch (_) { /* externer Rahmen */ }
    }
    const heading = (frame.getBoundingClientRect().top - reader.getBoundingClientRect().top)/scale;
    const height = Math.floor(viewport/scale - top - heading - 12);
    if(height === lastHeight) return;
    lastHeight = height;
    frame.contentWindow.postMessage({type:'legenden-height',height},location.origin === 'null' ? '*' : location.origin);
  }
  const layout = new ResizeObserver(fitReader);
  if(header) layout.observe(header);
  layout.observe(reader.querySelector('.lp-actions'));
  window.addEventListener('resize',fitReader);
  window.addEventListener('hammerschach:screen-scale',fitReader);
  fitReader();
  function receive(event){
    if(event.source !== frame.contentWindow || event.origin !== location.origin) return;
    const {type,index,height} = event.data || {};
    if(type === 'legenden-ready'){ready = true;lastHeight = 0;fitReader();send();}
    if(type === 'hammerschach-reader-height' && Number.isFinite(height) && height>0) setMeasuredToolHeight(frame,height);
    if(type === 'legenden-selected' && Number.isInteger(index) && names[index]){
      back.href = '#lp-game-'+index;
      back.textContent = '↑ Zum Bericht · '+names[index].firstChild.textContent;
    }
  }
  window.addEventListener('message',receive);
  article.addEventListener('lp-dispose',()=>{
    layout.disconnect();
    window.removeEventListener('message',receive);
    window.removeEventListener('resize',fitReader);
    window.removeEventListener('hammerschach:screen-scale',fitReader);
  },{once:true});
  article.addEventListener('click',event=>{
    const button = event.target.closest('button[data-replay]');
    if(!button) return;
    pending = Number(button.dataset.replay);
    send();
    reader.focus({preventScroll:true});
    reader.scrollIntoView({block:'start'});
  });
  frame.src = frame.dataset.src;
}
