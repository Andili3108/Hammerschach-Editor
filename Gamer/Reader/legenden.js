'use strict';
// Nur die mitgelieferte Sammlung. Archiv-Import, Schachregeln und Engine bleiben im Reader.
(async function(){
  const istanbul = new URLSearchParams(location.search).get('collection')==='istanbul-2026';
  const select = document.getElementById('archiveSelect');
  const field = select.closest('.archive-field');
  field.querySelector('span').textContent = 'Partie wählen';
  field.classList.add('legends-select');
  const shell = document.querySelector('.reader-shell');
  const sidebar = shell.querySelector('.sidebar');
  const tools = shell.querySelector('.board-tools');
  document.querySelector('.archive-toolbar').remove();
  document.querySelector('.reader-game-actions').remove();
  document.querySelector('#readerGamePanel .reader-panel-title').textContent = istanbul ? 'Istanbul 2026' : 'Legendäre Partien';
  const notes = document.createElement('section');
  notes.className = 'legends-notes';
  notes.setAttribute('aria-label','Partiekommentar');
  notes.innerHTML = '<div aria-live="polite"></div><footer></footer>';
  // Dieselben Bedienelemente behalten beim Wechsel der Ausrichtung ihren Zustand.
  const wide = matchMedia('(min-width:981px)');
  function placeControls(){
    if(wide.matches){
      sidebar.prepend(field, statusEl);
      sidebar.append(notes);
    } else {
      shell.prepend(field);
      tools.after(statusEl, notes);
    }
  }
  placeControls();
  wide.addEventListener('change',placeControls);
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'Reader/legenden.css?v=20261216-kommentar';
  document.head.append(css);
  const notify = data => {
    if(parent !== window) parent.postMessage(data,location.origin === 'null' ? '*' : location.origin);
  };

  let original = [], hints, lines, resume, position, lastNote;
  const mainLine = () => original.length === masterHistory.length && original.every((m,i)=>m === masterHistory[i]);
  function loaded(game){
    original = masterHistory.slice();
    hints = new Map();
    lines = new Map();
    lastNote = resume = null;
    // PGN aus Legenden.txt: ein Kommentar und ggf. eine flache Alternative zum letzten Halbzug.
    let ply = 0;
    for(const token of game.movesText.match(/\{[^}]*\}|\([^)]*\)|\S+/g) || []){
      if(token.startsWith('{')) hints.set(ply,token.slice(1,-1));
      else if(token.startsWith('(')) lines.set(ply,token.slice(1,-1));
      else if(!/^\d+\.+$/.test(token) && !pgnResultTokens.includes(token)) ply++;
    }
    if(original.length !== +game.headers.PlyCount || ply !== original.length) throw Error('Unvollständige Partie');
    if(istanbul) viewIndex = Number(game.headers.StartPly);
    select.value = String(currentGameIndex);
    notify({type:'legenden-selected',index:currentGameIndex});
  }

  function jump(ply){
    viewIndex = ply;
    selected = null;
    clearMoveTargets();
    removePromotionOverlay();
    renderBoardFromView();
  }
  function variation(text, from, back){
    const game = buildGameFromHistory(from);
    const path = original.slice(0,from);
    for(const san of pgnTokenizeMoves(text)){
      if(/^\d+\.+$/.test(san)) continue;
      const move = findMoveFromSAN(game,san);
      if(!move) return;
      game.makeMove(move);
      path.push(move);
    }
    resume = back;
    masterHistory = path;
    jump(from+1);
  }
  function button(label,action){
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click',action);
    notes.lastChild.append(b);
  }
  function followMove(){
    const active = movesPreEl.querySelector('.mv.active');
    if(!viewIndex) movesPreEl.scrollTop = 0;
    if(!active || !movesPreEl.clientHeight) return;
    const offset = active.getBoundingClientRect().top - movesPreEl.getBoundingClientRect().top;
    if(offset < 0 || offset + active.offsetHeight > movesPreEl.clientHeight){
      movesPreEl.scrollTop += offset - movesPreEl.clientHeight/2;
    }
  }
  new ResizeObserver(followMove).observe(movesPreEl);
  function render(fen){
    if(position !== fen){
      position = fen;
      if(engineState.worker && engineState.analysisFen !== fen){
        clearEngineInfo(false);
        engineState.lastCompletedKey = '';
        if(!chkAutoAnalyse.checked) stopEngineAnalysis(true);
      }
    }
    const main = mainLine();
    const active = movesPreEl.querySelector('.mv.active');
    followMove();
    if(main) for(const n of hints.keys()) movesPreEl.querySelector('[data-idx="'+(n-1)+'"]')?.classList.add('legends-hint');
    const key = [main,viewIndex,fen].join('|');
    if(key === lastNote) return;
    lastNote = key;
    const label = Math.ceil(viewIndex/2)+(viewIndex%2 ? '. ' : '… ')+
      (active?.textContent || (viewIndex%2 ? 'Weiß' : 'Schwarz'));
    notes.lastChild.replaceChildren();
    if(!main){
      const fork = original.findIndex((m,i)=>m!==masterHistory[i]);
      const back = resume ?? (fork < 0 ? original.length : fork);
      notes.firstChild.textContent = 'Analysevariante · '+(viewIndex ? label : 'Grundstellung')+
        (viewIndex === masterHistory.length ? ' · Ende der Variante' : ' · Mit ▶ weiterspielen');
      button('Zur Hauptpartie',()=>{
        masterHistory = original.slice();
        resume = null;
        jump(back);
      });
      return;
    }
    const hint = hints.get(viewIndex);
    notes.firstChild.textContent = hint ? label+' · '+hint : !viewIndex ?
      'Ausgangsstellung · Unterstrichene Züge sind kommentiert. Eigene Züge kannst du direkt auf dem Brett ausprobieren.' :
      viewIndex === original.length ? 'Partieende · '+importedGames[currentGameIndex].headers.Result : label;
    const next = [...hints.keys()].find(n=>n>viewIndex);
    button(next ? 'Nächster Kommentar' : 'Erster Kommentar',()=>jump(next || hints.keys().next().value));
    const alt = lines.get(viewIndex);
    if(alt) button('Nebenvariante zeigen',()=>variation(alt,viewIndex-1,viewIndex));
    // Beide Mattwege nach der Aufgabe sind Fortsetzungen, keine gespielten Züge.
    if(importedGames[currentGameIndex].headers.Finish && viewIndex === original.length){
      for(const path of importedGames[currentGameIndex].headers.Finish.split('|')){
        button(path.split(' ')[0]+' ausprobieren',()=>variation(path,viewIndex,viewIndex));
      }
    }
  }
  function discardStaleResult(line){
    if(!engineState.analysisFen || position === engineState.analysisFen) return false;
    if(line.startsWith('info ')) return true;
    if(!line.startsWith('bestmove ')) return false;
    engineState.analyzing = false;
    engineState.activeKey = '';
    updateEngineStatus('Bereit');
    updateEngineControlVisibility();
    startPendingEngineRequest();
    return true;
  }
  function choose(index){
    if(Number.isInteger(index) && importedGames[index]) loadGameByIndex(index);
  }
  try{
    select.replaceChildren(new Option('Partien werden geladen …',''));
    const response = await fetch(istanbul ? 'Reader/Istanbul2026.txt' : 'Reader/Legenden.txt?v=20261215-lp');
    if(!response.ok) throw Error(response.status);
    importedGames = parsePGNFile(await response.text());
    if(importedGames.length !== (istanbul ? 3 : 15)) throw Error('Unvollständige Sammlung');
    legendReader = {loaded,render,mainLine,discardStaleResult};
    select.replaceChildren(...importedGames.map((g,i)=>new Option(g.headers.Short,String(i))));
    select.addEventListener('change',()=>choose(Number(select.value)));
    window.addEventListener('message',e=>{
      if(e.source !== parent || e.origin !== location.origin) return;
      if(e.data?.type === 'legenden-open') choose(e.data.index);
      if(e.data?.type === 'legenden-height' && Number.isFinite(e.data.height)){
        shell.style.setProperty('--legends-height',e.data.height+'px');
      }
    });
    window.hammerschachReaderShowPanel('moves');
    choose(0);
    select.disabled = false;
    notify({type:'legenden-ready'});
  } catch(error){
    select.replaceChildren(new Option('Ladefehler',''));
    notes.textContent = 'Die Sammlung konnte nicht vollständig geladen werden. Bitte lade die Seite neu.';
    console.error(error);
  }
})();
