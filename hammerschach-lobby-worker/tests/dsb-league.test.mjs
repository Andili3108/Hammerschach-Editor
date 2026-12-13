import test from 'node:test';
import assert from 'node:assert/strict';
import {handleLeagueStandingsApi} from '../src/league-standings.js';
import {isNrwLeague, loadNrwLeague} from '../src/dsb-league.js';

const sourceUrl = 'https://ergebnisdienst.schachbund.de/bedh.php?liga=nrw-k1';
const svr = 'https://ergebnisdienst.svr-schach.de/index.php?view=rangliste&liga=110';
const secret = 'test-only-fake-access-id';
const oldDate = '2026-11-29T17:04:16.533Z';
const oldData = {version:2,table:{headers:['Alt'],rows:[]},rounds:[{number:8}]};

// Kleiner D1-Ersatz für den gesamten Weg vom Abruf bis zur öffentlichen Antwort.
function setup(t, respond, source = sourceUrl) {
  const calls = [];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const target = new URL(url);
    calls.push({target,options});
    return respond(target,options);
  });
  const row = {source_url:source,payload_json:JSON.stringify(oldData),fetched_at:oldDate,checked_at:oldDate};
  const env = {DSB_ERGEBNIS_ID:secret,DB:{
    batch:async()=>{},
    prepare(sql) {
      return {
        all:async()=>({results:[{id:'liga_test',source_url:source,enabled:1}]}),
        first:async()=>sql.includes('league_standings_cache') ? row : null,
        bind(...args){this.args=args;return this;},
        async run() {
          const [,,payload_json,checked_at,fetched_at,last_error] = this.args;
          Object.assign(row,{payload_json,checked_at,fetched_at,last_error});
        }
      };
    }
  }};
  async function get(admin=false) {
    const pathname = admin ? '/api/admin/league-standings/liga_test/refresh' : '/api/league-standings';
    const result = await handleLeagueStandingsApi({method:admin?'POST':'GET'},env,{pathname},{
      json:data=>data, requireAdminSession:async()=>({ok:true})
    });
    assert.equal(result.ok,true);
    assert.ok(!JSON.stringify([result,row]).includes(secret));
    return admin ? result.league : result.leagues[0];
  }
  return {env,get,calls,row};
}

test('Nur NRW-Klasse 1 wird umgestellt',()=>{
  assert.equal(isNrwLeague(sourceUrl),true);
  assert.equal(isNrwLeague(sourceUrl.replace('k1','k2')),false);
  assert.equal(isNrwLeague(svr),false);
});

test('Fehlendes Secret bewahrt den alten Stand ohne externen Abruf',async t=>{
  const {get,env,calls} = setup(t,()=>{throw Error()});
  delete env.DSB_ERGEBNIS_ID;
  const admin = await get(true);
  assert.match(admin.lastError,/DSB_ERGEBNIS_ID/);
  assert.deepEqual(admin.table,oldData.table);
  assert.equal(admin.fetchedAt,oldDate);
  assert.equal(calls.length,0);
});

for (const [label,reply,expected] of [
  ['403',()=>new Response(null,{status:403}),/HTTP 403/],
  ['Weiterleitung',()=>Response.redirect('https://example.org/'),/HTTP 302/],
  ['ID abgelehnt',()=>Response.json({success:'2',message:secret}),/Zugangs-ID/],
  ['Liga nicht verfügbar',()=>Response.json({success:4}),/Liga/],
  ['HTML geliefert',()=>new Response('<html>Fehler</html>'),/JSON/],
  ['Netzwerkfehler',url=>{throw new Error(url.href)},/Abruf/],
  ['Ungültige Nutzdaten',()=>Response.json({success:1}),/DSB/]
]) {
  test(label+' – beide Stände erhalten, Details nur für Admin',async t=>{
    const {get,calls} = setup(t,reply);
    const admin = await get(true);
    assert.match(admin.lastError,expected);
    assert.equal(admin.stale,true);
    assert.equal(admin.fetchedAt,oldDate);
    const member = await get();
    assert.equal(member.lastError,undefined);
    assert.deepEqual(member.table,oldData.table);
    assert.deepEqual(member.rounds,oldData.rounds);
    assert.equal(calls.length,2);
    for(const {target,options} of calls) {
      assert.equal(target.origin,'https://ergebnisdienst.schachbund.de');
      assert.equal(target.searchParams.get('i'),secret);
      assert.equal(options.redirect,'manual');
      assert.equal(options.cache,'no-store');
    }
  });
}

