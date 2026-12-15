'use strict';

const generalKnowledgeView = document.getElementById('generalKnowledgeView');
const whyChessToolBtn = document.getElementById('whyChessToolBtn');
const chessHistoryToolBtn = document.getElementById('chessHistoryToolBtn');
const chessHealthToolBtn = document.getElementById('chessHealthToolBtn');
const chessFamilyToolBtn = document.getElementById('chessFamilyToolBtn');
const worldChampionsToolBtn = document.getElementById('worldChampionsToolBtn');
const womenChampionsToolBtn = document.getElementById('womenChampionsToolBtn');
const chessGiantsToolBtn = document.getElementById('chessGiantsToolBtn');
const legendGamesToolBtn = document.getElementById('legendGamesToolBtn');
const knowledgeHeaders = ['knowledgeHeaderNav','legendsHeaderNav'].map(id => document.getElementById(id));
for(const nav of knowledgeHeaders) nav.addEventListener('click', event => {
  const button = event.target.closest('button[data-article]');
  if(button) openEmbeddedToolFromCurrentContext(button.dataset.article);
});
const knowledgeTitles = {
  'warum-schach': 'Warum Schach?',
  'schachgeschichte': 'Die Geschichte des Schachs',
  'schach-und-gesundheit': 'Schach und Gesundheit',
  'jung-und-alt': 'Schach für Jung und Alt',
  'weltmeister': 'Die Schachweltmeister',
  'weltmeisterinnen': 'Die Schachweltmeisterinnen',
  'schachgiganten': 'Schachgiganten',
  'legendaere-partien': 'Legendäre Partien'
};
let activeKnowledgeArticle = '';
let generalKnowledgeActive = false;
let knowledgeAddressHandled = false;

function takeKnowledgeAddress(){
  if(knowledgeAddressHandled) return '';
  knowledgeAddressHandled = true;
  const url = new URL(window.location.href);
  const article = url.searchParams.get('wissen');
  if(!Object.hasOwn(knowledgeTitles, article)) return '';
  url.searchParams.delete('wissen');
  try{ window.history.replaceState(window.history.state, '', url); }catch(_){}
  return article;
}

function setGeneralKnowledgeView(tool){
  const article = Object.hasOwn(knowledgeTitles, tool) ? tool : '';
  if(activeKnowledgeArticle === article) return;
  if(activeKnowledgeArticle === 'legendaere-partien'){
    const story = generalKnowledgeView.querySelector('.lp-story');
    story?.dispatchEvent(new Event('lp-dispose'));
    story?.remove();
    delete generalKnowledgeView.dataset.article;
  }
  activeKnowledgeArticle = article;
  generalKnowledgeActive = Boolean(article);
  document.documentElement.classList.toggle('general-knowledge-active', generalKnowledgeActive);
  const legend = article === 'weltmeister' ? worldChampionsArticle
    : article === 'weltmeisterinnen' ? womenChampionsArticle
    : article === 'schachgiganten' ? chessGiantsArticle
    : article === 'legendaere-partien' ? legendGamesArticle : null;
  document.documentElement.classList.toggle('legends-active', Boolean(legend));
  generalKnowledgeView.hidden = !generalKnowledgeActive;
  for(const nav of knowledgeHeaders) for(const button of nav.querySelectorAll('button[data-article]')){
    const current = button.dataset.article === article;
    button.disabled = current;
    if(current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if(!article) return;

  if(generalKnowledgeView.dataset.article !== article){
    generalKnowledgeView.querySelector('.knowledge-article')?.remove();
    const articles = {
      'warum-schach': WHY_CHESS_ARTICLE,
      'schachgeschichte': CHESS_HISTORY_ARTICLE,
      'schach-und-gesundheit': CHESS_HEALTH_ARTICLE,
      'jung-und-alt': CHESS_FAMILY_ARTICLE
    };
    generalKnowledgeView.insertAdjacentHTML('afterbegin', legend ? legend() : articles[article]);
    if(legend) bindChampionNavigation(generalKnowledgeView.querySelector('.wm-story'));
    if(article === 'legendaere-partien') bindLegendGames(generalKnowledgeView.querySelector('.lp-story'));
    generalKnowledgeView.dataset.article = article;
    generalKnowledgeView.querySelector('.knowledge-learning')?.addEventListener('click', () => {
      openEmbeddedToolFromCurrentContext('learning');
    });
  }

  const title = generalKnowledgeView.querySelector('h1');
  generalKnowledgeView.setAttribute('aria-labelledby', title.id);
  requestAnimationFrame(() => {
    if(activeKnowledgeArticle !== article) return;
    window.scrollTo(0, 0);
    title.focus({preventScroll:true});
  });
}

whyChessToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('warum-schach'));
chessHistoryToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('schachgeschichte'));

chessHealthToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('schach-und-gesundheit'));
chessFamilyToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('jung-und-alt'));

