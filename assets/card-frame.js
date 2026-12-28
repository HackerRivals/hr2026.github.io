// Shared with the homepage. This module only needs the published standings.
export function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}
const esc = escapeHtml;
export const prize = value => '$' + Number(value ?? 0).toLocaleString('en-CA', { minimumFractionDigits: Number(value) % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join('').toUpperCase();
}

export function imageBadge(name, cls, source) {
  return `<span class="${cls}" aria-hidden="true"><span>${esc(initials(name))}</span>${source
    ? `<img src="${esc(source)}" referrerpolicy="no-referrer" alt="">` : ''}</span>`;
}

export function nameplate(name) {
  const size = name.length > 23 ? 'rc-long' : name.length > 15 ? 'rc-medium' : name.length > 11 ? 'rc-short' : '';
  return `<div class="rc-name ${size}" title="${esc(name)}">${esc(name)}</div>`;
}

export function cardFront({ name, image, skyline, cutout, alias = '', detail, location, stats }) {
  return `<div class="rc-hero${cutout ? ' rc-cutout' : ''}">
    <img class="rc-sky" src="${esc(skyline)}" alt="">
    ${image}
    <div class="rc-details">${nameplate(name)}${alias}
      ${detail ? `<div class="rc-caption">${esc(detail)}</div>` : ''}
      ${location ? `<div class="rc-caption">${esc(location)}</div>` : ''}
    </div>
  </div>
  <div class="rc-stats">${stats.map(([label, value]) => {
    const size = String(value).length;
    return `<div><b${size > 7 ? ' class="rc-small-stat"' : size > 4 ? ' class="rc-medium-stat"' : ''}>${esc(value)}</b>${esc(label)}</div>`;
  }).join('')}</div>`;
}

export function cardFrame({ name, team, number, front, back, assets = '/' }) {
  const type = team ? 'Team' : 'Player';
  const header = `<div class="rc-head"><img src="${esc(assets)}hackerrivals-logo.png" alt="Hacker Rivals">
    <span>${type}${number ? ' / ' + esc(number) : ''}</span></div>`;
  function flip(reverse) {
    return `<button type="button" class="rival-flip" aria-label="Show profile ${reverse ? 'front' : 'details'}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3v6h-6M3 21v-6h6M4 9a8.5 8.5 0 0 1 14-3l3 3M3 15l3 3a8.5 8.5 0 0 0 14-3"/></svg>
      ${type} profile</button>`;
  }
  return `<article class="rival-card ${team ? 'rc-team' : 'rc-player'}" aria-label="${esc(name)} · ${type} profile">
    <div class="rival-card-front">${header}${front}${flip(false)}</div>
    <div class="rival-card-back" inert>${header}${nameplate(name)}${back}${flip(true)}</div>
  </article>`;
}

export function boardLogoUrl(url, app = '') {
  if (/^\/media\/[a-f0-9-]+\.(?:jpg|png|webp)$/.test(url)) return app + url;
  return /^https:\/\/hackerrivals\.com\/content\/team-logos\/[a-z0-9_-]+\.png$/i.test(url) ? url : '';
}

// Historical players have no account. Label team totals as such on their cards.
export function standingsCard(row, memberIndex, teamIndex, { assets = '/', app = '' } = {}) {
  const members = (row.members ?? []).map(member => typeof member === 'string' ? member : member.name);
  const team = memberIndex === undefined;
  const name = team ? row.name : members[memberIndex];
  const image = team ? imageBadge(name, 'rc-emblem', boardLogoUrl(row.logoUrl, app)) : imageBadge(name, 'rc-portrait');
  const front = cardFront({ name, image, skyline: assets + 'skyline.webp', detail: team ? '' : row.name,
    stats: [[team ? 'Global' : 'Team rank', '#' + row.position], [team ? 'Points' : 'Team pts', row.points.toLocaleString('en-CA')], ['Players', members.length]] });
  const roster = members.map((member, index) => {
    const entry = `${imageBadge(member, 'rc-avatar')}<b title="${esc(member)}">${esc(member)}</b>`;
    if (index === memberIndex) return `<div class="rc-member" aria-current="true">${entry}</div>`;
    return `<button class="rc-member" type="button" data-action="board-member" data-value="${esc(teamIndex)}:${index}">${entry}<span>Profile →</span></button>`;
  }).join('');
  const back = `${team ? '' : `<div class="rc-caption">${esc(row.name)}</div>`}
    <div class="rc-roster"><div class="rc-label">Team roster</div>${roster}</div>
    <div class="rc-prize">Team points <b>${esc(row.points.toLocaleString('en-CA'))}</b></div>
    <div class="rc-prize">Team prize <b>CAD ${esc(prize(row.cash))}</b></div>`;
  return cardFrame({ name, team, front, back, assets });
}

function onFlip(event) {
  const card = event.target.closest('.rival-card');
  if (!card || event.target.closest('a, button:not(.rival-flip), .rc-about, .rc-tools') ||
      (!event.target.closest('.rival-flip') && window.getSelection()?.toString())) return;
  const reverse = card.classList.toggle('is-flipped');
  const front = card.querySelector('.rival-card-front');
  const back = card.querySelector('.rival-card-back');
  front.inert = reverse;
  back.inert = !reverse;
  (reverse ? back : front).querySelector('.rival-flip').focus({ preventScroll: true });
}

export function installCards(assets = '/') {
  document.addEventListener('click', onFlip);
  document.addEventListener('error', event => {
    const img = event.target;
    if (img.matches?.('.rival-card img.rc-sky') && img.getAttribute('src') !== assets + 'skyline.webp') {
      img.src = assets + 'skyline.webp';
    } else if (img.matches?.('.rival-card img')) {
      img.remove();
    }
  }, true);
}
