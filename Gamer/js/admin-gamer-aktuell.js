'use strict';

// Both editorial dialogs use the same area list, contents and archive search.
function createGamerTargetPicker(root,valid,status,warning){
  const api=GamerAktuell.api;
  const el=sel=>root.querySelector(sel);
  const f=Object.fromEntries(['area','content','game','search','url'].map(name=>[name,el('[name="'+name+'"]')]));
  let areas=[],ticket=0,gameTicket=0,loading=false,gamesLoading=false,choiceFailed=false,gameFailed=false,offset=0,searchTimer;
  function setAreas(list,...extra){
    areas=list;
    f.area.replaceChildren(new Option('Kein Linkziel','none'),...areas.map(a=>new Option(a.label+(a.members?' · Mitglieder':''),a.id)),new Option('Manuelles internes Linkziel','manual'),...extra);
  }
  function showGames(show) {
    root.querySelectorAll('[data-game]').forEach(n=>n.hidden=!show);
    el('[data-more]').hidden=true;
  }
  async function loadGames(selected='',append=false) {
    const current=++gameTicket;
    gamesLoading=false;gameFailed=false;clearTimeout(searchTimer);
    const archive=f.area.value==='archive' && f.content.value;
    showGames(!!archive);
    if(!append) {offset=0;f.game.replaceChildren(new Option('Archiv öffnen',''));}
    if(!archive){warning();return;}
    gamesLoading=true;warning();
    try {
      const result=await api({mode:'manage',area:'archive',archive,q:f.search.value,offset});
      if(!valid()||current!==gameTicket)return;
      for(const row of result.items) if(!Array.from(f.game.options).some(o=>o.value===row.id))f.game.add(new Option(row.label,row.id));
      offset+=result.items.length;el('[data-more]').hidden=offset>=result.total;
      if(selected) {
        if(!Array.from(f.game.options).some(o=>o.value===selected)) f.game.add(new Option('Gespeicherte Partie · '+selected,selected));
        f.game.value=selected;
      }
    } catch(error){if(valid()&&current===gameTicket){gameFailed=true;status(error.message+' Bitte das Archiv erneut auswählen.');}}
    finally{if(current===gameTicket){gamesLoading=false;warning();}}
  }
  async function choices(content='',game='') {
    const generation=++ticket;
    ++gameTicket;gamesLoading=false;gameFailed=false;choiceFailed=false;loading=false;clearTimeout(searchTimer);
    const area=f.area.value,hasContents=areas.find(a=>a.id===area)?.contents;
    const external=el('[data-external]');
    if(external){external.hidden=area!=='external';external.querySelector('input').disabled=external.hidden;}
    showGames(false);el('[data-manual]').hidden=area!=='manual';f.url.required=area==='manual';
    el('[data-content]').hidden=!hasContents;f.content.replaceChildren(new Option('Übersicht öffnen',''));
    f.game.replaceChildren();f.search.value='';warning();
    if(!hasContents)return;
    loading=true;warning();
    try {
      const result=await api({mode:'manage',area});
      if(!valid()||generation!==ticket)return;
      for(const n of result.items) f.content.add(new Option(n.label+(n.available?'':' · nicht veröffentlicht'),n.id));
      if(content && !result.items.some(n=>n.id===content))f.content.add(new Option('Nicht mehr verfügbar · '+content,content));
      f.content.value=content;
      await loadGames(game);
    } catch(error){
      if(valid()&&generation===ticket){choiceFailed=true;status(error.message+' Bitte den Bereich erneut auswählen.');if(content)f.content.add(new Option('Gespeichertes Ziel',content,true,true));}
    }
    finally{if(generation===ticket){loading=false;warning();}}
  }
  el('[data-more]').onclick=()=>loadGames(f.game.value,true);
  f.area.onchange=()=>choices();f.content.onchange=()=>loadGames();
  f.search.oninput=()=>{clearTimeout(searchTimer);++gameTicket;gamesLoading=true;warning();searchTimer=setTimeout(()=>loadGames(),250);};
  return {setAreas,choices,blocked:()=>loading||gamesLoading||choiceFailed||gameFailed,
    cancel(){++ticket;++gameTicket;clearTimeout(searchTimer);loading=gamesLoading=choiceFailed=gameFailed=false;}};
}

