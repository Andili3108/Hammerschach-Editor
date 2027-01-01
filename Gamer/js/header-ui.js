'use strict';

function updateSiteFootnotePlacement(){
  if(!siteFootnoteEl||!siteFootnoteHome)return;
  const localRoom=document.getElementById('localGameRoom');
  if(localRoom && !localRoom.hidden){
    if(siteFootnoteEl.parentNode!==localRoom)localRoom.appendChild(siteFootnoteEl);
    return;
  }
  const liveBoardView=document.getElementById('liveBoardView');
  if(typeof liveBoardToolActive!=='undefined'&&liveBoardToolActive&&liveBoardView){
    if(siteFootnoteEl.parentNode!==liveBoardView)liveBoardView.appendChild(siteFootnoteEl);
    return;
  }
  if(knobelToolActive){
    if(siteFootnoteEl.parentNode!==knobelToolView)knobelToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(impulsesToolActive&&impulsesToolView){
    if(siteFootnoteEl.parentNode!==impulsesToolView)impulsesToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(learningToolActive&&learningToolView){
    if(siteFootnoteEl.parentNode!==learningToolView)learningToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(analyzerToolActive&&analyzerToolView){
    if(siteFootnoteEl.parentNode!==analyzerToolView)analyzerToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(playerToolActive&&playerToolView){
    if(siteFootnoteEl.parentNode!==playerToolView)playerToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(trainerToolActive&&trainerToolView){
    if(siteFootnoteEl.parentNode!==trainerToolView)trainerToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(mateSchoolToolActive&&mateSchoolToolView){
    if(siteFootnoteEl.parentNode!==mateSchoolToolView)mateSchoolToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(schachlaborToolActive&&schachlaborToolView){
    if(siteFootnoteEl.parentNode!==schachlaborToolView)schachlaborToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(openingsToolActive&&openingsToolView){
    if(siteFootnoteEl.parentNode!==openingsToolView)openingsToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(fairplayToolActive&&fairplayToolView){
    if(siteFootnoteEl.parentNode!==fairplayToolView)fairplayToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(readerToolActive&&readerToolView){
    if(siteFootnoteEl.parentNode!==readerToolView)readerToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(generalKnowledgeActive&&generalKnowledgeView){
    if(siteFootnoteEl.parentNode!==generalKnowledgeView)generalKnowledgeView.appendChild(siteFootnoteEl);
    return;
  }
  if(mediathekToolActive&&mediathekToolView){
    if(siteFootnoteEl.parentNode!==mediathekToolView)mediathekToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(tournamentReportToolActive&&tournamentReportToolView){
    if(siteFootnoteEl.parentNode!==tournamentReportToolView)tournamentReportToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(tvToolActive&&tvToolView){
    if(siteFootnoteEl.parentNode!==tvToolView)tvToolView.appendChild(siteFootnoteEl);
    return;
  }
  if(leagueStandingsToolActive&&leagueStandingsView){
    if(siteFootnoteEl.parentNode!==leagueStandingsView)leagueStandingsView.appendChild(siteFootnoteEl);
    return;
  }
  if((isMemberLobbyView()||isAnonymousVisitorStartView())&&memberLobbyEl){
    if(siteFootnoteEl.parentNode!==memberLobbyEl)memberLobbyEl.appendChild(siteFootnoteEl);
    return;
  }
  const landscapeBar = document.getElementById('roomLandscapeBar');
  if(landscapeBar && !landscapeBar.hidden){
    if(siteFootnoteEl.parentNode !== landscapeBar) landscapeBar.appendChild(siteFootnoteEl);
    return;
  }
  if(siteFootnoteEl.parentNode!==siteFootnoteHome.parent){
    if(siteFootnoteHome.nextSibling&&siteFootnoteHome.nextSibling.parentNode===siteFootnoteHome.parent)siteFootnoteHome.parent.insertBefore(siteFootnoteEl,siteFootnoteHome.nextSibling);else siteFootnoteHome.parent.appendChild(siteFootnoteEl);
  }
}

function setWorldCategory(container, selected){
  for(const toggle of container.querySelectorAll('.world-category-toggle')){
    const open = toggle === selected;
    toggle.setAttribute('aria-expanded', String(open));
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !open;
  }
}
for(const id of ['clubChessMenuPopup', 'mobileNavClubChessPanel', 'articleMenuPopup']){
  const container = document.getElementById(id);
  container.addEventListener('click', event => {
    const toggle = event.target.closest('.world-category-toggle');
    if(!toggle) return;
    setWorldCategory(container, toggle.getAttribute('aria-expanded') === 'true' ? null : toggle);
    hammerschachScheduleHeightReport(false);
  });
}

const headerMenuControllers = [];
function registerHeaderMenu(menuEl, menuBtn, menuPopup, title){
  if(!menuEl || !menuBtn || !menuPopup) return null;
  const label = String(title || 'Menü');
  const controller = {
    menuEl,
    menuBtn,
    menuPopup,
    setOpen(open, focusFirst){
      const shouldOpen = !!open;
      if(shouldOpen){
        headerMenuControllers.forEach(other => {
          if(other !== controller) other.setOpen(false, false);
        });
      }
      menuEl.classList.toggle('open', shouldOpen);
      menuPopup.hidden = !shouldOpen;
      menuBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
      menuBtn.title = shouldOpen ? label + ' schließen' : label + ' öffnen';
      if(shouldOpen && (menuPopup === clubChessMenuPopup || menuPopup.id === 'articleMenuPopup')){
        const current = menuPopup.id === 'articleMenuPopup'
          ? menuPopup.querySelector('[aria-current="page"]')?.closest('.world-category') : null;
        setWorldCategory(menuPopup, current?.querySelector('.world-category-toggle'));
        menuPopup.scrollTop = 0;
        sizeCategoryMenu();
      }
      if(shouldOpen && focusFirst){
        const firstItem = Array.from(menuPopup.querySelectorAll('[role="menuitem"]')).find(item => !item.hidden && !item.disabled && item.getClientRects().length > 0);
        if(firstItem) firstItem.focus();
      }
      hammerschachScheduleHeightReport(false);
    },
    close(){ this.setOpen(false, false); }
  };
  headerMenuControllers.push(controller);
  menuBtn.title = label + ' öffnen';
  menuBtn.addEventListener('click', event => {
    event.stopPropagation();
    controller.setOpen(menuPopup.hidden, false);
  });
  menuBtn.addEventListener('keydown', event => {
    if(event.key === 'ArrowDown'){
      event.preventDefault();
      controller.setOpen(true, true);
    }
  });
  menuPopup.addEventListener('click', event => {
    if(event.target.closest('[role="menuitem"]') && !event.target.closest('.world-category-toggle')) controller.close();
  });
  menuPopup.addEventListener('keydown', event => {
    const items = Array.from(menuPopup.querySelectorAll('[role="menuitem"]')).filter(item => !item.hidden && !item.disabled && item.getClientRects().length > 0);
    const index = items.indexOf(document.activeElement);
    if(event.key === 'Escape'){
      event.preventDefault();
      controller.close();
      menuBtn.focus();
    } else if(event.key === 'ArrowDown' && items.length){
      event.preventDefault();
      items[(index + 1 + items.length) % items.length].focus();
    } else if(event.key === 'ArrowUp' && items.length){
      event.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    }
  });
  return controller;
}
const newGameMenuController = registerHeaderMenu(newGameMenuEl, newGameMenuBtn, newGameMenuPopup, 'Spielen-Menü');
const trainerBeginnerMenuController = registerHeaderMenu(trainerBeginnerMenuEl, trainerBeginnerMenuBtn, trainerBeginnerMenuPopup, 'Anfängertraining-Menü');
const gamesMenuController = registerHeaderMenu(gamesMenuEl, gamesMenuBtn, gamesMenuPopup, 'Partien-Menü');
const playerMenuController = registerHeaderMenu(playerMenuEl, playerMenuBtn, playerMenuPopup, 'Spieler-Menü');
const clubChessMenuController = registerHeaderMenu(clubChessMenuEl, clubChessMenuBtn, clubChessMenuPopup, 'Schachwelt-Menü');
function sizeCategoryMenu(){
  const popup = [clubChessMenuPopup, document.getElementById('articleMenuPopup')].find(el => el && !el.hidden);
  if(!popup) return;
  const scale = window.HammerschachScreenFit?.scale || 1;
  const top = popup.getBoundingClientRect().top;
  let visibleBottom = window.innerHeight;
  try{
    if(window.parent !== window){
      visibleBottom = Math.min(visibleBottom, window.parent.innerHeight - window.frameElement.getBoundingClientRect().top);
    }
  }catch(_){}
  const availableHeight = Math.floor((visibleBottom - top - 12) / scale);
  popup.style.setProperty('--schachwelt-menu-height', Math.max(100, availableHeight) + 'px');
}
window.addEventListener('resize', sizeCategoryMenu);
window.addEventListener('scroll', sizeCategoryMenu, {passive:true});
window.addEventListener('hammerschach:screen-scale', sizeCategoryMenu);
const toolsMenuController = registerHeaderMenu(toolsMenuEl, toolsMenuBtn, toolsMenuPopup, 'Training-Menü');
const infoMenuController = registerHeaderMenu(infoMenuEl, infoMenuBtn, infoMenuPopup, 'Hilfe & Infos');
// Ein gemeinsames Menü behält Lesestand und Auswahl beim Layoutwechsel.
const articleMenuPopup = document.getElementById('articleMenuPopup');
const articleMenuBtn = document.getElementById('articleMenuBtn');
const articleMenuController = registerHeaderMenu(tournamentReportSwitcher, articleMenuBtn, articleMenuPopup, 'Schach aktuell');
for(const group of articleMenuPopup.querySelectorAll('.world-category')){
  group.hidden = !group.querySelector('.world-category-items [role="menuitem"]');
}
articleMenuPopup.addEventListener('click', event => {
  if(event.target.closest('.world-category-items button')) articleMenuBtn.focus();
});
function placeArticleMenu(){
  const root = document.documentElement;
  const inHeader = root.classList.contains('tournament-report-tool-active')
    && !root.matches('.mobile-nav-test-active, .desktop-board-header-active')
    && getComputedStyle(matchActionsEl).display === 'contents';
  const host = inHeader ? matchActionsEl : tournamentReportToolView;
  if(tournamentReportSwitcher.parentElement !== host){
    articleMenuController.close();
    if(inHeader) host.append(tournamentReportSwitcher);
    else host.prepend(tournamentReportSwitcher);
  }else if(!articleMenuPopup.hidden && tournamentReportToolView.hidden){
    articleMenuController.close();
  }
}
new MutationObserver(placeArticleMenu).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
window.addEventListener('resize', placeArticleMenu);
window.addEventListener('blur', () => {
  if(!articleMenuPopup.hidden && document.activeElement === tournamentReportToolFrame) articleMenuController.close();
});
placeArticleMenu();
function closeNewGameMenu(){ if(newGameMenuController) newGameMenuController.close(); }
function closeTrainerBeginnerMenu(){ if(trainerBeginnerMenuController) trainerBeginnerMenuController.close(); }
function closeGamesMenu(){ if(gamesMenuController) gamesMenuController.close(); }
function closePlayerMenu(){ if(playerMenuController) playerMenuController.close(); }
function closeClubChessMenu(){ if(clubChessMenuController) clubChessMenuController.close(); }
function closeToolsMenu(){ if(toolsMenuController) toolsMenuController.close(); }
function closeInfoMenu(){ if(infoMenuController) infoMenuController.close(); }
document.addEventListener('click', event => {
  headerMenuControllers.forEach(controller => {
    if(!controller.menuEl.contains(event.target)) controller.close();
  });
});
document.addEventListener('keydown', event => {
  if(event.key !== 'Escape') return;
  headerMenuControllers.forEach(controller => {
    if(controller.menuEl.classList.contains('open')){
      controller.close();
      controller.menuBtn.focus();
    }
  });
});

const COLOR_SCHEME_STORAGE_KEY = 'hammerschachGamerColorScheme';
let darkModeEnabled = document.documentElement.classList.contains('dark-mode');
const colorModePicker = document.getElementById('colorModePicker');
const colorModeTriggers = document.querySelectorAll('.color-mode-toggle');
const colorModeChoices = [...colorModePicker.querySelectorAll('button[data-mode]')];
function updateThemeToggleUi(){
  const scheme = HammerschachAppearance.current();
  const active = colorModeChoices.find(choice => choice.dataset.mode === scheme);
  for(const choice of colorModeChoices) choice.setAttribute('aria-pressed',String(choice === active));
  for(const button of colorModeTriggers){
    button.querySelector('use').setAttribute('href','#scheme-' + scheme);
    button.title = 'Farbmodus wählen · ' + active.textContent;
    button.setAttribute('aria-label',button.title);
  }
  const mobileChoice = document.querySelector('[data-mobile-nav-target="mobileColorMode"]');
  mobileChoice.querySelector('use').setAttribute('href','#scheme-' + scheme);
  mobileChoice.querySelector('strong').textContent = 'Farbmodus · ' + active.textContent;
  if(!themeToggleBtn) return;
  themeToggleBtn.textContent = '⚙';
  themeToggleBtn.removeAttribute('aria-pressed');
  themeToggleBtn.setAttribute('aria-haspopup','dialog');
  themeToggleBtn.setAttribute('aria-label', 'Einstellungen öffnen');
  themeToggleBtn.title = 'Einstellungen';
  if(themeColorMeta) themeColorMeta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--ui-page').trim() || '#843f46');
}
function setColorScheme(scheme){
  scheme = window.HammerschachAppearance.normalize(scheme);
  window.HammerschachAppearance.apply(scheme);
  try{ localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme); } catch(_){ }
  refreshColorSchemeContext();
}
function refreshColorSchemeContext(){
  darkModeEnabled = window.HammerschachAppearance.current() === 'dark';
  updateThemeToggleUi();
  postLearningToolContext();
  postAnalyzerToolContext();
  postPlayerToolContext();
  postTrainerToolContext();
  postMateSchoolToolContext();
  postSchachlaborToolContext();
  postOpeningsToolContext();
  postReaderToolContext();
  postTournamentReportToolContext();
  postMediathekToolContext();
  postFairplayToolContext();
  postImpulsesToolContext();
  hammerschachScheduleHeightReport(true);
}
window.addEventListener('hammerschach:appearance',refreshColorSchemeContext);
if(themeToggleBtn) themeToggleBtn.addEventListener('click', () => window.HammerschachSettings?.open());
(function bindColorPicker(){
  let trigger = null;
  function close(restoreFocus = false){
    if(!trigger) return;
    const previous = trigger;
    trigger = null;
    colorModePicker.hidden = true;
    previous.setAttribute('aria-expanded','false');
    if(restoreFocus) previous.focus({preventScroll:true});
  }
  function position(){
    const anchor = trigger.getBoundingClientRect();
    const box = colorModePicker.getBoundingClientRect();
    // Fixed offsets use layout units, rectangles include the Gamer's body zoom.
    const scale = box.width / colorModePicker.offsetWidth;
    const left = Math.max(8,Math.min(anchor.left + anchor.width/2 - box.width/2,
      document.documentElement.clientWidth - box.width - 8));
    const top = anchor.bottom + 8 + box.height <= innerHeight ? anchor.bottom + 8 : Math.max(8,anchor.top - box.height - 8);
    colorModePicker.style.left = left / scale + 'px';
    colorModePicker.style.top = top / scale + 'px';
  }
  for(const button of colorModeTriggers){
    button.addEventListener('click', () => {
      if(trigger === button) return close(true);
      close();
      trigger = button;
      button.setAttribute('aria-expanded','true');
      colorModePicker.hidden = false;
      position();
      colorModePicker.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
  }
  for(const choice of colorModeChoices){
    choice.addEventListener('click', () => {
      HammerschachAppearance.select(choice.dataset.mode);
      close(true);
    });
  }
  colorModePicker.addEventListener('keydown', event => {
    if(event.key === 'Escape'){
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if(event.key === 'ArrowLeft' || event.key === 'ArrowRight'){
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const count = colorModeChoices.length;
      colorModeChoices[(colorModeChoices.indexOf(event.target)+direction+count)%count].focus();
    }
  });
  function dismiss(event){
    if(trigger && !trigger.contains(event.target) && !colorModePicker.contains(event.target)) close();
  }
  document.addEventListener('pointerdown',dismiss,true);
  document.addEventListener('focusin',dismiss);
  window.addEventListener('blur',()=>close());
  window.addEventListener('resize',()=>close());
  window.addEventListener('scroll',()=>close(),{passive:true});
})();
updateThemeToggleUi();

function setDarkMode(enabled){ setColorScheme(enabled ? 'dark' : 'light'); }

// Mirror the authoritative turn counter, including logout and zero transitions.
(function syncPartienCounter(){
  const source = document.getElementById('dailyGamesTurnCount');
  const target = document.getElementById('gamesMenuTurnCount');
  if(!source || !target) return;
  const sync = () => {
    target.textContent = source.textContent;
    target.hidden = source.hidden;
    const label = source.getAttribute('aria-label');
    if(label) target.setAttribute('aria-label', label); else target.removeAttribute('aria-label');
  };
  new MutationObserver(sync).observe(source, {attributes:true, childList:true, characterData:true, subtree:true});
  sync();
}());
