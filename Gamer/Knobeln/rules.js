'use strict';
// Fields run from a1 (0) to h8 (63). Moves are stored, not board snapshots.
const KnobelRules=(()=>{
 const fields=Array.from({length:64},(_,i)=>i);
 const file=i=>i%8, rank=i=>i>>3;
 const name=i=>'abcdefgh'[file(i)]+(1+rank(i));
 function attacks(piece,a,b){
   const x=Math.abs(file(a)-file(b)), y=Math.abs(rank(a)-rank(b));
   if(a===b)return false;
   switch(piece){
     case 'Q':return x===y||!x||!y;
     case 'R':return !x||!y;
     case 'B':return x===y;
     case 'K':return Math.max(x,y)===1;
     case 'N':return x*y===2;
   }
 }
 const jumps=fields.map(a=>fields.filter(b=>attacks('N',a,b)));
 const puzzles=[
  ['eight','Acht Damen','Q',8,'Schwer','Stelle acht Damen so auf, dass keine eine andere angreift.','Plane pro Reihe und Linie genau eine Dame. Achte besonders auf lange Diagonalen.'],
  ['tour','Springerreise','N',0,'Schwer','Wähle ein Startfeld und besuche mit dem Springer jedes Feld genau einmal.','Springe bevorzugt auf Felder, von denen aus nur noch wenige freie Ziele erreichbar sind.'],
  ['rooks','Acht Türme','R',8,'Leicht','Setze acht Türme, die sich gegenseitig nicht angreifen.','Auf einer langen Diagonale hat jeder Turm seine eigene Reihe und Linie.'],
  ['cover','Fünf Damen','Q',5,'Schwer','Decke mit fünf Damen alle freien Felder ab. Die Damen dürfen einander angreifen.','Suche Felder, von denen aus die Damen mehrere noch freie Linien und Diagonalen erreichen.'],
  ['swap','Springertausch','N',0,'Mittel','Tausche Weiß und Schwarz auf dem kleinen Brett. Wähle jeweils einen beliebigen Springer und ein freies Sprungziel.','Das Mittelfeld ist unerreichbar. Die übrigen acht Felder bilden einen Rundweg.'],
  ['bishops','14 Läufer','B',14,'Mittel','Platziere 14 Läufer, die einander nicht angreifen.','Probiere zwei gegenüberliegende Brettränder. Beachte die Eckfelder.'],
  ['kings','16 Könige','K',16,'Mittel','Platziere 16 Könige außerhalb der Reichweite aller anderen Könige.','Zerlege das Brett gedanklich in 16 kleine Quadrate mit je vier Feldern.'],
  ['short','Der kürzeste Weg','N',0,'Leicht','Springe von a1 nach h8. Nur ein kürzester Weg zählt.','Jeder Sprung wechselt die Feldfarbe. Du brauchst genau sechs Sprünge.'],
  ['knights','32 Springer','N',32,'Leicht','Verteile 32 Springer so, dass sich keine zwei angreifen.','Welche Farbe hat das Zielfeld nach einem Springersprung?'],
  ['closed','Geschlossene Springerreise','N',0,'Sehr schwer','Besuche jedes Feld einmal und springe zum Abschluss zurück auf dein Startfeld.','Halte bis zuletzt einen Nachbarn des Startfeldes für die Rückkehr frei.']
 ].map(([id,title,piece,count,level,task,hint])=>({id,title,piece,count,level,task,hint}));
 const small=[0,1,2,8,9,10,16,17,18];
 const start='N.N...n.n',goal='n.n...N.N';
 function swap(board,m){
   const a=m>>6,b=m%64,i=small.indexOf(a),j=small.indexOf(b);
   if(i<0||j<0||board[i]==='.'||board[j]!=='.'||!jumps[a].includes(b))return null;
   const next=[...board];next[j]=board[i];next[i]='.';return next.join('');
 }
 function shortest(initial,win,steps){
   const queue=[[initial,[]]],seen=new Set([initial]);
   for(const [pos,path] of queue){
     if(win(pos))return path;
     for(const [move,next] of steps(pos))if(next!=null&&!seen.has(next)){
       seen.add(next);queue.push([next,path.concat(move)]);
     }
   }
   return null;
 }
 const route=(s,end)=>shortest(s,i=>i===end,i=>jumps[i].map(j=>[j,j]));
 const distance=route(0,63).length;
 const swapRoute=s=>shortest(s,b=>b===goal,b=>small.flatMap(a=>jumps[a].map(t=>[64*a+t,swap(b,64*a+t)])));
 function position(p,moves){
   let cells=[],board=start;
   if(p.id==='short')cells=[0];
   for(const m of moves){
     if(!Number.isInteger(m)||m<0||m>4095)return null;
     if(p.id==='swap'){
       board=swap(board,m);if(!board)return null;
     }else if(m>63)return null;
     else if(p.count){
       if(cells.includes(m))cells.splice(cells.indexOf(m),1);
       else if(cells.length<p.count)cells.push(m);
       else return null;
     }else{
       if(cells.length&&!jumps[cells.at(-1)].includes(m))return null;
       if(p.id!=='short'&&cells.includes(m)&&!(p.id==='closed'&&cells.length===64&&m===cells[0]))return null;
       cells.push(m);
     }
   }
   const conflicts=p.count&&p.id!=='cover'?cells.filter(a=>cells.some(b=>attacks(p.piece,a,b))):[];
   const uncovered=p.id==='cover'?fields.filter(a=>!cells.includes(a)&&!cells.some(b=>attacks('Q',a,b))):[];
   const solved=p.count?cells.length===p.count&&!conflicts.length&&!uncovered.length:
     p.id==='swap'?board===goal:p.id==='short'?cells.at(-1)===63&&moves.length===distance:
     cells.length===(p.id==='closed'?65:64);
   return {cells,board,conflicts,uncovered,solved};
 }
 // D4 symmetries of the square.
 function rotations(cells){
   const variants=[];
   for(let i=0;i<4;i++){
     variants.push(cells.slice(),cells.map(a=>a^7));
     cells=cells.map(a=>8*file(a)+7-rank(a));
   }
   return variants;
 }
 function signature(cells){
   return rotations(cells).map(v=>v.sort((a,b)=>a-b).map(i=>String.fromCharCode(65+i)).join('')).sort()[0];
 }
 const queens=[],unique=new Map();
 function enumerate(cells){
   if(cells.length===8){queens.push(cells);unique.set(signature(cells),cells);return;}
   for(let i=cells.length*8;i<cells.length*8+8;i++)
     if(!cells.some(a=>attacks('Q',a,i)))enumerate(cells.concat(i));
 }
 enumerate([]);
 // Cover all squares with two 32-bit masks, including occupied squares.
 const cover=fields.map(a=>fields.reduce((mask,b)=>{
   if(a===b||attacks('Q',a,b))mask[b>>5]|=1<<(b%32);
   return mask;
 },[0,0]));
 function completeCover(seed){
   const free=fields.filter(a=>!seed.includes(a));
   function find(path,i,lo,hi){
     if(path.length===5)return lo===-1&&hi===-1?path:null;
     for(;i<=free.length-(5-path.length);i++){
       const a=free[i],l=lo|cover[a][0],h=hi|cover[a][1];
       if(path.length===4&&(l!==-1||h!==-1))continue;
       const result=find(path.concat(a),i+1,l,h);if(result)return result;
     }
     return null;
   }
   return find(seed,0,...[0,1].map(k=>seed.reduce((v,a)=>v|cover[a][k],0)));
 }
 function place(p,cells){
   if(p.id==='eight')return queens.find(v=>cells.every(a=>v.includes(a)));
   if(p.id==='cover')return completeCover(cells);
   if(p.id==='knights')return [0,1].map(c=>fields.filter(a=>(file(a)+rank(a))%2===c)).find(v=>cells.every(a=>v.includes(a)));
   // At most one rook per rank, king per 2x2 square, bishop per diagonal.
   const group=a=>p.id==='rooks'?rank(a):p.id==='kings'?4*(rank(a)>>1)+(file(a)>>1):file(a)-rank(a);
   function search(path,available){
     if(path.length===p.count)return path;
     const groups=new Map();
     for(const a of available){
       const g=group(a);if(!groups.has(g))groups.set(g,[]);
       groups.get(g).push(a);
     }
     if(groups.size+path.length<p.count)return null;
     const options=[...groups.values()].sort((a,b)=>a.length-b.length)[0];
     const rest=available.filter(a=>!options.includes(a));
     for(const a of options){
       const v=search(path.concat(a),rest.filter(b=>!attacks(p.piece,a,b)));if(v)return v;
     }
     return search(path,rest);
   }
   return search(cells,fields.filter(a=>!cells.includes(a)&&!cells.some(b=>attacks(p.piece,a,b))));
 }
 function tour(seed,closed){
   const path=seed.length?seed.slice():[0],used=new Set(path);
   const degree=a=>jumps[a].reduce((n,b)=>n+!used.has(b),0);
   let budget=60000;
   function visit(){
     if(--budget<0)return false;
     const last=path.at(-1);
     if(path.length===64)return !closed||jumps[last].includes(path[0]);
     if(closed&&!degree(path[0]))return false;
     for(const a of jumps[last].filter(b=>!used.has(b)).sort((a,b)=>degree(a)-degree(b))){
       used.add(a);path.push(a);
       if(visit())return true;
       path.pop();used.delete(a);
     }
     return false;
   }
   if(visit())return closed?path.concat(path[0]):path;
   // A closed walk can start at any square. Rotate it if the search ran out.
   if(seed.length===1&&seed[0]!==0){
     const cycle=tour([],true).slice(0,64),i=cycle.indexOf(seed[0]);
     return cycle.slice(i).concat(cycle.slice(0,i),closed?seed:[]);
   }
   return budget<0?'limit':null;
 }
 function next(p,moves){
   const {cells,board,conflicts,solved}=position(p,moves);
   if(conflicts.length||solved)return null;
   if(p.count)return place(p,cells)?.find(a=>!cells.includes(a))??null;
   if(p.id==='swap')return swapRoute(board)?.[0]??null;
   if(p.id==='short'){
     const rest=route(cells.at(-1),63);
     return moves.length+rest.length===distance?rest[0]:null;
   }
   const result=tour(cells,p.id==='closed');
   return result==='limit'?result:result?.[cells.length]??null;
 }
 function examples(p){
   if(p.id==='eight')return [...unique.values()];
   if(p.id==='swap')return [swapRoute(start)];
   const solution=p.count?place(p,[]):p.id==='short'?route(0,63):tour([],p.id==='closed');
   const variants=p.id==='short'?[solution,solution.map(a=>8*file(a)+rank(a))]:rotations(solution);
   return [...new Map(variants.map(v=>[(p.count?v.slice().sort((a,b)=>a-b):v).join(),v])).values()];
 }
 return {puzzles,fields,small,name,position,signature,unique,queens,next,examples,distance,jumps};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=KnobelRules;
