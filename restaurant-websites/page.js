/* Visit log. No cookies, nothing stored on the visitor's device, no names or business names sent.
   The 4-character code is new on every page load and is added to the WhatsApp message, so an enquiry can be matched to the ad that brought it.
   Open any page once with ?me=1 to leave your own visits out. */
var LOG = (function () {
  var URL_ = ''; // SHEET
  var me = false; try { me = localStorage.sp_me === '1'; } catch (e) { }
  var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', ref = '', i, q = new URLSearchParams(location.search), t0 = Date.now(), deep = 0;
  for (i = 0; i < 4; i++) ref += A.charAt(Math.floor(Math.random() * A.length));
  function send(ev, d) {
    if (!URL_ || me || navigator.webdriver) return;
    d = d || {}; d.ref = ref; d.ev = ev; d.sec = Math.round((Date.now() - t0) / 1000); d.read = deep;
    try { navigator.sendBeacon(URL_, JSON.stringify(d)); } catch (e) { }
  }
  function host() { try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { return ''; } }
  send('view', { src: q.get('utm_source') || host() || 'direct', kw: q.get('kw') || '', mt: q.get('mt') || '', ad: q.get('ad') || '', dev: innerWidth < 700 ? 'phone' : innerWidth < 1100 ? 'tablet' : 'computer' });
  addEventListener('scroll', function () { deep = Math.max(deep, Math.min(100, Math.round((scrollY + innerHeight) / document.documentElement.scrollHeight * 100))); }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send('leave'); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.hasAttribute('data-wa')) send('whatsapp', { what: a.getAttribute('data-wa') });
    else if (/^mailto:/.test(a.href)) send('email');
    else if (a.hasAttribute('data-checkout')) send('pay');
    else if (a.classList.contains('phone')) send('example', { what: a.hostname.replace('www.', '') === 'sitepilots.co.uk' ? 'Fold' : a.hostname.replace('www.', '') });
  }, true);
  document.addEventListener('toggle', function (e) { if (e.target.open) send('question', { what: e.target.querySelector('summary').textContent.slice(0, 60) }); }, true);
  return { ref: ref, send: send };
})();

/* Builds the WhatsApp message from the taps. Every button still works with this switched off. */
(function () {
  var pad = document.getElementById('pad'), msg = document.getElementById('msg'), place = document.getElementById('place'), bar = document.getElementById('bar');
  var NUM = '447444897171';
  function picked(q) {
    return [].map.call(pad.querySelectorAll('[data-q="' + q + '"] [aria-pressed="true"]'), function (b) { return b.getAttribute('data-say') || b.textContent; });
  }
  function list(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function build() {
    var type = picked('type')[0], site = picked('site')[0], want = picked('want'), name = place.value.trim();
    var t = 'Hi Ismael, I’d like a website for my ' + (type ? low(type) : 'business') + (name ? ', ' + name : '') + '.';
    if (!type && !name && !site && !want.length) t = 'Hi Ismael, I’d like a website.';
    if (site) t += ' ' + site + '.';
    if (want.length) t += ' I want ' + list(want.map(low)) + ' on it.';
    msg.textContent = t;
    var plain = t === 'Hi Ismael, I’d like a website.' ? 'Hi Ismael, I’d like a website for my restaurant.' : t, full = plain + ' (ref ' + LOG.ref + ')';
    [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(full); });
    document.getElementById('mail').href = 'mailto:hello@sitepilots.co.uk?subject=' + encodeURIComponent('Website for my ' + (type ? low(type) : 'restaurant')) + '&body=' + encodeURIComponent(full);
  }
  build();
  pad.addEventListener('click', function (e) {
    var b = e.target.closest('.opts button'); if (!b) return;
    var set = b.closest('fieldset'), on = b.getAttribute('aria-pressed') !== 'true';
    if (!set.hasAttribute('data-many')) [].forEach.call(set.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', String(on)); build(); if (on) LOG.send('answer', { what: b.textContent });
  });
  place.addEventListener('input', build);
  pad.addEventListener('submit', function (e) { e.preventDefault(); document.getElementById('send').click(); });
  // the bottom button only shows when no other WhatsApp button is on screen
  if ('IntersectionObserver' in window) {
    var seen = new Set(), big = [].filter.call(document.querySelectorAll('[data-wa]'), function (a) { return !bar.contains(a); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); });
      bar.classList.toggle('on', !seen.size);
    });
    big.concat([pad]).forEach(function (a) { io.observe(a); });
  } else bar.classList.add('on');
})();
