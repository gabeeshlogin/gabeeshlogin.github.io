/* Oud Amore: scroll choreography, liquid physics and quality control for engine.js */
(() => {
const $ = s => document.querySelector(s), root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const OA = window.OA = { sel: 0, listeners: [], manual: 0 };
const cv = $('#gl'), H_UP = OAExt[1], W_UP = OAExt[0];
let W = innerWidth, H = innerHeight, M = W <= 820, L = {};

/* ---------- measurements ---------- */
function measure() {
  W = root.clientWidth; H = cv.clientHeight || innerHeight; M = W <= 820;
  const sy = scrollY, box = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + sy, w: r.width, h: r.height }; };
  const pick = $('#scents'), pin = $('#pin'), p = box(pick), ps = $('#pickStage').getBoundingClientRect(), pp = pin.getBoundingClientRect();
  L = { pickTop: p.y, pinLen: p.h - pin.offsetHeight, st: { x: ps.left - pp.left, y: ps.top - pp.top, w: ps.width, h: ps.height }, hero: box($('#heroStage')), box: box($('#boxStage')), order: box($('#orderStage')) };
  L.pinEnd = L.pickTop + L.pinLen;
}
/* the bottle is 2.46 units tall and its label sits a little below centre */
function heroPos() {
  const h = L.hero, s = Math.min(h.h * (M ? .86 : .80) / 2.46, h.w * (M ? .60 : .30) / 1.5);
  // the bottle stands between OUD and AMORE, so it sits left of centre (2.057 and 3.352 are the word widths)
  const gap = s * 1.36, k = Math.min(H * .46, (W * .93 - gap) / 5.409);
  return { x: W / 2 + (M ? 0 : k * (2.057 - 3.352) / 2), y: h.y + h.h * (M ? .52 : .50), s };
}
OA.poster = () => { measure(); const p = $('#poster'); if (!p) return; const a = heroPos(); p.style.cssText = `left:${a.x - W_UP * a.s}px;top:${a.y - H_UP * a.s}px;width:${2 * W_UP * a.s}px`; };

/* ---------- objects ---------- */
const TINT = [[1, .73, .47], [1, .52, .20]], SIG = [[.06, .18, .56], [.50, 1.45, 4.2]], LIQ = [[.050, .036, .016], [.085, .032, .007]];
const mk = i => ({ i, role: i ? 0 : 1, yaw: 0, pyaw: 0, w: 0, roll: 0, x: 0, y: 0, s: 1, px: null, vx: 0, vy: 0, tx: 0, tz: 0, ux: 0, uz: 0, m: 0, um: 0, rip: 0, sw: 0, a: 1, blur: 0, dim: 1 });
const B = [mk(0), mk(1)], X = { yaw: 0 };
let drag = 0, dv = 0, down = null, mx = 0, my = 0, cx = 0, cy = 0, lean = 0;

/* The perfume is a damped spring: the bottle's own acceleration pushes it, gravity pulls it level */
function slosh(b, dt) {
  if (b.px === null || dt <= 0) { b.px = b.x; b.py = b.y; b.pyaw = b.yaw; return; }
  const u = 1 / Math.max(40, b.s), vx = (b.x - b.px) * u / dt, vy = (b.y - b.py) * u / dt;
  let ax = cl((vx - b.vx) / dt, -26, 26), ay = cl((vy - b.vy) / dt, -26, 26);
  b.vx = vx; b.vy = vy; b.px = b.x; b.py = b.y;
  const w = cl((b.yaw - b.pyaw) / dt, -9, 9), aw = cl((w - b.w) / dt, -60, 60); b.w = mix(b.w, w, .5); b.pyaw = b.yaw;
  const n = 3, h = dt / n;
  for (let k = 0; k < n; k++) {
    b.ux += (92 * (cl(-ax * .030 + aw * .0022, -.30, .30) - b.tx) - 2.3 * b.ux) * h; b.tx = cl(b.tx + b.ux * h, -.34, .34);
    b.uz += (110 * (cl(ay * .012 + aw * .0014, -.22, .22) - b.tz) - 2.6 * b.uz) * h; b.tz = cl(b.tz + b.uz * h, -.30, .30);
    b.um += (300 * (cl(Math.abs(b.ux) * .010 - .004, 0, .03) - b.m) - 4 * b.um) * h; b.m += b.um * h;
  }
  b.sw = mix(b.sw, cl(w * w * .010, 0, .16), 1 - Math.exp(-dt * 4));
  b.rip = Math.min(.0055, b.rip + (Math.abs(b.ux) + Math.abs(b.uz) + Math.abs(w) * .22) * .0011 * dt * 6) * Math.exp(-dt * 1.7);
}
function rot(yaw, roll) { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(roll), d = Math.sin(roll);
  return [a * c, -a * d, b, d, c, 0, -b * c, b * d, a]; } // world to local, column-major

