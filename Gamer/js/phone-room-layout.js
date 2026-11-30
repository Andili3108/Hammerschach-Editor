'use strict';

// Presentation only: retain every existing control, listener and game object.
window.HammerschachPhoneRoom = (() => {
  const root = document.documentElement;
  const column = document.querySelector('.top-layout > .board-column');
  const rail = document.createElement('div');
  rail.className = 'phone-room-controls';
  const homes = new Map();
  let active = false;
  let frame = 0;
  let footerHome = null;
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  const embedded = window.parent !== window;
  let host = null;
  if (embedded) {
    try { if (window.frameElement) host = window.parent; } catch (_) { }
  }
  let intersection = null;
  let observer = null;

  function viewport() {
    const view = (host || window).visualViewport;
    if (host) {
      const frameRect = window.frameElement.getBoundingClientRect();
      const left = Math.max(0, (view?.offsetLeft || 0) - frameRect.left);
      const top = Math.max(0, (view?.offsetTop || 0) - frameRect.top);
      const right = (view?.offsetLeft || 0) + (view?.width || host.innerWidth) - frameRect.left;
      const bottom = (view?.offsetTop || 0) + (view?.height || host.innerHeight) - frameRect.top;
      const width = Math.min(innerWidth, right) - left;
      const height = Math.min(innerHeight, bottom) - top;
      return {width: width > 0 ? width : innerWidth, height: height > 0 ? height : innerHeight, left, top};
    }
    if (embedded) {
      const height = Math.min(innerHeight, screen.width, screen.height);
      return {width: innerWidth, height: Math.min(height, intersection?.height || height),
        left: intersection?.left || 0, top: intersection?.top || 0};
    }
    return {width: view?.width || innerWidth, height: view?.height || innerHeight,
      left: view?.offsetLeft || 0, top: view?.offsetTop || 0};
  }

  function trackEmbeddedViewport() {
    if (!embedded || host || !window.IntersectionObserver) return;
    // A cross-origin frame cannot read the host viewport. Measure the region
    // the browser actually exposes while this frame is on screen.
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;inset:0;pointer-events:none;visibility:hidden';
    document.body.appendChild(probe);
    observer = new IntersectionObserver(([entry]) => {
      if (!active || !entry.isIntersecting || entry.intersectionRect.height < 120) return;
      intersection = entry.intersectionRect;
      update();
      window.dispatchEvent(new Event('hammerschach:phone-viewport'));
    }, {threshold:Array.from({length:101}, (_, index) => index / 100)});
    observer.observe(probe);
    return probe;
  }

  let probe;
  function update() {
    const tablet = /iPad/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const shortSide = Math.min(screen.width, screen.height);
    const phone = touch.matches && !tablet && shortSide <= 500;
    const landscape = host ? host.innerWidth > shortSide && host.innerWidth > host.innerHeight
      : innerWidth > shortSide && (embedded || innerWidth > innerHeight);
    const next = phone && landscape &&
      root.classList.contains('hammerschach-room-view') &&
      !!onlineRoomId && !onlineRoomCancelled && !root.classList.contains('local-game-open') &&
      !Array.from(root.classList).some(name => name.endsWith('-tool-active'));
    if (next !== active) {
      active = next;
      root.classList.toggle('phone-room-landscape', active);
      if (active) {
        probe = trackEmbeddedViewport();
        const footer = document.querySelector('.site-footnote');
        if (footer) {
          footerHome = document.createComment('phone room footer home');
          footer.before(footerHome);
        }
        for (const element of Array.from(column.children)) {
          if (element.matches('.board-wrapper, .site-footnote, #roomGamesNavigation')) continue;
          const home = document.createComment('phone room control home');
          element.before(home);
          homes.set(element, home);
          rail.appendChild(element);
        }
        column.appendChild(rail);
      } else {
        observer?.disconnect();
        probe?.remove();
        intersection = null;
        for (const [element, home] of homes) { home.replaceWith(element); }
        homes.clear();
        if (footerHome) {
          const footer = document.querySelector('.site-footnote');
          if (footer?.parentElement === column.parentElement) footerHome.replaceWith(footer);
          else footerHome.remove();
          footerHome = null;
        }
        // The navigation is owned and restored by room-games-layout.
        if (rail.contains(document.getElementById('roomGamesNavigation')))
          column.appendChild(document.getElementById('roomGamesNavigation'));
        rail.remove();
      }
    }
    if (active) {
      for (const [name, value] of Object.entries(viewport())) {
        const property = '--phone-view-' + name;
        const pixels = value + 'px';
        if (root.style.getPropertyValue(property) !== pixels) root.style.setProperty(property, pixels);
      }
    }
    return active;
  }
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (update()) window.dispatchEvent(new Event('hammerschach:phone-viewport'));
    });
  }
  new MutationObserver(schedule).observe(root, {attributes:true, attributeFilter:['class']});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('orientationchange', schedule, {passive:true});
  window.visualViewport?.addEventListener('resize', schedule, {passive:true});
  window.visualViewport?.addEventListener('scroll', schedule, {passive:true});
  host?.addEventListener('resize', schedule, {passive:true});
  host?.addEventListener('scroll', schedule, {passive:true});
  host?.visualViewport?.addEventListener('resize', schedule, {passive:true});
  host?.visualViewport?.addEventListener('scroll', schedule, {passive:true});
  touch.addEventListener('change', schedule);
  return {update, rail, viewport, get active() { return active; }};
})();
