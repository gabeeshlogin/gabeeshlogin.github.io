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
    if (t !== 'Hi Ismael, I’d like a website.') [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(t); });
  }
  pad.addEventListener('click', function (e) {
    var b = e.target.closest('.opts button'); if (!b) return;
    var set = b.closest('fieldset'), on = b.getAttribute('aria-pressed') !== 'true';
    if (!set.hasAttribute('data-many')) [].forEach.call(set.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', String(on)); build();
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
