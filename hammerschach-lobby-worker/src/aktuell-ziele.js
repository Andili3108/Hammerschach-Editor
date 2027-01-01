// Each registered area provides its own access rule, navigation action and optional source.
import {isCurrent} from './notice-board.js';
import {tournamentVisible} from './tournament-series.js';
import {loadReaderArchiveConfig} from './reader-archives.js';

const item = (id, label, available = true, extra = {}) => ({id, label, available, ...extra});
const rows = async statement => (await statement.all()).results;
const memo = (ctx, key, get) => {
  if (!ctx.cache.has(key)) ctx.cache.set(key, Promise.resolve().then(get));
  return ctx.cache.get(key);
};
export async function asset(ctx, path, method = 'GET') {
  const root=new URL(ctx.env.GAMER_PUBLIC_URL);
  let url=new URL(path, root);
  for(let hop=0;hop<4 && url.origin===root.origin;hop++) {
    const res=await fetch(url,{method,redirect:'manual',signal:AbortSignal.timeout(10000)});
    if(![301,302,303,307,308].includes(res.status)) return res;
    const location=res.headers.get('location');
    await res.body?.cancel();
    if(!location) break;
    url=new URL(location,url);
  }
  throw Error('Interne Zieldatei nicht erreichbar.');
}
async function articles(ctx) {
  const res = await asset(ctx, 'js/schach-aktuell-katalog.js');
  if (!res.ok) throw Error('Artikelkatalog nicht erreichbar.');
  const source = (await res.text()).trim();
  const match = /^const\s+HammerschachArticleCatalog\s*=\s*(\{[\s\S]*\})\s*;?$/.exec(source);
  if (!match) throw Error('Artikelkatalog nicht lesbar.');
  const catalog = JSON.parse(match[1]);
  return [['news',catalog.SCHACH_NEWS],['report',catalog.TOURNAMENT_REPORTS]].flatMap(([group, entries]) =>
    Object.entries(entries).map(([id, entry]) => item(group+'/'+id, entry.title, true, {path:entry.src})));
}
// Picker queries enumerate the module. Feed queries only read referenced
// records, with the participant condition retained for personal chronicles.
function selection(ctx, area, column) {
  const ids=ctx.references?.get(area);
  return ids?.size ? {clause:' AND '+column+' IN ('+[...ids].map(()=>'?').join(',')+')',args:[...ids]} : {clause:'',args:[]};
}
async function info(ctx) {
  await ctx.deps.ensureInfoCenterTables(ctx.env);
  const filter=selection(ctx,'info','id');
  const items = await rows(ctx.db.prepare('SELECT id,title,status,starts_at,ends_at,created_at FROM info_center_items WHERE 1=1'+filter.clause+' ORDER BY created_at DESC').bind(...filter.args));
  return items.map(r => item(r.id, r.title || 'Mitteilung · '+new Date(r.created_at || r.starts_at).toLocaleString('de-DE',{timeZone:'Europe/Berlin'}), r.status==='published' && !!r.starts_at && r.starts_at<=ctx.iso && (!r.ends_at||r.ends_at>ctx.iso), {ends:r.ends_at}));
}
async function notices(ctx) {
  // A new installation may not yet have opened the board.
  if (!await ctx.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='notice_board'").first()) return [];
  const filter=selection(ctx,'board','id');
  const fields=ctx.manage?'id,draft,published':'id,NULL AS draft,published';
  const items = await rows(ctx.db.prepare('SELECT '+fields+' FROM notice_board WHERE (draft IS NOT NULL OR published IS NOT NULL)'+filter.clause).bind(...filter.args));
  return items.map(r => {
    const pub = JSON.parse(r.published);
    const doc = (ctx.manage && JSON.parse(r.draft)) || pub;
    return item(r.id, doc?.title||'', !!pub && isCurrent(pub,ctx.now));
  });
}
async function tournaments(ctx) {
  await ctx.deps.ensureTournamentTables(ctx.env);
  const filter=selection(ctx,'tournaments','id');
  const items = await rows(ctx.db.prepare('SELECT id,name,status,visible_at FROM tournaments WHERE 1=1'+filter.clause+' ORDER BY created_at DESC').bind(...filter.args));
  return items.map(r => item(r.id,r.name,tournamentVisible(r,ctx.now)));
}
async function television(ctx) {
  const config = await ctx.deps.loadTvConfig(ctx.env);
  return config.slots.map(s => item(s.slotId,s.slotId.toUpperCase()+' · '+s.title,s.enabled));
}
async function chronicle(ctx) {
  await ctx.deps.ensureChessChronicleTable(ctx.env);
  const filter=selection(ctx,'chronicle','room_id');
  const items = await rows(ctx.db.prepare('SELECT room_id,white_name,black_name,ended_at FROM chess_chronicle_games WHERE (white_user_id=? OR black_user_id=?)'+filter.clause+' ORDER BY ended_at DESC').bind(ctx.user.id,ctx.user.id,...filter.args));
  return items.map(r => item(r.room_id,r.white_name+' – '+r.black_name+' · '+r.ended_at.slice(0,10)));
}

async function archives(ctx) {
  const config = await loadReaderArchiveConfig(ctx.env);
  return config.archives.filter(a=>a.file && a.name).map(a=>item(a.id,a.name,a.enabled,{file:a.file}));
}

// Only the selected archive is indexed. Reuse an index only after the asset server
// confirms its version. The stable game key is independent of file order.
let lastArchive;
function indexGames(source) {
  const games = [], unique = new Map();
  const headers = /^\[(Event|GameId|White|Black|Date|Round|Site)\s+"(.*)"\]\s*$/gm;
  let game = null;
  function add() {
    if (!game) return;
    const fields = ['White','Black','Date','Event','Round','Site'].map(k=>game[k]||'');
    const key = game.GameId ? 'id:'+game.GameId : JSON.stringify(fields);
    if (unique.has(key)) { unique.get(key).available=false; return; }
    const entry = item(key,fields[0]+' – '+fields[1]+' · '+fields[2]+' · '+fields[3]+' · '+fields[4]);
    unique.set(key,entry); games.push(entry);
  }
  for (const [,field,value] of source.matchAll(headers)) {
    if (field==='Event') { add(); game={}; }
    if (game) game[field]=value.replace(/\r$/,'');
  }
  add(); return games;
}
function archiveHead(ctx,path) {
  return memo(ctx,'head:'+path,()=>asset(ctx,path,'HEAD'));
}
async function archiveGames(ctx, archive) {
  return memo(ctx,'games:'+archive.id, async()=>{
    const path='Reader/'+encodeURIComponent(archive.file);
    const head=await archiveHead(ctx,path);
    if (!head.ok) return [];
    const key=new URL(path,ctx.env.GAMER_PUBLIC_URL).href;
    const tag=head.headers.get('etag');
    if(tag && lastArchive?.key===key && lastArchive.tag===tag) {
      ctx.cache.set('indexed:'+path,tag);return lastArchive.games;
    }
    const response=await asset(ctx,path);
    if(!response.ok) return [];
    const games=indexGames(await response.text());
    if(tag && response.headers.get('etag')===tag) {
      lastArchive={key,tag,games};ctx.cache.set('indexed:'+path,tag);
    }
    return games;
  });
}
export const areas = {
  newsletter:{label:'Gamer-Newsletter',action:'newsletter',source:async ctx=>
    (await rows(ctx.db.prepare("SELECT number,title FROM newsletter_issue WHERE status='Aktiviert' ORDER BY number DESC")))
    .map(r=>item(String(r.number),'Nr. '+r.number+' · '+r.title))},
  news:{label:'Schach aktuell',action:'article',source:articles},
  whychess:{label:'Schachwelt · Warum Schach?',button:'whyChessToolBtn'},
  chesshistory:{label:'Schachwelt · Die Geschichte des Schachs',button:'chessHistoryToolBtn'},
  chesshealth:{label:'Schachwelt · Schach und Gesundheit',button:'chessHealthToolBtn'},
  chessfamily:{label:'Schachwelt · Schach für Jung und Alt',button:'chessFamilyToolBtn'},
  worldchampions:{label:'Schachwelt · Schachlegenden · Die Schachweltmeister',button:'worldChampionsToolBtn'},
  womenchampions:{label:'Schachwelt · Schachlegenden · Die Schachweltmeisterinnen',button:'womenChampionsToolBtn'},
  schachgiganten:{label:'Schachwelt · Schachlegenden · Schachgiganten',button:'chessGiantsToolBtn'},
  'legendaere-partien':{label:'Schachwelt · Schachlegenden · Legendäre Partien',button:'legendGamesToolBtn'},
  info:{label:'Info-Center',action:'info',source:info},
  board:{label:'Schwarzes Brett',action:'board',source:notices},
  tournaments:{label:'Turniere',action:'tournaments',members:true,source:tournaments},
  tv:{label:'Gamer-TV',action:'tv',source:television},
  chronicle:{label:'Persönliche Schachchronik',action:'chronicle',members:true,source:chronicle},
  archive:{label:'Partienarchiv',action:'archive',source:archives},
  weekly:{label:'Aufgaben der Woche',action:'weekly',allowed:ctx=> !ctx.user || ctx.env.SCHACHECKE_MEMBERS_ENABLED==='1' || ctx.admin},
  ranks:{label:'Ranglisten',action:'ranks'},
  impulses:{label:'Training · Trainingsimpulse',button:'impulsesToolBtn',path:'Trainingsimpulse/'},
  learning:{label:'Training · Videokurse',button:'learningToolBtn',path:'Schachlernen/'},
  trainer:{label:'Training · Trainer',button:'trainerToolBtn',path:'Trainer/'},
  'mate-school':{label:'Training · Mattbilder-Schule',button:'mateSchoolToolBtn',path:'Mattbilder/'},
  openings:{label:'Training · Eröffnungsschule',button:'openingsToolBtn',members:true,path:'Openings/'},
  player:{label:'Training · Gegen Stockfish',button:'playerToolBtn',members:true,path:'Player/'},
  analyzer:{label:'Training · Analyzer',button:'analyzerToolBtn',members:true,path:'Analyzer/'},
  lab:{label:'Training · Schachlabor',button:'schachlaborToolBtn',members:true,path:'schachlabor/'},
  knobeln:{label:'Training · Schach-Knobelecke',button:'knobelToolBtn'},
  club:{label:'Verein',action:'club'},
  webapp:{label:'Gamer als WebApp',button:'webAppOpenBtn'},
  manualbook:{label:'Handbuch',button:'infoGuideOpenBtn'}
};
export const getArea = key => Object.hasOwn(areas,key) ? areas[key] : null;
export const contents = (ctx,key) => memo(ctx,'items:'+key,()=>getArea(key).source(ctx));
export async function gamesForPicker(ctx,archiveId) {
  const archive=(await contents(ctx,'archive')).find(a=>a.id===archiveId);
  return archive ? archiveGames(ctx,archive) : [];
}
function normalizePath(path) {return path.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/\/$/,'');}
async function manual(ctx, raw) {
  const root=new URL(ctx.env.GAMER_PUBLIC_URL);
  const url=new URL(raw,root);
  if(url.origin!==root.origin && url.origin!=='https://hammerschach-gamer.de' && url.origin!=='https://www.hammerschach-gamer.de') return null;
  if(url.username||url.password||/%|\\/.test(url.pathname)) return null;
  if(url.pathname===root.pathname && !url.hash && url.searchParams.size===1 && url.searchParams.get('info'))
    return {area:'info',content:url.searchParams.get('info')};
  if(url.hash) {
    if(url.pathname!==root.pathname || url.search) return null;
    const parts=new URLSearchParams(url.hash.slice(1));
    const area=parts.get('ziel');
    if(!getArea(area) || [...parts.keys()].some(k=>!['ziel','inhalt','partie'].includes(k))) return null;
    const content=parts.get('inhalt')||'',game=parts.get('partie')||'';
    if(game && (area!=='archive'||!content)) return null;
    return {area,content,game};
  }
  const path=normalizePath(url.pathname);
  for(const [key,a] of Object.entries(areas))
    if(a.path && !url.search && path===normalizePath(new URL(a.path,root).pathname)) return {area:key};
  for(const n of await contents(ctx,'news')) {
    const target=new URL(n.path,root);
    if(path===normalizePath(target.pathname) && (!url.search||url.search===target.search)) return {area:'news',content:n.id};
  }
  return null;
}
export async function resolve(ctx, entry, surface) {
  let target=entry;
  if(entry.area==='none') return {ok:true};
  if(entry.area==='manual') {
    try {target=await manual(ctx,entry.url);} catch {target=null;}
    if(!target) return {issue:'Kein registriertes internes Linkziel.'};
  }
  const a=getArea(target.area);
  if(!a) return {issue:'Bereich nicht mehr registriert.'};
  if(a.members && surface!=='lobby') return {issue:'Nur für Mitglieder. Bitte Lobby wählen.'};
  if(a.allowed && !a.allowed(ctx)) return {issue:'Bereich für diesen Zugang gesperrt.'};
  const action={type:a.action||'button',button:a.button,id:target.content||''};
  let ends=null,proof;
  if(target.content) {
    const selected=a.source && (await contents(ctx,target.area)).find(n=>n.id===target.content);
    if(!selected) return {issue:'Inhalt gelöscht oder nicht zugänglich.'};
    if(!selected.available) return {issue:'Inhalt noch nicht oder nicht mehr veröffentlicht.'};
    ends=selected.ends;
    if(selected.path || selected.file) {
      const path=selected.path || 'Reader/'+encodeURIComponent(selected.file);
      const exists=await memo(ctx,'file:'+path,async()=>{
        if(selected.path) {
          const res=await asset(ctx,path);
          if(!res.ok) return false;
          const body=/<body\b[^>]*>/i.exec(await res.text())?.[0]||'';
          const [group,id]=selected.id.split('/');
          const key=group==='news'?'data-news-id':'data-article-read-key';
          const expected=group==='news'?id:'report:'+id;
          return [...body.matchAll(/([\w-]+)\s*=\s*(["'])(.*?)\2/g)].some(([,name,,v])=>name===key && v===expected);
        }
        const res=await archiveHead(ctx,path);
        return res.ok && !/text\/html/i.test(res.headers.get('content-type')||'');
      });
      if(!exists) return {issue:'Zieldatei nicht verfügbar.'};
    }
    if(target.game) {
      if(target.area!=='archive') return {issue:'Ungültige Partieauswahl.'};
      const path='Reader/'+encodeURIComponent(selected.file);
      const tag=(await archiveHead(ctx,path)).headers.get('etag');
      // A server-verified game in identical file bytes needs no fresh 16 MB download.
      const unchanged=tag && !tag.startsWith('W/') && entry.proof?.tag===tag &&
        entry.proof.file===selected.file && entry.proof.game===target.game;
      if(!unchanged) {
        const g=(await archiveGames(ctx,selected)).find(g=>g.id===target.game && g.available);
        if(!g) return {issue:'Archivpartie fehlt oder ist nicht eindeutig.'};
      }
      if(unchanged || (tag && ctx.cache.get('indexed:'+path)===tag))
        proof={tag,file:selected.file,game:target.game};
      action.game=target.game;
    }
  }
  return {ok:true,action,ends,proof};
}
