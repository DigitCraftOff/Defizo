/* VOLTIGE — moteur physique (sans affichage, testable). Unités : 1 = un bloc. */
(function (G) {
  const DT = 1 / 240;
  const SPEEDS = [8.4, 10.4, 12.9, 15.6, 19.2];
  const ORB = { jaune: 1, rose: 0.74, rouge: 1.34 };
  const PAD = { jaune: 1.3, rose: 0.95, rouge: 1.62 };

  function index(level) {
    level.grid = level.grid || new Map();
    for (const o of level.objs) if (!o._in) addIndex(level, o);
    return level;
  }
  function addIndex(level, o) {
    o._in = true;
    const w = o.w || 1;
    for (let c = Math.floor((o.x - 1.5) / 4); c <= Math.floor((o.x + w + 1.5) / 4); c++) {
      if (!level.grid.has(c)) level.grid.set(c, []);
      level.grid.get(c).push(o);
    }
  }
  const near = (level, x) => level.grid.get(Math.floor(x / 4)) || [];

  function newPlayer(level) {
    return { x: 0, y: 0, vy: 0, g: 1, mode: level.mode || 'cube', mini: false, speed: level.speed ?? 1,
      ceil: null, ground: true, held: false, buffer: false, boost: 0, dead: false, won: false,
      used: [], twin: null, mirror: false, dash: false, coins: 0, jumps: 0, t: 0 };
  }
  const clone = p => Object.assign({}, p, { used: p.used.slice(), twin: p.twin ? Object.assign({}, p.twin, { used: p.twin.used.slice() }) : null });
  const size = p => p.mini ? 0.6 : 1;

  function setMode(p, mode, ceil) {
    p.mode = mode; p.ceil = ceil; p.boost = 0;
    if (mode === 'wave') p.vy = 0; else p.vy *= 0.5;
    if (ceil && p.y > ceil - size(p)) p.y = ceil - size(p);
  }

  /* mode duo : le jumeau reçoit le même appui, la mort de l'un est la mort des deux */
  function step(level, p, held, ev) {
    const q = p.twin;
    one(level, p, held, ev);
    if (!q || p.twin !== q || p.dead || p.won) return;
    const e2 = ev ? [] : null;
    one(level, q, held, e2);
    p.coins |= q.coins;
    if (e2) for (const e of e2) if (e.coin || e.orb || e.pad) ev.push(e);
    if (q.dead) die(p, ev);
  }
  function one(level, p, held, ev) {
    if (p.dead || p.won) return;
    const press = held && !p.held;
    p.held = held;
    if (press) p.buffer = true;
    if (!held) { p.buffer = false; p.boost = 0; }
    p.t += DT;
    const s = size(p), vx = SPEEDS[p.speed], k = p.mini ? 0.8 : 1;
    const jump = () => { p.jumps++; p.ground = false; if (ev) ev.push('jump'); };

    /* commandes selon le mode */
    if (p.dash && !held) p.dash = false;
    if (p.dash) p.vy = 0;
    else switch (p.mode) {
      case 'swing':
        if (press) { p.g = -p.g; p.vy *= 0.6; p.buffer = false; jump(); }
        p.vy = Math.max(-9, Math.min(9, p.vy - 46 * p.g * DT)); break;
      case 'cube':
        /* posé sur une orbe, l'appui sert à l'orbe, pas au saut */
        if (held && p.ground && !(p.buffer && onOrb(level, p))) { p.vy = 20.5 * k * p.g; p.buffer = false; jump(); }
        p.vy -= 97.5 * p.g * DT; break;
      case 'robot':
        if (press && p.ground) { p.vy = 10.5 * k * p.g; p.boost = 0.24; p.buffer = false; jump(); }
        if (p.boost > 0) p.boost -= DT; else p.vy -= 97.5 * p.g * DT;
        break;
      case 'ship':
        p.vy += (held ? 42 : -38) * p.g * DT * (p.mini ? 1.25 : 1);
        p.vy = Math.max(-9.5, Math.min(9.5, p.vy)); break;
      case 'ufo':
        if (press) { p.vy = 13 * k * p.g; p.buffer = false; jump(); }
        p.vy -= 55 * p.g * DT; break;
      case 'ball':
        if (p.buffer && p.ground) { p.g = -p.g; p.vy = -5 * p.g; p.buffer = false; jump(); }
        p.vy -= 62 * p.g * DT; break;
      case 'wave':
        p.vy = (held ? 1 : -1) * p.g * vx * (p.mini ? 2 : 1); break;
      case 'spider':
        if (p.buffer && p.ground) { teleport(level, p); p.buffer = false; jump(); if (ev) ev.push('tp'); }
        p.vy -= 97.5 * p.g * DT; break;
    }
    if (p.mode !== 'wave' && p.mode !== 'ship') p.vy = Math.max(-27, Math.min(27, p.vy));

    const px = p.x, py = p.y;
    p.x += vx * DT;
    p.y += p.vy * DT;
    p.ground = false;
    const free = p.mode === 'swing' || p.mode === 'ship' || p.mode === 'ufo' || p.mode === 'ball' || p.mode === 'spider';

    /* sol et plafond */
    if (p.y <= 0) { p.y = 0; if (p.vy < 0) p.vy = 0; if (p.g === 1) p.ground = true; }
    if (p.ceil && p.y + s >= p.ceil) { p.y = p.ceil - s; if (p.vy > 0) p.vy = 0; if (p.g === -1) p.ground = true; }
    if (p.y > 34) return die(p, ev);

    const list = near(level, p.x);
    for (const o of list) {
      if (o.t !== 'b') continue;
      if (p.x + s <= o.x || p.x >= o.x + o.w || p.y + s <= o.y || p.y >= o.y + o.h) continue;
      if (p.mode !== 'wave') {
        const top = o.y + o.h;
        const above = py >= top - 0.36 && p.vy <= 0.01;
        const below = py + s <= o.y + 0.36 && p.vy >= -0.01;
        if (above && (p.g === 1 || free)) { p.y = top; p.vy = 0; if (p.g === 1) p.ground = true; continue; }
        if (below && (p.g === -1 || free)) { p.y = o.y - s; p.vy = 0; if (p.g === -1) p.ground = true; continue; }
      }
      /* seul le cœur du cube est mortel contre un bloc */
      const m = p.mode === 'wave' ? s * 0.3 : s * 0.32;
      if (p.x + s - m > o.x && p.x + m < o.x + o.w && p.y + s - m > o.y && p.y + m < o.y + o.h) return die(p, ev);
    }

    const cx = p.x + s / 2;
    for (const o of list) {
      if (o.t === 'b') continue;
      if (o.t === 'tp') {
        if (px + s / 2 < o.x + 0.5 && cx >= o.x + 0.5) { p.fromY = p.y; p.y = o.y; p.vy = 0; if (ev) ev.push({ tp: o }); }
        continue;
      }
      if (o.t === 'portal') {
        if (px + s / 2 < o.x + 0.5 && cx >= o.x + 0.5) portal(p, o, ev);
        continue;
      }
      if (o.t === 's') {
        const hh = o.half ? 0.22 : 0.42;
        const y0 = o.down ? o.y + 1 - (o.half ? 0.04 : 0.12) - hh : o.y + (o.half ? 0.04 : 0.12);
        if (hit(p, s, o.x + 0.39, y0, 0.22, hh)) return die(p, ev);
      } else if (o.t === 'laser') {
        if (hit(p, s, o.x + 0.1, o.y + 0.05, o.w - 0.2, o.h - 0.1)) return die(p, ev);
      } else if (o.t === 'saw') {
        const [ox, oy] = at(o, p.t);
        const nx = Math.max(p.x, Math.min(ox, p.x + s)), ny = Math.max(p.y, Math.min(oy, p.y + s));
        if ((nx - ox) ** 2 + (ny - oy) ** 2 < (o.r * 0.76) ** 2) return die(p, ev);
      } else if (o.t === 'pad') {
        if (p.used.includes(o.id)) continue;
        if (hit(p, s, o.x + 0.1, o.down ? o.y + 0.7 : o.y, 0.8, 0.3)) {
          use(p, o);
          if (o.k === 'bleu') { p.g = o.down ? 1 : -1; p.vy = -10 * p.g; }
          else p.vy = 20.5 * PAD[o.k] * k * p.g;
          p.ground = false; p.boost = 0; if (ev) ev.push({ pad: o });
        }
      } else if (o.t === 'orb') {
        if (!p.buffer || p.used.includes(o.id)) continue;
        if (hit(p, s, o.x - 0.1, o.y - 0.1, 1.2, 1.2)) {
          use(p, o); p.buffer = false; p.boost = 0;
          if (o.k === 'dash') { p.dash = true; p.vy = 0; }
          else if (o.k === 'bleu') { p.g = -p.g; p.vy = -9 * p.g; }
          else if (o.k === 'vert') { p.g = -p.g; p.vy = 20.5 * k * p.g; }
          else if (o.k === 'noir') p.vy = -24 * p.g;
          else p.vy = 20.5 * ORB[o.k] * k * p.g;
          p.ground = false; p.jumps++; if (ev) ev.push({ orb: o });
        }
      } else if (o.t === 'coin') {
        if (!(p.coins & (1 << o.n)) && hit(p, s, o.x, o.y, 1, 1)) { p.coins |= 1 << o.n; if (ev) ev.push({ coin: o }); }
      } else if (o.t === 'end') {
        if (cx >= o.x) { p.won = true; if (ev) ev.push('win'); }
      }
    }
  }
  /* position d'une scie mobile à l'instant t (le même à chaque essai) */
  const at = (o, t) => o.move ? [o.x, o.y + o.move.a * Math.sin((t / o.move.per + o.move.ph) * Math.PI * 2)] : [o.x, o.y];
  const onOrb = (level, p) => near(level, p.x).some(o => o.t === 'orb' && !p.used.includes(o.id) && hit(p, size(p), o.x - 0.1, o.y - 0.1, 1.2, 1.2));
  const hit = (p, s, x, y, w, h) => p.x < x + w && p.x + s > x && p.y < y + h && p.y + s > y;
  function use(p, o) { p.used.push(o.id); if (p.used.length > 6) p.used.shift(); }
  function die(p, ev) { p.dash = false; p.dead = true; if (ev) ev.push('die'); }

  function teleport(level, p) {
    const s = size(p), up = p.g === 1;
    let target = up ? (p.ceil || 30) - s : 0;
    for (let x = p.x; x < p.x + 1.4; x += 0.5)
      for (const o of near(level, x)) {
        if (o.t !== 'b' || p.x + s <= o.x || p.x >= o.x + o.w) continue;
        if (up && o.y >= p.y + s - 0.05) target = Math.min(target, o.y - s);
        if (!up && o.y + o.h <= p.y + 0.05) target = Math.max(target, o.y + o.h);
      }
    /* les pièces traversées par le saut instantané sont ramassées */
    for (const o of near(level, p.x + 0.5))
      if (o.t === 'coin' && p.x < o.x + 1 && p.x + s > o.x && o.y < Math.max(p.y, target) && o.y + 1 > Math.min(p.y, target) + s - 1) p.coins |= 1 << o.n;
    p.fromY = p.y; p.y = target; p.g = -p.g; p.vy = 0;
  }

  function portal(p, o, ev) {
    const k = o.k;
    if (k === 'duo') {
      if (p.isTwin || p.twin) return;
      p.ceil = o.ceil; const s = size(p); p.y = Math.min(p.y, p.ceil - s);
      p.twin = Object.assign({}, p, { used: [], twin: null, isTwin: true, g: -p.g, y: p.ceil - s - p.y, vy: -p.vy, ground: false });
    } else if (k === 'miroir') p.mirror = true;
    else if (k === 'endroit') p.mirror = false;
    else if (k === 'solo') { if (!p.isTwin) { p.twin = null; p.ceil = o.ceil; } }
    else if (k === 'gravite-inv') { if (p.g === 1) { p.g = -1; p.vy *= 0.5; } }
    else if (k === 'gravite') { if (p.g === -1) { p.g = 1; p.vy *= 0.5; } }
    else if (k === 'mini') p.mini = true;
    else if (k === 'grand') { p.mini = false; if (p.ceil && p.y > p.ceil - 1) p.y = p.ceil - 1; }
    else if (k.startsWith('v')) p.speed = +k[1];
    else setMode(p, k, o.ceil);
    if (ev) ev.push({ portal: o });
  }

  G.VT = Object.assign(G.VT || {}, { DT, SPEEDS, index, addIndex, at, newPlayer, clone, step, size });
})(typeof window !== 'undefined' ? window : globalThis);
