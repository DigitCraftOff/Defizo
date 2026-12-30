// Parties à deux : avec un code entre amis, ou contre un joueur trouvé en ligne.
// Aucune table : les deux appareils se parlent par un canal temps réel Supabase.
// Celui qui crée le salon (l’hôte) tient la partie ; l’invité lui envoie ses coups.
(() => {
  const Q = new URLSearchParams(location.search), jeu = Q.get('j');
  if (!DUELS.includes(jeu)) return location.replace('index.html');
  const $ = i => document.getElementById(i), zone = $('duel');
  const info = JEUX[jeu];
  document.body.classList.add(jeu);
  document.title = info.nom + ' à deux · Défizo'; $('nom').textContent = info.nom;

  const garde = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  const hasard = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
  const moiId = garde('duel_id') || hasard(12); garde('duel_id', moiId);
  let profil = { nom:'Invité', avatar:'zo', perso:{} };

  // Ce qui vient de l’autre appareil est nettoyé avant d’être dessiné.
  const propre = p => ({ nom: String(p?.nom || 'Invité').slice(0, 20), avatar: Object.hasOwn(AVATARS, String(p?.avatar)) ? String(p.avatar) : 'zo',
    perso: Object.fromEntries(Object.entries(p?.perso || {}).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && /^[a-z0-9_]{1,20}$/.test(v))) });

  const bouton = (texte, classe, action) => { const b = el('button', classe, texte); b.type = 'button'; b.onclick = action; return b; };
  const ecran = (...elements) => zone.replaceChildren(...elements);
  let canal = null;
  async function fermer() { if (canal) { const c = canal; canal = null; await sb.removeChannel(c); } }
  const adresse = params => history.replaceState(null, '', 'duel.html?' + new URLSearchParams({ j:jeu, ...params }));

  /* ---------- Choisir comment jouer ---------- */
  async function accueil(message) {
    await fermer(); adresse({});
    const bloc = el('section', 'carte salon');
    bloc.append(el('h2', '', 'Jouer à deux'));
    if (message) bloc.append(el('p', 'alerte', message));
    const f = el('form', 'code-form'), saisie = el('input');
    saisie.maxLength = 5; saisie.placeholder = 'Code'; saisie.autocomplete = 'off'; saisie.setAttribute('aria-label', 'Code du salon'); saisie.autocapitalize = 'characters';
    const ok = el('button', '', 'Rejoindre'); f.append(saisie, ok);
    f.onsubmit = e => { e.preventDefault(); const c = saisie.value.trim().toUpperCase(); if (c.length === 5) salon(c, false); else saisie.focus(); };
    const solo = el('a', 'bouton', 'Solo contre l’ordinateur'); solo.href = 'jouer.html?j=' + jeu + '&solo=1';
    bloc.append(bouton('Chercher un adversaire en ligne', 'plein gros', chercher),
      el('h3', '', 'Avec un ami'), bouton('Créer un salon avec un code', 'gros', () => salon(hasard(5), true)), f, solo);
    ecran(bloc);
  }

  /* ---------- En ligne : la file d’attente ---------- */
  async function chercher() {
    await fermer(); adresse({ mode:'ligne' });
    const bloc = el('section', 'carte salon'), etat = el('p', '', 'On cherche quelqu’un…');
    const zo = el('span', 'guette'); zo.innerHTML = persoSVG(profil.avatar, profil.perso);
    bloc.append(el('h2', '', 'Recherche d’un adversaire'), zo, etat, el('p', 'note', 'Personne pour l’instant ? Invite un ami avec un code, ça va plus vite.'), bouton('Arrêter', '', () => accueil()));
    ecran(bloc);
    const depuis = Date.now(); let pris = false;
    const c = canal = sb.channel('playzo-file-' + jeu, { config:{ presence:{ key:moiId }, broadcast:{ self:false } } });
    const partir = async (code, hote) => { pris = true; await fermer(); salon(code, hote, true); };
    c.on('broadcast', { event:'invitation' }, ({ payload:p }) => { if (!pris && canal === c && p.pour === moiId && /^[A-Z0-9]{5}$/.test(p.code)) partir(p.code, false); })
      .on('presence', { event:'sync' }, async () => {
        if (pris || canal !== c) return;
        const file = Object.entries(c.presenceState()).map(([id, v]) => [v[0]?.t || 0, id]).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map(x => x[1]);
        const n = file.length - 1; etat.textContent = n > 0 ? `${n + 1} joueurs en recherche` : 'On cherche quelqu’un…';
        const i = file.indexOf(moiId); if (i < 0 || i % 2 || !file[i + 1]) return;   // on forme les paires dans l’ordre d’arrivée
        pris = true; const code = hasard(5);
        await c.send({ type:'broadcast', event:'invitation', payload:{ pour:file[i + 1], code } });
        if (canal === c) partir(code, true);
      })
      .subscribe(s => { if (s === 'SUBSCRIBED') c.track({ t:depuis }); else if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && canal === c) accueil('Connexion impossible. Réessaie dans un instant.'); });
  }

  /* ---------- Le salon et la partie ---------- */
  const neuve = manche => {
    const R = { morpion:R_MORPION, alignes:R_ALIGNES, dames:R_DAMES }[jeu], s = R.init();
    return { ...s, turn: manche % 2 ? 'B' : 'A', calme:0, dernier:null };
  };
  // Applique un coup et rend le nouvel état, ou null si le coup est refusé.
  function appliquer(s, siege, coup) {
    const R = { morpion:R_MORPION, alignes:R_ALIGNES, dames:R_DAMES }[jeu];
    if (fin(s) || !coup) return null;
    const dans = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
    if (jeu === 'morpion' && !dans(coup.index, 9)) return null;
    if (jeu === 'alignes' && !dans(coup.col, 7)) return null;
    if (jeu === 'dames' && !R_DAMES.legalMoves(s.board, siege === 'A' ? 'human' : 'ai').some(m => JSON.stringify([m.from, m.path]) === JSON.stringify([coup.from, coup.path]))) return null;
    let n;
    try { n = R.jouer(s, jeu === 'dames' ? { type:'move', seat:siege, from:coup.from, path:coup.path } : { type:'play', seat:siege, index:coup.index, col:coup.col }); } catch (e) { return null; }
    if (n === s) return null;
    if (jeu === 'dames') {
      const de = coup.from, a = coup.path.at(-1), pion = !s.board[de.r][de.c].king, prise = n.board.flat().filter(Boolean).length < s.board.flat().filter(Boolean).length;
      return { ...n, calme: prise || pion ? 0 : s.calme + 1, dernier:[de.r * 10 + de.c, a.r * 10 + a.c] };
    }
    const d = jeu === 'morpion' ? coup.index : n.board.flat().findIndex((v, i) => v !== s.board.flat()[i]);
    return { ...n, calme:0, dernier:[d] };
  }
  // null tant que ça joue ; sinon 'A', 'B' ou 'nul'.
  function fin(s) {
    if (jeu === 'morpion') { const w = R_MORPION.winnerOf(s.board); return !w ? null : w.symbol === 'draw' ? 'nul' : w.symbol === 'X' ? 'A' : 'B'; }
    if (jeu === 'alignes') return R_ALIGNES.winningCells(s.board, 'R') ? 'A' : R_ALIGNES.winningCells(s.board, 'Y') ? 'B' : R_ALIGNES.validCols(s.board).length ? null : 'nul';
    if (!R_DAMES.legalMoves(s.board, s.turn === 'A' ? 'human' : 'ai').length) return s.turn === 'A' ? 'B' : 'A';
    return s.calme >= 50 ? 'nul' : null;   // 25 coups de dames chacun sans prise : match nul
  }

  // L’invité ne croit pas l’hôte sur parole : chaque état reçu doit découler des règles et du précédent.
  function honnete(avant, p, mien) {
    const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b), manche = p.manche;
    if (!Number.isInteger(manche) || !Array.isArray(p.scores) || !p.s) return false;
    if (!avant || !pareil(avant.ids, p.ids) || p.v < avant.v && manche === 0) return manche === 0 && pareil(p.scores, [0, 0]) && pareil(p.s, neuve(0));
    if (manche === avant.manche + 1) return !!fin(avant.s) && pareil(p.scores, avant.scores) && pareil(p.s, neuve(manche));
    if (manche !== avant.manche) return false;
    if (pareil(p.s, avant.s)) return pareil(p.scores, avant.scores);
    const siege = avant.s.turn, n = p.coup && appliquer(avant.s, siege, p.coup);
    if (!n || !pareil(n, p.s) || siege === 'B' && !pareil(p.coup, mien)) return false;
    const g = fin(n);
    return pareil(p.scores, [avant.scores[0] + (g === 'A'), avant.scores[1] + (g === 'B')]);
  }

  async function salon(code, hote, enLigne = false) {
    await fermer(); adresse(enLigne ? { mode:'ligne' } : { code });
    if (hote) garde('duel_hote_' + code, '1');
    const memoire = 'duel_' + jeu + '_' + code;
    let partie = null;   // { v, manche, ids:[hôte, invité], scores:[0,0], s, gens:{id:profil} }
    try { partie = JSON.parse(garde(memoire)); } catch (e) {}   // les deux côtés s’en souviennent après un rechargement
    let envoye = null; try { envoye = JSON.parse(garde(memoire + '_coup')); } catch (e) {}
    let la = new Set(), choix = null;

    const attendre = () => {
      const bloc = el('section', 'carte salon');
      if (enLigne) bloc.append(el('h2', '', 'Adversaire trouvé'), el('p', '', 'La partie s’ouvre…'));
      else if (hote) {
        const lien = new URL('duel.html?' + new URLSearchParams({ j:jeu, code }), location.href).href;
        const partager = bouton('Envoyer le lien à un ami', 'plein gros', async () => {
          try { if (navigator.share) await navigator.share({ title:'Défizo', text:`Une partie de ${info.nom} ? Code ${code}`, url:lien }); else { await navigator.clipboard.writeText(lien); partager.textContent = 'Lien copié'; } } catch (e) {}
        });
        const amis = el('div', 'amis-salon');
        bloc.append(el('h2', '', 'Ton salon est ouvert'), el('p', '', 'Donne ce code à ton ami :'), el('p', 'code', code), partager, amis, el('p', 'note', 'La partie commence dès qu’il arrive.'));
        sb.auth.getSession().then(({ data:s }) => s.session && sb.rpc('mes_amis')).then(r => {
          for (const a of (r && r.data) || []) if (a.en_ligne) {
            const b = bouton('Inviter ' + a.pseudo, 'gros', async () => { b.disabled = true; const { error } = await sb.rpc('inviter', { p_pseudo:a.pseudo, p_jeu:jeu, p_code:code }); b.textContent = error ? 'Invitation impossible' : a.pseudo + ' est invité'; });
            amis.append(b);
          }
        });
      } else bloc.append(el('h2', '', 'Salon ' + code), el('p', '', 'Connexion au salon…'));
      bloc.append(bouton('Annuler', '', () => accueil())); ecran(bloc);
    };
    attendre();

    const c = canal = sb.channel('playzo-salon-' + jeu + '-' + code, { config:{ presence:{ key:moiId }, broadcast:{ self:false } } });
    const emettre = (event, payload) => c.send({ type:'broadcast', event, payload });
    function diffuser() { partie.v++; garde(memoire, JSON.stringify(partie)); emettre('etat', partie); dessiner(); }
    function agir(siege, action) {   // côté hôte seulement
      if (action.revanche) { if (fin(partie.s)) { partie.manche++; partie.s = neuve(partie.manche); diffuser(); } return; }
      const n = appliquer(partie.s, siege, action.coup); if (!n) return;
      partie.s = n; partie.coup = action.coup; const g = fin(n); if (g === 'A') partie.scores[0]++; if (g === 'B') partie.scores[1]++;
      diffuser();
    }
    const demander = action => { if (hote) return agir('A', action); if (action.coup) { envoye = action.coup; garde(memoire + '_coup', JSON.stringify(envoye)); } emettre('action', { id:moiId, ...action }); };

    function presence() {
      if (canal !== c) return;
      const gens = Object.fromEntries(Object.entries(c.presenceState()).map(([id, v]) => [id, v[0] || {}])); la = new Set(Object.keys(gens));
      if (hote) {
        const autre = Object.keys(gens).filter(id => id !== moiId && !gens[id].hote);
        if (!partie && autre.length) partie = { v:0, manche:0, ids:[moiId, autre[0]], scores:[0, 0], s:neuve(0), gens:{ [moiId]:profil, [autre[0]]:propre(gens[autre[0]]) } };
        else if (partie && !la.has(partie.ids[1]) && autre.length) {   // l’invité est parti, un autre arrive : on repart de zéro
          partie = { v:partie.v, manche:0, ids:[moiId, autre[0]], scores:[0, 0], s:neuve(0), gens:{ [moiId]:profil, [autre[0]]:propre(gens[autre[0]]) } };
        }
        if (partie) diffuser();
      } else { if (partie) dessiner(); else emettre('bonjour', {}); }
    }
    c.on('presence', { event:'sync' }, presence)
      .on('broadcast', { event:'bonjour' }, () => { if (hote && partie) emettre('etat', partie); })
      .on('broadcast', { event:'action' }, ({ payload:p }) => { if (hote && partie && p.id === partie.ids[1]) agir('B', p); })
      .on('broadcast', { event:'etat' }, ({ payload:p }) => {
        if (hote || !p?.ids) return;
        if (!p.ids.includes(moiId)) { if (!partie) accueil('Ce salon est déjà complet.'); return; }
        if (partie && p.v < partie.v && p.ids[0] === partie.ids[0] && p.manche > 0) return;
        if (!honnete(partie, p, envoye)) { garde(memoire, 'null'); accueil('Partie arrêtée : les coups reçus ne respectent pas les règles.'); return; }
        partie = p; garde(memoire, JSON.stringify(p)); dessiner();
      })
      .subscribe(s => {
        if (canal !== c) return;
        if (s === 'SUBSCRIBED') { c.track({ ...profil, hote }); if (!hote) emettre('bonjour', {}); }
        else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') accueil('Connexion impossible. Réessaie dans un instant.');
      });
    setTimeout(() => { if (canal === c && !partie && (!hote || enLigne)) enLigne ? chercher() : accueil('Aucun salon ouvert avec ce code. Vérifie-le avec ton ami.'); }, 9000);

    // Comme dans les autres jeux, le temps joué rapporte XP et jetons (pas quand la partie dort).
    let etatVu = '', remue = 0;
    const paie = setInterval(() => {
      if (canal !== c) return clearInterval(paie);
      if (!partie || document.hidden) return;
      const e = JSON.stringify(partie.s); if (e !== etatVu) { etatVu = e; remue = Date.now(); }
      if (Date.now() - remue < 60000) sb.rpc('enregistrer', { p_jeu:jeu, p_score:0, p_secondes:20 }).then(() => {}, () => {});
    }, 20000);

    /* --- dessin --- */
    function dessiner() {
      if (canal !== c || !partie) return;
      const moiSiege = hote ? 0 : 1, lettre = 'AB'[moiSiege], autre = 1 - moiSiege, s = partie.s, g = fin(s), present = la.has(partie.ids[autre]);
      if (choix && s.turn !== lettre) choix = null;
      const joueurs = el('div', 'face');
      for (const i of [moiSiege, autre]) {
        const p = i === moiSiege ? profil : propre(partie.gens[partie.ids[i]]), d = el('div', 'camp' + (!g && s.turn === 'AB'[i] ? ' actif' : ''));
        const zo = el('span', 'camp-zo'); zo.innerHTML = persoSVG(p.avatar, p.perso);
        const n = el('b', '', i === moiSiege ? 'Toi' : p.nom); n.prepend(el('i', 'pion c' + i));
        d.append(zo, n, el('strong', '', partie.scores[i])); joueurs.append(d);
      }
      const texte = g ? (g === 'nul' ? 'Match nul.' : g === lettre ? 'Tu as gagné !' : 'Perdu cette fois.') : !present ? 'Ton adversaire s’est déconnecté. On l’attend…'
        : s.turn === lettre ? (jeu === 'dames' && R_DAMES.legalMoves(s.board, lettre === 'A' ? 'human' : 'ai')[0]?.captured.length ? 'À toi : la prise est obligatoire.' : 'À toi de jouer.') : 'Au tour de ton adversaire.';
      const annonce = el('p', 'annonce-duel' + (g && g === lettre ? ' gagne' : ''), texte); annonce.setAttribute('role', 'status');
      const actions = el('div', 'actions-duel');
      if (g && present) actions.append(bouton('Revanche', 'plein gros', () => demander({ revanche:true })));
      actions.append(bouton('Quitter', '', () => accueil()));
      if (!present && enLigne) actions.prepend(bouton('Chercher un autre joueur', 'plein', chercher));
      ecran(joueurs, annonce, plateau(s, lettre, !g && present && s.turn === lettre), actions);
    }

    function plateau(s, lettre, monTour) {
      const p = el('div', 'plateau ' + jeu), marque = (i, v) => { if (v) { const j = el('i', 'pion c' + (v === 'X' || v === 'R' || v.color === 'human' ? 0 : 1) + (v.king ? ' dame' : '') + (s.dernier?.at(-1) === i ? ' pose' : '')); return j; } return null; };
      const caseb = (libelle, classe, action) => { const b = bouton('', classe, action || null); b.setAttribute('aria-label', libelle); b.disabled = !action; return b; };
      if (jeu === 'morpion') {
        const w = R_MORPION.winnerOf(s.board);
        s.board.forEach((v, i) => {
          const b = caseb(`Case ${i + 1}${v ? ', ' + v : ''}`, 'case' + (w?.line.includes(i) ? ' alignee' : ''), monTour && !v ? () => demander({ coup:{ index:i } }) : null);
          if (v) b.append(el('span', 'signe c' + (v === 'X' ? 0 : 1) + (s.dernier?.[0] === i ? ' pose' : ''), v === 'X' ? '✕' : '◯')); p.append(b);
        });
      } else if (jeu === 'alignes') {
        const gagne = (R_ALIGNES.winningCells(s.board, 'R') || R_ALIGNES.winningCells(s.board, 'Y') || []).map(([r, co]) => r * 7 + co);
        s.board.forEach((ligne, r) => ligne.forEach((v, co) => {
          const i = r * 7 + co, b = caseb(`Colonne ${co + 1}, rangée ${6 - r}`, 'case' + (gagne.includes(i) ? ' alignee' : ''), monTour && !s.board[0][co] ? () => demander({ coup:{ col:co } }) : null);
          const j = marque(i, v); if (j) b.append(j); p.append(b);
        }));
      } else {
        const moiCouleur = lettre === 'A' ? 'human' : 'ai', coups = monTour ? R_DAMES.legalMoves(s.board, moiCouleur) : [];
        const depuis = choix === null ? [] : coups.filter(m => m.from.r * 10 + m.from.c === choix);
        const ordre = Array.from({ length:100 }, (_, i) => lettre === 'A' ? i : 99 - i);   // chacun voit ses pions en bas
        for (const i of ordre) {
          const r = Math.floor(i / 10), co = i % 10, v = s.board[r][co];
          if ((r + co) % 2 === 0) { p.append(el('span', 'case claire')); continue; }
          const arrivee = depuis.find(m => { const a = m.path.at(-1); return a.r * 10 + a.c === i; }), peut = coups.some(m => m.from.r * 10 + m.from.c === i);
          const b = caseb(`Ligne ${r + 1}, colonne ${co + 1}`, 'case' + (choix === i ? ' choisie' : '') + (arrivee ? ' cible' : '') + (peut ? ' peut' : '') + (s.dernier?.includes(i) ? ' dernier' : ''),
            arrivee ? () => { choix = null; demander({ coup:{ from:arrivee.from, path:arrivee.path } }); } : peut ? () => { choix = i; dessiner(); } : null);
          const j = marque(i, v); if (j) b.append(j); p.append(b);
        }
      }
      return p;
    }
  }

  (async () => {
    if (!sb) { const b = el('section', 'carte salon'); const a = el('a', 'bouton plein gros', 'Jouer en solo'); a.href = 'jouer.html?j=' + jeu + '&solo=1';
      b.append(el('h2', '', 'Parties à deux'), el('p', '', 'Elles marchent sur le site en ligne. Ici, joue en solo.'), a); return ecran(b); }
    ecran(el('p', 'vide', 'Chargement…'));
    try {
      const m = await moi();
      if (m.pseudo) { const { data } = await sb.rpc('mon_etat'); profil = { nom:m.pseudo, avatar:data?.avatar || 'zo', perso:data?.perso || {} }; }
      else { const id = lireDepart(), o = id && CATALOGUE.find(x => x.id === id); if (o) profil.perso = { tenue:o.valeur }; }
    } catch (e) {}
    profil = propre(profil);
    const code = (Q.get('code') || '').toUpperCase();
    if (/^[A-Z0-9]{5}$/.test(code)) salon(code, !!garde('duel_hote_' + code));
    else if (Q.get('mode') === 'ligne') chercher();
    else accueil();
  })();
})();
