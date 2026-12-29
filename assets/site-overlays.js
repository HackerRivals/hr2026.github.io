import { boardLogoUrl, escapeHtml, imageBadge, installCards, prize, standingsCard } from './card-frame.js?v=standings-1';

(() => {
  const formDialog = document.getElementById('form-modal');
  function tallyForm(url) {
    return /^(www\.)?tally\.so$/.test(url.hostname) && url.pathname.match(/^\/(?:r|embed)\/([A-Za-z0-9]+)\/?$/);
  }
  function updateLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.href, location.href);
      if (tallyForm(url)) {
        link.removeAttribute('target');
        link.setAttribute('aria-haspopup', 'dialog');
      } else if (/^https?:$/.test(url.protocol) && url.origin !== location.origin) {
        link.target = '_blank';
        link.relList.add('noopener', 'noreferrer');
      }
    });
  }
  updateLinks();
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    const match = tallyForm(url);
    if (!match) return;
    event.preventDefault();
    const title = link.textContent.trim().replace(/[→↗]/g, '').trim() || 'HackerRivals form';
    document.getElementById('form-title').textContent = title;
    const frame = document.getElementById('tally-frame');
    frame.title = title + ' form';
    const embed = new URL(url);
    embed.pathname = '/embed/' + match[1];
    embed.searchParams.set('alignLeft', '1');
    embed.searchParams.set('hideTitle', '1');
    frame.src = embed.href;
    formDialog.showModal();
  });
  document.getElementById('form-reload').addEventListener('click', () => {
    const frame = document.getElementById('tally-frame');
    frame.src = frame.src;
  });
  formDialog.addEventListener('close', () => document.getElementById('tally-frame').src = 'about:blank');

  const assets = 'assets/images/';
  const pageSize = 10;
  installCards(assets);

  function row({team, index, app}) {
    const logo = imageBadge(team.name, 'team-logo', boardLogoUrl(team.logoUrl, app));
    const members = team.members.map((member, i) =>
      `<button type="button" aria-haspopup="dialog" data-action="board-member" data-value="${index}:${i}">${escapeHtml(member)}</button>`);
    return `<tr>
      <td class="rank">${team.position}</td>
      <td><button class="team-cell" type="button" aria-haspopup="dialog" data-action="board-team" data-value="${index}">
        ${logo}<strong>${escapeHtml(team.name)}</strong></button></td>
      <td class="members">${members.join(' · ')}</td>
      <td class="points">${team.points.toLocaleString()}</td>
      <td class="cash">${prize(team.cash)}</td>
    </tr>`;
  }

  function renderLeaderboard(teams, app) {
    const home = document.getElementById('leaderboard-rows');
    const complete = document.getElementById('complete-leaderboard-rows');
    const profile = document.getElementById('standings-profile');
    const content = document.getElementById('standings-card');
    const teamLink = profile.querySelector('[data-action="board-team"]');
    const ordered = [...teams].sort((a,b) => a.position - b.position)
      .map((team, index) => ({team, index, app}));
    let selection = 0;

    async function openProfile(event) {
      const button = event.target.closest('[data-action="board-team"], [data-action="board-member"]');
      if (!button) return;
      const [index, member] = button.dataset.value.split(':').map(Number);
      const {team} = ordered[index];
      const current = ++selection;
      teamLink.hidden = member === undefined;
      teamLink.dataset.value = index;
      profile.setAttribute('aria-label', member === undefined ? 'Team profile' : 'Player profile');
      if (!profile.open) profile.showModal();
      profile.querySelector('.modal-close').focus({preventScroll:true});
      const fallback = () => standingsCard(team, member, index, {assets, app});
      if (!team.memberKeys) {
        content.innerHTML = fallback();
        return;
      }
      content.innerHTML = '<p role="status">Loading profile…</p>';
      try {
        const {publicBoardCard} = await import('./cards.js?v=standings-1');
        const html = await publicBoardCard(team, member, index, {assets, app});
        if (current === selection && profile.open) content.innerHTML = html;
      } catch {
        if (current === selection && profile.open) content.innerHTML = fallback();
      }
    }
    for (const target of [home, complete, profile]) target.addEventListener('click', openProfile);
    profile.addEventListener('close', () => {
      if (!profile.open) content.replaceChildren();
    });
    document.addEventListener('error', event => {
      if (event.target.matches?.('.team-logo img')) event.target.remove();
    }, true);

    home.innerHTML = ordered.length ? ordered.slice(0,5).map(row).join('') : '<tr><td colspan="5">No teams yet.</td></tr>';
    // The page only needs five teams. Avoid requesting more logos for a closed dialog.
    function setupFullBoard() {
      renderPages(complete, ordered, 'team', row, ({team}, matches) => matches(team.name) || team.members.some(matches));
    }
    if (complete.closest('dialog').open) setupFullBoard();
    else document.getElementById('complete-leaderboard-link').addEventListener('click', setupFullBoard, { once: true });
  }

  function renderSpectators(spectators) {
    const rows = document.getElementById('spectator-leaderboard-rows');
    const spectatorRow = person => {
      const balance = person.balance ?? person.virtualReturn;
      const {online, gatherings, arena} = person.winsByFormat;
      return `<tr>
        <td class="rank">${person.position}</td>
        <td class="spectator-name">${escapeHtml(person.name)}</td>
        <td class="spectator-points">${person.winPoints.toLocaleString('en-CA')}<span> ${person.winPoints === 1 ? 'point' : 'points'}</span></td>
        <td class="spectator-wins">${person.wins}<span> ${person.wins === 1 ? 'win' : 'wins'}</span><small>Online ${online} · AGI ${gatherings} · Arena ${arena}</small></td>
        <td class="spectator-events">${person.events}<span> ${person.events === 1 ? 'event' : 'events'}</span></td>
        <td class="spectator-return"><img class="rivalcoin" src="assets/images/rivalcoin.webp" width="22" height="22" alt="">${balance.toLocaleString('en-CA')}<span> ${balance === 1 ? 'RivalCoin' : 'RivalCoins'}</span></td>
      </tr>`;
    };
    renderPages(rows, spectators, 'spectator', spectatorRow, (person, matches) => matches(person.name));
  }

  function renderPages(rows, entries, type, renderRow, matchRow) {
    const search = document.getElementById(type + '-search');
    const previous = document.getElementById(type + 's-previous');
    const next = document.getElementById(type + 's-next');
    const status = document.getElementById(type + 's-page-status');
    let page = 0;
    function update() {
      const query = search.value.trim().toLocaleLowerCase();
      const matches = value => value.toLocaleLowerCase().includes(query);
      const filtered = query ? entries.filter(entry => matchRow(entry, matches)) : entries;
      const count = filtered.length;
      const pages = Math.ceil(count / pageSize);
      const start = page * pageSize;
      const empty = query ? (type === 'team' ? 'No matching teams or members.' : 'No matching spectators.') : `No ${type}s yet.`;
      rows.innerHTML = count ? filtered.slice(start, start + pageSize).map(renderRow).join('')
        : `<tr><td colspan="${rows.closest('table').tHead.rows[0].cells.length}" class="empty-state">${empty}</td></tr>`;
      rows.closest('.table-wrap').scrollTop = 0;
      const range = count > 1 ? `${start+1}–${Math.min(start + pageSize, count)} of ${count} ${type}s` : count === 1 ? '1 ' + type : '0 ' + type + 's';
      status.textContent = pages > 1 ? `${range} · Page ${page+1} of ${pages}` : range;
      previous.hidden = next.hidden = pages <= 1;
      previous.disabled = page === 0;
      next.disabled = page >= pages - 1;
    }
    search.disabled = false;
    search.addEventListener('input', () => { page = 0; update(); });
    previous.addEventListener('click', () => { page--; update(); });
    next.addEventListener('click', () => { page++; update(); });
    update();
  }

  window.HackerRivalsUI = { updateLinks, renderLeaderboard, renderSpectators };
})();