/* ---------- start ---------- */
measure(); OA.measure = measure;
let E, at, atx, lab = [], boxT = [], frameN = 0, t = 0, intro = .45, mood = 0, last = 0, q = 0, times = [], cool = 0, vis = true;
const LV = [.55, .7, .85, 1, 1.2, 1.45, 1.75];
const dpr = () => Math.min(devicePixelRatio || 1, M ? 2 : 1.75);
function size() { const D = window.__D || dpr(); cv.width = Math.round(W * D); cv.height = Math.round(H * D); }

async function start() {
  E = new OAEngine(cv);
  const img = new Image(); img.src = 'img/monogram.png';
  const fonts = Promise.all(['500 40px Cinzel', '400 80px Italiana', '600 30px "Cormorant Garamond"'].map(f => document.fonts.load(f))).catch(() => { });
  await Promise.all([E.ready(), Promise.race([fonts, new Promise(r => setTimeout(r, 3500))]), img.decode().catch(() => { })]);
  at = OAArt.atlas(['OUD', 'AMORE', 'TEMPTATION', 'AFTER DARK']); atx = E.texture(at.c);
  ['Temptation', 'After Dark'].forEach((n, i) => { lab[i] = E.texture(OAArt.label(null, n, img, i === 1)); boxT[i] = E.texture(OAArt.box(null, n, img)); });
  q = window.__q ? LV.length : (M ? 3 : 4); size();
  requestAnimationFrame(loop);
}

/* lettering: slot = atlas row, x/y centre in px, h = row height in px, a = opacity */
const uT = new Float32Array(16), uTw = new Float32Array(8);
function word(i, x, y, h, a) { const r = at.rows[i]; uT.set([x, y, h * r.a / 2, h / 2], i * 4); uTw.set([r.f, a], i * 2); }

