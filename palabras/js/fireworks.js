// Большой салют: ракеты с хвостами, светящиеся шары, кольца, золотые ивы и сердца.
// Небо темнеет плавно. Вспышек на весь экран нет, ракеты раскрываются не чаще двух раз в секунду.
window.Fireworks = (function () {
  const cv = document.getElementById('fw'), g = cv.getContext('2d'), TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a);
  const HUES = [[348, 100], [22, 100], [46, 100], [135, 85], [178, 95], [208, 100], [268, 100], [312, 100]];
  let P = [], rockets = [], on = false, next = 0, raf = 0, last = 0, shot = 0, pop = 0, lastHue = -1, side = 0;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  // Огонёк рисуется один раз и потом только копируется, поэтому салют не тормозит.
  const sprites = {};
  function glow(h, s) {
    const k = h + '/' + s; if (sprites[k]) return sprites[k];
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff'); r.addColorStop(.16, `hsl(${h} ${s}% 82%)`); r.addColorStop(.38, `hsl(${h} ${s}% 58% / .55)`); r.addColorStop(1, `hsl(${h} ${s}% 50% / 0)`);
    x.fillStyle = r; x.fillRect(0, 0, 64, 64); return sprites[k] = c;
  }
  const hue = () => { let i; do i = Math.random() * HUES.length | 0; while (i === lastHue); lastHue = i; return glow(...HUES[i]); };
  function launch() {
    const H = cv.height, kinds = ['шар', 'ива', 'двойной', 'кольцо', 'шар', 'сердце'];
    side = (side + R(.3, .5)) % 1;                                  // чтобы шары не раскрывались в одном месте
    const x = cv.width * (.14 + .72 * side), y = H * R(.2, .38);
    rockets.push({ x: x + R(-.06, .06) * cv.width, y: H * 1.02, tx: x, ty: y, t: 0, T: R(.85, 1.05), x0: 0, kind: kinds[shot++ % kinds.length], c: hue() });
    const r = rockets[rockets.length - 1]; r.x0 = r.x; r.y0 = r.y;
    if (shot % 2) Sound.fx('silbido', .7);
  }
  const spark = (x, y, vx, vy, c, o = {}) => P.push({ x, y, vx, vy, c, t: 0, life: R(1.7, 2.4), r: R(.9, 1.35), drag: 1.65, fall: .1, tw: Math.random() * TAU, ...o });
  function sphere(x, y, v, n, c, o) {                               // ровный объёмный шар
    for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - z * z), a = i * 2.39996; spark(x, y, Math.cos(a) * q * v * R(.95, 1.04), z * v * R(.95, 1.04), c, o); }
  }
  function burst(r) {
    const H = cv.height, V = H * R(.5, .62), { tx: x, ty: y } = r, gold = glow(42, 100);
    Sound.fx('pum' + (1 + pop++ % 3), .9); if (r.kind === 'ива' || r.kind === 'двойной') Sound.fx('chispas', .8);
    if (r.kind === 'ива') sphere(x, y, V * .95, 130, gold, { life: R(2.8, 3.2), drag: 1.35, fall: .2, r: .95 });
    else if (r.kind === 'кольцо') { const t = R(-.5, .5); for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, cx = Math.cos(a) * V, cy = Math.sin(a) * V * .42; spark(x, y, cx * Math.cos(t) - cy * Math.sin(t), cx * Math.sin(t) + cy * Math.cos(t), gold); } sphere(x, y, V * .55, 90, r.c); }
    else if (r.kind === 'сердце') { const c = glow(345, 100); for (let i = 0; i < 110; i++) { const a = i / 110 * TAU, k = V / 17; spark(x, y, 16 * Math.sin(a) ** 3 * k, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k, c, { fall: .05, life: 2.4 }); } }
    else { sphere(x, y, V, 170, r.c); if (r.kind === 'двойной') sphere(x, y, V * .52, 80, hue()); else sphere(x, y, V * .22, 26, gold); }
    P.push({ x, y, vx: 0, vy: 0, c: r.c, t: 0, life: .55, r: 13, drag: 0, fall: 0, soft: true });      // мягкий отсвет, только вокруг шара
  }
  function dot(p, r, a) { g.globalAlpha = a; g.drawImage(p.c, p.x - r, p.y - r, r * 2, r * 2); }
  function tick(now) {
    const dt = Math.max(0, Math.min(.04, (now - last) / 1000)), H = cv.height, u = H / 100; last = now;
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1 - Math.exp(-7 * dt); g.fillRect(0, 0, cv.width, H);   // хвосты тают
    g.globalCompositeOperation = 'lighter';
    if (on && now > next) { launch(); next = now + R(620, 880); }
    rockets = rockets.filter(r => {
      r.t += dt / r.T; if (r.t >= 1) { burst(r); return false; }
      const e = 1 - (1 - r.t) ** 2; r.x = r.x0 + (r.tx - r.x0) * e + Math.sin(r.t * 14) * u * .3; r.y = r.y0 + (r.ty - r.y0) * e;
      dot(r, u * 2, .95); if (Math.random() < .8) spark(r.x, r.y, R(-2, 2) * u, R(2, 9) * u, glow(42, 100), { life: R(.3, .6), r: .5 });
      return true;
    });
    P = P.filter(p => (p.t += dt) < p.life);
    for (const p of P) {
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + H * p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.t / p.life;
      if (p.soft) dot(p, u * p.r * (1 + k), .3 * (1 - k)); else dot(p, u * p.r * (1.15 - .5 * k), (k < .55 ? 1 : (1 - k) / .45) * (.86 + .14 * Math.sin(p.tw + p.t * 9)));
    }
    if (on || P.length || rockets.length) raf = requestAnimationFrame(tick); else { raf = 0; g.clearRect(0, 0, cv.width, H); }
  }
  addEventListener('resize', size); size();
  return {
    start() { on = true; next = 0; shot = 0; last = performance.now(); if (!raf) raf = requestAnimationFrame(tick); },
    stop() { on = false; rockets = []; }, clear() { on = false; P = []; rockets = []; }, get active() { return on; }
  };
})();
