import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handleLobbyTv,scheduleLobbyTv} from '../src/lobby-tv.js';

const source=fs.readFileSync(new URL('../src/index.js',import.meta.url),'utf8')
  .replace(/^import .*;\r?\n/gm,'').replace(/^export class /gm,'class ').replace(/^export default /m,'const worker = ');
const sample={type:'channel',source:'https://www.youtube.com/@Schachakte/videos',slot:'tv3',interval:'daily',enabled:true,revision:0,action:'save'};
function fixture(t) {
  const db=new DatabaseSync(':memory:');
  const env={YOUTUBE_API_KEY:'test-only',DB:{prepare(sql){
    let args=[];
    return {bind(...values){args=values;return this;},async first(){return db.prepare(sql).get(...args);},async run(){return {meta:db.prepare(sql).run(...args)};}};
  }}};
  const ctx=vm.createContext({URL,Request,Response,Headers,TextEncoder,TextDecoder,console,handleLobbyTv,scheduleLobbyTv,
    handleSchacheckeApi:()=>null,handleAccountRecoveryApi:()=>null,handleReaderArchivesApi:()=>null,handleLeagueStandingsApi:()=>null});
  vm.runInContext(source,ctx);
  ctx.lookupAuthSession=async(_,token)=>token?{user:{id:'1',username:token,isAdmin:token!=='Member'}}:null;
  ctx.loadTvConfig=async()=>({slots:[{slotId:'tv3',enabled:true}]});
  const worker=vm.runInContext('worker',ctx);
  const api=async(body,token='Andili',path='/api/admin/lobby-tv')=>{
    const response=await worker.fetch(new Request('https://test.invalid'+path,{method:body?'POST':'GET',
      headers:{authorization:token?'Bearer '+token:''},body:body?JSON.stringify(body):undefined}),env);
    return {status:response.status,...await response.json()};
  };
  const old=globalThis.fetch;
  const calls=[];
  t.after(()=>{globalThis.fetch=old;db.close();});
  const video=(id,day,duration='PT10M')=>({id:id.repeat(11),contentDetails:{duration},status:{embeddable:true,privacyStatus:'public'},
    snippet:{title:'Test '+id,channelTitle:'Schachakte',publishedAt:'2024-01-0'+day+'T00:00:00Z',liveBroadcastContent:'none'}});
  const first=[video('a',1),video('b',3),video('s',4,'PT3M'),{...video('c',5),liveStreamingDetails:{}},
    {...video('d',6),status:{embeddable:false,privacyStatus:'public'}},video('x',7,'PT25S')];
  first[2].player={embedWidth:360,embedHeight:640};
  const last=[video('v',2),{...video('z',4,'PT1M'),player:{embedWidth:640,embedHeight:360}}];
  globalThis.fetch=async address=>{
    const url=new URL(address), params=url.searchParams;
    calls.push(url);
    if(url.pathname.endsWith('/channels'))return Response.json({items:[{contentDetails:{relatedPlaylists:{uploads:'UUabcdefghijklmnopqrstuv'}}}]});
    if(url.pathname.endsWith('/playlistItems')){
      const page=params.has('pageToken')?last:first;
      return Response.json({items:page.map(v=>({contentDetails:{videoId:v.id,videoPublishedAt:v.snippet.publishedAt}})),nextPageToken:page===first?'two':undefined});
    }
    return Response.json({items:first.concat(last).filter(v=>params.get('id').split(',').includes(v.id))});
  };
  return {api,env,calls,cron:time=>worker.scheduled({cron:'*/30 * * * *',scheduledTime:Date.parse(time)},env)};
}

test('Admin-Grenzen, Startzustand, öffentliche Daten und Kanal',async t=>{
  const {api,calls}=fixture(t);
  for(const [role,status] of [['',401],['Member',403],['OtherAdmin',403]]) {
    assert.equal((await api(null,role)).status,status);
    assert.equal((await api(sample,role)).status,status);
  }
  assert.equal((await api(null,'','/api/lobby-tv')).display.enabled,false);
  assert.equal((await api({...sample,source:'https://example.org/@Video'})).status,400);
  assert.equal(calls.length,0);
  const result=await api(sample);
  assert.equal(result.state.source,'@Schachakte');
  assert.equal(calls[0].searchParams.get('forHandle'),'@Schachakte');
  assert.equal(result.state.video.id,'b'.repeat(11));
  assert.equal(result.display.slot,'tv3');
  const n=calls.length;
  const guest=await api(null,'','/api/lobby-tv');
  assert.deepEqual(Object.keys(guest).sort(),['display','ok','status']);
  assert.deepEqual(guest.display,result.display);
  assert.equal(calls.length,n);
  assert.equal((await api(sample)).status,409);
  const disabled=await api({...sample,revision:1,enabled:false});
  assert.deepEqual(disabled.display,{enabled:false});
  assert.equal(calls.length,n);
});