test('SVR bleibt bei zwei HTML-Abrufen ohne Zugangs-ID',async t=>{
  const {get,calls}=setup(t,url=>new Response(url.searchParams.get('view')==='rangliste'
    ? '<table class="rangliste"><tr><th>Rg</th><th>Mannschaft</th><th>MP</th></tr><tr><td>1</td><td>Hamm</td><td>2</td></tr></table>'
    : '<table><tr><td>Runde 1</td></tr><tr><th>Paar</th><th>Heim</th><th>Gast</th><th>Ergebnis</th></tr><tr><td>1</td><td>A</td><td>B</td><td>4:4</td></tr></table>',
    {headers:{'content-type':'text/html'}}),svr);
  const admin=await get(true);
  assert.equal(admin.lastError,'');
  assert.equal(admin.table.teamCount,1);
  assert.equal(admin.rounds.length,1);
  assert.deepEqual(calls.map(c=>c.target.searchParams.get('view')),['rangliste','paarungsliste']);
  assert.ok(!JSON.stringify(calls).includes(secret));
});

test('DSB – Rangfolge, halbe Punkte, Links, Cache und Teilausfall',async t=>{
  const base={success:1,Saison_ID:'2026',Liga_ID:'NRW-K1'};
  function team(rank,name,score) {
    return {Tabelle_Platz:rank,Tabelle_Mannschaft_Name:name,Tabelle_Mannschaft_ID:3-rank,
      Tabelle_Spiele:'1',Tabelle_MP:rank===1?'2':'0',Tabelle_BP:score,Ansetzungen_Anzahl:1,
      Ansetzungen_Daten:{[3-rank]:{Ansetzung_Gegner_Platz:3-rank,Ansetzung_Runde:1,Ansetzung_BP:score}}};
  }
  const standings={...base,Tabelle_Anzahl:2,Tabelle_Daten:[team(2,'B',3.5),team(1,'A',4.5)]};
  const matches={...base,Ansetzungen_Anzahl:1,Ansetzungen_Daten:[{
    Ansetzung_Runde:1,Ansetzung_Termin:'2026-12-06 11:00:00',Ansetzung_Heim_Name:'A',Ansetzung_Heim_ID:2,
    Ansetzung_Gast_Name:'B',Ansetzung_Gast_ID:1,Ansetzung_Heim_BP:4.5,Ansetzung_Gast_BP:3.5,Ansetzung_Beendet:'Ja'
  }]};
  const {get,calls}=setup(t,url=>Response.json(url.pathname==='/json/tabelle.php'?standings:matches));
  const result=await get();
  assert.equal(result.stale,false);
  assert.deepEqual(result.table.rows[0].cells.map(c=>c.text),['1.','A','+','4½','1','2','4½']);
  assert.equal(result.rounds[0].dateIso,'2026-12-06');
  assert.equal(result.rounds[0].rows[0].cells.at(-1).text,'4½ : 3½');
  assert.equal(result.rounds[0].href,'https://ergebnisdienst.schachbund.de/bede.php?liga=nrw-k1&runde=1');
  await get();
  assert.equal(calls.length,2);
  assert.deepEqual(calls.map(c=>c.target.pathname),['/json/tabelle.php','/json/ansetzungen.php']);
  for (const {target} of calls) {
    assert.equal(target.searchParams.get('l'),'NRW-K1');
    assert.equal(target.searchParams.get('s'),'2026');
    assert.equal(target.searchParams.get('r'),'all');
  }
  matches.Ansetzungen_Daten=[];
  standings.Tabelle_Daten[0].Tabelle_BP=4;
  const stale=await get(true);
  assert.match(stale.lastError,/Spielplan/);
  assert.deepEqual(stale.table,result.table);
  assert.deepEqual(stale.rounds,result.rounds);
  assert.equal(stale.fetchedAt,result.fetchedAt);
});

test('DSB – fremde Saison nicht übernehmen',async t=>{
  setup(t,()=>Response.json({success:1,Liga_ID:'NRW-K1',Saison_ID:2025}));
  assert.match((await loadNrwLeague({DSB_ERGEBNIS_ID:secret})).lastError,/Saison/);
});
