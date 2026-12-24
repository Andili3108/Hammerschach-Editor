'use strict';

// Only the small document vocabulary below crosses the API boundary.
const GamerEditor = (() => {
  const tags = new Set('div p h2 h3 b i u s strong em span a ul ol li br hr img'.split(' '));
  const inks = ['#933343','#165497','#006952','#74439b','#a14508','#455468'];
  const markers = ['#ffed93','#aff1c9','#bfdeff','#ffcddc'];
  const alignments = ['left','center','right','justify'];
  const keyOf = file => file.id || file.localId;
  function urlOf(value){
    try {
      const url = new URL(value);
      if(['http:','https:'].includes(url.protocol) && url.href.length <= 1500) return url.href;
    } catch(_){}
    return '';
  }
  function hex(value){
    if(!value) return '';
    if(value.startsWith('#')) return value.toLowerCase();
    const rgb = value.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    return rgb ? '#' + rgb.slice(1).map(n => Number(n).toString(16).padStart(2,'0')).join('') : '';
  }
  function read(root){
    return Array.from(root.childNodes, el => {
      if(el.nodeType === 3) return el.data;
      if(el.nodeType !== 1) return '';
      const tag = el.localName === 'strike' ? 's' : tags.has(el.localName) ? el.localName : 'span';
      if(tag === 'img') return {tag,key:el.dataset.key,width:Number(el.dataset.width),align:el.dataset.align};
      const node = {tag};
      const align = el.style.textAlign || el.getAttribute('align');
      if(alignments.includes(align)) node.align = align;
      if(tag === 'a'){
        if(urlOf(el.href)) node.href = urlOf(el.href);
        else node.tag = 'span';
      }
      const ink = hex(el.style.color || el.getAttribute('color'));
      const mark = hex(el.style.backgroundColor);
      if(inks.includes(ink)) node.ink = ink;
      if(markers.includes(mark)) node.mark = mark;
      const size = Number(el.getAttribute('size')) || ({small:2,medium:3,large:4,'x-large':5})[el.style.fontSize];
      if([2,3,4,5].includes(size)) node.size = size;
      if(tag !== 'br' && tag !== 'hr') node.children = read(el);
      // Some WebKit editing commands use inline CSS instead of semantic elements.
      if(tag === 'span'){
        if(el.style.fontWeight === 'bold' || Number(el.style.fontWeight) >= 600) node.tag = 'b';
        if(el.style.fontStyle === 'italic') node.children = [{tag:'i',children:node.children}];
        const deco = el.style.textDecorationLine;
        if(deco.includes('underline')) node.children = [{tag:'u',children:node.children}];
        if(deco.includes('line-through')) node.children = [{tag:'s',children:node.children}];
      }
      return node;
    });
  }
  function place(el, width, align){
    el.dataset.width = [25,50,75,100].includes(width) ? width : 100;
    el.dataset.align = ['left','right'].includes(align) ? align : 'center';
    el.style.width = el.dataset.width + '%';
  }
  function picture(file, node){
    const img = document.createElement('img');
    img.dataset.key = keyOf(file);
    img.alt = file.altText || file.name;
    img.draggable = false;
    place(img,node.width,node.align);
    return img;
  }
  function render(root, data, files, load, editing = false){
    const used = new Set();
    function append(parent, nodes){
      if(!Array.isArray(nodes)) return;
      for(const node of nodes){
        if(typeof node === 'string'){ parent.append(node); continue; }
        if(!node || !tags.has(node.tag)) continue;
        if(node.tag === 'img'){
          const file = files.find(f => f.kind === 'image' && keyOf(f) === node.key);
          if(!file || used.has(node.key)) continue;
          used.add(node.key);
          const img = picture(file,node);
          if(editing) parent.append(img);
          else {
            const box = document.createElement('span');
            box.className = 'ge-figure';
            place(box,node.width,node.align);
            img.style.width = '100%';
            const zoom = document.createElement('button');
            zoom.type = 'button';
            zoom.title = 'Bild vergrößern';
            zoom.append(img);
            zoom.onclick = event => {
              event.preventDefault();
              const dialog = document.createElement('dialog');
              dialog.className = 'ge-zoom';
              const close = document.createElement('button');
              close.type = 'button';
              close.textContent = 'Schließen ×';
              dialog.append(img.cloneNode(),close);
              dialog.onclick = () => dialog.close();
              dialog.onclose = () => dialog.remove();
              dialog.onkeydown = e => e.stopPropagation();
              document.body.append(dialog);
              dialog.showModal();
            };
            box.append(zoom);
            if(file.caption){
              const caption = document.createElement('span');
              caption.textContent = file.caption;
              box.append(caption);
            }
            parent.append(box);
          }
          load(file,img);
          continue;
        }
        const styled = inks.includes(node.ink) || [2,3,4,5].includes(node.size);
        const el = document.createElement(styled && node.tag === 'span' ? 'font' : node.tag);
        if(node.tag === 'a' && urlOf(node.href)){
          el.href = urlOf(node.href);
          el.target = '_blank';
          el.rel = 'noopener noreferrer';
        }
        if(alignments.includes(node.align)) el.style.textAlign = node.align;
        if(markers.includes(node.mark)) el.style.backgroundColor = node.mark;
        if(styled){
          const font = node.tag === 'span' ? el : document.createElement('font');
          if(inks.includes(node.ink)) font.color = node.ink;
          if([2,3,4,5].includes(node.size)) font.size = node.size;
          if(font !== el) el.append(font);
          append(font,node.children);
        } else append(el,node.children);
        parent.append(el);
      }
    }
    root.classList.add('ge-text');
    root.replaceChildren();
    append(root,data);
    return used;
  }

  function create(host, options){
    const bar = document.createElement('div');
    bar.className = 'ge-bar';
    const area = document.createElement('div');
    area.className = 'ge-text ge-area';
    area.contentEditable = 'true';
    area.setAttribute('role','textbox');
    area.setAttribute('aria-multiline','true');
    area.setAttribute('aria-label','Nachricht');
    area.lang = 'de';
    const tools = document.createElement('div');
    tools.className = 'ge-image-tools';
    tools.hidden = true;
    const hint = document.createElement('div');
    hint.className = 'ge-hint';
    hint.setAttribute('aria-live','polite');
    host.append(bar,tools,area,hint);
    let range = null, selected = null, moving = null, replacing = null;
    const files = options.files;
    const fileFor = img => files().find(f => keyOf(f) === img?.dataset.key);
    const images = () => Array.from(area.querySelectorAll('img'));
    function remember(){
      const sel = getSelection();
      if(sel.rangeCount && area.contains(sel.getRangeAt(0).commonAncestorContainer)){
        range = sel.getRangeAt(0).cloneRange();
      }
    }
    function restore(){
      const saved = range;
      area.focus({preventScroll:true});
      const sel = getSelection();
      sel.removeAllRanges();
      if(saved && area.contains(saved.commonAncestorContainer)) sel.addRange(saved);
      else {
        const end = document.createRange();
        end.selectNodeContents(area);
        end.collapse(false);
        sel.addRange(end);
      }
    }
    function change(){
      images().forEach(img => { if(!fileFor(img)) img.remove(); });
      if(selected && !area.contains(selected)) selectImage(null);
      remember();
      options.change(area.innerText.replace(/\u00a0/g,' '));
    }
    function command(name, value = null){
      restore();
      document.execCommand(name,false,value);
      change();
    }
    function button(label,title,action,container = bar){
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.title = title;
      el.setAttribute('aria-label',title);
      el.onmousedown = e => e.preventDefault();
      el.onclick = action;
      container.append(el);
      return el;
    }
    function menu(title, entries, action, container = bar){
      const select = document.createElement('select');
      select.title = title;
      select.setAttribute('aria-label',title);
      if(container === bar) select.add(new Option(title,''));
      entries.forEach(([value,label]) => {
        const option = new Option(label,value);
        if(inks.includes(value)){ option.style.color = value; option.style.background = 'white'; }
        if(markers.includes(value)){ option.style.background = value; option.style.color = 'black'; }
        select.add(option);
      });
      select.onchange = () => {
        if(select.value) action(select.value);
        if(container === bar) select.selectedIndex = 0;
      };
      container.append(select);
      return select;
    }
    menu('Absatz',[['div','Normal'],['h2','Überschrift'],['h3','Zwischentitel']],v => command('formatBlock',v));
    menu('Größe',[[2,'Klein'],[3,'Normal'],[4,'Groß'],[5,'Sehr groß']],v => command('fontSize',v));
    for(const [name,label,title] of [['bold','F','Fett'],['italic','K','Kursiv'],['underline','U','Unterstreichen'],['strikeThrough','S','Durchstreichen']]){
      button(label,title,() => command(name)).classList.add('ge-' + name);
    }
    menu('Farbe',inks.map((v,i) => [v,['Rot','Blau','Grün','Violett','Orange','Grau'][i]]),v => command('foreColor',v));
    menu('Marker',markers.map((v,i) => [v,['Gelb','Grün','Blau','Rosa'][i]]),v => command('hiliteColor',v));
    menu('Ausrichtung',[['Left','Links'],['Center','Mittig'],['Right','Rechts'],['Full','Blocksatz']],v => command('justify' + v));
    button('• ≡','Aufzählung',() => command('insertUnorderedList'));
    button('1. ≡','Nummerierung',() => command('insertOrderedList'));
    button('Link','Link einfügen',() => {
      const input = prompt('Link mit https:// oder http:// eingeben','https://');
      if(!input) return;
      const url = urlOf(input);
      if(!url){ hint.textContent = 'Bitte eine gültige Webadresse eingeben.'; return; }
      restore();
      if(getSelection().isCollapsed){
        const a = document.createElement('a');
        a.href = url;
        a.textContent = url;
        command('insertHTML',a.outerHTML);
      } else command('createLink',url);
    });
    button('―','Trennlinie',() => command('insertHorizontalRule'));
    menu('Emoji',['♟️','♔','🏆','📅','📺','🎉','💡','👍','💪','😊','😉','😅','🤣','❤️'].map(v => [v,v]),v => command('insertText',v));
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/jpeg,image/png,image/webp';
    picker.hidden = true;
    host.append(picker);
    picker.onchange = () => {
      const file = picker.files[0];
      if(file) options.upload(file,fileFor(replacing));
      picker.value = '';
    };
    button('＋ Bild','Bild einfügen',() => { replacing = null; picker.click(); }).className = 'ge-add';
    button('↶','Rückgängig',() => command('undo'));
    button('↷','Wiederholen',() => command('redo'));
    button('Tx','Formatierung entfernen',() => { command('unlink'); command('removeFormat'); });
    button('Vorschau','Vorschau öffnen',options.preview);
    const expand = button('⛶','Vollbild',() => fullscreen(!host.classList.contains('ge-full')));
    function fullscreen(active){
      host.classList.toggle('ge-full',active);
      expand.textContent = active ? 'Verkleinern' : '⛶';
      expand.setAttribute('aria-pressed',String(active));
    }
    const width = menu('Bildbreite',[25,50,75,100].map(n => [n,n+' %']),v => place(selected,Number(v),selected.dataset.align),tools);
    const align = menu('Bildposition',[['left','Links'],['center','Mittig'],['right','Rechts']],v => place(selected,Number(selected.dataset.width),v),tools);
    button('Verschieben','Bild verschieben',() => {
      moving = selected;
      hint.textContent = 'Neue Position im Text antippen. Abbrechen mit Esc.';
    },tools);
    button('Ersetzen','Bild ersetzen',() => { replacing = selected; picker.click(); },tools);
    button('Entfernen','Bild und Datei entfernen',() => options.remove(fileFor(selected)),tools);
    const caption = document.createElement('input');
    caption.placeholder = 'Bildunterschrift';
    caption.setAttribute('aria-label','Bildunterschrift im Text');
    caption.maxLength = 240;
    caption.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); restore(); } };
    caption.oninput = () => { fileFor(selected).caption = caption.value; options.metadata(); };
    tools.append(caption);
    function selectImage(img){
      selected?.classList.remove('ge-selected');
      selected = img;
      tools.hidden = !img;
      moving = null;
      hint.textContent = '';
      if(!img) return;
      img.classList.add('ge-selected');
      width.value = img.dataset.width;
      align.value = img.dataset.align;
      caption.value = fileFor(img)?.caption || '';
    }
    function insert(file, oldFile){
      const previous = images().find(img => fileFor(img) === (oldFile || file));
      const img = picture(file,previous ? {width:Number(previous.dataset.width),align:previous.dataset.align} : {});
      if(oldFile && previous) previous.replaceWith(img);
      else {
        restore();
        const pos = getSelection().getRangeAt(0);
        pos.collapse(false);
        previous?.remove();
        pos.insertNode(img);
        pos.setStartAfter(img);
        pos.collapse(true);
        getSelection().removeAllRanges();
        getSelection().addRange(pos);
      }
      if(previous?.src && !oldFile) img.src = previous.src;
      else options.load(file,img);
      selectImage(img);
      change();
      img.scrollIntoView({block:'nearest'});
    }
    document.addEventListener('selectionchange',remember);
    area.addEventListener('keyup',remember);
    area.addEventListener('mouseup',remember);
    area.addEventListener('input',change);
    area.addEventListener('dragstart',e => e.preventDefault());
    area.addEventListener('drop',e => e.preventDefault());
    area.addEventListener('paste',e => {
      e.preventDefault();
      remember();
      const image = Array.from(e.clipboardData.files).find(file => file.type.startsWith('image/'));
      if(image){
        const suffix = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[image.type];
        const file = suffix && !/\.(?:png|jpe?g|webp)$/i.test(image.name)
          ? new File([image],'Screenshot.' + suffix,{type:image.type}) : image;
        options.upload(file);
      }
      else command('insertText',e.clipboardData.getData('text/plain'));
    });
    area.addEventListener('click',e => {
      remember();
      if(e.target.localName === 'img') selectImage(e.target);
      else if(moving) insert(fileFor(moving));
      else selectImage(null);
    });
    area.addEventListener('keydown',e => {
      if(e.key === 'Escape') return;
      if(selected && ['Backspace','Delete'].includes(e.key)){
        e.preventDefault();
        options.remove(fileFor(selected));
        return;
      }
      if(!['Shift','Control','Meta','Alt'].includes(e.key) && selected) selectImage(null);
    });
    return {
      insert, fullscreen,
      refresh(file){
        const img = images().find(img => fileFor(img) === file);
        if(img) img.alt = file.altText || file.name;
        if(img && img === selected) caption.value = file.caption;
      },
      escape(){
        if(moving || selected){ selectImage(null); return true; }
        if(host.classList.contains('ge-full')){ fullscreen(false); return true; }
        return false;
      },
      remove(file){
        images().filter(img => fileFor(img) === file).forEach(img => img.remove());
        change();
      },
      set(item){
        range = null;
        selectImage(null);
        fullscreen(false);
        area.replaceChildren();
        if(item?.richBody) render(area,item.richBody,files(),options.load,true);
        else if(item?.body) area.textContent = item.body;
        area.scrollTop = 0;
        change();
      },
      message(text){ hint.textContent = text; },
      data:() => read(area)
    };
  }
  return {create,render};
})();
