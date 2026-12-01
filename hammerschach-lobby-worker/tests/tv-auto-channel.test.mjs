import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import vm from 'node:vm';
import {resolveAutoChannel,autoSourceKey,parseYoutubeFeed} from '../src/tv-auto-channel.js';
const channel='UC_x5XG1OV2P6uZZ5FSM9Ttw';
const config={slotId:'tv1',autoChannel:channel,autoFilter:'schach-WM',autoSort:'newest'};
const video=(id,title,date)=>({id,title,date});
const a=video('aaaaaaaaaaa','SCHACH-WM 2026 &amp; Analyse','2026-11-29T10:00:00Z');
const b=video('bbbbbbbbbbb','Schach-WM Runde 2','2026-11-30T10:00:00Z');
const feed=items=>`<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015"><yt:channelId>${channel}</yt:channelId>${items.map(v=>`<entry><yt:channelId>${channel}</yt:channelId><yt:videoId>${v.id}</yt:videoId><title>${v.title}</title><published>${v.date}</published><author><name>Testkanal</name></author></entry>`).join('')}</feed>`;
function database(){
  const db=new DatabaseSync(':memory:');
  const wrap=(sql,args=[])=>({bind(...v){return wrap(sql,v);},async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){return {meta:db.prepare(sql).run(...args)};}});
  return {prepare:sql=>wrap(sql),batch:async statements=>{db.exec('BEGIN');try{const results=[];for(const s of statements)results.push(await s.run());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}},close:()=>db.close()};
}
function upstream(t,items){
  const old=globalThis.fetch;let current=items,calls=0,broken=false;
  globalThis.fetch=async url=>{calls++;if(broken)return new Response('unavailable',{status:503});if(String(url).includes('/feeds/'))return new Response(feed(current));if(String(url).includes('/oembed'))return Response.json({type:'video',html:'<iframe></iframe>'});throw Error('Unexpected upstream');};
  t.after(()=>{globalThis.fetch=old;});return {set:value=>{current=value;},fail:()=>{broken=true;},calls:()=>calls};
}
test('durable deduplication, feed limit, filter, sort, and outage retention',async t=>{
  const DB=database();t.after(()=>DB.close());const mock=upstream(t,[a,b,video('ccccccccccc','Andere Sendung',a.date)]),env={DB};
  let result=await resolveAutoChannel(env,config,{refresh:true,force:true});
  assert.deepEqual(result.stream.playlistItems.map(v=>v.videoId),[b.id,a.id]);assert.equal(result.autoStatus.count,2);assert.match(result.stream.playlistItems[1].title,/& Analyse/);
  mock.set([b]);await resolveAutoChannel(env,config,{refresh:true,force:true});
  result=await resolveAutoChannel(env,{...config,autoSort:'oldest'});assert.deepEqual(result.stream.playlistItems.map(v=>v.videoId),[a.id,b.id]);
  const before=mock.calls();await resolveAutoChannel(env,config);assert.equal(mock.calls(),before,'public read never fetches YouTube');
  await resolveAutoChannel(env,config,{refresh:true});assert.equal(mock.calls(),before,'fresh scheduler result stays cached');
  mock.fail();result=await resolveAutoChannel(env,config,{refresh:true,force:true});assert.equal(result.autoStatus.count,2);assert.ok(result.autoStatus.error);assert.ok(result.autoStatus.successAt);
});
test('temporary oEmbed denial preserves the last collection',async t=>{
  const DB=database();t.after(()=>DB.close());upstream(t,[a]);const env={DB};
  await resolveAutoChannel(env,config,{refresh:true,force:true});
  globalThis.fetch=async url=>String(url).includes('/feeds/')?new Response(feed([a])):new Response('blocked',{status:403});
  const result=await resolveAutoChannel(env,config,{refresh:true,force:true});
  assert.equal(result.autoStatus.count,1);assert.match(result.autoStatus.error,/Einbettungsprüfung/);
});
test('sender and filter changes isolate results; sort preserves collection identity',async t=>{
  const DB=database();t.after(()=>DB.close());upstream(t,[a]);const env={DB};await resolveAutoChannel(env,config,{refresh:true});
  assert.equal((await resolveAutoChannel(env,{...config,slotId:'tv2'})).stream,null);
  assert.equal((await resolveAutoChannel(env,{...config,autoFilter:'anderes'})).stream,null);
  assert.equal((await resolveAutoChannel(env,{...config,autoChannel:'UCaaaaaaaaaaaaaaaaaaaaaa'})).stream,null);
  assert.equal(await autoSourceKey(config),await autoSourceKey({...config,autoSort:'oldest'}));
  assert.notEqual(await autoSourceKey(config),await autoSourceKey({...config,autoChannel:channel.toUpperCase()}));
});
test('handles require official API; no scraping and useful error',async t=>{
  const DB=database();t.after(()=>DB.close());const mock=upstream(t,[]);
  const result=await resolveAutoChannel({DB},{...config,autoChannel:'@TheBigGreek'},{refresh:true});
  assert.equal(mock.calls(),0);assert.match(result.autoStatus.error,/YOUTUBE_API_KEY/);assert.equal(result.stream,null);
});
test('official API fallback resolves handle and excludes non-embeddable videos',async t=>{
  const DB=database();t.after(()=>DB.close());const old=globalThis.fetch;t.after(()=>{globalThis.fetch=old;});let channelCalls=0;
  globalThis.fetch=async address=>{const url=new URL(address);if(url.pathname.includes('/feeds/'))return new Response('down',{status:503});
    if(url.pathname.endsWith('/channels')){channelCalls++;assert.equal(url.searchParams.get('forHandle'),'@TheBigGreek');return Response.json({items:[{id:channel}]});}
    if(url.pathname.endsWith('/playlistItems'))return Response.json({items:[a,b].map(v=>({contentDetails:{videoId:v.id,videoPublishedAt:v.date},snippet:{title:v.title}}))});
    if(url.pathname.endsWith('/videos'))return Response.json({items:[{id:a.id,status:{embeddable:true,privacyStatus:'public'}},{id:b.id,status:{embeddable:false,privacyStatus:'public'}}]});
    throw Error('Unexpected upstream');};
  const env={DB,YOUTUBE_API_KEY:'fake-test-key'},c={...config,autoChannel:'@TheBigGreek'};
  let result=await resolveAutoChannel(env,c,{refresh:true,force:true});assert.equal(result.autoStatus.method,'api');assert.deepEqual(result.stream.playlistItems.map(v=>v.videoId),[a.id]);
  await resolveAutoChannel(env,c,{refresh:true,force:true});assert.equal(channelCalls,1);
});
test('parallel refreshes share work',async t=>{const DB=database();t.after(()=>DB.close());const mock=upstream(t,[a]);await Promise.all([resolveAutoChannel({DB},config,{refresh:true}),resolveAutoChannel({DB},config,{refresh:true})]);assert.equal(mock.calls(),2);});
test('invalid/foreign feeds rejected',()=>{assert.equal(parseYoutubeFeed(feed([a]).replace('<yt:channelId>'+channel,'<yt:channelId>'+channel.slice(2)),channel).length,1);assert.throws(()=>parseYoutubeFeed('<html>blocked</html>',channel));assert.throws(()=>parseYoutubeFeed(feed([a]),'UCaaaaaaaaaaaaaaaaaaaaaa'));assert.throws(()=>parseYoutubeFeed(feed([a]).replace('</entry>',''),channel));});
const source=fs.readFileSync(new URL('../src/index.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/^export class /gm,'class ').replace(/^export default /m,'const worker = ');
function fixture(){const c=vm.createContext({URL,Request,Response,Headers,TextEncoder,TextDecoder,setTimeout,clearTimeout,console});vm.runInContext(source,c);return c;}
test('normalization preserves every source and Liveboard configuration; public DTO hides diagnostic status',()=>{
  const c=fixture(),value=c.normalizeTvConfig({mode:'auto-channel',autoChannel:'https://www.youtube.com/@TheBigGreek',autoFilter:'Schach-WM',autoSort:'oldest',channelId:'@OtherChannel',manualVideoId:a.id,playlistId:'PLabcdefghijk',liveBoardsEnabled:true,liveBoardEvents:[{id:'one',title:'Turnier'}]});
  assert.equal(value.autoChannel,'@TheBigGreek');assert.equal(value.channelId,'@OtherChannel');assert.equal(value.manualVideoId,a.id);assert.equal(value.playlistId,'PLabcdefghijk');assert.equal(value.liveBoardEvents.length,1);
  assert.equal(c.tvDto(value,{autoStatus:{error:'private'}},false).autoStatus,undefined);assert.equal(c.tvDto(value,{autoStatus:{count:2}},true).autoStatus.count,2);
});
test('admin guard denies guests and ordinary members before write or refresh',async()=>{
  const c=fixture();vm.runInContext(`lookupAuthSession=async()=>null;`,c);
  let result=await c.requireAdminSession(new Request('https://test/api/admin/tv'),{});assert.equal(result.ok,false);assert.equal(result.response.status,401);
  vm.runInContext(`lookupAuthSession=async()=>({user:{id:'ordinary',username:'Member'}});`,c);
  result=await c.requireAdminSession(new Request('https://test/api/admin/tv/refresh'),{});assert.equal(result.ok,false);assert.equal(result.response.status,403);
});
