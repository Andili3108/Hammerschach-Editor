import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync} from 'node:fs';
import {handleAktuell} from '../src/gamer-aktuell.js';

function setup(t){
  const sql=new DatabaseSync(':memory:');
  t.after(()=>sql.close());
  function prepare(query){
    let args=[];
    const statement=sql.prepare(query);
    return {bind(...values){args=values;return this;},
      first:()=>statement.get(...args),all:()=>({results:statement.all(...args)}),
      run:()=>({meta:{changes:statement.run(...args).changes}})};
  }
  sql.exec(`CREATE TABLE admin_settings(setting_key TEXT PRIMARY KEY,setting_value TEXT,updated_at TEXT,updated_by TEXT);
    CREATE TABLE info_center_items(id,title,status,starts_at,ends_at,created_at);
    CREATE TABLE notice_board(id,draft,published);
    CREATE TABLE tournaments(id,name,status,visible_at,created_at);
    CREATE TABLE chess_chronicle_games(room_id,white_name,black_name,white_user_id,black_user_id,ended_at);`);
  const noop=async()=>{};
  const deps={json:Response.json,session:req=>{const id=req.headers.get('authorization');return id?{user:{id,username:id}}:null;},
    isAdmin:u=>['Andili','andererAdmin'].includes(u.id),ensureAdminSettingsTable:noop,ensureInfoCenterTables:noop,
    ensureChessChronicleTable:noop,ensureTournamentTables:noop,
    loadTvConfig:()=>({slots:[{slotId:'tv1',enabled:true,title:'Live'},{slotId:'tv2',enabled:false,title:'Reserve'}]})};
  const env={DB:{prepare},GAMER_PUBLIC_URL:'https://test.invalid/',SCHACHECKE_MEMBERS_ENABLED:'1'};
  async function call(params={},id='',body) {
    const req=new Request('https://api.invalid/api/gamer-aktuell?'+new URLSearchParams(params),{
      method:body?'POST':'GET',headers:{authorization:id},body:body?JSON.stringify(body):undefined});
    const res=await handleAktuell(req,env,deps);return {status:res.status,...await res.json()};
  }
  const admin=(params={},body)=>call({mode:'manage',...params},'Andili',body);
  const write=async body=>admin({},{revision:(await admin()).revision,...body});
  const save=(entry)=>write({action:'save',entry:{active:true,position:10,text:'Nachricht',surface:'both',area:'none',...entry}});
  return {sql,call,admin,write,save};
}
test('Start gesperrt, Vorschau und Verwaltung nur für Andili, kein Lobbyzugriff als Gast',async t=>{
  const x=setup(t);assert.equal((await x.admin()).interval,8);
  await x.save({});assert.deepEqual((await x.call()).items,[]);
  assert.equal((await x.call({mode:'preview'},'Andili')).items.length,1);
  for(const mode of ['manage','preview'])for(const id of ['','Mitglied','andererAdmin'])assert.ok([401,403].includes((await x.call({mode},id)).status));
  assert.equal((await x.call({surface:'lobby'})).status,401);
});
test('Reihenfolge, Freischaltung, Zeitraum, Bearbeiten, Löschen und Versionskonflikt',async t=>{
  const x=setup(t);
  for(const entry of [{text:'Zwei',position:20},{text:'Eins'},{text:'Später',start:'2099-01-01T00:00:00.000Z'},
    {text:'Vorbei',end:'2001-01-01T00:00:00.000Z'},{text:'Inaktiv',active:false},{text:'Lobby',surface:'lobby'}]) assert.ok((await x.save(entry)).ok);
  await x.write({action:'settings',enabled:true,interval:12});
  const feed=await x.call();assert.deepEqual(feed.items.map(i=>i.text),['Eins','Zwei']);assert.equal(feed.interval,12);assert.ok(!feed.items[0].action);
  const e=(await x.admin()).entries.find(e=>e.text==='Zwei');
  await x.save({...e,text:'Bearbeitet',position:1});assert.equal((await x.call()).items[0].text,'Bearbeitet');
  assert.equal((await x.admin({}, {revision:0,action:'delete',id:e.id})).status,409);
  await x.write({action:'delete',id:e.id});assert.deepEqual((await x.call()).items.map(i=>i.text),['Eins']);
  await x.write({action:'settings',enabled:false,interval:8});assert.deepEqual((await x.call()).items,[]);
});
test('Info-Center veröffentlicht nach Vorbereitung, Titeländerung bleibt verlinkt, Löschen sperrt',async t=>{
  const x=setup(t);
  assert.deepEqual((await x.admin({area:'info'})).items,[]);
  x.sql.exec("INSERT INTO info_center_items VALUES('a','Alt','draft','2020',NULL,'2020')");
  assert.equal((await x.admin({area:'info'})).items[0].available,false);
  assert.ok((await x.save({area:'info',content:'a'})).ok);await x.write({action:'settings',enabled:true,interval:8});
  assert.deepEqual((await x.call()).items,[]);
  x.sql.exec("UPDATE info_center_items SET title='Neu',status='published'");
  assert.equal((await x.call()).items[0].action.id,'a');assert.equal((await x.admin({area:'info'})).items[0].label,'Neu');
  x.sql.exec('DELETE FROM info_center_items');assert.deepEqual((await x.call()).items,[]);assert.match((await x.admin()).entries[0].issue,/gelöscht/);
});
test('Private Chronik nur für Spieler der Partie, geschützte manuelle und zeitgesteuerte Turnierziele',async t=>{
  const x=setup(t);
  x.sql.exec("INSERT INTO chess_chronicle_games VALUES('room','A','B','Andili','B','2025');INSERT INTO tournaments VALUES('T','Test','open','2099','2025')");
  for(const entry of [{area:'analyzer'},{area:'manual',url:'Analyzer/'},{area:'manual',url:'#ziel=chronicle&inhalt=room'},{start:'2099-01-01T00:00:00.000Z',end:'2000-01-01T00:00:00.000Z'},{area:'manual',url:'https://example.net/Trainer/'},{area:'manual',url:'javascript:alert(1)'}])
    assert.equal((await x.save(entry)).status,400);
  assert.ok((await x.save({area:'chronicle',content:'room',surface:'lobby'})).ok);
  assert.ok((await x.save({area:'tournaments',content:'T',surface:'lobby'})).ok);
  await x.write({action:'settings',enabled:true,interval:8});const lobby=id=>x.call({surface:'lobby'},id);
  assert.equal((await lobby('B')).items[0].action.id,'room');assert.deepEqual((await lobby('C')).items,[]);assert.deepEqual((await x.call()).items,[]);
  x.sql.exec("UPDATE tournaments SET visible_at='2020'");assert.equal((await lobby('C')).items[0].action.id,'T');
});
test('Schwarzes Brett und TV verwenden veröffentlichte Fassungen und aktive Kanäle',async t=>{
  const x=setup(t);
  x.sql.exec(`INSERT INTO notice_board VALUES('n','{"title":"Plan"}',NULL)`);
  await x.save({area:'board',content:'n'});await x.save({area:'tv',content:'tv1'});await x.save({area:'tv',content:'tv2'});
  await x.write({action:'settings',enabled:true,interval:8});assert.deepEqual((await x.call()).items.map(i=>i.action.id),['tv1']);
  x.sql.exec("UPDATE notice_board SET published=draft");assert.deepEqual((await x.call()).items.map(i=>i.action.id),['n','tv1']);
  x.sql.exec(`UPDATE notice_board SET published='{"title":"Alt","expires":"2000-01-01"}'`);assert.equal((await x.call()).items.length,1);
});
test('Reale Artikel und PGN-Dateien, automatische Katalogaktualisierung und fehlende Datei',async t=>{
  const x=setup(t);let added=false,missing=false;
  const root=new URL('../../Gamer/',import.meta.url);
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const path=new URL(url).pathname.slice(1),file=new URL(path,root);
    if(missing && path.endsWith('blitz-finals-2027.html')) return new Response(null,{status:404});
    const stats=statSync(file),headers={etag:String(stats.size)};
    if(options.method==='HEAD') return new Response(null,{headers});
    let text=readFileSync(file,'utf8');
    if(added && path.endsWith('katalog.js'))text=text.replace('"SCHACH_NEWS": {','"SCHACH_NEWS": {"testneu":{"title":"Neu","src":"./SchachNews/neu.html"},');
    return new Response(text,{headers});
  });
  const articles=(await x.admin({area:'news'})).items;
  assert.equal(articles.length,11);
  assert.ok(articles.some(n=>n.id==='news/istanbul-2026'));
  added=true;assert.ok((await x.admin({area:'news'})).items.some(n=>n.id==='news/testneu'));
  await x.save({area:'news',content:'news/blitz-finals-2027'});await x.write({action:'settings',enabled:true,interval:8});assert.equal((await x.call()).items.length,1);
  missing=true;assert.equal((await x.call()).items.length,0);
  assert.equal((await x.admin({area:'archive'})).items.length,5);
  const g=await x.admin({area:'archive',archive:'archive_2',q:'Stricker'});
  assert.ok(g.total>0);const game=g.items[0].id;
  assert.ok((await x.save({area:'archive',content:'archive_2',game})).ok);
  assert.equal((await x.call()).items[0].action.game,game);
  await x.save({area:'news',content:'news/istanbul-2026'});
  await x.write({action:'settings',enabled:true,interval:8});
  assert.ok((await x.call()).items.some(n=>n.action.id==='news/istanbul-2026'));
});
test('Worker-Einstieg mit echtem Sitzungslookup, CORS und D1-Schreibpfad',async t=>{
  const {registerHooks}=await import('node:module');
  const hooks=registerHooks({resolve(specifier,context,next){
    if(specifier==='cloudflare:sockets') return {shortCircuit:true,url:'data:text/javascript,export function connect(){throw Error("Offline-Test")}'}; 
    return next(specifier,context);
  }});
  let worker;
  try {({default:worker}=await import('../src/index.js'));} finally {hooks.deregister();}
  const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
  const db={prepare(query){let args=[];return {bind(...values){args=values;return this;},
    first:()=>sql.prepare(query).get(...args),all:()=>({results:sql.prepare(query).all(...args)}),run:()=>({meta:sql.prepare(query).run(...args)})};}};
  const env={DB:db,GAMER_PUBLIC_URL:'https://test.invalid/'};
  const {createHash}=await import('node:crypto');
  sql.exec("CREATE TABLE users(id,username,is_admin,disabled,deleted_at);CREATE TABLE sessions(id,user_id,token_hash,expires_at);INSERT INTO users VALUES('a','Andili',1,0,NULL),('b','Spieler',0,0,NULL)");
  for(const id of ['a','b']) sql.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(id,id,createHash('sha256').update('test-'+id).digest('hex'),'2099');
  const request=(query,token='',body)=>worker.fetch(new Request('https://api.invalid/api/gamer-aktuell?'+query,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined}),env);
  assert.equal((await request('mode=manage','test-b')).status,403);
  const admin=await request('mode=manage','test-a');assert.equal(admin.status,200);assert.equal(admin.headers.get('access-control-allow-origin'),'*');
  assert.equal((await admin.json()).enabled,false);
  const saved=await request('mode=manage','test-a',{action:'settings',revision:0,enabled:true,interval:14});
  assert.equal(saved.status,200);
  assert.equal((await (await request('surface=start')).json()).interval,14);
  sql.exec("UPDATE users SET disabled=1 WHERE id='a'");assert.equal((await request('mode=preview','test-a')).status,401);
});