(() => {
  const {api,strip,navigate,refresh}=GamerAktuell;
  const dialog=document.createElement('dialog');
  dialog.className='aktuell-admin';dialog.setAttribute('aria-labelledby','aktuellTitle');
  dialog.innerHTML=`
    <header><h3 id="aktuellTitle">Gamer-Aktuell</h3><button type="button" class="button-flat" data-close aria-label="Schließen">×</button></header>
    <p role="status"></p><div data-body hidden>
    <form data-settings><fieldset><legend>Freischaltung und Wechsel</legend>
      <div class="aktuell-fields"><label><input name="enabled" type="checkbox"> Öffentlich eingeschaltet</label>
      <label>Wechselintervall in Sekunden<input name="interval" type="number" min="3" max="120" required></label></div>
      <button>Einstellungen speichern</button></fieldset></form>
    <fieldset><legend>Andili-Vorschau</legend><div class="aktuell-actions">
      <button type="button" data-preview="start">Startseite testen</button>
      <button type="button" data-preview="lobby">Lobby testen</button></div>
      <label><input type="checkbox" data-preview-live> Vorschau auch in meiner Lobby anzeigen</label>
      <p data-preview-note></p><div class="gamer-aktuell" data-preview-strip hidden></div></fieldset>
    <h4>Meldungen</h4><div class="aktuell-list"></div>
    <button type="button" data-new>＋ Neue Meldung</button>
    <form data-editor hidden><fieldset><legend data-title></legend>
      <label>Meldungstext<input name="text" maxlength="140" required></label>
      <div class="aktuell-fields">
      <label>Anzeigeort<select name="surface"><option value="both">Startseite und Lobby</option><option value="start">Startseite</option><option value="lobby">Lobby</option></select></label>
      <label>Reihenfolge<input type="number" name="position" min="0" max="9999" required></label>
      <label>Gamer-Bereich<select name="area"></select></label>
      <label data-content>Inhalt<select name="content"></select></label>
      <label data-manual>Interne Gamer-Adresse<input name="url" maxlength="1000" placeholder="z. B. Trainer/ oder #ziel=webapp"></label>
      <label data-game>Partie suchen<input name="search" type="search" placeholder="Spieler, Turnier oder Datum"></label>
      <label data-game>Archivpartie<select name="game"></select></label>
      <button data-more type="button" hidden>Weitere Partien laden</button>
      <label>Gültig ab · Ortszeit<input name="start" type="datetime-local"></label>
      <label>Gültig bis · Ortszeit<input name="end" type="datetime-local"></label>
      <label><input type="checkbox" name="active"> Meldung aktiviert</label></div>
      <p data-warning role="alert"></p>
      <div class="aktuell-actions"><button data-save>Meldung speichern</button>
      <button type="button" data-delete>Meldung löschen</button></div></fieldset></form></div>`;
  document.body.append(dialog);
  const el=sel=>dialog.querySelector(sel);
  const form=el('[data-editor]'), settings=el('[data-settings]'), f=form.elements,body=el('[data-body]');
  let config,editing='',identity='',busy=false,previewSurface='',previewTicket=0;
  const valid=()=>dialog.open && onlineAuthUser?.isAdmin && identity===onlineAuthToken;
  const status=text=>el('[role=status]').textContent=text;
  function localDate(value) {
    if(!value) return '';
    const d=new Date(value);
    return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  }
  function warning() {
    const member=config?.areas.find(a=>a.id===f.area.value)?.members && f.surface.value!=='lobby';
    el('[data-warning]').textContent=member?'Dieser Bereich ist nur in der Mitglieder-Lobby zugänglich.':'';
    el('[data-save]').disabled=busy||picker.blocked()||member;
  }
  const picker=createGamerTargetPicker(form,valid,status,warning);
  function edit(entry) {
    form.hidden=false;editing=entry?.id||'';
    const base=entry||{text:'',surface:'both',position:Math.min(9999,(config.entries.at(-1)?.position||0)+10),area:'none',active:false};
    for(const name of ['text','surface','position','area','url']) f[name].value=base[name]|| (name==='position'?0:'');
    f.active.checked=base.active;f.start.value=localDate(base.start);f.end.value=localDate(base.end);
    el('[data-title]').textContent=editing?'Meldung bearbeiten':'Neue Meldung';
    el('[data-delete]').hidden=!editing;
    picker.choices(base.content,base.game);
    status(base.issue||'');f.text.focus();
  }
  const preview=strip(el('[data-preview-strip]'),async entry=>{
    const surface=previewSurface;
    try{
      const data=await api({mode:'preview',surface});
      if(!valid()||surface!==previewSurface) return;
      const current=data.items.find(n=>n.id===entry.id);
      if(!current?.action){status('Ziel ist nicht mehr verfügbar.');return;}
      dialog.close();closeAdminOverview(false);navigate(current.action);
    }catch(error){status(error.message);}
  });
  async function showPreview(surface) {
    const version=++previewTicket;previewSurface=surface;preview.clear();
    try {
      const data=await api({mode:'preview',surface});
      if(!valid() || version!==previewTicket)return;
      preview.update(data);el('[data-preview-note]').textContent=(surface==='start'?'Besucher-Startseite':'Andilis Lobby')+' · '+data.items.length+' gültige Meldung(en)';
    } catch(error){if(valid()&&version===previewTicket)status(error.message);}
  }
  async function load() {
    const data=await api({mode:'manage'});
    if(!valid())return;
    config=data;el('[data-preview-live]').checked=GamerAktuell.previewActive();settings.elements.enabled.checked=data.enabled;settings.elements.interval.value=data.interval;
    picker.setAreas(data.areas);
    const list=el('.aktuell-list');list.replaceChildren();
    for(const e of data.entries) {
      const b=document.createElement('button');b.type='button';b.className='button-flat';
      b.textContent=e.position+' · '+(e.active?'Aktiv':'Aus')+' · '+e.text+(e.issue?' — '+e.issue:'');
      b.onclick=()=>edit(e);list.append(b);
    }
    if(!list.children.length)list.textContent='Noch keine Meldungen angelegt.';
    form.hidden=true;body.hidden=false;preview.clear();previewSurface='';++previewTicket;
    el('[data-preview-note]').textContent='';
  }
  async function save(change) {
    if(busy||!valid())return;
    busy=true;body.inert=true;status('Wird gespeichert …');
    try{
      await api({mode:'manage'},{method:'POST',body:JSON.stringify({...change,revision:config.revision})});
      if(!valid())return;
      picker.cancel();await load();refresh();status('Gespeichert.');
    } catch(error){if(valid())status(error.message);}
    finally{busy=false;body.inert=false;warning();}
  }
  el('[data-preview-live]').onchange=e=>GamerAktuell.previewLobby(e.target.checked);
  el('[data-close]').onclick=()=>dialog.close();
  el('[data-new]').onclick=()=>edit(null);
  el('[data-delete]').onclick=()=>{if(editing && confirm('Diese Gamer-Aktuell-Meldung löschen?'))save({action:'delete',id:editing});};
  f.surface.onchange=warning;
  settings.onsubmit=e=>{e.preventDefault();save({action:'settings',enabled:settings.elements.enabled.checked,interval:settings.elements.interval.valueAsNumber});};
  form.onsubmit=e=>{
    e.preventDefault();if(picker.blocked())return;
    const iso=name=>f[name].value?new Date(f[name].value).toISOString():'';
    save({action:'save',entry:{id:editing,text:f.text.value,active:f.active.checked,position:f.position.valueAsNumber,surface:f.surface.value,area:f.area.value,content:f.content.value,game:f.game.value,url:f.url.value,start:iso('start'),end:iso('end')}});
  };
  dialog.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>showPreview(b.dataset.preview));
  dialog.addEventListener('close',()=>{picker.cancel();++previewTicket;preview.clear();identity='';config=null;body.hidden=true;});
  document.getElementById('aktuellAdminOpen').onclick=async()=>{
    if(!onlineAuthUser?.isAdmin || onlineAuthUser.username?.toLowerCase()!=='andili')return;
    identity=onlineAuthToken;body.hidden=true;dialog.showModal();status('Verwaltung wird geladen …');
    try {await load();if(valid())status('');} catch(error){if(valid())status(error.message);}
  };
  window.addEventListener('hammerschach:auth-change',()=>{if(dialog.open&&!valid())dialog.close();});
})();
