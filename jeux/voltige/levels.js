/* VOLTIGE — construction des niveaux. Un curseur avance et pose des motifs. */
(function (G) {
  const VT = G.VT;
  let uid = 1;

  function Builder(seed) {
    const b = { objs: [], x: 14, v: 1, themes: [], darks: [], ceil: null, seed: seed || 7 };
    const push = o => { o.id = uid++; b.objs.push(o); return o; };
    b.rnd = () => (b.seed = (b.seed * 16807) % 2147483647) / 2147483647;
    b.block = (x, y, w, h) => push({ t: 'b', x, y, w: w || 1, h: h || 1 });
    b.spike = (x, y, n, o) => { for (let i = 0; i < (n || 1); i++) push(Object.assign({ t: 's', x: x + i, y }, o)); };
    b.saw = (x, y, r) => push({ t: 'saw', x, y, r: r || 1 });
    b.orb = (x, y, k) => push({ t: 'orb', x, y, k: k || 'jaune' });
    b.pad = (x, y, k, down) => push({ t: 'pad', x, y, k: k || 'jaune', down: !!down });
    b.coin = (x, y) => push({ t: 'coin', x, y, n: b.coinN++ });
    b.coinN = 0;
    b.gap = n => { b.x += n; return b; };
    b.color = t => { b.themes.push({ x: b.themes.length ? b.x : 0, t }); return b; };
    b.portal = (k, ceil) => {
      if (k === 'duo') { b.ceil = ceil || 9; push({ t: 'portal', x: b.x, y: 1, k, ceil: b.ceil }); b.x += 8; return b; }
      if (k === 'solo') { b.ceil = ceil || null; push({ t: 'portal', x: b.x, y: 1, k, ceil: b.ceil }); b.x += ceil ? 6 : [12, 14, 17, 20, 23][b.v]; return b; }
      const isMode = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing'].includes(k);
      /* en quittant un couloir, on peut arriver de tout en haut : il faut le temps d'atterrir */
      const landing = isMode && !ceil && b.ceil;
      if (isMode) b.ceil = ceil || null;
      push({ t: 'portal', x: b.x, y: 1, k, ceil: b.ceil }); b.x += landing ? [12, 14, 17, 20, 23][b.v] : 6;
      if (k[0] === 'v') b.v = +k[1];
      return b;
    };
    b.speed = n => b.portal('v' + n);
    /* coupure de courant : purement visuelle, le parcours reste le même */
    b.off = () => { b.darks.push([b.x, 1e9]); return b; };
    b.on = () => { b.darks[b.darks.length - 1][1] = b.x; return b; };

    b.mover = (x, y, r, a, per, ph) => push({ t: 'saw', x, y, r, move: { a, per, ph: ph || 0 } });
    b.timeAt = x => { let t = 0, last = 0, v = 1; for (const o of b.objs) if (o.t === 'portal' && o.k[0] === 'v' && o.x < x) { t += (o.x - last) / VT.SPEEDS[v]; last = o.x; v = +o.k[1]; } return t + (x - last) / VT.SPEEDS[v]; };
    /* phase réglée pour que la scie soit tout en haut (s=1) ou tout en bas (s=-1) quand on arrive */
    const phase = (x, per, s) => (((s * 0.25 - b.timeAt(x - 0.5) / per) % 1) + 1) % 1;
    b.hints = [];
    b.hint = text => { b.hints.push({ x: b.x, text }); return b; };
    b.laser = (x, y, w) => push({ t: 'laser', x, y, w, h: 0.4 });
    b.low = (n, after) => { /* rayons au sol : sauter par-dessus */
      for (let i = 0; i < n; i++) { b.laser(b.x, 0, 2.4); b.x += 9.5; } b.x += after ?? 3; return b; };
    b.high = (len, after) => { /* rayon en hauteur : surtout ne pas sauter */
      b.laser(b.x, 2.3, len); b.x += len + (after ?? 7); return b; };
    b.volley = (n, after) => { /* rayons alternés bas puis haut */
      for (let i = 0; i < n; i++) { b.low(1, 0); b.high(8, 6); } b.x += after ?? 3; return b; };
    b.bars = (n, after) => { /* barres laser dans un couloir */
      const H = b.ceil || 10; for (let i = 0; i < n; i++) { b.laser(b.x, [H * 0.3, H * 0.65, H * 0.48][i % 3], 4); b.x += 11; } b.x += after ?? 3; return b; };
    b.mirror = (n, space, after) => { /* duo : pics en quinconce, au sol puis au plafond */
      const H = b.ceil || 9; for (let i = 0; i < n; i++) { const top = i % 2; b.spike(b.x, top ? H - 1 : 0, i % 4 > 1 ? 2 : 1, { down: !!top }); b.x += space || 9.5; } b.x += after ?? 3; return b; };
    b.tele = (len, after) => { /* téléporteur : on arrive sur un toit, au-dessus des pics */
      const x = b.x; push({ t: 'tp', x, y: 4 }); b.block(x, 3, len, 1); b.spike(x + 3, 0, len - 6);
      for (let i = 9; i < len - 4; i += 9) b.spike(x + i, 4, 1);
      b.x = x + len + (after ?? 14); return b; };
    b.trams = (n, after) => { /* scies qui montent et descendent : sauter ou passer dessous */
      for (let i = 0; i < n; i++) { b.mover(b.x + 1, 3.1, 0.8, 2.6, 1.6, phase(b.x + 1, 1.6, i % 2 ? -1 : 1)); b.x += 9; } b.x += after ?? 4; return b; };
    b.presses = (n, after) => { /* scies pilons dans un couloir */
      const H = b.ceil || 10; for (let i = 0; i < n; i++) { b.mover(b.x, H / 2, 1.3, H / 2 - 1.6, 1.8, phase(b.x, 1.8, i % 2 ? 1 : -1)); b.x += 11; } b.x += after ?? 3; return b; };
    b.dash = (len, after) => { /* orbe turbo : maintenir pour filer au-dessus des pics */
      const x = b.x; b.orb(x + 3, 1.6, 'dash'); b.spike(x + 5, 0, len);
      for (let i = 9; i < len - 2; i += 9) b.saw(x + i, 5, 1.2);
      b.x = x + 5 + len + (after ?? 8); return b; };

    /* ----- motifs au sol (cube / robot) ----- */
    b.spikes = (n, after) => { b.spike(b.x, 0, n); b.x += n + (after ?? 7); return b; };
    b.step = (w, after) => { b.block(b.x, 0, w || 2, 1); b.x += (w || 2) + (after ?? 6); return b; };
    b.stairs = (n, after) => { for (let i = 0; i < n; i++) b.block(b.x + i * 4, 0, 2, i + 1); b.x += n * 4 - 2 + (after ?? 8); return b; };
    b.pit = (n, after) => { /* plateformes au-dessus des pics */
      b.block(b.x, 0, 2, 1); let x = b.x + 2;
      for (let i = 0; i < n; i++) { b.spike(x, 0, 3); b.block(x + 3, 0, 2, 1); x += 5; }
      b.x = x + (after ?? 7); return b; };
    b.climb = (n, after) => { /* escalier flottant au-dessus des pics */
      let x = b.x; b.block(x, 0, 3, 1); x += 3; const start = x;
      for (let i = 0; i < n; i++) { b.block(x + 2, 1 + (i % 2 ? 0 : 1), 2, 0.6); x += 4; }
      b.spike(start, 0, x - start); b.x = x + (after ?? 8); return b; };
    b.orbs = (n, k, after) => { /* chaîne d'orbes au-dessus d'un fossé */
      const x0 = b.x; b.spike(x0 + 2, 0, n * 4);
      for (let i = 0; i < n; i++) b.orb(x0 + 3.6 + i * 4, 1.9, k);
      b.x = x0 + n * 4 + 2 + (after ?? 7); return b; };
    b.launch = (k, after) => { /* tremplin par-dessus un mur */
      b.pad(b.x, 0, k || 'jaune'); b.spike(b.x + 3, 0, 1); b.block(b.x + 4, 0, 1, 2);
      b.x += 6 + (after ?? 7); return b; };
    b.tunnel = (len, after) => { /* plafond bas : ne pas sauter trop tôt */
      b.block(b.x, 3.2, len, 1); for (let i = 5; i < len - 3; i += 8) b.spike(b.x + i, 0, 1);
      b.x += len + (after ?? 7); return b; };
    b.flip = (len, after) => { /* passage gravité inversée */
      const x = b.x; push({ t: 'portal', x, y: 1, k: 'gravite-inv', ceil: b.ceil });
      b.block(x, 6, len, 2);
      for (let i = 11; i < len - 8; i += 9) b.spike(x + i, 5, 1, { down: true });
      push({ t: 'portal', x: x + len - 4, y: 4, k: 'gravite', ceil: b.ceil });
      b.spike(x + 6, 0, len - 12); b.x = x + len + (after ?? 9); return b; };
    b.bluehop = (after) => { /* orbe bleue puis retour */
      const x = b.x; b.block(x + 4, 6, 13, 1); b.spike(x + 3, 0, 12);
      b.spike(x + 16, 5, 1, { down: true }); /* orbe manquée : on le sait tout de suite */
      b.orb(x + 3.4, 2, 'bleu'); b.orb(x + 13.5, 4.3, 'bleu');
      /* filet : on repart toujours à l'endroit, jamais de chute mystérieuse plus loin */
      push({ t: 'portal', x: x + 19, y: 4, k: 'gravite', ceil: b.ceil }); b.x = x + 16 + (after ?? 14); return b; };

    /* ----- couloirs (vaisseau, ovni, onde) ----- */
    b.tube = (len, gap, amp, period, o) => {
      o = o || {}; const H = b.ceil || 10, x0 = b.x, w = o.w || 2;
      for (let i = 0; i < len; i += w) {
        const fade = Math.min(1, i / 8, (len - i) / 8);
        const c = H / 2 + Math.sin(i / period * Math.PI * 2) * amp * fade;
        const g = gap + (1 - fade) * 3;
        const lo = Math.max(0, Math.round((c - g / 2) * 2) / 2), hi = Math.min(H, Math.round((c + g / 2) * 2) / 2);
        if (lo > 0) b.block(x0 + i, 0, w, lo);
        if (hi < H) b.block(x0 + i, hi, w, H - hi);
      }
      b.x = x0 + len; return b; };
    b.pillars = (n, gap, space, after) => { /* portes à franchir */
      const H = b.ceil || 10;
      for (let i = 0; i < n; i++) {
        const c = Math.round(H / 2 + (i % 2 ? -1 : 1) * (0.6 + b.rnd() * 1.4));
        const lo = Math.max(0.5, c - gap / 2), hi = Math.min(H - 0.5, c + gap / 2);
        b.block(b.x, 0, 2, lo); b.block(b.x, hi, 2, H - hi); b.x += space;
      }
      b.x += after ?? 3; return b; };

    /* ----- boule / araignée : obstacles alternés sol / plafond ----- */
    b.alt = (n, space, kind, after) => {
      const H = b.ceil || 8; let side = 0;
      for (let i = 0; i < n; i++) {
        if (kind === 'saw' && i % 3 === 2) b.saw(b.x + 1, side ? H : 0, 1.4);
        else if (i % 2) b.block(b.x, side ? H - 1 : 0, 1, 1), b.spike(b.x + 1, side ? H - 1 : 0, 2, { down: !!side });
        else b.spike(b.x, side ? H - 1 : 0, 3, { down: !!side });
        side ^= 1; b.x += space;
      }
      b.x += after ?? 4; return b; };

    b.finish = () => { b.x += 8; push({ t: 'end', x: b.x, y: 0 }); return b; };
    return b;
  }

  /* Couleurs : [ciel haut, ciel bas, sol, accent] */
  const T = {
    azur: ['#0b2a6f', '#1b6fd1', '#0a1f55', '#4ff0ff'], corail: ['#5a1040', '#e0486a', '#3b0a2c', '#ffd166'],
    menthe: ['#043c43', '#0fa38f', '#032b31', '#c8ff7a'], violet: ['#1d0b4e', '#6b34d6', '#140735', '#ff7ae0'],
    braise: ['#3d0a0a', '#d9461f', '#280606', '#ffe27a'], nuit: ['#05061a', '#232a6b', '#03040f', '#8fa2ff'],
    soleil: ['#7a2c00', '#f29a1f', '#4a1a00', '#fff3b0'], glace: ['#123a5c', '#6fc3e0', '#0c2942', '#ffffff'],
    noel: ['#04101f', '#14564c', '#081a22', '#ff8a8a'], orage: ['#070b1f', '#2c4675', '#0a1028', '#bfe4ff'], aube: ['#2a1c66', '#ef6f8f', '#1b1244', '#ffe59a'], magenta: ['#3a0050', '#c4149a', '#240033', '#59ffd0'], acier: ['#151b24', '#4a5a73', '#0d1117', '#ff8a5c'],
  };

  const BASE = [
    { id: 'etincelle', name: 'Première Étincelle', diff: 'Facile', stars: 2, bpm: 128, root: 45, prog: [0, -4, 3, -2], make(b) {
      b.color('azur'); b.hint('Touche pour sauter'); b.spikes(1).spikes(1).hint('Reste appuyé pour enchaîner'); b.step(3).spikes(2).spikes(1);
      b.step(2, 3).step(2, 7); b.coin(b.x - 4, 3); b.spikes(2);
      b.color('violet'); b.stairs(3).spikes(2).pit(2).tunnel(20).spikes(1).launch('jaune');
      b.color('menthe'); b.spikes(2).hint('Touche quand tu es dans l’orbe').orbs(1).spikes(1).orbs(2); b.coin(b.x + 2, 3); b.gap(8);
      b.hint('Jet : maintiens pour monter'); b.portal('ship', 10); b.tube(90, 6, 1.6, 45); b.coin(b.x - 45, 7); b.gap(4); b.portal('cube');
      b.color('corail'); b.spikes(2).step(3).stairs(3).spikes(1, 6).spikes(2).pit(3).launch('jaune').spikes(2).finish(); } },
    { id: 'court-circuit', name: 'Court-Circuit', diff: 'Normal', stars: 3, bpm: 134, root: 43, prog: [0, 3, -2, 5], make(b) {
      b.color('menthe'); b.spikes(2).spikes(2).orbs(2).step(2, 2).spikes(2).pit(2);
      b.launch('jaune').climb(4); b.coin(b.x - 14, 4.5);
      b.color('soleil'); b.portal('ship', 10); b.tube(60, 5, 2, 36).gap(4); b.tube(40, 4.5, 1.5, 28); b.coin(b.x - 20, 5); b.gap(3); b.portal('cube');
      b.color('magenta'); b.spikes(3).tunnel(26).orbs(3).spikes(2).stairs(4);
      b.speed(2); b.color('corail'); b.spikes(2).spikes(1).spikes(3).pit(3); b.coin(b.x - 3, 3.2); b.launch('rouge', 10).spikes(2);
      b.speed(1); b.color('menthe'); b.orbs(2, 'rose').step(2).spikes(3).finish(); } },
    { id: 'orbite', name: 'Orbite Basse', diff: 'Difficile', stars: 5, bpm: 140, root: 40, prog: [0, -2, -4, -5], make(b) {
      b.color('nuit'); b.spikes(2).orbs(3).bluehop().spikes(3).flip(44);
      b.color('violet'); b.portal('ball', 8); b.alt(8, 8); b.coin(b.x - 14, 3.5); b.alt(8, 7.5, 'saw'); b.portal('cube');
      b.color('azur'); b.spikes(2).orbs(2, 'rouge', 10).pit(3).bluehop(); b.coin(b.x - 18, 4.6);
      b.speed(2); b.color('magenta'); b.portal('ship', 10); b.tube(100, 4.8, 2.1, 44); b.coin(b.x - 34, 4); b.gap(3); b.portal('cube');
      b.color('nuit'); b.spikes(3).flip(50).launch().orbs(3).spikes(3).finish(); } },
    { id: 'haute-tension', name: 'Haute Tension', diff: 'Difficile', stars: 6, bpm: 148, root: 47, prog: [0, 0, 3, -2], make(b) {
      b.color('braise'); b.speed(2); b.spikes(2).spikes(3).orbs(2).launch().pit(2);
      b.portal('ufo', 10); b.pillars(8, 4.5, 9); b.coin(b.x - 8, 5); b.pillars(5, 4, 8.5); b.portal('cube');
      b.color('soleil'); b.tunnel(30).climb(5).orbs(3, 'rose');
      b.portal('mini'); b.spikes(2).spikes(2).step(2).pit(2); b.coin(b.x - 11, 2); b.portal('grand');
      b.speed(3); b.color('acier'); b.spikes(3).spikes(2, 9).orbs(2).launch('rouge', 12);
      b.speed(2); b.portal('ball', 8); b.alt(10, 8.5, 'saw'); b.portal('ufo', 10); b.pillars(6, 4, 9); b.coin(b.x - 6, 5); b.portal('cube');
      b.color('braise'); b.spikes(3).stairs(4).spikes(3).finish(); } },
    { id: 'onde', name: 'Onde de Choc', diff: 'Très difficile', stars: 8, bpm: 156, root: 42, prog: [0, -4, -5, -7], make(b) {
      b.color('magenta'); b.speed(2); b.spikes(3).orbs(3).bluehop();
      b.portal('wave', 10); b.tube(60, 4.6, 2, 24, { w: 1 }); b.coin(b.x - 30, 5); b.tube(50, 4, 2, 20, { w: 1 }); b.gap(4); b.portal('cube');
      b.color('glace'); b.spikes(3).flip(44).orbs(2, 'vert' === 0 ? '' : 'jaune').climb(4);
      b.portal('ship', 9); b.portal('mini'); b.tube(70, 3.4, 1.8, 36); b.coin(b.x - 18, 4); b.portal('grand'); b.gap(3);
      b.speed(3); b.color('violet'); b.portal('wave', 10); b.tube(90, 4.4, 2.2, 30, { w: 1 }); b.gap(4);
      b.portal('mini'); b.tube(40, 3.6, 1, 34, { w: 1 }); b.coin(b.x - 12, 5); b.portal('grand'); b.portal('cube');
      b.speed(2); b.color('magenta'); b.launch().spikes(3).orbs(3).spikes(3).finish(); } },
    { id: 'mecanique', name: 'Mécanique Céleste', diff: 'Très difficile', stars: 9, bpm: 150, root: 38, prog: [0, 3, 5, -2], make(b) {
      b.color('acier'); b.portal('robot'); b.spikes(1).spikes(3).step(2).spikes(4, 8).stairs(3).spikes(2);
      b.pit(3); b.coin(b.x - 14, 4); b.tunnel(30).spikes(4, 8).climb(4);
      b.color('glace'); b.speed(2); b.portal('cube'); b.orbs(3).flip(50); b.coin(b.x - 30, 2.5); b.bluehop();
      b.color('nuit'); b.portal('ship', 10); b.tube(50, 4, 2, 30); b.portal('gravite-inv'); b.tube(60, 4, 2.2, 32); b.portal('gravite'); b.tube(30, 4, 1, 26); b.gap(3);
      b.portal('ball', 8); b.speed(3); b.alt(12, 9, 'saw'); b.speed(2); b.portal('robot'); b.color('braise');
      b.spikes(4, 8).spikes(2).stairs(3).spikes(4, 8); b.coin(b.x - 7, 3); b.finish(); } },
    { id: 'tisseuse', name: 'La Tisseuse', diff: 'Extrême', stars: 10, bpm: 162, root: 44, prog: [0, -2, 3, 1], make(b) {
      b.color('violet'); b.speed(2); b.spikes(3).pit(3);
      b.portal('spider', 8); b.alt(10, 7); b.coin(b.x - 18, 3.5); b.alt(9, 6, 'saw');
      b.speed(3); b.color('magenta'); b.alt(14, 6.5); b.coin(b.x - 9, 3.5);
      b.portal('wave', 10); b.speed(2); b.tube(70, 4, 2.4, 22, { w: 1 }); b.gap(4); b.portal('ufo', 10); b.pillars(9, 3.8, 8.5); b.portal('cube');
      b.color('menthe'); b.speed(3); b.spikes(3).orbs(3).launch().spikes(3, 9);
      b.portal('spider', 9); b.alt(12, 7, 'saw'); b.coin(b.x - 14, 4); b.portal('cube'); b.spikes(3).stairs(3).finish(); } },
    { id: 'surcharge', name: 'Surcharge', diff: 'Démoniaque', stars: 14, bpm: 172, root: 41, prog: [0, 1, -4, -2], make(b) {
      b.color('braise'); b.speed(3); b.spikes(3).orbs(4).bluehop().spikes(3).launch('rouge', 12);
      b.portal('ship', 9); b.tube(100, 3.6, 2, 40); b.coin(b.x - 40, 4.5); b.gap(3); b.portal('wave', 10); b.tube(90, 3.8, 2.4, 26, { w: 1 }); b.gap(4);
      b.portal('ball', 8); b.color('nuit'); b.alt(12, 9, 'saw'); b.portal('cube');
      b.speed(2); b.portal('mini'); b.spikes(2).orbs(3).pit(3); b.coin(b.x - 11, 2); b.portal('grand'); b.speed(3);
      b.color('magenta'); b.flip(56).portal('ufo', 10); b.pillars(8, 3.6, 10); b.portal('spider', 8); b.alt(14, 7, 'saw');
      b.speed(4); b.color('soleil'); b.portal('wave', 10); b.tube(100, 4.4, 2, 46, { w: 1 }); b.gap(4); b.portal('ship', 10); b.tube(90, 4.2, 2, 60); b.coin(b.x - 30, 5); b.gap(4);
      b.portal('cube'); b.speed(3); b.spikes(3).orbs(3).spikes(3, 9).spikes(3).finish(); } },
  ];

  const NEW = [
    { id: 'tramway', name: 'Dernier Tramway', diff: 'Normal', stars: 4, bpm: 136, root: 48, prog: [0, -3, -5, -1], make(b) {
      b.color('soleil'); b.spikes(2).trams(2).step(3).spikes(1).orbs(2).trams(3); b.coin(b.x - 12, 1);
      b.color('menthe'); b.pit(3).launch().spikes(2).stairs(3).trams(2);
      b.portal('ship', 10); b.tube(40, 5.5, 1.5, 30); b.gap(3); b.presses(4); b.coin(b.x - 9, 2); b.tube(36, 5, 1.6, 30); b.portal('cube');
      b.color('corail'); b.speed(2); b.spikes(3).trams(4); b.coin(b.x - 17, 1); b.orbs(2, 'rose').spikes(2).pit(2).spikes(3).finish(); } },
    { id: 'marteau', name: 'Marteau-Pilon', diff: 'Difficile', stars: 6, bpm: 144, root: 39, prog: [0, 0, -2, 1], make(b) {
      b.color('acier'); b.speed(2); b.spikes(3).trams(3).tunnel(26).orbs(3);
      b.portal('ufo', 10); b.presses(6); b.coin(b.x - 8, 5); b.pillars(5, 4.4, 9); b.portal('cube');
      b.color('braise'); b.launch('rouge', 10).climb(4).trams(3); b.coin(b.x - 8, 1);
      b.portal('robot'); b.spikes(4, 8).stairs(3).spikes(3).trams(2);
      b.portal('ball', 8); b.alt(10, 8.5, 'saw'); b.coin(b.x - 13, 3.5); b.portal('cube');
      b.color('soleil'); b.spikes(3).orbs(3, 'rouge', 10).pit(3).spikes(3).finish(); } },
    { id: 'balancier', name: 'Le Balancier', diff: 'Très difficile', stars: 8, bpm: 152, root: 46, prog: [0, -5, -3, -7], make(b) {
      b.color('glace'); b.speed(2); b.spikes(3).orbs(3).trams(2);
      b.portal('swing', 10); b.tube(70, 5.6, 1.6, 40); b.coin(b.x - 30, 5); b.gap(3); b.presses(5); b.tube(50, 5, 1.8, 36); b.portal('cube');
      b.color('violet'); b.flip(50).bluehop().trams(3); b.coin(b.x - 8, 1);
      b.speed(3); b.portal('swing', 9); b.color('nuit'); b.pillars(8, 4.4, 11); b.tube(60, 4.6, 1.6, 44); b.coin(b.x - 22, 4.5); b.portal('cube');
      b.color('glace'); b.spikes(3).launch().orbs(3).spikes(3).finish(); } },
    { id: 'fusion', name: 'Fusion Froide', diff: 'Extrême', stars: 10, bpm: 160, root: 37, prog: [0, 1, 0, -2], make(b) {
      b.color('nuit'); b.speed(2); b.spikes(2).dash(16).spikes(3).dash(26); b.coin(b.x - 19, 1.8); b.orbs(3).trams(3);
      b.color('magenta'); b.speed(3); b.dash(30).pit(3).spikes(3);
      b.portal('wave', 10); b.tube(80, 4.2, 2.3, 26, { w: 1 }); b.gap(4); b.coin(b.x - 3, 5); b.portal('swing', 10); b.presses(6); b.portal('cube');
      b.color('braise'); b.dash(22).launch('rouge', 12).spikes(3);
      b.portal('ship', 9); b.tube(60, 3.8, 1.8, 40); b.presses(4); b.coin(b.x - 9, 1.5); b.portal('cube');
      b.color('nuit'); b.dash(34).orbs(3).spikes(3).finish(); } },
  ];
  const BOSS = [
    { id: 'boss1', boss: 1, name: 'Disjoncteur', diff: 'Difficile', stars: 6, bpm: 146, root: 36, prog: [0, 1, 0, -1], make(b) {
      b.color('nuit'); b.speed(2); b.hint('Il riposte : saute les rayons').low(3).hint('Rayon en hauteur : ne saute pas').high(14).spikes(2).volley(2);
      b.color('azur'); b.orbs(2).low(2).trams(2); b.coin(b.x - 9, 1);
      b.portal('ship', 10); b.bars(6); b.coin(b.x - 12, 8); b.tube(40, 5.4, 1.4, 30); b.bars(3); b.portal('cube');
      b.color('corail'); b.volley(3); b.pit(3).launch(); b.high(20).spikes(3).low(4); b.coin(b.x - 9, 1.4); b.spikes(3).finish(); } },
    { id: 'boss2', boss: 2, name: 'Surchauffe', diff: 'Très difficile', stars: 9, bpm: 156, root: 35, prog: [0, -1, 0, 3], make(b) {
      b.color('braise'); b.speed(2); b.low(3).volley(2).spikes(3).orbs(3).high(16).spikes(3);
      b.portal('ufo', 10); b.bars(6); b.coin(b.x - 12, 7.5); b.presses(4); b.portal('cube');
      b.color('acier'); b.speed(3); b.volley(3).dash(26).low(4); b.coin(b.x - 9, 1.4);
      b.portal('wave', 10); b.tube(60, 4.6, 2, 30, { w: 1 }); b.gap(4); b.portal('swing', 10); b.bars(6); b.coin(b.x - 12, 2); b.portal('cube');
      b.color('braise'); b.volley(3).launch('rouge', 12).spikes(3).low(3).finish(); } },
    { id: 'boss3', boss: 3, name: 'Grand Disjoncteur', diff: 'Démoniaque', stars: 12, bpm: 170, root: 34, prog: [0, 1, -2, 1], make(b) {
      b.color('magenta'); b.speed(3); b.low(4).volley(3).orbs(3).bluehop().volley(2);
      b.portal('ship', 9); b.bars(7); b.tube(60, 3.8, 1.8, 40); b.coin(b.x - 24, 4.5); b.presses(4); b.portal('cube');
      b.color('nuit'); b.portal('ball', 8); b.alt(10, 9, 'saw'); b.coin(b.x - 13, 3.5); b.portal('spider', 8); b.alt(12, 7); b.portal('cube');
      b.color('violet'); b.volley(3).dash(30).low(3).portal('mini'); b.spikes(2).orbs(3).portal('grand');
      b.speed(4); b.color('braise'); b.portal('wave', 10); b.tube(100, 4.6, 2, 46, { w: 1 }); b.gap(4); b.portal('ship', 10); b.bars(8); b.coin(b.x - 14, 8); b.portal('cube');
      b.speed(3); b.color('magenta'); b.volley(4).high(20).spikes(3).low(3).finish(); } },
  ];
  const ROOFS = [
    { id: 'reflet', name: 'Reflet', diff: 'Difficile', stars: 7, bpm: 144, root: 49, prog: [0, -3, 2, -5], make(b) {
      b.color('aube'); b.speed(2); b.hint('Téléporteur : garde ton calme').spikes(2).tele(30).spikes(3).stairs(3).tele(36); b.coin(b.x - 24, 4.2);
      b.hint('Duo : un seul doigt pour deux'); b.portal('duo', 9); b.mirror(7, 11); b.coin(b.x - 9, 2.2); b.portal('solo');
      b.color('azur'); b.orbs(3).tele(40).launch().pit(3); b.coin(b.x - 9, 1.6);
      b.color('aube'); b.portal('duo', 9); b.mirror(8, 10); b.portal('solo'); b.spikes(3).finish(); } },
    { id: 'double-courant', name: 'Double Courant', diff: 'Très difficile', stars: 9, bpm: 154, root: 43, prog: [0, 1, -4, -2], make(b) {
      b.color('corail'); b.speed(2); b.spikes(3).tele(30).orbs(3);
      b.portal('duo', 9); b.mirror(6, 9.5); b.coin(b.x - 10, 2.2); b.mirror(6, 8.5); b.portal('solo');
      b.color('violet'); b.trams(3).bluehop(); b.coin(b.x - 8, 1.4);
      b.portal('ship', 10); b.portal('duo', 10); b.bars(5); b.coin(b.x - 8, 7); b.portal('solo', 10); b.portal('cube');
      b.color('aube'); b.tele(40).spikes(3).orbs(2).launch().spikes(3).finish(); } },
    { id: 'ciel-ouvert', name: 'Ciel Ouvert', diff: 'Extrême', stars: 11, bpm: 166, root: 40, prog: [0, -2, 1, -4], make(b) {
      b.color('aube'); b.speed(3); b.spikes(3).tele(42).spikes(3).dash(24);
      b.portal('duo', 9); b.mirror(10, 10); b.coin(b.x - 10, 2.2); b.portal('solo');
      b.color('nuit'); b.portal('swing', 10); b.tube(60, 4.6, 1.8, 44); b.coin(b.x - 16, 4.8); b.gap(3); b.portal('wave', 10); b.tube(60, 4.4, 2.2, 32, { w: 1 }); b.gap(4); b.portal('cube');
      b.color('magenta'); b.tele(42).bluehop().launch('rouge', 12);
      b.portal('ship', 10); b.portal('duo', 10); b.bars(7); b.portal('solo', 10); b.portal('cube'); b.coin(b.x - 8, 1);
      b.color('aube'); b.portal('duo', 9); b.mirror(8, 10.5); b.portal('solo'); b.spikes(3).finish(); } },
  ];
  const STORM = [
    { id: 'averse', name: 'L’Averse', diff: 'Difficile', stars: 8, bpm: 148, root: 42, prog: [0, -2, -5, 1], make(b) {
      b.color('orage'); b.speed(2); b.spikes(3).orbs(3).low(2).trams(3); b.coin(b.x - 8, 1);
      b.hint('Coupure de courant : suis le rythme').off().spikes(2).spikes(3).step(3).orbs(2).on();
      b.portal('ship', 10); b.bars(5); b.coin(b.x - 19, 5); b.portal('cube');
      b.color('azur'); b.launch().pit(3).stairs(3).tele(34); b.coin(b.x - 24, 4.2); b.high(8).spikes(3).volley(1);
      b.color('orage'); b.off().spikes(3).orbs(3).on().spikes(3).finish(); } },
    { id: 'coupure', name: 'Coupure Générale', diff: 'Extrême', stars: 11, bpm: 160, root: 38, prog: [0, 1, -3, -1], make(b) {
      b.color('nuit'); b.speed(3); b.spikes(3).orbs(3).off().spikes(3).bluehop().on();
      b.portal('wave', 10); b.tube(60, 4.4, 2.4, 30, { w: 1 }); b.coin(b.x - 30, 4.6); b.gap(4); b.portal('cube');
      b.color('orage'); b.off().flip(50).on(); b.portal('ball', 8); b.alt(10, 9, 'saw'); b.coin(b.x - 13, 3.5); b.portal('cube');
      b.speed(2); b.portal('duo', 9); b.off().mirror(8, 10).on(); b.portal('solo');
      b.speed(3); b.color('violet'); b.tele(40).dash(24); b.coin(b.x - 5, 1); b.off().spikes(3).orbs(3).spikes(3, 9).on().finish(); } },
    { id: 'boss4', boss: 4, name: 'Cœur d’Orage', diff: 'Démoniaque', stars: 15, bpm: 174, root: 33, prog: [0, -1, 1, -4], make(b) {
      b.color('orage'); b.speed(2); b.hint('L’Orage riposte').low(3).high(9).volley(2); b.coin(b.x - 3, 1);
      b.speed(3); b.spikes(3).orbs(3).tele(42);
      b.portal('ufo', 10); b.bars(6); b.coin(b.x - 8, 5); b.portal('cube');
      b.color('magenta'); b.portal('duo', 9); b.speed(2); b.mirror(10, 10); b.portal('solo');
      b.color('nuit'); b.portal('ship', 10); b.off().bars(7).on(); b.portal('spider', 9); b.alt(12, 7, 'saw'); b.coin(b.x - 14, 4); b.portal('cube');
      b.color('orage'); b.speed(3); b.dash(24).off().spikes(3).orbs(3).spikes(3, 9).on();
      b.color('soleil'); b.volley(2).spikes(3).launch('rouge', 12).spikes(3).finish(); } },
  ];
  /* niveau de fête, à part des 21 : il ne compte pas dans les étoiles */
  VT.NOEL = { id: 'noel', noel: true, name: 'Nuit de Noël', info: 'Rallume le sapin de la ville', stars: 0, bpm: 132, root: 48, prog: [0, 5, -5, -2], make(b) {
    b.color('noel'); b.hint('Joyeux Noël !').spikes(1).spikes(2).step(3).spikes(2).orbs(2).stairs(3).spikes(2).pit(2);
    b.portal('ship', 10); b.tube(44, 6, 1.4, 30); b.portal('cube');
    b.color('aube'); b.spikes(2).tele(32).launch().spikes(3).orbs(3).trams(2);
    b.portal('ball', 9); b.alt(6, 10); b.portal('cube');
    b.color('noel'); b.off().spikes(2).spikes(3).step(2).orbs(2).on().stairs(3).spikes(3).finish(); } };
  const all = BASE.concat(NEW, BOSS, ROOFS, STORM), by = id => all.find(d => d.id === id);
  const SECTORS = [
    { name: 'Les Quais Néon', deco: 'ville', themes: ['azur', 'menthe'], ids: ['etincelle', 'court-circuit', 'tramway', 'orbite', 'boss1'] },
    { name: 'La Fonderie', deco: 'usine', themes: ['braise', 'acier'], ids: ['haute-tension', 'marteau', 'onde', 'balancier', 'boss2'] },
    { name: 'Le Réacteur', deco: 'reacteur', themes: ['violet', 'nuit'], ids: ['mecanique', 'fusion', 'tisseuse', 'surcharge', 'boss3'] },
    { name: 'Les Toits', deco: 'ville', themes: ['aube', 'corail'], ids: ['reflet', 'double-courant', 'ciel-ouvert'] },
    { name: 'L’Orage', deco: 'orage', themes: ['orage', 'nuit'], ids: ['averse', 'coupure', 'boss4'] },
  ];
  const DEFS = [];
  SECTORS.forEach((s, i) => s.ids.forEach(id => DEFS.push(Object.assign(by(id), { sector: i }))));

  /* Défi du jour : un parcours fini, identique pour une date donnée. */
  function daily(seed) {
    const lv = endless(seed); lv.extend(330);
    const end = lv.objs.reduce((m, o) => Math.max(m, o.x + (o.w || 1)), 0) + 10;
    const e = { t: 'end', x: end, y: 0, id: 99999 }; lv.objs.push(e); VT.addIndex(lv, e);
    delete lv.extend; lv.endless = false; lv.length = end; return lv;
  }
  /* Niveaux créés dans l'atelier : liste d'objets sur une grille. */
  const CEIL = { duo: 9, ship: 10, ball: 8, ufo: 10, wave: 10, spider: 8, swing: 10 };
  function custom(data) {
    const objs = []; let id = 1, coins = 0, end = 30, ceil = null, mode = 'cube';
    for (const o of data.objs.slice().sort((a, z) => a.x - z.x)) {
      const n = Object.assign({ id: id++ }, o);
      if (o.t === 'b') { n.w = 1; n.h = 1; }
      if (o.t === 'saw') { n.x = o.x + 0.5; n.y = o.y + 0.5; n.r = 1; if (o.k === 'mobile') n.move = { a: 2.2, per: 1.6, ph: (o.x % 7) / 7 }; }
      if (o.t === 'coin') n.n = coins++;
      if (o.t === 'portal') { if (o.k === 'duo') ceil = ceil || 9; else if (CEIL[o.k]) ceil = CEIL[o.k]; else if (o.k === 'cube' || o.k === 'robot') ceil = null; else if (o.k === 'solo') ceil = ['cube', 'robot'].includes(mode) ? null : ceil;
        if (!['duo', 'solo'].includes(o.k) && (CEIL[o.k] || o.k === 'cube' || o.k === 'robot')) mode = o.k; n.ceil = ceil; }
      objs.push(n); end = Math.max(end, o.x + 14);
    }
    objs.push({ t: 'end', x: end, y: 0, id: id++ });
    return VT.index({ objs, themes: [{ x: 0, t: data.theme || 'azur' }], length: end, mode: 'cube', speed: 1, coins });
  }

  function build(def) {
    uid = 1;
    const b = Builder(def.stars * 97 + 11);
    def.make(b);
    /* portails miroir : posés après coup dans un passage dégagé, sans déplacer un seul obstacle */
    const MIRRORS = { surcharge: [0.3, 0.52], 'double-courant': [0.45, 0.62], 'ciel-ouvert': [0.25, 0.45], coupure: [0.4, 0.55], boss4: [0.5, 0.68], noel: [0.3, 0.5] };
    const spots = MIRRORS[def.id];
    if (spots) {
      const clear = x => !b.objs.some(o => o.t !== 'coin' && o.x < x + 7 && o.x + (o.w || 1) > x - 2);
      let from = 30;
      spots.forEach((f, i) => {
        const want = Math.max(from, Math.round(b.x * f));
        for (let d = 0; d < 90; d++) {
          const x = [want + d, want - d].find(v => v >= from && v < b.x - 20 && clear(v));
          if (x != null) { b.objs.push({ t: 'portal', x, y: 1, k: i % 2 ? 'endroit' : 'miroir', ceil: null, id: 100000 + i }); from = x + 25; break; }
        }
      });
    }
    return VT.index({ objs: b.objs, themes: b.themes, hints: b.hints, darks: b.darks, boss: def.boss || 0, length: b.x, mode: 'cube', speed: 1, coins: b.coinN });
  }

  /* Mode infini : motifs enchaînés, tous partent et reviennent au sol en cube. */
  function endless(seed) {
    uid = 1;
    const b = Builder(seed);
    b.color('azur');
    const level = { objs: b.objs, themes: b.themes, mode: 'cube', speed: 1, coins: 0, endless: true, length: Infinity };
    const names = Object.keys(T);
    let count = 0, done = 0;
    const easy = [() => b.spikes(1), () => b.spikes(2), () => b.step(3), () => b.step(2), () => b.pit(2), () => b.orbs(1), () => b.launch()];
    const hard = [() => b.spikes(3), () => b.tunnel(22), () => b.orbs(3), () => b.pit(3), () => b.climb(4), () => b.bluehop(), () => b.flip(44), () => b.trams(2)];
    level.extend = x => {
      while (b.x < x + 60) {
        const pool = count < 6 ? easy : count < 14 ? easy.concat(hard) : hard.concat(easy.slice(0, 3));
        pool[Math.floor(b.rnd() * pool.length)]();
        count++;
        if (count % 9 === 0) b.color(names[Math.floor(b.rnd() * names.length)]);
        if (count === 12) b.speed(2);
        if (count === 30) b.speed(3);
      }
      for (; done < b.objs.length; done++) VT.addIndex(level, b.objs[done]);
    };
    level.grid = new Map();
    level.extend(0);
    return level;
  }

  VT.THEMES = T; VT.SECTORS = SECTORS; VT.daily = daily; VT.custom = custom; VT.LEVELS = DEFS; VT.build = build; VT.endless = endless;
})(typeof window !== 'undefined' ? window : globalThis);
