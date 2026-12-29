// Gloup en direct : jusqu'à 4 trous dans le même bourg, les places vides tenues par des robots.
// Chaque appareil fait vivre son trou (et, chez le premier arrivé, les robots) ;
// c'est celui qui se fait gober qui le constate. Pas de record : rien n'est vérifié par un serveur.
(() => {
  if (!window.PLAYZO_DIRECT || window.gloupDirect) return;
  window.gloupDirect = true;
  const COULEURS = ['#ffc62b', '#ff5d8f', '#1fd1b2', '#2a7bd6'], ROBOTS = ['Bouffi', 'Lampée', 'Goinfre'];
  const S = salonDirect('gloup', { nom:'Gloup', message:recevoir, change:ajuster });

  let manche = null;            // { n, graine } : la manche commune
  let enJeu = false, fini = false, envoi = 0, suite = 0, veut = false;
  const vus = new Map();        // id -> dernière nouvelle
  // la jauge du prochain régal occupe le bas du milieu : le bandeau du salon passe à droite
  const place = document.createElement('style'); place.textContent = '#gdbar{left:auto;right:8px;transform:none}'; document.head.append(place);
  const par = k => trous.find(h => h.cle === k);
  const aMoi = h => h.cle === S.moi || (h.robot && S.hote());

  /* ---------- Les trous ---------- */
  function trou(cle, rang) {
    const h = nouveauTrou(0); const [x, y] = DEPARTS[rang % 4];
    Object.assign(h, { cle, x, y, cx:x, cy:y, joueur:cle === S.moi, robot:cle[0] === 'b' && cle.length === 2 });
    h.nom = h.robot ? ROBOTS[+cle[1] % 3] : S.noms[cle] || 'Joueur'; h.c = COULEURS[h.robot ? (+cle[1] + 1) % 4 : rang % 4]; h.vit = h.robot ? .78 : 1;
    return h;
  }
  // La liste des trous suit la liste des joueurs : moi d'abord, puis les autres, puis les robots.
  function ajuster() {
    if (!enJeu) return;
    const humains = [S.moi, ...S.joueurs.filter(j => j !== S.moi)];
    const cles = [...humains, ...Array.from({ length:Math.max(0, 4 - humains.length) }, (_, i) => 'b' + i)];
    trous = cles.map(k => { const h = par(k) || trou(k, k[0] === 'b' && k.length === 2 ? S.joueurs.length + +k[1] : Math.max(0, S.joueurs.indexOf(k))); if (!h.robot) h.nom = k === S.moi ? S.noms[k] : S.noms[k] || h.nom; return h; });
  }

  /* ---------- Une manche ---------- */
  function lancer(m) {
    manche = m; fini = false; clearTimeout(suite);
    // le même bourg chez tout le monde : le hasard est remplacé le temps de le bâtir
    const hasard = Math.random; let g = m.graine; Math.random = () => (g = (g * 16807) % 2147483647) / 2147483647;
    try { $('annonce').classList.remove('vu'); nouvellePartie(); } finally { Math.random = hasard; }
    trous = []; enJeu = true; ajuster(); temps = m.temps ?? DUREE;
    cam = { x:par(S.moi).x, y:par(S.moi).y, v:430 }; montrer('jeu'); $('bpause').hidden = true; hudTexte = ''; majHud(); S.cacher(); sonGrandir();
  }
  const nouvelle = () => lancer({ n:(manche?.n || 0) + 1, graine:1 + Math.floor(Math.random() * 2e9) });
  function jouer() {
    audio(); veut = true;
    if (manche && !fini) return lancer(manche);
    if (S.hote()) return nouvelle();
    S.montrer(S.faire('h2', 'Presque prêt'), S.faire('p', 'La manche démarre dès que le premier arrivé la lance.'), S.etat());
  }
  function classement() {
    const tri = [...trous].sort((a, b) => b.score - a.score), rang = tri.findIndex(h => h.cle === S.moi) + 1;
    const liste = tri.map((h, i) => S.faire('p', `${i + 1}. ${h.nom} : ${h.score}`));
    return [S.faire('h2', rang === 1 ? 'Tu as gagné la manche !' : `Tu finis ${rang}e`), ...liste];
  }
  window.terminer = () => {
    if (!enJeu) return;
    enJeu = false; fini = true; const lignes = classement(); mode = 'attente'; $('hud').hidden = true; sonFin();
    let reste = 8; const attente = S.faire('p', `Nouvelle manche dans ${reste} s`);
    S.montrer(...lignes, attente, ...(S.D.code ? [S.bouton('Inviter un ami', S.inviter)] : []));
    const tic = () => { attente.textContent = `Nouvelle manche dans ${--reste} s`; if (reste > 0) suite = setTimeout(tic, 1000); else if (S.hote()) nouvelle(); else attente.textContent = 'La manche suivante arrive…'; };
    suite = setTimeout(tic, 1000);
  };
  window.suspendre = () => {};

  /* ---------- La simulation commune ---------- */
  const reflechir = penser;
  window.penser = h => {                      // les robots voient la vraie protection des autres
    const caches = trous.filter(a => a.vraiAbri !== undefined), gardes = caches.map(a => a.abri);
    caches.forEach(a => a.abri = a.vraiAbri); reflechir(h); caches.forEach((a, i) => a.abri = gardes[i]);
  };
  const simuler = avancer;
  window.avancer = dt => {
    if (!enJeu) return simuler(dt);
    const t = performance.now(), avant = new Map(trous.map(h => [h.cle, h.mort]));
    for (const h of trous) if (!aMoi(h)) {
      const d = vus.get(h.cle);
      h.pense = 1e9; h.vraiAbri = h.abri; h.abri = 1;     // on ne gobe pas à la place de l'autre
      if (d && t - d < 1500) { const v = Math.hypot(h.vx || 0, h.vy || 0); h.vit = v; h.cx = h.x + (h.vx || 0) * 500; h.cy = h.y + (h.vy || 0) * 500; h.x += (h.ex || 0) * .12; h.y += (h.ey || 0) * .12; h.ex *= .88; h.ey *= .88; }
      else { h.cx = h.x; h.cy = h.y; h.vit = 0; }
    }
    simuler(dt);
    // chez moi je le recouvre, mais sa propriétaire ne l'a peut-être pas encore vu : je le lui signale
    for (const a of trous) if (aMoi(a) && a.mort <= 0) for (const b of trous) {
      if (aMoi(b) || b.mort > 0 || b.abri > 0 || a.r < b.r * 1.05 || Math.hypot(a.x - b.x, a.y - b.y) >= a.r - b.r * .25 || t - (b.signale || 0) < 700) continue;
      b.signale = t; S.envoyer({ t:'mange', k:b.cle, a:a.cle });
    }
    for (const h of trous) {
      if (h.vraiAbri !== undefined) { h.abri = h.vraiAbri - dt; delete h.vraiAbri; }
      if (aMoi(h) && h.mort > 0 && !(avant.get(h.cle) > 0)) {   // je viens de me faire gober
        const a = trous.filter(o => o !== h && o.mort <= 0).sort((x, y) => Math.hypot(x.x - h.x, x.y - h.y) - Math.hypot(y.x - h.x, y.y - h.y))[0];
        if (a && !aMoi(a)) dire(h, a);
      }
    }
  };

  const dire = (h, a) => S.envoyer({ t:'gobe', k:h.cle, a:a.cle, s:h.score, m:Math.round(h.m / .8) });

  /* ---------- Échanges ---------- */
  const paquet = h => [h.cle, Math.round(h.x), Math.round(h.y), +h.dx.toFixed(2), +h.dy.toFixed(2), Math.round(h.m), h.score, +Math.max(0, h.mort).toFixed(1), +Math.max(0, h.abri).toFixed(1), h.piment > 0 ? +h.piment.toFixed(1) : 0, h.aimant > 0 ? +h.aimant.toFixed(1) : 0];
  function diffuser() {
    if (S.joueurs.length < 2 || document.hidden) return;
    if (enJeu) S.envoyer({ t:'e', n:manche.n, g:manche.graine, r:S.hote() ? +temps.toFixed(1) : null, l:trous.filter(aMoi).map(paquet) });
    else if (S.hote() && manche) S.envoyer({ t:'e', n:manche.n, g:manche.graine, r:fini ? 0 : +temps.toFixed(1), l:[] });
  }
  function recevoir(qui, m) {
    if (m.t === 'gobe') {
      const a = enJeu && par(m.a), b = enJeu && par(m.k); if (!a || !aMoi(a)) return;
      const gain = 25 + Math.round(S.nb(m.s, 0, 1e6) * .15); a.score += gain; a.m += S.nb(m.m, 0, 1e7) * .2 + 300; a.r = rayon(a.m); a.rot = .9; bulles.push({ h:a, t:0, taille:50 });
      if (a.cle === S.moi) { sonRot(60); vibrer(60); annoncer(`${b ? b.nom : 'Un joueur'} avalé ! +${gain}`); }
      return;
    }
    if (m.t === 'mange') {
      const a = enJeu && par(m.a), b = enJeu && par(m.k);
      if (!a || !b || aMoi(a) || !aMoi(b) || b.mort > 0 || b.abri > 0 || a.r < b.r * 1.05 || Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r + 60) return;
      dire(b, a);
      b.m *= .8; b.r = b.rv = rayon(b.m); b.mort = 3; b.chute = []; b.piment = b.aimant = b.chaine = 0;
      if (b.cle === S.moi) { sonAie(); vibrer(120); annoncer(`${a.nom} t'a gobé ! Retour dans 3 s`); }
      return;
    }
    if (m.t !== 'e' || !Array.isArray(m.l)) return;
    const chef = qui === S.joueurs[0], n = S.nb(m.n, 1, 1e6), graine = S.nb(m.g, 1, 2147483646), r = m.r === null ? null : S.nb(m.r, 0, DUREE);
    if (chef) {
      if (!manche || n !== manche.n || graine !== manche.graine) { manche = { n, graine, temps:r }; fini = r === 0; if (veut && !fini) lancer(manche); }
      else if (r !== null) { manche.temps = r; if (enJeu && Math.abs(temps - r) > 1.2) temps = r; }
    }
    if (!enJeu || !manche || n !== manche.n) return;
    for (const p of m.l.slice(0, 4)) {
      const k = String(p?.[0]), robot = /^b[0-2]$/.test(k);
      if (!(k === qui || (robot && chef))) continue;
      const h = par(k); if (!h) continue;
      if (!h.robot) h.nom = S.noms[qui];
      const x = S.nb(p[1], 0, MONDE), y = S.nb(p[2], 0, MONDE);
      h.vx = S.nb(p[3], -1.5, 1.5, 0); h.vy = S.nb(p[4], -1.5, 1.5, 0);
      if (!vus.has(k) || Math.hypot(x - h.x, y - h.y) > 220) { h.x = x; h.y = y; h.ex = h.ey = 0; } else { h.ex = x - h.x; h.ey = y - h.y; }
      h.m = S.nb(p[5], 0, 1e7); h.r = rayon(h.m); h.score = S.nb(p[6], 0, 1e6); h.mort = S.nb(p[7], 0, 5); h.abri = S.nb(p[8], 0, 5); h.piment = S.nb(p[9], 0, 8); h.aimant = S.nb(p[10], 0, 8);
      vus.set(k, performance.now());
    }
  }

  S.rejoindre(() => { S.entree(jouer); envoi = setInterval(diffuser, 300); });
  addEventListener('pagehide', () => clearInterval(envoi));
})();
