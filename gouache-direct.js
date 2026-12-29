// Gouache en direct : la même toile pour tout le monde, en manches de 2 minutes.
// Le premier arrivé tient la toile et les robots ; les autres lui envoient leur direction.
// Pas de record : rien n'est vérifié par un serveur.
(() => {
  if (!window.PLAYZO_DIRECT || window.gouacheDirect) return;
  window.gouacheDirect = true;
  const DUREE = 120, PLACES = 5, ROBOTS = ['', 'Robot', 'Bleu', 'Jaune', 'Vert', 'Rose'], DEPART = [[14, 14], [54, 14], [54, 54], [14, 54], [34, 34]];
  const S = salonDirect('gouache', { nom:'Gouache', message:recevoir, change:ajuster });

  let enJeu = false, fini = false, veut = false, manche = 0, envoi = 0, suite = 0, mien = 1, derniere = null, cap = null;
  let sieges = [];              // sieges[i] : id du joueur qui tient la goutte i (1 à 5), '' pour un robot

  /* ---------- La toile ---------- */
  function preparer() {
    owner.fill(0); prev.fill(0); trace.fill(0); amt.fill(1); actifs.clear(); gouttes = []; flaques = []; salies.clear(); pots = []; prochainPot = 1e9; pic = 0; photo = 1e9; coupes = 0; secousse = 0; temps = 0; tuto = 0; aBouge = true; menace = null;
    J = [null]; for (let i = 1; i <= PLACES; i++) J.push(creer(i));
    img.data.fill(0); cx2.clearRect(0, 0, P, P);
  }
  function habillerNoms() { for (let i = 1; i <= PLACES; i++) NOMS[i] = sieges[i] === S.moi ? 'Toi' : sieges[i] ? S.noms[sieges[i]] || 'Joueur' : ROBOTS[i]; }
  // Chez celui qui tient la toile : une goutte par joueur, des robots sur le reste.
  function ajuster() {
    if (!enJeu) return;
    if (S.hote()) {
      for (let i = 1; i <= PLACES; i++) if (sieges[i] && !S.joueurs.includes(sieges[i])) sieges[i] = '';
      for (const j of S.joueurs) if (!sieges.includes(j)) { let i = 1; while (i <= PLACES && sieges[i]) i++; if (i > PLACES) break; sieges[i] = j; J[i].etapes = []; if (!J[i].vivant) J[i].retour = temps + .5; }
    }
    mien = Math.max(1, sieges.indexOf(S.moi)); moi = J[mien]; habillerNoms();
  }
  function ecranJeu() { ecran('jeu'); $('#bpause').style.display = 'none'; affiche = ''; majHud(); majClasse(); cam.x = moi.x || N / 2; cam.y = moi.y || N / 2; S.cacher(); }

  function lancer() {            // côté hôte
    manche++; fini = false; clearTimeout(suite); preparer(); sieges = Array(PLACES + 1).fill(''); enJeu = true; cap = null;
    etat = 'jeu'; moi = J[1]; ajuster();
    // chacun part sur le côté du centre : personne ne fonce sur personne avant d'avoir touché l'écran
    for (let i = 1; i <= PLACES; i++) { const [x, y] = DEPART[i - 1]; poser(J[i], x, y); J[i].a = J[i].cible = Math.atan2(N / 2 - y, N / 2 - x) + Math.PI / 2; J[i].pense = i * .1; }
    ecranJeu();
  }
  function suivre() {            // côté invité : la toile arrive de l'hôte
    fini = false; clearTimeout(suite); preparer(); enJeu = true; cap = null; etat = 'jeu'; appliquer(derniere); ecranJeu();
  }
  function jouer() {
    audio(); veut = true;
    if (S.hote()) return lancer();
    if (derniere && !derniere.fin) return suivre();
    S.montrer(S.faire('h2', 'Presque prêt'), S.faire('p', 'La manche démarre dès que le premier arrivé la lance.'), S.etat());
  }
  function bilan(scores) {
    enJeu = false; fini = true; etat = 'chute';
    for (const s of ['#hud', '#carte', '#classe']) $(s).classList.add('cache'); $('#aide').classList.add('off'); doigt = null;
    const tri = scores.map((c, i) => ({ i:i + 1, c })).sort((a, b) => b.c - a.c), rang = tri.findIndex(x => x.i === mien) + 1;
    let reste = 8; const attente = S.faire('p', `Nouvelle manche dans ${reste} s`);
    S.montrer(S.faire('h2', rang === 1 ? 'Tu as gagné la manche !' : `Tu finis ${rang}e`), ...tri.map((x, n) => S.faire('p', `${n + 1}. ${NOMS[x.i]} : ${(x.c / TOT * 100).toFixed(1).replace('.', ',')} %`)), attente, ...(S.D.code ? [S.bouton('Inviter un ami', S.inviter)] : []));
    sons.gagne();
    const tic = () => { attente.textContent = `Nouvelle manche dans ${--reste} s`; if (reste > 0) suite = setTimeout(tic, 1000); else if (S.hote()) lancer(); else attente.textContent = 'La manche suivante arrive…'; };
    suite = setTimeout(tic, 1000);
  }

  /* ---------- Les règles, adaptées au direct ---------- */
  const finir = terminer;
  window.terminer = (titre, gagne) => {
    if (!enJeu) return finir(titre, gagne);
    if (gagne && S.hote()) temps = DUREE;                    // toile entière : la manche s'arrête
    else if (moi && !moi.vivant) flaques.push({ x:moi.x, y:moi.y, t:1.6, txt:'Tu reviens…' });
  };
  window.majRecord = (avant => () => enJeu || fini ? void (moi && (pic = Math.max(pic, moi.cases / TOT * 100))) : avant())(majRecord);
  window.verifierDefi = (avant => () => { if (!enJeu) avant(); })(verifierDefi);
  const reflechir = penser;
  window.penser = j => { if (enJeu && sieges[j.id]) { j.pense = temps + 1; return; } reflechir(j); };

  const simuler = pas;
  window.pas = dt => {
    if (!enJeu) return simuler(dt);
    if (S.hote()) {
      simuler(dt);
      if (moi && !moi.vivant && temps > moi.retour) { const p = chercherPlace(); if (p) poser(moi, ...p); else moi.retour = temps + 2; }
      if (temps >= DUREE) { const scores = J.slice(1).map(j => j.cases); S.envoyer(etatToile(true)); bilan(scores); }
      return;
    }
    temps += dt;                                             // invité : on fait glisser les gouttes entre deux nouvelles
    for (const j of J) if (j && j.vivant) {
      const d = Math.atan2(Math.sin(j.cible - j.a), Math.cos(j.cible - j.a)); j.a += Math.max(-11 * dt, Math.min(11 * dt, d));
      j.x = Math.max(.5, Math.min(N - .5, j.x + Math.cos(j.a) * j.v * dt + (j.ex || 0) * .05)); j.y = Math.max(.5, Math.min(N - .5, j.y + Math.sin(j.a) * j.v * dt + (j.ey || 0) * .05));
      j.ex *= .95; j.ey *= .95; j.case = (j.y | 0) * N + (j.x | 0);
      const q = j.pts[j.pts.length - 1]; if (q && Math.hypot(q[0] - j.x, q[1] - j.y) > .5) j.pts.push([j.x, j.y]);
    }
  };

  /* ---------- Échanges ---------- */
  const rle = () => { const r = []; for (let i = 0; i < TOT;) { const v = owner[i]; let n = 1; while (i + n < TOT && owner[i + n] === v) n++; r.push(n, v); i += n; } return r; };
  function etatToile(finie = false) {
    return { t:'e', m:manche, r:+temps.toFixed(2), fin:finie, s:sieges.slice(1), noms:sieges.slice(1).map(k => k ? S.noms[k] : ''), g:rle(),
      j:J.slice(1).map(j => [+j.x.toFixed(2), +j.y.toFixed(2), +j.a.toFixed(2), +j.cible.toFixed(2), j.vivant ? 1 : 0, j.cases, j.chemin, j.pts.filter((p, i) => i % 3 === 0 || i === j.pts.length - 1).map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)])]) };
  }
  function appliquer(m) {
    if (!m) return;
    temps = S.nb(m.r, 0, DUREE + 1);
    sieges = ['', ...(Array.isArray(m.s) ? m.s.slice(0, PLACES).map(k => typeof k === 'string' && /^[a-z0-9]{8}$/.test(k) ? k : '') : [])];
    sieges.forEach((k, i) => { if (k && k !== S.moi) S.noms[k] = S.texte(m.noms?.[i - 1]); });
    mien = Math.max(1, sieges.indexOf(S.moi)); moi = J[mien]; habillerNoms();
    for (let i = 1; i <= PLACES; i++) {
      const p = m.j?.[i - 1], j = J[i]; if (!Array.isArray(p)) continue;
      const x = S.nb(p[0], 0, N), y = S.nb(p[1], 0, N), vivant = !!p[4];
      if (!j.vivant || !vivant || Math.hypot(x - j.x, y - j.y) > 8) { j.x = x; j.y = y; j.ex = j.ey = 0; j.a = S.nb(p[2], -7, 7, 0); } else { j.ex = x - j.x; j.ey = y - j.y; }
      // ma goutte suit mon doigt sans attendre ; les autres suivent ce que dit l'hôte
      j.cible = i === mien && cap !== null ? cap : S.nb(p[3], -7, 7, 0);
      if (j.vivant && !vivant) { eclabousser(j.x, j.y, COUL[i], 24, 10); if (i === mien) { sons.perdu(); flaques.push({ x:j.x, y:j.y, t:1.6, txt:'Tu reviens…' }); } }
      j.vivant = vivant;
      j.chemin = Array.isArray(p[6]) ? p[6].slice(0, TOT).filter(c => Number.isInteger(c) && c >= 0 && c < TOT) : [];
      j.pts = Array.isArray(p[7]) ? p[7].slice(0, 600).map(q => [S.nb(q?.[0], 0, N * 10) / 10, S.nb(q?.[1], 0, N * 10) / 10]) : [];
    }
    trace.fill(0); for (let i = 1; i <= PLACES; i++) for (const c of J[i].chemin) trace[c] = i;
    if (Array.isArray(m.g)) {
      let i = 0;
      for (let k = 0; k + 1 < m.g.length && i < TOT; k += 2) { const n = S.nb(m.g[k], 1, TOT) | 0, v = S.nb(m.g[k + 1], 0, PLACES) | 0; for (let q = 0; q < n && i < TOT; q++, i++) if (owner[i] !== v) donner(i, v, 0); }
    }
    for (let i = 1; i <= PLACES; i++) J[i].cases = S.nb(m.j?.[i - 1]?.[5], 0, TOT) | 0;
  }
  function recevoir(qui, m) {
    if (m.t === 'c') {                                        // la direction d'un invité
      if (!enJeu || !S.hote()) return; const i = sieges.indexOf(qui); if (i > 0) J[i].cible = S.nb(m.a, -7, 7, 0); return;
    }
    if (m.t !== 'e' || qui !== S.joueurs[0]) return;
    const nouvelleManche = !derniere || derniere.m !== m.m; derniere = m; manche = S.nb(m.m, 1, 1e6);
    if (m.fin) { if (enJeu) { appliquer(m); bilan(J.slice(1).map(j => j.cases)); } return; }
    if (enJeu && !nouvelleManche) appliquer(m); else if (veut) suivre();
  }
  let dernierCap = null, tempsCap = 0;
  function diffuser() {
    if (!enJeu || S.joueurs.length < 2 || document.hidden) return;
    if (S.hote()) return S.envoyer(etatToile());
    if (cap !== null && (cap !== dernierCap || performance.now() - tempsCap > 1000)) { dernierCap = cap; tempsCap = performance.now(); S.envoyer({ t:'c', a:+cap.toFixed(2) }); }
  }
  window.viser = (avant => a => { avant(a); cap = a; })(viser);
  // L'onglet caché ne doit pas mettre la toile de tout le monde en pause.
  const changer = ecran;
  window.ecran = e => { if (enJeu && e === 'pause') return; changer(e); };

  S.rejoindre(() => { S.entree(jouer); envoi = setInterval(diffuser, 200); });
  addEventListener('pagehide', () => clearInterval(envoi));
})();
