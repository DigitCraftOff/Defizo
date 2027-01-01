// Jeux à deux : on demande d’abord comment jouer.
function choisirMode(id, solo) {
  const f = el('div', 'fete guide'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Comment veux-tu jouer ?');
  document.getElementById('nom').textContent = JEUX[id].nom; document.getElementById('attente').hidden = true;
  const s = el('button', 'plein gros', 'Solo'); s.onclick = () => { f.remove(); document.getElementById('attente').hidden = false; solo(); };
  const lien = (texte, mode, classe = 'bouton gros') => { const a = el('a', classe, texte); a.href = mode; return a; };
  b.append(el('h2', '', JEUX[id].nom), el('p', '', 'Comment veux-tu jouer ?'), s);
  if (SALONS.includes(id)) {
    const code = el('form', 'code-form'), saisie = el('input'), ok = el('button', '', 'Rejoindre');
    saisie.maxLength = 5; saisie.placeholder = 'Code d’un ami'; saisie.autocomplete = 'off'; saisie.autocapitalize = 'characters'; saisie.setAttribute('aria-label', 'Code du salon');
    code.append(saisie, ok); code.onsubmit = e => { e.preventDefault(); const c = saisie.value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(c)) location.href = lienSalon(id, c); else saisie.focus(); };
    b.append(lien('Avec les joueurs de Défizo', 'jouer.html?direct=1&j=' + id), lien('Avec un ami (code)', lienSalon(id, codeSalon())), code);
  } else if (DIRECTS.includes(id)) {
    // Arène en direct : publique, ou privée avec un code.
    const code = el('form', 'code-form'), saisie = el('input'), ok = el('button', '', 'Rejoindre');
    saisie.maxLength = 5; saisie.placeholder = 'Code d’un ami'; saisie.autocomplete = 'off'; saisie.autocapitalize = 'characters'; saisie.setAttribute('aria-label', 'Code du salon');
    code.append(saisie, ok); code.onsubmit = e => { e.preventDefault(); const c = saisie.value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(c)) location.href = lienSalon(id, c); else saisie.focus(); };
    b.append(lien('En direct avec tout le monde', 'jouer.html?direct=1&j=' + id), lien('Salon privé entre amis', lienSalon(id, codeSalon())), code);
  } else b.append(lien('Avec un ami (code)', 'duel.html?j=' + id), lien('En ligne', 'duel.html?mode=ligne&j=' + id));
  b.append(lien('Retour aux jeux', 'index.html', 'bouton'));
  f.append(b); document.body.append(f); s.focus();
}

// Le jeu en direct : on donne au jeu de quoi parler aux autres, puis on ajoute son module.
function brancherDirect(id, cadre, code, pret) {
  cadre.addEventListener('load', async () => {
    const pseudo = await Promise.race([pret, new Promise(r => setTimeout(r, 2500))]);
    const w = cadre.contentWindow;
    w.PLAYZO_DIRECT = {
      sb, code, pseudo: pseudo || null,
      lien: code ? new URL(lienSalon(id, code), location.href).href : location.href,
      amis: async () => { if (!pseudo) return []; const { data } = await sb.rpc('mes_amis'); return data || []; },
      inviter: async p => !(await sb.rpc('inviter', { p_pseudo:p, p_jeu:id, p_code:code })).error,
    };
    if (SALONS.includes(id)) return;   // le salon est déjà dans le jeu
    for (const nom of ['direct-salon', id + '-direct']) { const script = w.document.createElement('script'); script.src = '../../' + nom + '.js'; script.async = false; w.document.body.append(script); }
  }, { once:true });
}
// En solo, le bouton « en ligne » du jeu mène à l’arène en direct.
function boutonDirect(id, cadre) {
  cadre.addEventListener('load', () => {
    const w = cadre.contentWindow, brancher = () => {
      const b = w.document.getElementById('online'); if (!b) return;
      b.hidden = false; b.className = ''; b.textContent = '🌐 Jouer en direct';
      b.onclick = () => location.href = 'jouer.html?direct=1&j=' + id;
      const code = w.document.getElementById('roomcode'); if (code) code.hidden = true;
    };
    w.setOnlineBtn = brancher; brancher();
  });
}