test('Playlist über mehrere Seiten, fehlender Zielsender und Ausfall',async t=>{
  const {api,env}=fixture(t);
  const result=await api({...sample,slot:'tv1',type:'playlist',source:'https://www.youtube.com/playlist?list=PLabcdefghij'});
  assert.equal(result.state.video.id,'z'.repeat(11));
  assert.equal(result.display.slot,'');
  delete env.YOUTUBE_API_KEY;
  const failed=await api({action:'refresh',revision:1});
  assert.match(failed.state.error,/YOUTUBE_API_KEY/);
  assert.equal(failed.state.successAt,result.state.successAt);
  assert.deepEqual(failed.display,result.display);
  assert.equal((await api({...sample,revision:2})).status,422);
  assert.deepEqual((await api()).display,result.display);
});

test('03 Uhr Berlin, Sommer/Winter, Montag, Doppelauslösung und manuell',async t=>{
  const {api,calls,cron}=fixture(t);
  await api(sample);
  const count=calls.length;
  await cron('2026-01-05T01:00Z');assert.equal(calls.length,count);
  await Promise.all([cron('2026-01-05T02:00Z'),cron('2026-01-05T02:00Z')]);assert.equal(calls.length,count*2);
  await api({...sample,revision:3,interval:'weekly'});
  await cron('2026-07-07T01:00Z');assert.equal(calls.length,count*2);
  await cron('2026-07-06T01:00Z');assert.equal(calls.length,count*3);
  await api({...sample,revision:6,interval:'manual'});
  await cron('2026-07-13T01:00Z');assert.equal(calls.length,count*3);
  await api({action:'refresh',revision:7});assert.equal(calls.length,count*4);
});

test('Abschalten, erneute Aktivierung, HTTP-Fehler und Schutz der Leser-Route',async t=>{
  const {api,calls,cron}=fixture(t);
  const original=await api(sample);
  assert.equal((await api(sample,'Andili','/api/lobby-tv')).status,405);
  await api({...sample,revision:1,enabled:false});
  const count=calls.length;
  await cron('2026-07-06T01:00Z');
  assert.equal(calls.length,count);
  const active=await api({...sample,revision:2});
  assert.equal(calls.length,count*2);
  globalThis.fetch=async()=>new Response('unavailable',{status:503});
  await cron('2026-07-07T01:00Z');
  const outage=await api();
  assert.match(outage.state.error,/503/);
  assert.equal(outage.state.successAt,active.state.successAt);
  assert.deepEqual(outage.display,original.display);
  assert.deepEqual((await api(null,'','/api/lobby-tv')).display,original.display);
});

test('Worker-Kompatibilität: manuelle Umleitungen, keine Weitergabe des Schlüssels',async t=>{
  const {api}=fixture(t);
  const mock=globalThis.fetch;
  const modes=[];
  globalThis.fetch=async (url,options)=>{
    modes.push(options?.redirect);
    return mock(url,options);
  };
  const saved=await api(sample);
  assert.equal(saved.status,200);
  assert.deepEqual(modes,['manual','manual','manual']);
  let requests=0;
  globalThis.fetch=async()=>{requests++;return Response.redirect('https://example.invalid/',302);};
  const failed=await api({action:'refresh',revision:1});
  assert.equal(requests,1);
  assert.match(failed.state.error,/Kanal.*Weiterleitung.*302/);
  assert.deepEqual(failed.display,saved.display);
  globalThis.fetch=async url=>{throw new TypeError('fetch failed '+url);};
  const error=await api({action:'refresh',revision:2});
  assert.match(error.state.error,/Kanal.*Worker/);
  assert.doesNotMatch(error.state.error,/test-only|https:/);
});
