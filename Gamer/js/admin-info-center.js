'use strict';

const ADMIN_INFO_CENTER_MAX_ATTACHMENTS = 4;
const ADMIN_INFO_CENTER_MAX_FILE_BYTES = 3 * 1024 * 1024;
const ADMIN_INFO_CENTER_MAX_PGN_BYTES = 2 * 1024 * 1024;
const ADMIN_INFO_CENTER_MAX_TOTAL_BYTES = 8 * 1024 * 1024;
let adminInfoCenterItems = [];
let adminInfoCenterEditingId = '';
let adminInfoCenterExistingFiles = [];
let adminInfoCenterNewFiles = [];
let adminInfoCenterBusy = false;
let adminInfoReading = false;
const adminImageUrls = new Set();
const adminInfoFields = {title:adminInfoCenterItemTitle,summary:adminInfoCenterSummary,body:adminInfoCenterBody};
const adminInfoTitleCount = document.getElementById('adminInfoTitleCount');
const adminInfoEditor = GamerEditor.create(document.getElementById('adminInfoEditor'),{
  files:adminInfoCenterAllFiles,
  change:(key,text) => { adminInfoFields[key].value = text; adminInfoCenterUpdateCounts(); },
  load:(file,img) => loadInfoCenterImage(file,img,adminImageUrls),
  upload:(file,previous) => addAdminInfoFiles([file],true,previous),
  remove:removeAdminInfoFile,
  metadata:renderAdminInfoCenterFiles,
  preview:() => previewAdminInfoCenterItem(adminInfoCenterFormPreviewItem())
});

function releaseAdminImages(){
  adminImageUrls.forEach(url => URL.revokeObjectURL(url));
  adminImageUrls.clear();
}

function removeAdminInfoFile(file){
  if(!file || adminInfoCenterBusy || adminInfoReading) return;
  adminInfoEditor.remove(file);
  adminInfoCenterExistingFiles = adminInfoCenterExistingFiles.filter(item => item !== file);
  adminInfoCenterNewFiles = adminInfoCenterNewFiles.filter(item => item !== file);
  renderAdminInfoCenterFiles();
}

function setAdminInfoCenterStatus(message, kind){
  if(!adminInfoCenterStatus) return;
  adminInfoCenterStatus.textContent = message || '';
  if(kind === 'error') adminInfoEditor.message(message);
  else if(kind === 'success') adminInfoEditor.message('');
  adminInfoCenterStatus.classList.toggle('error', kind === 'error');
  adminInfoCenterStatus.classList.toggle('success', kind === 'success');
}

