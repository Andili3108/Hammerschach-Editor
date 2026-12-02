'use strict';
(() => {
  const dialog = document.getElementById('ratingRanks');
  const status = document.getElementById('rankStatus');
  const list = document.getElementById('rankCards');
  let observer;
  function element(tag, className, text){
    const node = document.createElement(tag);
    node.className = className;
    if(text !== undefined) node.textContent = text;
    return node;
  }
  function playerCard(entry){
    const card = element('li', 'member-result-card rank-card');
    const member = entry.id && onlineAuthUser && onlineAuthToken;
    const own = member && entry.id === onlineAuthUser.id;
    card.classList.toggle('podium', entry.rank <= 3);
    card.classList.toggle('own', !!own);
    const rank = element('span', 'rank-position', '#' + entry.rank);
    const details = element('div', 'rank-person');
    const name = element(member ? 'button' : 'strong', 'rank-name', entry.username + (own ? ' (du)' : ''));
    if(member){
      name.type = 'button';
      name.onclick = () => { dialog.close(); openMemberProfile(entry); };
      const avatar = createMemberAvatarElement({...entry, hasAvatar:false}, 'profile-avatar-small');
      if(entry.hasAvatar){
        avatar.rankPlayer = entry;
        observer.observe(avatar);
      }
      card.append(rank, avatar);
    } else card.append(rank);
    details.append(name, element('div','member-result-meta',entry.games + ' gewertete Partien'));
    const score = element('div','rank-score');
    score.append(element('strong','',entry.rating), element('small','','Rating'));
    card.append(details, score);
    return card;
  }
  dialog.addEventListener('close', () => { observer?.disconnect(); generation++; });
  const storageKey = 'hammerschach.rankings.selection';
  let variant = 'classic', speed = 'daily', generation = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && ['classic','freestyle'].includes(saved.variant)) variant = saved.variant;
    if (saved && ['daily','standard','rapid','blitz'].includes(saved.speed)) speed = saved.speed;
  } catch (_) {}

  async function render() {
    const request = ++generation;
    try { localStorage.setItem(storageKey, JSON.stringify({variant,speed})); } catch (_) {}
    for (const button of dialog.querySelectorAll('[data-variant], [data-speed]')) {
      const mode = button.dataset.speed;
      button.setAttribute('aria-pressed', String(mode ? mode === speed : button.dataset.variant === variant));
    }
    document.getElementById('rankStandardHint').hidden = speed !== 'standard';
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      for(const item of entries){
        if(!item.isIntersecting) continue;
        applyAvatarToElement(item.target, item.target.rankPlayer);
        observer.unobserve(item.target);
      }
    }, {root:list, rootMargin:'120px'});
    list.replaceChildren();
    list.scrollTop = 0;
    status.textContent = 'Rangliste wird geladen …';
    const type = clientRatingKey(variant, speed);
    try {
      const {rows} = await authApi('/api/rating-rankings?type=' + type);
      if (request !== generation || !dialog.open) return;
      const cards = document.createDocumentFragment();
      for(const entry of rows) cards.append(playerCard(entry));
      list.append(cards);
      status.textContent = rows.length ? '' : 'Noch niemand hat hier fünf gewertete Partien erreicht.';
    } catch (_) {
      if (request === generation) status.textContent = 'Die Rangliste konnte nicht geladen werden. Bitte erneut öffnen.';
    }
  }
  dialog.addEventListener('click', event => {
    const {variant:nextVariant,speed:nextSpeed} = event.target.dataset;
    if (!nextVariant && !nextSpeed) return;
    if (nextVariant) variant = nextVariant;
    if (nextSpeed) speed = nextSpeed;
    render();
  });
  for (const id of ['memberRankBtn','visitorRankBtn']) {
    document.getElementById(id).addEventListener('click', () => { dialog.showModal(); render(); });
  }
})();
