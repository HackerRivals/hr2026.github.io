import { cardStack, technologyLogo } from './stack.js';
import { cardFrame, cardFront, imageBadge, escapeHtml as esc, prize, standingsCard } from './card-frame.js';
export { standingsCard, installCards } from './card-frame.js';
import { avatarSource } from './anime-avatar.js';

const icons = {
  trophy: '<path fill="currentColor" d="M6 3h12v5q0 7-6 8-6-1-6-8Z"/><path d="M6 5H2q0 6 6 7m10-7h4q0 6-6 7m-4 4v4m-4 1h8"/>',
  github: '<circle fill="currentColor" stroke="none" cx="12" cy="12" r="11.6"/><path fill="#041018" stroke="none" d="M9 24v-3q-3 1-4-1.5l-2-2q1-.6 2.7 1.1 1 1.3 3.3.6 0-1 .8-1.7-6-.8-5.4-6.3Q4.5 10 6 8q-.6-1.5.1-3.4 2.1.2 3.9 1.5A12 12 0 0 1 14 6q2-1.2 4-1.4.7 1.9 0 3.4 2 2.4 1.5 5-.4 3.7-5.3 4.5.8.8.8 2.5v4Z"/>',
  linkedin: '<rect width="24" height="24" fill="#087eca" stroke="none" rx="3"/><path stroke-width="3.5" d="M6 11v8m6 0v-8m0 4q0-5 4-5 3 0 3 4v5"/><circle fill="white" stroke="none" cx="6" cy="6" r="2"/>'
};
const icon = type => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[type]}</svg>`;
const media = (url, app) => /^\/media\/[a-f0-9-]{1,64}\.(?:jpg|png|webp)$/.test(url) ? app + url :
  !app && /^blob:/.test(url) ? url : '';
const isTeamLogo = url => /^https:\/\/hackerrivals\.com\/content\/team-logos\/[a-z0-9_-]+\.png$/i.test(url);

function picture(url, name, cls, avatar, app) {
  const source = avatar ? avatarSource(avatar, cls === 'rc-portrait') :
    cls === 'rc-emblem' && isTeamLogo(url) ? url : media(url, app);
  return imageBadge(name, cls, source);
}

function front(data, team, name, alias, {assets = '/', app = ''}) {
  const { history = [], photoUrl, logoUrl, skylineUrl, specialty, teamName, city, country } = data;
  const location = [city, country].filter(Boolean).join(', ');
  const backdrop = /^vancouver$/i.test(city?.trim()) && /^canada$/i.test(country?.trim()) ? 'vancouver.webp' : 'skyline.webp';
  const year = new Date(data.createdAt).getUTCFullYear();
  const detail = team ? [location, year && `Est. ${year}`].filter(Boolean).join('  |  ') :
    [specialty, teamName].filter(Boolean).join('  •  ');
  const events = data.competitions ?? data.events ?? history.length;
  const wins = data.wins ?? history.filter(r => r.position === 1).length;
  const stats = team ? [['Global', data.position ? '#' + data.position : '–'], ['Events', events], ['Wins', wins]] :
    [['Events', events], ['Wins', wins], ['Podiums', data.podiums ?? history.filter(r => r.position > 0 && r.position <= 3).length]];
  return cardFront({ name, alias, detail, stats, location: team ? '' : location,
    skyline: media(skylineUrl, app) || assets + backdrop, cutout: data.cutout || data.avatar,
    image: team ? picture(logoUrl, name, 'rc-emblem', null, app) : picture(photoUrl, name, 'rc-portrait', data.avatar, app) });
}

function ordinal(n) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th','st','nd','rd'][n % 10] || 'th';
  return n ? n + suffix : '–';
}

function results(history = []) {
  return `<div class="rc-results"><div class="rc-label">Recent results</div>
    ${history.length ? history.slice(0, 3).map(({ eventName, position }) =>
      `<div class="rc-result">${icon('trophy')}<span title="${esc(eventName)}">${esc(eventName)}</span><b>${esc(ordinal(position))}</b></div>`
    ).join('') : '<div class="rc-empty">No published results yet</div>'}
  </div>`;
}

function social(value, label, domain) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password ||
      !(url.hostname === domain || url.hostname.endsWith('.' + domain))) return '';
    return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${icon(label.toLowerCase())}${label}</a>`;
  } catch { return ''; }
}

