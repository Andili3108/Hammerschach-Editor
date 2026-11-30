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
  const touch = matchMedia('(any-pointer: coarse)');
  const landscape = matchMedia('(orientation: landscape)');
  const iPhone = /iPhone|iPod/i.test(navigator.userAgent) || /^(iPhone|iPod)$/.test(navigator.platform);
  const iPad = !iPhone && (/iPad/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const embedded = window.parent !== window;
  let host = null;
  if (embedded) {
    const parentOrigin = location.ancestorOrigins?.[0] ||
      (document.referrer && new URL(document.referrer).origin);
    if (parentOrigin === location.origin) {
      try { if (window.frameElement) host = window.parent; } catch (_) { }
    }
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
      const shortSide = Math.min(screen.width, screen.height);
      // WebKit can report desktop screen dimensions inside an iframe.
      const available = intersection?.height || (shortSide <= 500 ? shortSide : 440);
      const height = Math.min(innerHeight, available, shortSide <= 500 ? shortSide : Infinity);
      return {width: innerWidth, height,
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

  function viewportIsLandscape(view, shortSide) {
    // The visible viewport can shrink around the keyboard while the device is
    // upright. In that case the layout remains roughly one short side wide.
    if (view.innerWidth <= view.innerHeight) return false;
    return Math.abs(view.orientation) === 90 || view.innerWidth > shortSide;
  }

  let probe;
  function update() {
    const shortSide = Math.min(screen.width, screen.height);
    // An iPhone can expose MacIntel as its platform. Its explicit phone
    // identity takes precedence over the desktop-mode iPad heuristic.
    const phone = iPhone || (!iPad && touch.matches && shortSide <= 500);
    const hostLandscape = embedded && !host
      ? (shortSide <= 500 ? innerWidth > shortSide : Math.abs(window.orientation) === 90)
      : viewportIsLandscape(host || window, shortSide);
    const next = phone && hostLandscape &&
      !!onlineRoomId && !onlineRoomCancelled &&
      !root.matches('.local-game-open,.member-lobby-view,.visitor-start-view,.embedded-area-active');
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
  window.addEventListener('orientationchange', () => {
    schedule();
    // Some WebKit versions update their layout after the rotation event.
    setTimeout(schedule, 250);
    setTimeout(schedule, 500);
  }, {passive:true});
  window.addEventListener('pageshow', schedule, {passive:true});
  window.visualViewport?.addEventListener('resize', schedule, {passive:true});
  window.visualViewport?.addEventListener('scroll', schedule, {passive:true});
  host?.addEventListener('resize', schedule, {passive:true});
  host?.addEventListener('scroll', schedule, {passive:true});
  host?.visualViewport?.addEventListener('resize', schedule, {passive:true});
  host?.visualViewport?.addEventListener('scroll', schedule, {passive:true});
  for (const query of [touch, landscape]) {
    if (query.addEventListener) query.addEventListener('change', schedule);
    else query.addListener(schedule);
  }
  return {update, rail, viewport, get active() { return active; }};
})();
