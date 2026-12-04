(function () {
  var hv = document.querySelector('.hv2');
  if (hv) requestAnimationFrame(function () { hv.classList.add('play'); });

  var story = document.querySelector('.story');
  if (!story) return;
  var view = story.querySelector('.story-view');
  var track = story.querySelector('.story-track');
  var panels = [].slice.call(story.querySelectorAll('.panel'));
  var steps = [].slice.call(story.querySelectorAll('.story-steps li'));
  var dot = story.querySelector('.story-progress i');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 901px)');

  function setActive(i) {
    steps.forEach(function (s, n) { s.classList.toggle('on', n <= i); });
    panels.forEach(function (p, n) { if (n <= i) p.classList.add('seen'); });
  }

  function scrolly() { return wide.matches && !reduce.matches; }

  function onScroll() {
    if (!scrolly()) return;
    var r = story.getBoundingClientRect();
    var total = story.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / total));
    var vis = window.innerWidth - view.getBoundingClientRect().left - 32;
    var max = Math.max(0, track.scrollWidth - vis);
    track.style.transform = 'translate3d(' + (-p * max) + 'px,0,0)';
    if (dot) dot.style.left = (p * 100) + '%';
    setActive(Math.min(panels.length - 1, Math.floor(p * panels.length * 0.999 + 0.15)));
  }

  function setup() {
    story.classList.toggle('scrolly', scrolly());
    if (!scrolly()) { track.style.transform = ''; }
    onScroll();
  }

  // swipe mode: mark panels as seen when visible
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !scrolly()) setActive(panels.indexOf(e.target));
      });
    }, { root: view, threshold: 0.6 });
    panels.forEach(function (p) { io.observe(p); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setup);
  setup();
  setActive(0);
})();
