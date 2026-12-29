(() => {
  const mobile = matchMedia('(max-width: 600px)');
  const panels = [];
  function fold(nodes, label) {
    const panel = document.createElement('details');
    panel.className = 'mobile-fold';
    const summary = document.createElement('summary');
    summary.textContent = label;
    nodes[0].before(panel);
    panel.append(summary, ...nodes);
    panel.open = !mobile.matches;
    panels.push(panel);
  }
  // Set up compact sections before the configuration and live feeds arrive.
  fold([document.querySelector('#event-formats .event-format-grid')], 'Explore event formats');
  document.querySelectorAll('.involve-card').forEach(card => {
    fold([...card.querySelectorAll('h3, p, a')], card.querySelector('h3').textContent);
  });

  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    const panel = target?.closest('.mobile-fold') || target?.querySelector(':scope > .mobile-fold');
    if (panel) panel.open = true;
  }

  // Clicking the same link twice does not send a second hashchange.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) reveal(link.hash);
  });
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);

  const expanded = new Set();
  mobile.addEventListener('change', () => {
    for (const panel of panels) {
      if (!mobile.matches) {
        if (panel.open) expanded.add(panel);
        else expanded.delete(panel);
      }
      panel.open = !mobile.matches || expanded.has(panel);
    }
    reveal(location.hash);
  });
})();

