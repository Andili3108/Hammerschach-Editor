'use strict';
(() => {
  const dialog = document.getElementById('ratingRanks');
  const status = document.getElementById('rankStatus');
  const table = dialog.querySelector('table');
  const body = table.tBodies[0];
  const storageKey = 'hammerschach.rankings.selection';
  let variant = 'classic', speed = 'daily', generation = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && ['classic','freestyle'].includes(saved.variant)) variant = saved.variant;
    if (saved && ['daily','standard','rapid','blitz'].includes(saved.speed)) speed = saved.speed;
  } catch (_) {}

  async function render() {
    const request = ++generation;
    if (variant === 'freestyle' && ['rapid','blitz'].includes(speed)) speed = 'daily';
    try { localStorage.setItem(storageKey, JSON.stringify({variant,speed})); } catch (_) {}
    for (const button of dialog.querySelectorAll('[data-variant], [data-speed]')) {
      const mode = button.dataset.speed;
      button.disabled = !!mode && variant === 'freestyle' && ['rapid','blitz'].includes(mode);
      if (mode) button.textContent = mode[0].toUpperCase() + mode.slice(1) + (button.disabled ? ' · bald' : '');
      button.setAttribute('aria-pressed', String(mode ? mode === speed : button.dataset.variant === variant));
    }
    document.getElementById('rankStandardHint').hidden = speed !== 'standard';
    table.hidden = true;
    body.replaceChildren();
    status.textContent = 'Rangliste wird geladen …';
    const type = clientRatingKey(variant, speed);
    try {
      const {rows} = await authApi('/api/rating-rankings?type=' + type);
      if (request !== generation || !dialog.open) return;
      for (const entry of rows) {
        const row = body.insertRow();
        row.classList.toggle('podium', entry.rank <= 3);
        row.insertCell().textContent = entry.rank;
        const name = row.insertCell();
        if (entry.id && onlineAuthUser && onlineAuthToken) {
          const own = entry.id === onlineAuthUser.id;
          row.classList.toggle('own', own);
          const link = document.createElement('button');
          link.className = 'rank-name';
          link.textContent = entry.username + (own ? ' (du)' : '');
          link.onclick = () => { dialog.close(); openMemberProfile(entry); };
          name.append(link);
        } else name.textContent = entry.username;
        row.insertCell().textContent = entry.rating;
        row.insertCell().textContent = entry.games;
      }
      status.textContent = rows.length ? '' : 'Noch niemand hat fünf gewertete Partien in dieser Kategorie.';
      table.hidden = !rows.length;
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
