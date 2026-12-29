(() => {
  const CONFIG_FILE = 'site-config.txt';
  const app = 'https://app.hackerrivals.com';
  const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

  function parseConfig(text) {
    const data = {
      settings: {},
      links: {},
      cities: [],
      faq: [],
      rules: [],
      conduct: [],
      sponsors: []
    };

    let section = null;
    let current = null;

    text.split(/\r?\n/).forEach(raw => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;

      const sectionMatch = line.match(/^\[([^\]]+)\]$/);
      if (sectionMatch) {
        const label = sectionMatch[1].trim();
        const type = label.split(/\s+/)[0].toLowerCase();
        section = type;
        current = null;

        if (['city', 'faq', 'rule', 'conduct', 'sponsor'].includes(type)) {
          current = {};
          if (type === 'city') data.cities.push(current);
          if (type === 'faq') data.faq.push(current);
          if (type === 'rule') data.rules.push(current);
          if (type === 'conduct') data.conduct.push(current);
          if (type === 'sponsor') data.sponsors.push(current);
        }
        return;
      }

      const separator = line.indexOf('=');
      if (separator === -1 || !section) return;
      const key = line.slice(0, separator).trim();
      const value = line.slice(separator + 1).trim();

      if (section === 'settings') data.settings[key] = value;
      else if (section === 'links') data.links[key] = value;
      else if (current) current[key] = value;
    });

    data.cities = data.cities.filter(city => (city.city || '').trim());

    data.faq = data.faq
      .filter(item => (item.question || '').trim())
      .map(item => ({ q: item.question || '', a: item.answer || '', anchor: /^[a-z0-9-]+$/.test(item.anchor || '') ? item.anchor : '', category: ['General', 'Arena', 'Online', 'Gatherings'].includes(item.category) ? item.category : 'General' }));

    data.rules = data.rules
      .filter(item => (item.title || '').trim())
      .map(item => [item.title || '', item.text || '']);

    data.conduct = data.conduct
      .filter(item => (item.title || '').trim())
      .map(item => [item.title || '', item.text || '']);

    data.sponsors = data.sponsors
      .filter(item => (item.name || '').trim() && (item.image || '').trim())
      .map(item => ({
        name: item.name,
        image: item.image,
        url: item.url || '',
        theme: (item.theme || 'dark').toLowerCase() === 'light' ? 'light' : 'dark'
      }));

    return data;
  }

  function versioned(path, version) {
    if (!path) return path;
    const joiner = path.includes('?') ? '&' : '?';
    return `${path}${joiner}v=${encodeURIComponent(version || '1')}`;
  }

  async function loadData() {
    const response = await fetch(`${CONFIG_FILE}?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Unable to load ${CONFIG_FILE}`);
    return parseConfig(await response.text());
  }

  function setupNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.main-nav');
    toggle?.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    }));
  }

  function setupModals() {
    const terms = document.getElementById('rivalcoin-terms');
    function showLinkedTerms() {
      if (location.hash === '#rivalcoin-terms') terms.showModal();
      else if (terms.open) terms.close();
    }
    window.addEventListener('hashchange', showLinkedTerms);
    document.addEventListener('click', event => {
      if (!event.target.closest('a[href="#rivalcoin-terms"]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      terms.showModal();
    });
    terms.addEventListener('close', () => {
      if (location.hash === '#rivalcoin-terms') history.replaceState(null, '', location.pathname + location.search);
    });
    showLinkedTerms();
    document.querySelectorAll('[data-modal]').forEach(btn => {
      btn.addEventListener('click', () => document.getElementById(btn.dataset.modal)?.showModal());
    });
    document.querySelectorAll('.modal').forEach(modal => {
      modal.querySelector('.modal-close')?.addEventListener('click', () => modal.close());
      modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    });
  }

  function setLink(el, url) {
    if (!el) return;
    if (url) {
      el.href = url;
      el.classList.remove('disabled-link');
      el.removeAttribute('aria-disabled');
      return;
    }
    el.href = '#';
    el.classList.add('disabled-link');
    el.setAttribute('aria-disabled', 'true');
    el.addEventListener('click', e => e.preventDefault());
  }

  function publicEvent(row) {
    if (!row || typeof row.id !== 'string' || !uuid.test(row.id) || typeof row.startAt !== 'string') return;
    const start = Date.parse(row.startAt);
    if (!Number.isFinite(start) || !['gatherings', 'online', 'arena'].includes(row.format)) return;
    const gathering = row.format === 'gatherings';
    const underground = gathering && row.kind === 'underground';
    const label = gathering ? (underground ? 'Underground' : 'Gathering AGI') : row.format === 'arena' ? 'Arena' : 'Online';
    const place = [row.location, gathering ? null : row.region, row.country]
      .filter(value => typeof value === 'string' && value.trim()).join(', ');
    // Only accept media paths owned by the app. Never render an RSVP URL or venue from the feed.
    const picture = typeof row.imageUrl === 'string' && row.imageUrl.match(/^\/media\/([^/]+)\.(?:webp|jpg|png)$/);
    return {
      id: row.id, start, label, place, underground,
      name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : label,
      timeZone: typeof row.timeZone === 'string' && row.timeZone ? row.timeZone : 'UTC',
      image: picture && uuid.test(picture[1]) ? app + row.imageUrl : '',
      href: app + (gathering ? '/#gathering/' + row.id : '/#events')
    };
  }

  function eventCard(event) {
    const card = document.getElementById('upcoming-event').content.firstElementChild.cloneNode(true);
    const image = card.querySelector('img');
    const fallback = 'assets/images/hero-stage-live.webp';
    if (event.image) image.addEventListener('error', () => { image.src = fallback; }, { once: true });
    image.src = event.image || fallback;
    card.querySelector('.event-format').textContent = event.label;
    const name = card.querySelector('h3');
    name.textContent = event.name;
    name.title = event.name;
    const place = card.querySelector('p');
    place.textContent = event.place;
    place.title = event.place;
    place.hidden = !event.place;
    const date = card.querySelector('time');
    const start = new Date(event.start);
    date.dateTime = start.toISOString();
    const options = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' };
    try {
      date.textContent = start.toLocaleString('en-US', { ...options, timeZone: event.timeZone });
    } catch {
      date.textContent = start.toLocaleString('en-US', { ...options, timeZone: 'UTC' });
    }
    const link = card.querySelector('a');
    const action = event.underground ? 'Celebrate' : 'Compete';
    link.classList.add(action.toLowerCase());
    link.textContent = action + ' →';
    link.href = event.href;
    link.setAttribute('aria-label', action + ' at ' + event.name + (event.place ? ', ' + event.place : ''));
    card.classList.toggle('underground', event.underground);
    const timer = card.querySelector('[role=timer]');
    const digits = timer.querySelectorAll('b');
    function tick(now) {
      const left = Math.max(0, Math.ceil((event.start - now) / 1000));
      const values = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
      digits.forEach((digit, i) => {
        const text = String(values[i]).padStart(2, '0');
        if (digit.textContent !== text) digit.textContent = text;
      });
      timer.setAttribute('aria-label', event.name + ' starts in ' +
        values.map((value, i) => value + ' ' + ['day', 'hour', 'minute', 'second'][i] + (value === 1 ? '' : 's')).join(', '));
    }
    return { card, tick };
  }

  function showUpcomingEvents(grid) {
    const defaults = [...grid.querySelectorAll('.city-card:not(.other-city)')].slice(0, 6);
    const host = grid.querySelector('.other-city');
    let events = [], cards = [], signature = '[]', fetching = false;

    function update(now) {
      events = events.filter(event => event.start > now);
      const upcoming = events.slice(0, 6);
      const key = JSON.stringify(upcoming);
      if (key !== signature) {
        signature = key;
        cards = upcoming.map(eventCard);
        grid.replaceChildren(...cards.map(item => item.card), ...defaults.slice(cards.length), host);
      }
      cards.forEach(item => item.tick(now));
    }

    async function refresh() {
      if (fetching || document.hidden) return;
      fetching = true;
      try {
        const response = await fetch(app + '/api/public/events', {
          credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error('Events unavailable');
        const data = await response.json();
        events = data.events.map(publicEvent).filter(Boolean)
          .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
      } catch {
        events = [];
      } finally {
        fetching = false;
        update(Date.now());
      }
    }

    void refresh();
    setInterval(refresh, 60_000);
    setInterval(() => {
      if (!events.length || document.hidden) return;
      const now = Date.now();
      if (events[0].start <= now) update(now);
      else cards.forEach(item => item.tick(now));
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        update(Date.now());
        void refresh();
      }
    });
  }

  function render(data) {
    const assetVersion = data.settings.asset_version || '1';

    document.querySelectorAll('[data-link]').forEach(el => {
      const key = el.dataset.link;
      setLink(el, data.links[key]);
    });





    const note = document.getElementById('leaderboard-note');
    if (note) note.textContent = data.settings.leaderboard_note || '';

    const statusLabel = { compete: 'Compete', host: 'Host', celebrate: 'Celebrate' };
    const cityGrid = document.getElementById('city-grid');
    const cityCards = data.cities.slice(0, 6).map(city => {
      const status = ['compete', 'host', 'celebrate'].includes((city.status || '').toLowerCase()) ? city.status.toLowerCase() : 'host';
      const cityUrl = status === 'host' ? city.url || data.links.host || '' : data.links.compete;
      const linkClass = cityUrl ? '' : ' disabled-link';
      return `
        <article class="city-card">
          <img src="${versioned(city.image, assetVersion)}" alt="${city.city} skyline">
          <div class="city-overlay"></div>
          <div class="city-info"><h3>${city.city}</h3><p>${city.country}</p><a class="city-action ${status}${linkClass}" href="${cityUrl || '#'}" ${cityUrl ? '' : 'aria-disabled="true"'}>${statusLabel[status]} →</a></div>
        </article>`;
    }).join('');
    const hostUrl = data.links.host || '';
    cityGrid.innerHTML = cityCards + `
      <article class="city-card other-city">
        <div class="globe">◎</div><h3>Your city next?</h3><p>Bring HackerRivals to another city.</p><a class="city-action host${hostUrl ? '' : ' disabled-link'}" href="${hostUrl || '#'}" ${hostUrl ? '' : 'aria-disabled="true"'}>Host →</a>
      </article>`;
    cityGrid.querySelectorAll('.disabled-link').forEach(el => el.addEventListener('click', e => e.preventDefault()));
    showUpcomingEvents(cityGrid);

    const sponsorRow = document.getElementById('sponsor-row');
    if (sponsorRow) {
      sponsorRow.innerHTML = data.sponsors.length
        ? data.sponsors.map(sponsor => `<a class="sponsor logo-${sponsor.theme}" href="${sponsor.url || '#'}" aria-label="Visit ${sponsor.name}"><img src="${versioned(sponsor.image, assetVersion)}" alt="${sponsor.name}"></a>`).join('')
        : '<p class="empty-state">Add SPONSOR sections to site-config.txt to show past sponsors.</p>';
    }

    const faqList = document.getElementById('faq-list');
    const faqTopics = ['General', 'Arena', 'Online', 'Gatherings'];
    const faqGroups = faqTopics.map(category => ({
      category,
      items: data.faq.filter(item => item.category === category)
    })).filter(group => group.items.length);
    faqList.innerHTML = faqGroups.length
      ? faqGroups.map(({ category, items }) => `
        <section class="faq-group" aria-label="${category} FAQs">
          <h4>${category}</h4>
          ${items.map((item, i) => `
            <details class="faq-item" id="faq-${item.anchor || (data.faq.indexOf(item) + 1)}" ${category === 'General' && i === 0 ? 'open' : ''}>
              <summary>${item.q}</summary>
              <p>${item.a}</p>
            </details>`).join('')}
        </section>`).join('')
      : '<p class="empty-state">Add FAQ sections to site-config.txt to show questions here.</p>';

    function revealLinkedFaq(focus = false) {
      const target = document.getElementById(location.hash.slice(1));
      if (!target || !target.matches('details.faq-item')) return;
      target.open = true;
      if (focus) target.querySelector('summary').focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    }
    document.querySelectorAll('[data-faq-link]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        revealLinkedFaq(true);
      });
    });
    window.addEventListener('hashchange', () => revealLinkedFaq());
    window.HackerRivalsUI.updateLinks();
    window.HackerRivalsMobile.setup();
    revealLinkedFaq();

    const renderSections = (items, emptyMessage) => items.length
      ? items.map(([title, copy]) => `<section class="modal-rule"><h3>${title}</h3><p>${copy}</p></section>`).join('')
      : `<p class="empty-state">${emptyMessage}</p>`;

    document.getElementById('rules-content').innerHTML = renderSections(data.rules, 'Add RULE sections to site-config.txt.');
    document.getElementById('conduct-content').innerHTML = renderSections(data.conduct, 'Add CONDUCT sections to site-config.txt.');
  }

  async function loadStandings(view) {
    const audience = view === 'spectators';
    try {
      const response = await fetch(app + '/api/public/leaderboards?view=' + view, {
        credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error('Standings unavailable');
      const { teams, spectators } = await response.json();
      if (audience) {
        for (const {position, name, events, wins, virtualReturn} of spectators) {
          if (!Number.isSafeInteger(position) || typeof name !== 'string' || !Number.isSafeInteger(events) ||
              !Number.isSafeInteger(wins) || !Number.isFinite(virtualReturn)) throw new Error('Invalid spectator standings');
        }
        window.HackerRivalsUI.renderSpectators(spectators);
        return;
      }
      for (const {position, name, members, points, cash} of teams) {
        if (!Number.isSafeInteger(position) || !Number.isSafeInteger(points) || !Number.isFinite(cash) ||
            typeof name !== 'string' || !Array.isArray(members) || !members.every(member => typeof member === 'string')) {
          throw new Error('Invalid standings');
        }
      }
      window.HackerRivalsUI.renderLeaderboard(teams, app);
    } catch {
      const tables = audience ? ['spectator-leaderboard-rows'] : ['leaderboard-rows', 'complete-leaderboard-rows'];
      for (const id of tables) {
        const cell = document.getElementById(id);
        cell.innerHTML = '<tr><td colspan="5">Standings temporarily unavailable. <button class="text-link" type="button">Retry</button></td></tr>';
        cell.querySelector('button').onclick = () => loadStandings(view);
      }
    }
  }

  void loadStandings('teams');
  document.getElementById('spectator-leaderboard-link').addEventListener('click', () => loadStandings('spectators'), {once:true});
  setupNavigation();
  setupModals();

  loadData()
    .then(render)
    .catch(error => {
      console.error(error);
      const banner = document.createElement('div');
      banner.className = 'config-error';
      banner.textContent = 'Website content could not be loaded. Make sure site-config.txt is present and the site is being viewed through GitHub Pages or another web server.';
      document.body.prepend(banner);
    });
})();