function step(dt, sy) {
  const mv = RM ? 0 : 1; t += dt * mv;
  intro = Math.min(1, intro + dt / 1.9); const I = 1 - Math.pow(1 - intro, 3);
  cx += (mx - cx) * (1 - Math.exp(-dt * 3.2)); cy += (my - cy) * (1 - Math.exp(-dt * 3.2));
  drag += dv * dt; if (!down) { dv *= Math.exp(-dt * 1.9); drag -= Math.sin(drag) * dt * (Math.abs(dv) < .6 ? 1.1 : 0); }
  lean += ((down ? cl(dv * .03, -.13, .13) : 0) - lean) * (1 - Math.exp(-dt * 7));

  // hero lettering, centred as one line with the bottle standing between the words
  const hp0 = L.hero, ro = at.rows, s0 = heroPos().s; let lh, ox, axx, ty;
  if (M) { lh = (W * .90) / (ro[0].a + ro[1].a + .30); const w0 = lh * ro[0].a, w1 = lh * ro[1].a; ox = W * .05 + w0 / 2; axx = W * .95 - w1 / 2; ty = hp0.y + hp0.h * .015 + lh * .30; }
  else { const gap = s0 * 1.5 - s0 * .14; lh = Math.min(H * .46, (W * .93 - gap) / (ro[0].a + ro[1].a)); const w0 = lh * ro[0].a, w1 = lh * ro[1].a, tot = w0 + w1 + gap, x0 = (W - tot) / 2; ox = x0 + w0 / 2; axx = x0 + w0 + gap + w1 / 2; ty = hp0.y + hp0.h * .60; }
  const f = ss(0, 1, sy / Math.max(1, L.pickTop)), hp = heroPos();
  const out = ss(0, .7, sy / Math.max(1, L.pickTop)), sp = out * W * .16 + (1 - I) * W * .05;
  word(0, ox - sp, ty - sy * .55, lh, I * (1 - out)); word(1, axx + sp, ty - sy * .55, lh, I * (1 - out));

  // scent stage
  const st = L.st, up = Math.max(0, sy - L.pinEnd), inPick = up < H * 1.05;
  const fs = Math.min(st.h * (M ? .90 : .80) / 2.46, st.w * (M ? .56 : .34) / 1.5);
  L.fs = Math.max(fs, heroPos().s);
  const front = { x: st.x + st.w * (M ? .43 : .5), y: st.y + st.h * (M ? .53 : .52), s: fs };
  const back = { x: st.x + st.w * (M ? .88 : .845), y: st.y + st.h * (M ? .50 : .50) , s: fs * .60 };
  back.y += (front.y + 1.22 * front.s * .80 - 1.22 * back.s - back.y) * .8; // further away on the same table
  const k = 1 - Math.exp(-dt * 3.6);
  const oth = OA.sel ? 0 : 1; mood += ((OA.sel ? 1 : 0) * ss(.2, .9, f) - mood) * (1 - Math.exp(-dt * 2.2));

  B.forEach((b, i) => {
    b.role += ((OA.sel === i ? 1 : 0) - b.role) * k; const r = ss(0, 1, b.role), arc = Math.sin(Math.PI * r);
    let x = mix(back.x, front.x, r), y = mix(back.y, front.y, r) + arc * fs * .10 * (OA.sel === i ? 1 : -1), s = mix(back.s, front.s, r);
    x += arc * W * .07 * (OA.sel === i ? -1 : 1);
    let yaw = mix(-.55 + Math.sin(t * .35 + i) * .06, -.16 + Math.sin(t * .42) * .13 + cx * .55 + drag, r) + (1 - r) * (OA.sel === i ? -1 : 1) * 0;
    yaw += (OA.sel === i ? 1 : -1) * (1 - Math.abs(2 * r - 1)) * .9;
    let a = 1, blur = (1 - r) * 2.1, dim = mix(.50, 1, r), roll = lean * r;
    if (i === 0) { // the hero bottle is the first scent and turns once on its way down
      const hy = -.20 + Math.sin(t * .42) * .15 + cx * .6 + drag;
      x = mix(hp.x, x, f); y = mix(hp.y - 0, y, f) + Math.sin(f * Math.PI) * H * .045; s = mix(hp.s, s, f);
      yaw = mix(hy, yaw, f) + (RM ? 0 : f * Math.PI * 2); blur *= f; dim = mix(1, dim, f); roll += Math.sin(f * Math.PI) * .10;
    } else { const e = ss(.45, 1, f); x += (1 - e) * W * .28; a = e; }
    Object.assign(b, { x, y: y - up + Math.sin(t * .9 + i * 2) * 1.6, s, yaw, a, blur, dim, roll, on: inPick && a > .01 });
  });
  const nh = Math.min(H * (M ? .24 : .46), W * (M ? .96 : .90) / ro[2].a), ny = M ? Math.max(front.y - 1.30 * fs - nh * .22, 34 + nh * .3) - up : front.y - .856 * fs - up, na = ss(.6, 1, f);
  for (let i = 0; i < 2; i++) { const r = B[i].role; word(2 + i, (M ? W / 2 : front.x) + (1 - r) * W * .10 * (i ? 1 : -1), ny, nh * (i ? Math.min(1, ro[2].a / ro[3].a) : 1), na * ss(.35, 1, r) * cl(1 - up / H * 1.4)); }

  // box, then the bottle leaves it and travels to the order section
  let box = null; const bx = L.box, od = L.order, late = !inPick;
  const bs = Math.min(bx.h * (M ? .80 : .82) / 2.56, bx.w * (M ? .56 : .42) / 1.75), by = bx.y + bx.h * .50 - sy;
  L.bs = bs;
  if (by < H + 1.6 * bs && by > -2 * bs) {
    const p = cl((H - (bx.y - sy)) / (H + bx.h)); // 0 entering, 1 gone
    box = { x: bx.x + bx.w * (M ? .37 : .40), y: by, s: bs, yaw: (RM ? -.42 : mix(-1.55, .18, ss(.08, .82, p))) + cx * .3 };
  }
  if (late) {
    const b = B[OA.sel], o = B[oth]; o.on = false; o.px = null;
    const s1 = bs * .94, A = { x: bx.x + bx.w * (M ? .74 : .77), y: by + 1.27 * bs * 1.05 - 1.22 * s1, s: s1 };
    const s2 = Math.min(od.h * (M ? .86 : .80) / 2.46, od.w * (M ? .60 : .62) / 1.5), Z = { x: od.x + od.w * .5, y: od.y + od.h * .5 - sy, s: s2 };
    const a0 = bx.y + bx.h * .5 - H * .5, a1 = od.y + od.h * .5 - H * (M ? .5 : .5), g = ss(.12, .96, (sy - a0) / Math.max(1, a1 - a0));
    const mid = Math.sin(g * Math.PI), fly = { x: mix(A.x, Z.x, g) - mid * W * (M ? .0 : .42), s: mix(A.s, Z.s, g) * (1 - .22 * mid) };
    // while travelling it follows the screen rather than the page
    const yA = A.y, yZ = Z.y, hold = H * (M ? .5 : .56);
    const y = g <= 0 ? yA : g >= 1 ? yZ : mix(mix(yA, hold, ss(0, .35, g)), yZ, ss(.65, 1, g));
    Object.assign(b, { x: fly.x, y, s: fly.s, yaw: (RM ? 0 : g * Math.PI * 2) + .30 * (1 - g) - .22 * g + Math.sin(t * .42) * .12 + cx * .5 + drag * g, a: M ? 1 - .82 * mid : 1, dim: M ? 1 - .3 * mid : 1 - .12 * mid, blur: M ? mid * 1.4 : 0, roll: -mid * .06, on: y > -2 * fly.s && y < H + 2 * fly.s });
  }
  B.forEach(b => { if (b.on) slosh(b, dt * mv); });
  return { box, I };
}

