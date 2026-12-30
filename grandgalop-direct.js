// Grand Galop à plusieurs : chacun joue sur son appareil, des robots sur les chevaux libres.
// Chaque lancer et chaque coup sont envoyés aux autres, qui les rejouent. Pas de record en direct.
(() => {
  if (!window.PLAYZO_DIRECT || window.galopDirect) return;
  window.galopDirect = true;
  const S = salonDirect('grandgalop', { nom:'Grand Galop', message:recevoir, change:ajuster });
  let direct = false, sieges = [], noms = [], num = 0, q = 0, file = [], veut = false;

  const present = k => !!sieges[k] && S.joueurs.includes(sieges[k]);
  // Ce siège est-il joué ailleurs ? Un siège libre ou abandonné revient à celui qui tient la partie.
  const ailleurs = k => present(k) ? sieges[k] !== S.moi : !S.hote();

  const L0 = lancer, J0 = jouer, B0 = bandeau, E0 = ecrire;
  window.ecrire = (k, v) => { if (direct && k === CLE_PARTIE) return; E0(k, v); };   // la partie solo reste intacte
  window.finir = (F => () => { if (!direct) return F(); bilan = { gagnant:s.gagnant, solo:false, humain:s.gagnant === sieges.indexOf(S.moi), nouveau:false }; })(finir);
  window.bandeau = () => {
    B0(); if (!direct) return;
    [...$('scores').children].forEach((e, k) => { e.firstChild.textContent = (sieges[k] === S.moi ? 'Toi' : present(k) ? noms[k] : 'Robot') + ' '; });
    if (sieges[tourVu] !== S.moi) $('tour').textContent = 'Au tour de ' + (present(tourVu) ? noms[tourVu] : 'Robot');
  };

  window.lancer = async recu => {
    const reseau = typeof recu === 'number';
    if (!direct) return L0();
    if (phase !== 'de' || ecran !== 'jeu' || (!reseau && ailleurs(s.tour))) return;
    const moi = jeton;
    numero++; phase = 'roule'; $('de').disabled = true; $('de').classList.remove('appel');
    let v;
    if (reseau) { v = recu; s.de = v; s.premier = false; } else { v = L.lancer(s); S.envoyer({ k:'d', v, q, num }); }
    q++;
    possibles = L.coups(s); SON.de(); dire('');
    await anim(650, t => dessinerDe(v, doux.matches ? 0 : (1 - t) * (1 - t) * 7));
    if (moi !== jeton) return;
    deVu = v; await proposer(); suivant();
  };
  window.jouer = (m, reseau) => {
    if (direct) {
      if (phase !== 'choix' || !m || (!reseau && ailleurs(m.j))) return;
      if (!reseau) S.envoyer({ k:'c', c:m.i, q, num });
      q++;
    }
    const p = J0(m); if (direct) p.then(suivant); return p;
  };
  const T0 = debutTour;
  window.debutTour = rejeu => { T0(rejeu); if (direct) suivant(); };
  // Applique ce que les autres ont fait, dans l'ordre.
  function suivant() {
    if (!direct) return;
    if (ecran !== 'jeu') return;
    const m = file.find(x => x.num === num && x.q === q); if (!m) return;
    if (m.k === 'd' && phase === 'de') { file.splice(file.indexOf(m), 1); lancer(m.v); }
    else if (m.k === 'c' && phase === 'choix') { file.splice(file.indexOf(m), 1); jouer(L.coups(s).find(x => x.i === m.c), true); }
  }
  setInterval(suivant, 300);

  function demarrer(d) {
    jeton++; anims = []; vus.clear(); confettis = []; eclats = []; elan = 0; feux = 0; ballonsVus = null; fond = null; faits = []; raconter(); rythme = 1;
    direct = true; sieges = d.sieges; noms = d.noms; num = d.num; q = 0; file = file.filter(x => x.num === num);
    const couleurs = sieges.length === 2 ? [0, 2] : sieges.length === 3 ? [0, 1, 2] : [0, 1, 2, 3];
    s = L.nouvelle(couleurs.map((c, k) => ({ c, ordi:sieges[k] !== S.moi })), d.nb);
    s.offert = true; deVu = 6; tourVu = 0;
    montrer('jeu'); S.cacher(); debutTour();
  }
  function lancerPartie() {      // chez celui qui tient la partie
    const gens = S.joueurs.slice(0, 4), n = Math.max(2, gens.length);
    const d = { k:'debut', num:num + 1, nb:options.nb, sieges:Array.from({ length:n }, (_, i) => gens[i] || ''), noms:Array.from({ length:n }, (_, i) => S.noms[gens[i]] || 'Robot') };
    S.envoyer(d); demarrer(d);
  }
  function jouerEnDirect() {
    veut = true;
    if (S.hote()) return lancerPartie();
    S.montrer(S.faire('h2', 'Presque prêt'), S.faire('p', 'La partie démarre dès que le premier arrivé la lance. Si une partie est en cours, tu joueras la suivante.'), S.etat());
  }
  function recevoir(qui, m) {
    if (m.k === 'debut') {
      if (qui !== S.joueurs[0] || !Array.isArray(m.sieges) || m.sieges.length < 2 || m.sieges.length > 4 || !m.sieges.includes(S.moi) || ![2, 4].includes(m.nb)) return;
      demarrer({ sieges:m.sieges.map(String), noms:m.sieges.map((_, i) => S.texte(m.noms?.[i])), nb:m.nb, num:S.nb(m.num, 0, 1e6) });
    } else if ((m.k === 'd' && [1, 2, 3, 4, 5, 6].includes(m.v)) || (m.k === 'c' && Number.isInteger(m.c))) {
      // seul le propriétaire du siège (ou le meneur, pour un robot) peut jouer
      const k = s?.tour; if (direct && m.num === num && m.q === q && qui !== (present(k) ? sieges[k] : S.joueurs[0])) return;
      if (file.length < 400) file.push(m); suivant();
    }
  }
  function ajuster() {
    if (!direct && veut && S.hote()) return lancerPartie();
    if (!direct || !s || s.gagnant >= 0) return;
    bandeau();
    if (!ailleurs(s.tour) && sieges[s.tour] !== S.moi) { if (phase === 'de') lancer(); else if (phase === 'choix') jouer(L.choisir(s, possibles)); }
  }
  const F0 = montrerFin;
  window.montrerFin = () => {
    F0(); if (!direct) return;
    const k = bilan.gagnant;
    $('finTitre').textContent = sieges[k] === S.moi ? 'Tu as gagné !' : (present(k) ? noms[k] : 'Le robot') + ' l’emporte';
    $('finTexte').textContent = 'Partie en direct : le record solo ne change pas.';
  };
  $('de').onclick = () => window.lancer();
  $('rejouer').onclick = () => { if (!direct) return commencer(false); if (S.hote()) lancerPartie(); else $('finTexte').textContent = 'La revanche démarre dès que le premier arrivé la lance.'; };
  const A0 = $('quitter').onclick, A1 = $('finAccueil').onclick;
  const sortir = () => { if (direct) (window.parent || window).location.href = '../../jouer.html?j=grandgalop'; else A0(); };
  $('quitter').onclick = sortir; $('finAccueil').onclick = () => direct ? sortir() : A1();

  S.rejoindre(() => S.entree(jouerEnDirect));
})();
