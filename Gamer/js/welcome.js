'use strict';

(() => {
  const filmTitle = 'Hammerschach Gamer Vorstellung';
  const defaults = {
    title:'Herzlich willkommen beim Hammerschach-Gamer!',
    body:`Schön, dass du da bist! In zehn Minuten zeigen wir dir, wo du spielen, trainieren und deine Partien analysieren kannst.
Viel Spaß beim Entdecken wünscht dir Familie Lipske.`,
    button:'Überspringen'
  };

  // Auch beim Speichern der Anzeigeoptionen wurden bisher die Standardtexte mitgespeichert.
  const previousBody = `Schön, dass du den Weg zu uns gefunden hast!

Wir haben uns in unserer Freizeit mal ein klein wenig mit der künstlichen Intelligenz unterhalten … und irgendwie ist dabei eine komplette Schachplattform entstanden. 🤣

Ob Anfänger, Wiedereinsteiger, Gelegenheitsspieler oder erfahrener Vereinsspieler – bei uns ist jeder herzlich willkommen!

Entdecke die Möglichkeiten des Gamers
♟️ Spielen – gegen andere Menschen, mit oder ohne Zeitdruck.
🎯 Trainieren – mit Schachtrainer und wöchentlichen Schachaufgaben.
🔍 Analysieren – aus deinen eigenen Partien lernen.
🏆 Mitmachen – bei unseren Schachturnieren.
📺 Zuschauen – interessante Videos im Gamer-TV.
📖 Entdecken – unsere vielfältige Schachwelt kennenlernen.

Vieles kannst du bereits ohne Anmeldung ausprobieren. Schau dich einfach in aller Ruhe um.

Bei uns steht die Freude am Schach im Mittelpunkt – unabhängig von deiner Spielstärke.

Viel Spaß beim Entdecken wünscht dir
Familie Lipske`;
  const key = 'hammerschach.welcome.seen';
  const $ = id => document.getElementById(id);
  async function api(options){
    const {config} = await authApi('/api/welcome',options);
    const result = {...defaults,...config};
    if(result.body.replace(/\r\n/g,'\n')===previousBody) result.body = defaults.body;
    if(result.button==='😊 Gamer entdecken') result.button = defaults.button;
    return result;
  }
  const adminUser = () => onlineAuthToken && onlineAuthUser?.isAdmin && onlineAuthUser.username?.toLowerCase()==='andili';
  function dialog(name,html){
    const node = document.createElement('dialog');
    node.className = 'welcome-dialog '+name;
    node.setAttribute('aria-labelledby',name+'Title');
    node.innerHTML = html;
    node.querySelector('[data-close]').onclick = () => node.close();
    node.addEventListener('keydown',event => event.stopPropagation());
    document.body.append(node);
    return node;
  }
  const popup = dialog('welcomeCard',`
    <header><img src="Gamer-Logo.png" width="56" height="56" alt=""><h2 id="welcomeCardTitle"></h2>
      <button type="button" class="button-flat" data-close aria-label="Schließen">×</button></header>
    <div class="welcome-content" tabindex="0" autofocus>
      <div class="welcome-copy"></div>
      <div class="welcome-film">
        <button type="button" class="welcome-poster" aria-label="YouTube-Video laden – Hammerschach Gamer Vorstellung, 10 Minuten" aria-describedby="welcomePrivacy">
          <img src="assets/gamer-vorstellung.jpg" width="960" height="540" alt="">
          <span class="welcome-duration" aria-hidden="true">10:00</span>
          <span class="welcome-load">YouTube-Video laden</span>
        </button>
      </div>
      <small id="welcomePrivacy">Erst beim Laden erhält YouTube deine IP-Adresse.</small>
      <small class="welcome-fallback" hidden><a href="https://www.youtube.com/watch?v=m7NgQBtoynA" target="_blank" rel="noopener noreferrer">Film direkt auf YouTube öffnen ↗</a></small>
    </div>
    <footer><small>Kostenlos. Werbefrei. Einfach Schach erleben.</small><button type="button"></button></footer>`);
  const content = popup.querySelector('.welcome-content');
  const copy = popup.querySelector('.welcome-copy');
  const film = popup.querySelector('.welcome-film');
  const poster = popup.querySelector('.welcome-poster');
  const privacy = $('welcomePrivacy');
  const fallback = popup.querySelector('.welcome-fallback');
  poster.onclick = () => {
    const player = document.createElement('iframe');
    player.title = filmTitle;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allow = 'encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.src = 'https://www.youtube-nocookie.com/embed/m7NgQBtoynA?si=Q4Dc-JpAKGKgyyxb&playsinline=1';
    film.replaceChildren(player);
    privacy.hidden = true;
    fallback.hidden = false;
    player.focus({preventScroll:true});
    film.scrollIntoView({block:'nearest'});
  };
  const enter = popup.querySelector('footer button');
  enter.onclick = () => popup.close();
  let automaticVersion = 0;
  popup.onclose = () => {
    film.replaceChildren(poster);
    privacy.hidden = false;
    fallback.hidden = true;
    if(automaticVersion){
      try { localStorage.setItem(key,String(automaticVersion)); } catch {}
      automaticVersion = 0;
    }
  };
  function show(config,automatic=false){
    if(popup.open) return;
    automaticVersion = automatic ? config.version : 0;
    $('welcomeCardTitle').textContent = config.title;
    enter.textContent = config.button;
    copy.replaceChildren();
    for(const block of config.body.split(/\n\s*\n/).filter(Boolean)){
      const p = document.createElement('p');
      for(const line of block.split('\n')){
        const row = document.createElement('span');
        const match = line.match(/^(\S+) (.+?) – (.+)$/u);
        if(match && /^\p{Extended_Pictographic}/u.test(line)){
          const icon = document.createElement('span'), label = document.createElement('strong');
          row.className = 'welcome-item';
          icon.textContent = match[1];
          label.textContent = match[2];
          row.append(icon,label,' – '+match[3]);
        } else {
          row.textContent = line;
          if(line==='Familie Lipske' || line==='Entdecke die Möglichkeiten des Gamers') row.className='welcome-emphasis';
        }
        p.append(row);
      }
      copy.append(p);
    }
    popup.showModal();
    content.scrollTop = 0;
  }
  let manual = false;
  // Eine bereits begonnene Aktion hat Vorrang vor der automatischen Begrüßung.
  const skip = () => { manual = true; };
  window.addEventListener('pointerdown',skip,{once:true,capture:true});
  window.addEventListener('keydown',skip,{once:true,capture:true});
  $('welcomeOpenBtn').onclick = async () => {
    manual = true;
    closeInfoMenu();
    try { show(await api()); } catch { show(defaults); }
  };

  $('gamerIntroOpenBtn').onclick = () => {
    manual = true;
    closeInfoMenu();
    show({title:filmTitle,body:'',button:'Schließen'});
  };

  function visitor(){
    const root = document.documentElement.classList;
    return !initialVerifyEmailToken && !initialResetPasswordToken && !initialAccountRecoveryToken &&
      !initialDailyInvitationRoomId && !initialRematchOfferId && !initialFirstStepsRequested &&
      !manual && !document.hidden && !onlineAuthToken && !onlineAuthUser &&
      isAnonymousVisitorStartView() && root.contains('visitor-start-view') &&
      !$('memberLobby').hidden && !embeddedToolActive() && !root.contains('local-game-open') &&
      !root.contains('hsc08-active') && !Array.from(document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"]'))
        .some(node => node.getClientRects().length && getComputedStyle(node).visibility!=='hidden');
  }
  async function greet(){
    if(!visitor()) return;
    try {
      const config = await api();
      if(!config.enabled || !visitor()) return;
      try { if(Number(localStorage.getItem(key))>=config.version) return; } catch {}
      show(config,true);
    } catch { /* Bei einem Ausfall bleibt die Startseite frei. */ }
  }
  window.addEventListener('load',()=>{
    const start = () => initialAuthRefreshPromise.then(() => setTimeout(greet,350), () => {});
    if(document.hidden) document.addEventListener('visibilitychange',start,{once:true});
    else start();
  });

  const editor = dialog('aktuell-admin',`
    <header><h3 id="aktuell-adminTitle">Willkommensfenster</h3>
      <button class="button-flat" type="button" data-close aria-label="Schließen">×</button></header>
    <form hidden><fieldset>
      <label><input type="checkbox" name="enabled"> Automatisch auf der Besucherseite anzeigen</label>
      <label>Überschrift<input name="heading" required maxlength="120"></label>
      <label>Begrüßungstext<textarea name="copy" rows="10" required maxlength="4000"></textarea></label>
      <label>Schaltfläche<input name="caption" required maxlength="50"></label>
      <label><input name="repeat" type="checkbox"> Für alle Besucher erneut anzeigen</label>
      <small>Gilt einmalig beim Speichern. Die Live-Vorschau verändert keinen Besucherstatus.</small>
    </fieldset>
    <div class="aktuell-actions"><button type="button" data-preview>👁️ Live-Vorschau</button>
      <button type="submit">Speichern</button><button type="button" data-reset>Zurücksetzen</button></div>
    </form><p role="status"></p>`);
  const form = editor.querySelector('form'), f = form.elements;
  const status = text => editor.querySelector('[role=status]').textContent = text;
  let revision, ticket = 0;
  function fill(config){
    f.heading.value = config.title;
    f.copy.value = config.body;
    f.caption.value = config.button;
  }
  function draft(){
    for(const field of [f.heading,f.copy,f.caption]){
      field.setCustomValidity(field.value.trim() ? '' : 'Bitte einen Text eingeben.');
    }
    if(!form.reportValidity()) return;
    return {title:f.heading.value.trim(),body:f.copy.value.trim(),button:f.caption.value.trim(),
      enabled:f.enabled.checked,repeat:f.repeat.checked,revision};
  }
  form.oninput = event => { event.target.setCustomValidity(''); status(''); };
  f.enabled.onchange = () => {
    f.repeat.disabled = !f.enabled.checked;
    if(f.repeat.disabled) f.repeat.checked = false;
  };
  editor.onclose = () => { ticket++; };
  const adminButton = $('welcomeAdminOpen');
  function syncAdmin(){
    adminButton.hidden = !adminUser();
    if(!adminUser() && editor.open){ popup.close(); editor.close(); }
  }
  window.addEventListener('hammerschach:auth-change',syncAdmin);
  new MutationObserver(syncAdmin).observe($('adminOverviewBackdrop'),{attributes:true,attributeFilter:['hidden']});
  syncAdmin();
  adminButton.onclick = async () => {
    if(!adminUser()) return;
    const id = ++ticket;
    form.hidden = true;
    status('Einstellungen werden geladen …');
    editor.showModal();
    try {
      const config = await api();
      if(id!==ticket || !adminUser()) return;
      revision = config.revision;
      fill(config);
      f.enabled.checked = config.enabled;
      f.repeat.checked = false;
      f.enabled.onchange();
      form.hidden = false;
      status('');
    } catch(error){ if(id===ticket) status(error.message); }
  };
  form.querySelector('[data-preview]').onclick = () => {
    const config = draft();
    if(config) show(config);
  };
  form.querySelector('[data-reset]').onclick = () => {
    fill(defaults);
    f.repeat.checked = false;
    status('Standardtexte geladen. Erst Speichern übernimmt sie.');
  };
  form.noValidate = true;
  form.onsubmit = async event => {
    event.preventDefault();
    const data = draft();
    if(!data || !adminUser()) return;
    const id = ticket;
    form.inert = true;
    status('Wird gespeichert …');
    try {
      const saved = await api({method:'POST',body:JSON.stringify(data)});
      if(id!==ticket) return;
      revision = saved.revision;
      f.repeat.checked = false;
      status(data.repeat?'Gespeichert. Die Begrüßung erscheint beim nächsten Besuch erneut.':'Gespeichert.');
    } catch(error){ if(id===ticket) status(error.message); }
    finally { form.inert = false; }
  };
})();
