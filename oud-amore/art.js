/* Label, box and lettering artwork, drawn as foil masks: red = gold foil, green = the solid metallic panel */
(() => {
const SERIF = 'Cinzel, "Trajan Pro", Georgia, serif';
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function track(x, s, cx, y, size, tr, w = 500) {
  x.font = `${w} ${size}px ${SERIF}`; const ch = [...s], ws = ch.map(k => x.measureText(k).width);
  let px = cx - (ws.reduce((a, b) => a + b, 0) + tr * (ch.length - 1)) / 2;
  ch.forEach((k, i) => { x.fillText(k, px, y); px += ws[i] + tr; });
}
function mark(x, img, cx, y, w) {
  if (!img.naturalWidth) return; const h = w * img.naturalHeight / img.naturalWidth, c = mk(Math.ceil(w), Math.ceil(h)), g = c.getContext('2d');
  g.drawImage(img, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); x.drawImage(c, cx - w / 2, y);
}
function rule(x, cx, y, w, d) { x.fillRect(cx - w / 2, y - .8, w / 2 - d * 1.9, 1.6); x.fillRect(cx + d * 1.9, y - .8, w / 2 - d * 1.9, 1.6); x.save(); x.translate(cx, y); x.rotate(Math.PI / 4); x.fillRect(-d / 1.4, -d / 1.4, d * 1.42, d * 1.42); x.restore(); }
// the crossing contour lines from the packaging
function waves(x, X, Y, W, H, n, a) {
  x.lineWidth = 1.25;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1); x.strokeStyle = `rgba(255,255,255,${a * (.35 + .65 * k)})`; x.beginPath();
    for (let j = 0; j <= 90; j++) { const u = j / 90, s = u * u * (3 - 2 * u);
      const l = Y + H * .84 * k, r = Y + H * (.34 - .40 * k);
      const y = l * (1 - s) + r * s + Math.sin(u * Math.PI) * H * (.20 - .10 * k) * (1 - u * .7); j ? x.lineTo(X + W * u, y) : x.moveTo(X, y); }
    x.stroke();
  }
}
function ml(x, cx, y, k) { x.font = `500 ${27 * k}px ${SERIF}`; x.fillText('100', cx - 37 * k, y); x.font = `600 ${33 * k}px "Cormorant Garamond", Georgia, serif`; x.fillText('ml', cx + 17 * k, y); }
const clear = x => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, 9999, 9999); x.textBaseline = 'alphabetic'; };

window.OAArt = {
  label(c, name, img, wavy) {
    c = c || mk(768, 1024); const x = c.getContext('2d'); clear(x); x.scale(1.5, 1.5); // 512 x 682
    x.strokeStyle = '#fff'; x.fillStyle = '#fff';
    x.lineWidth = 8; x.beginPath(); x.roundRect(15, 15, 482, 652, 25); x.stroke();
    x.lineWidth = 1.6; x.beginPath(); x.roundRect(27, 27, 458, 628, 17); x.stroke();
    mark(x, img, 256, 84, 206); track(x, 'OUD AMORE', 256, 322, 40, 5);
    rule(x, 256, 366, 180, 6);
    track(x, name.toUpperCase(), 256, 442, name.length > 9 ? 43 : 45, 2.5); track(x, 'EAU DE PARFUM', 256, 500, 20, 4);
    if (wavy) { x.save(); x.beginPath(); x.roundRect(29, 29, 454, 624, 15); x.clip(); waves(x, 27, 505, 458, 150, 13, .75); x.restore(); }

    if (wavy) { x.fillStyle = '#000'; x.fillRect(212, 588, 88, 36); x.fillStyle = '#fff'; }
    ml(x, 256, wavy ? 616 : 590, 1); return c;
  },
  box(c, name, img) {
    c = c || mk(1024, 1512); const x = c.getContext('2d'); clear(x); x.scale(2, 2); // 512 x 756
    x.save(); x.beginPath(); x.rect(17, 17, 478, 722); x.clip();
    // solid panel
    x.fillStyle = '#0f0'; x.beginPath(); x.moveTo(0, 660);
    x.bezierCurveTo(150, 655, 250, 590, 380, 572); x.bezierCurveTo(430, 565, 480, 568, 512, 575); x.lineTo(512, 756); x.lineTo(0, 756); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 660); x.bezierCurveTo(150, 655, 250, 590, 380, 572); x.bezierCurveTo(430, 565, 480, 568, 512, 575); x.stroke();
    x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 575); x.bezierCurveTo(480, 568, 430, 565, 380, 572); x.bezierCurveTo(250, 590, 150, 655, 0, 660); x.clip();
    waves(x, 10, 455, 492, 200, 20, .85); x.restore(); x.restore();
    x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 2; x.strokeRect(16, 16, 480, 724);
    mark(x, img, 256, 92, 214); track(x, 'OUD AMORE', 256, 312, 39, 5); rule(x, 256, 352, 190, 6);
    track(x, name.toUpperCase(), 256, 426, 36, 3); track(x, 'EAU DE PARFUM', 256, 474, 17, 4);
    x.fillStyle = '#000'; ml(x, 256, 694, 1.08); return c;
  },
  // four rows of display lettering; returns each row's width as a fraction and its aspect
  atlas(rows) {
    const W = 2048, RH = 320, c = mk(W, RH * 4), x = c.getContext('2d'), out = [];
    x.textBaseline = 'alphabetic';
    rows.forEach((s, i) => {
      let size = 300; x.font = `400 ${size}px Italiana, "Bodoni Moda", Georgia, serif`; x.letterSpacing = '0px';
      const sp = .045; let w = 0; const ch = [...s];
      const meas = () => ch.reduce((a, k) => a + x.measureText(k).width, 0) + size * sp * (ch.length - 1);
      w = meas(); if (w > W - 40) { size *= (W - 40) / w; x.font = `400 ${size}px Italiana, "Bodoni Moda", Georgia, serif`; w = meas(); }
      const m = x.measureText('O'), asc = m.actualBoundingBoxAscent, base = i * RH + RH / 2 + asc / 2;
      const g = x.createLinearGradient(0, base - asc, 0, base); g.addColorStop(0, '#ecc98f'); g.addColorStop(.55, '#d9ac6a'); g.addColorStop(1, '#b98549');
      x.fillStyle = g; let px = 20; ch.forEach(k => { x.fillText(k, px, base); px += x.measureText(k).width + size * sp; });
      out.push({ f: (w + 40) / W, a: (w + 40) / RH, cap: asc / RH });
    });
    return { c, rows: out };
  }
};
})();
