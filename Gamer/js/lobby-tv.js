'use strict';

window.LobbyVideo = (() => {
  const $ = id => document.getElementById(id);
  const tab = $('lobbyVideoTab'), panel = $('lobbyVideoPanel'), player = $('lobbyVideoPlayer');
  const more = $('lobbyVideoMore'), regie = $('lobbyVideoRegie'), dialog = $('lobbyVideoDialog');
  const form = $('lobbyVideoForm'), controls = form.elements, fields = form.querySelector('fieldset');
  const status = $('lobbyVideoStatus'), update = $('lobbyVideoRefresh');
  const isMember = () => !!(onlineAuthToken && onlineAuthUser);
  const canEdit = () => isMember() && onlineAuthUser.isAdmin===true && onlineAuthUser.username?.toLowerCase()==='andili';
  const date = (value,withTime=false) => new Date(value).toLocaleString('de-DE',{
    timeZone:'Europe/Berlin',dateStyle:'medium',...(withTime ? {timeStyle:'short'} : {})
  });
  let display = null, fallback, loaded = 0, pending, sequence = 0, session = 0;
  let saved, busy = false;

  function show(active) {
    panel.hidden = !active || !display;
    if (panel.hidden) {
      player.replaceChildren();
      return;
    }
    const {video,slot} = display;
    $('lobbyVideoTitle').textContent = video.title;
    $('lobbyVideoMeta').textContent = [video.channelTitle,date(video.publishedAt)].filter(Boolean).join(' · ');
    more.hidden = !slot;
    more.textContent = slot ? 'Weitere Videos ansehen · TV ' + slot.slice(-1) : '';
    if (player.firstChild?.dataset.video === video.id) return;
    const frame = document.createElement('iframe');
    frame.dataset.video = video.id;
    frame.title = video.title;
    frame.allowFullscreen = true;
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + video.id + '?playsinline=1&rel=0&autoplay=0';
    player.replaceChildren(frame);
  }

  function apply(data) {
    loaded = Date.now();
    display = data?.enabled && /^[\w-]{11}$/.test(data.video?.id) ? data : null;
    tab.hidden = !display;
    if (!panel.hidden) {
      if (!display) fallback();
      else show(true);
    }
  }

  function load() {
    if (pending || !panel.hidden || $('memberLobby').hidden || document.hidden || Date.now()-loaded<60000) return;
    const request = ++sequence;
    pending = authApi('/api/lobby-tv').then(result=>{
      if (request===sequence) apply(result.display);
    }).catch(()=>{ /* Keep the last working selection on a temporary network failure. */ })
      .finally(()=>{pending=null;});
  }
  document.addEventListener('visibilitychange',load);
  // Long-running sessions only read the cached result. Never interrupt a running clip.
  setInterval(()=>{if (panel.hidden) load();},600000);
  more.addEventListener('click',()=>{
    if (!display?.slot) return;
    if (!isMember()) return openAuthDialog('login');
    pendingTvSlot = display.slot;
    openTvToolDebounced();
    if (hammerschachTvData) selectHammerschachTvSlot(display.slot);
  });

  function syncRole() {
    regie.hidden = !canEdit();
    if (regie.hidden && (dialog.open || saved || busy)) {
      session++;
      dialog.close();
      busy = false;
      saved = null;
      form.reset();
    }
  }
  function draft() {
    return {enabled:controls.enabled.checked,type:controls.sourceType.value,source:controls.source.value.trim(),
      interval:controls.interval.value,slot:controls.slot.value};
  }
  function changed() {
    const playlist = controls.sourceType.value==='playlist';
    $('lobbySourceLabel').textContent = playlist ? 'Playlist-Adresse oder Playlist-ID' : 'Kanaladresse, @Kanal oder Kanal-ID';
    controls.source.placeholder = playlist ? 'https://www.youtube.com/playlist?list=…' : '@Schachakte';
    const dirty = saved && Object.entries(draft()).some(([k,v])=>v!==saved[k]);
    update.disabled = !!dirty;
    status.textContent = dirty ? 'Bitte vor der manuellen Aktualisierung speichern.' : '';
  }
  function populate(data) {
    saved = data.state;
    controls.enabled.checked = saved.enabled;
    controls.sourceType.value = saved.type;
    controls.source.value = saved.source;
    controls.interval.value = saved.interval;
    controls.slot.value = saved.slot;
    $('lobbyVideoCurrent').textContent = saved.video?.title || 'Noch kein Video ausgewählt';
    $('lobbyVideoLast').textContent = saved.successAt ? 'Zuletzt erfolgreich geprüft am ' + date(saved.successAt,true) + ' Uhr' : 'Noch keine erfolgreiche Prüfung';
    $('lobbyVideoError').textContent = !data.apiReady ? 'Im Lobby-Worker fehlt YOUTUBE_API_KEY.' :
      saved.error ? date(saved.checkedAt,true) + ' · ' + saved.error :
      saved.enabled && saved.slot && !data.display.slot ? 'Der gewählte TV-Sender ist deaktiviert. Der Verweis bleibt ausgeblendet.' : '';
    changed();
  }
  async function manage(action) {
    if (busy || !canEdit()) return;
    busy = true;
    const current = ++session;
    fields.disabled = true;
    $('lobbyVideoClose').disabled = action!=='load';
    status.textContent = action==='load' ? 'Einstellungen werden geladen …' : action==='save' ? 'Einstellungen werden gespeichert …' : 'YouTube wird geprüft …';
    try {
      const options = action==='load' ? {} : {method:'POST',body:JSON.stringify({action,revision:saved.revision,...draft()})};
      const data = await authApi('/api/admin/lobby-tv',options);
      if (current!==session || !canEdit()) return;
      sequence++;
      apply(data.display);
      populate(data);
      if (action==='save') status.textContent = 'Gespeichert.';
      if (action==='refresh') status.textContent = saved.error ? 'Aktualisierung fehlgeschlagen.' : 'Auswahl aktualisiert.';
    } catch (error) {
      if (current===session) status.textContent = error.message || 'Regie momentan nicht verfügbar.';
    } finally {
      if (current===session) {
        busy = false;
        fields.disabled = !saved;
        $('lobbyVideoClose').disabled = false;
      }
    }
  }
  regie.addEventListener('click',()=>{
    if (!canEdit() || busy) return;
    saved = null;
    form.reset();
    for (const id of ['lobbyVideoCurrent','lobbyVideoLast','lobbyVideoError']) $(id).textContent='';
    dialog.showModal();
    manage('load');
  });
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('cancel',event=>{if(busy && saved)event.preventDefault();});
  $('lobbyVideoClose').addEventListener('click',()=>{if(!busy || !saved) dialog.close();});
  form.addEventListener('input',changed);
  form.addEventListener('submit',event=>{event.preventDefault();if(saved)manage('save');});
  update.addEventListener('click',()=>manage('refresh'));
  return {syncRole,load,show,available:()=>!!display,onUnavailable:fn=>{fallback=fn;}};
})();
