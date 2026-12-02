import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {handleRatingHistoryApi} from '../src/rating-history.js';

const source = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8')
  .replace(/^import .*;\r?\n/gm, '').replace(/^export class /gm, 'class ').replace(/^export default /m, 'const worker = ');
async function fixture(t){
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  db.exec("CREATE TABLE users (id TEXT PRIMARY KEY, username TEXT); INSERT INTO users VALUES ('member001','Andili'),('member002','Gegner');");
  const env = {DB:{async batch(statements){
    db.exec('BEGIN');
    try {
      const results=[];
      for(const statement of statements) results.push(await statement.run());
      db.exec('COMMIT');
      return results;
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  },prepare(sql){
    let args=[];
    return {bind(...values){args=values; return this;},async first(){return db.prepare(sql).get(...args);},async all(){return {results:db.prepare(sql).all(...args)};},async run(){return db.prepare(sql).run(...args);}};
  }}};
  const context=vm.createContext({console,Response,Request,URL,Headers,TextEncoder,TextDecoder,setTimeout,clearTimeout,handleSchacheckeApi:async()=>null,handleRatingHistoryApi});
  vm.runInContext(source,context);
  context.lookupAuthSession=async(_,token)=>token==='test'?{user:{id:'member002'}}:null;
  await context.ensureRatingTables(env);
  const add=(id,type,at,before,after,white='member001',black='member002')=>db.prepare(`INSERT INTO rated_games VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id,type,white,black,'1-0',before,100,after,90,before+100,100,after-20,90,at);
  const api=async(query='',token='test',target='member001')=>{
    const url=new URL('https://example.invalid/api/members/'+target+'/rating-history?'+query);
    if(!url.searchParams.has('type')) url.searchParams.set('type','daily_classic');
    const res=await context.handleAuthApi(new Request(url,{headers:token?{authorization:'Bearer '+token}:{}}),env,url);
    return {status:res.status,cache:res.headers.get('cache-control'),body:await res.json()};
  };
  return {db,add,api,context,env};
}
test('Authentifizierung, Validierung, unbekanntes Mitglied und leere Historie',async t=>{
  const {api}=await fixture(t);
  assert.equal((await api('','')).status,401);
  for(const query of ['&range=invalid','&offset=-1','&offset=3','&snapshot=NaN','&type=unknown']){
    assert.equal((await api(query)).status,400,query);
  }
  assert.equal((await api('','test','missing001')).status,404);
  const result=await api();
  assert.equal(result.status,200); assert.match(result.cache,/no-store/);
  assert.deepEqual(result.body.points,[]); assert.equal(result.body.nextOffset,null);
});
test('Verlauf trennt Ratingarten und Teilnehmer; Schwarz erhält die richtigen Werte',async t=>{
  const {add,api}=await fixture(t);
  add('private-room-secret','daily_classic','2026-09-01T12:00:00.000Z',1500,1530);
  add('second','daily_classic','2026-09-02T12:00:00.000Z',1530,1540,'member002','member001');
  add('blitz','live_blitz','2026-09-03T12:00:00.000Z',1500,1600);
  add('unrelated','daily_classic','2026-09-04T12:00:00.000Z',1500,1700,'elsewhere1','elsewhere2');
  const {body}=await api();
  assert.equal(body.total,2);
  assert.deepEqual(body.points.map(p=>[p.before,p.rating]),[[1500,1530],[1630,1520]]);
  assert.doesNotMatch(JSON.stringify(body),/private-room-secret|room_id|white_user_id|black_user_id/);
});
test('Zeitraum filtert alte Wertungen, Gesamt enthält sie',async t=>{
  const {add,api}=await fixture(t);
  add('old','daily_classic','2020-01-01T00:00:00.000Z',1500,1520);
  add('new','daily_classic',new Date().toISOString(),1520,1550);
  assert.equal((await api('&range=3m')).body.total,1);
  assert.equal((await api('&range=1y')).body.total,1);
  assert.equal((await api('&range=3y')).body.total,1);
  assert.equal((await api('&range=all')).body.total,2);
});
test('Ältere Seiten bleiben bei neuen Wertungen stabil und verlieren keine Zeitgleichheiten',async t=>{
  const {add,api}=await fixture(t);
  for(let i=0;i<503;i++) add('game'+i,'daily_classic','2026-09-01T00:00:00.000Z',1500+i,1501+i);
  const first=(await api()).body;
  assert.equal(first.points.length,500); assert.equal(first.nextOffset,500);
  add('later','daily_classic','2026-09-02T00:00:00.000Z',2200,2220);
  const second=(await api('&offset=500&snapshot='+first.snapshot)).body;
  assert.equal(second.points.length,3); assert.equal(second.nextOffset,null); assert.equal(second.total,503);
  assert.deepEqual([...second.points,...first.points].map(p=>p.rating),Array.from({length:503},(_,i)=>1501+i));
});

test('Freestyle-Zuordnung, Mindestpartien, geteilter Rang und öffentliche Felder', async t => {
  const {db,context,env} = await fixture(t);
  for (const speed of ['rapid','blitz','classic']) {
    const control = {key:'300+0',category:speed};
    assert.equal(context.ratingTypeFromGame(control,{variant:'standard'}),'live_'+speed);
    assert.equal(context.ratingTypeFromGame(control,{variant:'freestyle960'}),speed === 'classic' ? 'freestyle_standard' : 'freestyle_'+speed);
  }
  db.exec("INSERT INTO users VALUES ('member003','Drei'),('member004','Vier')");
  const insert = db.prepare('INSERT INTO user_ratings(user_id,rating_type,rating,games,updated_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP)');
  for (const [id,rating,count] of [['member001',1600.2,5],['member002',1600.4,8],['member003',1500,5],['member004',1800,4]]) insert.run(id,'daily_classic',rating,count);
  await context.ensureUserPublicProfilesTable(env);
  db.exec("INSERT INTO user_public_profiles(user_id,avatar_key,real_name,updated_at) VALUES ('member001','private-avatar-path','Privater Name','today')");
  for (const member of [false,true]) {
    const url = new URL('https://example.invalid/api/rating-rankings');
    const req = new Request(url,{headers:member?{authorization:'Bearer test'}:{}});
    const response = await context.handleAuthApi(req,env,url);
    const {rows} = await response.json();
    assert.deepEqual(rows.map(row=>row.rank),[1,1,3]);
    assert.deepEqual(Object.keys(rows[0]).sort(),(member?['id','hasAvatar','avatarUpdatedAt']:[]).concat(['games','rank','rating','username']).sort());
    if (member) assert.equal(rows[0].hasAvatar,1);
    assert.doesNotMatch(JSON.stringify(rows),/private-avatar-path|Privater Name/);
    url.searchParams.set('type','freestyle_rapid');
    assert.deepEqual((await (await context.handleAuthApi(req,env,url)).json()).rows,[]);
  }
});

test('Alle acht Konten vom Partiestart bis zu Profil, Verlauf und Rangliste', async t => {
  const {db,context,env,api} = await fixture(t);
  const room = vm.runInContext('new GameRoom({storage:{get:async()=>true}}, {})',context);
  room.getSecurePlayers = async()=>({white:{userId:'member001'},black:{userId:'member002'}});
  const playerIds = {whiteUserId:'member001',blackUserId:'member002'};
  for(const [variant,keys] of [
    ['standard',['daily_classic','live_classic','live_rapid','live_blitz']],
    ['freestyle960',['daily_freestyle','freestyle_standard','freestyle_rapid','freestyle_blitz']]
  ]){
    for(const [i,category] of ['daily','classic','rapid','blitz'].entries()){
      const type = keys[i];
      const start = await room.ratingMetaForStart({key:['86400+0','5400+30','900+10','180+2'][i],category},{variant});
      assert.equal(start.ratingType,type);
      assert.equal(start.ratingRated,true);
      for(let game=0;game<5;game++){
        const payload={...playerIds,roomId:type+'-'+game,ratingType:start.ratingType,result:'1-0'};
        assert.equal((await context.rateCompletedGame(env,payload)).ok,true);
        assert.equal((await context.rateCompletedGame(env,payload)).alreadyRated,true);
      }
      const profile = await context.getUserRatings(env,'member001');
      assert.equal(profile[type].games,5);
      assert.equal(profile[type].wins,5);
      const history=(await api('type='+type)).body;
      assert.equal(history.points.length,5);
      assert.equal(history.points[0].before,1500);
      assert.equal(history.points.at(-1).rating,profile[type].rating);
      const url=new URL('https://example.invalid/api/rating-rankings?type='+type);
      const rows=(await (await context.handleAuthApi(new Request(url),env,url)).json()).rows;
      assert.equal(rows[0].rating,profile[type].rating);
      assert.equal(rows[0].username,'Andili');
    }
  }
  // An already started game may still finish under the historical key.
  await context.rateCompletedGame(env,{...playerIds,roomId:'old-active',ratingType:'live_freestyle',result:'0-1'});
  const profile=await context.getUserRatings(env,'member001');
  assert.equal(profile.live_freestyle.games,1);
  assert.equal(profile.freestyle_standard.games,5);
  assert.equal((await api('type=live_freestyle')).body.total,1);
  const url=new URL('https://example.invalid/api/rating-rankings?type=live_freestyle');
  assert.equal((await context.handleAuthApi(new Request(url),env,url)).status,400);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM rated_games').get().n,41);
});

test('Überlappende Abschlüsse nutzen die zuletzt gespeicherte Wertung', async t=>{
  const {db,context,env}=await fixture(t);
  const service=vm.runInContext('new GameRoom({}, {})',context);
  service.env=env;
  const finish = roomId => service.fetch(new Request('https://rating-service.internal/rate-game',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({roomId,ratingType:'freestyle_standard',whiteUserId:'member001',blackUserId:'member002',result:'1-0'})
  }));
  const responses=await Promise.all([finish('game-one'),finish('game-two')]);
  for(const response of responses) assert.equal(response.status,200);
  const rows=db.prepare('SELECT white_rating_before,white_rating_after FROM rated_games ORDER BY rowid').all();
  assert.equal(rows.length,2);
  assert.equal(rows[1].white_rating_before,rows[0].white_rating_after);
});
