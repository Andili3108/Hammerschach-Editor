import {isCurrent} from './notice-board.js';
import {asset,contents} from './aktuell-ziele.js';

const DAY=86400000;
const active='Aktiviert';
const fields='id,title,status,number,published,updated,revision,automatic';
const all=async (db,sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
const stamp=()=>new Date().toISOString();
const normalized=s=>s.normalize('NFKC').toLocaleLowerCase('de').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const excerpt=s=>s.length<=330?s:s.slice(0,327).replace(/\s+\S*$/,'')+'…';
class InputError extends Error {}
function check(ok,msg){if(!ok)throw new InputError(msg);}
function string(s,max){check(typeof s==='string' && s.length<=max,'Bitte Feldlängen prüfen.');return s.trim();}
function safeLink(s){
  if(!s)return '';
  let u;try{u=new URL(s);}catch{}
  check(u?.protocol==='https:' && !u.username && !u.password,'Bitte einen HTTPS-Link ohne Zugangsdaten eingeben.');
  return u.href;
}
function article(raw){
  const title=string(raw.title,200), text=string(raw.text,5000), section=string(raw.section,100);
  check(title && section,'Jeder Beitrag braucht eine Überschrift und eine Rubrik.');
  const url=safeLink(string(raw.url||'',2000)),image=string(raw.image||'',270000);
  check(!image || /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(image),'Bitte ein JPEG über das Bildfeld hinzufügen.');
  const keys=raw.keys||[];
  check(Array.isArray(keys) && keys.length<=32 && keys.every(k=>typeof k==='string' && k.length<=2100),'Ungültige Quellenreferenzen.');
  return {section,title,text,url,image,keys:[...new Set([...keys,'titel:'+normalized(title),...(url?['url:'+url]:[])])]};
}
function reportDate(html){
  const months=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const date=/<div class="eyebrow">[^<]*?([0-9]{1,2})\. (\p{L}+) (20\d{2})/u.exec(html);
  if(!date || !months.includes(date[2]))return '';
  return [date[3],String(months.indexOf(date[2])+1).padStart(2,'0'),date[1].padStart(2,'0')].join('-');
}
function sourceKey(entry){
  return entry.keys.find(key=>/^(info|brett|artikel|video|partien):/.test(key));
}
const visibleSources=async (env,now,requested=null)=>{
  const db=env.DB, iso=new Date(now).toISOString();
  const tables=new Set((await all(db,"SELECT name FROM sqlite_master WHERE name IN ('info_center_items','notice_board','admin_settings','gamer_stats')")).map(r=>r.name));
  const result=[];
  const root=env.GAMER_PUBLIC_URL;
  function add(section,ref,title,text,path,date,related){
    if(!title || !text || !(Date.parse(date)<=now))return;
    if(/^(artikel|video|partien):/.test(ref) && Date.parse(date)<now-90*DAY)return;
    const keys=[ref];
    if(related){
      try{
        const relatedUrl=new URL(related,root);
        if(relatedUrl.protocol==='https:' && relatedUrl.pathname!=='/' && !relatedUrl.username && !relatedUrl.password)
          keys.push('url:'+relatedUrl.href);
      }catch{}
    }
    const summary=excerpt(text.trim());
    if(normalized(summary).length>=50)keys.push('text:'+normalized(summary));
    result.push({date,entry:article({section,title,text:summary,url:path?new URL(path,root).href:'',keys})});
  }
  if(tables.has('info_center_items')){
    const rows=await all(db,`SELECT id,title,summary,link_url,starts_at FROM info_center_items WHERE status='published' AND starts_at<=? AND (ends_at IS NULL OR ends_at>?) ORDER BY starts_at DESC`,iso,iso);
    for(const r of rows)add('Info-Center','info:'+r.id,r.title || 'Info-Center · '+new Date(r.starts_at).toLocaleString('de-DE',{timeZone:'Europe/Berlin'}),r.summary,'?info='+encodeURIComponent(r.id),r.starts_at,r.link_url);
  }
  if(tables.has('notice_board')){
    const rows=await all(db,'SELECT id,published,published_at FROM notice_board WHERE published IS NOT NULL AND published_at<=?',iso);
    for(const r of rows){
      const p=JSON.parse(r.published);
      if(isCurrent(p,now))add('Schwarzes Brett','brett:'+r.id,p.title,p.description,'?aushang='+encodeURIComponent(r.id),r.published_at,p.links?.[0]);
    }
  }
  if(tables.has('admin_settings')){
    const config=await db.prepare("SELECT setting_value,updated_at FROM admin_settings WHERE setting_key='hammerschach_tv_config'").first();
    if(config){
      const tv=JSON.parse(config.setting_value);
      for(const slot of tv.slots||[tv]){
        if(slot.enabled===false || slot.mode!=='manual' || !/^[a-zA-Z0-9_-]{11}$/.test(slot.manualVideoId||''))continue;
        if(!slot.eventName || !slot.description || slot.description==='Schach-Livestreams direkt im Gamer.')continue;
        add('Gamer TV','video:'+slot.manualVideoId,slot.eventName,slot.description,'https://www.youtube.com/watch?v='+slot.manualVideoId,config.updated_at);
      }
    }
  }
  if(tables.has('gamer_stats')){
    const stat=await db.prepare("SELECT value,updated_at FROM gamer_stats WHERE name='games_played'").first();
    const milestone=Math.floor(Number(stat?.value)/1000)*1000;
    if(milestone>=1000)add('Gamer in Zahlen','partien:'+milestone,milestone.toLocaleString('de-DE')+' Partien im Gamer',
      'Der öffentliche Partienzähler hat die Marke von '+milestone.toLocaleString('de-DE')+' gespielten Partien erreicht.',null,stat.updated_at);
  }
  // Read only the public catalog and the article header (date and editorial teaser).
  const ctx={env,cache:new Map()};
  try {
    const needCatalog=!requested || [...requested].some(k=>k?.startsWith('artikel:'));
    const catalog=needCatalog?await contents(ctx,'news'):[];
    const start=catalog.length>20?Math.floor(now/DAY)*20%catalog.length:0;
    const batch=requested?catalog.filter(r=>requested.has('artikel:'+r.id)):
      catalog.slice(start).concat(catalog.slice(0,start)).slice(0,20);
    for(const r of batch){
      const path=r.path.split('?')[0];
      if(!/^\.\/(SchachNews|Turnierberichte)\/[a-z0-9/-]+(?:\.html)?$/.test(path))continue;
      try {
        const response=await asset(ctx,path);
        if(!response.ok)continue;
        const html=await response.text();
        const text=/<meta\s+name="description"\s+content="([^"]+)"/i.exec(html)?.[1];
        const time=/<time\s+datetime="(\d{4}-\d{2}-\d{2})"/i.exec(html)?.[1];
        const date=time || reportDate(html);
        if(text && date)add(r.id.startsWith('report/')?'Turnierberichte':'Schach aktuell','artikel:'+r.id,r.label,text.replace(/&amp;/g,'&'),path,date);
      }catch(error){console.warn('Newsletter-Artikel',r.id,error.message);}
    }
  }catch(error){console.warn('Newsletter-Katalog',error.message);}
  return result.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).map(x=>x.entry);
};
async function candidates(env,now){
  const rows=await visibleSources(env,now);
  const seen=new Set(),keys=[...new Set(rows.flatMap(r=>r.keys))];
  for(let i=0;i<keys.length;i+=75){
    const part=keys.slice(i,i+75);
    for(const row of await all(env.DB,'SELECT key FROM newsletter_used WHERE key IN ('+part.map(()=>'?').join(',')+')',...part))seen.add(row.key);
  }
  const fresh=[],aliases=new Map();
  for(const entry of rows){
    if(entry.keys.some(k=>seen.has(k)))continue;
    const match=entry.keys.map(k=>aliases.get(k)).find(Boolean);
    const chosen=match || entry;
    if(!match)fresh.push(chosen);
    else chosen.keys=[...new Set([...chosen.keys,...entry.keys])];
    entry.keys.forEach(k=>aliases.set(k,chosen));
  }
  return fresh.slice(0,30);
}
export async function prepareNewsletter(env,now=Date.now()){
  const db=env.DB,iso=new Date(now).toISOString(),threshold=new Date(now-30*DAY).toISOString();
  const guard=`NOT EXISTS(SELECT 1 FROM newsletter_issue WHERE automatic=1 AND status='Entwurf')
    AND NOT EXISTS(SELECT 1 FROM newsletter_register WHERE published>?)`;
  if(!await db.prepare('SELECT 1 WHERE '+guard).bind(threshold).first())return false;
  const entries=await candidates(env,now);
  if(entries.length<6)return false;
  const json=JSON.stringify(entries);
  const res=await db.prepare(`INSERT OR IGNORE INTO newsletter_issue(id,title,articles,automatic,updated)
    SELECT ?,?,?,1,? WHERE `+guard+` AND NOT EXISTS(SELECT 1 FROM json_each(?) a,json_each(a.value,'$.keys') k JOIN newsletter_used u ON u.key=k.value)`)
    .bind(crypto.randomUUID(),'Neues aus dem Hammerschach-Gamer',json,iso,threshold,json).run();
  return !!res.meta.changes;
}