function adminInfoCenterInputDate(value){
  const date = value ? new Date(value) : null;
  if(!date || Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function adminInfoCenterOutputDate(value){
  const raw = String(value || '').trim();
  if(!raw) return '';
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? raw : date.toISOString();
}

function adminInfoCenterFileExtension(name){
  const match = String(name || '').toLowerCase().match(/\.([a-z0-9]{1,8})$/);
  return match ? match[1] : '';
}

function adminInfoCenterFileType(file){
  const extension = adminInfoCenterFileExtension(file && file.name);
  if(extension === 'pgn') return 'application/x-chess-pgn';
  const type = String(file && file.type || '').toLowerCase();
  const allowed = {
    jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', pdf:'application/pdf'
  };
  return allowed[extension] === type || (!type && allowed[extension]) ? allowed[extension] : '';
}

function adminInfoCenterFileSize(bytes){
  const size = Math.max(0, Number(bytes || 0));
  if(size < 1024) return size + ' Byte';
  if(size < 1024 * 1024) return (size / 1024).toLocaleString('de-DE', {maximumFractionDigits:1}) + ' KB';
  return (size / (1024 * 1024)).toLocaleString('de-DE', {maximumFractionDigits:2}) + ' MB';
}

function readAdminInfoCenterFile(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Die Datei „' + String(file && file.name || '') + '“ konnte nicht gelesen werden.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      if(comma < 0) reject(new Error('Die Datei konnte nicht verarbeitet werden.'));
      else resolve(result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}

function adminInfoCenterUpdateCounts(){
  adminInfoTitleCount.textContent = adminInfoCenterItemTitle.value.length + ' / 120';
  if(adminInfoCenterSummaryCount) adminInfoCenterSummaryCount.textContent = String(adminInfoCenterSummary ? adminInfoCenterSummary.value.length : 0) + ' / 280';
  if(adminInfoCenterBodyCount) adminInfoCenterBodyCount.textContent = String(adminInfoCenterBody ? adminInfoCenterBody.value.length : 0) + ' / 12000';
}

function updateAdminInfoCenterChannelUi(){
  const published = !!(adminInfoCenterStatusSelect && adminInfoCenterStatusSelect.value === 'published');
  if(adminInfoCenterEmailCheckbox){
    adminInfoCenterEmailCheckbox.disabled = adminInfoCenterBusy || !published;
    if(!published) adminInfoCenterEmailCheckbox.checked = false;
  }
}

function adminInfoCenterAllFiles(){
  return adminInfoCenterExistingFiles.concat(adminInfoCenterNewFiles);
}

function renderAdminInfoCenterFiles(){
  if(!adminInfoCenterFilesList) return;
  adminInfoCenterFilesList.innerHTML = '';
  const files = adminInfoCenterAllFiles();
  if(!files.length){
    const empty = document.createElement('div');
    empty.className = 'admin-info-center-files-empty';
    empty.textContent = 'Keine Dateien ausgewählt.';
    adminInfoCenterFilesList.appendChild(empty);
    return;
  }
  files.forEach(file => {
    const card = document.createElement('div');
    card.className = 'admin-info-center-file';
    const row = document.createElement('div');
    row.className = 'admin-info-center-file-head';
    const label = document.createElement('span');
    const kind = file.kind || (String(file.type || '').startsWith('image/') ? 'image' : String(file.type || '').includes('pgn') ? 'pgn' : 'document');
    label.textContent = (kind === 'image' ? '🖼️ ' : kind === 'pgn' ? '♟️ ' : '📄 ') + (file.name || 'Datei') + ' · ' + adminInfoCenterFileSize(file.size);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'button-flat';
    remove.textContent = 'Entfernen';
    remove.disabled = adminInfoCenterBusy;
    remove.addEventListener('click', () => removeAdminInfoFile(file));
    row.append(label, remove);
    if(kind === 'image'){
      const insert = document.createElement('button');
      insert.type = 'button';
      insert.className = 'button-flat';
      insert.textContent = 'In den Text';
      insert.title = 'An die letzte Cursorposition im Text setzen';
      insert.onclick = () => adminInfoEditor.insert(file);
      row.insertBefore(insert,remove);
    }
    const fields = document.createElement('div');
    fields.className = 'admin-info-center-file-fields';
    const caption = document.createElement('input');
    caption.type = 'text';
    caption.maxLength = 240;
    caption.placeholder = kind === 'image' ? 'Bildunterschrift (optional)' : 'Beschreibung (optional)';
    caption.value = file.caption || '';
    caption.disabled = adminInfoCenterBusy;
    caption.setAttribute('aria-label', kind === 'image' ? 'Bildunterschrift' : 'Dateibeschreibung');
    caption.addEventListener('input', () => { file.caption = caption.value; adminInfoEditor.refresh(file); });
    fields.appendChild(caption);
    if(kind === 'image'){
      const altText = document.createElement('input');
      altText.type = 'text';
      altText.maxLength = 240;
      altText.placeholder = 'Alternativtext für das Bild (optional)';
      altText.value = file.altText || '';
      altText.disabled = adminInfoCenterBusy;
      altText.setAttribute('aria-label', 'Alternativtext für das Bild');
      altText.addEventListener('input', () => { file.altText = altText.value; adminInfoEditor.refresh(file); });
      fields.appendChild(altText);
    }
    card.append(row, fields);
    adminInfoCenterFilesList.appendChild(card);
  });
}

async function selectAdminInfoCenterFiles(){
  const selected = Array.from(adminInfoCenterFiles && adminInfoCenterFiles.files ? adminInfoCenterFiles.files : []);
  if(adminInfoCenterFiles) adminInfoCenterFiles.value = '';
  return addAdminInfoFiles(selected);
}

async function addAdminInfoFiles(selected,inline = false,previous = null){
  if(!selected.length || adminInfoReading || adminInfoCenterBusy) return;
  const retained = adminInfoCenterAllFiles().filter(file => file !== previous);
  if(retained.length + selected.length > ADMIN_INFO_CENTER_MAX_ATTACHMENTS){
    setAdminInfoCenterStatus('Pro Mitteilung sind höchstens vier Dateien möglich.', 'error');
    return;
  }
  const pending = [];
  let total = retained.reduce((sum, file) => sum + Math.max(0, Number(file.size || 0)), 0);
  for(const file of selected){
    const type = adminInfoCenterFileType(file);
    if(!type || (inline && !type.startsWith('image/'))){ setAdminInfoCenterStatus('Erlaubt sind ausschließlich JPG-, PNG-, WebP-, PDF- und PGN-Dateien.', 'error'); return; }
    const max = type === 'application/x-chess-pgn' ? ADMIN_INFO_CENTER_MAX_PGN_BYTES : ADMIN_INFO_CENTER_MAX_FILE_BYTES;
    if(!file.size || file.size > max){
      setAdminInfoCenterStatus(type === 'application/x-chess-pgn' ? 'Eine PGN-Datei darf höchstens 2 MB groß sein.' : 'Eine Datei darf höchstens 3 MB groß sein.', 'error');
      return;
    }
    total += file.size;
    pending.push({file, type});
  }
  if(total > ADMIN_INFO_CENTER_MAX_TOTAL_BYTES){ setAdminInfoCenterStatus('Alle Dateien zusammen dürfen höchstens 8 MB groß sein.', 'error'); return; }
  adminInfoReading = true;
  adminInfoCenterForm.inert = true;
  const session = adminInfoCenterNewFiles;
  const added = [];
  setAdminInfoCenterStatus('Dateien werden eingelesen…', '');
  try{
    for(const entry of pending){
      const base64 = await readAdminInfoCenterFile(entry.file);
      added.push({
        localId:'new_' + Date.now() + '_' + Math.random().toString(36).slice(2),
        name:String(entry.file.name || 'Datei').slice(0, 100),
        type:entry.type,
        size:entry.file.size,
        base64,
        kind:entry.type.startsWith('image/') ? 'image' : entry.type.includes('pgn') ? 'pgn' : 'document',
        caption:previous?.caption || '',
        altText:previous?.altText || ''
      });
    }
    if(session !== adminInfoCenterNewFiles) return;
    adminInfoCenterNewFiles.push(...added);
    adminInfoCenterForm.inert = false;
    if(inline) adminInfoEditor.insert(added[0],previous);
    if(previous){
      adminInfoCenterExistingFiles = adminInfoCenterExistingFiles.filter(f => f !== previous);
      adminInfoCenterNewFiles = adminInfoCenterNewFiles.filter(f => f !== previous);
    }
    renderAdminInfoCenterFiles();
    setAdminInfoCenterStatus(pending.length === 1 ? 'Datei wurde hinzugefügt.' : pending.length + ' Dateien wurden hinzugefügt.', 'success');
  } catch(err){ setAdminInfoCenterStatus(err && err.message ? err.message : 'Die Dateien konnten nicht eingelesen werden.', 'error'); }
  finally { adminInfoReading = false; adminInfoCenterForm.inert = false; }
}

const infoTargetRoot=document.getElementById('adminInfoTarget');
const infoTargetFields=adminInfoCenterForm.elements;
let infoTargetPicker,infoTargetAreas=[],infoTargetSession='';
function updateInfoTargetNotice(){
  const member=infoTargetAreas.find(a=>a.id===infoTargetFields.area.value)?.members;
  infoTargetRoot.querySelector('[data-warning]').textContent=member
    ? 'Die Schaltfläche ist nur für berechtigte Mitglieder sichtbar.' : '';
}
function setInfoTarget(item){
  if(!infoTargetPicker){
    infoTargetPicker=createGamerTargetPicker(infoTargetRoot,
      ()=>isCurrentUserAdmin() && infoTargetSession===onlineAuthToken,
      message=>setAdminInfoCenterStatus(message,'error'),updateInfoTargetNotice);
  }
  const target=item?.internalTarget;
  infoTargetFields.area.value=target?.area || (item?.linkUrl?'external':'none');
  infoTargetFields.url.value=target?.url || '';
  infoTargetPicker.choices(target?.content,target?.game);
}
function infoTargetValues(){
  const {area,content,game,url}=infoTargetFields;
  const external=area.value==='external';
  const internal=area.value && !external && area.value!=='none';
  return {
    linkUrl:external?adminInfoCenterLinkUrl.value.trim():'',
    internalTarget:internal?{area:area.value,content:content.value,game:game.value,url:area.value==='manual'?url.value.trim():''}:null
  };
}

function resetAdminInfoCenterForm(){
  adminInfoCenterEditingId = '';
  adminInfoCenterExistingFiles = [];
  adminInfoCenterNewFiles = [];
  if(adminInfoCenterFormTitle) adminInfoCenterFormTitle.textContent = 'Neue Mitteilung';
  if(adminInfoCenterCategory) adminInfoCenterCategory.value = 'news';
  if(adminInfoCenterStatusSelect) adminInfoCenterStatusSelect.value = 'draft';
  releaseAdminImages();
  adminInfoEditor.set(null);
  if(adminInfoCenterLinkUrl) adminInfoCenterLinkUrl.value = '';
  setInfoTarget(null);
  if(adminInfoCenterActionLabel) adminInfoCenterActionLabel.value = '';
  if(adminInfoCenterStartsAt) adminInfoCenterStartsAt.value = adminInfoCenterInputDate(new Date());
  if(adminInfoCenterEndsAt) adminInfoCenterEndsAt.value = '';
  if(adminInfoCenterEmailCheckbox) adminInfoCenterEmailCheckbox.checked = false;
  if(adminInfoCenterFiles) adminInfoCenterFiles.value = '';
  if(adminInfoCenterSaveBtn) adminInfoCenterSaveBtn.textContent = 'Mitteilung speichern';
  adminInfoCenterUpdateCounts();
  updateAdminInfoCenterChannelUi();
  renderAdminInfoCenterFiles();
}

function editAdminInfoCenterItem(item){
  if(!item || adminInfoCenterBusy || adminInfoReading) return;
  adminInfoCenterEditingId = String(item.id || '');
  adminInfoCenterExistingFiles = Array.isArray(item.attachments) ? item.attachments.map(file => ({...file})) : [];
  adminInfoCenterNewFiles = [];
  if(adminInfoCenterFormTitle) adminInfoCenterFormTitle.textContent = 'Mitteilung bearbeiten';
  if(adminInfoCenterCategory) adminInfoCenterCategory.value = item.category || 'news';
  if(adminInfoCenterStatusSelect) adminInfoCenterStatusSelect.value = item.status || 'draft';
  releaseAdminImages();
  adminInfoEditor.set(item);
  if(adminInfoCenterLinkUrl) adminInfoCenterLinkUrl.value = item.linkUrl || '';
  setInfoTarget(item);
  if(adminInfoCenterActionLabel) adminInfoCenterActionLabel.value = item.actionLabel || '';
  if(adminInfoCenterStartsAt) adminInfoCenterStartsAt.value = adminInfoCenterInputDate(item.startsAt || item.publishedAt || new Date());
  if(adminInfoCenterEndsAt) adminInfoCenterEndsAt.value = adminInfoCenterInputDate(item.endsAt);
  if(adminInfoCenterEmailCheckbox) adminInfoCenterEmailCheckbox.checked = false;
  if(adminInfoCenterSaveBtn) adminInfoCenterSaveBtn.textContent = 'Änderungen speichern';
  adminInfoCenterUpdateCounts();
  updateAdminInfoCenterChannelUi();
  renderAdminInfoCenterFiles();
  adminInfoEditor.focus('title');
}

function adminInfoCenterStatusLabel(item){
  if(item.status === 'published') return 'Veröffentlicht';
  if(item.status === 'archived') return 'Archiviert';
  return 'Entwurf';
}

function renderAdminInfoCenterItems(){
  if(!adminInfoCenterList) return;
  adminInfoCenterList.innerHTML = '';
  if(!adminInfoCenterItems.length){
    const empty = document.createElement('div'); empty.className = 'admin-list-empty'; empty.textContent = 'Noch keine Mitteilungen vorhanden.'; adminInfoCenterList.appendChild(empty); return;
  }
  adminInfoCenterItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'admin-info-center-card status-' + String(item.status || 'draft');
    const title = document.createElement('div'); title.className = 'admin-info-center-card-title'; title.textContent = (item.icon || 'ℹ️') + ' ' + (item.title || item.listTitle || 'Mitteilung');
    const summary = document.createElement('div'); summary.className = 'admin-info-center-card-summary'; summary.textContent = item.summary || '';
    const meta = document.createElement('div'); meta.className = 'admin-info-center-card-meta';
    meta.textContent = adminInfoCenterStatusLabel(item) + ' · ' + (item.categoryLabel || 'Mitteilung') + ' · ' + formatAdminDateTime(item.publishedAt || item.startsAt || item.createdAt) + ' · ' + Number(item.attachmentCount || 0) + ' Datei(en)' + (item.emailSentAt ? ' · Mail versendet' : '');
    const actions = document.createElement('div'); actions.className = 'admin-info-center-card-actions';
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'button-flat'; edit.textContent = 'Bearbeiten'; edit.addEventListener('click', () => editAdminInfoCenterItem(item));
    const preview = document.createElement('button'); preview.type = 'button'; preview.className = 'button-flat'; preview.textContent = 'Ansehen'; preview.addEventListener('click', () => previewAdminInfoCenterItem(item));
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'button-flat'; remove.textContent = 'Löschen'; remove.addEventListener('click', () => deleteAdminInfoCenterItem(item));
    actions.append(edit, preview, remove);
    card.append(title);
    if(item.summary) card.append(summary);
    card.append(meta, actions);
    adminInfoCenterList.appendChild(card);
  });
}

async function loadAdminInfoCenter(){
  if(!isCurrentUserAdmin()) return;
  setAdminInfoCenterStatus('Mitteilungen werden geladen…', '');
  try{
    const token=infoTargetSession;
    const data = await authApi('/api/admin/info-center');
    if(!token || token!==onlineAuthToken || token!==infoTargetSession) return;
    if(Array.isArray(data.areas)){
      const previous=infoTargetFields.area.value;
      infoTargetAreas=data.areas;
      infoTargetPicker.setAreas(infoTargetAreas,new Option('Externer Link','external'));
      infoTargetFields.area.value=previous;
      updateInfoTargetNotice();
    }
    adminInfoCenterItems = Array.isArray(data.items) ? data.items : [];
    renderAdminInfoCenterItems();
    setAdminInfoCenterStatus('Info-Center ist aktuell.', 'success');
  } catch(err){ setAdminInfoCenterStatus(err && err.message ? err.message : 'Die Info-Center-Verwaltung konnte nicht geladen werden.', 'error'); }
}

function openAdminInfoCenter(){
  if(!isCurrentUserAdmin()) return;
  if(adminOverviewBackdrop) adminOverviewBackdrop.hidden = true;
  if(adminInfoCenterBackdrop) adminInfoCenterBackdrop.hidden = false;
  infoTargetSession=onlineAuthToken;
  infoTargetAreas=[];
  infoTargetFields.area.replaceChildren(new Option('Kein Linkziel','none'),new Option('Externer Link','external'));
  adminInfoCenterList.replaceChildren();
  resetAdminInfoCenterForm();
  loadAdminInfoCenter();
}

function closeAdminInfoCenter(reopenOverview){
  if(adminInfoCenterBusy || adminInfoReading) return;
  infoTargetSession='';
  infoTargetPicker?.cancel();
  releaseAdminImages();
  if(adminInfoCenterBackdrop) adminInfoCenterBackdrop.hidden = true;
  setAdminInfoCenterStatus('', '');
  if(reopenOverview && isCurrentUserAdmin()){
    if(adminOverviewBackdrop) adminOverviewBackdrop.hidden = false;
    refreshAdminOverview();
  }
}

function adminInfoCenterFormPreviewItem(){
  const category = String(adminInfoCenterCategory && adminInfoCenterCategory.value || 'news');
  const labels = {news:'Neuigkeit', update:'Gamer-Update', event:'Veranstaltung', service:'Servicehinweis'};
  const icons = {news:'ℹ️', update:'🛠️', event:'📅', service:'⚙️'};
  return {
    id:'preview', category, categoryLabel:labels[category] || 'Mitteilung', icon:icons[category] || 'ℹ️',
    title:String(adminInfoCenterItemTitle && adminInfoCenterItemTitle.value || '').trim(),
    richTitle:adminInfoCenterItemTitle.value.trim() ? adminInfoEditor.data('title') : null,
    richSummary:adminInfoEditor.data('summary'),
    summary:String(adminInfoCenterSummary && adminInfoCenterSummary.value || '').trim(),
    body:String(adminInfoCenterBody && adminInfoCenterBody.value || '').trim() || 'Der Nachrichtentext erscheint hier.',
    publishedAt:new Date().toISOString(), ...infoTargetValues(),
    actionLabel:String(adminInfoCenterActionLabel && adminInfoCenterActionLabel.value || '').trim(), richBody:adminInfoCenterBody.value.trim() ? adminInfoEditor.data() : null, attachments:adminInfoCenterAllFiles()
  };
}

function previewAdminInfoCenterItem(item){
  if(adminInfoCenterBackdrop) adminInfoCenterBackdrop.hidden = true;
  if(infoCenterBackdrop){ infoCenterBackdrop.hidden = false; infoCenterBackdrop.dataset.adminPreview = '1'; }
  renderInfoCenterDetail(item || adminInfoCenterFormPreviewItem());
  if(infoCenterList) infoCenterList.innerHTML = '<div class="info-center-list-empty">Vorschau der Mitteilung</div>';
}

async function saveAdminInfoCenter(event){
  if(event) event.preventDefault();
  if(adminInfoCenterBusy || adminInfoReading || !isCurrentUserAdmin()) return;
  if(!infoTargetFields.area.value || infoTargetPicker.blocked()){
    setAdminInfoCenterStatus('Bitte warten, bis das Linkziel geladen ist, oder den Bereich erneut auswählen.', 'error');
    return;
  }
  for(const [key,label,max] of [['title','Überschrift',120],['summary','Kurztext',280],['body','Nachricht',12000]]){
    const value = adminInfoFields[key].value;
    if((key === 'body' && value.trim().length < 3) || value.length > max){
      adminInfoEditor.focus(key);
      setAdminInfoCenterStatus(key === 'body' ? 'Die Nachricht muss 3 bis 12.000 Zeichen enthalten.' : label + ' darf höchstens ' + max + ' Zeichen enthalten.', 'error');
      return;
    }
  }
  const sendEmail = !!(adminInfoCenterEmailCheckbox && adminInfoCenterEmailCheckbox.checked);
  if(sendEmail && !window.confirm('Diese Mitteilung wirklich zusätzlich per E-Mail an die berechtigten Mitglieder versenden?')) return;
  adminInfoCenterBusy = true;
  adminInfoCenterForm.inert = true;
  if(adminInfoCenterSaveBtn) adminInfoCenterSaveBtn.disabled = true;
  setAdminInfoCenterStatus('Mitteilung wird gespeichert…', '');
  try{
    const data = await authApi('/api/admin/info-center', {method:'POST', body:JSON.stringify({
      id:adminInfoCenterEditingId,
      category:String(adminInfoCenterCategory && adminInfoCenterCategory.value || 'news'),
      status:String(adminInfoCenterStatusSelect && adminInfoCenterStatusSelect.value || 'draft'),
      title:String(adminInfoCenterItemTitle && adminInfoCenterItemTitle.value || ''),
      summary:String(adminInfoCenterSummary && adminInfoCenterSummary.value || ''),
      richTitle:adminInfoCenterItemTitle.value.trim() ? adminInfoEditor.data('title') : [],
      richSummary:adminInfoEditor.data('summary'),
      richBody:adminInfoEditor.data(),
      body:String(adminInfoCenterBody && adminInfoCenterBody.value || ''),
      ...infoTargetValues(),
      actionLabel:String(adminInfoCenterActionLabel && adminInfoCenterActionLabel.value || ''),
      startsAt:adminInfoCenterOutputDate(adminInfoCenterStartsAt && adminInfoCenterStartsAt.value),
      endsAt:adminInfoCenterOutputDate(adminInfoCenterEndsAt && adminInfoCenterEndsAt.value),
      sendEmail,
      keepAttachmentIds:adminInfoCenterExistingFiles.map(file => String(file.id || '')).filter(Boolean),
      attachmentMeta:adminInfoCenterExistingFiles.map(file => ({id:String(file.id || ''), caption:String(file.caption || ''), altText:String(file.altText || '')})),
      attachments:adminInfoCenterNewFiles.map(file => ({localId:file.localId, name:file.name, type:file.type, size:file.size, base64:file.base64, caption:String(file.caption || ''), altText:String(file.altText || '')}))
    })});
    resetAdminInfoCenterForm();
    await loadAdminInfoCenter();
    await loadInfoCenter();
    setAdminInfoCenterStatus(data.message || 'Die Mitteilung wurde gespeichert.', data.mailResult && data.mailResult.ok === false ? 'error' : 'success');
  } catch(err){ setAdminInfoCenterStatus(err && err.message ? err.message : 'Die Mitteilung konnte nicht gespeichert werden.', 'error'); }
  finally { adminInfoCenterForm.inert = false; adminInfoCenterBusy = false; if(adminInfoCenterSaveBtn) adminInfoCenterSaveBtn.disabled = false; updateAdminInfoCenterChannelUi(); renderAdminInfoCenterFiles(); }
}

async function deleteAdminInfoCenterItem(item){
  if(adminInfoCenterBusy || adminInfoReading || !item || !item.id) return;
  if(!window.confirm('Info-Center-Mitteilung „' + (item.title || item.listTitle || 'ohne Titel') + '“ wirklich löschen?')) return;
  adminInfoCenterBusy = true;
  setAdminInfoCenterStatus('Mitteilung wird gelöscht…', '');
  try{
    const data = await authApi('/api/admin/info-center/' + encodeURIComponent(item.id), {method:'DELETE'});
    if(adminInfoCenterEditingId === String(item.id)) resetAdminInfoCenterForm();
    await loadAdminInfoCenter();
    await loadInfoCenter();
    setAdminInfoCenterStatus(data.message || 'Die Mitteilung wurde gelöscht.', 'success');
  } catch(err){ setAdminInfoCenterStatus(err && err.message ? err.message : 'Die Mitteilung konnte nicht gelöscht werden.', 'error'); }
  finally { adminInfoCenterBusy = false; }
}

if(adminInfoCenterOpenBtn) adminInfoCenterOpenBtn.addEventListener('click', openAdminInfoCenter);
if(adminInfoCenterCloseBtn) adminInfoCenterCloseBtn.addEventListener('click', () => closeAdminInfoCenter(true));
if(adminInfoCenterResetBtn) adminInfoCenterResetBtn.addEventListener('click', () => { if(!adminInfoCenterBusy && !adminInfoReading) resetAdminInfoCenterForm(); });
if(adminInfoCenterForm) adminInfoCenterForm.addEventListener('submit', saveAdminInfoCenter);
if(adminInfoCenterFiles) adminInfoCenterFiles.addEventListener('change', selectAdminInfoCenterFiles);
if(adminInfoCenterStatusSelect) adminInfoCenterStatusSelect.addEventListener('change', updateAdminInfoCenterChannelUi);
if(adminInfoCenterPreviewBtn) adminInfoCenterPreviewBtn.addEventListener('click', () => previewAdminInfoCenterItem(adminInfoCenterFormPreviewItem()));
if(adminInfoCenterBackdrop) adminInfoCenterBackdrop.addEventListener('click', event => { if(event.target === adminInfoCenterBackdrop) closeAdminInfoCenter(true); });
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && adminInfoCenterBackdrop && !adminInfoCenterBackdrop.hidden){ event.preventDefault(); if(!adminInfoEditor.escape()) closeAdminInfoCenter(true); }
});