const HX = [.5, .25, .75, .125, .625, .375, .875, .0625], HY = [.333, .667, .111, .444, .778, .222, .556, .889], mem = {};
function draw(S, sy) {
  const D = cv.width / W, sm = E.target('sm', Math.min(640, W / (M ? 1.6 : 2.6)), Math.min(640, W / (M ? 1.6 : 2.6)) * H / W, true, false), O = E.P;
  const lead = B.filter(b => b.on).sort((a, b) => b.role - a.role)[0], hb = lead || S.box || { x: W * .7, y: H * .5, s: H * .3 };
  E.pass(sm, O.smoke, { uTime: t + 7, uMood: mood, uScroll: sy / H, uIntro: S.I, uAspect: W / H, uPtr: [cx, cy], uHalo: [(hb.x - W / 2) / H, .5 - hb.y / H, Math.max(.28, hb.s * 1.9 / H), lead ? lead.a : .8] });
  const com = { uSmoke: sm.t, uAtlas: atx, uScreen: [W, H], uT, uTw }, list = [];
  B.forEach(b => { if (b.on) list.push({ b, z: S.box ? 1 : b.role, i: b.i }); });
  if (S.box) list.push({ b: S.box, z: 0, i: OA.sel, box: 1 });
  list.sort((a, b) => b.z - a.z); // nearest first
  const slots = list.slice(0, 2).map((o, k) => {
    // the bottle is drawn at a fixed size and blended with its last frame, which removes shimmer along the glass edges
    const b = o.b, ref = o.box ? L.bs : L.fs, far = !o.box && (b.blur || 0) > 1.2, Q = Math.min(window.__q || LV[q], D * 1.25 * (window.__q || 1)) * (far ? .5 : 1);
    const Sz = v => Math.ceil(v * Q / 16) * 16, w = Sz(2 * W_UP * ref), h = Sz(2 * H_UP * ref), nm = (o.box ? 'x' : 'b') + o.i, m = mem[nm] || (mem[nm] = { p: 0 });
    m.p ^= 1; const r = E.target(nm + m.p, w, h, true, true), old = E.rt[nm + (m.p ^ 1)], calm = Math.abs(b.yaw - (m.yaw ?? 9)) + Math.abs((b.roll || 0) - (m.roll || 0)) + Math.abs(b.ux || 0) * .02 + Math.abs(b.uz || 0) * .02;
    const same = old && old.w === w && old.h === h && m.f === frameN - 1, keep = same ? .84 * (1 - ss(.004, .045, calm)) : 0; m.yaw = b.yaw; m.roll = b.roll || 0; m.f = frameN;
    const lod = Math.log2(Math.max(1, w / (2 * W_UP * b.s * D)));
    const i = o.i, base = { ...com, uRot: rot(b.yaw, b.roll || 0), uPitch: .10 - cy * .10, uPx: 2 * H_UP / h, uTime: t, uExt: OAExt, uJit: [HX[frameN % 8] - .5, HY[frameN % 8] - .5], uHist: keep ? old.t : atx, uKeep: keep, uTint: TINT[i], uExpo: .12 + .88 * S.I, uKey: [cx * .55 - (1 - S.I) * .9, -cy * .25], uRect: [b.x, b.y, b.s, 0] };
    if (o.box) E.pass(r, O.box, { ...base, uLabel: boxT[i], uFoil: i ? [.62, .27, .11] : [.86, .62, .33] });
    else { const a = Math.cos(b.yaw), c = Math.sin(b.yaw), rl = b.roll || 0;
      E.pass(r, O.bottle, { ...base, uLabel: lab[i], uSig: SIG[i], uLiq: LIQ[i], uTilt: [b.tx * a - b.tz * c - rl * a, b.tx * c + b.tz * a - rl * c, b.m, (b.tx * b.uz) * .004], uWave: [b.rip, .175, b.sw] }); }
    return { t: r.t, R: [b.x, b.y, W_UP * b.s, H_UP * b.s], P: [b.a ?? 1, Math.max(b.blur || 0, lod > .3 ? lod : 0), b.dim ?? 1, .42], C: TINT[i], fl: o.box ? 1.27 : 1.22 };
  });
  const z = { t: atx, R: [0, 0, 1, 1], P: [0, 0, 0, 0], C: [0, 0, 0], fl: 1 }, a = slots[0] || z, b = slots[1] || z;
  E.pass(null, O.comp, { ...com, uA: a.t, uB: b.t, uRA: a.R, uRB: b.R, uPA: a.P, uPB: b.P, uCA: a.C, uCB: b.C, uFlA: a.fl, uFlB: b.fl, uRef: [H_UP, 1, 0, 0], uSeed: frameN % 64 });
  return slots.length;
}