const WHY_CHESS_ARTICLE = `
<article class="knowledge-article">
  <header class="knowledge-hero">
    <div>
      <p class="knowledge-category">Schachwelt · Rund ums Schach</p>
      <h1 id="whyChessTitle" tabindex="-1">Warum Schach?</h1>
      <p class="knowledge-lead">Ein Brett, zwei Menschen und eine Menge Ideen. Mehr braucht es für einen guten Schachabend oft gar nicht.</p>
    </div>
    <figure>
      <img src="./Allgemeines/schach-am-tisch.jpg" width="1320" height="880" alt="Zwei Menschen sitzen an einem Holztisch mit einem Schachbrett. Im Vordergrund steht ein dunkler Springer.">
      <figcaption>Illustration für den Hammerschach-Gamer · KI-generiert</figcaption>
    </figure>
  </header>

  <div class="knowledge-story">
    <section>
      <h2>Am Brett kommt man ins Gespräch</h2>
      <p>Am Küchentisch zeigt die Oma ihrem Enkel, wie der Springer zieht. Ein paar Partien später überrascht er sie mit einer Springergabel. Im Verein ergibt sich aus der Frage „Hast du noch Zeit für eine Runde?“ manchmal ein ganzer Abend. Und online kannst du dich mit jemandem am Brett treffen, der weit weg wohnt. Gerade wenn im Digitalen vieles schnell nebenherläuft, ist es schön, sich mit einem anderen Menschen bewusst Zeit für eine Partie zu nehmen.</p>
    </section>
    <section>
      <h2>Du entscheidest, wie es weitergeht</h2>
      <p>Deine Dame ist angegriffen. Ziehst du sie weg, tauschst du sie ab oder drohst du selbst etwas Stärkeres? Wer sich die Stellung genau ansieht, entdeckt oft mehr als eine Möglichkeit. Du überlegst, was dein Gegenüber vorhat, und wählst deinen Zug selbst. Manchmal trägt ein Plan über mehrere Züge. Manchmal reicht die Antwort deines Gegenübers, um dich auf eine ganz andere Idee zu bringen. Genau das macht Schach taktisch, strategisch und kreativ.</p>
    </section>
    <section>
      <h2>Ein Fehler gehört dazu</h2>
      <p>Ein Turm steht ungedeckt und ist plötzlich weg. Ärgerlich, klar. Jetzt beginnt die nächste Frage: Was geht in dieser Stellung noch? Nach der Partie könnt ihr den Moment gemeinsam nachspielen. Vielleicht habt ihr beide dieselbe Drohung übersehen. Vielleicht hatte dein Gegenüber vor einem Zug genauso viel Respekt wie du. Solche Gespräche können genauso viel Spaß machen wie ein gelungener Angriff.</p>
    </section>
    <section>
      <h2>Eine Partie im eigenen Tempo</h2>
      <p>Nach einem vollen Tag ist eine ruhige Partie eine Gelegenheit, das Handy zur Seite zu legen und sich eine Weile nur mit dem nächsten Zug zu beschäftigen. Wer es lebhafter mag, spielt eine schnelle Runde. Für den Einstieg genügen ein geliehenes Brett mit Figuren und jemand, der Lust hat mitzuspielen. Weiß beginnt, dann zieht ihr abwechselnd. Das Ziel ist Schachmatt. <a href="#wissen-quelle-fide" aria-label="Quelle 1, FIDE-Schachregeln">[1]</a></p>
      <p>Du kannst als Kind anfangen, mit 40 oder im Ruhestand. Lernt die Figuren ruhig nach und nach kennen. Spielt zum Beispiel erst einmal nur mit den Bauern. Wer regelmäßig spielt, kann sich eine Lieblingsstellung aus der letzten Partie vornehmen und gemeinsam neue Züge ausprobieren. Das Schönste an beiden Varianten ist der Moment, in dem jemand sagt: „Noch eine?“</p>
    </section>

    <section class="knowledge-invitation" aria-labelledby="knowledge-leitbild">
      <h2 id="knowledge-leitbild">Schach von Mensch zu Mensch.</h2>
      <p>Kostenlos. Werbefrei. Einfach Schach erleben.</p>
      <button class="button-flat knowledge-learning" type="button">Zu den Gamer-Videokursen</button>
    </section>
    <section class="knowledge-sources" aria-labelledby="knowledge-sources-title">
      <h2 id="knowledge-sources-title">Quellen</h2>
      <ol>
        <li id="wissen-quelle-fide"><a href="https://handbook.fide.com/chapter/e012023" target="_blank" rel="noopener noreferrer">FIDE-Handbuch, Schachregeln, Artikel 1</a> (Zugfolge und Spielziel).</li>
        <li><a href="https://www.spielezar.ch/portal/blog/wissen/warum-schach" target="_blank" rel="noopener noreferrer">Emanuel Schiendorfer, „Zehn Gründe warum du Schach spielen solltest“, Spielezar</a> (redaktionelle Anregung).</li>
      </ol>
    </section>
  </div>
</article>`;

worldChampionsToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('weltmeister'));
womenChampionsToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('weltmeisterinnen'));
chessGiantsToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('schachgiganten'));
legendGamesToolBtn?.addEventListener('click', () => openEmbeddedToolFromCurrentContext('legendaere-partien'));
