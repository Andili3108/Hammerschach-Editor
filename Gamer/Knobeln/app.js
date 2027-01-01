'use strict';
const knobelToolBtn=document.getElementById('knobelToolBtn');
const knobelToolView=document.getElementById('knobelToolView');
let knobelToolActive=false;
const setKnobelView=(()=>{

 const R=KnobelRules, P=KnobelProgress, puzzles=R.puzzles;
 const root=document.getElementById('knobelRoot'), $=q=>root.querySelector(q);
 const btn=(act,txt,cls='',disabled=false)=>`<button type="button" class="${cls}" data-kn="${act}" ${disabled?'disabled':''}>${txt}</button>`;
 const fmt=ms=>`${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;
 const groups={Q:'Damen',N:'Springer',R:'Türme',B:'Läufer',K:'Könige'};
 const done=s=>s&&(s.best!=null||s.helped);
 const status=s=>s?.best!=null?'✓ Selbstständig gelöst':s?.helped?'✓ Mit Hilfe gelöst':s?.seen?'Lösung angesehen':s?.actions||s?.assisted?'In Bearbeitung':'Noch nicht begonnen';
 const paths=()=>pieceSetPresets.find(t=>t.id===HammerschachPreferences.get('pieces')).paths;
 const img=(piece,src)=>`<img draggable="false" alt="" src="${src[piece]}">`;
 let store,p,s,selected,notice='',marks=[],demo,playback,started=0,ticker,ready=false,adopted=false;
 function syncText(txt,retry){
   if($('.kn-sync'))$('.kn-sync').textContent=txt;
   if($('[data-kn="retry"]'))$('[data-kn="retry"]').hidden=!retry;
 }
 function elapsed(){return s.elapsed+(started?Math.floor(performance.now()-started):0);}
 function checkpoint(){
   if(!started)return;
   s.elapsed=elapsed();started=0;store.save(p.id);
 }
 function resume(){
   if(p&&!demo&&!document.hidden&&s.actions&&!started&&!R.position(p,s.moves).solved)started=performance.now();
 }
 function tick(){
   if(!started)return;
   if($('.kn-time'))$('.kn-time').textContent=fmt(elapsed());
   if(performance.now()-started>15000){checkpoint();resume();}
 }
 function stopPlay(){clearInterval(playback);playback=null;}
 function resetView(){
   stopPlay();demo=null;selected=null;notice='';marks=[];
   $('dialog')?.close();
 }
 function leave(){
   checkpoint();store?.flush();clearInterval(ticker);resetView();p=s=null;ready=false;
   root.replaceChildren();
 }
 async function enter(){
   leave();
   const active=store=P.create((...args)=>{if(store===active)syncText(...args);});
   root.innerHTML='<p class="box kn-wait">Rätselstand wird geladen …</p>';
   await active.load();
   if(store!==active||!knobelToolActive||active.key!==P.owner())return;
   ready=true;adopted=false;ticker=setInterval(tick,500);render();
 }
 function choose(id){
   checkpoint();store.flush();resetView();
   p=puzzles.find(t=>t.id===id);
   s=p?(store.data[p.id]??=P.empty()):null;
   resume();render();window.scrollTo({top:0,behavior:'instant'});
 }
 function nav(){
   const list=Object.entries(groups).map(([k,label])=>{
     const items=puzzles.filter(t=>t.piece===k),cls=p?.piece===k?'kn-active':'';
     return items.length===1?btn(items[0].id,label,cls):`<details class="${cls}"><summary>${label} ▾</summary><div>${items.map(t=>btn(t.id,t.title,p===t?'kn-active':'')).join('')}</div></details>`;
   }).join('');
   return `<nav class="kn-nav box" aria-label="Schach-Knobelecke">${btn('overview','Übersicht',p?'':'kn-active')}${list}${btn('help','? Hilfe')}${btn('settings','⚙ Brett &amp; Figuren')}</nav>`;
 }
 const previewCells=[[0,6,13],[15],[2,4,11],[1,8],[0,3,12,15],[3,12,14],[1,10],[12],[0,2,5,7],[6]];
 function preview(t,i){
   const src=paths();
   return `<span class="kn-preview" aria-hidden="true">${R.fields.slice(0,16).map(a=>`<span class="${(a+(a>>2))%2?'kn-dark':''}">${previewCells[i].includes(a)?img(t.id==='swap'&&a<4?'n':t.piece,src):''}</span>`).join('')}</span>`;
 }
 function overview(){
   const count=puzzles.filter(t=>done(store.data[t.id])).length;
   return `<div class="box kn-intro"><div><h2>Schach-Knobelecke</h2><strong>Köpfchen statt Spielstärke</strong>
    <p>Wie bringst du acht Damen friedlich auf einem Brett unter? Wähle ein Rätsel und probiere es aus. Die Uhr startet mit deiner ersten Aktion.</p></div>
    <div class="kn-progress"><b>${count} von ${puzzles.length} gelöst</b><progress aria-label="Gelöste Rätsel" max="10" value="${count}"></progress>
    ${!adopted&&Object.keys(store.guestData()).length?btn('adopt','Gastfortschritt übernehmen'):''}</div></div>
    <div class="kn-cards">${puzzles.map((t,i)=>{
      const record=store.data[t.id];
      const ongoing=record?.moves.length&&!R.position(t,record.moves).solved;
      return `<button type="button" data-kn="${t.id}" class="box kn-card">${preview(t,i)}
       <span><small class="kn-level">${t.level}</small><strong>${t.title}</strong></span>
       <span class="kn-task">${t.task}</span>
       <span class="kn-state ${done(record)?'kn-success':''}">${status(record)}${record?.best!=null?' · '+fmt(record.best):''}${t.id==='eight'?' · '+(record?.collection.length||0)+'/12':''}</span>
       <span class="kn-link">${ongoing?'Fortsetzen':done(record)?'Zum Rätsel':'Rätseln'} →</span></button>`;
    }).join('')}</div>`;
 }
 function board(pos){
   const swap=p.id==='swap',size=swap?3:8,src=paths(),cells=pos.cells;
   let html='';
   for(let y=size-1;y>=0;y--)for(let x=0;x<size;x++){
     const a=8*y+x,idx=cells.indexOf(a),isLast=cells.at(-1)===a;
     const piece=swap?pos.board[R.small.indexOf(a)]:p.count?(idx>=0?p.piece:'.'):isLast?'N':'.';
     const visited=!swap&&!p.count&&idx>=0&&!isLast;
     const target=p.id==='short'&&a===63;
     const cls=['kn-square',(x+y)%2?'':'kn-dark',a===selected?'kn-picked':'',marks.includes(a)?'kn-mark':'',visited?'kn-track':''].join(' ');
     const label=R.name(a)+(piece==='.'?(visited?' besucht':' frei'):piece==='n'?' schwarzer Springer':' belegt')+(target?' Ziel':'');
     html+=`<button type="button" class="${cls}" data-kn="sq-${a}" aria-label="${label}" ${demo||pos.solved?'disabled':''}>
       ${piece!=='.'?img(piece,src):visited?`<span>${idx+(p.id==='short'?0:1)}</span>`:target?'<span>◎</span>':''}
       ${!x?`<small>${y+1}</small>`:''}${!y?`<small class="kn-file">${R.name(a)[0]}</small>`:''}</button>`;
   }
   return `<div class="kn-board ${swap?'kn-small':''}" style="--n:${size}" role="group" aria-label="Rätselbrett">${html}</div>`;
 }
 function controls(pos){
   if(demo){
     const n=demo.list[demo.index].length;
     return `<h3>${demo.own?'Meine Sammlung':'Musterlösung'} · ${demo.index+1} / ${demo.list.length}</h3>
       ${!p.count?`<p>Schritt ${demo.step} von ${n}</p><div class="kn-actions">${btn('prev','← Zurück','',!demo.step)}${btn('play',playback?'Pause':'Abspielen','kn-active')}${btn('next','Weiter →','',demo.step===n)}</div>`:''}
       ${demo.list.length>1?btn('more',demo.own?'Nächster Fund':'Weitere Lösung'):''}
       ${btn('back','Zurück zum eigenen Brett','kn-active')}`;
   }
   const progress=p.count?`${pos.cells.length} von ${p.count} Figuren`:p.id==='swap'?selected==null?'Springer wählen':'Ziel wählen':p.id==='short'?'Ziel ◎ h8':`${Math.min(pos.cells.length,64)} von 64 Feldern`;
   const solved=pos.solved;
   return `<div class="kn-stats"><b>${progress}</b><span class="kn-time">${fmt(elapsed())}</span></div>
     <p class="kn-meta">${s.actions} Aktionen · ${s.attempts} Versuche${s.best!=null?' · Bestzeit '+fmt(s.best):''}</p>
     <div class="kn-note ${solved?'kn-success':''}" role="status">${solved?(s.assisted?'Geschafft mit Hilfe!':'Selbstständig gelöst!')+' ':''}${notice||(!solved&&s.assisted?'Dieser Versuch zählt als „mit Hilfe“.':'')}</div>
     <div class="kn-actions">${btn('undo','↶ Zurück','',!s.moves.length||solved)}${btn('reset',solved?'Noch einmal':'Neustart','kn-active')}</div>
     ${!solved?`<h3>Hilfe &amp; Lösung</h3><div class="kn-actions">${btn('hint','Hinweis')}${btn('errors','Fehler zeigen')}${btn('step','Nächster Schritt')}${btn('show','Lösung anzeigen')}</div>`:btn('show','Musterlösung ansehen')}
     ${p.id==='eight'?btn('saved',`Meine Sammlung · ${s.collection.length}/12`,'',!s.collection.length):''}`;
 }
 function game(){
   const moves=demo?demo.list[demo.index].slice(0,demo.step):s.moves;
   const pos=R.position(p,moves);
   return `<div class="kn-game"><div class="kn-heading box"><h2>${p.title}</h2><p>${p.task}</p></div>
    <div class="kn-frame">${demo?'<b class="kn-demo">'+(demo.own?'Meine Sammlung':'Musterlösung')+'</b>':''}${board(pos)}</div><aside class="kn-side box">${!demo&&p.count?'<p>Freies Feld antippen zum Setzen, Figur antippen zum Entfernen.</p>':''}${controls(pos)}</aside></div>`;
 }
 function render(){
   if(!ready)return;
   const focus=root.contains(document.activeElement)?document.activeElement.dataset.kn:null;
   root.innerHTML=nav()+(p?game():overview())+'<div class="kn-footer"><span role="status" class="kn-sync"></span>'+btn('retry','Erneut versuchen')+'</div><dialog aria-labelledby="kn-title"></dialog>';
   store.status();
   if(focus&&/^[a-z0-9-]+$/.test(focus))$(`[data-kn="${focus}"]`)?.focus({preventScroll:true});
 }
 function dialog(title,content,confirm='',label=''){
   if(playback){stopPlay();render();}
   const d=$('dialog');
   d.innerHTML=`<h2 id="kn-title">${title}</h2>${content}<div class="kn-actions">${btn('cancel',confirm==='example'?'Weiterknobeln':confirm?'Abbrechen':'Schließen')}${confirm?btn(confirm,label,'kn-active'):''}</div>`;
   d.showModal();
 }
 function settings(){
   const prefs=HammerschachPreferences;
   const select=(key,label,items)=>`<label>${label}<select data-setting="${key}">${items.filter(v=>prefs.normalize({[key]:v.id})[key]===v.id).map(v=>`<option value="${v.id}" ${prefs.get(key)===v.id?'selected':''}>${v.name}</option>`).join('')}</select></label>`;
   dialog('Brett-Design &amp; Figuren',select('board','Schachbrett',boardColorPresets)+select('pieces','Figurensatz',pieceSetPresets)+'<p>Die Auswahl gilt auch für deine anderen Gamer-Bretter.</p>');
 }

 function playSquare(a){
   if(demo||R.position(p,s.moves).solved)return;
   let m=a;
   notice='';marks=[];
   if(p.id==='swap'){
     const b=R.position(p,s.moves).board;
     if(b[R.small.indexOf(a)]!=='.'){selected=selected===a?null:a;render();return;}
     if(selected==null){notice='Wähle zuerst einen Springer.';render();return;}
     m=selected*64+a;
   }
   const moves=s.moves.concat(m),pos=R.position(p,moves);
   if(!pos||moves.length>1024){
     notice=moves.length>1024?'Bitte starte einen neuen Versuch.':p.count?'Entferne zuerst eine Figur.':'Dieser Sprung ist nicht möglich.';
     render();return;
   }
   checkpoint();
   if(!s.actions)s.attempts++;
   s.moves=moves;s.actions++;selected=null;
   if(pos.solved){
     if(s.assisted)s.helped=true;
     else{
       s.best=Math.min(s.best??Infinity,s.elapsed);
       if(p.id==='eight'){
         const key=R.signature(pos.cells);
         if(s.collection.some(row=>R.signature(row)===key))notice='Dieses Grundmuster kennst du schon.';
         else{s.collection.push(pos.cells);notice='Neues Grundmuster für deine Sammlung!';}
       }
     }
   }else if(p.count&&pos.cells.length===p.count)notice='Noch nicht gelöst. Du kannst einzelne Figuren entfernen.';
   else if(p.id==='closed'&&moves.length===64)notice='Jetzt fehlt der Sprung zum Startfeld.';
   else if(p.id==='short'&&moves.length>=R.distance)notice='Es geht kürzer! Nimm einen Sprung zurück.';
   store.save(p.id);resume();render();
 }
 function assist(action){
   checkpoint();s.assisted=true;marks=[];selected=null;
   const pos=R.position(p,s.moves);
   if(action==='hint')notice=p.hint;
   else if(action==='errors'&&p.count){
     marks=p.id==='cover'?pos.uncovered:pos.conflicts;
     notice=p.id==='cover'?`${marks.length} Felder sind noch ungedeckt.`:marks.length?'Die markierten Figuren greifen einander an.':'Keine direkten Angriffe. Das garantiert noch keine Lösung.';
   }else{
     const step=R.next(p,s.moves);
     if(step==='limit')notice='Keine Fortsetzung in der kurzen Suche gefunden. Probiere einen anderen Weg.';
     else if(step==null)notice='So ist das Ziel nicht mehr erreichbar. Gehe einen Schritt zurück.';
     else if(action==='errors')notice='Eine Fortsetzung ist möglich.';
     else{
       marks=p.id==='swap'?[step>>6,step%64]:[step];
       notice='Vorschlag: '+marks.map(R.name).join(' → ');
     }
   }
   store.save(p.id);resume();render();
 }
 function show(own){
   checkpoint();resetView();
   if(!R.position(p,s.moves).solved)s.assisted=true;
   if(!own)s.seen=true;
   store.save(p.id);
   const list=own?s.collection:R.examples(p);
   demo={own,list,index:0,step:list[0].length};render();
 }
 function advance(){
   const end=demo.list[demo.index].length;
   demo.step=Math.min(end,demo.step+1);
   if(demo.step===end)stopPlay();
   render();
 }
 function restart(){
   checkpoint();resetView();Object.assign(s,{moves:[],elapsed:0,actions:0,assisted:false});
   store.save(p.id);render();
 }
 root.addEventListener('click',event=>{
   const el=event.target.closest('button[data-kn]');
   if(!el||!ready||el.disabled)return;
   const act=el.dataset.kn;
   if(store.key!==P.owner()){enter();return;}
   if(act==='overview'||puzzles.some(t=>t.id===act))return choose(act);
   if(act.startsWith('sq-'))return playSquare(Number(act.slice(3)));
   switch(act){
     case 'cancel':$('dialog').close();render();return;
     case 'settings':return settings();
     case 'help':return dialog('So geht’s',`<p>Tippe zum Setzen oder Entfernen auf ein Feld. Bei einer Springerreise wählst du zuerst den Start, dann die Sprungziele. Beim Tausch wählst du vor jedem Sprung die Figur.</p>
       <p>Die Uhr läuft ab der ersten Brettaktion. Übersicht und Lösungsvorschau pausieren sie. Zurück nimmt eine Aktion zurück, Neustart beginnt einen neuen Versuch.</p>
       <p>Hinweis, Fehlerprüfung, nächster Schritt und Lösungsvorschau zählen als Hilfe. Nur eigene Lösungen ohne Hilfe im aktuellen Versuch bringen Bestzeiten und neue Damenmuster. Eine Vorschau allein löst kein Rätsel.</p>
       <p>${store.guest?'Deine Fortschritte bleiben in diesem Browser, bis du dessen Daten löschst. Nach der Anmeldung kannst du sie in der Übersicht ins Konto kopieren.':'Deine Fortschritte werden lokal und bei bestehender Verbindung im Konto gespeichert.'}</p>`);
     case 'retry':{
       if(store.guest)return;
       const id=p?.id;
       checkpoint();
       enter().then(()=>{if(ready&&id)choose(id);});
       return;
     }
     case 'adopt':return dialog('Gastfortschritt übernehmen?', '<p>Kopiere die Gastdaten dieses Browsers in dein Konto. Deine laufenden Versuche im Konto bleiben erhalten. Bestzeiten und Sammlungen werden zusammengeführt. Die Gastdaten bleiben auf diesem Gerät.</p>','import','Übernehmen');
     case 'import':store.adopt();adopted=true;render();return;
     case 'undo':checkpoint();resetView();s.moves.pop();s.actions++;store.save(p.id);resume();render();return;
     case 'reset':if(s.moves.length&&!R.position(p,s.moves).solved)return dialog('Versuch neu starten?','<p>Die aktuelle Stellung geht verloren. Erfolge und Bestzeiten bleiben erhalten.</p>','restart','Neustart');return restart();
     case 'restart':return restart();
     case 'step':case 'errors':case 'hint':return assist(act);
     case 'show':if(R.position(p,s.moves).solved)return show(false);return dialog('Schon aufgegeben? 😏','<p>Vielleicht fehlt dir nur noch eine Idee! Die Vorschau lässt dein Brett unverändert und zählt bei einem offenen Versuch als Hilfe.</p>','example','Lösung anzeigen');
     case 'example':return show(false);
     case 'saved':return show(true);
     case 'back':resetView();resume();render();return;
     case 'more':stopPlay();demo.index=(demo.index+1)%demo.list.length;demo.step=demo.list[demo.index].length;break;
     case 'prev':stopPlay();demo.step=Math.max(0,demo.step-1);break;
     case 'next':stopPlay();advance();return;
     case 'play':
       if(playback)stopPlay();
       else{if(demo.step===demo.list[demo.index].length)demo.step=0;playback=setInterval(advance,700);}
       break;
   }
   render();
 });
 root.addEventListener('change',e=>{
   const key=e.target.dataset.setting;
   if(['pieces','board'].includes(key))HammerschachPreferences.set(key,e.target.value);
 });
 root.addEventListener('close',e=>{if(ready&&e.target.tagName==='DIALOG')render();},true);
 document.addEventListener('click',e=>{
   if(ready)root.querySelectorAll('details[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});
 });
 document.addEventListener('keydown',e=>{if(ready&&e.key==='Escape')root.querySelectorAll('details[open]').forEach(d=>d.open=false);});
 window.addEventListener('hammerschach:auth-change',()=>{if(knobelToolActive&&store?.key!==P.owner())enter();});
 window.addEventListener('hammerschach:preferences',()=>{
   if(!ready)return;
   if($('dialog')?.open){
     if(p)$('.kn-frame').innerHTML=board(R.position(p,demo?demo.list[demo.index].slice(0,demo.step):s.moves));
     else $('.kn-cards').innerHTML=new DOMParser().parseFromString(overview(),'text/html').querySelector('.kn-cards').innerHTML;
   }else render();
 });
 function pause(){if(ready){checkpoint();store.flush();if(playback){stopPlay();render();}}}
 window.addEventListener('pagehide',pause);
 window.addEventListener('pageshow',resume);
 window.addEventListener('online',()=>{if(ready)store.flush();});
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 knobelToolBtn.addEventListener('click',()=>openEmbeddedToolFromCurrentContext('knobeln'));
 return active=>{
   if(active===knobelToolActive)return;
   knobelToolActive=active;
   knobelToolView.hidden=!active;
   document.documentElement.classList.toggle('knobel-tool-active',active);
   if(active)enter();else leave();
 };

})();
