const ids=new Set(['eight','tour','rooks','cover','swap','bishops','kings','short','knights','closed']);
const number=n=>Number.isSafeInteger(n)&&n>=0;
function valid(id,s){
  if(!ids.has(id)||!s||typeof s!=='object'||Array.isArray(s))return false;
  const keys=['moves','elapsed','attempts','actions','assisted','seen','best','helped','collection','updated'];
  return Object.keys(s).every(k=>keys.includes(k))&&
    ['elapsed','attempts','actions','updated'].every(k=>number(s[k]))&&
    ['assisted','seen','helped'].every(k=>typeof s[k]==='boolean')&&
    (s.best===null||number(s.best))&&Array.isArray(s.moves)&&s.moves.length<=1024&&
    s.moves.every(n=>number(n)&&n<(id==='swap'?4096:64))&&
    Array.isArray(s.collection)&&s.collection.length<=(id==='eight'?12:0)&&
    s.collection.every(row=>Array.isArray(row)&&row.length===8&&row.every(n=>number(n)&&n<64));
}
// A rotation or reflection found on another device is still the same pattern.
function pattern(row){
  const variants=[];
  for(let turn=0;turn<4;turn++){
    for(const mirror of [0,7])variants.push(row.map(a=>a^mirror).sort((a,b)=>a-b).join(','));
    row=row.map(a=>8*(a%8)+7-(a>>3));
  }
  return variants.sort()[0];
}
export async function knobelProgress(db,userId,patch){
  if(patch!==undefined&&(!patch||typeof patch!=='object'||Array.isArray(patch)||
      !Object.entries(patch).every(([id,s])=>valid(id,s))))return null;
  await db.prepare('CREATE TABLE IF NOT EXISTS knobel_progress (user_id TEXT PRIMARY KEY, data TEXT NOT NULL)').run();
  const read=async()=> (await db.prepare('SELECT data FROM knobel_progress WHERE user_id=?').bind(userId).first())?.data;
  for(let retry=0;retry<5;retry++){
    const raw=await read(), all=JSON.parse(raw||'{}');
    if(!patch)return all;
    for(const [id,s] of Object.entries(patch)){
      const old=all[id];
      if(!old){all[id]=s;continue;}
      const rows=new Map([...old.collection,...s.collection].map(row=>[pattern(row),row]));
      all[id]={...(old.updated>s.updated?old:s),best:old.best===null?s.best:s.best===null?old.best:Math.min(old.best,s.best),
        seen:old.seen||s.seen,helped:old.helped||s.helped,collection:[...rows.values()].slice(0,12),attempts:Math.max(old.attempts,s.attempts)};
    }
    const result=raw===undefined?
      await db.prepare('INSERT OR IGNORE INTO knobel_progress(user_id,data) VALUES(?,?)').bind(userId,JSON.stringify(all)).run():
      await db.prepare('UPDATE knobel_progress SET data=? WHERE user_id=? AND data=?').bind(JSON.stringify(all),userId,raw).run();
    if(result.meta.changes)return all;
  }
  throw Error('Concurrent update');
}
