(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- Hero: cursor books on each example site ---------- */
  var hv = document.querySelector('.hv3');
  if (hv) {
    var mocks = [].slice.call(hv.querySelectorAll('.mock'));
    var url = hv.querySelector('.hv3-url');
    var cur = hv.querySelector('.hv3-cursor');
    var toast = hv.querySelector('.hv3-toast');
    var tb = toast.querySelector('b'), ts = toast.querySelector('small');
    var i = 0, visible = true;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hv);
    }

    function show(n) {
      mocks.forEach(function (m, k) { m.classList.toggle('on', k === n); });
      url.textContent = mocks[n].dataset.url;
      var t = mocks[n].dataset.toast.split('|');
      tb.textContent = t[0]; ts.textContent = t[1];
    }

    var pos = { x: 0, y: 0 };
    function place(x, y) { pos.x = x; pos.y = y; cur.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function frames(dur, fn) {
      return new Promise(function (res) {
        var t0 = performance.now();
        (function step(now) {
          var t = Math.min(1, (now - t0) / dur);
          fn(t);
          if (t < 1) requestAnimationFrame(step); else res();
        })(t0);
      });
    }
    function target(el) {
      var hr = hv.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - hr.left + r.width * (0.45 + Math.random() * 0.25), y: r.top - hr.top + r.height * (0.45 + Math.random() * 0.2) };
    }
    // curved, slightly overshooting human-ish move
    function glide(to, dur) {
      var p0 = { x: pos.x, y: pos.y }, dx = to.x - p0.x, dy = to.y - p0.y;
      var len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      var bend = (Math.random() < .5 ? -1 : 1) * len * (0.18 + Math.random() * 0.22);
      var c1 = { x: p0.x + dx * .3 + nx * bend, y: p0.y + dy * .3 + ny * bend };
      var c2 = { x: p0.x + dx * .85 + nx * bend * .3 + dx * .06, y: p0.y + dy * .85 + ny * bend * .3 + dy * .06 };
      return frames(dur, function (t) {
        var e = ease(t), u = 1 - e;
        place(u*u*u*p0.x + 3*u*u*e*c1.x + 3*u*e*e*c2.x + e*e*e*to.x,
              u*u*u*p0.y + 3*u*u*e*c1.y + 3*u*e*e*c2.y + e*e*e*to.y);
      });
    }
    // idle fidget: a lopsided loop made of chained cubic Bezier segments
    function bez(p0, c1, c2, p3, dur, easing) {
      return frames(dur, function (t) {
        var e = easing ? ease(t) : t, u = 1 - e;
        place(u*u*u*p0.x + 3*u*u*e*c1.x + 3*u*e*e*c2.x + e*e*e*p3.x,
              u*u*u*p0.y + 3*u*u*e*c1.y + 3*u*e*e*c2.y + e*e*e*p3.y);
      });
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    async function fidget(total) {
      var start = { x: pos.x, y: pos.y };
      var dir = Math.random() < .5 ? -1 : 1, ang = rnd(0, 6.28);
      var segs = 3 + Math.floor(Math.random() * 2), left = total;
      for (var s = 0; s < segs; s++) {
        ang += dir * rnd(1.1, 2.2);                       // uneven step round the loop
        var r = rnd(8, 26);                               // wobbly radius
        var last = s === segs - 1;
        var to = last ? { x: start.x + rnd(-14, 14), y: start.y + rnd(-10, 10) }
                      : { x: start.x + Math.cos(ang) * r * 1.3, y: start.y + Math.sin(ang) * r * 0.8 };
        var p0 = { x: pos.x, y: pos.y };
        var c1 = { x: p0.x + rnd(-22, 22), y: p0.y + rnd(-16, 16) };
        var c2 = { x: to.x + rnd(-22, 22), y: to.y + rnd(-16, 16) };
        var d = last ? left : left * rnd(.2, .35);
        left -= d;
        await bez(p0, c1, c2, to, Math.max(120, d), Math.random() < .6);
        if (!last && Math.random() < .4) { var pause = rnd(40, 160); left -= pause; await wait(pause); }
      }
    }

    // pins across the UK map
    var pinBox = hv.querySelector('.hv3-pins');
    var cities = JSON.parse(hv.dataset.pins || '[]').filter(function (c) { return ['Belfast','Swansea','Plymouth','Cardiff'].indexOf(c[0]) < 0; });
    var things = ['Table booked','Order placed','Appointment booked','Quote requested','Visit booked'];
    var active = {};
    function blocked(x, y) {
      var rs = [hv.querySelector('.hv3-browser'), toast].map(function (e) { return e.getBoundingClientRect(); });
      return rs.some(function (r) { return x > r.left - 90 && x < r.right + 90 && y > r.top - 30 && y < r.bottom + 10; });
    }
    function pin() {
      if (!visible || document.hidden) return;
      var mr = pinBox.getBoundingClientRect();
      var ok = cities.filter(function (c) {
        var cx = c[1] / 400 * mr.width, cy = c[2] / 601 * mr.height;
        for (var k in active) { if (Math.abs(active[k][0] - cx) < 150 && Math.abs(active[k][1] - cy) < 46) return false; }
        return !active[c[0]] && !blocked(mr.left + c[1] / 400 * mr.width, mr.top + c[2] / 601 * mr.height);
      });
      if (!ok.length || Object.keys(active).length >= 4) return;
      var c = ok[Math.floor(Math.random() * ok.length)];
      active[c[0]] = [c[1] / 400 * mr.width, c[2] / 601 * mr.height];
      var el = document.createElement('div');
      el.className = 'hv3-pin';
      el.style.left = (c[1] / 400 * 100) + '%';
      el.style.top = (c[2] / 601 * 100) + '%';
      el.innerHTML = '<span><i>✓</i>' + things[Math.floor(Math.random() * things.length)] + ' <em>' + c[0] + '</em></span><b></b>';
      pinBox.appendChild(el);
      setTimeout(function () { el.remove(); delete active[c[0]]; }, 2450);
    }
    if (!reduce && pinBox) setInterval(pin, 700);

    async function loop() {
      show(0);
      var hr0 = hv.getBoundingClientRect();
      place(hr0.width * 0.55, hr0.height * 0.95);
      if (reduce) { toast.classList.add('show'); return; }
      await wait(600);
      while (true) {
        if (!visible || document.hidden) { await wait(500); continue; }
        var btn = mocks[i].querySelector('[data-target]');
        await glide(target(btn), 650 + Math.random() * 250);
        await wait(90);
        cur.classList.remove('click'); void cur.offsetWidth; cur.classList.add('click');
        btn.classList.add('press');
        await wait(140);
        btn.classList.remove('press');
        toast.classList.add('show');
        await fidget(1300);
        toast.classList.remove('show');
        i = (i + 1) % mocks.length;
        show(i);
        await wait(300);
      }
    }
    loop();
  }

  /* ---------- Storyboard: autoplay carousel ---------- */
  var story = document.querySelector('.story');
  if (!story) return;
  var view = story.querySelector('.story-view');
  var track = story.querySelector('.story-track');
  var panels = [].slice.call(story.querySelectorAll('.panel'));
  var steps = [].slice.call(story.querySelectorAll('.story-steps li'));
  var dot = story.querySelector('.story-progress i');
  var at = 0, paused = false, inView = false, timer;

  story.classList.add('auto');

  function go(n) {
    at = (n + panels.length) % panels.length;
    var x = panels[at].offsetLeft - panels[0].offsetLeft;
    var max = track.scrollWidth - view.clientWidth + 8;
    track.style.transform = 'translate3d(' + (-Math.min(x, Math.max(0, max))) + 'px,0,0)';
    steps.forEach(function (s, k) { s.classList.toggle('on', k <= at); });
    panels.forEach(function (p, k) { p.classList.toggle('seen', k <= at); });
    if (dot) dot.style.left = (at / (panels.length - 1) * 100) + '%';
  }

  function tick() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (!paused && inView && !document.hidden) go(at + 1);
      tick();
    }, at === panels.length - 1 ? 4200 : 3200);
  }

  steps.forEach(function (s, k) {
    var b = s.querySelector('button');
    if (b) b.addEventListener('click', function () { go(k); tick(); });
  });
  view.addEventListener('mouseenter', function () { paused = true; });
  view.addEventListener('mouseleave', function () { paused = false; });

  // swipe
  var sx = null;
  view.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; paused = true; }, { passive: true });
  view.addEventListener('touchend', function (e) {
    if (sx !== null) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1)); }
    sx = null; paused = false; tick();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: 0.35 }).observe(story);
  } else inView = true;

  window.addEventListener('resize', function () { go(at); });
  go(0);
  if (!reduce) tick();
})();
