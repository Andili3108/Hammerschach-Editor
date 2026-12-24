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
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Text formatieren');
    const strip = document.createElement('div');
    strip.className = 'ge-strip';
    const targetLabel = document.createElement('div');
    targetLabel.className = 'ge-target';
    const choices = document.createElement('div');
    choices.className = 'ge-bar ge-choices';
    choices.hidden = true;
    const fields = Array.from(host.querySelectorAll('[data-ge-field]'));
    const field = key => fields.find(el => el.dataset.geField === key);
    const imageFields = [field('summary'),field('body')];
    let active = fields[0], openMenu = null, menuRange = null;
    const ranges = new Map();
    const bodyOnly = [];
    const multiline = [];
    const tools = document.createElement('div');
    tools.className = 'ge-image-tools';
    tools.hidden = true;
    const hint = document.createElement('div');
    hint.className = 'ge-hint';
    hint.setAttribute('aria-live','polite');
    strip.append(targetLabel,bar,choices,tools,hint);
    host.prepend(strip);
    let selected = null, moving = null, replacing = null;
    const files = options.files;
    const fileFor = img => files().find(f => keyOf(f) === img?.dataset.key);
    const images = () => imageFields.flatMap(el => Array.from(el.querySelectorAll('img')));
    function closeMenu(){
      if(openMenu) openMenu.setAttribute('aria-expanded','false');
      openMenu = null;
      menuRange = null;
      choices.hidden = true;
      choices.replaceChildren();
    }
    function activate(el){
      if(active !== el){
        closeMenu();
        if(!moving || !imageFields.includes(el)) selectImage(null);
      }
      active = el;
      fields.forEach(f => f.classList.toggle('ge-active',f === el));
      targetLabel.textContent = el.getAttribute('aria-label');
      bodyOnly.forEach(button => button.disabled = el !== field('body'));
      multiline.forEach(button => button.disabled = el === field('title'));
    }
    function current(el){
      const sel = getSelection();
      if(!sel?.rangeCount) return null;
      const r = sel.getRangeAt(0);
      return el.contains(r.commonAncestorContainer) ? r : null;
    }
    function remember(){
      const r = current(active);
      if(!openMenu && r && document.activeElement === active) ranges.set(active,r.cloneRange());
    }
    function restore(el = active, pinned = null){
      const saved = pinned || ranges.get(el);
      const live = current(el);
      if(document.activeElement === el && live && (!pinned || (
        live.startContainer === pinned.startContainer && live.startOffset === pinned.startOffset &&
        live.endContainer === pinned.endContainer && live.endOffset === pinned.endOffset))) return;
      el.focus({preventScroll:true});
      const sel = getSelection();
      if(saved && el.contains(saved.commonAncestorContainer)){
        sel.removeAllRanges();
        sel.addRange(saved.cloneRange());
      } else if(!current(el)){
        sel.selectAllChildren(el);
        sel.collapseToEnd();
      }
    }
    // Browser formatting may replace nodes. Resolve a lost selection by its
    // character positions, scoped to this field, even across nested spans.
    function bookmark(el){
      const r = current(el);
      if(!r || r.collapsed || !r.toString()) return null;
      const prefix = document.createRange();
      prefix.selectNodeContents(el);
      prefix.setEnd(r.startContainer,r.startOffset);
      const start = prefix.toString().length;
      return {start,end:start+r.toString().length};
    }
    function reselect(el, mark){
      if(!mark) return;
      const now = bookmark(el);
      if(now?.start === mark.start && now.end === mark.end) return;
      const walk = document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      const r = document.createRange();
      let offset = 0, started = false, node;
      while((node = walk.nextNode())){
        const next = offset + node.length;
        if(!started && next > mark.start){
          r.setStart(node,mark.start-offset);
          started = true;
        }
        if(started && next >= mark.end){
          r.setEnd(node,mark.end-offset);
          const sel = getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          return;
        }
        offset = next;
      }
    }
    function sync(el){
      options.change(el.dataset.geField,el.innerText.replace(/\u00a0/g,' '));
    }
    function change(){
      images().forEach(img => { if(!fileFor(img)) img.remove(); });
      if(selected && !images().includes(selected)) selectImage(null);
      remember();
      // Undo/redo may also affect the previously active editing host.
      fields.forEach(sync);
    }
    function command(name, value = null){
      const el = active;
      restore(el);
      const mark = /^(insertText|insertHTML|insertHorizontalRule|undo|redo)$/.test(name) ? null : bookmark(el);
      document.execCommand(name,false,value);
      reselect(el,mark);
      change();
    }
    // Capture before the browser can focus a toolbar control. Native selects
    // are used only for image settings, never for formatting selected text.
    strip.addEventListener('pointerdown',e => {
      remember();
      if(e.target.closest('button')) e.preventDefault();
    },true);
    function button(label,title,action,container = bar){
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.title = title;
      el.setAttribute('aria-label',title);
      el.onmousedown = e => e.preventDefault();
      el.onclick = () => {
        if(el !== openMenu && container !== choices) closeMenu();
        action();
      };
      container.append(el);
      return el;
    }
    function menu(title, entries, action, container = bar){
      if(container === bar){
        const trigger = button(title + ' ▾',title,() => {
          if(openMenu === trigger){ closeMenu(); restore(); return; }
          closeMenu();
          menuRange = current(active)?.cloneRange() || ranges.get(active);
          openMenu = trigger;
          trigger.setAttribute('aria-expanded','true');
          entries.forEach(([value,label]) => {
            const entry = button(label,label,() => {
              const pinned = menuRange;
              closeMenu();
              restore(active,pinned);
              action(value);
            },choices);
            if(inks.includes(value) || markers.includes(value)){
              entry.style.setProperty('--ge-swatch',value);
              entry.className = 'ge-swatch';
            }
          });
          choices.hidden = false;
          if(document.activeElement === trigger) choices.firstElementChild.focus();
        });
        trigger.setAttribute('aria-expanded','false');
        return trigger;
      }
      const select = document.createElement('select');
      select.title = title;
      select.setAttribute('aria-label',title);
      entries.forEach(([value,label]) => select.add(new Option(label,value)));
      select.onchange = () => action(select.value);
      container.append(select);
      return select;
    }
    multiline.push(menu('Absatz',[['div','Normal'],['h2','Überschrift'],['h3','Zwischentitel']],v => command('formatBlock',v)));
    menu('Größe',[[2,'Klein'],[3,'Normal'],[4,'Groß'],[5,'Sehr groß']],v => command('fontSize',v));
    for(const [name,label,title] of [['bold','F','Fett'],['italic','K','Kursiv'],['underline','U','Unterstreichen'],['strikeThrough','S','Durchstreichen']]){
      button(label,title,() => command(name)).classList.add('ge-' + name);
    }
    menu('Farbe',inks.map((v,i) => [v,['Rot','Blau','Grün','Violett','Orange','Grau'][i]]),v => command('foreColor',v));
    menu('Marker',markers.map((v,i) => [v,['Gelb','Grün','Blau','Rosa'][i]]),v => command('hiliteColor',v));
    menu('Ausrichtung',[['Left','Links'],['Center','Mittig'],['Right','Rechts'],['Full','Blocksatz']],v => command('justify' + v));
    multiline.push(button('• ≡','Aufzählung',() => command('insertUnorderedList')));
    multiline.push(button('1. ≡','Nummerierung',() => command('insertOrderedList')));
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
    bodyOnly.push(button('―','Trennlinie',() => command('insertHorizontalRule')));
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
    const addImage = button('＋ Bild','Bild einfügen',() => { replacing = null; picker.click(); });
    addImage.className = 'ge-add';
    multiline.push(addImage);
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
      closeMenu();
      const target = imageFields.includes(active) ? active : field('body');
      activate(target);
      const previous = images().find(img => fileFor(img) === (oldFile || file));
      const img = picture(file,previous ? {width:Number(previous.dataset.width),align:previous.dataset.align} : {});
      if(oldFile && previous) previous.replaceWith(img);
      else {
        restore(target);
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
    for(const el of fields){
      el.classList.add('ge-text','ge-area');
      el.contentEditable = 'true';
      el.setAttribute('role','textbox');
      el.setAttribute('aria-multiline',String(el !== field('title')));
      el.lang = 'de';
      el.addEventListener('focus',() => activate(el));
      el.addEventListener('pointerdown',() => { closeMenu(); activate(el); });
      el.addEventListener('keyup',remember);
      el.addEventListener('mouseup',remember);
      el.addEventListener('input',() => { if(openMenu) closeMenu(); change(); });
      el.addEventListener('dragstart',e => e.preventDefault());
      el.addEventListener('drop',e => e.preventDefault());
      if(el === field('title')){
        el.addEventListener('keydown',e => {
          if(e.key === 'Enter' && !e.isComposing){ e.preventDefault(); field('summary').focus(); }
        });
        el.addEventListener('beforeinput',e => {
          if(['insertParagraph','insertLineBreak'].includes(e.inputType)) e.preventDefault();
        });
      }
      el.addEventListener('paste',e => {
        e.preventDefault();
        activate(el);
        remember();
        const image = Array.from(e.clipboardData.files).find(file => file.type.startsWith('image/'));
        if(image){
          if(!imageFields.includes(el)){ hint.textContent = 'Bilder bitte in Kurztext oder Nachricht einfügen.'; return; }
          const suffix = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[image.type];
          const file = suffix && !/\.(?:png|jpe?g|webp)$/i.test(image.name)
            ? new File([image],'Screenshot.' + suffix,{type:image.type}) : image;
          options.upload(file);
        } else {
          const text = e.clipboardData.getData('text/plain');
          command('insertText',el === field('title') ? text.replace(/[\r\n]+/g,' ') : text);
        }
      });
    }
    activate(active);
    for(const area of imageFields){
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
    }
    return {
      insert, fullscreen,
      refresh(file){
        const img = images().find(img => fileFor(img) === file);
        if(img) img.alt = file.altText || file.name;
        if(img && img === selected) caption.value = file.caption;
      },
      focus(key){ field(key).focus(); },
      escape(){
        if(openMenu){ closeMenu(); restore(); return true; }
        if(moving || selected){ selectImage(null); return true; }
        if(host.classList.contains('ge-full')){ fullscreen(false); return true; }
        return false;
      },
      remove(file){
        images().filter(img => fileFor(img) === file).forEach(img => img.remove());
        change();
      },
      set(item){
        closeMenu();
        ranges.clear();
        selectImage(null);
        fullscreen(false);
        for(const el of fields){
          const key = el.dataset.geField;
          const rich = item?.['rich' + key[0].toUpperCase() + key.slice(1)];
          el.style.textAlign = '';
          el.replaceChildren();
          if(rich?.length) render(el,rich,files(),options.load,true);
          else if(item?.[key]) el.textContent = item[key];
          el.scrollTop = 0;
          sync(el);
        }
        activate(fields[0]);
      },
      message(text){ hint.textContent = text; },
      data(key = 'body'){
        const el = field(key);
        if(key === 'summary' && !el.innerText.trim() && !el.querySelectorAll('img').length) return [];
        const nodes = read(el);
        return el.style.textAlign ? [{tag:'div',align:el.style.textAlign,children:nodes}] : nodes;
      }
    };
  }
  return {create,render};
})();
