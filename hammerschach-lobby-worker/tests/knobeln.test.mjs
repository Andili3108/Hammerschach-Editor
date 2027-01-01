import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {knobelProgress} from '../src/knobel-progress.js';
import {getArea} from '../src/aktuell-ziele.js';
const source=name=>readFileSync(new URL('../../Gamer/Knobeln/'+name+'.js',import.meta.url),'utf8');
const R=vm.runInNewContext(source('rules')+'\nKnobelRules');
for(const p of R.puzzles)test(p.title+' – alle Muster und schrittweise Hilfe',()=>{
 const samples=R.examples(p);
 assert.ok(samples.length);
 for(const m of samples){
   assert.ok(R.position(p,m).solved);
   assert.ok(!R.position(p,m.slice(0,-1)).solved);
 }
 const path=[];
 while(!R.position(p,path).solved){
   const next=R.next(p,path);
   assert.equal(typeof next,'number');
   path.push(next);assert.ok(path.length<=65);
 }
});
test('Symmetrien, ungültige Setzungen und Sackgassen',()=>{
 assert.equal(R.queens.length,92);assert.equal(R.unique.size,12);
 assert.equal(new Set(R.queens.map(R.signature)).size,12);
 const p=id=>R.puzzles.find(t=>t.id===id);
 assert.equal(R.position(p('eight'),[0,1,2,3,4,5,6,7]).solved,false);
 assert.equal(R.next(p('eight'),[0,1]),null);
 assert.equal(R.position(p('eight'),[0,0]).cells.length,0);
 assert.equal(R.position(p('tour'),[0,17,0]),null);
 assert.equal(R.position(p('short'),[63]),null);
 assert.equal(R.distance,6);assert.equal(R.examples(p('swap'))[0].length,16);
 assert.equal(R.position(p('swap'),[1]),null);
 assert.equal(R.position(p('cover'),[0,1,2,3,4]).solved,false);
 assert.equal(getArea('knobeln').button,'knobelToolBtn');
});
function database(t){
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 return {prepare(query){let args=[];return {bind(...values){args=values;return this;},
 async first(){return sql.prepare(query).get(...args);},async run(){return {meta:sql.prepare(query).run(...args)};}};}};
}
function session(t,db,member=false){
 const local=new Map(), listeners={},elements={};
 function element(id){
   return elements[id]??={classList:{toggle(){}},addEventListener:(key,cb)=>listeners[id+key]=cb,contains:()=>false,
     querySelector:q=>element(q),replaceChildren(){this.innerHTML='';},showModal(){this.open=true;},close(){this.open=false;}};
 }
 const ctx=vm.createContext({document:{getElementById:element,documentElement:element('html'),addEventListener(){}},
  window:{addEventListener:(key,cb)=>listeners[key]=cb,scrollTo(){}},performance,AbortSignal,clearTimeout,setTimeout,clearInterval,setInterval,
  localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},onlineAuthUser:member?{id:'one'}:null,onlineAuthToken:member?'token':'',
  authApi:async(url,options)=>({progress:await knobelProgress(db,ctx.onlineAuthUser.id,options?.body?JSON.parse(options.body):undefined)}),
  HammerschachPreferences:{get:()=> 'cburnett'},pieceSetPresets:[{id:'cburnett',paths:{Q:'Q',R:'R',N:'N',B:'B',K:'K',n:'n'}}]});
 const run=code=>vm.runInContext(code,ctx);
 for(const name of ['rules','progress','app'])run(source(name));
 const open=async()=>{run('setKnobelView(true)');await new Promise(r=>setImmediate(r));};
 const close=()=>run('setKnobelView(false)');
 t.after(close);
 const click=kn=>listeners.knobelRootclick({target:{closest:()=>({dataset:{kn}})}});
 return {ctx,run,click,open,close,local,html:()=>elements.knobelRoot.innerHTML};
}
test('Kontotrennung, Konflikt, Bestzeit und gespiegelte Sammlung',async t=>{
 const db=database(t),{run}=session(t,db);
 const a={...run('KnobelProgress.empty()'),best:2400,updated:8,collection:[R.queens[0]],moves:[2]};
 await knobelProgress(db,'one',{eight:a});
 assert.deepEqual(await knobelProgress(db,'two'),{});
 const b={...a,best:1200,updated:6,moves:[4],collection:[a.collection[0].map(x=>x^7)]};
 const out=(await knobelProgress(db,'one',{eight:b})).eight;
 assert.equal(out.best,1200);assert.equal(out.collection.length,1);assert.deepEqual(out.moves,[2]);
 assert.equal(await knobelProgress(db,'one',{eight:{...a,moves:[99]}}),null);
 assert.equal(await knobelProgress(db,'one',{unknown:a}),null);
});
test('Gast spielt alle zehn Rätsel per Klick, setzt fort und prüft Vorschau',async t=>{
 const {open,close,click,html}=session(t,database(t));
 await open();assert.match(html(),/0 von 10 gelöst/);
 click('eight');click('sq-0');close();await open();click('eight');assert.match(html(),/1 von 8 Figuren/);
 click('show');click('example');assert.match(html(),/Musterlösung · 1 \/ 12/);click('more');click('back');
 assert.match(html(),/1 von 8 Figuren/);click('overview');assert.match(html(),/0 von 10 gelöst/);
 for(const p of R.puzzles){
   click(p.id);if(p.id==='eight'){click('reset');click('restart');}
   for(const a of R.examples(p)[0]){
     if(p.id==='swap')click('sq-'+(a>>6));
     click('sq-'+(a%64));
   }
   assert.match(html(),/Selbstständig gelöst!/);click('overview');
 }
 assert.match(html(),/10 von 10 gelöst/);
 click('eight');click('saved');assert.match(html(),/Meine Sammlung · 1 \/ 1/);
});
test('Übernahme, Hilfe, Neustart und Gerätewechsel',async t=>{
 const db=database(t),a=session(t,db);
 await a.open();a.click('rooks');a.click('hint');for(let i=0;i<8;i++)a.click('sq-'+i*9);
 assert.match(a.html(),/Geschafft mit Hilfe/);a.close();
 a.ctx.onlineAuthToken='token';a.ctx.onlineAuthUser={id:'one'};
 await a.open();assert.match(a.html(),/Gastfortschritt übernehmen/);
 a.click('adopt');a.click('import');await new Promise(r=>setImmediate(r));a.close();
 const b=session(t,db,true);await b.open();assert.match(b.html(),/1 von 10 gelöst/);
 b.click('rooks');b.click('reset');assert.match(b.html(),/0 von 8 Figuren/);
 assert.equal((await knobelProgress(db,'one')).rooks.best,null);
});
test('Worker – ohne Anmeldung abgewiesen, angemeldet schreiben und lesen',async t=>{
 const {registerHooks}=await import('node:module');
 const hooks=registerHooks({resolve(name,context,next){
   return name==='cloudflare:sockets'?{shortCircuit:true,url:'data:text/javascript,export function connect(){throw Error("No SMTP in test")}'}:next(name,context);
 }});
 t.after(()=>hooks.deregister());
 const {default:worker}=await import('../src/index.js');
 const db=database(t);
 const call=(token,body)=>worker.fetch(new Request('https://test.invalid/api/account/knobeln',{
   method:body?'POST':'GET',headers:token?{authorization:'Bearer '+token}:{},body:body?JSON.stringify(body):undefined
 }),{DB:db});
 assert.equal((await call('')).status,401);
 const {createHash}=await import('node:crypto');
 await db.prepare('CREATE TABLE users(id TEXT, username TEXT)').run();
 await db.prepare('CREATE TABLE sessions(id TEXT,user_id TEXT,token_hash TEXT,expires_at TEXT)').run();
 await db.prepare("INSERT INTO users VALUES('one','Tester')").run();
 await db.prepare("INSERT INTO sessions VALUES('1','one',?,'2999-01-01')").bind(createHash('sha256').update('test').digest('hex')).run();
 const entry={...session(t,db).run('KnobelProgress.empty()'),moves:[0,17],updated:5};
 assert.equal((await call('test',{tour:entry})).status,200);
 assert.deepEqual((await (await call('test')).json()).progress.tour.moves,[0,17]);
 assert.equal((await call('test',{tour:{...entry,moves:[9876]}})).status,400);
});
test('Startwahl bei beiden Reisen und kürzester Weg',()=>{
 for(const id of ['tour','closed']){
   const p=R.puzzles.find(t=>t.id===id);
   for(const a of R.fields)assert.ok(R.jumps[a].includes(R.next(p,[a])));
 }
 assert.equal(R.next(R.puzzles.find(p=>p.id==='short'),[17,0]),null);
});
