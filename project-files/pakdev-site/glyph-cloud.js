/* Morphing glyph cloud (vanilla port of the Originkit component). Click the stage to morph A <-> B. */
(function () {
  var cv = document.getElementById('glyph-cloud'); if (!cv) return;
  var TEXT_A = cv.dataset.a || 'IDEA', TEXT_B = cv.dataset.b || 'REAL';   // change these later
  var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789<>/{}[]()=+-*#$%&@?!';
  var FACE = '"Inter",-apple-system,Helvetica,Arial,sans-serif', INK = '247,85,5', S = 320;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var ctx = cv.getContext('2d');
  function rng(s) { s >>>= 0; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function mask(text) {
    var c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d', { willReadFrequently: true }); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 100px ' + FACE; var fs = Math.min(S * .9 / g.measureText(text).width * 100, S * .7);
    g.font = '700 ' + fs + 'px ' + FACE; g.fillText(text, S / 2, S / 2); return g.getImageData(0, 0, S, S).data;
  }
  function points(d, gap, rand) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, hit = new Uint8Array(S * S);
    for (i = 0; i < S * S; i++) if (d[i * 4 + 3] > 128) { hit[i] = 1; var gx = i % S, gy = (i / S) | 0; if (gx < x0) x0 = gx; if (gx > x1) x1 = gx; if (gy < y0) y0 = gy; if (gy > y1) y1 = gy; }
    var span = Math.max(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cell = Math.max(1.6, gap * span), out = [];
    for (var y = y0; y < y1; y += cell) for (var x = x0; x < x1; x += cell) {
      var jx = x + rand() * cell, jy = y + rand() * cell, ix = jx | 0, iy = jy | 0;
      if (ix < 0 || ix >= S || iy < 0 || iy >= S || !hit[iy * S + ix]) continue;
      out.push({ x: (jx - mx) / span, y: (jy - my) / span });
    }
    return out;
  }
  function byAngle(a) { return a.map(function (p, i) { return { i: i, a: Math.atan2(p.y, p.x), r: Math.hypot(p.x, p.y) }; }).sort(function (u, v) { return u.a - v.a || u.r - v.r; }).map(function (o) { return o.i; }); }

  var pairs = [], gl = [], w = 0, h = 0, m = reduce ? 1 : 0, target = 0, ptr = { on: 0, x: 0, y: 0 }, clock = 0, last = performance.now();
  function build() {
    var rand = rng(9152026), gap = .0128 * 1.06;
    var A = points(mask(TEXT_A), gap, rand), B = points(mask(TEXT_B), gap, rand);
    var oa = byAngle(A), ob = byAngle(B), M = Math.min(A.length, B.length); pairs = []; gl = [];
    for (var j = 0; j < M; j++) { pairs.push([A[oa[(j * A.length / M) | 0]], B[ob[(j * B.length / M) | 0]]]); gl.push({ c: CHARS.charAt((rand() * CHARS.length) | 0), ph: rand() * 6.28, sp: .55 + rand() * .9, wob: .4 + rand() * .8 }); }
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect(); w = r.width; h = r.height;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    ctx.clearRect(0, 0, w, h); if (!pairs.length) return requestAnimationFrame(frame);
    m += (target - m) * Math.min(1, dt / .46); var e = m < .5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;
    var span = Math.min(w * .78, h * 2.1), fs = Math.max(8, span * .0135), travel = 4 * e * (1 - e), rr = h * .22;
    ctx.font = 'bold ' + fs.toFixed(1) + 'px ' + FACE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = 0; i < pairs.length; i++) {
      var g = gl[i], p = pairs[i], x = w / 2 + (p[0].x + (p[1].x - p[0].x) * e) * span, y = h / 2 + (p[0].y + (p[1].y - p[0].y) * e) * span, a = .9;
      x += Math.sin(clock * g.sp + g.ph) * 1.2 * g.wob; y += Math.cos(clock * g.sp * .9 + g.ph) * 1.2 * g.wob - travel * Math.sin(g.ph) * h * .12;
      if (ptr.on) { var dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < rr * rr) { var d = Math.sqrt(d2) || 1, k = 1 - d / rr; x += dx / d * k * k * h * .12; y += dy / d * k * k * h * .12; a -= .4 * k; } }
      ctx.fillStyle = 'rgba(' + INK + ',' + a.toFixed(2) + ')'; ctx.fillText(g.c, x, y);
    }
    requestAnimationFrame(frame);
  }
  function pos(e) { var r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = 1; }
  cv.addEventListener('pointermove', pos); cv.addEventListener('pointerenter', pos);
  cv.addEventListener('pointerleave', function () { ptr.on = 0; });
  cv.addEventListener('click', function () { target = 1 - target; });
  addEventListener('resize', size);
  size(); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { build(); requestAnimationFrame(frame); });
})();
