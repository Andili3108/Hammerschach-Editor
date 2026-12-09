'use strict';

window.GamerAktuell = (() => {
  const $ = id => document.getElementById(id);
  const api = (query, options) => authApi('/api/gamer-aktuell?'+new URLSearchParams(query),options);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  function openArchive(action) {
    if(!action.id) return openReaderToolDebounced();
    const frame=$('readerToolFrame'), original=frame.dataset.src;
    const url=new URL(original,document.baseURI);
    url.searchParams.set('archive',action.id);
    if(action.game) url.searchParams.set('game',action.game);
    if(readerToolFrameStarted) frame.src=url.href;
    frame.dataset.src=url.href;
    openReaderToolDebounced();
    frame.dataset.src=original;
  }
  function navigate(action) {
    switch(action.type) {
      case 'newsletter': return window.GamerNewsletter.open(action.id);
      case 'button': return $(action.button)?.click();
      case 'info': return openInfoCenter(action.id);
      case 'board': return window.openGamerNotice(action.id);
      case 'tournaments': return openTournamentDialog(action.id);
      case 'ranks': return $(onlineAuthUser?'memberRankBtn':'visitorRankBtn').click();
      case 'club': return HammerschachHsc08.open(true,'championship');
      case 'weekly':
        if($('lobbyCornerPanel').hidden) $('lobbyChatTab').click();
        return $('weeklyHeading').scrollIntoView({block:'center'});
      case 'archive': return openArchive(action);
      case 'tv':
        pendingTvSlot=action.id;
        openTvToolDebounced();
        if(action.id && hammerschachTvData) selectHammerschachTvSlot(action.id);
        return;
      case 'article': {
        if(!action.id) return openTournamentReportToolDebounced();
        const [group,id]=action.id.split('/');
        const catalog=group==='news'?SCHACH_NEWS:TOURNAMENT_REPORTS;
        if(!Object.hasOwn(catalog,id)) throw Error('Bitte die Seite neu laden, um diesen Bericht zu öffnen.');
        (group==='news'?selectSchachNews:selectTournamentReport)(id);
        return openEmbeddedToolFromCurrentContext('tournament-report');
      }
      case 'chronicle':
        openDailyGamesDialog(false,{chronicleRoom:action.id});
        if(action.id) {
          dailyGamesChronicleOpponentInput.value='';
          integratedChessChronicleResultFilter='';
          updateIntegratedChessChronicleFilterUi();
          if(dailyGamesMomentsOnly) dailyGamesMomentsOnlyBtn.click();
        }
        return setDailyGamesActiveTab('completed');
    }
  }

  function strip(host, activate) {
    let list=[], index=0, interval=8, timer, fade, paused=reduced.matches;
    const label=document.createElement('span'), text=document.createElement('span'), arrow=document.createElement('span');
    label.className='aktuell-tag';label.textContent='♜ Aktuell';
    text.className='aktuell-text';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
    const pause=document.createElement('button');
    pause.type='button';pause.className='aktuell-pause';
    let face;
    function schedule() {
      clearTimeout(timer);
      if(list.length>1 && !paused && !document.hidden)
        timer=setTimeout(()=>{
          const advance=()=>{index=(index+1)%list.length;paint(true);};
          if(reduced.matches) return advance();
          fade=text.animate([{opacity:1},{opacity:0}],{duration:140});
          fade.onfinish=advance;
        },interval*1000);
    }
    function paint(animate=false) {
      clearTimeout(timer);
      if(fade){fade.onfinish=null;fade.cancel();fade=null;}
      host.hidden=!list.length;
      if(host.hidden) {host.replaceChildren();face=null;return;}
      const e=list[index],tag=e.action?'BUTTON':'SPAN';
      if(face?.tagName!==tag) {
        const focused=face && document.activeElement===face;
        face=document.createElement(tag);face.className='aktuell-item';
        if(e.action) {face.type='button';face.onclick=()=>activate(list[index]);}
        face.append(label,text,arrow);host.replaceChildren(face,pause);
        if(focused) (e.action?face:pause).focus({preventScroll:true});
      }
      text.textContent=e.text;face.title=e.text;arrow.hidden=!e.action;
      pause.hidden=list.length<2;pause.textContent=paused?'▶':'Ⅱ';
      pause.setAttribute('aria-label',paused?'Meldungswechsel fortsetzen':'Meldungswechsel anhalten');
      pause.title=pause.getAttribute('aria-label');
      if(animate && !reduced.matches) text.animate([{opacity:0},{opacity:1}],{duration:160});
      schedule();
    }
    pause.onclick=()=>{paused=!paused;paint();};
    function motion(){paused=reduced.matches;paint();}
    reduced.addEventListener('change',motion);
    return {
      update(data) {
        const id=list[index]?.id;
        // A feed refresh must not restart a 120-second rotation every minute.
        if(interval===data.interval && JSON.stringify(list)===JSON.stringify(data.items)) return;
        list=data.items;interval=data.interval;index=Math.max(0,list.findIndex(e=>e.id===id));paint();
      },
      clear(){list=[];paint();},
      dispose(){list=[];paint();reduced.removeEventListener('change',motion);}
    };
  }
  const slots={};
  let identity='',generation=0,refreshTimer,expiryTimer,previewToken='';
  const previewActive=()=>!!previewToken && previewToken===onlineAuthToken && onlineAuthUser?.isAdmin===true;
  const queryFor=surface=>({surface,mode:surface==='lobby' && previewActive()?'preview':'feed'});
  function touchPortrait() {
    if (!matchMedia('(pointer:coarse)').matches) return false;
    const orientation = screen.orientation?.type;
    return orientation ? orientation.startsWith('portrait') : matchMedia('(orientation:portrait)').matches;
  }
  function touchLayoutHidden() {
    const shortSide=Math.min(screen.width,screen.height);
    return touchPortrait() || (matchMedia('(pointer:coarse)').matches && shortSide>0 && shortSide<600);
  }
  function surface() {
    if(document.hidden || $('memberLobby').hidden || embeddedToolActive() ||
       root.classList.contains('hsc08-active') || root.classList.contains('local-game-open')) return '';
    if(root.classList.contains('visitor-start-view') && (touchPortrait() || (!root.classList.contains('mobile-nav-test-active') && innerWidth>=1101 && !touchLayoutHidden()))) return 'start';
    if(root.classList.contains('member-lobby-view') && onlineAuthToken && onlineAuthUser && (touchPortrait() || (innerWidth>=950 && !touchLayoutHidden()))) return 'lobby';
    return '';
  }
  const identityNow=()=>{const s=surface();return s && s+'|'+(s==='lobby'?onlineAuthToken:'')+'|'+queryFor(s).mode;};
  async function activate(entry) {
    const key=identityNow(),s=surface();
    if(!s || !entry?.action) return;
    try {
      const feed=await api(queryFor(s));
      if(key!==identityNow()) return;
      const current=feed.items.find(i=>i.id===entry.id);
      if(current?.action && JSON.stringify(current.action)===JSON.stringify(entry.action)) navigate(current.action);
      else {sync(true);alert('Diese Meldung hat sich geändert.');}
    } catch(error) {if(key===identityNow()){sync(true);alert(error.message);}}
  }
  for(const host of document.querySelectorAll('[data-aktuell]')) slots[host.dataset.aktuell]=strip(host,activate);
  const lobbyHost=document.querySelector('[data-aktuell="lobby"]');
  const startHost=document.querySelector('[data-aktuell="start"]');
  function placeStrips() {
    const status = root.classList.contains('mobile-nav-test-active') ? $('mobileNavTestStatus') : $('status');
    if (startHost.parentElement !== status.parentElement) status.after(startHost);
    startHost.classList.toggle('aktuell-hochkant',touchPortrait());
    const anchor = touchPortrait() ? $('globalChatOnlineCount').parentElement : status;
    if (lobbyHost.parentElement !== anchor.parentElement) anchor.before(lobbyHost);
  }
  async function sync(force=false) {
    placeStrips();
    const key=identityNow();
    if(key===identity && !force) return;
    const changed=key!==identity;
    identity=key;const ticket=++generation;
    clearTimeout(refreshTimer);
    if(changed) clearTimeout(expiryTimer);
    if(changed) Object.values(slots).forEach(s=>s.clear());
    if(!key) return;
    const s=surface();let delay=60000;
    try {
      const data=await api(queryFor(s));
      if(ticket!==generation || key!==identityNow()) return;
      clearTimeout(expiryTimer);
      slots[s].update(data);
      delay=Math.max(50,Math.min(60000,data.next-data.serverNow));
      const expires=Math.min(...data.items.filter(e=>e.until).map(e=>e.until));
      // Longer deadlines are revisited by the regular feed refresh. Passing
      // more than 2^31-1 ms to setTimeout would expire the message immediately.
      if(Number.isFinite(expires) && expires-data.serverNow<=60000) expiryTimer=setTimeout(()=>slots[s].update({...data,items:data.items.filter(e=>!e.until || e.until>expires)}),Math.max(0,expires-data.serverNow));
    } catch {if(ticket===generation) slots[s].clear();}
    if(ticket===generation) refreshTimer=setTimeout(()=>sync(true),delay);
  }
  new MutationObserver(()=>sync()).observe(root,{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>sync()).observe($('memberLobby'),{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',()=>sync());
  window.addEventListener('hammerschach:auth-change',()=>{if(previewToken!==onlineAuthToken)previewToken='';sync();});
  screen.orientation?.addEventListener('change',()=>sync());
  document.addEventListener('visibilitychange',()=>sync());
  sync();
  return {api,strip,navigate,previewActive,refresh:()=>sync(true),
    previewLobby(enabled){previewToken=enabled && onlineAuthUser?.isAdmin?onlineAuthToken:'';sync(true);}
  };
})();