function tune(ms, n) { // keep it smooth: drop resolution when frames run long, creep back when there is headroom
  if (window.__q || !n) return; times.push(ms); if (times.length < 40) return;
  const s = times.sort((a, b) => a - b), m = s[20]; times = [];
  if (m > 21 && q > 0) { q -= m > 34 ? 2 : 1; q = Math.max(0, q); cool = 12; } else if (m < 17.4 && s[36] < 19 && q < (M ? 4 : 5) && --cool < 0) { q++; cool = 20; }
}
function loop(now) {
  if (!window.__manual) requestAnimationFrame(loop);
  const raw = now - last; last = now; if (document.hidden || !vis) return;
  lenis && lenis.raf(now);
  const dt = cl(raw / 1000, .001, .05), sy = scrollY;
  const S = step(dt, sy), n = draw(S, sy); frameN++;
  if (raw < 200) tune(raw, n);
  if (frameN === 2) root.classList.add('gl-ready');
}
OA.shot = (sy, o = {}) => { scrollTo(0, sy); if (o.sel !== undefined) { OA.select(o.sel); } mx = o.mx || 0; const n = o.n || 200; intro = 1; let S; for (let i = 0; i < n; i++) S = step(.016, scrollY); if (o.kick) { B[OA.sel].tx = o.kick; B[OA.sel].tz = o.kick * .5; B[OA.sel].rip = .004; } for (let i = 0; i < 16; i++) { draw(S, scrollY); frameN++; } root.classList.add('gl-ready'); };
OA.read = () => E;

/* ---------- input ---------- */
if (FINE) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
let lx = 0, lt = 0;
document.querySelectorAll('[data-turn]').forEach(el => el.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, y: e.clientY, el }; lx = e.clientX; lt = performance.now(); dv = 0; root.classList.add('turning'); }));
addEventListener('pointermove', e => { if (!down) return; const n = performance.now(), d = e.clientX - lx, v = d * .0105 / Math.max(.008, (n - lt) / 1000); dv = mix(dv, cl(v, -11, 11), .5); lx = e.clientX; lt = n; }, { passive: true });
const drop = e => { if (!down) return; const d = down; down = null; root.classList.remove('turning'); if (e.type === 'pointercancel') return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7 && d.el.id === 'pickStage') { const o = B[OA.sel ? 0 : 1]; if (Math.abs(e.clientX - o.x) < o.s * .95 && Math.abs(e.clientY - o.y) < o.s * 1.5) { OA.manual = performance.now(); OA.select(o.i); } } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
OA.listeners.push(i => { B[i].ux += 2.4; B[i].uz += 1.2; });

let rw = innerWidth, rh = innerHeight;
addEventListener('resize', () => { if (innerWidth !== rw || Math.abs(innerHeight - rh) > 140) { rw = innerWidth; rh = innerHeight; measure(); E && size(); } });
addEventListener('load', measure); document.fonts && document.fonts.ready.then(measure);
new ResizeObserver(measure).observe(document.body);
let lenis = null;
addEventListener('load', () => { if (window.Lenis && FINE && !RM && !window.__q) { lenis = new Lenis({ lerp: .095, wheelMultiplier: .95, anchors: false }); OA.lenis = lenis; } });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('no3d'); vis = false; });
OA.booted = start().catch(e => { console.warn(e); root.classList.add('no3d'); vis = false; OA.err = String(e); });
})();