function playerBack(person, alias) {
  const github = person.githubUsername || person.github;
  const githubUrl = /^[a-z0-9-]+$/i.test(github ?? '') ? 'https://github.com/' + github : github;
  const links = social(githubUrl, 'GitHub', 'github.com') + social(person.linkedinUrl || person.linkedin, 'LinkedIn', 'linkedin.com');
  const tools = cardStack(person.stack);
  const about = person.bio || person.specialty || (person.publicCard ? '' : 'No bio yet');
  return `${alias}<div class="rc-info">
    ${about ? `<div class="rc-label">About</div><div class="rc-about">${esc(about)}</div>` : ''}
    <div class="rc-label">Stack</div>
    <div class="rc-tools">${tools.map(tool => `<span title="${esc(tool)}">${technologyLogo(tool)}<span>${esc(tool)}</span></span>`).join('') || '<div class="rc-empty">No technologies listed</div>'}</div>
    </div>${person.publicCard && !person.history ? '' : results(person.history)}
    ${links ? `<div class="rc-links">${links}</div>` : ''}`;
}

function teamBack(team, {app = '', memberKeys, teamIndex}) {
  const members = team.members || [];
  return `<div class="rc-roster"><div class="rc-label">Roster</div>
    ${members.map(member => {
      const { id, name, photoUrl, specialty } = typeof member === 'string' ? { name: member } : member;
      const role = specialty || (member.captain || (id && id === team.captainId) ? 'Captain' : 'Player');
      const label = name || 'Rival';
      const entry = `${picture(photoUrl, label, 'rc-avatar', member.avatar, app)}<b title="${esc(label)}">${esc(label)}</b><span title="${esc(role)}">${esc(role)}</span>`;
      const index = memberKeys?.indexOf(member.key);
      if (index >= 0) return `<button class="rc-member" type="button" data-action="board-member" data-value="${esc(teamIndex)}:${index}">${entry}</button>`;
      return id ? `<button class="rc-member" type="button" data-action="platform-player" data-value="${esc(id)}">${entry}</button>`
        : `<div class="rc-member">${entry}</div>`;
    }).join('') || '<div class="rc-empty">No players listed</div>'}
    </div>${results(team.history)}
    <div class="rc-prize">Prize money <b>CAD ${esc(prize(team.cash))}</b></div>`;
}

export function playerName(person) {
  return (person.hideName ? person.alias : person.name) || 'Rival';
}

function card(data, team, options = {}) {
  const name = team ? data.name || 'New team' : playerName(data);
  const number = data.cardNumber ? String(data.cardNumber).padStart(4, '0') : '';
  const alias = !team && data.alias && data.alias !== name ? `<div class="rc-alias">@${esc(data.alias.replace(/^@/, ''))}</div>` : '';
  return cardFrame({ name, team, number, assets: options.assets, front: front(data, team, name, alias, options),
    back: team ? teamBack(data, options) : playerBack(data, alias) });
}

export const playerCard = person => card(person, false);
export const teamCard = team => card(team, true);

// Resolve the selected card on demand. Public requests never send a session
// or reuse a cached card after a player has changed their sharing settings.
export async function publicBoardCard(row, memberIndex, teamIndex, options = {}) {
  const key = row.memberKeys?.[memberIndex];
  const fallback = () => standingsCard(row, memberIndex, teamIndex, options);
  if (!row.id || !row.memberKeys || (memberIndex !== undefined && !key)) return fallback();
  const query = new URLSearchParams({team: row.id});
  if (key) query.set('player', key);
  try {
    const response = await fetch((options.app || '') + '/api/public/leaderboards?' + query, {
      cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return fallback();
    const {profile, team} = await response.json();
    if (key && profile) return card({...profile, publicCard:true}, false, options);
    if (!key && team) return card(team, true, {...options, memberKeys:row.memberKeys, teamIndex});
  } catch {
    // The published standings remain usable if a profile cannot be loaded.
  }
  return fallback();
}
