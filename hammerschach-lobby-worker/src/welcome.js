const key = 'visitor_welcome';
export async function handleWelcome(request, env, deps) {
  const reply = (data,status=200) => deps.json(data,{status,headers:{'cache-control':'no-store'}});
  const fail = (status,message) => reply({ok:false,message},status);
  if(request.method==='OPTIONS') return reply({ok:true});
  const save = request.method==='POST';
  if(!save && request.method!=='GET') return fail(405,'Methode nicht erlaubt.');
  let user;
  if(save){
    user = (await deps.session(request))?.user;
    if(!user || user.disabled || user.deleted_at || !deps.isAdmin(user) || user.username?.toLowerCase()!=='andili')
      return fail(user?403:401,'Zugriff nicht erlaubt.');
  }
  await deps.ensureAdminSettingsTable(env);
  const db = env.DB;
  const row = await db.prepare('SELECT setting_value FROM admin_settings WHERE setting_key=?').bind(key).first();
  const current = row ? JSON.parse(row.setting_value) : {enabled:true,version:1,revision:0};
  if(!save) return reply({ok:true,config:current});

  const conflict = () => fail(409,'Inzwischen geändert. Bitte die Verwaltung erneut öffnen.');
  let data;
  try { data = await request.json(); } catch { return fail(400,'Ungültige Eingabe.'); }
  if(!data || typeof data.enabled!=='boolean' || typeof data.repeat!=='boolean' || (data.repeat && !data.enabled))
    return fail(400,'Bitte die Anzeigeeinstellungen prüfen.');
  if(data.revision!==current.revision) return conflict();
  const config = {enabled:data.enabled,version:current.version+Number(data.repeat),revision:current.revision+1};
  for(const [field,max] of Object.entries({title:120,body:4000,button:50})){
    const value = data[field];
    if(typeof value!=='string' || !value.trim() || value.length>max)
      return fail(400,'Bitte Textfelder und Länge prüfen.');
    config[field] = value.trim();
  }
  const args = [JSON.stringify(config),new Date().toISOString(),user.id,key];
  const query = row
    ? db.prepare('UPDATE admin_settings SET setting_value=?,updated_at=?,updated_by=? WHERE setting_key=? AND setting_value=?').bind(...args,row.setting_value)
    : db.prepare('INSERT OR IGNORE INTO admin_settings(setting_value,updated_at,updated_by,setting_key) VALUES (?,?,?,?)').bind(...args);
  if((await query.run()).meta.changes!==1) return conflict();
  return reply({ok:true,config});
}
