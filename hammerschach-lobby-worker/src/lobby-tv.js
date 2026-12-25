// One shared selection. Public reads never contact YouTube or expose the source settings.
const key = 'lobby_tv_current_v1';
const defaults = {enabled:false, type:'channel', source:'@Schachakte', interval:'daily', slot:'', revision:0};
class SelectionError extends Error {}

function settings(input, helpers) {
  const {enabled,type,interval,slot} = input;
  if (typeof enabled !== 'boolean' || !['channel','playlist'].includes(type) ||
      !['daily','weekly','manual'].includes(interval) || !['','tv1','tv2','tv3'].includes(slot)) return null;
  let raw = String(input.source || '').trim();
  if (!raw || raw.length > 1024) return null;
  if (/[/?]/.test(raw)) {
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
      if (!/^(?:(?:www|m|music)\.)?youtube\.com$|^youtu\.be$/i.test(url.hostname)) return null;
      raw = type === 'playlist' ? url.searchParams.get('list') || '' : decodeURIComponent(url.pathname);
      if (type === 'channel') raw = raw.match(/^\/(?:channel\/(UC[\w-]{22})|(@[^/]+))(?:\/|$)/)?.slice(1).find(Boolean) || '';
    } catch { return null; }
  }
  const source = type === 'playlist' ? helpers.cleanYoutubePlaylistId(raw) : helpers.cleanYoutubeChannelReference(raw);
  if (!source || (type === 'playlist' && /^UC[\w-]{22}$/.test(source))) return null;
  return {enabled,type,source,interval,slot};
}

async function youtube(env, resource, params) {
  if (!env.YOUTUBE_API_KEY) throw new SelectionError('Im Lobby-Worker fehlt das Secret YOUTUBE_API_KEY.');
  const query = new URLSearchParams({...params,key:env.YOUTUBE_API_KEY});
  const stage = {channels:'Kanal',playlistItems:'Videoliste',videos:'Videodetails'}[resource];
  const signal = AbortSignal.timeout(12000);
  let response, data;
  try {
    // Older Workers reject redirect:'error' before sending. Never forward the key on a redirect.
    response = await fetch('https://www.googleapis.com/youtube/v3/' + resource + '?' + query,
      {signal,redirect:'manual'});
    if (response.status >= 300 && response.status < 400) {
      throw new SelectionError('YouTube-API (' + stage + ') – Weiterleitung abgelehnt (HTTP ' + response.status + ').');
    }
    if (!response.ok) throw new SelectionError('YouTube-API (' + stage + ') – HTTP ' + response.status + '. Bitte Quelle und API-Zugang prüfen.');
    data = await response.json();
  } catch (error) {
    if (error instanceof SelectionError) throw error;
    // Do not surface raw fetch exceptions, which may contain the API key.
    const reason = signal.aborted ? 'Zeitüberschreitung nach 12 Sekunden.' :
      error instanceof SyntaxError ? 'Antwort ist kein gültiges JSON.' :
      'Der Worker konnte die API-Anfrage nicht abschließen.';
    throw new SelectionError('YouTube-API (' + stage + ') – ' + reason);
  }
  if (!Array.isArray(data?.items)) throw new SelectionError('YouTube-API (' + stage + ') – ungültige Liste.');
  return data;
}

function regular(video) {
  const {snippet,contentDetails:details,status,player} = video;
  if (!/^[\w-]{11}$/.test(video.id) || !snippet?.title || !(Date.parse(snippet.publishedAt) <= Date.now()) ||
      snippet.liveBroadcastContent !== 'none' || video.liveStreamingDetails || status?.privacyStatus !== 'public' ||
      status.embeddable !== true || details?.contentRating?.ytRating === 'ytAgeRestricted') return false;
  const region = details?.regionRestriction;
  if (region?.blocked?.includes('DE') || (region?.allowed && !region.allowed.includes('DE'))) return false;
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(details?.duration);
  if (!match) return false;
  const seconds = (match[1]||0)*86400 + (match[2]||0)*3600 + (match[3]||0)*60 + Number(match[4]||0);
  // Public video metadata has no isShort flag. Keep short clips only with known landscape dimensions.
  return seconds > 180 || (seconds > 0 && Number(player?.embedWidth) > Number(player?.embedHeight) && Number(player.embedHeight)>0);
}

export async function newestVideo(env, config) {
  let playlistId = config.source;
  if (config.type === 'channel') {
    const channel = await youtube(env,'channels',{part:'contentDetails',fields:'items(contentDetails/relatedPlaylists/uploads)',
      ...(config.source.startsWith('@') ? {forHandle:config.source} : {id:config.source})});
    playlistId = channel.items[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!playlistId) throw new SelectionError('Kein YouTube-Kanal mit dieser Kennung gefunden.');
  }
  // An editorial playlist can be reordered arbitrarily. Scan every page before accepting a result.
  let pageToken = '', best = null;
  const tokens = new Set();
  do {
    if (tokens.has(pageToken)) throw new SelectionError('YouTube hat dieselbe Seite mehrfach geliefert.');
    tokens.add(pageToken);
    const page = await youtube(env,'playlistItems',{playlistId,part:'contentDetails',maxResults:50,
      fields:'nextPageToken,items(contentDetails(videoId,videoPublishedAt))',...(pageToken ? {pageToken} : {})});
    pageToken = page.nextPageToken || '';
    const ids = page.items.map(item=>item.contentDetails).filter(item=>/^[\w-]{11}$/.test(item?.videoId) &&
      (!best || !Number.isFinite(Date.parse(item.videoPublishedAt)) || Date.parse(item.videoPublishedAt)>Date.parse(best.publishedAt)))
      .map(item=>item.videoId);
    if (!ids.length) continue;
    const videos = await youtube(env,'videos',{id:ids.join(','),maxWidth:640,
      part:'snippet,status,contentDetails,player,liveStreamingDetails',
      fields:'items(id,snippet(title,channelTitle,publishedAt,liveBroadcastContent),status(privacyStatus,embeddable),contentDetails(duration,regionRestriction,contentRating),player(embedWidth,embedHeight),liveStreamingDetails)'});
    for (const video of videos.items) {
      if (!ids.includes(video.id) || !regular(video)) continue;
      const {title,channelTitle,publishedAt} = video.snippet;
      if (!best || Date.parse(publishedAt)>Date.parse(best.publishedAt)) best={id:video.id,title,channelTitle,publishedAt};
    }
    // A channel's uploads list is newest first, unlike a manually arranged playlist.
    if (config.type === 'channel' && best) break;
  } while (pageToken);
  if (!best) throw new SelectionError('Kein öffentliches, einbettbares reguläres Video gefunden.');
  return best;
}

