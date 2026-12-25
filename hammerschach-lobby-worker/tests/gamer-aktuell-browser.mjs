// Run with PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE when not installed globally.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../../Gamer/',import.meta.url));
const server=http.createServer(async(req,res)=>{try{let file=path.join(root,new URL(req.url,'http://localhost').pathname);if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');res.setHeader('content-type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':'text/html');res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const local=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});

// Real Gamer document and scripts; isolated API responses, no production writes.
try {
 for(const [name,width,height,touch,startVisible,lobbyVisible] of [
  ['desktop',1440,1000,false,true,true],['ipad-large-landscape',1194,834,true,true,true],
  ['ipad-landscape',1024,768,true,false,true],['ipad-portrait',768,1024,true,true,true],
  ['iphone-375',375,812,true,true,true],['iphone-portrait',390,844,true,true,true],['iphone-landscape',844,390,true,false,false]]) {
  const context=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,isMobile:touch});
  let enabled=true,empty=false,until=Date.now()+25*86400000,multiple=false;
  const errors=[];
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin===local)return route.continue();
   if(!u.pathname.startsWith('/api/'))return route.abort();
   let data={ok:true,items:[],messages:[],members:[],games:[],offers:[],stats:{},allowed:true,firstVisit:false};
   if(u.pathname==='/api/gamer-aktuell') {
    const preview=u.searchParams.get('mode')==='preview';
    const authorized=route.request().headers().authorization==='Bearer Andili';
    if(preview&&!authorized)return route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({ok:false})});
    data={ok:true,interval:5,serverNow:Date.now(),next:Date.now()+60000,items:!empty&&(enabled||preview)?[
     {id:'a',text:'Im Gamer TV1: Die Schachweltmeisterschaft-Analysen mit TheBigGreek',action:{type:'tv',id:'tv1'},until},
     ...(multiple?[{id:'b',text:'Zweite Meldung',until}]:[])]:[]};
   }
   if(u.pathname==='/api/gamer-aktuell'&&u.searchParams.get('mode')==='manage')data={ok:true,enabled,interval:5,revision:1,entries:[],areas:[]};
   if(u.pathname==='/api/seasonal-design')data.christmasEnabled=true;
   if(u.pathname==='/api/tv')data.tv={version:2,slots:[{slotId:'tv1',enabled:true,title:'Test TV1',stream:{kind:'video',videoId:'abcdefghijk'}}]};
   return route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
  });
  await context.routeWebSocket(/.*/,socket=>socket.close());
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(local);await page.waitForFunction(()=>window.GamerAktuell);
  const start=page.locator('[data-aktuell=start]'),lobby=page.locator('[data-aktuell=lobby]');
  async function check(locator,visible){await page.waitForTimeout(100);assert.equal(await locator.isVisible(),visible,name);}
  async function refresh(){await page.evaluate(()=>GamerAktuell.refresh());await page.waitForTimeout(100);}
  async function login(username){await page.evaluate(username=>saveAuthState(username,{id:username,username,isAdmin:username==='Andili'}),username);}
  await check(start,startVisible);
  if(touch && height>width) {
   const layout=await start.evaluate(el=>{
    const rect=el.getBoundingClientRect(),header=el.closest('header');
    const status=header.querySelector(header.id==='mobileNavTestHeader'?'#mobileNavTestStatus':'#status').getBoundingClientRect();
    const text=el.querySelector('.aktuell-text');
    return rect.top>=status.bottom-1 && rect.right<=innerWidth && text.scrollWidth<=text.clientWidth+1;
   });
   assert.ok(layout,name+' Besuchermeldung unter Status, Text vollständig');
   await start.locator('.aktuell-item').tap();await page.waitForFunction(()=>tvToolActive);
   await page.evaluate(()=>closeEmbeddedTools());await check(start,true);
  }
  for(const role of ['Mitglied','Andili']) {
   await login(role);
   for(const publicOn of [false,true])for(const previewOn of [false,true]) {
    enabled=publicOn;await page.evaluate(v=>GamerAktuell.previewLobby(v),previewOn);await refresh();
    await check(lobby,lobbyVisible&&(publicOn||(role==='Andili'&&previewOn)));
   }
  }
  if(lobbyVisible && touch && height>width) {
   await check(lobby,true);
   const layout=await lobby.evaluate(el=>{
    const rect=node=>node.getBoundingClientRect();
    const chat=rect(document.getElementById('lobbyChatTab')),r=rect(el),online=rect(document.querySelector('.global-chat-presence'));
    const lines=new Set(Array.from(el.querySelectorAll('.aktuell-item > span')).flatMap(span=>{
     const range=document.createRange();range.selectNodeContents(span);
     return Array.from(range.getClientRects(),rect=>Math.round(rect.bottom));
    })).size;
    return {below:r.top>=Math.max(chat.bottom,online.bottom) && r.left<=chat.left+1 && r.right>=online.right-1,lines,between:chat.right<=r.left && r.right<=online.left, sameRow:r.top<chat.bottom && r.bottom>online.top,
     fits:el.scrollWidth<=el.clientWidth && online.right<=innerWidth, width:Math.round(r.width)};
   });
   console.log(name,layout);assert.ok(layout.fits);
   assert.ok(layout.below && layout.lines<=2);
  } else if(lobbyVisible) {
   for(const holiday of [false,true]) {
    await page.evaluate(on=>document.documentElement.classList.toggle('christmas-mode',on),holiday);
    await check(lobby,true);
    const geometry=await lobby.evaluate(strip=>{
     const box=el=>el.getBoundingClientRect();
     const header=strip.closest('header'),r=box(strip);
     const compact=header.id==='mobileNavTestHeader';
     const status=box(header.querySelector(compact?'#mobileNavTestStatus':'#status'));
     const branches=[...header.querySelectorAll('.lobby-christmas-branch')].map(box).filter(b=>b.width);
     const collisions=[...header.querySelectorAll('button,.lobby-christmas-branch')].filter(el=>!strip.contains(el)).map(box)
      .filter(b=>b.width && r.left<b.right && r.right>b.left && r.top<b.bottom && r.bottom>b.top);
     return {above:r.bottom<=status.top+1,collisions:collisions.length,branches:branches.length,
      between:branches.length===2 && branches[0].right<=r.left && branches[1].left>=r.right,
      fits:strip.querySelector('.aktuell-text').clientWidth>=strip.querySelector('.aktuell-text').scrollWidth};
    });
    console.log(name,holiday?'Weihnachten':'Standard',geometry);
    assert.ok(geometry.above);assert.equal(geometry.collisions,0);
    if(holiday && width>=1101)assert.ok(geometry.between);
    if(name==='desktop')assert.ok(geometry.fits);
   }
  }
  enabled=false;await page.evaluate(()=>saveAuthState('',null));await refresh();await check(start,false);
  enabled=true;await refresh();await check(start,startVisible);
  empty=true;await refresh();await check(start,false);empty=false;await refresh();
  if(name==='desktop') {
   await login('Andili');enabled=false;await page.evaluate(()=>GamerAktuell.previewLobby(false));await refresh();await check(lobby,false);
   await page.evaluate(()=>document.getElementById('aktuellAdminOpen').click());
   const admin=page.locator('.aktuell-admin');await admin.locator('[data-body]').waitFor({state:'visible'});
   await admin.locator('[data-preview=start]').click();await admin.locator('[data-preview-strip]').waitFor({state:'visible'});
   assert.match(await admin.locator('[data-preview-note]').textContent(),/1 gültige/);
   await admin.locator('[data-preview-live]').check();await admin.locator('[data-close]').click();await check(lobby,true);
   for(const scheme of ['light','soft','dark']) {
    await page.evaluate(scheme=>setColorScheme(scheme),scheme);await check(lobby,true);
    if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'lobby-'+scheme+'.png')});
   }
   await page.evaluate(()=>document.getElementById('aktuellAdminOpen').click());
   await admin.locator('[data-preview-live]').uncheck();await admin.locator('[data-close]').click();await check(lobby,false);
   enabled=true;await page.evaluate(()=>saveAuthState('',null));await refresh();
   for(const scheme of ['light','soft','dark'])for(const fit of [false,true]) {
    await page.evaluate(({scheme,fit})=>{setColorScheme(scheme);window.HammerschachSettings.screenFitActive=()=>fit;dispatchEvent(new Event('hammerschach:screen-fit-preference'));},{scheme,fit});
    await check(start,true);
    assert.equal(await page.evaluate(()=>HammerschachScreenFit.enabled),fit);
    const box=await start.boundingBox();assert.ok(box.width>100&&box.height>10);
    if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'aktuell-'+scheme+'-'+fit+'.png')});
   }
   await start.locator('.aktuell-item').click();await page.waitForFunction(()=>tvToolActive);
   assert.match(await page.locator('#tvPlayerFrame').getAttribute('src'),/abcdefghijk/);
   await page.evaluate(()=>closeEmbeddedTools());await check(start,true);
   multiple=true;await refresh();
   assert.equal(await start.locator('.aktuell-pause').isVisible(),true);
   await page.waitForTimeout(5400);assert.equal(await start.locator('.aktuell-text').textContent(),'Zweite Meldung');
   await start.locator('.aktuell-pause').click();assert.match(await start.locator('.aktuell-pause').getAttribute('aria-label'),/fortsetzen/);
   await start.locator('.aktuell-pause').click();
   multiple=false;until=Date.now()+1000;await refresh();await check(start,true);await page.waitForTimeout(1200);await check(start,false);
  }
  assert.deepEqual(errors,[],name+' browser errors');
  console.log(name+': passed');await context.close();
 }
}finally{await browser.close();server.close();}
