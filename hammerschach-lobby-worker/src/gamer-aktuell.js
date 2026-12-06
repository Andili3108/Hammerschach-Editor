import {areas,getArea,contents,gamesForPicker,resolve} from './aktuell-ziele.js';

const key='gamer_aktuell_v1';
const initial=()=>({revision:0,enabled:false,interval:8,entries:[]});
const surfaces=['start','lobby','both'];
function check(ok,message) {if(!ok) throw Error(message);}
function string(value,max,required=false) {
  check(typeof value==='string' && value.length<=max && (!required || value.trim()),'Text oder Feldlänge ungültig.');
  return value.trim();
}
function date(value) {
  if(!value) return '';
  check(typeof value==='string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString()===value,'Zeitpunkt ungültig.');
  return value;
}
function cleanEntry(raw) {
  const {active,position,surface,area}=raw;
  const text=string(raw.text,140,true);
  check(typeof active==='boolean' && Number.isInteger(position) && position>=0 && position<=9999,'Aktivierung oder Reihenfolge ungültig.');
  check(surfaces.includes(surface) && (['none','manual'].includes(area)||getArea(area)),'Bereich ungültig.');
  const content=string(raw.content||'',180),game=string(raw.game||'',900);
  check(!content||getArea(area)?.source,'Dieser Bereich hat keine Einzelauswahl.');
  check(!game||(area==='archive' && content),'Archiv fehlt.');
  const url=area==='manual'?string(raw.url,1000,true):'';
  const start=date(raw.start),end=date(raw.end);
  check(!start || !end || start<end,'Das Ende muss nach dem Beginn liegen.');
  return {id:raw.id||crypto.randomUUID(),text,area,content,game,url,active,position,surface,start,end};
}
async function inspect(ctx,e,surface) {
  try {return await resolve(ctx,e,surface);}
  catch {return {issue:'Inhaltsquelle momentan nicht erreichbar.'};}
}
const fits=(e,s)=>e.surface==='both'||e.surface===s;
export async function handleAktuell(request,env,deps) {
  const reply=(data,status=200)=>deps.json(data,{status,headers:{'cache-control':'private, no-store',vary:'Authorization'}});
  if(request.method==='OPTIONS') return reply({ok:true});
  if(!['GET','POST'].includes(request.method)) return reply({ok:false},405);
  const params=new URL(request.url).searchParams;
  const mode=params.get('mode')||'feed';
  const manage=mode==='manage', preview=mode==='preview',surface=params.get('surface')||'start';
  if(!['feed','preview','manage'].includes(mode)||!['lobby','start'].includes(surface)||(!manage&&request.method!=='GET')) return reply({ok:false},400);
  const session=(manage||preview||surface==='lobby')?await deps.session(request):null;
  const user=session?.user;
  const valid=user && !user.disabled && !user.deleted_at;
  const admin=valid && deps.isAdmin(user) && user.username?.toLowerCase()==='andili';
  if((manage||preview)&&!admin || surface==='lobby'&&!valid) return reply({ok:false,message:'Zugriff nicht erlaubt.'},valid?403:401);
  const now=Date.now(), db=env.DB;
  const ctx={env,deps,db,manage,now,iso:new Date(now).toISOString(),user:manage||surface==='lobby'?user:null,admin:!!admin,cache:new Map()};
  if(manage && request.method==='GET' && params.has('area')) {
    const area=params.get('area');
    if(!getArea(area)?.source) return reply({ok:false},400);
    if(area==='archive' && params.has('archive')) {
      const query=(params.get('q')||'').trim().toLocaleLowerCase('de');
      const list=(await gamesForPicker(ctx,params.get('archive'))).filter(g=>g.available && g.label.toLocaleLowerCase('de').includes(query));
      const offset=Math.max(0,Number(params.get('offset'))||0);
      return reply({ok:true,total:list.length,items:list.slice(offset,offset+100)});
    }
    const items=(await contents(ctx,area)).map(({id,label,available})=>({id,label,available}));
    return reply({ok:true,items});
  }
  await deps.ensureAdminSettingsTable(env);
  const stored=await db.prepare('SELECT setting_value FROM admin_settings WHERE setting_key=?').bind(key).first();
  const config=stored?JSON.parse(stored.setting_value):initial();
  if(manage && request.method==='POST') {
    try {
      const text=await request.text();check(text.length<=5200,'Eingabe zu lang.');
      const body=JSON.parse(text);
      if(body.revision!==config.revision) return reply({ok:false,message:'Zwischenzeitlich geändert. Bitte Verwaltung neu öffnen.'},409);
      if(body.action==='settings') {
        check(typeof body.enabled==='boolean' && Number.isInteger(body.interval) && body.interval>=3 && body.interval<=120,'Wechselintervall zwischen 3 und 120 Sekunden wählen.');
        config.enabled=body.enabled;config.interval=body.interval;
      } else if(body.action==='save') {
        const e=cleanEntry(body.entry);
        const index=config.entries.findIndex(old=>old.id===e.id);
        check(!body.entry.id || index>=0,'Meldung nicht gefunden.');
        check(index>=0 || config.entries.length<100,'Höchstens 100 Meldungen möglich.');
        // Unpublished targets can be prepared. Unknown manual URLs and role
        // mismatches must be corrected before saving.
        const result=await inspect(ctx,e,e.surface==='lobby'?'lobby':'start');
        const old=config.entries[index];
        const retiring=old && !e.active && ['area','content','game','url','surface'].every(k=>e[k]===old[k]);
        if(!result.ok && !retiring) check(result.issue==='Inhalt noch nicht oder nicht mehr veröffentlicht.',result.issue);
        if(result.proof) e.proof=result.proof;
        if(index<0) config.entries.push(e);else config.entries[index]=e;
      } else if(body.action==='delete') {
        check(config.entries.some(e=>e.id===body.id),'Meldung nicht gefunden.');
        config.entries=config.entries.filter(e=>e.id!==body.id);
      } else throw Error('Unbekannte Aktion.');
      config.revision++;
      config.entries.sort((a,b)=>a.position-b.position);
      const data=JSON.stringify(config);
      const update=stored
        ? db.prepare('UPDATE admin_settings SET setting_value=?,updated_at=?,updated_by=? WHERE setting_key=? AND setting_value=?').bind(data,ctx.iso,user.id,key,stored.setting_value)
        : db.prepare('INSERT OR IGNORE INTO admin_settings(setting_value,updated_at,updated_by,setting_key) VALUES (?,?,?,?)').bind(data,ctx.iso,user.id,key);
      const result=await update.run();
      if(result.meta.changes!==1) return reply({ok:false,message:'Zwischenzeitlich geändert. Bitte Verwaltung neu öffnen.'},409);
      return reply({ok:true});
    } catch(error) {return reply({ok:false,message:error.message},400);}
  }
  if(manage) {
    const entries=[];
    for(const e of config.entries) {
      const status=await inspect(ctx,e,e.surface==='lobby'?'lobby':'start');
      entries.push({...e,issue:status.issue||''});
    }
    return reply({ok:true,...config,entries,areas:Object.entries(areas).map(([id,a])=>({id,label:a.label,members:!!a.members,contents:!!a.source}))});
  }
  const items=[];
  // A manual address can resolve into any area, so it uses the full lookup.
  const relevant=config.entries.filter(e=>e.active && fits(e,surface));
  if(!relevant.some(e=>e.area==='manual')) {
    ctx.references=new Map();
    for(const e of relevant) if(e.content) {
      if(!ctx.references.has(e.area)) ctx.references.set(e.area,new Set());
      ctx.references.get(e.area).add(e.content);
    }
  }
  let next=now+60000;
  if(config.enabled || preview) for(const e of relevant) {
    if(e.end && e.end<=ctx.iso) continue;
    if(e.start && e.start>ctx.iso) {next=Math.min(next,Date.parse(e.start));continue;}
    const link=await inspect(ctx,e,surface);
    if(!link.ok) continue;
    const until=Math.min(Date.parse(e.end)||Infinity,Date.parse(link.ends)||Infinity);
    next=Math.min(next,until);
    items.push({id:e.id,text:e.text,action:link.action,until:Number.isFinite(until)?until:null});
  }
  return reply({ok:true,interval:config.interval,items,serverNow:now,next});
}
