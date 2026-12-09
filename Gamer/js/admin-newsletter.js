'use strict';
(()=>{
  const {el,button,modal,magazine,api,number,date,pending}=GamerNewsletter;
  const {box,body,message}=modal('Gamer-Newsletter verwalten');
  const preview=modal('Newsletter-Vorschau');
  let issue=null,history=[],dirty=false,busy=false,identity='';
  const get=(q={})=>api({mode:'admin',...q});
  const post=data=>api({mode:'admin'},data);
  const current=()=>identity && identity===onlineAuthToken && onlineAuthUser?.isAdmin && box.open;
  async function run(fn){
    if(busy||!current())return;
    busy=true;body.inert=true;message.textContent='';
    try{await fn();}catch(e){if(current())message.textContent=e.message;}
    finally{busy=false;body.inert=false;if(!current() && box.open)box.close();}
  }
  const action=(label,fn)=>button(label,()=>run(fn));
  const allowLeave=()=>!dirty || confirm('Ungespeicherte Änderungen verwerfen?');
  box.oncancel=e=>{if(busy || !allowLeave())e.preventDefault();};
  box.onclose=()=>{issue=null;dirty=false;identity='';body.replaceChildren();if(preview.box.open)preview.box.close();pending();};
  async function list(){
    const {issues}=await get();
    if(!current())return;
    issue=null;dirty=false;body.replaceChildren();body.classList.remove('newsletter-editor');
    const actions=el('div',undefined,'newsletter-actions');
    actions.append(action('Neue Ausgabe',async()=>load((await post({action:'new'})).id)),action('Verwendete Inhalte',used));
    body.append(actions);
    for(const row of issues){
      const label=(row.number?'Nr. '+number(row.number)+' · ':'')+row.title+' · '+row.status+(row.automatic && !row.number?' · automatisch vorbereitet':'');
      const p=el('p');p.append(action(label,()=>load(row.id)));body.append(p);
    }
    if(!issues.length)body.append(el('p','Es gibt noch keine Ausgaben.'));
  }
  async function used(){
    const data=await get({used:1});if(!current())return;
    body.replaceChildren(action('Zurück',list),el('h3','Bereits veröffentlichte Inhalte'));
    const ul=el('ul'),groups=new Map();
    for(const r of data.used){
      const label='Nr. '+number(r.number)+' · '+r.title;
      if(!groups.has(label))groups.set(label,[]);
      if(!/^(titel|text):/.test(r.key))groups.get(label).push(r.key);
    }
    for(const [title,refs] of groups){const li=el('li',title);if(refs.length)li.append(el('small',' · '+refs.join(' · ')));ul.append(li);}
    body.append(groups.size?ul:el('p','Bisher wurde keine Ausgabe veröffentlicht.'));
  }
  async function load(id){
    const data=await get({id});if(!current())return;
    issue=data.issue;history=data.history;dirty=false;render();
  }
  function field(label,obj,key,max,large=false){
    const wrap=el('label',label),input=el(large?'textarea':'input');
    input.maxLength=max;input.value=obj[key]||'';if(large)input.rows=4;
    input.oninput=()=>{obj[key]=input.value;dirty=true;};wrap.append(input);return wrap;
  }
  function showPreview(doc){
    preview.body.replaceChildren(magazine(doc));preview.box.showModal();
  }
  async function store(op){
    const {id,revision,title,articles}=issue;
    if(op==='delete' && !confirm('Diese Ausgabe endgültig löschen? Die verwendeten Inhalte einer veröffentlichten Ausgabe bleiben vermerkt.'))return;
    if(op==='publish' && !confirm('Diese Ausgabe jetzt öffentlich aktivieren?'))return;
    if(op==='save' && issue.status==='Aktiviert' && !confirm('Korrektur der öffentlichen Ausgabe sofort übernehmen?'))return;
    if(op==='off' && !allowLeave())return;
    await post({action:op,id,revision,...(['save','publish'].includes(op)?{title,articles}:{})});
    dirty=false;
    if(op==='delete')await list();else await load(id);
    message.textContent=op==='delete'?'Ausgabe gelöscht.':'Gespeichert.';
  }
  async function fill(){
    const {entries}=await get({fill:1});if(!current())return;
    const seen=new Set(issue.articles.flatMap(a=>[...a.keys,a.title.trim().toLowerCase(),a.url].filter(Boolean)));
    const extra=entries.filter(a=>![...a.keys,a.title.trim().toLowerCase(),a.url].some(k=>seen.has(k))).slice(0,60-issue.articles.length);
    issue.articles.push(...extra);if(extra.length)dirty=true;render();
    message.textContent=extra.length?extra.length+' Beiträge ergänzt.':'Zurzeit keine weiteren geeigneten Beiträge.';
  }
  async function picture(file){
    if(!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>12000000)throw Error('Bitte JPEG, PNG oder WebP bis 12 MB wählen.');
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;await img.decode();
      const f=Math.min(1,850/Math.max(img.width,img.height)), c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.width*f));c.height=Math.max(1,Math.round(img.height*f));
      const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
      const data=c.toDataURL('image/jpeg',.72);if(data.length>270000)throw Error('Bitte einen kleineren Bildausschnitt verwenden.');return data;
    }finally{URL.revokeObjectURL(url);}
  }
  function change(fn){fn();dirty=true;render();}
  function entryEditor(a,i){
    const group=el('fieldset');group.append(el('legend','Beitrag '+(i+1)),field('Rubrik',a,'section',100),field('Überschrift',a,'title',200),field('Kurztext',a,'text',5000,true),field('Weiterführender HTTPS-Link',a,'url',2000));
    if(a.image){const img=el('img');img.src=a.image;img.alt='Beitragsbild';group.append(img,button('Bild entfernen',()=>change(()=>a.image='')));}
    const label=el('label','Zur Veröffentlichung freigegebenes Bild'),file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';
    file.onchange=()=>run(async()=>{a.image=await picture(file.files[0]);change(()=>{});});label.append(file);group.append(label);
    const actions=el('div',undefined,'newsletter-actions'),rows=issue.articles;
    for(const [offset,text] of [[-1,'↑ Nach oben'],[1,'↓ Nach unten']]){
      const b=button(text,()=>change(()=>{rows.splice(i+offset,0,rows.splice(i,1)[0]);}));b.disabled=!rows[i+offset];actions.append(b);
    }
    actions.append(button('Beitrag entfernen',()=>change(()=>rows.splice(i,1))));
    if(i===rows.findIndex(entry=>entry.section===a.section)){
      actions.append(button('Rubrik entfernen',()=>{
        if(confirm('Die Rubrik „'+a.section+'“ mit allen Beiträgen aus dieser Bearbeitung entfernen?'))
          change(()=>{issue.articles=rows.filter(entry=>entry.section!==a.section);});
      }));
    }
    group.append(actions);return group;
  }
  function render(){
    body.classList.add('newsletter-editor');body.replaceChildren(action('Alle Ausgaben',()=>{if(allowLeave())return list();}));
    body.append(el('h3',issue.status+(issue.number?' · Nr. '+number(issue.number)+' · '+date(issue.published):'')),field('Titel der Ausgabe',issue,'title',200));
    const fillBtn=action('Automatisch befüllen',fill);body.append(fillBtn);
    issue.articles.forEach((a,i)=>body.append(entryEditor(a,i)));
    const actions=el('div',undefined,'newsletter-actions');
    actions.append(button('Beitrag / Rubrik hinzufügen',()=>change(()=>issue.articles.push({title:'',text:'',url:'',image:'',keys:[],section:issue.articles.at(-1)?.section||'Aus dem Gamer'}))),
      button('Vorschau',()=>showPreview(issue)),action(issue.status==='Entwurf'?'Entwurf speichern':'Korrektur speichern',()=>store('save')),
      issue.status==='Aktiviert'?action('Deaktivieren',()=>store('off')):action(issue.number?'Erneut aktivieren':'Veröffentlichen',()=>store('publish')),
      action('Löschen',()=>store('delete')));
    body.append(actions);
    if(history.length){
      const details=el('details');details.append(el('summary','Gespeicherte Fassungen'));
      for(const row of history)details.append(action('Version '+row.revision+' · '+new Date(row.changed).toLocaleString('de-DE')+' · '+row.status,async()=>{
        const result=await get({id:issue.id,revision:row.revision});if(current())showPreview(result.issue);
      }));
      body.append(details);
    }
  }
  document.getElementById('newsletterAdminOpen').onclick=()=>{
    if(!onlineAuthUser?.isAdmin)return;
    identity=onlineAuthToken;box.showModal();run(list);
  };
})();
