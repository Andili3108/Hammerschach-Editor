'use strict';
window.GamerNewsletter=(()=>{
  function el(tag,text,cls){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function button(label,fn){
    const b=el('button',label,'button-flat');b.type='button';b.onclick=fn;return b;
  }
  function modal(label){
    const box=el('dialog',undefined,'newsletter-dialog');
    box.setAttribute('aria-label',label);
    const head=el('header'), close=button('×',()=>box.requestClose?box.requestClose():box.close());
    close.setAttribute('aria-label','Schließen');
    head.append(el('strong',label),close);
    const message=el('p',undefined,'newsletter-message');message.setAttribute('role','status');
    const body=el('div',undefined,'newsletter-body');
    box.append(head,message,body);document.body.append(box);
    return {box,body,message};
  }
  const api=(params,body)=>authApi('/api/newsletter?'+new URLSearchParams(params),body?{method:'POST',body:JSON.stringify(body)}:undefined);
  const number=n=>String(n).padStart(3,'0');
  const date=d=>new Date(d).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',dateStyle:'long'});
  function issueLink(n){
    const u=new URL(location.pathname,location.origin);
    u.searchParams.set('newsletter',n);return u.href;
  }
  function magazine(issue){
    const paper=el('article',undefined,'newsletter-paper'), mast=el('div',undefined,'newsletter-mast');
    const logo=el('img');logo.src='Gamer-Logo.png';logo.alt='Hammerschach-Gamer';logo.width=64;logo.height=64;
    mast.append(logo,el('div',issue.number?'Gamer-Newsletter Nr. '+number(issue.number)+' · '+date(issue.published):'Gamer-Newsletter · Vorschau'));
    paper.append(mast,el('h2',issue.title));
    let section;
    for(const entry of issue.articles){
      if(section!==entry.section){section=entry.section;paper.append(el('h3',section));}
      const item=el('section');item.append(el('h4',entry.title));
      if(entry.image){const img=el('img');img.src=entry.image;img.alt='';item.append(img);}
      if(entry.text)item.append(el('p',entry.text));
      if(entry.url && /^https:\/\//i.test(entry.url)){
        const link=el('a','Weiterlesen ↗');link.href=entry.url;link.target='_blank';link.rel='noopener noreferrer';
        link.setAttribute('aria-label','Weiterlesen: '+entry.title);item.append(link);
      }
      paper.append(item);
    }
    paper.append(el('footer','Kostenlos. Werbefrei. Einfach Schach erleben.'));return paper;
  }
  const {box,body,message}=modal('Gamer-Newsletter');
  let generation=0;
  box.onclose=()=>{generation++;document.body.classList.remove('printing-newsletter');};
  async function copy(url){
    try{await navigator.clipboard.writeText(url);message.textContent='Link kopiert.';}
    catch{const input=el('input');input.value=url;input.readOnly=true;message.replaceChildren('Link zum Kopieren ',input);input.select();}
  }
  function display(issue){
    const actions=el('div',undefined,'newsletter-actions'),url=issueLink(issue.number);
    actions.append(button('Link kopieren',()=>copy(url)),button('Teilen',async()=>{
      if(!navigator.share){
        const whatsapp=el('a','WhatsApp öffnen'),mail=el('a','Per E-Mail teilen');
        whatsapp.href='https://wa.me/?text='+encodeURIComponent(issue.title+' '+url);
        whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';
        mail.href='mailto:?subject='+encodeURIComponent(issue.title)+'&body='+encodeURIComponent(url);
        message.replaceChildren(whatsapp,' · ',mail);return;
      }
      try{await navigator.share({title:issue.title,url});}catch(e){if(e.name!=='AbortError')await copy(url);}
    }),button('Drucken / PDF',()=>{document.body.classList.add('printing-newsletter');window.print();}));
    return [magazine(issue),actions];
  }
  window.addEventListener('afterprint',()=>document.body.classList.remove('printing-newsletter'));
  async function open(id){
    const ticket=++generation;
    if(!box.open)box.showModal();
    message.textContent='Ausgabe wird geladen …';body.replaceChildren();
    try{
      if(id){
        const {issue}=await api({number:id});
        if(ticket!==generation)return;
        body.append(button('Alle Ausgaben',()=>open()),...display(issue));
      }else{
        const {issues}=await api({});
        if(ticket!==generation)return;
        if(!issues.length){message.textContent='Hier erscheint die erste Ausgabe, sobald Andili sie freigibt.';return;}
        const {issue}=await api({number:issues[0].number});
        if(ticket!==generation)return;
        body.append(el('h3','Aktuelle Ausgabe'),...display(issue));
        if(issues.length>1){
          body.append(el('h3','Newsletter-Archiv'));
          for(const row of issues.slice(1)){
            const a=el('a','Nr. '+number(row.number)+' · '+row.title+' · '+date(row.published),'newsletter-archive');
            a.href=issueLink(row.number);a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();open(row.number);}};body.append(a);
          }
        }
      }
      message.textContent='';box.scrollTop=0;
    }catch(e){if(ticket===generation){message.textContent=e.message;body.append(button('Zur Übersicht',()=>open()));}}
  }
  async function pending(){
    const b=document.getElementById('newsletterAdminOpen');
    b.textContent='Gamer-Newsletter';
    try{if((await api({mode:'admin',pending:1})).pending)b.textContent+=' · Entwurf bereit';}catch{}
  }
  document.getElementById('newsletterOpenBtn').onclick=()=>{closeEmbeddedTools();open();};
  window.addEventListener('load',()=>{
    const p=new URLSearchParams(location.search);
    if(p.has('newsletter'))open(p.get('newsletter'));
    else if(p.get('aushang'))window.openGamerNotice(p.get('aushang'));
  });
  return {open,pending,el,button,modal,magazine,api,number,date};
})();