test('TV-Meldung: Freigabe und Andili-Vorschau sind unabhängig, 5 Sekunden bleiben gespeichert',async t=>{
  const x=setup(t);
  await x.save({area:'tv',content:'tv1',end:new Date(Date.now()+25*86400000).toISOString()});
  for(const enabled of [false,true]) {
    assert.ok((await x.write({action:'settings',enabled,interval:5})).ok);
    assert.equal((await x.admin()).enabled,enabled);
    for(const [surface,id] of [['start',''],['lobby','Mitglied'],['lobby','Andili']]) {
      const feed=await x.call({surface},id);
      assert.equal(feed.items.length,enabled?1:0);assert.equal(feed.interval,5);
      if(enabled)assert.deepEqual(feed.items[0].action,{type:'tv',id:'tv1'});
    }
    for(const surface of ['start','lobby']) {
      assert.equal((await x.call({surface,mode:'preview'},'Andili')).items.length,1);
      for(const id of ['','Mitglied','andererAdmin'])assert.ok([401,403].includes((await x.call({surface,mode:'preview'},id)).status));
    }
  }
  const entry=(await x.admin()).entries[0];await x.write({action:'delete',id:entry.id});
  assert.deepEqual((await x.call()).items,[]);
  assert.deepEqual((await x.call({surface:'lobby',mode:'preview'},'Andili')).items,[]);
});