async function read(env, helpers) {
  const record = await helpers.readAdminSetting(env,key);
  return record ? JSON.parse(record.value) : {...defaults};
}

async function commit(env, state, actor) {
  const previous = state.revision;
  const next = {...state,revision:previous+1};
  const values = [JSON.stringify(next),new Date().toISOString(),actor,key];
  // Never let an older scheduled response overwrite a concurrent change in the Regie.
  const result = previous === 0
    ? await env.DB.prepare('INSERT OR IGNORE INTO admin_settings(setting_value,updated_at,updated_by,setting_key) VALUES (?,?,?,?)').bind(...values).run()
    : await env.DB.prepare("UPDATE admin_settings SET setting_value=?, updated_at=?, updated_by=? WHERE setting_key=? AND json_extract(setting_value,'$.revision')=?").bind(...values,previous).run();
  return result.meta.changes ? next : null;
}

async function refresh(env,state) {
  const checkedAt = new Date().toISOString();
  try {
    const video = await newestVideo(env,state);
    return {...state,video,checkedAt,successAt:checkedAt,error:''};
  } catch (error) {
    return {...state,checkedAt,error:error instanceof SelectionError ? error.message : 'Interner Fehler im Lobby-Worker bei der Videoauswahl.'};
  }
}

const berlin = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit'});
export async function scheduleLobbyTv(env, time, helpers) {
  const parts = Object.fromEntries(berlin.formatToParts(new Date(time ?? Date.now())).map(p=>[p.type,p.value]));
  if (parts.hour!=='03' || parts.minute!=='00') return;
  const day = [parts.year,parts.month,parts.day].join('-');
  const state = await read(env,helpers);
  if (!state.enabled || state.interval==='manual' || state.scheduledDay===day ||
      (state.interval==='weekly' && parts.weekday!=='Mon')) return;
  const claimed = await commit(env,{...state,scheduledDay:day},'lobby-tv');
  if (claimed) await commit(env,await refresh(env,claimed),'lobby-tv');
}

async function publicView(env,state,helpers) {
  if (!state.enabled || !state.video) return {enabled:false};
  const slot = state.slot && (await helpers.loadTvConfig(env)).slots.some(s=>s.enabled && s.slotId===state.slot) ? state.slot : '';
  return {enabled:true,video:state.video,slot};
}

export async function handleLobbyTv(request,env,url,helpers) {
  const reply = (data,status=200) => helpers.json({ok:status===200,...data},{status,headers:{'Cache-Control':'no-store'}});
  if (url.pathname==='/api/lobby-tv') {
    if (request.method!=='GET') return reply({message:'Methode nicht erlaubt.'},405);
    return reply({display:await publicView(env,await read(env,helpers),helpers)});
  }
  const admin = await helpers.requireAdminSession(request,env);
  if (!admin.ok) return admin.response;
  if (admin.session.user.username?.toLowerCase()!=='andili') return reply({message:'Kein Regiezugriff.'},403);
  let state = await read(env,helpers);
  if (request.method==='POST') {
    const body = await helpers.readJsonBody(request);
    if (!body || !['refresh','save'].includes(body.action)) return reply({message:'Ungültige Anfrage.'},400);
    const conflict = () => reply({message:'Die Auswahl wurde inzwischen geändert. Bitte die Regie erneut öffnen.'},409);
    if (body.revision!==state.revision) return conflict();
    if (body.action==='refresh') state = await refresh(env,state);
    else {
      const config = settings(body,helpers);
      if (!config) return reply({message:'Bitte eine passende YouTube-Adresse, @Kanal oder ID eingeben.'},400);
      const activating = config.enabled && !state.enabled;
      const changed = config.type!==state.type || config.source!==state.source;
      state = {...state,...config};
      if (changed) state = {...state,video:null,checkedAt:null,successAt:null,error:''};
      if (state.enabled && (activating || changed || !state.video)) {
        state = await refresh(env,state);
        if (state.error && !state.video) return reply({message:state.error+' Einstellungen unverändert.'},422);
      }
    }
    state = await commit(env,state,admin.session.user.id);
    if (!state) return conflict();
  } else if (request.method!=='GET') return reply({message:'Methode nicht erlaubt.'},405);
  return reply({state,display:await publicView(env,state,helpers),apiReady:!!env.YOUTUBE_API_KEY});
}
