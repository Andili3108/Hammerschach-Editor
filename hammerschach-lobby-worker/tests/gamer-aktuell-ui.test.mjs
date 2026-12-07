import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../../Gamer/js/gamer-aktuell.js',import.meta.url),'utf8');
function fixture({width=1440,coarse=false,short=800,orientation='landscape-primary',member=false,compact=false,reduced=false,tool=false}={}) {
  const timers=new Map(),apiCalls=[],buttons=[],animations=[];
  let nextTimer=0,feed=[{id:'a',text:'Titel',action:{type:'button',button:'webAppOpenBtn'}},{id:'b',text:'Ohne Link'}];
  class Node {
    constructor(tag){this.tagName=tag.toUpperCase();this.dataset={};this.classList={toggle(){}};this.children=[];this.hidden=false;}
    setAttribute(k,v){this[k]=v;}
    getAttribute(k){return this[k];}
    append(...nodes){this.children.push(...nodes);}
    replaceChildren(...nodes){this.children=nodes;}
    focus(){}
    click(){return this.onclick?.();}
    animate(frames){const a={frames,cancel(){}};animations.push(a);return a;}
  }
  const start=new Node('div'),lobby=new Node('div');start.dataset.aktuell='start';lobby.dataset.aktuell='lobby';
  start.hidden=lobby.hidden=true;
  const classes=new Set([member?'member-lobby-view':'visitor-start-view']);if(compact)classes.add('mobile-nav-test-active');
  const doc={hidden:false,documentElement:{classList:classes},createElement:t=>new Node(t),
    getElementById:id=>({parentElement:id==='globalChatOnlineCount'?{}:undefined,hidden:false,click:()=>buttons.push(id)}),querySelector:selector=>selector.includes('start')?start:lobby,querySelectorAll:()=>[start,lobby],addEventListener(){}};
  doc.documentElement.classList={contains:k=>classes.has(k)};
  const ctx=vm.createContext({document:doc,URLSearchParams,Date,innerWidth:width,onlineAuthUser:member?{}:null,
    onlineAuthToken:member?'simuliert':'',embeddedToolActive:()=>tool,
    screen:{width:short,height:1200,orientation:{type:orientation,addEventListener(){}}},
    matchMedia:q=>({matches:q.includes('coarse')?coarse:reduced,addEventListener(){},removeEventListener(){}}),
    MutationObserver:class{observe(){}},addEventListener(){},setTimeout(fn,delay){const id=++nextTimer;timers.set(id,{fn,delay});return id;},
    clearTimeout(id){timers.delete(id);},authApi:async path=>{apiCalls.push(path);return {items:feed,interval:8,serverNow:0,next:60000};}});
  ctx.window=ctx;vm.runInContext(source,ctx);
  return {apiCalls,buttons,start,lobby,ctx,animations,timers,
    setFeed:items=>{feed=items;ctx.GamerAktuell.refresh();},
    advance:()=>{const t=[...timers.values()].find(t=>t.delay===8000);assert.ok(t);t.fn();animations.at(-1)?.onfinish?.();},
    rotating:()=>[...timers.values()].some(t=>t.delay===8000)};
}
const tick=()=>new Promise(r=>setImmediate(r));
test('Layoutzustände steuern Anzeige und Abrufe vor dem Rendern',async()=>{
  for(const [options,expected] of [
    [{},'start'],[{member:true},'lobby'],[{width:1194,coarse:true},'start'],
    [{width:1024,coarse:true,compact:true},''],[{width:1024,member:true,coarse:true,compact:true},'lobby'],
    [{width:1024,coarse:true,member:true,orientation:'portrait-primary'},'lobby'],
    [{width:960,short:420,coarse:true,member:true},''],[{width:390,coarse:true},''],[{tool:true},'']]){
    const f=fixture(options);await tick();
    assert.equal(!f.start.hidden,expected==='start');assert.equal(!f.lobby.hidden,expected==='lobby');
    assert.equal(f.apiCalls.length,expected?1:0);
  }
});
test('Rotation, Pause, Fortsetzen, Einzelmeldung, Navigation, leerer Feed',async()=>{
  const f=fixture();await tick();
  assert.equal(f.start.children[0].children[1].textContent,'Titel');
  await f.start.children[0].click();assert.deepEqual(f.buttons,['webAppOpenBtn']);
  const pause=f.start.children[1];pause.click();assert.equal(f.rotating(),false);pause.click();assert.ok(f.rotating());
  f.advance();
  assert.equal(f.start.children[0].children[1].textContent,'Ohne Link');assert.equal(f.start.children[0].tagName,'SPAN');
  f.setFeed([{id:'b',text:'Einzeln'}]);await tick();assert.ok(pause.hidden);assert.equal(f.rotating(),false);
  f.setFeed([]);await tick();assert.ok(f.start.hidden);assert.equal(f.start.children.length,0);
});
test('Reduzierte Bewegung beginnt pausiert und wechselt auf Wunsch ohne Animation',async()=>{
  const f=fixture({reduced:true});await tick();assert.equal(f.rotating(),false);
  f.start.children[1].click();f.advance();assert.equal(f.animations.length,0);
  assert.equal(f.start.children[0].children[1].textContent,'Ohne Link');
});

test('Fernes Meldungsende überschreitet niemals die Browser-Timergrenze',async()=>{
  const f=fixture();await tick();
  for(const until of [2147483648,25*86400000,90*86400000]) {
    f.setFeed([{id:'long',text:'Lange gültig',until}]);await tick();
    assert.equal(f.start.hidden,false);
    assert.ok([...f.timers.values()].every(t=>t.delay<=60000));
    assert.ok([...f.timers.values()].some(t=>t.delay===60000));
  }
  f.setFeed([{id:'soon',text:'Endet bald',until:2000}]);await tick();
  const expiry=[...f.timers.values()].find(t=>t.delay===2000);
  assert.ok(expiry);expiry.fn();assert.equal(f.start.hidden,true);
});
