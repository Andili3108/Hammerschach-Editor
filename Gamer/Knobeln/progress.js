'use strict';
const KnobelProgress=(()=>{
 const R=KnobelRules, prefix='hammerschach.knobeln.v1.',endpoint='/api/account/knobeln';
 const owner=()=>onlineAuthToken&&onlineAuthUser?.id?'member.'+onlineAuthUser.id:'guest';
 const empty=()=>({moves:[],elapsed:0,attempts:0,actions:0,assisted:false,seen:false,best:null,helped:false,collection:[],updated:0});
 function clean(data){
   const out={};
   for(const p of R.puzzles){
     const s=data?.[p.id];
     if(!s||!Array.isArray(s.moves)||s.moves.length>1024||!R.position(p,s.moves))continue;
     const record={...empty(),moves:s.moves.slice()};
     for(const k of ['updated','elapsed','attempts','actions','best'])
       if(Number.isSafeInteger(s[k])&&s[k]>=0)record[k]=s[k];
     for(const k of ['assisted','seen','helped'])record[k]=s[k]===true;
     if(p.id==='eight'&&Array.isArray(s.collection)){
       const rows=new Map();
       for(const row of s.collection.slice(0,12))if(Array.isArray(row)&&row.length===8&&R.position(p,row)?.solved)rows.set(R.signature(row),row);
       record.collection=[...rows.values()];
     }
     out[p.id]=record;
   }
   return out;
 }
 function merge(a,b){
   if(!a)return b;
   if(!b)return a;
   const rows=new Map([...a.collection,...b.collection].map(row=>[R.signature(row),row]));
   return {...(a.updated>=b.updated?a:b),best:a.best===null?b.best:b.best===null?a.best:Math.min(a.best,b.best),
     seen:a.seen||b.seen,helped:a.helped||b.helped,attempts:Math.max(a.attempts,b.attempts),collection:[...rows.values()]};
 }
 function create(onStatus){
   const key=owner(),guest=key==='guest',localKey=prefix+key;
   let failed=false,offline=false,busy=false,timer,loading=!guest;
   function read(k){
     try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch{failed=true;return {};}
   }
   const cache=read(localKey)??{},data=clean(cache.data),dirty=new Set(Object.keys(data).filter(id=>cache.pending?.includes?.(id)));
   function status(){
     onStatus(guest?(failed?'Speicherung im Browser nicht möglich.':'In diesem Browser gespeichert.'):
       offline?(failed?'Speichern fehlgeschlagen.':'Nur lokal gespeichert · Konto nicht erreichbar.'):
       loading?'Konto wird geladen …':busy||dirty.size?'Konto wird aktualisiert …':'Im Konto gespeichert.',offline);
   }
   function persist(){
     try{localStorage.setItem(localKey,JSON.stringify({data,pending:[...dirty]}));failed=false;}catch{failed=true;}
     status();
   }
   async function flush(){
     clearTimeout(timer);
     if(guest||busy||loading||!dirty.size||key!==owner())return;
     const batch=Object.fromEntries([...dirty].map(id=>[id,data[id].updated]));
     busy=true;status();
     try{
       const body=JSON.stringify(Object.fromEntries([...dirty].map(id=>[id,data[id]])));
       const result=await authApi(endpoint,{method:'POST',body,keepalive:true});
       const saved=clean(result.progress);
       if(key!==owner())return;
       for(const [id,time] of Object.entries(batch)){
         if(!saved[id])throw Error();
         if(data[id].updated===time)dirty.delete(id);
         const merged=merge(data[id],saved[id]);
         // Do not change a board while its owner is moving a piece.
         for(const k of ['best','helped','seen','collection'])data[id][k]=merged[k];
       }
       offline=false;
     }catch{offline=true;}
     finally{busy=false;if(key===owner()){persist();if(!offline&&dirty.size)timer=setTimeout(flush,450);}}
   }
   function save(id){
     const s=data[id];s.updated=Math.max(Date.now(),s.updated+1);
     if(!guest)dirty.add(id);
     persist();clearTimeout(timer);if(!guest)timer=setTimeout(flush,600);
   }
   async function load(){
     if(!guest){
       try{
         const remote=clean((await authApi(endpoint,typeof AbortSignal.timeout==='function'?{signal:AbortSignal.timeout(7000)}:{})).progress);
         for(const [id,s] of Object.entries(remote))data[id]=merge(data[id],s);
       }catch{offline=true;}
     }
     loading=false;
     if(key===owner()){persist();if(!offline)await flush();}
   }
   function guestData(){return guest?{}:Object.fromEntries(Object.entries(clean(read(prefix+'guest').data)).filter(([,s])=>s.updated>0));}
   function adopt(){
     for(const [id,s] of Object.entries(guestData())){
       const current=data[id];
       data[id]=current?.actions?merge(current,{...s,updated:0}):merge({...s,updated:Date.now()},current);
       save(id);
     }
     flush();
   }
   return {key,guest,data,save,flush,load,status,guestData,adopt};
 }
 return {owner,empty,create,merge,clean};
})();