export async function newsletter(request,env,deps){
  const db=env.DB, p=new URL(request.url).searchParams;
  const reply=(data,status=200)=>deps.json(data,{status,headers:{'cache-control':'private, no-store',vary:'Authorization'}});
  const fail=(message,status)=>reply({ok:false,message},status);
  if(request.method==='OPTIONS')return reply({ok:true});
  if(p.get('mode')!=='admin'){
    if(request.method!=='GET')return fail('Methode nicht erlaubt.',405);
    if(p.has('number')){
      const row=await db.prepare('SELECT number,published,title,articles FROM newsletter_issue WHERE status=? AND number=?').bind(active,p.get('number')).first();
      if(!row)return fail('Diese Ausgabe ist derzeit nicht verfügbar.',404);
      return reply({ok:true,issue:{...row,articles:JSON.parse(row.articles).map(({keys,...entry})=>entry)}});
    }
    return reply({ok:true,issues:await all(db,'SELECT number,published,title FROM newsletter_issue WHERE status=? ORDER BY number DESC',active)});
  }
  const user=(await deps.session(request))?.user;
  if(!user || user.disabled || user.deleted_at || !deps.isAdmin(user) || user.username?.toLowerCase()!=='andili')return fail('Zugriff nur für Andili.',user?403:401);
  if(request.method==='GET'){
    if(p.has('pending'))return reply({ok:true,pending:!!await db.prepare("SELECT 1 FROM newsletter_issue WHERE automatic=1 AND status='Entwurf'").first()});
    if(p.has('fill'))return reply({ok:true,entries:await candidates(env,Date.now())});
    if(p.has('used'))return reply({ok:true,used:await all(db,'SELECT * FROM newsletter_used ORDER BY number DESC,title,key')});
    if(p.has('id')){
      const row=await db.prepare('SELECT * FROM newsletter_issue WHERE id=?').bind(p.get('id')).first();
      if(!row)return fail('Ausgabe fehlt.',404);
      const history=await all(db,'SELECT revision,changed,status,title FROM newsletter_history WHERE id=? ORDER BY revision DESC',row.id);
      if(p.has('revision')){
        const version=await db.prepare('SELECT title,articles FROM newsletter_history WHERE id=? AND revision=?').bind(row.id,p.get('revision')).first();
        if(!version)return fail('Version fehlt.',404);
        return reply({ok:true,issue:{...row,...version,articles:JSON.parse(version.articles)}});
      }
      return reply({ok:true,issue:{...row,articles:JSON.parse(row.articles)},history});
    }
    return reply({ok:true,issues:await all(db,'SELECT '+fields+' FROM newsletter_issue ORDER BY updated DESC')});
  }
  if(request.method!=='POST')return fail('Methode nicht erlaubt.',405);
  try{
    const body=await request.text();check(new TextEncoder().encode(body).length<=950000,'Ausgabe zu groß. Bitte weniger Bilder verwenden.');
    const {action,id,revision,title,articles}=JSON.parse(body);
    const now=stamp();
    if(action==='new'){
      const id=crypto.randomUUID();
      await db.prepare("INSERT INTO newsletter_issue(id,title,articles,updated) VALUES(?,'Neue Ausgabe','[]',?)").bind(id,now).run();
      return reply({ok:true,id});
    }
    check(typeof id==='string' && Number.isSafeInteger(revision),'Ungültige Ausgabe.');
    const row=await db.prepare('SELECT status,number,automatic FROM newsletter_issue WHERE id=? AND revision=?').bind(id,revision).first();
    const conflict=()=>fail('Die Ausgabe wurde inzwischen geändert. Bitte die Verwaltung erneut öffnen.',409);
    if(!row)return conflict();
    let stmt;
    if(action==='delete')stmt=db.prepare('DELETE FROM newsletter_issue WHERE id=? AND revision=?');
    else if(action==='off'){
      check(row.status===active,'Nur aktive Ausgaben können deaktiviert werden.');
      stmt=db.prepare("UPDATE newsletter_issue SET status='Deaktiviert',revision=revision+1,updated=? WHERE id=? AND revision=?");
    }else{
      check(['save','publish'].includes(action),'Unbekannte Aktion.');
      const name=string(title,200);check(name,'Bitte einen Ausgabentitel eintragen.');
      check(Array.isArray(articles) && articles.length<=60,'Maximal 60 Beiträge.');
      const entries=articles.map(article), publish=action==='publish';
      check(!(publish||row.status===active)||entries.length,'Bitte mindestens einen Beitrag eintragen.');
      if(publish && !row.number && entries.some(sourceKey)){
        const available=new Set((await visibleSources(env,Date.now(),new Set(entries.map(sourceKey)))).flatMap(e=>e.keys));
        check(entries.every(e=>!sourceKey(e) || available.has(sourceKey(e))),'Ein Quellbeitrag ist abgelaufen oder zurückgezogen. Bitte aus dem Entwurf entfernen.');
      }
      const snapshot=JSON.stringify(entries);
      check(new TextEncoder().encode(snapshot).length<=950000,'Ausgabe zu groß. Bitte weniger Bilder verwenden.');
      // A manual issue might have published the same sources since the automatic draft was created.
      const protect=publish && row.automatic && !row.number;
      const unused=protect?` AND NOT EXISTS(SELECT 1 FROM json_each(?) a,json_each(a.value,'$.keys') k JOIN newsletter_used u ON u.key=k.value)`:'';
      const res=await db.prepare(`UPDATE newsletter_issue SET title=?,articles=?,status=?,
        number=CASE WHEN ? THEN COALESCE(number,(SELECT COALESCE(MAX(number),0)+1 FROM newsletter_register)) ELSE number END,
        published=CASE WHEN ? THEN COALESCE(published,?) ELSE published END,revision=revision+1,updated=? WHERE id=? AND revision=?`+unused)
        .bind(name,snapshot,publish?active:row.status,+publish,+publish,now,now,id,revision,...(protect?[snapshot]:[])).run();
      if(protect && !res.meta.changes)return fail('Der Entwurf ist veraltet oder enthält inzwischen veröffentlichte Beiträge. Bitte Quellenhistorie und Entwurf prüfen.',409);
      return res.meta.changes?reply({ok:true,id}):conflict();
    }
    const args=action==='delete'?[id,revision]:[now,id,revision];
    const res=await stmt.bind(...args).run();
    return res.meta.changes?reply({ok:true}):conflict();
  }catch(e){if(e instanceof InputError || e instanceof SyntaxError || e instanceof TypeError)return fail(e.message,400);throw e;}
}
