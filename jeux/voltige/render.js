/* VOLTIGE — dessin : décors, pièges, héros et effets. */
(function (G) {
  const VT = G.VT, TAU = Math.PI * 2;
  let cv, c, W = 0, H = 0, S = 40, dpr = 1, lite = 0;
  const cam = { x: 0, y: -2.4 };
  let parts = [], rings = [], trail = [], shake = 0, flash = 0, col = null;

  function resize(canvas, w, h) {
    cv = canvas; dpr = Math.min([1.5, 1.25, 1][lite], window.devicePixelRatio || 1); W = w; H = h;
    cv.width = w * dpr; cv.height = h * dpr; c = cv.getContext('2d', { alpha: false }); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.min(H / 11.8, W / 17);
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const str = (a, al) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al ?? 1})`;
  const X = x => (x - cam.x) * S, Y = y => H - (y - cam.y) * S;

  function reset(level, p) { parts = []; rings = []; trail = []; shake = 0; col = null; wasAir = false; mir = p.mirror ? -1 : 1; cam.x = p.x - W / S * 0.3; cam.y = target(p); }
  function target(p) {
    const vh = H / S;
    if (p.ceil) return p.ceil / 2 - vh / 2;
    return Math.max(-2.4, p.y - vh * 0.48);
  }
  function burst(x, y, color, n, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.3 + Math.random()) * (sp || 6);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.3 + Math.random() * 0.4, s: 0.08 + Math.random() * 0.16, color }); }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
  }
  const fx = { burst, shake: v => (shake = v), flash: v => (flash = v), ring: (x, y, color) => rings.push({ x, y, color, l: 0 }) };

  const palette = {}; let goal = null, prior = null, fade = 1, wasAir = false;
  function theme(level, x, dt) {
    let t = level.themes[0].t;
    for (const th of level.themes) if (th.x <= x) t = th.t;
    const want = palette[t] || (palette[t] = VT.THEMES[t].map(rgb));
    if (!col) { col = want.map(a => a.slice()); goal = prior = want; fade = 1; }
    if (want !== goal) { prior = goal; goal = want; fade = 0; }
    fade = Math.min(1, fade + dt * 1.8);
    const k = Math.min(1, dt * 3.5);
    col.forEach((a, i) => a.forEach((v, j) => (a[j] = v + (want[i][j] - v) * k)));
    return col;
  }

  /* halo lumineux : dessiné une fois par couleur puis recopié, bien moins cher qu'un dégradé par image */
  const glows = {};
  function glow(x, y, r, color, a) {
    if (lite) return;
    let g = glows[color];
    if (!g) { g = glows[color] = document.createElement('canvas'); g.width = g.height = 64; const q = g.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      const v = rgb(color); gr.addColorStop(0, str(v, 0.9)); gr.addColorStop(0.4, str(v, 0.28)); gr.addColorStop(1, str(v, 0)); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
    if (x + r < 0 || x - r > W) return;
    c.globalAlpha = a ?? 0.6; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }
  function sky(kind, pulse, t) {
    const acc = col[3];
    for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,255,255,${0.18 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 2.1))})`; c.fillRect((hash(i) * W * 1.3 - cam.x * S * 0.02 % (W * 1.3) + W * 1.3) % (W * 1.3), hash(i * 3 + 1) * H * 0.55, i % 7 ? 1.5 : 3, i % 7 ? 1.5 : 3); }
    const u = (t % 4.7) / 0.6;
    if (u < 1 && kind !== 'usine') {
      const n = Math.floor(t / 4.7), sx = W * (0.15 + hash(n * 13) * 0.7) + u * W * 0.2, sy = H * (0.06 + hash(n * 17) * 0.22) + u * H * 0.1;
      c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - W * 0.07, sy - H * 0.035); c.stroke();
    }
    if (kind === 'ville' || kind === 'usine') {
      const x = W * 0.74, y = H * 0.25, r = S * 1.25, tint = kind === 'usine' ? '#ff9a3c' : '#ffe59a';
      glow(x, y, r * (3 + pulse * 0.4), tint, 0.5); disc(x, y, r, tint);
      c.fillStyle = str(col[0], 0.28); for (const [a, b, q] of [[-0.3, -0.2, 0.22], [0.35, 0.15, 0.16], [-0.1, 0.45, 0.12]]) disc(x + a * r, y + b * r, q * r, c.fillStyle);
    }
    if (kind === 'ville' && !lite) for (const [px, ph] of [[0.22, 0], [0.62, 2.4]]) { const a = Math.sin(t * 0.45 + ph) * 0.5, bx = W * px; c.fillStyle = str(acc, 0.055);
      c.beginPath(); c.moveTo(bx, Math.min(H, Y(0))); c.lineTo(bx + Math.sin(a - 0.08) * H, Y(0) - H); c.lineTo(bx + Math.sin(a + 0.08) * H, Y(0) - H); c.fill(); }
  }
  /* neige : un seul tracé par image, pour ne rien coûter */
  function snow(t) {
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath();
    for (let i = 0; i < (lite ? 24 : 55); i++) {
      const span = W + 40, x = ((hash(i * 3) * span + Math.sin(t * 0.8 + i) * 18 - cam.x * S * (0.1 + hash(i) * 0.2)) % span + span) % span - 20;
      const y = ((hash(i * 7) + t * (0.05 + hash(i + 2) * 0.07)) % 1) * H, r = 1 + hash(i * 11) * 2;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
    }
    c.fill();
  }
  /* sapins et guirlandes du niveau de Noël */
  function firs(t, base) {
    const w = S * 5, off = (cam.x * S * 0.35) % w, first = Math.floor(cam.x * S * 0.35 / w);
    for (let i = -1; i * w - off < W + w; i++) {
      const x = i * w - off, n = first + i, h = S * (2 + hash(n) * 1.4);
      c.fillStyle = '#0b3a2c'; c.beginPath(); for (const [k, q] of [[0, 0.5], [0.28, 0.4], [0.54, 0.3]]) { c.moveTo(x - h * q, base - h * k); c.lineTo(x, base - h * (k + 0.46)); c.lineTo(x + h * q, base - h * k); } c.fill();
      ['#ff4d6d', '#ffd23f', '#3ef0ff'].forEach((col2, j) => disc(x + Math.sin(n * 5 + j * 2.1) * h * 0.2, base - h * (0.12 + j * 0.24), (Math.floor(t * 3) + j + n) % 3 ? 2.5 : 4, col2));
      bolt(c, x, base - h - 4, 7, '#ffd23f');
    }
  }

  /* pluie et éclairs du secteur Orage */
  function storm(t, calm) {
    c.strokeStyle = 'rgba(191,228,255,.28)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < (lite ? 30 : 70); i++) { const u = (hash(i) + t * (1.1 + hash(i + 5) * 0.5)) % 1, x = (hash(i * 3) * W * 1.3 - cam.x * S * 0.6 % (W * 1.3) + W * 1.3) % (W * 1.3) - u * S * 2, y = u * H; c.moveTo(x, y); c.lineTo(x - S * 0.16, y + S * 0.7); }
    c.stroke();
    const k = Math.floor(t / 3.2), u = t / 3.2 - k;
    if (u < 0.07 && !calm) { let x = hash(k) * W, y = 0; c.strokeStyle = `rgba(230,244,255,${1 - u / 0.07})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 7; i++) { x += (hash(k * 9 + i) - 0.5) * S * 2; y += H * 0.08; c.lineTo(x, y); } c.stroke(); }
  }
  /* coupure de courant : on n'éclaire qu'autour et devant le héros, le décor revient sur le temps fort */
  function blackout(level, p, pulse, calm) {
    let k = 0;
    for (const [a, b] of level.darks || []) k = Math.max(k, Math.min(1, (p.x - a + 4) / 3, (b - p.x) / 3));
    if (k <= 0) return;
    const x = X(p.x + 4.5), y = Y(p.y + 1), g = c.createRadialGradient(x, y, S * 4, x, y, S * 10), al = k * (calm ? 0.7 : 0.94 - pulse * 0.3);
    g.addColorStop(0, 'rgba(2,3,12,0)'); g.addColorStop(1, `rgba(2,3,12,${al})`); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
  }

  const skyCv = document.createElement('canvas'); let skyKey = '';
  function background(pulse, t, deco) {
    const [top, bot, , acc] = col;
    const key = String(coarse(top)) + coarse(bot) + H;
    if (key !== skyKey) { skyKey = key; skyCv.width = 1; skyCv.height = 256; const q = skyCv.getContext('2d'), g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, str(top)); g.addColorStop(1, str(bot)); q.fillStyle = g; q.fillRect(0, 0, 1, 256); }
    c.drawImage(skyCv, 0, 0, W, H);
    /* losanges lointains */
    for (let layer = lite ? 2 : 0; layer < 2; layer++) {
      const sp = layer ? 0.22 : 0.09, step = layer ? 260 : 190, off = (cam.x * S * sp) % step, first = Math.floor(cam.x * S * sp / step);
      for (let i = -1; i * step - off < W + step; i++) {
        const n = first + i, h = Math.abs(Math.sin(n * 12.9 + layer * 4.1) * 43758) % 1;
        const x = i * step - off, y = H * (0.16 + h * 0.46) + (layer ? Math.sin(t * 0.7 + n) * 8 : 0), r = (layer ? 34 : 70) * (0.55 + h) * (1 + pulse * 0.06);
        c.save(); c.translate(x, y); c.rotate(Math.PI / 4 + (layer ? t * 0.08 * (n % 2 ? 1 : -1) : 0));
        c.fillStyle = str(acc, layer ? 0.07 : 0.045); c.fillRect(-r, -r, r * 2, r * 2);
        c.strokeStyle = str(acc, layer ? 0.2 : 0.1); c.lineWidth = 2; c.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
        c.restore();
      }
    }
    if (lite < 2) sky(deco, pulse, t);
    /* égaliseur à l'horizon : la signature Voltige */
    const bw = Math.max(14, S * 0.55), off = (cam.x * S * 0.4) % bw, first = Math.floor(cam.x * S * 0.4 / bw);
    const base = Math.min(H, Y(0));
    c.fillStyle = str(acc, 0.13); c.beginPath();
    for (let i = 0; i * bw - off < W; i++) {
      const n = first + i, h = (0.35 + 0.65 * Math.abs(Math.sin(n * 0.71) * Math.cos(n * 0.23))) * H * 0.2 * (1 + pulse * (n % 3 ? 0.18 : 0.5));
      c.rect(i * bw - off, base - h, bw - 3, h);
    }
    c.fill();
  }

  /* écran retourné : mir va de 1 à -1 ; les textes sont remis à l'endroit */
  let mir = 1;
  function words(text, x, y, outline) {
    if (mir < 0) { c.save(); c.translate(x, 0); c.scale(-1, 1); x = 0; }
    if (outline) c.strokeText(text, x, y);
    c.fillText(text, x, y);
    if (mir < 0) c.restore();
  }
  const hash = n => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
  /* les rayons s'annoncent en pointillés avant de s'allumer */
  function laser(o, p, t) {
    const x = X(o.x), y = Y(o.y + o.h), w = o.w * S, h = o.h * S, d = o.x - p.x;
    if (d > 9) {
      c.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(t * 12)); c.setLineDash([7, 6]); c.strokeStyle = '#ff3b4e'; c.lineWidth = 2; c.strokeRect(x, y, w, h); c.setLineDash([]);
      c.fillStyle = '#ff3b4e'; c.font = `700 ${S * 0.55}px 'Chakra Petch', sans-serif`; c.textAlign = 'center'; if (d < 24) words('!', x + Math.min(w / 2, S), y - S * 0.2); c.globalAlpha = 1; return; }
    c.fillStyle = 'rgba(255,59,78,.35)'; c.fillRect(x - 3, y - h * 0.5, w + 6, h * 2);
    c.fillStyle = '#ff3b4e'; c.fillRect(x, y, w, h); c.fillStyle = '#fff'; c.fillRect(x, y + h * 0.32 + Math.sin(t * 40) * 1.5, w, h * 0.3);
    c.fillStyle = '#0b0b24'; for (const ex of [x, x + w]) { c.fillRect(ex - 5, y - 4, 10, h + 8); disc(ex, y + h / 2, 3, '#ffd23f'); }
  }
  function bossShape(g, r, k, firing, eye, pulse) {
    const dot = (x, y, rad, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); };
    const poly = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * r, b * r)); g.closePath(); g.fill(); g.strokeStyle = k; g.lineWidth = 3; g.stroke(); };
    for (const d of [-1, 1]) { g.strokeStyle = k; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(d * r * 0.5, -r * 0.7); g.lineTo(d * r * 1.05, -r * (firing ? 1.5 : 1.15)); g.stroke(); dot(d * r * 1.05, -r * (firing ? 1.5 : 1.15), r * 0.16, firing ? '#fff' : k); }
    poly([[-0.62, -1], [0.62, -1], [1.05, -0.35], [0.9, 0.6], [0.4, 1], [-0.4, 1], [-0.9, 0.6], [-1.05, -0.35]], '#14102e');
    poly([[-0.8, -0.52], [0.8, -0.52], [0.66, 0.08], [-0.66, 0.08]], '#05040f');
    dot(-r * 0.18, eye * r * 0.3 - r * 0.2, r * (0.23 + pulse * 0.04), '#ff3b4e'); dot(-r * 0.24, eye * r * 0.3 - r * 0.22, r * 0.09, '#fff');
    poly([[-0.7, -0.66], [0.05, -0.4], [0.7, -0.66], [0.7, -0.52], [0.05, -0.3], [-0.7, -0.52]], k);
    poly([[-0.56, 0.35], [-0.34, 0.6], [-0.12, 0.35], [0.1, 0.6], [0.32, 0.35], [0.56, 0.6], [0.56, 0.75], [-0.56, 0.75]], '#05040f');
    if (firing) { g.globalAlpha = 0.5; dot(-r * 0.18, -r * 0.2, r * 0.55, '#ff3b4e'); }
  }
  const BOSS_TINT = ['#3ef0ff', '#ff8a2b', '#ff4d6d', '#bfe4ff'];
  /* le Disjoncteur flotte en haut à droite, derrière le parcours */
  function boss(level, p, t, pulse) {
    const r = S * (1.45 + level.boss * 0.15), end = Math.max(0, (p.x / level.length - 0.95) * 20);
    const firing = level.objs.some(o => o.t === 'laser' && o.x - p.x > 7 && o.x - p.x < 11);
    c.save(); c.translate(W - r * 1.8 + (end ? Math.sin(t * 60) * end * 9 : 0), H * 0.27 + Math.sin(t * 2.2) * S * 0.45 + end * end * H * 0.5); c.rotate(end * 0.5);
    c.globalAlpha = 0.93;
    bossShape(c, r, BOSS_TINT[level.boss - 1], firing, Math.max(-0.35, Math.min(0.1, -0.35 + p.y * 0.05)), pulse);
    c.restore(); c.globalAlpha = 1;
  }

  /* téléporteur : un anneau à l'entrée, un autre à la sortie */
  function tele(o, t) {
    const x = X(o.x + 0.5);
    for (const [y, color] of [[0.9, '#ff8a2b'], [o.y + 0.5, '#3ef0ff']]) {
      for (let i = 0; i < 2; i++) { c.strokeStyle = i ? '#fff' : color; c.lineWidth = i ? 2 : S * 0.18; c.beginPath(); c.ellipse(x, Y(y), S * (0.42 - i * 0.14), S * (0.95 - i * 0.25), 0, t * 5 + i * 3, t * 5 + i * 3 + 5); c.stroke(); }
    }
    c.setLineDash([3, 8]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y(1.9)); c.lineTo(x, Y(o.y - 0.4)); c.stroke(); c.setLineDash([]);
  }

  /* couleurs arrondies : les images préparées ne sont repeintes que lorsque la teinte change vraiment */
  /* calé sur un pixel de l'écran : la recopie se fait sans rééchantillonnage */
  const snap = v => Math.round(v * dpr) / dpr;
  const coarse = a => a.map(v => v & ~7);
  function offscreen(cache, w, h) {
    cache.width = Math.ceil(w * dpr); cache.height = Math.ceil(h * dpr);
    const q = cache.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); return q;
  }
  const towns = new Map();
  function townArt(pal) {
    const gr = coarse(pal[2]), acc = coarse(pal[3]), N = 14, step = S * 2.4, bw = S * 1.9, w = N * step, h = H * 0.44 + S;
    const key = [gr, acc, S, H, dpr].join();
    let cv = towns.get(key);
    if (!cv) {
      if (towns.size > 7) towns.delete(towns.keys().next().value);
      cv = document.createElement('canvas'); towns.set(key, cv); const q = offscreen(cv, w, h);
      for (let n = 0; n < N; n++) {
        const u = hash(n + step), x = n * step, bh = H * (0.14 + u * 0.3), top = h - bh;
        q.fillStyle = str(gr, 0.55); q.fillRect(x, top, bw, bh); q.fillStyle = str(acc, 0.55);
        for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) if (hash(n * 31 + j * 7 + k) > 0.62) q.fillRect(x + S * (0.28 + k * 0.52), top + S * (0.3 + j * 0.55), S * 0.2, S * 0.26);
        if (u > 0.6) { q.fillRect(x + bw / 2 - 1, top - S * 0.7, 2, S * 0.7); q.beginPath(); q.arc(x + bw / 2, top - S * 0.7, 4, 0, TAU); q.fill(); }
      }
    }
    return { cv, w, h };
  }
  function skyline(base) {
    const layers = fade < 1 ? [[prior, 1 - fade], [goal, fade]] : [[goal, 1]];
    for (const [pal, al] of layers) {
      const { cv, w, h } = townArt(pal), cw = cv.width / dpr, ch = cv.height / dpr;
      /* deuxième rangée d'immeubles, au loin, pour la profondeur */
      if (!lite) { c.globalAlpha = al * 0.4; for (let x = -((cam.x * S * 0.07 + w * 0.43) % (w * 0.62)); x < W; x += w * 0.62) c.drawImage(cv, snap(x), snap(base - h * 0.62 - S * 1.7), cw * 0.62, ch * 0.62); }
      c.globalAlpha = al; for (let x = -((cam.x * S * 0.16) % w); x < W; x += w) c.drawImage(cv, snap(x), snap(base - h), cw, ch);
    }
    c.globalAlpha = 1;
  }

  function scenery(kind, pulse, t) {
    const [top, , gr, acc] = col, base = Math.min(H, Y(0));
    const row = (sp, w, f) => { const off = (cam.x * S * sp) % w, first = Math.floor(cam.x * S * sp / w); for (let i = -1; i * w - off < W + w; i++) f(i * w - off, first + i, hash(first + i + w)); };
    if (kind === 'ville' || kind === 'orage' || kind === 'noel') {
      skyline(base);
    } else if (kind === 'usine') {
      row(0.14, S * 5.5, (x, n, h) => { c.fillStyle = str(gr, 0.6); const bh = H * (0.2 + h * 0.24); c.fillRect(x, base - bh, S * 0.9, bh); c.fillRect(x + S * 1.3, base - bh * 0.6, S * 2.6, bh * 0.6); c.fillStyle = str(acc, 0.5); c.fillRect(x, base - bh, S * 0.9, S * 0.2);
        for (let k = 0; k < 3; k++) { const u = (t * 0.25 + k / 3 + h) % 1; c.globalAlpha = (1 - u) * 0.16; disc(x + S * 0.45 + u * S * 1.4, base - bh - u * S * 2.2, S * (0.3 + u * 0.6), '#fff'); } c.globalAlpha = 1; });
      row(0.3, S * 8, (x, n, h) => { const r = S * (1.2 + h), y = H * (0.22 + hash(n * 3) * 0.3); c.save(); c.translate(x, y); c.rotate(t * (n % 2 ? 0.4 : -0.4)); c.strokeStyle = str(acc, 0.16); c.lineWidth = r * 0.22; c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke(); c.fillStyle = str(acc, 0.16); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.fillRect(-r * 0.12, -r, r * 0.24, r * 0.24); } c.restore(); });
      for (let i = 0; i < 14; i++) { const u = (t * (0.08 + hash(i) * 0.12) + hash(i * 5)) % 1; c.fillStyle = str(acc, (1 - u) * 0.8); c.fillRect((hash(i * 9) * W * 1.4 - cam.x * S * 0.5 % (W * 1.4) + W * 1.4) % (W * 1.4), base - u * H * 0.8, 3, 3); }
    } else {
      row(0.12, S * 9, (x, n, h) => { const y = H * (0.34 + h * 0.18); c.strokeStyle = str(acc, 0.2); for (let k = 1; k < 4; k++) { c.lineWidth = k === 2 ? 5 : 2; c.beginPath(); c.arc(x, y, S * k * (0.8 + pulse * 0.07), t * (k % 2 ? 0.6 : -0.6) + k, t * (k % 2 ? 0.6 : -0.6) + k + 4.6); c.stroke(); } disc(x, y, S * (0.22 + pulse * 0.16), str(acc, 0.45)); });
      row(0.26, S * 3, (x, n) => { c.strokeStyle = str(acc, 0.1); c.lineWidth = 2; const y = base - S * (1.2 + (n % 2) * 0.9); c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(x + Math.cos(k * TAU / 6) * S, y + Math.sin(k * TAU / 6) * S); c.stroke(); });
    }
    if (kind === 'noel') firs(t, base);
    /* câbles et lampes au premier plan haut */
    row(0.7, S * 7, (x, n, h) => { const d = S * (0.8 + h * 1.4); c.strokeStyle = str(top, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(x, -5); c.lineTo(x, d); c.stroke(); c.fillStyle = str(acc, 0.18 + pulse * 0.2); disc(x, d, S * 0.3, c.fillStyle); disc(x, d, S * 0.11, str(acc, 0.9)); });
  }

  /* bande dégradée réutilisée tant que la couleur ne change pas : 0 = trait du sol, 1 = lueur de bord */
  const strips = [{ key: '' }, { key: '' }];
  function strip(kind, acc) {
    const s = strips[kind], v = acc.map(n => n & ~7), key = v.join();
    if (s.key !== key) { s.key = key; const cv2 = s.cv || (s.cv = document.createElement('canvas')); cv2.width = 128; cv2.height = 1; const q = cv2.getContext('2d'); q.clearRect(0, 0, 128, 1);
      const g = q.createLinearGradient(0, 0, 128, 0);
      if (kind) { g.addColorStop(0, str(v, 1)); g.addColorStop(1, str(v, 0)); } else { g.addColorStop(0, str(v, 0)); g.addColorStop(0.5, str(v, 1)); g.addColorStop(1, str(v, 0)); }
      q.fillStyle = g; q.fillRect(0, 0, 128, 1); }
    return s.cv;
  }

  function ground(p, pulse) {
    const [, , gr, acc] = col;
    const bands = [{ y: 0, dir: 1 }]; if (p.ceil) bands.push({ y: p.ceil, dir: -1 });
    for (const b of bands) {
      const sy = Y(b.y), h = b.dir > 0 ? H - sy : sy;
      if (h <= 0) continue;
      c.fillStyle = str(gr); c.fillRect(0, b.dir > 0 ? sy : 0, W, h);
      const step = S * 3, off = (cam.x * S) % step;
      c.strokeStyle = str(acc, 0.14); c.lineWidth = 2;
      for (let x = -off - step; x < W + step; x += step) c.strokeRect(x + 4, b.dir > 0 ? sy + 6 : sy - step - 6 + 8, step - 8, step - 8);
      const line = strip(0, acc);
      c.drawImage(line, 0, sy - 1.5, W, 3);
      c.globalAlpha = 0.18 + pulse * 0.25; c.drawImage(line, 0, sy - (b.dir > 0 ? 7 : 0), W, 7); c.globalAlpha = 1;
    }
  }

  const sprites = new Map(); let spriteKey = '', art = '';
  function sprite(id, w, h, paint) {
    let s = sprites.get(id);
    if (!s) { if (sprites.size > 120) sprites.clear(); s = document.createElement('canvas'); paint(offscreen(s, w, h)); sprites.set(id, s); }
    return s;
  }
  function freshSprites() { const key = [S, dpr].join(); if (key !== spriteKey) { spriteKey = key; sprites.clear(); } art = coarse(goal[2]).join() + coarse(goal[3]).join(); }
  function block(o) {
    const x = X(o.x), y = Y(o.y + o.h), w = o.w * S, h = o.h * S;
    if (w > 900 || h > 700) return paintBlock(c, o, x, y, w, h);

    const im = sprite(art + 'b' + o.w + 'x' + o.h, w + 1, h + 1, q => paintBlock(q, o, 0, 0, w, h));
    c.drawImage(im, snap(x), snap(y), im.width / dpr, im.height / dpr);
  }
  function paintBlock(c, o, x, y, w, h) {
    const gr = coarse(goal[2]), acc = coarse(goal[3]);
    c.fillStyle = str(gr); c.fillRect(x, y, w + 0.6, h);
    c.fillStyle = str(acc, 0.13); c.fillRect(x, y, w, Math.min(h, S * 0.34));
    if (o.h >= 1 && o.w >= 1) { c.strokeStyle = str(acc, 0.24); c.lineWidth = 1.5;
      const nx = Math.round(o.w), ny = Math.min(Math.floor(o.h), 8);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) c.strokeRect(x + i * S + S * 0.2, y + j * S + S * 0.2, S * 0.6, S * 0.6); }
    c.strokeStyle = str(acc, 0.95); c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  function spike(o) {
    const h = (o.half ? 0.45 : 0.95) * S, pad = 3;
    const im = sprite(art + 's' + !!o.half + !!o.down, S + pad * 2, h + pad * 2, q => paintSpike(q, o.down, pad, o.down ? pad : pad + h, o.down ? pad + h : pad));
    c.drawImage(im, snap(X(o.x) - pad), snap(o.down ? Y(o.y + 1) - pad : Y(o.y) - h - pad), im.width / dpr, im.height / dpr);
  }
  function paintSpike(c, down, x, base, tip) {
    const gr = coarse(goal[2]), acc = coarse(goal[3]);
    c.beginPath(); c.moveTo(x + S * 0.04, base); c.lineTo(x + S / 2, tip); c.lineTo(x + S * 0.96, base); c.closePath();
    c.fillStyle = str(gr); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(x + S * 0.3, base); c.lineTo(x + S / 2, base + (tip - base) * 0.5); c.lineTo(x + S * 0.7, base); c.fillStyle = str(acc, 0.55); c.fill();
  }
  function saw(o, t) {
    const [, , gr, acc] = col, r = o.r * S;
    const [ox, oy] = VT.at(o, o.clock);
    if (o.move) { c.strokeStyle = str(acc, 0.35); c.setLineDash([4, 7]); c.lineWidth = 2; c.beginPath(); c.moveTo(X(o.x), Y(o.y - o.move.a)); c.lineTo(X(o.x), Y(o.y + o.move.a)); c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(X(ox), Y(oy)); c.rotate(t * 4);
    c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = i % 2 ? r * 0.76 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath();
    c.fillStyle = str(gr); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.45, 0, TAU); c.strokeStyle = str(acc); c.lineWidth = r * 0.12; c.stroke();
    c.fillStyle = str(acc); c.fillRect(-r * 0.08, -r * 0.4, r * 0.16, r * 0.8); c.restore();
  }
  const KC = { jaune: '#ffd23f', rose: '#ff6bd6', rouge: '#ff3b4e', bleu: '#35c8ff', vert: '#4dff88', noir: '#111', dash: '#8dff3b' };
  function disc(x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function orb(o, pulse) {
    const x = X(o.x + 0.5), y = Y(o.y + 0.5), k = KC[o.k];
    if (o.k !== 'noir') glow(x, y, S * (1.2 + pulse * 0.4), k, 0.55);
    c.globalAlpha = 0.22; disc(x, y, S * (0.72 + pulse * 0.14), k); c.globalAlpha = 1;
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, S * 0.43, 0, TAU); c.stroke();
    if (o.k === 'dash') { disc(x, y, S * 0.32, '#0b0b24'); c.fillStyle = k; for (const d of [-0.2, 0.06]) { c.beginPath(); c.moveTo(x + S * d, y - S * 0.2); c.lineTo(x + S * (d + 0.2), y); c.lineTo(x + S * d, y + S * 0.2); c.fill(); } return; }
    disc(x, y, S * 0.3, k); disc(x - S * 0.09, y - S * 0.09, S * 0.07, '#fff');
  }
  function pad(o, t) {
    const x = X(o.x + 0.5), base = o.down ? Y(o.y + 1) : Y(o.y), d = o.down ? 1 : -1;
    glow(x, base, S * 1.1, KC[o.k], 0.6);
    c.fillStyle = KC[o.k];
    c.beginPath(); c.ellipse(x, base, S * 0.45, S * 0.2, 0, o.down ? 0 : Math.PI, o.down ? Math.PI : TAU); c.fill();
    for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.globalAlpha = 1 - u; c.fillRect(x - S * 0.3 + i * S * 0.27, base + d * (0.25 + u * 0.9) * S, 3, 6); }
    c.globalAlpha = 1;
  }
  const PC = { miroir: '#c9f7ff', endroit: '#ffb3d0', cube: '#4dff88', ship: '#ff6bd6', ball: '#ff5a3d', ufo: '#ffb52e', wave: '#35c8ff', robot: '#e9edf5', spider: '#a86bff', swing: '#ffd23f', 'gravite-inv': '#ffd23f', gravite: '#35c8ff', mini: '#ff6bd6', grand: '#4dff88', duo: '#ffb52e', solo: '#4dff88', v0: '#ffb52e', v1: '#35c8ff', v2: '#4dff88', v3: '#ff6bd6', v4: '#ff3b4e' };
  const PN = { miroir: 'MIROIR', endroit: 'ENDROIT', cube: 'CUBE', ship: 'JET', ball: 'BILLE', ufo: 'DRONE', wave: 'ONDE', robot: 'ROBOT', spider: 'ARAIGNÉE', swing: 'BALANCIER', 'gravite-inv': 'GRAVITÉ ↑', gravite: 'GRAVITÉ ↓', mini: 'MINI', grand: 'NORMAL', duo: 'DUO', solo: 'SOLO', v0: 'LENT', v1: '×1', v2: '×2', v3: '×3', v4: '×4' };
  function portal(o, p, t, front) {
    const k = PC[o.k], x = X(o.x + 0.5);
    const cy = Y(o.ceil ? Math.min(o.ceil / 2, Math.max(2.2, p.y + 0.5)) : Math.max(1.8, Math.min(p.y + 0.5, o.y + 8)));
    const rx = S * 0.6, ry = S * 1.7;
    if (!front) glow(x, cy, S * 2.6, k, 0.45);
    c.lineWidth = S * 0.2; c.strokeStyle = k;
    c.beginPath(); c.ellipse(x, cy, rx, ry, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(x, cy, rx * 0.66, ry * 0.82, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); c.stroke();
    if (!front) { c.globalAlpha = 0.2; c.fillStyle = k; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; c.fillStyle = '#fff'; c.globalAlpha = u; c.fillRect(x - (1 - u) * S * 1.6, cy + Math.sin(i * 2.4) * ry * 0.7 * (1 - u * 0.6), 4, 4); } c.globalAlpha = 1; }
    else { c.fillStyle = '#fff'; c.font = `700 ${Math.max(10, S * 0.3)}px Outfit, sans-serif`; c.textAlign = 'center'; words(PN[o.k], x, cy - ry - S * 0.25); }
  }
  function coin(o, t, got) {
    const x = X(o.x + 0.5), y = Y(o.y + 0.5 + Math.sin(t * 3 + o.n) * 0.08);
    if (!got) glow(x, y, S * 1.3, '#ffd23f', 0.6);
    c.save(); c.translate(x, y); c.scale(Math.max(0.2, Math.abs(Math.cos(t * 2.2))), 1); c.globalAlpha = got ? 0.15 : 1;
    disc(0, 0, S * 0.48, '#ffd23f'); disc(0, 0, S * 0.34, '#b97800'); bolt(c, 0, 0, S * 0.3, '#fff3b0');
    c.restore(); c.globalAlpha = 1;
  }
  function bolt(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath();
    [[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.25, 1], [0.6, -0.2], [0.05, -0.2]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * r, y + b * r));
    g.closePath(); g.fill();
  }

  /* ---------- héros : 16 visages, dessinés dans un carré centré de côté n ---------- */
  function face(g, id, n, c1, c2) {
    const h = n / 2, R = (x, y, w, hh, col2) => { g.fillStyle = col2 || c2; g.fillRect(x * n, y * n, w * n, hh * n); };
    const D = (x, y, r, col2) => { g.fillStyle = col2 || c2; g.beginPath(); g.arc(x * n, y * n, r * n, 0, TAU); g.fill(); };
    const P = (pts, col2) => { g.fillStyle = col2 || c2; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * n, y * n)); g.closePath(); g.fill(); };
    g.fillStyle = c1; g.fillRect(-h, -h, n, n);
    const k = '#0b0b24';
    switch (id) {
      case 0: R(-0.34, -0.22, 0.68, 0.24, k); R(-0.24, -0.17, 0.13, 0.14); R(0.11, -0.17, 0.13, 0.14); bolt(g, 0, 0.26 * n, 0.2 * n, c2); break;
      case 1: bolt(g, 0, 0, 0.42 * n, c2); break;
      case 2: D(0, 0, 0.3, k); D(0, 0, 0.2); D(0.05, -0.05, 0.07, '#fff'); break;
      case 3: R(-0.3, -0.25, 0.2, 0.2, k); R(0.1, -0.25, 0.2, 0.2, k); R(-0.3, 0.12, 0.6, 0.16, k); R(-0.18, 0.12, 0.1, 0.08); R(0.08, 0.12, 0.1, 0.08); break;
      case 4: P([[-0.5, 0.5], [0, -0.3], [0.5, 0.5]]); D(0, 0.16, 0.1, k); break;
      case 5: P([[0, -0.38], [0.38, 0], [0, 0.38], [-0.38, 0]]); P([[0, -0.18], [0.18, 0], [0, 0.18], [-0.18, 0]], k); break;
      case 6: P([[-0.34, -0.26], [-0.06, -0.12], [-0.3, -0.02]], k); P([[0.34, -0.26], [0.06, -0.12], [0.3, -0.02]], k); P([[-0.3, 0.14], [-0.15, 0.3], [0, 0.14], [0.15, 0.3], [0.3, 0.14]], k); break;
      case 7: for (let i = -2; i < 3; i++) R(i * 0.18 - 0.05, -0.5 + Math.abs(i) * 0.12, 0.1, 1 - Math.abs(i) * 0.24); break;
      case 8: D(0, -0.04, 0.3, k); D(-0.11, -0.07, 0.07); D(0.11, -0.07, 0.07); R(-0.14, 0.18, 0.28, 0.16, k); break;
      case 9: R(-0.5, -0.14, 1, 0.3, k); D(-0.18, 0.01, 0.09); D(0.18, 0.01, 0.09); R(-0.5, -0.3, 1, 0.07); R(-0.5, 0.25, 1, 0.07); break;
      case 10: P([[0, -0.36], [0.1, -0.1], [0.38, -0.1], [0.16, 0.08], [0.24, 0.36], [0, 0.18], [-0.24, 0.36], [-0.16, 0.08], [-0.38, -0.1], [-0.1, -0.1]]); break;
      case 11: R(-0.36, -0.36, 0.3, 0.3); R(0.06, 0.06, 0.3, 0.3); R(0.06, -0.36, 0.3, 0.3, k); R(-0.36, 0.06, 0.3, 0.3, k); break;
      case 12: P([[-0.5, -0.5], [-0.14, -0.5], [-0.34, -0.14]]); P([[0.5, -0.5], [0.14, -0.5], [0.34, -0.14]]); R(-0.26, -0.06, 0.15, 0.15, k); R(0.11, -0.06, 0.15, 0.15, k); R(-0.1, 0.24, 0.2, 0.06, k); break;
      case 13: g.strokeStyle = c2; g.lineWidth = n * 0.09; for (const r of [0.12, 0.3]) { g.beginPath(); g.arc(0, 0, r * n, 0.3, 5.3); g.stroke(); } break;
      case 14: P([[-0.36, -0.1], [-0.3, -0.38], [-0.13, -0.2], [0, -0.42], [0.13, -0.2], [0.3, -0.38], [0.36, -0.1]]); R(-0.28, 0.04, 0.14, 0.12, k); R(0.14, 0.04, 0.14, 0.12, k); R(-0.2, 0.28, 0.4, 0.08, k); break;
      case 16: R(-0.5, -0.5, 1, 0.34); R(-0.3, -0.04, 0.18, 0.1, k); R(0.12, -0.04, 0.18, 0.1, k); R(-0.2, 0.24, 0.4, 0.07, k); break;
      case 17: P([[-0.5, 0.1], [-0.2, -0.3], [0, 0.02], [0.2, -0.3], [0.5, 0.1], [0.5, 0.26], [0.2, -0.1], [0, 0.22], [-0.2, -0.1], [-0.5, 0.26]]); break;
      case 18: D(0, 0, 0.34, k); g.strokeStyle = c2; g.lineWidth = n * 0.07; g.beginPath(); g.ellipse(0, 0, n * 0.44, n * 0.16, -0.5, 0, TAU); g.stroke(); D(0, 0, 0.13); break;
      case 19: bolt(g, -0.2 * n, -0.04 * n, 0.3 * n, c2); bolt(g, 0.2 * n, -0.04 * n, 0.3 * n, c2); R(-0.3, 0.33, 0.6, 0.07, k); break;
      case 15: D(-0.17, -0.1, 0.13, '#fff'); D(0.17, -0.1, 0.13, '#fff'); D(-0.14, -0.1, 0.06, k); D(0.2, -0.1, 0.06, k); g.strokeStyle = k; g.lineWidth = n * 0.07; g.beginPath(); g.arc(0, 0.08 * n, 0.2 * n, 0.3, Math.PI - 0.3); g.stroke(); break;
      case 20: R(-0.28, -0.04, 0.16, 0.16, k); R(0.12, -0.04, 0.16, 0.16, k); R(-0.18, 0.24, 0.36, 0.07, k);
        P([[-0.46, -0.2], [0.02, -0.56], [0.46, -0.2]], '#e02842'); R(-0.5, -0.24, 1, 0.12, '#fff'); D(0.08, -0.52, 0.09, '#fff'); break;
      default: break;
    }
    g.strokeStyle = k; g.lineWidth = n * 0.09; g.strokeRect(-h, -h, n, n);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = n * 0.035; g.strokeRect(-h + n * 0.07, -h + n * 0.07, n * 0.86, n * 0.86);
  }

  function hero(p, look, rot, t, squash) {
    const s = VT.size(p), n = s * S, x = X(p.x + s / 2), y = Y(p.y + s / 2), [c1, c2, id] = [look.c1, look.c2, look.icon];
    c.save(); c.translate(x, y);
    if (squash > 0) { const d = p.g * n / 2; c.translate(0, d); c.scale(1 + squash, 1 - squash); c.translate(0, -d); }
    const k = '#0b0b24', line = () => { c.strokeStyle = k; c.lineWidth = n * 0.07; c.stroke(); };
    const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * n, b * n)); c.closePath(); c.fill(); line(); };
    const mini = (size_, dx, dy) => { c.save(); c.translate(dx * n, dy * n); face(c, id, n * size_, c1, c2); c.restore(); };
    switch (p.mode) {
      case 'ship':
        c.scale(1, p.g); c.rotate(-Math.atan2(p.vy * p.g, VT.SPEEDS[p.speed]) * 0.8);
        mini(0.56, 0, -0.22);
        poly([[-0.62, -0.02], [-0.25, 0.08], [0.3, 0.02], [0.75, 0.2], [0.35, 0.48], [-0.5, 0.48]], c2);
        poly([[-0.4, 0.22], [0.2, 0.22], [0.05, 0.36], [-0.4, 0.36]], c1);
        if (p.held) poly([[-0.55, 0.1], [-1.05 - Math.random() * 0.3, 0.26], [-0.55, 0.42]], '#ffd23f');
        break;
      case 'ball':
        c.rotate(rot);
        c.fillStyle = c1; c.beginPath(); c.arc(0, 0, n / 2, 0, TAU); c.fill(); line();
        for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poly([[0, -0.46], [0.16, -0.24], [-0.16, -0.24]], c2); }
        c.fillStyle = k; c.beginPath(); c.arc(0, 0, n * 0.17, 0, TAU); c.fill(); bolt(c, 0, 0, n * 0.14, c2);
        break;
      case 'ufo':
        c.scale(1, p.g); mini(0.5, 0, -0.16);
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(0, -0.05 * n, 0.46 * n, Math.PI, TAU); c.fill(); line();
        c.fillStyle = c2; c.beginPath(); c.ellipse(0, 0.18 * n, 0.72 * n, 0.24 * n, 0, 0, TAU); c.fill(); line();
        for (let i = -1; i < 2; i++) { c.fillStyle = c1; c.beginPath(); c.arc(i * 0.36 * n, 0.2 * n, 0.07 * n, 0, TAU); c.fill(); }
        break;
      case 'swing':
        c.rotate(p.vy * 0.04); mini(0.6, 0, 0.02);
        for (const d of [-1, 1]) poly([[d * 0.3, -0.14], [d * 0.82, -0.3 * p.g], [d * 0.62, 0.06], [d * 0.3, 0.14]], c2);
        c.fillStyle = k; c.fillRect(-n * 0.03, -n * 0.56, n * 0.06, n * 0.28); poly([[-0.34, -0.62], [0.34, -0.52], [0.34, -0.6], [-0.34, -0.54]], '#fff');
        break;
      case 'wave':
        c.rotate(-Math.atan2(p.vy, VT.SPEEDS[p.speed]));
        poly([[0.65, 0], [-0.5, -0.5], [-0.22, 0], [-0.5, 0.5]], c1); poly([[0.25, 0], [-0.25, -0.2], [-0.1, 0], [-0.25, 0.2]], c2);
        break;
      case 'robot': {
        c.scale(1, p.g); mini(0.64, 0, -0.18);
        const sw = p.ground ? Math.sin(t * 16) * 0.16 : 0.12;
        c.strokeStyle = c2; c.lineWidth = n * 0.14; c.lineJoin = 'round';
        for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.16 * n, 0.14 * n); c.lineTo((d * 0.2 + sw * d) * n, 0.3 * n); c.lineTo((d * 0.1 + sw * d) * n, 0.47 * n); c.lineTo((d * 0.3 + sw * d) * n, 0.47 * n); c.stroke(); }
        break; }
      case 'spider': {
        c.scale(1, p.g);
        const sw = p.ground ? Math.sin(t * 20) * 0.08 : 0;
        c.strokeStyle = c2; c.lineWidth = n * 0.09;
        for (const [a, b] of [[-0.62, sw], [-0.36, -sw], [0.36, sw], [0.62, -sw]]) { c.beginPath(); c.moveTo(a * 0.3 * n, 0); c.lineTo((a + b) * n, -0.02 * n); c.lineTo((a * 1.15 + b) * n, 0.48 * n); c.stroke(); }
        mini(0.6, 0, -0.04); break; }
      default:
        c.rotate(rot); face(c, id, n, c1, c2);
    }
    c.restore();
  }

  function drawTrail(look, kind, s, t) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    const n = trail.length;
    for (let i = 1; i < n; i++) {
      const a = trail[i - 1], b = trail[i], u = i / n, x = X(b.x), y = Y(b.y);
      c.globalAlpha = u * 0.85;
      const seg = (dy, color, w) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(X(a.x), Y(a.y) + dy); c.lineTo(x, y + dy); c.stroke(); };
      if (kind === 0) seg(0, look.c2, S * 0.32 * s * u);
      else if (kind === 1) { if (i % 3 === 0) { c.strokeStyle = look.c2; c.lineWidth = 3; c.beginPath(); c.moveTo(X(trail[i - 3].x), Y(trail[i - 3].y) + (i % 6 ? 1 : -1) * S * 0.2); c.lineTo(x, y + (i % 6 ? -1 : 1) * S * 0.2); c.stroke(); } }
      else if (kind === 2) { if (i % 5 === 0) disc(x, y, S * 0.17 * u * s, i % 10 ? look.c2 : look.c1); }
      else if (kind === 3) { if (i % 6 === 0) { const q = S * 0.36 * u * s; c.save(); c.translate(x, y); c.rotate(i * 0.2 + t * 4); c.fillStyle = look.c2; c.fillRect(-q / 2, -q / 2, q, q); c.restore(); } }
      else if (kind === 4) ['#ff4d6d', '#ffd23f', '#4dff88', '#3ef0ff', '#a86bff'].forEach((k, j) => seg((j - 2) * S * 0.1 * s, k, S * 0.1 * s));
      else { seg(-S * 0.25 * s, look.c2, 3); seg(S * 0.25 * s, look.c1, 3); }
    }
    c.globalAlpha = 1;
  }

  function draw(level, p, look, st, dt) {
    if (st.editor) { trail = []; parts = []; }
    const t = st.time, pulse = st.pulse;
    if (!p.dead && !st.editor) {
      cam.x = p.x - W / S * 0.3;
      const ty = target(p); cam.y += (ty - cam.y) * (1 - Math.exp(-dt * (p.ceil ? 6 : 3.5 + Math.min(4.5, Math.max(0, Math.abs(ty - cam.y) - 1.5) * 2.5))));
    }
    theme(level, p.x, dt);
    freshSprites();
    c.save();
    if (shake > 0) { c.translate((Math.random() - 0.5) * shake * 18, (Math.random() - 0.5) * shake * 18); shake = Math.max(0, shake - dt * 3); }
    const face_ = p.mirror && !st.editor ? -1 : 1;
    mir = st.calm || st.editor ? face_ : mir + Math.max(-dt * 7, Math.min(dt * 7, face_ - mir));
    if (mir !== 1) {
      if (Math.abs(mir) < 1) { c.fillStyle = '#0b0b24'; c.fillRect(-30, -30, W + 60, H + 60); }
      c.translate(W / 2, 0); c.scale(Math.abs(mir) < 0.04 ? 0.04 : mir, 1); c.translate(-W / 2, 0);
    }
    background(pulse, t, st.deco || 'ville');
    if (lite < 2) scenery(st.deco || 'ville', pulse, t);
    const x0 = cam.x - 3, x1 = cam.x + W / S + 3;
    const vis = level.objs.filter(o => o.x < x1 && o.x + (o.w || 2) > x0);
    if (level.boss && !st.editor) boss(level, p, t, pulse);
    if (st.deco === 'orage' && lite < 2) storm(t, st.calm);
    if ((st.snow || st.deco === 'noel') && st.deco !== 'orage' && !st.editor && lite < 2) snow(t);
    ground(p, pulse);
    c.textAlign = 'center'; c.font = `700 ${S * 0.56}px 'Chakra Petch', sans-serif`;
    for (const h of level.hints || []) if (h.x > x0 - 8 && h.x < x1 + 8) { c.lineWidth = 4; c.strokeStyle = 'rgba(11,11,36,.8)'; c.fillStyle = '#fff'; words(h.text, X(h.x + 2), Y(4.3), true); }
    for (const o of vis) { if (o.t === 'saw') o.clock = p.t; if (o.t === 'portal') portal(o, p, t, false); }
    for (const o of vis) {
      if (o.t === 'b') block(o); else if (o.t === 's') spike(o); else if (o.t === 'saw') saw(o, t); else if (o.t === 'laser') laser(o, p, t); else if (o.t === 'tp') tele(o, t);
      else if (o.t === 'orb') orb(o, pulse); else if (o.t === 'pad') pad(o, t);
      else if (o.t === 'coin') coin(o, t, p.coins & (1 << o.n) || st.owned & (1 << o.n));
      else if (o.t === 'end') { const x = X(o.x); const g = c.createLinearGradient(x - S * 4, 0, x, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(x - S * 4, 0, S * 8, H); }
    }
    if (st.attempt && X(3) > -W) { c.fillStyle = '#fff'; c.globalAlpha = 0.9; c.textAlign = 'left'; c.font = `700 ${S * 0.9}px Unbounded, sans-serif`; c.fillText('Essai ' + st.attempt, X(st.textX), H * 0.3); c.globalAlpha = 1; }
    for (const m of st.marks) { const x = X(m.x), y = Y(m.y); c.fillStyle = '#4dff88'; c.strokeStyle = '#06301a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - S * 0.4); c.lineTo(x + S * 0.25, y); c.lineTo(x, y + S * 0.4); c.lineTo(x - S * 0.25, y); c.closePath(); c.fill(); c.stroke(); }
    /* traînée */
    const s = VT.size(p);
    if (!p.dead && st.live && !st.editor) trail.push({ x: p.x + s * 0.2, y: p.y + s / 2, tp: p.fromY });
    while (trail.length && (trail[0].x < p.x - 9 || trail[0].x > p.x + 1 || trail.length > 90)) trail.shift();
    if (trail.length > 1) drawTrail(look, p.mode === 'wave' ? 0 : look.trail, s, t);
    for (const m of st.deaths || []) { const x = X(m.x), y = Y(m.y), q = S * 0.18; c.strokeStyle = 'rgba(255,77,109,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); c.stroke(); }
    if (st.ghost && !p.dead && Math.abs(st.ghost.x - p.x) < 24) {
      const n = S * 0.92, x = X(st.ghost.x + 0.5), y = Y(st.ghost.y + 0.5);
      c.globalAlpha = 0.3; c.fillStyle = '#fff'; c.fillRect(x - n / 2, y - n / 2, n, n); c.globalAlpha = 0.75; c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(x - n / 2, y - n / 2, n, n); c.setLineDash([]); c.globalAlpha = 1;
    }
    blackout(level, p, pulse, st.calm);
    if (!p.dead && !st.editor) {
      glow(X(p.x + s / 2), Y(p.y + s / 2), S * s * 1.6, look.c2, 0.4);
      if (!lite && st.live && p.speed >= 2 && p.mode === 'cube') for (let i = 3; i > 0; i--) { const q = trail[trail.length - 1 - i * 5]; if (!q) continue;
        c.globalAlpha = 0.2 - i * 0.045; hero({ ...p, x: q.x - s * 0.2, y: q.y - s / 2 }, look, st.rot - p.g * i * 0.25, t, 0); c.globalAlpha = 1; }
    }
    if (!p.dead) {
      const s = p.mini ? 0.6 : 1, low = p.g > 0 ? p.y : p.y + s;
      if (p.ground && wasAir && st.live && lite < 2) for (let i = 0; i < 9; i++) parts.push({ x: p.x + s * Math.random(), y: low, vx: (Math.random() - 0.7) * 5, vy: p.g * Math.random() * 3, l: 0.18 + Math.random() * 0.22, s: 0.07 + Math.random() * 0.1, color: look.c2 });
      wasAir = !p.ground;
      const high = Math.max(0, p.y);
      if (p.g > 0 && high < 4 && !lite) { c.save(); c.translate(X(p.x + s / 2), Y(0) + 4); c.scale(1, 0.22); glow(0, 0, S * (1.5 - high * 0.2), look.c1, 0.75 - high * 0.16); c.restore(); }
    }
    if (!p.dead) hero(p, look, st.rot, t, st.squash);
    if (!p.dead && p.twin) hero(p.twin, { c1: look.c2, c2: look.c1, icon: look.icon }, -st.rot, t, st.squash);
    for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.l += dt * 2.6; if (q.l >= 1) { rings.splice(i, 1); continue; }
      c.globalAlpha = 1 - q.l; c.strokeStyle = q.color; c.lineWidth = S * 0.25 * (1 - q.l) + 1; c.beginPath(); c.arc(X(q.x), Y(q.y), S * (0.4 + q.l * 3.2), 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
    for (const o of vis) if (o.t === 'portal') portal(o, p, t, true);
    if (st.live && p.ground && !p.dead && (p.mode === 'cube' || p.mode === 'robot' || p.mode === 'ball') && Math.random() < dt * 40)
      parts.push({ x: p.x, y: p.y + (p.g === 1 ? 0.08 : s - 0.08), vx: -2 - Math.random() * 3, vy: p.g * Math.random() * 3, l: 0.3, s: 0.12, color: look.c2 });
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.l -= dt; if (q.l <= 0) { parts.splice(i, 1); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      c.globalAlpha = Math.min(1, q.l * 3); c.fillStyle = q.color; c.fillRect(X(q.x), Y(q.y), q.s * S, q.s * S);
    }
    c.globalAlpha = 1;
    if (st.editor) {
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1;
      for (let gx = Math.floor(cam.x); X(gx) < W; gx++) { c.beginPath(); c.moveTo(X(gx), 0); c.lineTo(X(gx), Y(0)); c.stroke(); }
      for (let gy = 0; gy <= 10; gy++) { c.beginPath(); c.moveTo(0, Y(gy)); c.lineTo(W, Y(gy)); c.stroke(); }
    }
    if (st.hitbox) { c.strokeStyle = '#f00'; c.lineWidth = 1.5; c.strokeRect(X(p.x), Y(p.y + s), s * S, s * S); }
    c.restore();
    if (!st.calm && !st.editor && lite < 1) {
      const acc = col[3];
      if (p.speed >= 3 && !p.dead) { c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 16; i++) { const u = (hash(i) + t * (1.3 + hash(i + 9))) % 1; c.fillRect(W * (1.2 - u * 1.4), H * (0.06 + hash(i * 7) * 0.72), S * (1 + hash(i * 3) * 2.2), 2); } }
      if (pulse > 0.05) { const e = strip(1, acc); c.globalAlpha = pulse * 0.22; c.drawImage(e, 0, 0, S * 3, H); c.save(); c.translate(W, 0); c.scale(-1, 1); c.drawImage(e, 0, 0, S * 3, H); c.restore(); c.globalAlpha = 1; }
    }
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.5); }
  }
  function home(t, lit, look, dt, snowing) {
    col = ['#0a0a26', '#2a1a5e', '#07071a', '#3ef0ff'].map(rgb);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07071f'); g.addColorStop(0.62, '#231552'); g.addColorStop(1, '#7a2a63'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * Math.abs(Math.sin(t + i))})`; c.fillRect(hash(i) * W, hash(i * 3) * H * 0.5, 2, 2); }
    if (snowing) { cam.x = t * 0.6; snow(t); }
    const floor = H * 0.86, pulse = Math.pow(1 - (t * 2) % 1, 3), tints = ['#3ef0ff', '#ff8a2b', '#c58bff'];
    for (let i = -1; i < 24; i++) { const x = i * W / 22, h = H * (0.12 + hash(i + 40) * 0.2); c.fillStyle = 'rgba(12,10,40,.75)'; c.fillRect(x, floor - h, W / 24, h); }
    /* une tour par niveau : elle s'allume quand le niveau est terminé */
    const N = lit.length, w = W / N;
    for (let i = 0; i < N; i++) {
      const x = i * w + w * 0.14, bw = w * 0.72, h = H * (0.13 + hash(i + 7) * 0.2), on = lit[i], k = tints[Math.floor(i / (N / 3))];
      c.fillStyle = '#0d0b2b'; c.fillRect(x, floor - h, bw, h);
      c.strokeStyle = on ? k : 'rgba(255,255,255,.14)'; c.lineWidth = 2; c.strokeRect(x, floor - h, bw, h);
      c.fillStyle = on ? k : 'rgba(255,255,255,.07)';
      for (let j = 0; j * 13 + 14 < h; j++) for (let q = 0; q < 3; q++) if (hash(i * 50 + j * 5 + q) > (on ? 0.25 : 0.55)) c.fillRect(x + bw * (0.14 + q * 0.28), floor - h + 8 + j * 13, bw * 0.16, 6);
      if (on) { c.globalAlpha = 0.12 + pulse * 0.1; c.fillRect(x - 4, floor - h - 4, bw + 8, h + 4); c.globalAlpha = 1; bolt(c, x + bw / 2, floor - h - 12, 8, k); }
    }
    c.fillStyle = '#07071a'; c.fillRect(0, floor, W, H - floor); c.fillStyle = '#3ef0ff'; c.fillRect(0, floor, W, 2);
    /* Volt, la mascotte, qui rebondit */
    const n = Math.min(H * 0.2, W * 0.11), u = (t * 0.95) % 1, jump = 4 * u * (1 - u), mx = W * 0.17, my = floor - n / 2 - jump * H * 0.2;
    c.globalAlpha = 0.35 * (1 - jump * 0.7); c.fillStyle = '#000'; c.beginPath(); c.ellipse(mx, floor + 5, n * (0.6 - jump * 0.25), 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.save(); c.translate(mx, my); c.rotate(u < 0.93 ? (u / 0.93) * Math.PI / 2 : Math.PI / 2); if (u >= 0.93 || u < 0.001) c.rotate(-Math.PI / 2); face(c, look.icon, n, look.c1, look.c2); c.restore();
  }
  function camera(x, y) { cam.x = x; cam.y = y; }
  const world = (px, py) => [cam.x + px / S, cam.y + (H - py) / S];
  VT.render = { setLite: v => (lite = v), get lite() { return lite; }, resize, reset, draw, face, bossShape, BOSS_TINT, fx, bolt, home, camera, world, get S() { return S; }, get cam() { return cam; } };
})(window);
