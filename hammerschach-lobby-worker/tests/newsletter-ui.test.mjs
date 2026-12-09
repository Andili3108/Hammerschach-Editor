import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../../Gamer/'+name,import.meta.url),'utf8');
test('Öffentliche Ausgabe, Archiv, Teilen, Drucken und manueller Editor im DOM-Modell',async()=>{
  class Element {
    constructor(tag){this.tagName=tag;this.children=[];this.classList={add(){},remove(){}};}
    setAttribute(k,v){this[k]=v;}
    append(...children){this.children.push(...children);}
    replaceChildren(...children){this.children=children;}
    showModal(){this.open=true;}
    find(label){return this.textContent===label?this:this.children.map(c=>c?.find?.(label)).find(Boolean);}
  }
  const doc={body:new Element('body'),createElement:t=>new Element(t)};
  const buttons=new Map();doc.getElementById=id=>{if(!buttons.has(id))buttons.set(id,new Element('button'));return buttons.get(id);};
  const source={section:'Club',title:'Neuer Bericht',text:'<b>Nur Text</b>',url:'https://example.org/',image:'',keys:[]};
  const issue={id:'a',number:3,published:'2026-12-07',title:'Aktuelles',articles:[source]};
  const editor={id:'draft',title:'Sonderheft',status:'Entwurf',revision:1,articles:[]};
  let written='',printed=0,saved=null;
  const ctx=vm.createContext({document:doc,URL,URLSearchParams,Date,navigator:{clipboard:{writeText:async x=>{written=x;}}},
    location:{origin:'https://example.org',pathname:'/Gamer/'},addEventListener(){},closeEmbeddedTools(){},onlineAuthUser:{isAdmin:true},
    onlineAuthToken:'test',confirm:()=>true,print:()=>printed++,authApi:async(path,options)=>{
      const p=new URL(path,'https://api.invalid').searchParams;
      if(p.get('mode')==='admin'){
        if(options){saved=JSON.parse(options.body);return {id:editor.id};}
        if(p.has('id'))return {issue:structuredClone(editor),history:[]};
        if(p.has('fill'))return {entries:[structuredClone(source)]};
        return {issues:[editor]};
      }
      return p.has('number')?{issue}:{issues:[issue,{...issue,number:2}]};
    }});
  ctx.window=ctx;
  vm.runInContext(read('js/newsletter.js'),ctx);vm.runInContext(read('js/admin-newsletter.js'),ctx);
  await ctx.GamerNewsletter.open();
  assert.ok(doc.body.find('Newsletter-Archiv'));assert.ok(doc.body.find('<b>Nur Text</b>'));
  await doc.body.find('Link kopieren').onclick();assert.equal(written,'https://example.org/Gamer/?newsletter=3');
  await doc.body.find('Teilen').onclick();assert.match(doc.body.find('Per E-Mail teilen').href,/^mailto:/);
  doc.body.find('Drucken / PDF').onclick();assert.equal(printed,1);
  buttons.get('newsletterAdminOpen').onclick();await new Promise(r=>setImmediate(r));
  await doc.body.find('Neue Ausgabe').onclick();await doc.body.find('Automatisch befüllen').onclick();
  const heading=doc.body.find('Überschrift').children[0];heading.value='Andilis Überschrift';heading.oninput();
  doc.body.find('Vorschau').onclick();assert.ok(doc.body.find('Andilis Überschrift'));
  await doc.body.find('Entwurf speichern').onclick();assert.equal(saved.articles[0].title,'Andilis Überschrift');
  assert.equal(saved.action,'save');
});