// Ouvert avec « &diag=1 » : affiche ce que le téléphone transmet au jeu quand le doigt glisse.
function diagnostic(cadre) {
  const w = cadre.contentWindow, n = {}, boite = el('pre');
  boite.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;z-index:99;margin:0;padding:8px;border-radius:10px;background:#000d;color:#7dffb0;font:12px/1.4 monospace;white-space:pre-wrap;pointer-events:none';
  const ecrire = () => boite.textContent = ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel'].map(t => t + ' ' + (n[t] || 0)).join(' | ') +
    `\nbloqué par le jeu : ${n.bloque || 0} | installée : ${navigator.standalone === true || matchMedia('(display-mode: standalone)').matches} | ${innerWidth}x${innerHeight}\n${navigator.userAgent}`;
  for (const t of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel'])
    w.addEventListener(t, e => { n[t] = (n[t] || 0) + 1; if (t === 'touchmove') setTimeout(() => { if (e.defaultPrevented) { n.bloque = (n.bloque || 0) + 1; ecrire(); } }); ecrire(); }, { capture:true, passive:true });
  document.body.append(boite); ecrire();
}

// L'écran de jeu : affiche le jeu, compte le temps réellement joué, envoie les records, fait le bilan.
// Écrans très fins (3 points par pixel) : les jeux dessinent à 2, deux fois moins de travail à chaque image, sans différence à l'œil.
// Et si un jeu peine quand même sur ce téléphone (deux secondes de suite sous 40 images par seconde), il passe à 1,5.
function finesse(w) {
  let net = Math.min(2, w.devicePixelRatio || 1);
  const regler = v => { net = v; Object.defineProperty(w, 'devicePixelRatio', { configurable:true, get:() => net }); w.dispatchEvent(new w.Event('resize')); };
  if (w.devicePixelRatio > 2) regler(2);
  if (net <= 1.5 || !w.document.querySelector('canvas')) return;
  let avant = 0, durees = [], lentes = 0;
  const image = t => {
    const d = t - avant; avant = t;
    if (d > 0 && d < 250) durees.push(d); else durees = [];   // on ignore les pauses (appli en arrière-plan)
    if (durees.length === 60) { lentes = durees.sort((a, b) => a - b)[30] > 25 ? lentes + 1 : 0; durees = []; }
    if (lentes >= 2) regler(1.5); else w.requestAnimationFrame(image);
  };
  w.requestAnimationFrame(image);
}
// Compteur d’images, activé depuis la page de modération : le chiffre à relever quand un jeu saccade.
function compteur(w) {
  const b = document.createElement('div'); b.id = 'compteur-images';
  b.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 6px);transform:translateX(-50%);z-index:9;pointer-events:none;background:#000c;color:#fff;font:700 13px/1 system-ui;padding:6px 10px;border-radius:8px;white-space:nowrap';
  document.querySelector('#compteur-images')?.remove(); document.body.append(b);
  let debut = 0, avant = 0, n = 0, pire = 0;
  const image = t => {
    if (!debut || t - avant > 500) { debut = t; n = 0; pire = 0; } else { n++; pire = Math.max(pire, t - avant); }
    avant = t;
    if (t - debut >= 1000) { b.textContent = `${Math.round(n * 1000 / (t - debut))} images/s · pire ${Math.round(pire)} ms · netteté ${Math.round(Math.min(w.devicePixelRatio, 3) * 10) / 10}`; debut = t; n = 0; pire = 0; }
    w.requestAnimationFrame(image);
  };
  w.requestAnimationFrame(image);
}

