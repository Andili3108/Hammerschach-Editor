// Official YouTube feeds; no channel-page scraping. All writes are scoped to a
// sender AND source fingerprint. Old matches remain durable across feed windows.
export const TV_AUTO_INTERVAL = 30 * 60 * 1000;
const inflight = new Map();
export async function autoSourceKey(config) {
  const value = JSON.stringify([config.slotId, (String(config.autoChannel || '').startsWith('@') ? String(config.autoChannel).normalize('NFC').toLowerCase() : String(config.autoChannel || '')), String(config.autoFilter || '').trim().normalize('NFC').toLowerCase()]);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}
export function decodeFeedText(value) {
  return String(value || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (all, entity) => {
    if(entity[0] !== '#') return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[entity] || all;
    const n = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2),16) : Number(entity.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
  });
}
export function parseYoutubeFeed(xml, channelId) {
  if(xml.length > 1000000 || !/<feed\s[^>]*xmlns=["']http:\/\/www.w3.org\/2005\/Atom["']/.test(xml) || !/<\/feed>\s*$/.test(xml) || /<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('YouTube lieferte keinen gültigen Video-Feed.');
  const tag = (s,name) => decodeFeedText((s.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+name+'>')) || [])[1]).trim();
  if(![channelId,channelId.slice(2)].includes(tag(xml,'yt:channelId'))) throw Error('Der Feed gehört nicht zum gewählten Kanal.');
  const entries = [...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)];
  if((xml.match(/<entry(?:\s|>)/g)||[]).length !== entries.length) throw Error('Unvollständiger Video-Feed.');
  return entries.map(([,entry]) => {
    const videoId=tag(entry,'yt:videoId'), title=tag(entry,'title'), published=tag(entry,'published');
    if(!/^[\w-]{11}$/.test(videoId) || !title || !Number.isFinite(Date.parse(published)) || tag(entry,'yt:channelId') !== channelId) throw Error('Ungültiger Eintrag im Video-Feed.');
    return {videoId,title:title.slice(0,500),published:new Date(published).toISOString(),channelTitle:tag(entry,'name').slice(0,150)};
  });
}
async function request(url, json=false) {
  const response=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error'});
  if(!response.ok) throw Error(`YouTube-Abruf fehlgeschlagen (HTTP ${response.status}).`);
  return json ? response.json() : response.text();
}
async function api(env, resource, params) {
  if(!env.YOUTUBE_API_KEY) throw Error('Für @Handles wird YOUTUBE_API_KEY benötigt. Alternativ eine UC-Kanal-ID eintragen.');
  return request('https://www.googleapis.com/youtube/v3/'+resource+'?'+new URLSearchParams({...params,key:env.YOUTUBE_API_KEY}),true);
}
const ready = new WeakMap();
async function ensureTables(env) {
  if(ready.has(env.DB)) return ready.get(env.DB);
  const task = env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS tv_auto_sources (source_key TEXT PRIMARY KEY, channel_id TEXT, checked_at TEXT, success_at TEXT, error TEXT, method TEXT, lock_until INTEGER NOT NULL DEFAULT 0)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS tv_auto_videos (source_key TEXT NOT NULL, video_id TEXT NOT NULL, title TEXT NOT NULL, published TEXT NOT NULL, channel_title TEXT NOT NULL, embeddable INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(source_key,video_id))`)
  ]).catch(error=>{ready.delete(env.DB);throw error;});
  ready.set(env.DB,task);
  return task;
}
async function refresh(env, config, key, force) {
  const now=Date.now(), stamp=new Date(now).toISOString();
  await env.DB.prepare('INSERT OR IGNORE INTO tv_auto_sources (source_key) VALUES (?)').bind(key).run();
  // Cross-isolate lease: viewers never trigger upstream work; simultaneous admin
  // and scheduled requests cannot race or multiply quota usage.
  const acquired=await env.DB.prepare(`UPDATE tv_auto_sources SET lock_until=? WHERE source_key=? AND lock_until<? AND (?=1 OR checked_at IS NULL OR checked_at<?)`)
    .bind(now+5*60*1000,key,now,force?1:0,new Date(now-TV_AUTO_INTERVAL).toISOString()).run();
  if(!acquired.meta?.changes) return;
  let method='feed';
  try {
    let state=await env.DB.prepare('SELECT * FROM tv_auto_sources WHERE source_key=?').bind(key).first();
    let channelId=state.channel_id;
    if(!channelId) {
      if(/^UC[\w-]{22}$/.test(config.autoChannel)) channelId=config.autoChannel;
      else channelId=(await api(env,'channels',{part:'id',forHandle:config.autoChannel})).items?.[0]?.id;
      if(!/^UC[\w-]{22}$/.test(channelId||'')) throw Error('Der YouTube-Kanal wurde nicht gefunden.');
      await env.DB.prepare('UPDATE tv_auto_sources SET channel_id=? WHERE source_key=?').bind(channelId,key).run();
    }
    let videos;
    try { videos=parseYoutubeFeed(await request('https://www.youtube.com/feeds/videos.xml?channel_id='+channelId),channelId); }
    catch(feedError) {
      if(!env.YOUTUBE_API_KEY) throw feedError;
      method='api';
      const uploads='UU'+channelId.slice(2);
      const result=await api(env,'playlistItems',{part:'snippet,contentDetails',playlistId:uploads,maxResults:'50'});
      if(!Array.isArray(result.items)) throw Error('YouTube lieferte keine gültige Upload-Liste.');
      videos=result.items.map(v=>({videoId:v.contentDetails?.videoId,title:v.snippet?.title||'',published:v.contentDetails?.videoPublishedAt||v.snippet?.publishedAt,channelTitle:v.snippet?.videoOwnerChannelTitle||''})).filter(v=>/^[\w-]{11}$/.test(v.videoId||'')&&Number.isFinite(Date.parse(v.published)));
    }
    const filter=String(config.autoFilter||'').normalize('NFC').toLowerCase();
    videos=videos.filter(v=>v.title.normalize('NFC').toLowerCase().includes(filter));
    if(env.YOUTUBE_API_KEY && videos.length) {
      const details=await api(env,'videos',{part:'status',id:videos.map(v=>v.videoId).join(',')});
      if(!Array.isArray(details.items)) throw Error('Einbettbarkeit konnte nicht geprüft werden.');
      const allowed=new Set(details.items.filter(v=>v.status?.embeddable===true && v.status?.privacyStatus==='public').map(v=>v.id));
      videos=videos.map(v=>({...v,embeddable:allowed.has(v.videoId)}));
    } else {
      // oEmbed success is a practical availability check, not a guarantee against
      // region/age restrictions. A transient failure aborts without erasing data.
      for(const video of videos) {
        const response=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+video.videoId),{signal:AbortSignal.timeout(12000),redirect:'error'});
        if([401,404].includes(response.status)) {video.embeddable=false;continue;}
        if(!response.ok) throw Error('Einbettungsprüfung vorübergehend nicht erreichbar.');
        const data=await response.json();
        if(data.type!=='video'||!data.html) throw Error('Ungültige Einbettungsantwort.');
        video.embeddable=true;
      }
      method+=' + oEmbed';
    }
    const statements=videos.map(v=>env.DB.prepare(`INSERT INTO tv_auto_videos (source_key,video_id,title,published,channel_title,embeddable) VALUES (?,?,?,?,?,?) ON CONFLICT(source_key,video_id) DO UPDATE SET title=excluded.title,published=excluded.published,channel_title=excluded.channel_title,embeddable=excluded.embeddable`).bind(key,v.videoId,v.title,v.published,v.channelTitle,v.embeddable?1:0));
    statements.push(env.DB.prepare('UPDATE tv_auto_sources SET checked_at=?,success_at=?,error=NULL,method=?,lock_until=0 WHERE source_key=?').bind(stamp,stamp,method,key));
    await env.DB.batch(statements);
  } catch(error) {
    // Never log upstream URLs: they may contain the API secret.
    const message=/^(YouTube|Für @|Der YouTube|Einbett|Ungült|Unvollständig|Der Feed)/.test(error.message||'') ? error.message : 'YouTube ist vorübergehend nicht erreichbar. Die letzte Auswahl bleibt erhalten.';
    await env.DB.prepare('UPDATE tv_auto_sources SET checked_at=?,error=?,lock_until=0 WHERE source_key=?').bind(stamp,message.slice(0,300),key).run();
  }
}
export async function resolveAutoChannel(env, config, options={}) {
  if(!config.autoChannel) return {stream:null,message:'Noch kein automatischer YouTube-Kanal festgelegt.'};
  await ensureTables(env);
  const key=await autoSourceKey(config);
  if(options.refresh) {
    if(!inflight.has(key)) inflight.set(key,refresh(env,config,key,options.force===true).finally(()=>inflight.delete(key)));
    await inflight.get(key);
  }
  const state=await env.DB.prepare('SELECT * FROM tv_auto_sources WHERE source_key=?').bind(key).first();
  const order=config.autoSort==='oldest'?'ASC':'DESC';
  const rows=await env.DB.prepare(`SELECT video_id,title,published,channel_title FROM tv_auto_videos WHERE source_key=? AND embeddable=1 ORDER BY published ${order},video_id ${order}`).bind(key).all();
  const items=(rows.results||[]).map((v,position)=>({videoId:v.video_id,title:v.title,publishedAt:v.published,channelTitle:v.channel_title,position}));
  return {
    stream:items.length?{kind:'collection',playlistId:'auto-'+key,videoId:items[0].videoId,title:config.eventName||config.title,channelTitle:config.channelName,status:'collection',playlistItems:items}:null,
    checkedAt:state?.checked_at||null,automationAvailable:true,
    autoStatus:{checkedAt:state?.checked_at||null,successAt:state?.success_at||null,error:state?.error||'',method:state?.method||'',count:items.length},
    message:items.length?'Automatische Videoauswahl verfügbar.':'Noch keine passenden Videos verfügbar.'
  };
}
