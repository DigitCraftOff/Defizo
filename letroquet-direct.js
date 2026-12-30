// Le Troquet à deux : chacun voit sa partie avec lui-même en « joueur 1 ».
// Celui qui tire envoie son coup puis le résultat ; l'autre le rejoue et s'aligne dessus. Pas de record en direct.
window.PLAYZO_DIRECT && !window.troquetDirect && window.dansLeJeu && window.dansLeJeu(() => {
  window.troquetDirect = true;
  const S = salonDirect('letroquet', { nom:'Le Troquet', message:recevoir, change:ajuster, max:2, seul:'En attente d’un adversaire…' });
  let direct = false, adversaire = '', veut = false, tirs = [], resultats = [], absent = 0;
  const nomAutre = () => S.noms[adversaire] || 'Adversaire';

  const T0 = tour, P0 = partir, R0 = resoudre, F0 = terminer, D0 = dire, J0 = E.judge;
  dire = (...a) => { if (!direct) D0(...a); };
  tour = () => {
    if (!direct || jeu.turn !== 1) return T0();
    hud(); regler(0); phase = 'attente'; ia = null; rejouerTir();
  };
  partir = () => {
    if (direct && jeu.turn === 0) { const c = E.byN(jeu.balls, 0); S.envoyer({ k:'tir', x:c.x, y:c.y, a:visee, p:puissance, e:effet }); }
    P0();
  };
  function rejouerTir() {
    if (!direct || !tirs.length || phase !== 'attente') return;
    const t = tirs.shift();
    const c = E.byN(jeu.balls, 0); c.x = t.x; c.y = t.y; visee = t.a; regler(t.e);
    phase = 'ia'; tirer(t.p);
  }
  // Le résultat fait foi chez celui qui a tiré.
  const emballer = r => ({ foul:r.foul, again:r.again, assigned:r.assigned, respot8:r.respot8, reason:r.reason,
    turn:1 - r.state.turn, groups:[r.state.groups[1], r.state.groups[0]], inHand:r.state.inHand, gagnant:r.state.over ? 1 - r.state.over.winner : null,
    balls:r.state.balls.map(b => [b.n, +b.x.toFixed(2), +b.y.toFixed(2), b.on ? 1 : 0]) });
  E.judge = (avantCoup, billes, journal) => {
    if (!direct) return J0(avantCoup, billes, journal);
    if (avantCoup.turn === 0) { const r = J0(avantCoup, billes, journal); S.envoyer({ k:'res', r:emballer(r) }); return r; }
    const r = resultats.shift();
    return { ...r, state:{ balls:r.balls.map(([n, x, y, on]) => Object.assign(E.ball(n, x, y), { on:!!on })), turn:r.turn, groups:r.groups, inHand:!!r.inHand, broken:true, over:r.gagnant === null ? null : { winner:r.gagnant } } };
  };
  resoudre = () => {
    if (direct && avant.turn === 1 && !resultats.length) { phase = 'attente-res'; return; }
    R0();
  };
  terminer = (r, tireur) => {
    if (!direct) return F0(r, tireur);
    phase = 'fin'; hud();
    const gagne = jeu.over.winner === 0; bruitage(gagne ? 'bravo' : 'faute'); if (gagne) feter();
    setTimeout(() => { if (direct && phase === 'fin') { panneauFin(gagne ? 'Victoire !' : 'Défaite', gagne ? 'Bien joué !' : nomAutre() + ' remporte la partie.', 'Quitter', false); $('bRejouer').textContent = 'Revanche'; } }, 1400);
  };

  function demarrer(billes, casse) {
    raz(); direct = true; mode = 'direct'; niveau = 1; tirs = []; resultats = []; clearTimeout(absent); absent = 0;
    E.LEVELS[1] = { ...E.LEVELS[1], name:nomAutre() };
    jeu = E.newGame();
    jeu.balls = billes.map(([n, x, y]) => E.ball(n, x, y)); jeu.turn = casse ? 0 : 1; phase = 'viser'; visee = -Math.PI / 2;
    montrer('jeu'); S.cacher(); $('fin').classList.remove('on'); toast(casse ? 'À vous la casse' : nomAutre() + ' casse'); tour();
  }
  function lancerPartie() {
    if (S.joueurs.length < 2) return attendre2();
    adversaire = S.joueurs[1];
    const billes = E.newGame().balls.map(b => [b.n, b.x, b.y]), casse = Math.random() < .5;
    S.envoyer({ k:'debut', billes, casse:!casse }); demarrer(billes, casse);
  }
  const attendre2 = () => S.montrer(S.faire('h2', 'Presque prêt'), S.faire('p', S.joueurs.length < 2 ? 'La partie démarre dès que ton adversaire arrive.' : 'La partie démarre dès que le premier arrivé la lance.'), S.etat(), ...(S.D.code ? [S.bouton('Inviter un ami', S.inviter)] : []));
  function jouerEnDirect() { veut = true; if (S.hote()) lancerPartie(); else attendre2(); }
  const nombre = v => typeof v === 'number' && Number.isFinite(v);
  function recevoir(qui, m) {
    if (m.k === 'debut' && qui === S.joueurs[0] && Array.isArray(m.billes) && m.billes.length === 16 && m.billes.every(b => Array.isArray(b) && b.every(nombre))) { adversaire = qui; demarrer(m.billes, !!m.casse); }
    else if (!direct || qui !== adversaire) return;
    else if (m.k === 'tir' && [m.x, m.y, m.a, m.p].every(nombre)) { if (tirs.length < 20) tirs.push({ x:m.x, y:m.y, a:m.a, p:Math.max(0, Math.min(1, m.p)), e:[-1, 0, 1].includes(m.e) ? m.e : 0 }); rejouerTir(); }
    else if (m.k === 'res' && m.r && Array.isArray(m.r.balls) && m.r.balls.length === 16 && Array.isArray(m.r.groups)) { if (resultats.length < 20) resultats.push(m.r); if (phase === 'attente-res') R0(); }
  }
  // Un téléphone mis en veille revient souvent : on attend 30 secondes avant d'arrêter la partie.
  function ajuster() {
    if (direct && !S.joueurs.includes(adversaire)) {
      if (!absent) { toast(nomAutre() + ' s’est absenté, on l’attend…', 2500); absent = setTimeout(abandon, 30000); }
    } else if (absent) { clearTimeout(absent); absent = 0; }
    else if (!direct && veut && S.hote() && S.joueurs.length > 1) lancerPartie();
  }
  function abandon() {
    absent = 0; direct = false; adversaire = ''; phase = 'fin';
    S.montrer(S.faire('h2', 'Adversaire parti'), S.faire('p', 'La partie s’arrête ici.'), S.bouton('Chercher une autre partie', () => { veut = true; S.hote() ? lancerPartie() : attendre2(); }, 'go'));
  }
  // Nos gestes passent avant ceux du jeu (qui relancerait une partie contre l'ordinateur).
  const detourner = (id, action) => $(id).addEventListener('click', e => { if (!direct) return; e.stopImmediatePropagation(); action(); }, true);
  const relancer = () => { if (S.hote()) lancerPartie(); else toast('La revanche démarre chez ton adversaire', 1800); };
  const sortir = () => { (window.parent || window).location.href = '../../jouer.html?j=letroquet'; };
  detourner('bRejouer', relancer); detourner('bRecommencer', relancer); detourner('bFinAutre', sortir); detourner('bFinAccueil', sortir); detourner('bQuitter', sortir);

  S.rejoindre(() => S.entree(jouerEnDirect));
});
