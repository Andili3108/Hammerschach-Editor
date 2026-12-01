// Optional browser integration suite: npm install --no-save playwright
// node tests/live-board-browser.mjs (or set PLAYWRIGHT_MODULE to its entry file).
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {handleLiveBoardApi} from '../src/live-board.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../../Gamer/',import.meta.url));
const env={LIVE_BOARD_DISCOVERY:'0',LIVE_BOARD_DEMO:'1',LIVE_BOARD_EVENTS:JSON.stringify([{id:'club',title:'Vereinsabend · Testübertragung',category:'club',source:{type:'demo'}},{id:'open',title:'Gamer Open · Testrunde',category:'tournament',source:{type:'demo'}}])};
const user={id:'test-user',username:'Andili',isAdmin:true};
const helpers={json:(data,init)=>new Response(JSON.stringify(data),init),lookupAuthSession:async(e,t)=>t==='Bearer test-token'?{user}:null,bearerTokenFromRequest:r=>r.headers.get('authorization')};
const server=http.createServer(async(req,res)=>{
  try{
    const requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=path.resolve(root,'.'+(requested==='/'?'/index.html':requested));
    if(!file.startsWith(root))throw Error('path');
    const data=await fs.readFile(file);res.setHeader('content-type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':'text/html');res.end(data);
  }catch(_){res.statusCode=404;res.end('missing');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const local=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
try{
  for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['ipad',820,1180,true],['iphone',390,844,true]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
    let config={version:2,slots:[{slotId:'tv1',enabled:true,mode:'playlist',playlistId:'PLabcdefghijk',manualVideoId:'abcdefghijk',channelId:'@ExistingChannel',liveBoardsEnabled:true,liveBoardEvents:[{id:'open',title:'Gamer Open',category:'tournament'}],stream:{kind:'playlist',playlistId:'PLabcdefghijk'}},{slotId:'tv2',enabled:false,mode:'manual'},{slotId:'tv3',enabled:true,mode:'channel'}]};
    let saved=null;
    await context.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===local)return route.continue();
      if(url.pathname==='/api/admin/tv'&&req.method()==='POST'){saved=req.postDataJSON();config={...saved};return route.fulfill({json:{ok:true,tv:config}});}
      if(url.pathname==='/api/tv')return route.fulfill({json:{ok:true,tv:config}});
      if(url.pathname.startsWith('/api/'))return route.fulfill({json:{ok:true,user,stats:{},tournaments:[],games:[],members:[],offers:[],messages:[],items:[],entries:[],series:[],unread:0,unreadCount:0}});
      return route.abort();
    });
    await context.routeWebSocket(/.*/,socket=>socket.close());
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(local);await page.waitForFunction(()=>typeof TvLiveBoards!=='undefined');
    await page.evaluate(user=>{onlineAuthToken='test-token';onlineAuthUser=user;updateAuthUi();openEmbeddedToolFromCurrentContext('tv');},user);
    await page.locator('#tvRegieOpen').waitFor({state:'visible'});
    assert.equal(await page.locator('#tvAdminCard').isVisible(),false);
    const stage=await page.locator('.tv-player-wrap').boundingBox();
    const openerBounds=await page.locator('#tvRegieOpen').boundingBox();
    for(const button of await page.locator('[data-tv-slot]:visible').all()){
      const r=await button.boundingBox();
      const clip=await page.locator('#tvChannelSwitcher').boundingBox();
      r.width=Math.max(0,Math.min(r.x+r.width,clip.x+clip.width)-r.x);
      assert.ok(r.x+r.width<=openerBounds.x || r.x>=openerBounds.x+openerBounds.width || r.y+r.height<=openerBounds.y || r.y>=openerBounds.y+openerBounds.height,'Regie does not cover sender buttons');
    }
    for(const theme of ['light','soft','dark']){
      await page.evaluate(theme=>{document.documentElement.classList.toggle('dark-mode',theme==='dark');document.documentElement.classList.toggle('soft-mode',theme==='soft');},theme);
      await page.locator('#tvRegieOpen').click();
      const bounds=await page.locator('#tvAdminDialog').boundingBox();
      
      assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=height+1,`${name} ${theme} dialog fits`);
      assert.equal(await page.evaluate(()=>{const e=document.getElementById('tvAdminDialog');return e.scrollWidth<=e.clientWidth+1;}),true,'no horizontal overflow');
      assert.equal(await page.locator('#tvChannelIdField').isVisible(),false);
      await page.screenshot({path:`/tmp/gamertv-${name}-${theme}.png`});
      await page.locator('#tvRegieCancel').click();
      assert.deepEqual(await page.locator('.tv-player-wrap').boundingBox(),stage,'modal preserves stage geometry');
    }
    await page.locator('#tvRegieOpen').click();
    await page.locator('#tvModeSelect').selectOption('auto-channel');
    await page.locator('#tvAutoChannel').fill('@TheBigGreek');
    await page.locator('#tvAutoFilter').fill('Schach-WM 2026');
    assert.equal(await page.locator('#tvPlaylistField').isVisible(),false);
    page.once('dialog',dialog=>dialog.dismiss());await page.locator('#tvRegieSlot').selectOption('tv2');
    assert.equal(await page.locator('#tvRegieSlot').inputValue(),'tv1');
    page.once('dialog',dialog=>dialog.accept());await page.locator('#tvRegieSlot').selectOption('tv2');
    await page.locator('#tvEnabledInput').check();
    page.once('dialog',dialog=>dialog.accept());await page.locator('#tvRegieSlot').selectOption('tv1');
    assert.equal(await page.locator('#tvAutoFilter').inputValue(),'Schach-WM 2026');
    page.once('dialog',dialog=>dialog.dismiss());await page.locator('#tvRegieClose').click();
    assert.equal(await page.locator('#tvAdminDialog').isVisible(),true);
    await page.locator('#tvSaveBtn').click();await page.locator('#tvAdminDialog').waitFor({state:'hidden'});
    assert.equal(saved.slots[0].autoChannel,'@TheBigGreek');assert.equal(saved.slots[0].playlistUrl,'PLabcdefghijk');assert.equal(saved.slots[0].videoUrl,'abcdefghijk');assert.equal(saved.slots[0].channelId,'@ExistingChannel');assert.equal(saved.slots[0].liveBoardEvents[0].id,'open');assert.equal(saved.slots[1].enabled,true);
    await page.locator('#tvRegieOpen').click();await page.locator('#tvAutoFilter').fill('discard me');page.once('dialog',d=>d.accept());await page.keyboard.press('Escape');
    await page.locator('#tvRegieOpen').click();assert.equal(await page.locator('#tvAutoFilter').inputValue(),'Schach-WM 2026');await page.locator('#tvRegieCancel').click();
    // Real UI + fake player transport: background refresh must not cue/load.
    await page.evaluate(()=>{
      const items=[{videoId:'aaaaaaaaaaa',title:'Erstes Video',position:0},{videoId:'bbbbbbbbbbb',title:'Zweites Video',position:1}];
      const stream={kind:'collection',playlistId:'auto-test',videoId:'aaaaaaaaaaa',playlistItems:items};
      window.playerCalls=[];hammerschachTvYoutubePlayerReady=true;hammerschachTvYoutubePlayer={cueVideoById:v=>playerCalls.push(['cue',v]),loadVideoById:v=>playerCalls.push(['load',v]),stopVideo:()=>{},destroy:()=>{}};
      window.collectionData={version:2,slots:[{slotId:'tv1',enabled:true,mode:'auto-channel',stream}]};
      renderHammerschachTv(collectionData);playerCalls.length=0;
      collectionData.slots[0].stream={...stream,videoId:'ccccccccccc',playlistItems:[{videoId:'ccccccccccc',title:'Neuer Treffer',position:0},...items]};
      renderHammerschachTv(collectionData,{populateAdmin:false});
    });
    assert.equal(await page.evaluate(()=>playerCalls.length),0,'refresh does not interrupt playback');
    await page.locator('#tvPlaylistOpenBtn').click();await page.locator('.tv-playlist-video-card').filter({hasText:'Zweites Video'}).click();
    assert.deepEqual(await page.evaluate(()=>playerCalls),[['load','bbbbbbbbbbb']]);
    for(const role of ['member','guest']){
      await page.evaluate(role=>{onlineAuthUser=role==='guest'?null:{id:'member',isAdmin:false};updateAuthUi();},role);
      assert.equal(await page.locator('#tvRegieOpen').isVisible(),false);
      await page.evaluate(()=>openTvRegie());assert.equal(await page.locator('#tvAdminDialog').isVisible(),false);
    }
    assert.deepEqual(errors,[],`${name} page errors`);
    console.log(`${name}: themes, modal, drafts, sources, roles and playback passed`);
    await context.close();
  }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
