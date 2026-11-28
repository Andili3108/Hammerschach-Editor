import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash, randomUUID} from 'node:crypto';
import {registerHooks} from 'node:module';

// The Worker imports TCP support for unrelated features. The chat stays offline.
registerHooks({resolve(specifier, context, next) {
  if (specifier === 'cloudflare:sockets') return {
    url:'data:text/javascript,export function connect(){throw Error("Unexpected network access")}',
    shortCircuit:true
  };
  return next(specifier, context);
}});

async function fixture(t) {
  const {GlobalChat, default:worker} = await import('../src/index.js?fixture=' + randomUUID());
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`CREATE TABLE users (id TEXT PRIMARY KEY, username TEXT, username_lc TEXT, is_admin INTEGER, disabled INTEGER, deleted_at TEXT);
    CREATE TABLE sessions (id TEXT PRIMARY KEY, user_id TEXT, expires_at TEXT, token_hash TEXT);
    INSERT INTO users VALUES ('member','Mitglied','mitglied',0,0,NULL), ('admin','Moderator','moderator',1,0,NULL);`);
  function statement(sql, args = []) {
    return {
      bind:(...values) => statement(sql, values),
      run:() => db.prepare(sql).run(...args),
      first:() => db.prepare(sql).get(...args),
      all:() => ({results:db.prepare(sql).all(...args)})
    };
  }
  const env = {DB:{prepare:statement, batch:items => items.map(item => item.run())}};
  const sockets = [];
  const records = new Map();
  const state = {
    getWebSockets:() => sockets.filter(ws => !ws.closed),
    storage:{
      get:key => structuredClone(records.get(key)),
      put(key, value) {
        if (typeof key === 'string') records.set(key, structuredClone(value));
        else for (const [k, v] of Object.entries(key)) records.set(k, structuredClone(v));
      }
    }
  };
  const chat = new GlobalChat(state, env);
  const action = (ws, type, data = {}) => chat.webSocketMessage(ws, JSON.stringify({type,...data}));
  async function login(userId = 'member') {
    const token = randomUUID();
    const id = randomUUID();
    const expiry = new Date(Date.now() + 3600000).toISOString();
    db.prepare('INSERT INTO sessions VALUES (?,?,?,?)').run(id,userId,expiry,createHash('sha256').update(token).digest('hex'));
    const ws = {
      info:{authenticated:false}, sent:[], closed:0,
      serializeAttachment(info) { this.info = structuredClone(info); },
      deserializeAttachment() { return structuredClone(this.info); },
      send(text) { this.sent.push(JSON.parse(text)); },
      close(code) { this.closed = code; }
    };
    sockets.push(ws);
    await action(ws,'authenticate',{authToken:token});
    assert.ok(ws.sent.some(p => p.type === 'global_chat_ready'));
    assert.equal(ws.info.sessionId,id);
    assert.ok(!JSON.stringify(ws.info).includes(token));
    return {ws, token, id};
  }
  async function logout(token) {
    const response = await worker.fetch(new Request('https://gamer.invalid/api/logout', {
      method:'POST', headers:{authorization:'Bearer ' + token}
    }), env);
    assert.equal(response.status,200);
    assert.equal((await response.json()).ok,true);
  }
  return {db,chat,action,login,logout,state,records};
}

test('Abmelden beendet den Empfang nur für diese Sitzung', async t => {
  const f = await fixture(t);
  const phone = await f.login();
  const desktop = await f.login();
  await f.logout(phone.token);
  phone.ws.sent.length = 0;
  await f.action(desktop.ws,'send_message',{text:'Guten Abend'});
  assert.equal(phone.ws.closed,4001);
  assert.deepEqual(phone.ws.sent,[]);
  assert.equal(desktop.ws.closed,0);
  assert.ok(desktop.ws.sent.some(p => p.message?.text === 'Guten Abend'));
});

