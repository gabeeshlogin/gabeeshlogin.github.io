(() => {
  const PHONE = '447444897171', MAIL = 'hello@sitepilots.co.uk';
  const LOOK = {
    Restaurant: ['m-rest', ['Menu', 'Book', 'Find us'], 'Dinner tonight? See the menu and book in a few taps.', 'Book a table'],
    'Café': ['m-cafe', ['Menu', 'Hours', 'Find us'], 'Good coffee and something fresh from the oven.', 'See the menu'],
    Trade: ['m-trade', ['Services', 'Areas', 'Reviews'], 'Tell us about the job and get a clear quote.', 'Get a free quote'],
    Salon: ['m-salon', ['Prices', 'Gallery', 'Team'], 'See prices, pick a time and book online.', 'Book an appointment'],
    Other: ['m-other', ['Services', 'About', 'Contact'], 'See what we do and how to get in touch.', 'Get in touch']
  };
  const demo = document.querySelector('.demo');
  const forms = [...document.querySelectorAll('form.ask')];

  function draw(name, type) {
    if (!demo) return;
    const [img, links, line, act] = LOOK[type], shown = name || 'Your business';
    demo.dataset.t = type;
    // longest word and total length both limit how large the name can go
    const word = Math.max(...shown.split(/\s+/).map(w => w.length));
    const wide = type === 'Trade' || type === 'Other' ? .66 : .5;
    demo.style.setProperty('--fs', Math.max(3, Math.min(12, 74 / (word * wide), 130 / (shown.length * wide))) + 'cqi');
    demo.style.setProperty('--ps', Math.max(4, Math.min(18, 82 / (word * wide), 190 / (shown.length * wide))) + 'cqi');
    demo.querySelectorAll('.site').forEach(s => {
      const i = s.querySelector('img'), src = demo.dataset.dir + img + '.webp';
      if (i.getAttribute('src') !== src) i.src = src;
      s.querySelector('.top strong').textContent = shown;
      s.querySelectorAll('.top span').forEach((e, k) => { e.textContent = links[k]; });
      s.querySelector('em').textContent = shown;
      s.querySelector('p').textContent = line;
      s.querySelector('.txt span').textContent = act;
    });
    const slug = shown.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
    demo.querySelector('.bar b').textContent = (slug || 'yourbusiness') + '.co.uk';
  }

  forms.forEach(f => {
    const val = n => (f.querySelector(`[data-f=${n}]`)?.value || '').trim();
    const type = () => f.querySelector('[type=radio]:checked')?.value || '';
    const text = () => [`Hi Ismael, I'd like a free preview of a website for my business.`, '',
      `Business: ${val('name')}`, type() && type() !== 'Other' ? `Type: ${type()}` : '', val('town') ? `Town: ${val('town')}` : '']
      .filter((l, i) => l || i === 1).join('\n');
    const mail = f.querySelector('[data-mail]');
    const sync = () => {
      if (f.classList.contains('live')) draw(val('name'), type() || 'Restaurant');
      if (mail) mail.href = `mailto:${MAIL}?subject=${encodeURIComponent('Free website preview' + (val('name') ? ': ' + val('name') : ''))}&body=${encodeURIComponent(text())}`;
    };
    f.addEventListener('input', sync);
    f.addEventListener('change', sync);
    f.addEventListener('submit', e => {
      e.preventDefault();
      window.whop?.track('contact');
      window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text())}`, '_blank', 'noopener');
    });
    sync();
  });

  const burger = document.querySelector('.burger'), nav = document.querySelector('nav');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger?.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav?.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { menu(false); burger.focus(); } });

  const dock = document.querySelector('.dock');
  if (dock && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      dock.classList.toggle('on', seen.size === 0);
    });
    document.querySelectorAll('.hero,#start').forEach(e => io.observe(e));
  }
  document.querySelectorAll('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  // Whop events for contact links (forms report their own)
  document.addEventListener('click', e => {
    const h = e.target.closest?.('a[href]')?.getAttribute('href');
    if (!h || !window.whop) return;
    if (/wa\.me\//.test(h)) whop.track('contact');
    else if (h.startsWith('tel:')) whop.track('call_click');
    else if (h.startsWith('mailto:')) whop.track('email_click');
  }, true);
})();