function lancerJeu(id, { charger, defi = 0, quitter, autre, direct = null }) {
  const jeu = JEUX[id], $ = i => document.getElementById(i), cadre = $('jeu');
  const minuteries = [], toutesLes = (ms, f) => minuteries.push(setInterval(f, ms));
  document.title = jeu.nom + ' · Défizo'; $('nom').textContent = jeu.nom;
  const depart = jeu.lire(), bilan = { secondes:0, xp:0, pieces:0, niveau:null };
  let dernierGeste = Date.now(), secondes = 0, pseudo = null, aMoi = false, envoye = 0, minuterie, enCours = Promise.resolve();

  // Écran de lancement, le temps que le jeu arrive.
  const attente = $('attente'); attente.hidden = false;
  attente.querySelector('img').src = vignetteJeu(id);
  attente.querySelector('b').textContent = jeu.nom; attente.querySelector('small').textContent = jeu.desc;
  cadre.addEventListener('load', () => {
    attente.hidden = true;
    const d = cadre.contentDocument;
    const w = cadre.contentWindow;
    if (w && id !== 'enretard') finesse(w);   // En retard ! règle lui-même sa netteté
    if (d?.body) for (const f of ['gestes.js','paysage.js']) { const s = d.createElement('script'); s.src = '../../' + f; d.body.append(s); }
    if (w && localStorage.getItem('playzo.compteur')) compteur(w);
    // Un jeu qui ne défile jamais : on le dit aussi à la page qui l'entoure, pour que le doigt reste au jeu.
    if (d?.body && getComputedStyle(d.body).touchAction === 'none') cadre.parentNode.style.touchAction = cadre.style.touchAction = 'none';
    if (/[?&]diag=1/.test(location.search)) diagnostic(cadre);
    for (const type of ['pointerdown','pointermove','keydown','touchstart'])
      cadre.contentWindow.addEventListener(type, () => dernierGeste = Date.now(), { capture:true, passive:true });
    cadre.focus();
  }, { once:true });
  try { localStorage.setItem('dernier', id); } catch (e) {}

  // Arrivé par le lien d'un ami : le score à battre.
  let cible = Math.floor(+defi) || 0;
  const bandeau = $('defi'), dire = t => { bandeau.querySelector('span').textContent = t; bandeau.hidden = false; };
  bandeau.hidden = true; bandeau.querySelector('button').onclick = () => { bandeau.hidden = true; cadre.focus(); };
  if (cible > 0) dire(`Défi d’un ami : fais mieux que ${nombre(cible)} ${jeu.unite}.`);
  toutesLes(2000, () => { if (cible > 0 && jeu.lire() > cible) { cible = 0; dire('Défi réussi ! À toi de le renvoyer.'); tombent(); } });
  function tombent() { if (calme()) return; const c = confettis(); document.body.append(c); setTimeout(() => c.remove(), 3500); }

  // Téléphone couché : la barre disparaît, le bouton « ⋯ » ouvre ce qu'elle contenait.
  const plus = $('plus'), menu = $('menu-jeu'); plus.hidden = false;
  function menuJeu() {
    const w = cadre.contentWindow, choix = (texte, action, classe = '') => { const b = el('button', classe, texte); b.type = 'button'; b.onclick = () => { fermer(action === null); action?.(); }; return b; };
    // Glowyrm en solo sait se mettre en pause : ouvrir le menu l'arrête.
    let enPause = false;
    if (!direct && w.document.getElementById('pausebtn') && w.setPause) { w.setPause(true); enPause = w.document.body.classList.contains('paused'); }
    function fermer(reprendre) { menu.hidden = true; plus.setAttribute('aria-expanded', 'false'); if (enPause && reprendre) w.setPause(false); cadre.focus(); }
    const boite = el('div');
    boite.append(el('b', '', enPause ? 'En pause' : jeu.nom), choix(enPause ? 'Reprendre' : 'Retour au jeu', null, 'plein'),
      choix('Recommencer', () => direct ? location.reload() : w.location.reload()), choix('Classement', () => $('voir').click()),
      ...($('plein').hidden ? [] : [choix('Plein écran', () => $('plein').click())]), choix('Accueil', () => $('sortir-jeu').click()));
    menu.replaceChildren(boite); menu.hidden = false; plus.setAttribute('aria-expanded', 'true'); menu.onclick = e => { if (e.target === menu) fermer(true); };
    boite.querySelector('button').focus();
  }
  plus.onclick = menuJeu;
  // Le bouton se déplace tout seul s'il recouvre un bouton du jeu.
  const PLACES = ['', 'bas', 'droite', 'droite bas', 'milieu'];
  // Ces jeux affichent leur score en haut à gauche, sans que ce soit un bouton.
  let place = id === 'quilledor' || id === 'cahincaha' ? 4 : ['coincoin', 'enretard', 'zenith', 'gouache', 'gloup', 'lignedefond'].includes(id) ? 1 : 0; plus.className = PLACES[place];
  const texte = e => !!e && e !== cadre.contentDocument.body && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const gene = () => {
    const d = cadre.contentDocument, c = cadre.getBoundingClientRect(), p = plus.getBoundingClientRect();
    if (!d || !p.width) return false;
    return [.1, .5, .9].some(x => [.15, .5, .85].some(y => d.elementFromPoint(p.left - c.left + p.width * x, p.top - c.top + p.height * y)?.closest('button, a, input, select, [role=button]') || texte(d.elementFromPoint(p.left - c.left + p.width * x, p.top - c.top + p.height * y))));
  };
  toutesLes(700, () => { for (let i = 0; i < PLACES.length && menu.hidden && gene(); i++) plus.className = PLACES[place = (place + 1) % PLACES.length]; });

  // Plein écran (absent sur certains téléphones).
  const plein = $('plein'); plein.hidden = !document.documentElement.requestFullscreen;
  plein.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}).finally(() => cadre.focus());

  function marquer() {
    const t = tamponner(id); if (!t) return;
    const b = $('gain'); b.textContent = t; b.hidden = false; if (t.includes('terminé')) tombent(); clearTimeout(minuterie); minuterie = setTimeout(() => b.hidden = true, 3500);
  }
  function annoncer(g) {
    if (!g || !(g.xp || g.pieces)) return;
    bilan.xp += g.xp; bilan.pieces += g.pieces; bilan.niveau = g.niveau || bilan.niveau;
    const b = $('gain'); b.textContent = (g.niveau ? `Niveau ${g.niveau} ! ` : '') + [g.xp && `+${g.xp} XP`, g.pieces && `+${g.pieces} jetons`].filter(Boolean).join(' · ');
    b.hidden = false; if (g.niveau) tombent(); clearTimeout(minuterie); minuterie = setTimeout(() => b.hidden = true, 3500);
  }
  async function transmettre() {
    if (!pseudo) return;
    const score = jeu.lire(), s = Math.min(60, secondes);
    const nouveau = score > envoye && (ESSAI || aMoi || score > depart) ? score : 0;
    if (!nouveau && !s) return;
    secondes -= s;
    const { data, error } = await api.rpc('enregistrer', { p_jeu:id, p_score:nouveau, p_secondes:s });
    if (error) { secondes += s; return; }
    if (nouveau) envoye = nouveau;
    annoncer(data); bourse();
  }
  const envoyer = () => enCours = enCours.then(transmettre).catch(() => {});   // un envoi à la fois

  const pret = moi().then(r => {
    pseudo = r.pseudo;
    if (!ESSAI && sb) { const c = $('compte'); c.hidden = !!pseudo; c.textContent = r.user ? 'Choisir un pseudo' : 'Se connecter'; }
    // Les records déjà sur l'appareil vont au premier compte connecté, pas aux suivants.
    if (pseudo) try {
      if (!localStorage.getItem('playzo_proprietaire')) localStorage.setItem('playzo_proprietaire', r.user.id);
      aMoi = localStorage.getItem('playzo_proprietaire') === r.user.id;
    } catch (e) {}
    return envoyer();
  });
  if (SALONS.includes(id) && direct) {
    if (sb) brancherDirect(id, cadre, direct.code, pret.then(() => pseudo));
  } else if (DIRECTS.includes(id) && sb) {
    if (direct) brancherDirect(id, cadre, direct.code, pret.then(() => pseudo)); else boutonDirect(id, cadre);
  }
  charger(cadre);
  toutesLes(1000, () => { if (!document.hidden && Date.now() - dernierGeste < 45000) { secondes++; if (++bilan.secondes === 60) marquer(); } });
  toutesLes(20000, envoyer);
  toutesLes(4000, () => { if (jeu.lire() > Math.max(envoye, depart)) envoyer(); });
  // Tournoi de la semaine : le jeu annonce le score de la partie, record ou pas.
  let aInscrire = 0, inscrit = 0, attenteT;
  // Bataille de clans : si ce jeu est une manche en cours, chaque partie compte.
  let manche = false;
  pret.then(async () => { if (!pseudo || !sb) return; const { data } = await sb.rpc('batailles_clan'); const e = data?.en_cours; manche = !direct && !!(e && e.peut_jouer && e.manches.some(m => m.jeu === id)); if (manche && !cible) dire('Bataille de clans : cette partie compte pour ton clan.'); });
  async function pourLeClan(v) {
    await pret; if (!manche) return;
    await envoyer();   // le temps de jeu d’abord : la base vérifie que le score est possible
    const { data } = await sb.rpc('jouer_bataille', { p_jeu:id, p_score:v });
    if (data) { const b = $('gain'); b.textContent = `Bataille de clans : ${nombre(v)} pour ton clan !`; b.hidden = false; clearTimeout(minuterie); minuterie = setTimeout(() => b.hidden = true, 3500); }
  }
  window.playzoPartie = s => {
    if (s > 0) pourLeClan(Math.floor(+s)).catch(() => {});
    aInscrire = Math.max(aInscrire, Math.floor(+s) || 0); clearTimeout(attenteT);
    attenteT = setTimeout(async () => {
      if (id !== jeuDuTournoi() || aInscrire <= inscrit || !sb) return;
      await pret; if (!pseudo) return;
      const v = aInscrire, { data } = await sb.rpc('inscrire_tournoi', { p_jeu:id, p_score:v });
      if (data) { inscrit = v; const b = $('gain'); b.textContent = `Tournoi de la semaine : ${nombre(v)} inscrit !`; b.hidden = false; clearTimeout(minuterie); minuterie = setTimeout(() => b.hidden = true, 3500); }
    }, 1200);
  };
  const cache = () => { if (document.hidden) envoyer(); };
  document.addEventListener('visibilitychange', cache);

  async function classement() {
    const liste = $('liste'), mien = jeu.lire(); $('legende').textContent = 'Record en ' + jeu.unite;
    $('defier').hidden = !mien; $('defier').onclick = () => defier(id, mien);
    if (!api) { liste.replaceChildren(el('p','vide','Les classements en ligne ne sont pas encore branchés. Ton record ici : ' + mien)); return; }
    liste.replaceChildren(el('p','vide','Chargement…'));
    await envoyer();
    const { data, error } = await api.rpc('classement_jeu', { p_jeu:id });
    liste.replaceChildren(error ? el('p','vide','Impossible de charger le classement.') : tableau(data, l => nombre(l.score)));
  }
  const ouvrir = o => { $('panneau').hidden = !o; $('voir').setAttribute('aria-pressed', o); if (o) classement(); else cadre.focus(); };
  ouvrir(false);
  $('voir').onclick = () => ouvrir($('panneau').hidden);
  $('fermer').onclick = () => ouvrir(false);

  function arreter() {
    minuteries.forEach(clearInterval); clearTimeout(minuterie); window.playzoPartie = null; document.removeEventListener('visibilitychange', cache);
    document.querySelector('.fete')?.remove(); document.querySelector('#compteur-images')?.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  // En partant : ce que la partie a rapporté, et un autre jeu à essayer.
  let parti = false;
  $('sortir-jeu').onclick = async e => {
    e.preventDefault(); if (parti) return; parti = true;
    await Promise.race([pret.then(envoyer), new Promise(r => setTimeout(r, 1500))]);
    const record = jeu.lire() > depart ? jeu.lire() : 0;
    if (!(bilan.xp || bilan.pieces || record)) { arreter(); quitter(); return; }
    const autres = Object.keys(JEUX).filter(k => k !== id), suivant = autres.find(k => !JEUX[k].lire()) || autres[Math.floor(Math.random() * autres.length)];
    const f = el('div', 'fete bilan'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Bilan de la partie');
    b.innerHTML = zoSVG(record ? 'coupe' : 'cadeau'); b.append(el('h2', '', record ? 'Nouveau record !' : 'Belle partie'));
    const l = el('dl', 'chiffres');
    for (const [n, v] of [record && [jeu.unite, nombre(record)], bilan.xp && ['XP', '+' + bilan.xp], bilan.pieces && ['Jetons', '+' + bilan.pieces], ['Temps', bilan.secondes < 60 ? bilan.secondes + ' s' : duree(bilan.secondes)]].filter(Boolean)) { const d = el('div'); d.append(el('dt', '', n), el('dd', '', v)); l.append(d); }
    b.append(l); if (bilan.niveau) b.append(el('p', '', `Tu passes niveau ${bilan.niveau}.`));
    const encore = el('button', 'plein gros', 'Essayer ' + JEUX[suivant].nom), fin = el('button', '', 'Retour aux jeux');
    encore.onclick = () => { arreter(); autre(suivant); }; fin.onclick = () => { arreter(); quitter(); };
    b.append(encore, fin); if (record) { const d = el('button', '', 'Défier un ami'); d.onclick = () => defier(id, record); b.append(d); }
    f.append(b); document.body.append(f); if (record) tombent(); encore.focus();
  };
  return arreter;
}
