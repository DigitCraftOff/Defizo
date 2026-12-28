/* VOLTIGE — écrans, commandes, atelier, sauvegarde et boucle de jeu. */
(function () {
  const VT = window.VT, R = VT.render, A = VT.audio, $ = id => document.getElementById(id);
  const COLORS = ['#ffd23f', '#ff4d6d', '#3ef0ff', '#4dff88', '#a86bff', '#ff8a2b', '#ff6bd6', '#f4f6ff', '#2f6bff', '#c8ff3f', '#ff3030', '#1c1c3a'];
  /* [type, seuil] pour débloquer chacun des 20 visages */
  const FACES = [null, null, null, ['s', 2], ['s', 5], ['c', 3], ['s', 10], ['c', 6], ['s', 16], ['c', 9], ['s', 24], ['c', 12], ['s', 33], ['c', 18], ['s', 57], ['c', 24], ['s', 45], ['s', 70], ['c', 30], ['c', 36], ['n', 1]];
  const TRAILS = [['Ruban', 0], ['Arc électrique', 1], ['Bulles', 3], ['Cubes', 5], ['Arc-en-ciel', 8], ['Rails', 11]];
  const EDIT_THEMES = ['azur', 'menthe', 'soleil', 'corail', 'braise', 'acier', 'violet', 'magenta', 'nuit', 'glace'];
  const DECO_OF = { braise: 'usine', acier: 'usine', soleil: 'usine', violet: 'reacteur', nuit: 'reacteur', magenta: 'reacteur' };

  const RATES = [1, 1.15, 1.3], RATE_NAMES = ['normal', 'rapide ×1,15', 'turbo ×1,3'];
  const save = { tuned: false, tips: {}, ghost: true, fps: false, rate: 0, best: {}, icon: 0, c1: 0, c2: 2, trail: 0, music: true, sfx: true, inf: 0, hitbox: false, lite: 0, calm: false, marks: true, seen: {}, stats: {}, custom: [null, null, null] };
  try { Object.assign(save, JSON.parse(localStorage.getItem('voltige1') || '{}')); } catch (e) {}
  save.stats = Object.assign({ jumps: 0, deaths: 0, first: 0, practice: 0, turbo: 0, daily: 0, built: 0, shared: 0, noel: 0 }, save.stats);
  save.custom = [0, 1, 2].map(i => (save.custom && save.custom[i]) || { theme: EDIT_THEMES[i * 3], objs: [], ok: false });
  const store = () => { try { localStorage.setItem('voltige1', JSON.stringify(save)); } catch (e) {} };
  A.opt.music = save.music; A.opt.sfx = save.sfx;
  if (!RATES[save.rate]) save.rate = 0;
  const rate = () => RATES[save.rate];
  /* fantôme : position 20 fois par seconde de la meilleure tentative, rangée à part pour ne pas alourdir la sauvegarde */
  let ghosts = {}; try { ghosts = JSON.parse(localStorage.getItem('voltige1g') || '{}') || {}; } catch (e) {}
  const ghosted = d => d.sector != null || d.noel;
  function keepGhost(g) {
    if (g.practice || !ghosted(g.def) || !g.run || g.run.length <= (ghosts[g.def.id] || []).length) return;
    ghosts[g.def.id] = g.run.slice(); try { localStorage.setItem('voltige1g', JSON.stringify(ghosts)); } catch (e) {}
  }
  function ghostAt(g, t) {
    const a = save.ghost && ghosted(g.def) && ghosts[g.def.id]; if (!a) return null;
    const u = t * 20, i = Math.floor(u) * 2, k = u % 1; if (i + 3 >= a.length) return null;
    const mix = (p, q) => (Math.abs(q - p) > 30 ? q : p + (q - p) * k) / 10;
    return { x: mix(a[i], a[i + 2]), y: mix(a[i + 1], a[i + 3]) };
  }
  const tune = g => ({ ...g.song, rate: rate() });
  const rec = id => save.best[id] || (save.best[id] = { n: 0, p: 0, coins: 0, att: 0 });
  const peek = id => save.best[id] || { n: 0, p: 0, coins: 0 };
  const bits = m => [0, 1, 2].filter(i => m & (1 << i)).length;
  const done = l => peek(l.id).n >= 100;
  const stars = () => VT.LEVELS.reduce((a, l) => a + (done(l) ? l.stars : 0), 0);
  const coinsTot = () => VT.LEVELS.reduce((a, l) => a + bits(peek(l.id).coins), 0);
  const look = () => ({ c1: COLORS[save.c1], c2: COLORS[save.c2], icon: save.icon, trail: save.trail });
  const dayNum = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

  const festive = (d => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6))(new Date());
  const sector = i => VT.LEVELS.filter(l => l.sector === i);
  const TROPHIES = [
    ['Premier saut', 'Sauter une fois', () => save.stats.jumps >= 1],
    ['Tête dure', 'Tomber 50 fois', () => save.stats.deaths >= 50],
    ['Increvable', 'Tomber 500 fois', () => save.stats.deaths >= 500],
    ['Ressorts neufs', '1 000 sauts', () => save.stats.jumps >= 1000],
    ['Première lumière', 'Finir un niveau', () => VT.LEVELS.some(done)],
    ['Quais allumés', 'Finir le secteur 1', () => sector(0).every(done)],
    ['Fonderie en feu', 'Finir le secteur 2', () => sector(1).every(done)],
    ['Cœur relancé', 'Finir le secteur 3', () => sector(2).every(done)],
    ['Chasseur', '10 éclairs cachés', () => coinsTot() >= 10],
    ['Collectionneur', 'Les 63 éclairs', () => coinsTot() >= 63],
    ['Coureur', '500 blocs en infini', () => save.inf >= 500],
    ['Sans fin', '1 500 blocs en infini', () => save.inf >= 1500],
    ['Rendez-vous', 'Finir un défi du jour', () => save.stats.daily >= 1],
    ['Bâtisseur', 'Finir ton niveau', () => save.stats.built >= 1],
    ['Jumeaux', 'Finir le secteur 4', () => sector(3).every(done)],
    ['Paratonnerre', 'Finir le secteur 5', () => sector(4).every(done)],
    ['Survolté', 'Finir un niveau en turbo', () => save.stats.turbo >= 1],
    ['Coupe-circuit', 'Battre les 4 boss', () => VT.LEVELS.filter(l => l.boss).every(done)],
    ['Architecte', 'Partager un niveau', () => save.stats.shared >= 1],
    ['Sans filet', 'Finir au 1er essai', () => save.stats.first >= 1],
    ['Prudent', 'Finir à l’entraînement', () => save.stats.practice >= 1],
    ['Joyeux Noël', 'Finir la Nuit de Noël', () => save.stats.noel >= 1],
    ['Lampadaire', '25 étoiles', () => stars() >= 25],
    ['Centrale', '80 étoiles', () => stars() >= 80],
  ];
  const earned = () => TROPHIES.filter(t => t[2]()).length;

  let screen = 'splash', G = null, held = false, tapped = false, last = 0, clock = 0, menuOn = false;
  let tab = 0, sel = 0, gtab = 'icon';
  const canvas = $('cv');
  let turned = false;

  function fit() {
    const app = $('app'), w = innerWidth, h = innerHeight;
    turned = h > w * 1.05;
    const aw = turned ? h : w, ah = turned ? w : h;
    app.style.width = aw + 'px'; app.style.height = ah + 'px';
    app.style.transform = turned ? `translateX(${w}px) rotate(90deg)` : 'none';
    app.style.setProperty('--u', Math.min(ah / 390, aw / 700, 1.7));
    R.resize(canvas, aw, ah);
  }
  addEventListener('resize', fit);
  const local = e => (turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);

  /* ---------- écrans ---------- */
  function show(name) {
    screen = name;
    document.querySelectorAll('.screen').forEach(e => (e.hidden = e.id !== name));
    $('hud').hidden = !['game', 'pause'].includes(name);
    if (name === 'settings') toggles();
    if (['home', 'levels', 'garage', 'trophies', 'settings', 'story'].includes(name) && !menuOn) { A.menu(); menuOn = true; }
    if (name === 'home') $('tally').textContent = `${VT.LEVELS.filter(done).length} / ${VT.LEVELS.length} quartiers rallumés  ·  ${stars()} ★  ·  ${coinsTot()} / ${VT.LEVELS.length * 3} ⚡`;
    if (name === 'levels') { levels(); toggles(); }
    if (name === 'garage') garage();
    if (name === 'trophies') trophies();
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  const DIFF = { Facile: 1, Normal: 2, Difficile: 3, 'Très difficile': 4, 'Extrême': 5, 'Démoniaque': 6 };
  function entries() {
    if (tab < VT.SECTORS.length) return sector(tab);
    const k = dayNum();
    return [
      VT.NOEL,
      { id: 'daily-' + k, name: 'Défi du jour', info: 'Un nouveau parcours chaque jour', daily: k, stars: 0, bpm: 144, root: 44, prog: [0, -2, -5, -3] },
      { id: 'infini', name: 'Mode infini', info: `Record : ${save.inf} blocs`, inf: true },
    ];
  }
  function levels() {
    document.querySelectorAll('#stabs button').forEach((b, i) => b.classList.toggle('on', i === tab));
    const list = entries(), box = $('cards'); box.innerHTML = '';
    sel = Math.min(sel, list.length - 1);
    list.forEach((d, i) => {
      const r = peek(d.id), b = el('button', 'lv s' + (tab < VT.SECTORS.length ? tab : 'd') + (d.boss ? ' boss' : '') + (d.noel ? ' noel' : '') + (i === sel ? ' on' : ''));
      b.append(el('span', 'num', tab < VT.SECTORS.length ? d.boss ? 'BOSS' : String(VT.LEVELS.indexOf(d) - VT.LEVELS.filter((l, k) => l.boss && k < VT.LEVELS.indexOf(d)).length + 1).padStart(2, '0') : d.noel ? '25' : d.inf ? '∞' : '24h'), el('strong', '', d.name));
      if (tab < VT.SECTORS.length) {
        const pips = el('span', 'pips'); for (let k = 0; k < 6; k++) pips.append(el('i', k < DIFF[d.diff] ? 'on' : ''));
        b.append(pips, el('span', 'small', `${d.diff} · ${d.stars} ★`));
      } else b.append(el('span', 'small', d.info));
      if (!d.inf) {
        const bar = el('span', 'bar'), f = el('i'); f.style.width = r.n + '%'; bar.append(f);
        const c = el('span', 'coins'); for (let k = 0; k < 3; k++) c.append(el('i', tab < VT.SECTORS.length && r.coins & (1 << k) ? 'on' : ''));
        b.append(bar, el('span', 'small', r.n >= 100 ? 'Terminé' : `${r.n} % · essai libre ${r.p} %`));
        if (tab < VT.SECTORS.length) b.append(c);
      }
      b.onclick = () => { sel = i; A.sfx('click'); levels(); };
      box.append(b);
    });
    $('practice').hidden = !!list[sel].inf;
  }

  function garage() {
    const s = stars(), k = coinsTot(), t = earned(), g = $('grid');
    document.querySelectorAll('#gtabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === gtab));
    g.innerHTML = ''; g.className = gtab === 'trail' ? 'trails' : '';
    const n = gtab === 'icon' ? FACES.length : gtab === 'trail' ? TRAILS.length : COLORS.length;
    for (let i = 0; i < n; i++) {
      const b = el('button', 'pick' + (save[gtab] === i ? ' on' : '')); let lock = null;
      if (gtab === 'icon') { const u = FACES[i]; if (u && (u[0] === 'n' ? save.stats.noel : u[0] === 's' ? s : k) < u[1]) lock = u[0] === 'n' ? 'Noël' : u[1] + (u[0] === 's' ? ' ★' : ' ⚡'); b.append(icon(i, 40)); b.setAttribute('aria-label', 'Visage ' + (i + 1)); }
      else if (gtab === 'trail') { if (t < TRAILS[i][1]) lock = TRAILS[i][1] + ' trophées'; b.textContent = TRAILS[i][0]; }
      else { b.style.background = COLORS[i]; b.setAttribute('aria-label', 'Couleur ' + (i + 1)); }
      if (lock) { b.classList.add('locked'); b.append(el('span', '', lock)); }
      b.onclick = () => { if (lock) return; save[gtab] = i; store(); A.sfx('click'); garage(); };
      g.append(b);
    }
    const p = $('preview').getContext('2d'); p.clearRect(0, 0, 200, 200); p.save(); p.translate(100, 100); R.face(p, save.icon, 150, COLORS[save.c1], COLORS[save.c2]); p.restore();
  }
  function icon(i, n) {
    const e = el('canvas'); e.width = e.height = n * 2; e.style.width = e.style.height = `calc(${n}px * var(--u))`;
    const g = e.getContext('2d'); g.scale(2, 2); g.translate(n / 2, n / 2); R.face(g, i, n * 0.9, COLORS[save.c1], COLORS[save.c2]); return e;
  }
  function trophies() {
    const box = $('tgrid'); box.innerHTML = '';
    for (const [name, how, ok] of TROPHIES) { const d = el('div', 'tro' + (ok() ? ' on' : '')); d.append(el('strong', '', name), el('span', '', how)); box.append(d); }
    $('tcount').textContent = `${earned()} / ${TROPHIES.length} trophées  ·  ${save.stats.jumps} sauts  ·  ${save.stats.deaths} chutes`;
  }

  /* ---------- partie ---------- */
  function newGame(def, practice) {
    const level = def.custom ? VT.custom(def.custom) : def.daily ? VT.daily(def.daily) : def.inf ? VT.endless(1 + Math.floor(Math.random() * 1e6)) : VT.build(def);
    const g = { def, level, practice, deaths: [], squash: 0, inf: !!def.inf, attempt: 0, marks: [], rot: 0, time: 0, form: null, tipped: {}, tipUntil: 0, wait: 0, fails: 0, song: def.inf ? { bpm: 150, root: 43, prog: [0, 3, -2, -4] } : def };
    respawn(g); return g;
  }
  const PRACTICE_SONG = { bpm: 96, root: 45, prog: [0, -4, -2, -5] };
  function respawn(g) {
    const cp = g.marks[g.marks.length - 1];
    g.p = cp ? VT.clone(cp.p) : VT.newPlayer(g.level);
    g.p.held = false; g.p.buffer = false; g.p.dash = false;
    g.rot = 0; g.acc = 0; g.attempt++; g.textX = g.p.x + 4; g.lastMark = g.p.t; g.born = g.p.t;
    R.reset(g.level, g.p);
    if (!g.inf) rec(g.def.id).att++;
    g.prev = null; meter.slow = 0; g.run = [];
    if (!g.practice) A.start(tune(g), 0);
    $('newbest').hidden = true;
  }
  /* ---------- histoire : courtes scènes avant chaque boss et à la fin ---------- */
  const STORY = {
    boss1: [['boss', 'Qui ose rallumer MES quais ?'], ['volt', 'La nuit a assez duré. Rends la lumière !'], ['boss', 'Viens la chercher… entre mes rayons.']],
    boss2: [['boss', 'Tu as volé un secteur. La Fonderie, elle, me reste.'], ['volt', 'Elle chauffe trop. Je viens couper le gaz.'], ['boss', 'Alors fonds avec elle !']],
    boss3: [['boss', 'Le cœur de la ville est à moi. Sans lui, tout s’éteint.'], ['volt', 'C’est pour ça que je ne m’arrêterai pas.'], ['boss', 'Dernier saut, petite étincelle.']],
    boss4: [['boss', 'Tu crois que la lumière t’appartient ? Le ciel est à moi.'], ['volt', 'Le Disjoncteur avait un patron…'], ['boss', 'Voyons si tu sautes encore dans le noir.']],
    fin: [['boss', 'Impossible… Je… disjoncte…'], ['volt', 'Toute la ville est rallumée.'], ['volt', 'Merci d’avoir sauté avec moi !']],
  };
  let story = null;
  function tell(key, then) { story = { lines: STORY[key], i: 0, then, boss: key === 'fin' ? 3 : +key.slice(-1) }; save.seen[key] = true; store(); show('story'); line(); }
  function line() {
    const [who, text] = story.lines[story.i], cv = $('portrait'), g = cv.getContext('2d');
    g.clearRect(0, 0, 240, 240); g.save(); g.translate(120, 125);
    if (who === 'volt') R.face(g, save.icon, 150, COLORS[save.c1], COLORS[save.c2]); else R.bossShape(g, 72, R.BOSS_TINT[story.boss - 1], false, 0, 0);
    g.restore();
    $('who').textContent = who === 'volt' ? 'Volt' : story.boss === 4 ? 'L’Orage' : 'Le Disjoncteur'; $('say').textContent = text;
    $('story').classList.toggle('foe', who !== 'volt');
  }
  function advance() { if (!story) return; A.sfx('click'); if (++story.i < story.lines.length) line(); else endStory(); }
  function endStory() { const s = story; story = null; if (s) s.then(); }

  function play(def, practice) {
    if (def.boss && !save.seen[def.id]) { G = null; tell(def.id, () => play(def, practice)); return; }
    A.init(); A.stop(); menuOn = false; held = tapped = false;
    if (!def.inf) rec(def.id).att = 0;
    G = newGame(def, practice && !def.inf);
    if (G.practice) A.start(PRACTICE_SONG, 0);
    $('cpbar').hidden = !G.practice; show('game');
    const b = $('banner');
    b.querySelector('small').textContent = def.sector != null ? VT.SECTORS[def.sector].name : def.custom ? 'Atelier' : 'Défis';
    b.querySelector('b').textContent = def.name;
    b.hidden = true; void b.offsetWidth; b.hidden = false;
  }
  const pct = g => Math.max(0, Math.min(100, Math.floor(g.p.x / (g.level.length - 0.5) * 100)));

  function checkpoint() {
    if (!G || !G.practice || G.p.dead || G.p.won || screen !== 'game') return;
    G.marks.push({ p: VT.clone(G.p), x: G.p.x, y: G.p.y + 0.5 }); G.lastMark = G.p.t; G.fails = 0; A.sfx('check');
  }
  function uncheck() { if (G && G.practice) { G.marks.pop(); A.sfx('click'); } }

  function death(g) {
    A.sfx('die'); g.wait = 0.8; save.stats.deaths++;
    g.deaths.push({ x: g.p.x + 0.5, y: Math.max(0.4, g.p.y + 0.5) }); if (g.deaths.length > 40) g.deaths.shift();
    const s = VT.size(g.p), x = g.p.x + s / 2, y = g.p.y + s / 2;
    R.fx.burst(x, y, COLORS[save.c1], 34, 9); R.fx.burst(x, y, COLORS[save.c2], 22, 6); R.fx.burst(x, y, '#fff', 14, 13); R.fx.ring(x, y, COLORS[save.c2]); R.fx.ring(x, y, '#fff'); if (!save.calm) R.fx.shake(0.8);
    if (!g.practice) A.stop();
    keepGhost(g);
    /* un point de passage mal placé est retiré après trois échecs immédiats */
    if (g.practice && g.p.t - g.born < 1.2 && g.marks.length) { if (++g.fails >= 3) { g.marks.pop(); g.fails = 0; } } else g.fails = 0;
    let best = false;
    if (g.inf) { const d = Math.floor(g.p.x); if (d > save.inf) { save.inf = d; best = true; } }
    else { const r = rec(g.def.id), k = g.practice ? 'p' : 'n', v = pct(g); if (v > r[k]) { r[k] = v; best = v >= 3; } }
    if (best) { $('newbest').textContent = 'Nouveau record ' + (g.inf ? save.inf + ' blocs' : pct(g) + ' %'); $('newbest').hidden = false; g.wait = 1.2; }
    store();
  }
  function win(g) {
    keepGhost(g);
    A.stop(); A.sfx('win'); if (!save.calm) R.fx.flash(0.9);
    for (let i = 0; i < 7; i++) R.fx.burst(g.p.x - 8 + i * 2, 3 + (i % 3) * 1.6, COLORS[i % 8], 30, 8);
    const d = g.def, r = rec(d.id);
    if (g.practice) { r.p = 100; save.stats.practice++; }
    else {
      r.n = 100; r.coins |= g.p.coins;
      if (g.attempt === 1) save.stats.first++;
      if (save.rate === 2 && d.sector != null) save.stats.turbo++;
      if (d.daily) save.stats.daily++;
      if (d.noel) save.stats.noel++;
      if (d.custom) { d.custom.ok = true; save.stats.built++; }
    }
    store();
    setTimeout(() => {
      if (G !== g) return;
      $('wtitle').textContent = g.practice ? 'Entraînement réussi' : d.boss ? 'Disjoncteur repoussé !' : d.sector != null ? 'Quartier rallumé !' : 'Parcours terminé !';
      $('wname').textContent = d.name;
      $('wstats').textContent = `${g.attempt} essai${g.attempt > 1 ? 's' : ''} · ${g.p.jumps} sauts · ${Math.round(g.p.t)} s`;
      const c = $('wcoins'); c.innerHTML = '';
      if (g.practice) c.textContent = 'Termine-le en mode normal pour le valider.';
      else if (d.sector != null) { for (let k = 0; k < 3; k++) c.append(el('i', r.coins & (1 << k) ? 'on' : '')); c.append(el('b', '', `+${d.stars} ★`)); }
      $('wquit').textContent = d.custom ? 'Atelier' : 'Niveaux';
      const i = VT.LEVELS.indexOf(d); $('wnext').hidden = i < 0 || i === VT.LEVELS.length - 1 || g.practice;
      if (d.id === 'boss3' && !g.practice && !save.seen.fin) tell('fin', () => show('win')); else show('win');
    }, 700);
  }

  function update(g, dt) {
    g.time += dt;
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) respawn(g); return; }
    if (g.p.won) return;
    g.acc += dt * rate();
    const ev = [], wasAir = !g.p.ground;
    g.squash = Math.max(0, g.squash - dt * 1.8);
    while (g.acc >= VT.DT && !g.p.dead && !g.p.won) {
      g.acc -= VT.DT;
      g.prev = { x: g.p.x, y: g.p.y, ty: g.p.twin ? g.p.twin.y : null, t: g.p.t };
      VT.step(g.level, g.p, held || tapped, ev);
      tapped = false;
      if (!g.practice && g.p.t * 20 >= g.run.length / 2) g.run.push(Math.round(g.p.x * 10), Math.round(g.p.y * 10));
      /* rotation du cube : un demi-tour par saut, puis recalage à plat */
      const p = g.p;
      if (p.mode === 'ball') g.rot += p.g * VT.SPEEDS[p.speed] * VT.DT * 2;
      else if (!p.ground && !p.dash) g.rot += p.g * Math.PI / 0.42 * VT.DT;
      else if (p.dash) g.rot += 14 * VT.DT;
      else { const q = Math.round(g.rot / (Math.PI / 2)) * Math.PI / 2; g.rot += (q - g.rot) * 0.12; }
    }
    if (wasAir && g.p.ground && !g.p.dead && ['cube', 'robot'].includes(g.p.mode)) {
      g.squash = 0.2; const s = VT.size(g.p); R.fx.burst(g.p.x + s / 2, g.p.y + (g.p.g === 1 ? 0.05 : s - 0.05), '#fff', 5, 3);
    }
    if (g.level.extend) g.level.extend(g.p.x);
    for (const e of ev) {
      if (e === 'jump') save.stats.jumps++;
      else if (e === 'die') death(g);
      else if (e === 'win') win(g);
      else if (e.orb) { A.sfx('orb'); R.fx.burst(e.orb.x + 0.5, e.orb.y + 0.5, '#fff', 12, 5); }
      else if (e.coin) { A.sfx('coin'); R.fx.burst(e.coin.x + 0.5, e.coin.y + 0.5, '#ffd23f', 24, 6); }
      else if (e.portal) { A.sfx('portal'); if (!save.calm) R.fx.flash(0.2); R.fx.ring(g.p.x + 0.5, g.p.y + 0.5, '#fff'); }
      else if (e.tp) { A.sfx('portal'); R.fx.ring(g.p.x + 0.5, e.tp.y + 0.5, '#3ef0ff'); }
      else if (e.pad) R.fx.burst(e.pad.x + 0.5, e.pad.y + 0.2, '#fff', 10, 4);
    }
    if (g.p.dash) R.fx.burst(g.p.x, g.p.y + 0.5, COLORS[save.c2], 1, 2);
    if (g.practice && !g.p.dead && !g.p.won && g.p.t - g.lastMark > 2.2 && !g.p.dash && (g.p.ground || ['ship', 'wave', 'ufo', 'swing'].includes(g.p.mode))) checkpoint();
  }

  /* la physique avance par pas de 1/240 s : on dessine entre deux pas, pour un défilement régulier sur tous les écrans */
  function smooth(g) {
    const p = g.p, q = g.prev;
    if (!q || p.dead || p.won || screen !== 'game') return p;
    const a = Math.max(0, Math.min(1, g.acc / VT.DT)), mix = (u, v) => (u == null || Math.abs(v - u) > 0.6 ? v : u + (v - u) * a);
    const o = { ...p, x: mix(q.x, p.x), y: mix(q.y, p.y), t: q.t + (p.t - q.t) * a };
    if (p.twin) o.twin = { ...p.twin, x: o.x, y: mix(q.ty, p.twin.y) };
    return o;
  }
  /* aide de commande : à l'entrée d'une forme, les trois premières parties seulement */
  const TIPS = { mirror: ['Miroir', 'L’écran se retourne, pas les commandes'], ship: ['Jet', 'Maintiens pour monter'], ball: ['Boule', 'Touche au sol : la gravité s’inverse'], ufo: ['Soucoupe', 'Chaque toucher donne un bond'],
    wave: ['Vague', 'Maintiens : tu montes en diagonale'], robot: ['Robot', 'Plus tu maintiens, plus tu sautes haut'], spider: ['Araignée', 'Touche : téléportation d’en face'], swing: ['Balancier', 'Touche en l’air : la gravité s’inverse'], duo: ['Duo', 'Un seul appui commande les deux'] };
  function tip(g) {
    const m = g.p.mirror && !g.tipped.mirror ? 'mirror' : g.p.twin ? 'duo' : g.p.mode;
    if (screen === 'game' && !g.p.dead && m !== g.form) {
      g.form = m; g.tipUntil = 0;
      /* le cube n'a pas besoin d'aide : le premier niveau l'explique déjà */
      if (!g.tipped[m] && (save.tips[m] || 0) < 3 && m !== 'cube') {
        g.tipped[m] = true; save.tips[m] = (save.tips[m] || 0) + 1; store(); g.tipUntil = g.time + 2.6;
        $('tip').classList.toggle('side', g.practice);
        $('tip').querySelector('b').textContent = TIPS[m][0]; $('tip').querySelector('span').textContent = TIPS[m][1];
      }
    }
    put('tip', screen === 'game' && !g.p.dead && g.time < g.tipUntil, v => ($('tip').hidden = !v));
  }
  const hud = {};
  const put = (k, v, f) => { if (hud[k] !== v) { hud[k] = v; f(v); } };

  /* ---------- atelier ---------- */
  const TOOLS = [['hand', 'Défiler'], ['b', 'Bloc'], ['s', 'Pic'], ['s:down', 'Pic plafond'], ['saw', 'Scie'], ['saw:mobile', 'Scie mobile'],
    ['orb:jaune', 'Orbe jaune'], ['orb:bleu', 'Orbe gravité'], ['orb:dash', 'Orbe turbo'], ['pad:jaune', 'Tremplin'], ['pad:bleu', 'Tremplin gravité'], ['coin', 'Éclair'],
    ['portal:cube', 'Cube'], ['portal:ship', 'Jet'], ['portal:ball', 'Bille'], ['portal:ufo', 'Drone'], ['portal:wave', 'Onde'], ['portal:robot', 'Robot'], ['portal:spider', 'Araignée'], ['portal:swing', 'Balancier'],
    ['portal:miroir', 'Miroir'], ['portal:endroit', 'Endroit'], ['portal:duo', 'Duo'], ['portal:solo', 'Solo'], ['tp', 'Téléporteur'], ['portal:gravite-inv', 'Gravité ↑'], ['portal:gravite', 'Gravité ↓'], ['portal:mini', 'Mini'], ['portal:grand', 'Taille normale'], ['portal:v1', 'Vitesse ×1'], ['portal:v2', 'Vitesse ×2'], ['portal:v3', 'Vitesse ×3'], ['erase', 'Gomme']];
  const ed = { slot: 0, tool: 'b', x: 0, level: null, drag: null, undo: [] };
  const remember = () => { ed.undo.push({ slot: ed.slot, objs: slot().objs.slice(), theme: slot().theme }); if (ed.undo.length > 60) ed.undo.shift(); };
  const slot = () => save.custom[ed.slot];
  function rebuild() { ed.level = VT.custom(slot()); }
  function openEditor() { A.stop(); menuOn = false; G = null; rebuild(); show('editor'); editorBar(); }
  function editorBar() {
    document.querySelectorAll('.slot').forEach((b, i) => b.classList.toggle('on', i === ed.slot));
    document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.t === ed.tool));
    $('etest').disabled = !slot().objs.length;
    $('einfo').textContent = slot().objs.length ? `${slot().objs.length} élément${slot().objs.length > 1 ? 's' : ''}${slot().ok ? ' · validé ✓' : ''}` : 'Choisis un élément puis touche la grille';
  }
  for (const [t, name] of TOOLS) { const b = el('button', '', name); b.dataset.t = t; b.onclick = () => { ed.tool = t; A.sfx('click'); editorBar(); }; $('tools').append(b); }
  function paint(e, first) {
    const [px, py] = local(e), [wx, wy] = R.world(px, py), x = Math.floor(wx), y = Math.floor(wy);
    if (x < 6 || x > 1200 || y < 0 || y > 9) return;
    const d = slot(), [t, k] = ed.tool.split(':');
    if (first) remember();
    const same = o => o.x === x && (o.t === 'portal' || o.y === y);
    const i = d.objs.findIndex(same), old = d.objs[i];
    if (t === 'erase') { if (i < 0) return; d.objs.splice(i, 1); }
    else {
      const n = t === 'tp' ? { t, x, y: Math.max(1, y) } : t === 'portal' ? { t, x, y: 1, k } : t === 's' ? { t, x, y, down: k === 'down' } : t === 'pad' ? { t, x, y, k, down: false } : k ? { t, x, y, k } : { t, x, y };
      const identical = old && old.t === n.t && old.k === n.k && !!old.down === !!n.down;
      if (identical) { if (!first) return; d.objs.splice(i, 1); }
      else {
        if (t === 'coin' && d.objs.filter(o => o.t === 'coin').length >= 3) return;
        if (i >= 0) d.objs.splice(i, 1);
        else if (d.objs.length >= 1500) return;
        d.objs.push(n);
      }
    }
    d.ok = false; rebuild(); editorBar(); store();
  }
  $('editor').addEventListener('pointerdown', e => {
    if (e.target.closest('button,#tools,#ebar,#sharebox')) return;
    e.preventDefault(); ed.drag = { at: local(e)[0], x: ed.x, id: e.pointerId };
    if (ed.tool !== 'hand') paint(e, true);
  });
  $('editor').addEventListener('pointermove', e => {
    if (!ed.drag || e.pointerId !== ed.drag.id) return;
    if (ed.tool === 'hand') ed.x = Math.max(0, ed.drag.x - (local(e)[0] - ed.drag.at) / R.S);
    else paint(e, false);
  });
  function undo() {
    const u = ed.undo.pop(); if (!u) return;
    ed.slot = u.slot; slot().objs = u.objs; slot().theme = u.theme; slot().ok = false; rebuild(); editorBar(); store();
  }
  /* code de niveau : texte à copier, à envoyer et à coller */
  const encode = d => 'VTG1.' + btoa(JSON.stringify([d.theme, d.objs.map(o => [o.t, o.x, o.y, o.k || (o.down ? 'down' : '')])]));
  function decode(text) {
    const [theme, list] = JSON.parse(atob(text.trim().replace(/^VTG1\./, '')));
    const known = new Set(TOOLS.map(t => t[0])); let coins = 0;
    const objs = [];
    for (const [t, x, y, k] of list.slice(0, 1500)) {
      const key = k ? t + ':' + k : t;
      if (!known.has(key)) continue;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 6 || x > 1200 || y < 0 || y > 9) continue;
      if (t === 'coin' && ++coins > 3) continue;
      objs.push(t === 's' ? { t, x, y, down: k === 'down' } : t === 'pad' ? { t, x, y, k, down: false } : k ? { t, x, y, k } : { t, x, y });
    }
    if (!objs.length) throw new Error('vide');
    return { theme: EDIT_THEMES.includes(theme) ? theme : 'azur', objs, ok: false };
  }
  function share() {
    $('sharebox').hidden = false; $('code').value = slot().objs.length ? encode(slot()) : ''; $('smsg').textContent = `Niveau ${ed.slot + 1} : copie ce code, ou colle celui d’un ami puis Importer.`;
  }
  function copyCode() {
    const t = $('code'); if (!t.value) return;
    const ok = () => { $('smsg').textContent = 'Code copié.'; save.stats.shared++; store(); };
    const fail = () => { t.focus(); t.select(); $('smsg').textContent = 'Sélectionne le code et copie-le à la main.'; };
    navigator.clipboard ? navigator.clipboard.writeText(t.value).then(ok, fail) : fail();
  }
  function importCode() {
    let d; try { d = decode($('code').value); } catch (e) { $('smsg').textContent = 'Ce code n’est pas reconnu. Vérifie qu’il est entier.'; return; }
    remember(); save.custom[ed.slot] = d; ed.x = 0; rebuild(); editorBar(); store(); $('sharebox').hidden = true;
  }
  const testDef = () => ({ id: 'custom' + ed.slot, name: 'Mon niveau ' + (ed.slot + 1), custom: slot(), stars: 0, bpm: 138 + ed.slot * 8, root: 41 + ed.slot * 3, prog: [0, -4, 3, -2] });

  /* ---------- boucle ---------- */
  /* sur un téléphone qui peine, on allège le décor pour garder le jeu fluide */
  const load = { t: 0, n: 0 };
  function watch(raw) {
    if (screen !== 'game' || document.hidden || raw > 0.2) { load.t = load.n = load.slow = 0; return; }
    load.t += raw; if (raw > 0.026) load.slow = (load.slow || 0) + 1; if (++load.n < 90) return;
    const avg = load.t / load.n, bad = (load.slow || 0) > 7 && avg < 0.03; load.t = load.n = load.slow = 0;
    if ((avg > 0.0195 || bad) && save.lite < 2) { save.lite++; R.setLite(save.lite); fit(); store(); }
  }
  /* compteur d'images : images par seconde et nombre d'à-coups depuis le début de la partie */
  const meter = { t: 0, n: 0, slow: 0 };
  function count(raw) {
    const onGame = screen === 'game';
    put('fpsoff', !(save.fps && onGame), v => ($('fps').hidden = v));
    if (!onGame || document.hidden || raw > 0.5) { meter.t = meter.n = 0; return; }
    meter.t += raw; meter.n++; if (raw > 0.028) meter.slow++;
    if (meter.t >= 0.5) { if (save.fps) $('fps').textContent = Math.round(meter.n / meter.t) + ' i/s · ' + meter.slow + ' à-coups'; meter.t = meter.n = 0; }
  }
  const pace = { list: [], step: 0, debt: 0 };
  function steady(raw) {
    if (!(raw > 0) || raw > 0.05) { pace.debt = 0; return Math.min(0.05, raw || 0); }
    pace.list.push(raw); if (pace.list.length >= 40) { const s = pace.list.sort((a, b) => a - b); pace.step = s[20]; pace.list = []; }
    const T = pace.step, n = T ? Math.round(raw / T) : 0;
    if (!n || n > 3 || Math.abs(raw - n * T) > T * 0.35) return raw;
    pace.debt += raw - n * T; const fix = pace.debt * 0.04; pace.debt -= fix;
    return n * T + fix;
  }
  function frame(now) {
    watch((now - last) / 1000); count((now - last) / 1000);
    const dt = steady((now - last) / 1000); last = now; clock += dt;
    if (screen === 'editor') {
      R.camera(ed.x, -2.4);
      const p = VT.newPlayer(ed.level); p.dead = true; p.x = ed.x + 6; p.t = 0;
      R.draw(ed.level, p, look(), { editor: true, time: clock, pulse: 0, rot: 0, marks: [], deco: DECO_OF[slot().theme] || 'ville' }, dt);
    } else if (G) {
      if (screen === 'game') update(G, dt);
      const pulse = Math.pow(1 - (G.p.t * G.song.bpm / 60 % 1), 3);
      const deco = G.def.sector != null ? VT.SECTORS[G.def.sector].deco : G.def.custom ? DECO_OF[G.def.custom.theme] || 'ville' : G.def.noel ? 'noel' : 'ville';
      R.draw(G.level, smooth(G), look(), {
        ghost: ghostAt(G, smooth(G).t), snow: festive, time: G.time, pulse, rot: G.rot, deco, live: screen === 'game', attempt: G.attempt, textX: G.textX,
        marks: G.marks, squash: G.squash, calm: save.calm, deaths: save.marks && G.practice ? G.deaths : null, hitbox: save.hitbox && G.practice, owned: G.def.sector != null ? peek(G.def.id).coins : 0,
      }, screen === 'pause' ? 0 : dt);
      const lvl = G.def.sector != null, mine = lvl ? peek(G.def.id).coins | G.p.coins : 0;
      const best = peek(G.def.id).n, v = G.inf ? Math.floor(G.p.x) : pct(G);
      tip(G);
      put('coins', lvl ? mine : -1, m => { $('hcoins').hidden = m < 0; [...$('hcoins').children].forEach((e, k) => e.classList.toggle('on', m > 0 && !!(m & (1 << k)))); });
      put('best', G.inf || G.practice ? -1 : best, b => { $('best').hidden = b < 0; if (b >= 0) $('best').style.left = b + '%'; });
      put('pct', (G.inf ? 'i' : 'n') + v, () => { $('prog').hidden = G.inf; if (!G.inf) $('fill').style.transform = 'scaleX(' + v / 100 + ')'; $('pct').textContent = v + (G.inf ? ' blocs' : ' %'); });
    } else R.home(clock, VT.LEVELS.map(done), look(), dt, festive);
    requestAnimationFrame(frame);
  }

  /* ---------- commandes ---------- */
  const press = () => { if (screen === 'game') { held = true; tapped = true; } };
  /* plusieurs doigts : on tient tant qu'un doigt posé sur le jeu reste en place */
  const fingers = new Set();
  const release = e => { if (!e || e.pointerId == null) { fingers.clear(); held = false; } else if (fingers.delete(e.pointerId) && !fingers.size) held = false; if (!e || !e.pointerId || (ed.drag && e.pointerId === ed.drag.id)) ed.drag = null; };
  $('app').addEventListener('pointerdown', e => { A.init(); if (screen === 'game' && !e.target.closest('button')) { e.preventDefault(); fingers.add(e.pointerId); press(); } });
  addEventListener('pointerup', release); addEventListener('pointercancel', release); addEventListener('blur', () => release());
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    const k = e.code;
    if (e.target.tagName === 'TEXTAREA') return;
    if (screen === 'splash') enter();
    else if (screen === 'story' && ['Space', 'Enter'].includes(k)) { e.preventDefault(); advance(); }
    else if (screen === 'game' && ['Space', 'ArrowUp', 'KeyW'].includes(k)) { e.preventDefault(); if (!e.repeat) press(); }
    else if (k === 'Escape' || k === 'KeyP') { if (screen === 'game') pause(); else if (screen === 'pause') resume(); }
    else if (screen === 'game' && k === 'KeyZ') checkpoint();
    else if (screen === 'game' && k === 'KeyX') uncheck();
    else if (screen === 'editor' && k === 'ArrowLeft') ed.x = Math.max(0, ed.x - 4);
    else if (screen === 'editor' && k === 'ArrowRight') ed.x += 4;
  });
  addEventListener('keyup', e => { if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) held = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'game') pause(); });

  function pause() { if (!G || G.p.won) return; held = false; fingers.clear(); A.stop(); toggles(); show('pause'); }
  function resume() { show('game'); if (G.wait <= 0) A.start(G.practice ? PRACTICE_SONG : tune(G), G.practice ? 0 : G.p.t / rate()); }
  function quit() {
    A.stop(); menuOn = false; const custom = G && G.def.custom; store(); G = null;
    if (custom) openEditor(); else show('levels');
  }
  function toggles() {
    $('tmusic').textContent = 'Musique : ' + (save.music ? 'oui' : 'non');
    $('tsfx').textContent = 'Sons : ' + (save.sfx ? 'oui' : 'non');
    $('thit').textContent = 'Zones de collision : ' + (save.hitbox ? 'oui' : 'non');
    $('thit').hidden = !(G && G.practice);
    $('smusic').textContent = 'Musique : ' + (save.music ? 'oui' : 'non'); $('ssfx').textContent = 'Sons : ' + (save.sfx ? 'oui' : 'non');
    $('scalm').textContent = 'Flashs et secousses : ' + (save.calm ? 'non' : 'oui'); $('srate').textContent = $('lrate').textContent = 'Rythme : ' + RATE_NAMES[save.rate]; $('sghost').textContent = 'Fantôme du record : ' + (save.ghost ? 'oui' : 'non'); $('sfps').textContent = 'Compteur d’images : ' + (save.fps ? 'oui' : 'non'); $('plite').textContent = 'Décor : ' + ['complet', 'allégé', 'minimal'][save.lite]; $('slite').textContent = 'Décor : ' + ['complet', 'allégé', 'minimal'][save.lite]; $('smarks').textContent = 'Croix des chutes (entraînement) : ' + (save.marks ? 'oui' : 'non');
  }
  function enter() { A.init(); show('home'); }
  const on = (id, f) => ($(id).onclick = () => { A.init(); f(); $(id).blur(); });
  const go = name => () => { A.sfx('click'); show(name); };
  on('settings_', go('settings')); on('back4', go('home'));
  on('smusic', () => { save.music = A.opt.music = !save.music; store(); toggles(); if (save.music) A.menu(); else A.stop(); });
  on('ssfx', () => { save.sfx = A.opt.sfx = !save.sfx; store(); toggles(); });
  on('scalm', () => { save.calm = !save.calm; store(); toggles(); });
  on('smarks', () => { save.marks = !save.marks; store(); toggles(); });
  on('slite', () => { save.lite = (save.lite + 1) % 3; R.setLite(save.lite); fit(); store(); toggles(); });
  const faster = () => { save.rate = (save.rate + 1) % RATES.length; store(); toggles(); A.sfx('click'); };
  on('srate', faster); on('lrate', faster);
  on('sghost', () => { save.ghost = !save.ghost; store(); toggles(); });
  on('sfps', () => { save.fps = !save.fps; store(); toggles(); });
  on('plite', () => { save.lite = (save.lite + 1) % 3; R.setLite(save.lite); fit(); store(); toggles(); });
  on('sreplay', () => tell('boss1', () => show('settings')));
  on('skip', endStory);
  $('story').onclick = e => { if (!e.target.closest('button')) advance(); };

  $('splash').onclick = enter;
  on('play', go('levels')); on('custom', go('garage')); on('troph', go('trophies')); on('workshop', () => { A.sfx('click'); openEditor(); });
  on('back1', go('home')); on('back2', go('home')); on('back3', go('home'));
  document.querySelectorAll('#stabs button').forEach((b, i) => (b.onclick = () => { tab = i; sel = 0; A.sfx('click'); levels(); }));
  document.querySelectorAll('#gtabs button').forEach(b => (b.onclick = () => { gtab = b.dataset.tab; A.sfx('click'); garage(); }));
  on('normal', () => play(entries()[sel], false)); on('practice', () => play(entries()[sel], true));
  on('pausebtn', pause); on('resume', resume); on('quit', quit);
  on('restart', () => { G.marks = []; G.wait = 0; A.stop(); respawn(G); show('game'); if (G.practice) A.start(PRACTICE_SONG, 0); });
  on('cp', checkpoint); on('uncp', uncheck);
  on('tmusic', () => { save.music = A.opt.music = !save.music; store(); toggles(); });
  on('tsfx', () => { save.sfx = A.opt.sfx = !save.sfx; store(); toggles(); });
  on('thit', () => { save.hitbox = !save.hitbox; store(); toggles(); });
  on('again', () => play(G.def, G.practice)); on('wquit', quit);
  on('wnext', () => { const d = VT.LEVELS[VT.LEVELS.indexOf(G.def) + 1]; tab = d.sector; sel = VT.SECTORS[tab].ids.indexOf(d.id); play(d, false); });
  on('eback', () => { A.sfx('click'); show('home'); });
  on('etest', () => play(testDef(), false)); on('etry', () => { if (slot().objs.length) play(testDef(), true); });
  on('etheme', () => { remember(); slot().theme = EDIT_THEMES[(EDIT_THEMES.indexOf(slot().theme) + 1) % EDIT_THEMES.length]; rebuild(); store(); });
  on('eundo', undo); on('eshare', share); on('scopy', copyCode); on('simport', importCode); on('sclose', () => ($('sharebox').hidden = true));
  on('eleft', () => (ed.x = Math.max(0, ed.x - 8))); on('eright', () => (ed.x += 8));
  document.querySelectorAll('.slot').forEach((b, i) => (b.onclick = () => { ed.slot = i; ed.x = 0; rebuild(); editorBar(); A.sfx('click'); }));

  if (!save.tuned) { save.tuned = true; if (window.matchMedia && matchMedia('(pointer: coarse)').matches) save.lite = Math.max(1, save.lite); store(); }
  R.setLite(save.lite); fit(); requestAnimationFrame(frame);
  window.claude?.hot?.snapshot(() => ({ tab, sel }));
  const boot = d => { if (d && d.tab != null) { tab = d.tab; sel = d.sel; show('home'); } };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
  if (location.hash === '#test') window.__vt = { play: (i, pr) => play(VT.LEVELS[i], pr), show, openEditor, get G() { return G; }, save };
})();
