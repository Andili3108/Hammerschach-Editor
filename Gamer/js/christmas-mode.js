'use strict';
(() => {
  const panel = document.getElementById('christmasWelcome');
  const welcome = document.getElementById('visitorWelcome');
  const video = document.getElementById('christmasVideo');
  const consent = video.firstElementChild;
  const adminPanel = document.getElementById('seasonalAdmin');
  const backdrop = document.getElementById('adminOverviewBackdrop');
  const toggle = document.getElementById('seasonalMode');
  const status = document.getElementById('seasonalAdminStatus');
  // Only the anonymous start view gets snow; existing lobby decoration stays intact.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let snow;
  function syncSnow() {
    const active = mode === "christmas" && !welcome.hidden && !document.hidden && !reducedMotion.matches
      && !document.documentElement.classList.contains('member-lobby-view');
    if (!active) {
      snow?.remove();
      snow = null;
      return;
    }
    if (snow) return;
    snow = document.createElement('div');
    snow.className = 'christmas-snow';
    snow.setAttribute('aria-hidden', 'true');
    // A fixed pool, CSS transforms only: no animation loop, timers or layout reads.
    for (let i = 0; i < 18; i++) {
      const flake = document.createElement('span');
      flake.className = 'christmas-snow-fall';
      flake.style.cssText = `--snow-index:${i};--snow-size:${6 + (i * 7 % 9)}px;`
        + `--snow-opacity:${0.38 + (i % 5) * 0.1};--snow-duration:${24 + (i * 7 % 17)}s;`
        + `--snow-delay:-${i * 3.7}s;--snow-sway:${5 + i % 5}s;`;
      flake.append(document.createElement('span'));
      snow.append(flake);
    }
    document.querySelector('.app').append(snow);
  }
  reducedMotion.addEventListener('change', syncSnow);
  document.addEventListener('visibilitychange', syncSnow);
  new MutationObserver(syncSnow).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  // Reuse the existing fir artwork. Fit each branch only into measured free space.
  const headers = [...document.querySelectorAll('.shell > header')];
  const decorations = headers.map((header, headerIndex) => {
    const layer = document.createElement('div');
    layer.className = 'lobby-christmas-ornaments';
    layer.setAttribute('aria-hidden', 'true');
    for (const side of ['left', 'right']) {
      // Clone the complete visitor corner, including baubles and local gradients.
      // Unique IDs keep it independent of the hidden visitor panel in member view.
      const svg = panel.querySelector('.christmas-corner').cloneNode(true);
      const prefix = 'lobbyFir-' + headerIndex + '-' + side + '-';
      const ids = new Map([...svg.querySelectorAll('[id]')].map(el => [el.id, prefix + el.id]));
      for (const el of [svg, ...svg.querySelectorAll('*')]) {
        for (const attr of [...el.attributes]) {
          let value = attr.value;
          if (attr.name === 'id') value = ids.get(value);
          else for (const [id, replacement] of ids) {
            if (value === '#' + id) value = '#' + replacement;
            value = value.replaceAll('url(#' + id + ')', 'url(#' + replacement + ')');
          }
          el.setAttribute(attr.name, value);
        }
      }
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('class', 'lobby-christmas-branch');
      svg.dataset.side = side;
      svg.setAttribute('hidden', '');
      layer.append(svg);
    }
    header.append(layer);
    return {header, layer};
  });
  function fitHeaderBranches() {
    for (const {header, layer} of decorations) {
      const scale = window.HammerschachScreenFit?.scale || 1;
      function layoutRect(el){
        const rect=el.getBoundingClientRect();
        return {left:rect.left/scale, right:rect.right/scale, top:rect.top/scale,
          bottom:rect.bottom/scale, width:rect.width/scale, height:rect.height/scale};
      }
      const bounds = layoutRect(header);
      const occupied = [...header.querySelectorAll('a,button,img,.gamer-aktuell,.status,.online-panel,.mobile-nav-test-status,.mobile-nav-test-brand')]
        .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
        .map(layoutRect);
      for (const branch of layer.children) {
        branch.setAttribute('hidden', '');
        if (branch.classList.contains('fireworks') !== (mode === 'newyear')) continue;
        if (!bounds.width || !document.documentElement.classList.contains('member-lobby-view')) continue;
        // Search inward from the corner, keeping clear of the logo and the entire row of controls.
        const isNewYear = mode === 'newyear';
        const widths = isNewYear ? [114, 104, 96, 88, 80, 72, 60] : [150, 120, 90, 60];
        for (const width of widths) {
          const height = isNewYear ? Math.min(48, width / 2) : width * 88 / 240;
          if (height + 8 > bounds.height) continue;
          let found = false;
          const controls=header.querySelector('.header-icon-actions') || header.querySelector('.session-toggle') || header.querySelector('.color-mode-toggle');
          const controlBounds=controls && layoutRect(controls);
          const firstInset=branch.dataset.side==='right' && controlBounds?.width ? Math.max(8,Math.ceil(bounds.right-controlBounds.left+8)) : 8;
          for (let inset = firstInset; inset <= Math.min(firstInset + 180, bounds.width - width - 4); inset += 8) {
            const left = branch.dataset.side === 'left' ? bounds.left + inset : bounds.right - inset - width;
            const top = bounds.top + 4;
            if (left < bounds.left + 4 || left + width > bounds.right - 4) continue;
            if (occupied.some(r => left < r.right + 4 && left + width > r.left - 4 && top < r.bottom + 4 && top + height > r.top - 4)) continue;
            branch.style.cssText = 'top:4px;left:' + (left - bounds.left) + 'px;width:' + width + 'px;height:' + height + 'px;' + (branch.dataset.side === 'right' ? 'transform:scaleX(-1)' : '');
            branch.removeAttribute('hidden');
            occupied.push({left, right:left + width, top, bottom:top + height});
            found = true;
            break;
          }
          if (found) break;
        }
      }
    }
  }
  let decorationFrame;
  function scheduleDecoration() {
    cancelAnimationFrame(decorationFrame);
    decorationFrame = requestAnimationFrame(fitHeaderBranches);
  }
  window.addEventListener('hammerschach:screen-scale',scheduleDecoration);
  const headerResize = new ResizeObserver(scheduleDecoration);
  for (const {header} of decorations) {
    headerResize.observe(header);
    for (const child of header.querySelectorAll('button,a,.status')) headerResize.observe(child);
    new MutationObserver(records => {
      if (records.some(record => !record.target.closest?.('.lobby-christmas-ornaments'))) scheduleDecoration();
    }).observe(header, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden','class']});
  }
  new MutationObserver(scheduleDecoration).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  window.addEventListener('resize', scheduleDecoration);
  document.fonts.ready.then(scheduleDecoration);
  let mode = 'standard', known = false, saving = false, revision = 0, loading = false;
  const title = document.getElementById('christmasTitle');
  const christmasTitle = title.textContent;
  const christmasGreeting = document.getElementById('christmasGreeting');
  const newyearGreeting = document.getElementById('newyearGreeting');
  const videoLabel = consent.querySelector('strong');
  const videoIcon = consent.querySelector('.christmas-music');
  const fallback = panel.querySelector('.christmas-video-note a');
  const christmasClip = {
    id: new URL(fallback.href).searchParams.get('v'),
    label: videoLabel.textContent, icon: videoIcon.textContent
  };
  const tokyoClip = {id:'5Ixj8XBLFrg', label:'Feuerwerksfinale in Tokio', icon:'🎆'};
  let currentClip = christmasClip;
  const dateFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Berlin', year:'numeric', month:'2-digit', day:'2-digit'});
  let rollover;
  function updateGreeting() {
    clearTimeout(rollover);
    const root = document.documentElement;
    if (mode !== 'newyear') {
      delete root.dataset.yearGreeting;
      title.textContent = christmasTitle;
      return;
    }
    const now = new Date();
    const [year, month] = dateFormat.format(now).split('-').map(Number);
    const before = month === 12;
    root.dataset.yearGreeting = before ? 'Guten Rutsch' : 'Frohes neues Jahr';
    title.textContent = before ? 'Guten Rutsch!' : 'Frohes neues Jahr!';
    document.getElementById('newyearWish').textContent = before
      ? 'Wir wünschen euch einen guten Rutsch ins Jahr ' + (year + 1) + '!'
      : 'Wir wünschen euch ein frohes neues Jahr ' + year + '!';
    rollover = setTimeout(updateGreeting, 60000 - now.getSeconds()*1000 - now.getMilliseconds());
  }
  function fireworks(className, side) {
    const group = document.createElement('div');
    group.className = className + ' fireworks';
    group.dataset.side = side;
    // Each burst is a single transparent sprite. The ribbon and motifs stay still.
    group.append(document.createElement('span'), document.createElement('span'));
    if (className === 'christmas-corner') group.append(document.createElement('span'));
    return group;
  }
  for (const side of ['left','right']) {
    panel.querySelector('.christmas-ornaments').append(fireworks('christmas-corner', side));
    for (const {layer} of decorations) layer.append(fireworks('lobby-christmas-branch', side));
  }
  function sync() {
    const newYear = mode === 'newyear';
    panel.hidden = mode === 'standard' || welcome.hidden;
    const clip = newYear ? tokyoClip : christmasClip;
    // Keep playback during routine refreshes. Changing clips requires a fresh click.
    if ((panel.hidden || clip !== currentClip) && video.querySelector('iframe')) video.replaceChildren(consent);
    if (clip !== currentClip) {
      currentClip = clip;
      videoLabel.textContent = clip.label;
      videoIcon.textContent = clip.icon;
      fallback.href = 'https://www.youtube.com/watch?v=' + clip.id;
    }
    christmasGreeting.hidden = newYear;
    newyearGreeting.hidden = !newYear;
    document.documentElement.classList.toggle('christmas-mode', mode === 'christmas');
    document.documentElement.classList.toggle('newyear-mode', newYear);
    updateGreeting();
    syncSnow();
    adminPanel.hidden = !isCurrentUserAdmin();
    toggle.disabled = !known || saving;
    if (!saving) toggle.value = mode;
  }
  function accept(data, expected) {
    const value = data.mode ?? (data.christmasEnabled ? 'christmas' : 'standard');
    if (typeof data.christmasEnabled !== 'boolean' || ![...toggle.options].some(o => o.value === value)
        || (expected && value !== expected)) throw new Error('Gestaltung konnte nicht bestätigt werden.');
    mode = value;
    known = true;
    toggle.querySelector('[value="newyear"]').disabled = !data.mode;
    status.textContent = data.mode ? 'Aktiv für alle – ' + [...toggle.options].find(o => o.value === mode).textContent
      : 'Für Silvester bitte zuerst den aktualisierten Worker bereitstellen.';
  }
  async function refresh() {
    sync();
    if (loading || saving || document.hidden) return;
    loading = true;
    const current = revision;
    try {
      const data = await authApi('/api/seasonal-design', {cache:'no-store'});
      if (current !== revision) return;
      accept(data);
    } catch (error) {
      if (current === revision) status.textContent = error.message;
    } finally { loading = false; sync(); }
  }
  toggle.addEventListener('change', async () => {
    if (!isCurrentUserAdmin() || saving || !known) return sync();
    const requested = toggle.value;
    saving = true; revision++; sync();
    status.textContent = 'Wird gespeichert …';
    try {
      const data = await authApi('/api/admin/seasonal-design', {method:'POST', body:JSON.stringify({mode:requested, christmasEnabled:requested === 'christmas'})});
      accept(data, requested);
    } catch (error) { status.textContent = error.message; }
    finally { saving = false; sync(); }
  });
  document.getElementById('christmasVideoLoad').addEventListener('click', () => {
    if (panel.hidden || welcome.hidden || !video.contains(consent)) return;
    const frame = document.createElement('iframe');
    frame.title = currentClip.label + ' (YouTube)';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + currentClip.id;
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    video.replaceChildren(frame);
    frame.focus();
  });
  new MutationObserver(sync).observe(welcome, {attributes:true, attributeFilter:['hidden']});
  new MutationObserver(() => { sync(); if (!backdrop.hidden) refresh(); }).observe(backdrop, {attributes:true, attributeFilter:['hidden']});
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 30000);
  refresh();
})();
