// https://ergebnisdienst.schachbund.de/json/ – die öffentliche Quellenadresse bleibt unverändert.
const origin = 'https://ergebnisdienst.schachbund.de';
const messages = {
  2: 'Zugangs-ID abgelehnt',
  3: 'Saison unbekannt',
  4: 'Liga unbekannt',
  5: 'Mannschaft unbekannt',
  6: 'Spieler unbekannt',
  7: 'Runde unbekannt',
  8: 'Datumsbereich ungültig',
  9: 'FIDE-ID ungültig'
};

export function isNrwLeague(sourceUrl) {
  const url = new URL(sourceUrl);
  return url.origin === origin && url.pathname === '/bedh.php'
    && url.searchParams.get('liga')?.toLowerCase() === 'nrw-k1';
}

class DsbError extends Error {}

async function readJson(page, params, signal) {
  const label = page === 'tabelle' ? 'Tabelle' : 'Spielplan';
  const url = new URL('/json/' + page + '.php', origin);
  url.search = new URLSearchParams(params).toString();
  // Keine Weiterleitungen, fremden Fehlertexte oder URLs mit Zugangs-ID weitergeben.
  const response = await fetch(url.toString(), {
    signal, redirect:'manual', cache:'no-store',
    headers:{accept:'application/json','user-agent':'Hammerschach-Gamer-Ergebnisdienst/1.0'}
  });
  if (!response.ok) throw new DsbError(label + ' – HTTP ' + response.status);
  const maxBytes = 1500000;
  if (Number(response.headers.get('content-length')) > maxBytes) throw new DsbError(label + ' zu groß');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > maxBytes) throw new DsbError(label + ' zu groß');
  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    throw new DsbError(label + ' – keine gültige JSON-Antwort');
  }
  const code = Number(body?.success);
  if (code !== 1) throw new DsbError(label + ' – ' + (messages[code] || 'unerwartete API-Antwort'));
  return body;
}