for (const [name, invalidate] of [
  ['Ablauf', (f,s) => f.db.prepare('UPDATE sessions SET expires_at=? WHERE id=?').run(new Date(0).toISOString(),s.id)],
  ['Widerruf', (f,s) => f.logout(s.token)],
  ['Alte Verbindung ohne Sitzungskennung', (f,s) => { delete s.ws.info.sessionId; }],
  ['Falsche Kontozuordnung', (f,s) => { s.ws.info.userId = 'member'; }],
  ['Gesperrtes Konto', f => f.db.exec("UPDATE users SET disabled=1 WHERE id='admin'")]
]) {
  test(name + ' sperrt die Anwesenheitsliste und Chataktionen', async t => {
    const f = await fixture(t);
    const session = await f.login('admin');
    await invalidate(f,session);
    session.ws.sent.length = 0;
    await f.chat.broadcastPresence(true);
    assert.equal(session.ws.closed,4001);
    assert.deepEqual(session.ws.sent,[]);
    await f.action(session.ws,'send_message',{text:'Test'});
    assert.equal(f.records.has('messages'),false);
  });
}

test('Schreib- und Löschrechte werden auch ohne vorherige Zustellung geprüft', async t => {
  const f = await fixture(t);
  const member = await f.login();
  const admin = await f.login('admin');
  await f.action(member.ws,'send_message',{text:'Vereinsabend'});
  const messageId = f.records.get('messages')[0].id;
  await f.logout(admin.token);
  await f.action(admin.ws,'delete_message',{messageId});
  assert.equal(admin.ws.closed,4001);
  assert.equal(f.records.get('messages').length,1);
  const replacement = await f.login('admin');
  await f.logout(member.token);
  member.ws.sent.length = 0;
  await f.action(replacement.ws,'delete_message',{messageId});
  assert.deepEqual(member.ws.sent,[]);
  assert.deepEqual(f.records.get('messages'),[]);
  assert.ok(replacement.ws.sent.some(p => p.type === 'global_chat_message_deleted'));
  const expired = await f.login();
  await f.logout(expired.token);
  await f.action(expired.ws,'send_message',{text:'Test'});
  assert.equal(expired.ws.closed,4001);
  assert.deepEqual(f.records.get('messages'),[]);
});

test('Ein Datenbankausfall gibt keine Chatdaten frei', async t => {
  const f = await fixture(t);
  const {ws} = await f.login();
  f.db.exec('DROP TABLE sessions');
  ws.sent.length = 0;
  await f.chat.broadcastPresence(true);
  assert.deepEqual(ws.sent,[]);
  assert.equal(ws.closed,4011);
});

test('Widerruf während der Anmeldung hält auch den Nachrichtenverlauf zurück', async t => {
  const f = await fixture(t);
  const session = await f.login();
  await f.action(session.ws,'send_message',{text:'Vereinsabend'});
  const ws = {...session.ws, info:{authenticated:false}, sent:[]};
  const get = f.state.storage.get;
  f.state.storage.get = async key => {
    if (key === 'messages') await f.logout(session.token);
    return get(key);
  };
  await f.action(ws,'authenticate',{authToken:session.token});
  assert.equal(ws.closed,4001);
  assert.deepEqual(ws.sent,[]);
});

test('Die Löschberechtigung folgt der aktuellen Rolle', async t => {
  const f = await fixture(t);
  const {ws} = await f.login('admin');
  await f.action(ws,'send_message',{text:'Turnier'});
  f.db.exec("UPDATE users SET is_admin=0 WHERE id='admin'");
  await f.action(ws,'delete_message',{messageId:f.records.get('messages')[0].id});
  assert.equal(ws.sent.at(-1).code,'NOT_ADMIN');
  assert.equal(f.records.get('messages').length,1);
});

test('Auch eine ruhende Verbindung prüft beim Lebenszeichen die Sitzung', async t => {
  const f = await fixture(t);
  const session = await f.login();
  await f.action(session.ws,'ping');
  assert.ok(session.ws.sent.some(p => p.type === 'pong'));
  await f.logout(session.token);
  session.ws.sent.length = 0;
  await f.action(session.ws,'ping');
  assert.equal(session.ws.closed,4001);
  assert.deepEqual(session.ws.sent,[]);
});
