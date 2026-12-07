/* Constellation cursor trail (vanilla port of the Originkit effect), brand orange */
(function () {
  if (matchMedia('(hover:none)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var c = document.createElement('canvas'); c.id = 'fx-cursor'; c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  var x = c.getContext('2d'), w, h, ps = [], mx = -1e4, my = -1e4, hx = -1e4, hy = -1e4, moved = 0, last = performance.now(), acc = 0;
  var RGB = '247,85,5', LIFE = 1.1, SIZE = 5, MAX = 90;
  function rs() { var d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
  rs(); addEventListener('resize', rs);
  addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; moved = performance.now(); }, { passive: true });
  document.addEventListener('mouseleave', function () { mx = my = -1e4; });
  function a(c, v) { return 'rgba(' + RGB + ',' + Math.max(0, Math.min(1, v)) + ')'; }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    x.clearRect(0, 0, w, h);
    hx += (mx - hx) * .35; hy += (my - hy) * .35;
    acc += dt;
    while (acc > 1 / 60) { acc -= 1 / 60;
      if (now - moved < 100) for (var i = 0; i < 2; i++) {
        var g = Math.random() * 6.28;
        ps.push({ x: mx, y: my, vx: Math.cos(g) * 10 * Math.random(), vy: Math.sin(g) * 10 * Math.random(), s: SIZE * (.7 + Math.random() * .5), age: 0 });
      }
      if (ps.length > MAX) ps.splice(0, ps.length - MAX);
    }
    ps = ps.filter(function (p) { return (p.age += dt) < LIFE; });
    ps.forEach(function (p) {
      p.vx *= .97; p.vy *= .97; p.x += p.vx * dt; p.y += p.vy * dt;
      var t = p.age / LIFE, al = 1 - t * t, r = Math.max(.5, p.s * (1 - t * .3));
      var gr = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gr.addColorStop(0, a(0, al)); gr.addColorStop(1, a(0, 0));
      x.fillStyle = gr; x.beginPath(); x.arc(p.x, p.y, r, 0, 6.28); x.fill();
    });
    var n = Math.min(ps.length, 40), reach = SIZE * 6; x.lineWidth = 1;
    for (var i = 0; i < n; i++) for (var j = i + 1; j < Math.min(i + 5, n); j++) {
      var A = ps[i], B = ps[j], d = Math.hypot(A.x - B.x, A.y - B.y);
      if (d >= reach) continue;
      x.strokeStyle = a(0, (1 - d / reach) * (1 - A.age / LIFE) * (1 - B.age / LIFE) * .6);
      x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.stroke();
    }
    if (hx > -1e3) {
      var g2 = x.createRadialGradient(hx, hy, 0, hx, hy, SIZE * 3);
      g2.addColorStop(0, a(0, .45)); g2.addColorStop(1, a(0, 0));
      x.fillStyle = g2; x.beginPath(); x.arc(hx, hy, SIZE * 3, 0, 6.28); x.fill();
      x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(hx, hy, SIZE * .45, 0, 6.28); x.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