export async function loadNrwLeague(env) {
  const id = String(env.DSB_ERGEBNIS_ID || '').trim();
  if (!id) return {lastError:'DSB – Worker-Secret DSB_ERGEBNIS_ID fehlt.'};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const params = {i:id, s:'2026', l:'NRW-K1', r:'all'};
    const [standings, matches] = await Promise.all([
      readJson('tabelle', params, controller.signal),
      readJson('ansetzungen', params, controller.signal)
    ]);
    if ([standings,matches].some(data => String(data.Saison_ID) !== params.s || data.Liga_ID !== params.l)) {
      throw new DsbError('Liga oder Saison stimmt nicht überein');
    }
    const table = convertTable(standings);
    const result = {table, rounds:convertRounds(matches, table.teamCount)};
    if (JSON.stringify(result).includes(id)) throw new DsbError('unerwarteter Antwortinhalt');
    return {...result, lastError:''};
  } catch (error) {
    const reason = controller.signal.aborted ? 'Zeitüberschreitung nach 12 Sekunden'
      : error instanceof DsbError ? error.message : 'Abruf oder Verarbeitung fehlgeschlagen';
    return {lastError:'DSB – ' + reason + '.'};
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

function cell(value, kind = 'value', href = '') {
  return {text:String(value ?? '').trim().slice(0,180), kind, href};
}

function points(value) {
  const raw = String(value ?? '').trim().replace(',', '.');
  if (raw === '' || raw === 'H') return '';
  if (!/^\d+(?:\.[05]0*)?$/.test(raw)) throw new DsbError('unbekanntes Punkteformat');
  return String(Number(raw)).replace(/\.5$/, '½');
}

function teamName(value) {
  if (typeof value !== 'string' || !value.trim()) throw new DsbError('Mannschaftsname fehlt');
  return value.trim();
}

function convertTable(standings) {
  const data = standings.Tabelle_Daten;
  if (!Array.isArray(data) || data.length < 2 || data.length > 100 ||
      (standings.Tabelle_Anzahl != null && Number(standings.Tabelle_Anzahl) !== data.length)) {
    throw new DsbError('Tabelle unvollständig');
  }
  const headers = ['Rg','Mannschaft',...data.map((_,i)=>String(i+1)),'Sp','MP','BP'];
  const sorted = [...data].sort((a,b)=>a.Tabelle_Platz-b.Tabelle_Platz);
  const rows = sorted.map((entry,i)=>{
    const rank = Number(entry.Tabelle_Platz);
    if (rank !== i+1) throw new DsbError('Rangfolge unvollständig');
    const scores = data.map((_,j)=>cell(i===j ? '+' : '', 'round'));
    // Der DSB indiziert die Ergebnisse nach der Platzierung des Gegners.
    const encounters = Object.values(entry.Ansetzungen_Daten || {});
    if (Number(entry.Ansetzungen_Anzahl) !== encounters.length) throw new DsbError('Kreuztabelle unvollständig');
    for (const match of encounters) {
      const opponent = Number(match.Ansetzung_Gegner_Platz);
      if (!Number.isInteger(opponent) || !scores[opponent-1] || opponent===rank) {
        throw new DsbError('Gegner in der Kreuztabelle unbekannt');
      }
      scores[opponent-1] = cell(points(match.Ansetzung_BP),'round',roundLink(match.Ansetzung_Runde));
    }
    const games = points(entry.Tabelle_Spiele);
    const mp = points(entry.Tabelle_MP);
    const bp = points(entry.Tabelle_BP);
    if (!games || !mp || !bp) throw new DsbError('Tabellenwerte fehlen');
    return {cells:[
      cell(rank+'.','rank'),teamCell(entry.Tabelle_Mannschaft_Name,entry.Tabelle_Mannschaft_ID),
      ...scores,cell(games),cell(mp,'match-points'),cell(bp,'board-points')
    ]};
  });
  return {headers, rows, columnCount:headers.length, teamCount:rows.length};
}

function teamCell(name, id) {
  const href = /^\d+$/.test(id) ? origin + '/bedm.php?liga=nrw-k1&nummer=' + id : '';
  return cell(teamName(name),'team',href);
}

function roundLink(number) {
  return /^\d+$/.test(number) ? origin + '/bede.php?liga=nrw-k1&runde=' + number : '';
}

function convertRounds(matches, teamCount) {
  const data = matches.Ansetzungen_Daten;
  if (!Array.isArray(data) || data.length !== Number(matches.Ansetzungen_Anzahl) ||
      data.length !== teamCount*(teamCount-1)/2) throw new DsbError('Spielplan unvollständig');
  const groups = new Map();
  const pairs = new Set();
  for (const game of data) {
    const number = Number(game.Ansetzung_Runde);
    if (!Number.isInteger(number) || number < 1 || number >= teamCount) throw new DsbError('Runde ungültig');
    const key = [game.Ansetzung_Heim_ID,game.Ansetzung_Gast_ID].sort().join('-');
    if (pairs.has(key)) throw new DsbError('Paarung doppelt');
    pairs.add(key);
    // Ortszeit übernehmen. Nachholspiele behalten ihr eigenes Datum und ihre Rundennummer.
    const stamp = /^(\d{4})-(\d\d)-(\d\d) (\d\d:\d\d)/.exec(game.Ansetzung_Termin);
    if (!stamp) throw new DsbError('Termin fehlt');
    const [,year,month,day,time] = stamp;
    const dateIso = year+'-'+month+'-'+day;
    const date = day+'.'+month+'.'+year;
    const home = points(game.Ansetzung_Heim_BP);
    const away = points(game.Ansetzung_Gast_BP);
    const score = game.Ansetzung_Beendet === 'Ja' && home && away ? home+' : '+away : '';
    if (!groups.has(number)) groups.set(number,[]);
    groups.get(number).push({dateIso,date,cells:[
      cell(date,'date'),cell(time),
      teamCell(game.Ansetzung_Heim_Name,game.Ansetzung_Heim_ID),
      teamCell(game.Ansetzung_Gast_Name,game.Ansetzung_Gast_ID),
      cell(score,'result')
    ]});
  }
  return [...groups].sort(([a],[b])=>a-b).map(([number,games])=>{
    if (games.length !== teamCount/2) throw new DsbError('Runde unvollständig');
    games.sort((a,b)=>a.dateIso.localeCompare(b.dateIso));
    const {date,dateIso} = games[0];
    return {number,label:'Runde '+number,date,dateIso,href:roundLink(number),
      headers:['Datum','Uhrzeit','Heim','Gast','Ergebnis'],
      rows:games.map(({cells})=>({cells})),matchCount:games.length};
  });
}
