// Jeux, lecture des records, connexion. Partagé par toutes les pages.
const num = v => Number.isFinite(+v) ? Math.floor(+v) : 0;
const json = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const somme = (o, f) => Object.values(o || {}).reduce((t, x) => t + num(f(x)), 0);
const CONFIGURE = !!(window.PLAYZO && PLAYZO.url && PLAYZO.cle && window.supabase);
const sb = CONFIGURE ? window.supabase.createClient(PLAYZO.url, PLAYZO.cle) : null;
const ESSAI = !(window.PLAYZO && PLAYZO.url);
const api = sb || (ESSAI ? creerEssai() : null);   // null : configuré mais connexion indisponible

async function moi() {
  if (ESSAI) return { user:{ id:'essai' }, pseudo:'Toi' };
  if (!sb) return { user:null, pseudo:null };
  const { data } = await sb.auth.getSession();
  const user = data.session?.user || null;
  if (!user) { try { localStorage.removeItem('playzo_pseudo'); } catch (e) {} return { user:null, pseudo:null }; }
  const r = await sb.rpc('mon_pseudo');
  // les jeux reprennent le pseudo du compte au lieu de le redemander
  try { r.data ? localStorage.setItem('playzo_pseudo', r.data) : localStorage.removeItem('playzo_pseudo'); } catch (e) {}
  return { user, pseudo: r.data || null };
}
// Envoie au compte les records gardés sur cet appareil (parties jouées avant la connexion, envoi raté…).
// Comme dans jouer.js : ils appartiennent au premier compte connecté ici. Rend false si c'en est un autre.
async function synchroniser() {
  await offrirDepart().catch(() => {});
  if (!sb) return true;
  const { user, pseudo } = await moi(); if (!pseudo) return true;
  try {
    if (!localStorage.getItem('playzo_proprietaire')) localStorage.setItem('playzo_proprietaire', user.id);
    if (localStorage.getItem('playzo_proprietaire') !== user.id) return false;
  } catch (e) { return true; }
  await synchroCarnet().catch(() => {});
  const { data, error } = await sb.rpc('mes_stats'); if (error || !data) return true;
  for (const id in JEUX) {
    const s = JEUX[id].lire();
    if (s > (data.records[id] || 0)) await sb.rpc('enregistrer', { p_jeu:id, p_score:s, p_secondes:0 });
  }
  return true;
}
// Les cinq familles de jeux (accueil et carnet du profil).
const picto=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FAM={
  arcade:{nom:'Arcade et adresse',court:'Arcade',c:'#b5371f',ic:picto('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>')},
  course:{nom:'Courses et sauts',court:'Courses',c:'#0d6b4a',ic:picto('<path d="M3 17c3-10 9-10 12 0"/><path d="M15 17c1.5-5 4-5 6 0"/><path d="M3 21h18"/>')},
  puzzle:{nom:'Casse-têtes',court:'Casse-têtes',c:'#5a32b4',ic:picto('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><circle cx="17" cy="17" r="4"/>')},
  cartes:{nom:'Cartes',court:'Cartes',c:'#14606e',ic:picto('<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 7l-1 .3a2 2 0 0 0-1.3 2.5L6 21l8-2"/>')},
  societe:{nom:'Société et plateau',court:'Société',c:'#2a3bd6',ic:picto('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>')}};
// Parcours du jour : trois jeux, les mêmes pour tout le monde. Et le carnet : un tampon par jeu essayé une minute.
// Le tournoi : un jeu par semaine, à partir du lundi (même liste que la base).
const TOURNOI = ['enretard','coincoin','gouache','gloup','alambic','estran','sablefort','lacueillette'];
const DUELS = ['morpion', 'alignes', 'dames'];   // les jeux à deux (duel.html)
const DIRECTS = ['glow', 'gloup', 'gouache', 'grandgalop', 'letroquet'];                        // les arènes en direct (jouer.html)
const SALONS = ['belote','tarot','rami','president','yams','petitbac','chromo','escalier','plusbas','troistours'];   // les jeux à plusieurs en salon
const lienSalon = (jeu, code) => DIRECTS.includes(jeu) || SALONS.includes(jeu) ? 'jouer.html?' + new URLSearchParams({ j:jeu, salon:code }) : 'duel.html?' + new URLSearchParams({ j:jeu, code });
const jeuDuTournoi = () => TOURNOI[Math.floor((jourParis() + 3) / 7) % TOURNOI.length];
// Le rang qui accompagne le niveau.
const RANGS = [[1,'Débutant'],[3,'Habitué'],[5,'Joueur confirmé'],[8,'As de la salle'],[10,'Expert'],[15,'Maître'],[20,'Légende']];
const rangDe = n => RANGS.filter(r => n >= r[0]).pop()[1];
// Comment obtenir ce qui ne s’achète pas.
const A_GAGNER = { t_equipe:'Récompense de clan : niveau 2.', d_blason:'Récompense de clan : niveau 3.', o_banniere:'Récompense de clan : niveau 5.',
  t_guerrier:'Gagne une bataille de clans.', d_bataille:'Gagne 5 batailles de clans.', t_conquerant:'Gagne 15 batailles de clans.', h_champion:'Finis dans les 3 premiers d’un tournoi.', t_champion:'Gagne un tournoi de la semaine.', o_fanion:'Joue un tournoi de la semaine.',
  k_escargot:'Réunis 10 tampons dans ton carnet.', v_cape:'Réunis 20 tampons dans ton carnet.', h_explorateur:'Remplis tout ton carnet de tampons.',
  k_fantome:'Tiens une série de 7 jours au parcours.', k_minizo:'Parraine 3 joueurs.', h_parrain:'Parraine 5 joueurs.', x_or:'Parraine 10 joueurs.', t_ambassadeur:'Parraine 10 joueurs.', o_trophee:'Tiens une série de 30 jours au parcours.' };
Object.assign(A_GAGNER, {"t_flocon": "Pass Grand froid : palier 1.", "h_chapka": "Pass Grand froid : palier 5.", "k_manchot": "Pass Grand froid : palier 10.", "x_blizzard": "Pass Grand froid : palier 20.", "t_yeti": "Pass Grand froid : palier 25.", "d_givre": "Pass Grand froid : palier 35.", "t_banquise": "Pass Grand froid : palier 45.", "m_luge": "Pass Grand froid : palier 50.", "t_givre": "Saison Grand froid : palier 5.", "d_sapin": "Saison Grand froid : palier 20.", "k_bonhomme": "Saison Grand froid : palier 35.", "t_marmotte": "Saison Grand froid : palier 50.", "t_tendre": "Pass Cœurs et confettis : palier 1.", "h_serrecoeur": "Pass Cœurs et confettis : palier 5.", "k_colombe": "Pass Cœurs et confettis : palier 10.", "x_carnaval": "Pass Cœurs et confettis : palier 20.", "t_arlequin": "Pass Cœurs et confettis : palier 25.", "d_serpentin": "Pass Cœurs et confettis : palier 35.", "t_carnaval": "Pass Cœurs et confettis : palier 45.", "m_montgolfiere": "Pass Cœurs et confettis : palier 50.", "t_fetard": "Saison Cœurs et confettis : palier 5.", "d_bonbon": "Saison Cœurs et confettis : palier 20.", "k_coeurvolant": "Saison Cœurs et confettis : palier 35.", "t_coeurdor": "Saison Cœurs et confettis : palier 50.", "t_bourgeon": "Pass Printemps : palier 1.", "h_coquille": "Pass Printemps : palier 5.", "k_abeillette": "Pass Printemps : palier 10.", "x_papillons": "Pass Printemps : palier 20.", "t_jardinier": "Pass Printemps : palier 25.", "d_marguerite": "Pass Printemps : palier 35.", "t_printemps": "Pass Printemps : palier 45.", "m_coccinelle": "Pass Printemps : palier 50.", "t_pousse": "Saison Printemps : palier 5.", "d_trefle": "Saison Printemps : palier 20.", "k_rainette": "Saison Printemps : palier 35.", "t_soleil": "Saison Printemps : palier 50."});   // écrit par saisons.py
// Envoie la série et les tampons sur le compte, et reprend ce qui vient d’un autre appareil.
async function synchroCarnet() {
  if (!sb) return null;
  const p = garde('playzo_parcours', {});
  const { data, error } = await sb.rpc('synchro_carnet', { p_tampons:tampons(), p_faits:p.faits || [], p_jour:p.jour || 0, p_fini:p.fini || 0, p_serie:p.serie || 0 });
  if (error || !data) return null;
  range('playzo_tampons', data.tampons);
  range('playzo_parcours', { jour:data.jour, faits:data.faits, fini:data.fini || undefined, serie:data.serie });
  return data;
}
const garde = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const range = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function jeuxDuParcours() {
  const j = jourParis(), groupes = [['arcade','course'], ['puzzle'], ['cartes','societe']];
  return groupes.map((g, i) => { const l = Object.keys(JEUX).filter(k => g.includes(JEUX[k].fam) && !JEUX[k].paysage); return l[(j * (7 + 4 * i) + i) % l.length]; });
}
function parcours() {
  const j = jourParis(), p = garde('playzo_parcours', {});
  return { faits: p.jour === j ? p.faits || [] : [], serie: p.fini >= j - 1 ? p.serie || 0 : 0, fini: p.fini, jour: j };
}
function tampons() { const t = new Set(garde('playzo_tampons', [])); for (const k in JEUX) if (JEUX[k].lire()) t.add(k); return Object.keys(JEUX).filter(k => t.has(k)); }
// Appelé après une minute de jeu. Rend le message à afficher, s'il y en a un.
function tamponner(id) {
  const avant = tampons(), neuf = !avant.includes(id); range('playzo_tampons', [...new Set([...garde('playzo_tampons', []), id])]);
  const p = parcours(), trois = jeuxDuParcours();
  if (trois.includes(id) && !p.faits.includes(id)) {
    p.faits.push(id); const fini = trois.every(k => p.faits.includes(k));
    if (fini && p.fini !== p.jour) { p.serie++; p.fini = p.jour; }
    range('playzo_parcours', p);
    return fini ? `Parcours du jour terminé ! Série : ${p.serie}` : `Parcours du jour : ${p.faits.length} sur 3`;
  }
  return neuf ? 'Nouveau tampon dans ton carnet !' : '';
}
// texte venu des autres joueurs : toujours en textContent
function el(balise, classe, texte) { const e = document.createElement(balise); if (balise === 'img') { e.decoding = 'async'; e.loading = 'lazy'; } if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; }
function duree(s) { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2,'0')}` : `${m} min`; }
// Qui a un nom à part (le créateur en rouge, le pass du mois en jaune). Gardé sur l'appareil pour s'afficher sans attendre.
let statuts_ = null, statutsDemandes_ = false;
function teinter(e) {
  statuts_ = statuts_ || garde('playzo_statuts', {});
  const n = e.dataset.nom, createur = !!statuts_.createur?.includes(n);
  const princesse = !createur && !!statuts_.princesse?.includes(n);
  e.classList.toggle('rang-createur', createur); e.classList.toggle('rang-princesse', princesse); const emeraude = !createur && !princesse && !!statuts_.emeraude?.includes(n);
  e.classList.toggle('rang-emeraude', emeraude); e.classList.toggle('rang-pass', !createur && !princesse && !emeraude && !!statuts_.pass?.includes(n));
}
function nomme(e, pseudo) {
  e.dataset.nom = String(pseudo || '').toLowerCase(); teinter(e);
  if (!statutsDemandes_ && sb) { statutsDemandes_ = true; sb.rpc('statuts').then(({ data }) => { if (data?.createur) { range('playzo_statuts', data); statuts_ = data; document.querySelectorAll('[data-nom]').forEach(teinter); } }, () => {}); }
  return e;
}
function portrait(cle, cadre, perso) { const s = el('span', 'avatar'); s.innerHTML = avatarSVG(cle, cadre, perso); return s; }   // dessins maison, jamais du texte reçu
function tableau(lignes, valeur, detail) {
  if (!lignes.length) { const v = el('div', 'rien'); v.innerHTML = zoSVG('coupe'); v.append(el('p', 'vide', 'Personne pour l’instant. La première place est libre.')); return v; }
  const liste = el('ol', 'rangs');
  for (const l of lignes) {
    const li = el('li', l.moi ? 'moi' : '');
    const nom = nomme(el('span', 'nom', l.pseudo), l.pseudo);
    if (/^#[0-9a-f]{6}$/i.test(l.couleur || '')) nom.style.color = l.couleur;
    const qui = el('span', 'qui'); qui.append(nom, el('small', '', 'Niv. ' + l.niveau + (l.titre ? ' · ' + l.titre : '')));
    li.append(el('span', 'rang r' + l.rang, l.rang), portrait(l.avatar, l.cadre, l.perso), qui);
    if (detail) li.append(el('span', 'detail', detail(l)));
    li.append(el('b', '', valeur(l)));
    liste.append(li);
  }
  return liste;
}
// En-tête : le logo, et ce qu'on a sur soi (jetons, éclairs, avatar).
function habiller(racine = document) {
  racine.querySelectorAll('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ICONES[e.dataset.ic]));
  racine.querySelectorAll('[data-logo]').forEach(e => e.innerHTML = logoSVG());
}
habiller();
async function bourse() {
  const b = document.getElementById('bourse'); if (!b || !api) return;
  const { data: e, error } = await api.rpc('mon_etat');
  if (error || !e) return;
  b.innerHTML = `<span role="button" tabindex="0" title="Jetons : comment ça marche">${ICONES.jeton}<b></b></span><span role="button" tabindex="0" title="Éclairs : comment ça marche">${ICONES.eclair}<b></b></span>${sb ? `<a href="amis.html" id="lien-amis" aria-label="Amis">${ICONES.amis}<em></em></a>` : ''}<a href="compte.html" aria-label="Mon compte">${avatarSVG(e.avatar, e.cadre, e.perso)}</a>`;
  pastilleAmis();
  const [j, c] = b.querySelectorAll('b'); compter(j, avant.jetons ?? e.pieces, e.pieces); compter(c, avant.eclairs ?? e.eclairs, e.eclairs);
  avant.jetons = e.pieces; avant.eclairs = e.eclairs;
}
const avant = {};
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Le compteur défile jusqu'à sa nouvelle valeur.
function compter(noeud, de, a) {
  if (de === a || calme()) { noeud.textContent = court(a); return; }
  noeud.parentElement.classList.add('saute'); const t0 = performance.now();
  const pas = t => { const k = Math.min(1, (t - t0) / 700); noeud.textContent = court(Math.round(de + (a - de) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(pas); };
  noeud.textContent = court(de); requestAnimationFrame(pas);
}
// Des jetons qui partent d'un bouton vers la bourse.
function pluie(depuis) {
  const but = document.querySelector('#bourse span'); if (!but || !depuis || calme()) return;
  const b = but.getBoundingClientRect(), x = depuis.left + depuis.width / 2, y = depuis.top + depuis.height / 2;
  for (let i = 0; i < 9; i++) {
    const j = el('span', 'volant'); j.innerHTML = ICONES.jeton; document.body.append(j);
    const dx = (Math.random() - .5) * 130, dy = -30 - Math.random() * 70;
    j.animate([{ transform:`translate(${x}px,${y}px) scale(.4)` }, { transform:`translate(${x + dx}px,${y + dy}px) scale(1.25)`, offset:.35 },
      { transform:`translate(${b.left + 6}px,${b.top + 6}px) scale(.9)` }], { duration:750 + i * 55, easing:'cubic-bezier(.45,0,.35,1)', fill:'both' }).onfinish = () => j.remove();
  }
}
// Des petits cœurs quand on garde un jeu en favori.
function coeurs(depuis) {
  if (calme()) return; const r = depuis.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const c = el('span', 'volant coeur'); c.innerHTML = ICONES.coeur; document.body.append(c);
    const x = r.left + r.width / 2 - 9, y = r.top + r.height / 2 - 9, angle = i / 8 * Math.PI * 2, d = 34 + Math.random() * 18;
    c.animate([{ transform:`translate(${x}px,${y}px) scale(.3)`, opacity:1 }, { transform:`translate(${x + Math.cos(angle) * d}px,${y + Math.sin(angle) * d}px) scale(1)`, opacity:0 }],
      { duration:650, easing:'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => c.remove();
  }
}
// Les éléments arrivent l'un après l'autre.
function entree(liste) { [...liste].forEach((n, i) => { n.style.setProperty('--i', Math.min(i, 14)); n.classList.add('entre'); n.addEventListener('animationend', () => n.classList.remove('entre'), { once:true }); }); }
function confettis() {
  const c = el('div', 'confettis'); c.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 44; i++) { const p = el('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc62b','#f0533a','#17a673','#8566f2','#fff','#2a3bd6'][i % 6]};--d:${Math.random() * .6}s;--t:${1.6 + Math.random() * 1.4}s;--x:${(Math.random() - .5) * 160}px;--r:${Math.random() * 900 - 450}deg`; c.append(p); }
  return c;
}
bourse();

// Missions : le texte de chacune (la base n'envoie que sa clé et l'avancement).
const MISSIONS = {
  min5:'Joue 5 minutes', jeux2:'Essaie 2 jeux différents', vedette:'Joue 3 minutes à {jeu}',
  action:'6 minutes de jeux d’action', reflexion:'6 minutes de jeux de réflexion', jeux3:'Joue à 3 jeux différents',
  record:'Bats un de tes records', min15:'Joue 15 minutes', jeux4:'Joue à 4 jeux différents',
  s_jours:'Reviens jouer 4 jours différents', s_minutes:'Joue une heure en tout',
};
const texteMission = (m, e) => (MISSIONS[m.cle] || m.cle).replace('{jeu}', JEUX[e.jeu_du_jour]?.nom || 'au jeu du jour');
const jourParis = () => Math.floor(Date.parse(new Date().toLocaleDateString('en-CA', { timeZone:'Europe/Paris' })) / 864e5);
const nombre = n => n.toLocaleString('fr-FR');
const court = n => n >= 10000 && innerWidth < 600 ? Math.floor(n / 1000).toLocaleString('fr-FR') + ' k' : nombre(n);
const euros = c => (c / 100).toLocaleString('fr-FR', { style:'currency', currency:'EUR' });
// La petite fête quand on gagne quelque chose (se ferme toute seule ou au toucher).
function fete(titre, lignes, pose = 'cadeau') {
  document.querySelector('.fete')?.remove();
  const f = el('div', 'fete'), b = el('div', 'boite'); f.setAttribute('role', 'status');
  b.innerHTML = '<span class="halo"></span>' + zoSVG(pose); b.append(el('h2', '', titre), ...lignes.map(t => el('p', '', t)), el('button', 'plein', 'Super'));
  f.append(b); if (!calme() && pose !== 'salut') f.append(confettis());
  f.onclick = () => f.remove(); document.body.append(f); b.querySelector('button').focus(); setTimeout(() => f.remove(), 6000);
}

// Installation sur l'écran d'accueil, et pages disponibles sans réseau une fois visitées.
if (!window.APERCU && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
let invite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; document.dispatchEvent(new Event('installable')); });

// Bienvenue : à la première visite, puis en touchant les jetons ou les éclairs.
// Tutoriel de la première visite : trois écrans, une phrase chacun.
function tutoriel(ensuite) {
  document.querySelector('.fete')?.remove();
  const depart = lireDepart() && CATALOGUE.find(o => o.id === lireDepart());
  const jeux = Object.keys(JEUX).slice(0, 3).map(k => `<img src="${vignetteJeu(k)}" alt="">`).join('');
  const ETAPES = [
    ['Choisis un jeu', 'Chaque partie te rapporte des points et des jetons.', `<span class="tu-jeux">${jeux}</span>`],
    ['Habille ton Zo', 'Avec tes jetons : habits, chapeaux et montures dans la boutique.', `<span class="modele">${persoSVG('zo', { tenue:depart ? depart.valeur : 'roi', monture:'skate' })}</span>`],
    ['Reviens chaque jour', 'Dans Défis : un cadeau, des missions et le pass du mois.', `<span class="modele">${zoSVG('cadeau')}</span>`]];
  const f = el('div', 'fete guide tuto'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Découvrir Défizo');
  const image = el('div', 'tu-image'), titre = el('h2'), texte = el('p', 'sous'), points = el('div', 'tu-points');
  const ok = el('button', 'plein gros'), non = el('button', '', 'Passer'); ok.type = non.type = 'button'; let i = 0;
  texte.setAttribute('aria-live', 'polite'); points.setAttribute('aria-hidden', 'true'); points.append(...ETAPES.map(() => el('i')));
  const voir = () => {
    [titre.textContent, texte.textContent, image.innerHTML] = ETAPES[i];
    [...points.children].forEach((p, k) => p.classList.toggle('ici', k === i));
    const fin = i === ETAPES.length - 1; ok.textContent = fin ? 'C’est parti' : 'Suivant'; non.style.visibility = fin ? 'hidden' : '';
  };
  const fermer = () => { f.remove(); try { localStorage.setItem('playzo_vu', '1'); } catch (e) {} ensuite?.(); };
  ok.onclick = () => { if (i < ETAPES.length - 1) { i++; voir(); } else fermer(); }; non.onclick = fermer; f.onkeydown = e => { if (e.key === 'Escape') fermer(); };
  b.append(image, titre, texte, points, ok, non); f.append(b); document.body.append(f); voir(); ok.focus();
}
function commentCaMarche() {
  document.querySelector('.fete')?.remove();
  const f = el('div', 'fete guide'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Comment ça marche');
  b.innerHTML = zoSVG(); b.append(el('h2', '', 'Comment ça marche'));
  const l = el('ul');
  for (const [ic, titre, texte] of [['jeton', 'Jetons', 'Tu les gagnes en jouant. Ils servent à la boutique.'],
    ['eclair', 'Éclairs', 'Ils doublent tes gains. Sans éclairs, tu joues quand même.'],
    ['cible', 'Défis', 'Un cadeau et des missions neuves chaque jour.']]) {
    const li = el('li'), t = el('div'); li.innerHTML = ICONES[ic]; t.append(el('b', '', titre), el('span', '', texte)); li.append(t); l.append(li);
  }
  const ok = el('button', 'plein gros', 'Compris'), revoir = el('button', '', 'Revoir le tutoriel'); b.append(l, ok, revoir); f.append(b); document.body.append(f);
  const fermer = () => f.remove(); revoir.onclick = () => tutoriel();
  ok.onclick = fermer; f.onclick = e => { if (e.target === f) fermer(); }; f.onkeydown = e => { if (e.key === 'Escape') fermer(); }; ok.focus();
}
document.addEventListener('click', e => { if (e.target.closest('#bourse span')) commentCaMarche(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('#bourse span')) { e.preventDefault(); commentCaMarche(); } });
const LOGOS={"google": "<svg class=\"marque\" viewBox=\"0 0 256 262\" aria-hidden=\"true\"><path fill=\"#4285f4\" d=\"M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027\"/><path fill=\"#34a853\" d=\"M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1\"/><path fill=\"#fbbc05\" d=\"M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z\"/><path fill=\"#eb4335\" d=\"M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251\"/></svg>", "discord": "<svg class=\"marque\" viewBox=\"0 0 256 199\" aria-hidden=\"true\"><path fill=\"#fff\" d=\"M216.856 16.597A208.5 208.5 0 0 0 164.042 0c-2.275 4.113-4.933 9.645-6.766 14.046q-29.538-4.442-58.533 0c-1.832-4.4-4.55-9.933-6.846-14.046a207.8 207.8 0 0 0-52.855 16.638C5.618 67.147-3.443 116.4 1.087 164.956c22.169 16.555 43.653 26.612 64.775 33.193A161 161 0 0 0 79.735 175.3a136.4 136.4 0 0 1-21.846-10.632a109 109 0 0 0 5.356-4.237c42.122 19.702 87.89 19.702 129.51 0a132 132 0 0 0 5.355 4.237a136 136 0 0 1-21.886 10.653c4.006 8.02 8.638 15.67 13.873 22.848c21.142-6.58 42.646-16.637 64.815-33.213c5.316-56.288-9.08-105.09-38.056-148.36M85.474 135.095c-12.645 0-23.015-11.805-23.015-26.18s10.149-26.2 23.015-26.2s23.236 11.804 23.015 26.2c.02 14.375-10.148 26.18-23.015 26.18m85.051 0c-12.645 0-23.014-11.805-23.014-26.18s10.148-26.2 23.014-26.2c12.867 0 23.236 11.804 23.015 26.2c0 14.375-10.148 26.18-23.015 26.18\"/></svg>"};
const SERVICES={google:'Google',discord:'Discord'};
const seConnecter = k => sb.auth.signInWithOAuth({ provider:k, options:{ redirectTo:new URL('compte.html', location.href).href } });
const dejaDit = (cle, jours) => { try { return Date.now() - +localStorage.getItem(cle) < jours * 864e5; } catch (e) { return true; } };
const noter = cle => { try { localStorage.setItem(cle, Date.now()); } catch (e) {} };
function feuille(titre, sous, pose = 'salut') {
  document.querySelector('.fete')?.remove();
  const f = el('div', 'fete guide'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', titre);
  b.innerHTML = zoSVG(pose); b.append(el('h2', '', titre), el('p', 'sous', sous)); f.append(b); document.body.append(f); return { f, b };
}
function proposerConnexion(ensuite) {
  noter('playzo_co'); try { localStorage.setItem('playzo_vu', '1'); } catch (e) {}
  const { f, b } = feuille('Garde tes progrès', 'Connecte-toi pour les classements, les amis et les clans. Sans mot de passe à retenir.'), etat = el('p', 'note'); etat.setAttribute('role', 'status');
  for (const [k, nom] of Object.entries(SERVICES)) {
    const x = el('button', 'service s-' + k, 'Continuer avec ' + nom); x.type = 'button'; x.insertAdjacentHTML('afterbegin', LOGOS[k]);
    x.onclick = async () => { etat.textContent = 'Ouverture de ' + nom + '…'; const { error } = await seConnecter(k); if (error) etat.textContent = 'La connexion avec ' + nom + ' n’a pas pu démarrer.'; };
    b.append(x);
  }
  const non = el('button', '', 'Plus tard'); non.type = 'button'; non.onclick = () => { f.remove(); ensuite?.(); }; b.append(etat, non);
}
const enApplication = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function proposerInstallation() {
  noter('playzo_installer');
  const { f, b } = feuille('Mets Défizo sur ton écran d’accueil', 'Une icône pour jouer en un geste, en plein écran, avec les notifications.', 'cadeau');
  const non = el('button', '', 'Plus tard'); non.type = 'button'; non.onclick = () => f.remove();
  if (invite) {
    const oui = el('button', 'plein gros', 'Installer'); oui.type = 'button';
    oui.onclick = async () => { f.remove(); invite.prompt(); await invite.userChoice; invite = null; }; b.append(oui, non);
  } else {
    const l = el('ol', 'etapes');
    for (const t of ['Touche le bouton Partager de ton navigateur (le carré avec une flèche).', 'Choisis « Sur l’écran d’accueil », puis « Ajouter ».', 'Ouvre Défizo avec sa nouvelle icône et connecte-toi.']) l.append(el('li', '', t));
    non.textContent = 'Compris'; b.append(l, non);
  }
}
function proposerAlertes() {
  noter('playzo_alertes');
  const { f, b } = feuille('Active les notifications', 'Sois prévenu quand un ami t’écrit, t’invite, ou quand ton clan est défié.');
  const oui = el('button', 'plein gros', 'Activer'), non = el('button', '', 'Plus tard'); oui.type = non.type = 'button';
  oui.onclick = async () => { oui.disabled = true; try { await activerPush(); } catch (e) {} f.remove(); }; non.onclick = () => f.remove(); b.append(oui, non);
}
// Une seule proposition à la fois, jamais en pleine partie : se connecter, installer, puis les notifications.
async function relancer(essais = 3) {
  if (window.APERCU || /(jouer|duel|compte|cgv|conditions|notifications)\.html$/.test(location.pathname)) return;
  if (document.querySelector('.fete, .invite, dialog[open]')) { if (essais) setTimeout(() => relancer(essais - 1).catch(() => {}), 9000); return; }   // l'écran est pris : un peu plus tard
  try { if (!localStorage.getItem('playzo_vu')) return; } catch (e) { return; }
  const connecte = sb ? !!(await sb.auth.getSession()).data.session : false;
  if (sb && !connecte && /(\/|index\.html)$/.test(location.pathname) && !dejaDit('playzo_co', 3)) return proposerConnexion();
  if (!enApplication()) { if ((invite || surIOS()) && !dejaDit('playzo_installer', 3)) proposerInstallation(); return; }
  if (connecte && !dejaDit('playzo_alertes', 7) && await etatPush() === 'inactif') proposerAlertes();
}
addEventListener('load', () => setTimeout(() => relancer().catch(() => {}), 3500));

// Nouveau joueur : il habille Zo avant tout. La tenue choisie est offerte, une seule fois par compte.
const DEPART = ['v_marin', 'v_hawai', 'v_robe', 'v_maillot'];
function lireDepart() { try { const id = localStorage.getItem('playzo_depart'); return DEPART.includes(id) ? id : null; } catch (e) { return null; } }
async function offrirDepart() {
  const id = lireDepart(); if (!id || !api || !(await moi()).pseudo) return;
  const { data, error } = await api.rpc('offrir_depart', { p_objet:id }); if (error) return;   // on réessaiera
  try { localStorage.removeItem('playzo_depart'); } catch (e) {}
  if (data) await api.rpc('equiper', { p_objet:id });
}
function creerZo() {
  const tenues = DEPART.map(id => CATALOGUE.find(o => o.id === id));
  const f = el('div', 'fete guide creer'), b = el('div', 'boite'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Crée ton Zo');
  const zo = el('span', 'modele'), choix = el('div', 'choix'); let pris = tenues[0];
  const voir = () => { zo.innerHTML = persoSVG('zo', { tenue:pris.valeur }); [...choix.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.id === pris.id)); };
  for (const o of tenues) {
    const c = el('button'); c.type = 'button'; c.dataset.id = o.id; c.innerHTML = vignette(o); c.append(el('small', '', o.nom));
    c.onclick = () => { pris = o; voir(); }; choix.append(c);
  }
  const ok = el('button', 'plein gros', 'Prendre cette tenue');
  ok.onclick = () => { try { localStorage.setItem('playzo_depart', pris.id); } catch (e) {} f.remove(); offrirDepart().catch(() => {});
    tutoriel(async () => { if (sb && !(await sb.auth.getSession()).data.session) proposerConnexion(); });
  };
  b.append(el('h2', '', 'Crée ton Zo'), el('p', 'sous', 'Ta première tenue est offerte.'), zo, choix, ok); f.append(b); document.body.append(f); voir(); ok.focus();
}
async function accueillir() {
  try { if (localStorage.getItem('playzo_vu')) return; } catch (e) { return; }
  if ((await moi()).pseudo && !ESSAI) tutoriel(); else creerZo();
}
// Le podium des trois premiers, puis les autres en liste. Une marche libre reste à prendre.
function podium(lignes, valeur, detail, ecart) {
  const bloc = el('div'), p = el('div', 'podium');
  for (const i of [1, 0, 2]) {
    const l = lignes[i], m = el('div', 'marche m' + (i + 1) + (l ? l.moi ? ' moi' : '' : ' libre'));
    if (l) { const n = nomme(el('b', '', l.pseudo), l.pseudo); if (/^#[0-9a-f]{6}$/i.test(l.couleur || '')) n.style.color = l.couleur; const perso = el('span', 'en-pied'); perso.innerHTML = persoSVG(l.avatar, l.perso); m.append(perso, n, el('small', '', valeur(l))); }
    else m.append(el('span', 'trou', '?'), el('small', '', 'À prendre'));
    m.append(el('span', 'socle', l ? l.rang : i + 1)); p.append(m);
  }
  const k = lignes.findIndex(l => l.moi);
  if (k > 0 && ecart) bloc.append(el('p', 'objectif', ecart(lignes[k - 1], lignes[k])));
  bloc.append(p);
  if (lignes.length > 3) bloc.append(tableau(lignes.slice(3), valeur, detail));
  return bloc;
}
// Défier un ami : une image avec son score et son personnage, plus le lien avec le score à battre.
const imageDe = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
async function carteScore(id, score) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  await Promise.all(['800 80px Gabarito', '600 40px Gabarito'].map(p => document.fonts.load(p))).catch(() => {});
  const moiSur = await (api ? api.rpc('mon_etat').then(r => r.data, () => null) : null);
  const ecrire = (t, y, taille, couleur = '#fff', poids = 800, large = 960, cx = 540) => {
    x.fillStyle = couleur; x.textAlign = 'center';
    for (x.font = `${poids} ${taille}px Gabarito, sans-serif`; x.measureText(t).width > large && taille > 24; ) x.font = `${poids} ${taille -= 4}px Gabarito, sans-serif`;
    x.fillText(t, cx, y);
  };
  x.fillStyle = '#2a3bd6'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#ffffff1f'; for (let h = 40; h < c.height; h += 90) for (let l = (h % 180 ? 40 : 85); l < c.width; l += 90) { x.beginPath(); x.arc(l, h, 5, 0, 7); x.fill(); }
  ecrire('playzo', 110, 76);
  ecrire(JEUX[id].nom, 215, 60, '#ffc62b');
  ecrire(nombre(score), 420, 210);
  ecrire(JEUX[id].unite, 495, 52, '#dfe2ff', 600);
  // le jeu à gauche, le personnage à droite
  try {
    const j = await imageDe(window.VIGNETTES ? VIGNETTES[id] : `img/${id}.webp`);
    const l = 520, h = Math.min(520, l * j.height / j.width), y = 570 + (520 - h) / 2;
    x.save(); x.beginPath(); x.roundRect(70, y, l, h, 36); x.clip(); const e = Math.max(l / j.width, h / j.height); x.drawImage(j, 70 + (l - j.width * e) / 2, y + (h - j.height * e) / 2, j.width * e, j.height * e); x.restore();
    x.lineWidth = 12; x.strokeStyle = '#12153a'; x.beginPath(); x.roundRect(70, y, l, h, 36); x.stroke();
  } catch (e) {}
  try {
    const svg = persoSVG(moiSur?.avatar || 'zo', moiSur?.perso || {}), [, , vl, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const e = Math.min(430 / vl, 540 / vh), p = await imageDe('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${vl * e}" height="${vh * e}" `)));
    x.drawImage(p, 835 - vl * e / 2, 1090 - vh * e);
  } catch (e) {}
  ecrire('Tu fais mieux ?', 1205, 88, '#ffc62b');
  ecrire(location.host.includes('.') ? location.host : 'Défizo', 1290, 38, '#dfe2ff', 600);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
async function defier(id, score) {
  const lien = new URL('jouer.html?j=' + id + '&defi=' + score, location.href).href;
  const texte = `J’ai fait ${nombre(score)} ${JEUX[id].unite} à ${JEUX[id].nom} sur Défizo. Tu fais mieux ?`;
  if (window.APERCU) return fete('Ton défi', [texte, 'Une fois le site en ligne, ce message part avec le lien du jeu.'], 'salut');
  document.querySelector('.fete')?.remove();
  const f = el('div', 'fete guide partage'), b = el('div', 'boite'), etat = el('p', 'note', 'Je prépare ta carte…'), ferme = el('button', '', 'Fermer');
  f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Partager mon score'); etat.setAttribute('role', 'status'); ferme.type = 'button';
  b.append(el('h2', '', 'Défie un ami'), etat, ferme); f.append(b); document.body.append(f);
  let url = null; const fermer = () => { f.remove(); if (url) URL.revokeObjectURL(url); };
  ferme.onclick = fermer; f.onclick = e => { if (e.target === f) fermer(); }; f.onkeydown = e => { if (e.key === 'Escape') fermer(); };
  const png = await carteScore(id, score).catch(() => null);
  if (!f.isConnected) return;
  const fichier = png && new File([png], `playzo-${id}.png`, { type:'image/png' }), avecImage = fichier && navigator.canShare?.({ files:[fichier] });
  if (png) { const i = el('img', 'carte-score'); url = URL.createObjectURL(png); i.src = url; i.alt = texte; etat.before(i); }
  etat.textContent = '';
  const envoyer = el('button', 'plein gros', 'Partager'); envoyer.type = 'button';
  envoyer.onclick = async () => {
    try {
      if (avecImage) await navigator.share({ files:[fichier], text:texte + ' ' + lien });
      else if (navigator.share) await navigator.share({ text:texte, url:lien });
      else { await navigator.clipboard.writeText(texte + ' ' + lien); etat.textContent = 'Message et lien copiés.'; }
    } catch (e) { if (e.name !== 'AbortError') etat.textContent = lien; }
  };
  etat.before(envoyer);
  if (png) { const g = el('a', 'bouton', 'Enregistrer l’image'); g.href = url; g.download = fichier.name; etat.before(g); }
  envoyer.focus();
}
function vignetteJeu(id) { return window.VIGNETTES ? VIGNETTES[id] : `img/${id}.webp`; }

// Toucher son personnage le fait réagir : saut, pirouette ou balancement.
addEventListener('click', ev => {
  const c = ev.target.closest?.('.garde-robe #j-av, .marche .en-pied'); if (!c || calme()) return;
  const danses = ['saut', 'toupie', 'balance'], d = danses[c.dataset.tour = (+c.dataset.tour + 1 || 0) % 3];
  c.classList.remove(...danses); void c.offsetWidth; c.classList.add(d);
});

/* ---------- Amis : « je suis là », demandes et invitations ---------- */
const enLigneDepuis = a => a.en_ligne ? 'En ligne' : a.vu == null ? 'Pas encore vu' : a.vu < 3600 ? `Vu il y a ${Math.max(2, Math.round(a.vu / 60))} min`
  : a.vu < 86400 ? `Vu il y a ${Math.round(a.vu / 3600)} h` : `Vu il y a ${Math.round(a.vu / 86400)} j`;
const codeSalon = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
let demandes = 0;
function pastilleAmis() {
  const a = document.getElementById('lien-amis'); if (!a) return;
  const msg = Object.values(nonLus.amis || {}).reduce((t, x) => t + x, 0), n = demandes + msg;
  a.querySelector('em').textContent = n || ''; a.setAttribute('aria-label', n ? `Amis, ${demandes} demande${demandes > 1 ? 's' : ''}, ${msg} message${msg > 1 ? 's' : ''} non lu${msg > 1 ? 's' : ''}` : 'Amis');
}
function proposerPartie(i) {
  if (document.getElementById('invite') || !JEUX[i.jeu] || !/^[A-Z0-9]{5}$/.test(i.code) || location.search.includes('code=' + i.code) || location.search.includes('salon=' + i.code)) return;
  document.getElementById('annonce')?.remove();
  const b = el('div', 'invite'); b.id = 'invite'; b.setAttribute('role', 'alertdialog');
  const oui = el('button', 'plein', 'Jouer'), non = el('button', '', 'Plus tard'); oui.type = non.type = 'button';
  const fini = () => sb.rpc('effacer_invitation', { p_pseudo:i.pseudo });
  oui.onclick = async () => { await fini(); location.href = lienSalon(i.jeu, i.code); };
  non.onclick = async () => { b.remove(); await fini(); };
  b.append(el('p', '', `${i.pseudo} t’invite à une partie de ${JEUX[i.jeu].nom}.`), oui, non); document.body.append(b);
}
async function presence() {
  if (!sb || document.hidden) return;
  const { data:s } = await sb.auth.getSession(); if (!s.session) return;
  const { data, error } = await sb.rpc('presence'); if (error || !data) return;
  demandes = data.demandes;
  const n = await sb.rpc('non_lus'); if (!n.error && n.data) nonLus = n.data;
  await etatGeneral();
  pastilleAmis(); pastilleClan(); pastilleChat(); annoncerMessage(); await nouvellesNotifs(); await rattacher();
  if (data.invitations.length) proposerPartie(data.invitations[0]); else document.getElementById('invite')?.remove();
}
/* ---------- Messages : ce qui est nouveau ---------- */
const memoire = (cle, v) => { try { if (v === undefined) return localStorage.getItem(cle); localStorage.setItem(cle, v); } catch (e) {} return null; };
let nouveauxGeneral = 0;
async function etatGeneral() {
  const vu = memoire('playzo_vu_general'), r = await sb.rpc('general_etat', { p_apres:vu === null ? null : Number(vu) });
  if (r.error || !r.data) return;   // la base n’est pas encore à jour
  if (vu === null || /chat\.html$|\/chat$/.test(location.pathname) && !document.querySelector('[data-o="general"][aria-pressed="false"]')) { memoire('playzo_vu_general', r.data.dernier); nouveauxGeneral = 0; }
  else nouveauxGeneral = r.data.nb;
}
// Un message privé ou de clan vient d’arriver : un bandeau le dit, même si un autre n’a pas encore été lu.
function annoncerMessage() {
  const tout = { ...(nonLus.amis || {}), '#clan':nonLus.clan || 0 };
  let avant = null; try { avant = JSON.parse(sessionStorage.getItem('playzo_nb_msg')); sessionStorage.setItem('playzo_nb_msg', JSON.stringify(tout)); } catch (e) {}
  if (!avant) return;
  const qui = Object.keys(tout).find(k => tout[k] > (avant[k] || 0)); if (!qui) return;
  if (/(jouer|duel|chat|clan|amis)(\.html)?$/.test(location.pathname) || document.querySelector('.fete, .invite, dialog[open]')) return;
  const b = el('div', 'invite'); b.id = 'annonce'; b.setAttribute('role', 'status');
  const oui = el('a', 'bouton plein', 'Lire'); oui.href = qui === '#clan' ? 'clan.html' : 'amis.html?msg=' + encodeURIComponent(qui);
  const non = el('button', '', 'Fermer'); non.type = 'button'; non.onclick = () => b.remove();
  b.append(el('p', '', qui === '#clan' ? 'Nouveau message dans ton clan.' : `Nouveau message de ${qui}.`), oui, non);
  document.body.append(b); navigator.vibrate?.(60); setTimeout(() => b.remove(), 8000);
}

/* ---------- Parrainage : on retient qui a envoyé le lien jusqu’à la connexion ---------- */
const lireParrain = () => { try { return localStorage.getItem('playzo_parrain'); } catch (e) { return null; } };
const oublierParrain = () => { try { localStorage.removeItem('playzo_parrain'); } catch (e) {} };
let rattache = false;
async function rattacher() {
  const p = lireParrain(); if (!p || rattache) return; rattache = true;
  const { data, error } = await sb.rpc('parrainer', { p_pseudo:p });
  if (error && error.code !== 'P0001') return;   // la base n’est pas prête : on réessaiera
  oublierParrain();
  if (data === 'filleul') fete('Bienvenue !', [`${p} t’a invité.`, 'Joue 10 minutes : vous gagnez des jetons tous les deux.'], 'salut');
}
(async () => {
  const p = (new URLSearchParams(location.search).get('parrain') || '').trim();
  if (/^[\p{L}\p{N}_ .-]{3,20}$/u.test(p)) try { localStorage.setItem('playzo_parrain', p); } catch (e) {}
  if (!sb || !lireParrain()) return;
  const { data } = await sb.auth.getSession(); if (data.session) return;
  setTimeout(() => {
    if (document.querySelector('.fete, #invite') || /compte\.html$/.test(location.pathname)) return;
    const b = el('div', 'invite'); b.id = 'invite';
    const oui = el('a', 'bouton plein', 'Me connecter'); oui.href = 'compte.html';
    const non = el('button', '', 'Plus tard'); non.type = 'button'; non.onclick = () => b.remove();
    b.append(el('p', '', `${lireParrain()} t’invite sur Défizo. Connecte-toi pour gagner 200 jetons avec ton parrain.`), oui, non); document.body.append(b);
  }, 1500);
})();
/* ---------- Notifications : la cloche, l'annonce dans l'application et le téléphone ---------- */
let cloche = null, abonne = false;
const lienSur = l => /^[a-z]+\.html([?#].*)?$/.test(l) ? l : 'index.html';
// La pastille sur l’icône de l’application suit les notifications non lues.
function pastilleIcone(n) { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }
function pastilleCloche(n) {
  pastilleIcone(n);
  const a = document.getElementById('cloche'); if (!a) return;
  cloche = n; a.hidden = false; let e = a.querySelector('em'); if (!e) a.append(e = el('em', 'compteur'));
  e.textContent = n > 99 ? '99+' : n || ''; a.setAttribute('aria-label', n ? `Notifications, ${n} non lue${n > 1 ? 's' : ''}` : 'Notifications');
}
function annoncer(x) {
  if (x.lien.startsWith('duel.html') || x.lien.includes('salon=')) return;   // les invitations ont leur propre bandeau
  if (/(jouer|duel|notifications)\.html$/.test(location.pathname) || document.querySelector('.fete, .invite, dialog[open]')) return;
  if (x.genre === 'messages' && /(clan|amis)\.html$/.test(location.pathname)) return;
  const b = el('div', 'invite'); b.id = 'annonce'; b.setAttribute('role', 'status');
  const oui = el('button', 'plein', 'Voir'), non = el('button', '', 'Fermer'); oui.type = non.type = 'button';
  oui.onclick = async () => { await sb.rpc('lire_notifications', { p_id:x.id }); location.href = lienSur(x.lien); b.remove(); };
  non.onclick = () => b.remove();
  b.append(el('p', '', x.texte ? `${x.titre}. ${x.texte}` : x.titre), oui, non); document.body.append(b); setTimeout(() => b.remove(), 8000);
}
async function nouvellesNotifs() {
  let liste = null;
  if (cloche === null) {   // premier passage sur la page
    const r = await sb.rpc('mes_notifications'); if (r.error || !r.data) return;
    liste = r.data.liste; pastilleCloche(liste.filter(x => !x.lue).length); renouvelerPush().catch(() => {});
  } else {
    const r = await sb.rpc('notifs_non_lues'); if (r.error) return;
    const avant = cloche; pastilleCloche(r.data);
    if (r.data <= avant) return;
    liste = (await sb.rpc('mes_notifications')).data?.liste;
  }
  const neuve = liste?.find(x => !x.lue); if (!neuve) return;
  let vue = ''; try { vue = localStorage.getItem('playzo_notif') || ''; } catch (e) {}
  if (neuve.quand <= vue) return;
  try { localStorage.setItem('playzo_notif', neuve.quand); } catch (e) {}
  annoncer(neuve);
}
const surIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let clePush;
async function lireClePush() {
  if (clePush === undefined) clePush = await fetch('api/push').then(r => r.ok ? r.json() : {}).then(x => x.cle || null).catch(() => null);
  return clePush;
}
const octets = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
async function abonnement() { return (await (await navigator.serviceWorker.ready).pushManager.getSubscription()); }
async function etatPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return surIOS() ? 'installer' : 'absent';
  if (!await lireClePush()) return 'ferme';
  if (Notification.permission === 'denied') return 'refuse';
  return Notification.permission === 'granted' && await abonnement() ? 'actif' : 'inactif';
}
async function enregistrerPush(s) {
  const j = s.toJSON(); const r = await sb.rpc('abonner_push', { p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth });
  if (r.error) throw r.error;
}
async function activerPush() {
  if (await Notification.requestPermission() !== 'granted') return;
  const reg = await navigator.serviceWorker.ready;
  const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:octets(await lireClePush()) });
  await enregistrerPush(s);
}
// À chaque visite, l'appareil reste rattaché au compte connecté.
async function renouvelerPush() {
  if (abonne || !('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') return;
  abonne = true; const s = await abonnement(); if (s) await enregistrerPush(s);
}
async function couperPush() {
  if (!sb || !('serviceWorker' in navigator) || !('PushManager' in window) || !await navigator.serviceWorker.getRegistration()) return;
  const s = await abonnement(); if (!s) return;
  await sb.rpc('desabonner_push', { p_endpoint:s.endpoint }); await s.unsubscribe();
}

presence(); setInterval(presence, 30000); document.addEventListener('visibilitychange', presence);

/* La vente n'ouvre que si tout est rempli dans config.js. */
function venteOuverte() { const c = window.PLAYZO || {}; return !!(sb && c.paiement && c.mediateur?.nom && c.tva); }

/* ---------- Clans et discussions ---------- */
var nonLus = { clan:0, demandes:0, amis:{} };
function pastilleClan() {
  const n = (nonLus.clan || 0) + (nonLus.demandes || 0) + (nonLus.defis || 0);
  document.querySelectorAll('a[href="clan.html"]').forEach(a => { let e = a.querySelector('em'); if (!e) a.append(e = el('em', 'compteur')); e.textContent = n > 99 ? '99+' : n || ''; });
  const l = document.getElementById('k-nl'); if (l) l.textContent = location.hash && location.hash !== '#discussion' ? nonLus.clan || '' : '';
}
// Une discussion : générale (ami = false), du clan (ami = null) ou avec un ami. Relue toutes les 4 secondes tant qu'elle est affichée.
function discussion(boite, ami, accueil) {
  const fil = el('div', 'fil'), choix = el('div', 'choix-msg'), form = el('form', 'ecrire'), champ = el('input'), envoi = el('button', 'plein', 'Envoyer'), etat = el('p', 'note');
  champ.maxLength = ami === false ? 200 : 300; champ.placeholder = 'Ton message'; champ.setAttribute('aria-label', 'Ton message'); champ.autocomplete = 'off'; envoi.type = 'submit';
  fil.setAttribute('role', 'log'); etat.setAttribute('role', 'status'); choix.hidden = true;
  form.append(champ, envoi); boite.replaceChildren(fil, choix, etat, form);
  let vu = null, fini = false;
  const bloques = new Set(); sb.rpc('mes_blocages').then(({ data }) => { for (const p of data || []) bloques.add(p); if (bloques.size) { vu = null; lire(); } }, () => {});
  const dire = e => { etat.textContent = e ? (e.code === 'P0001' ? e.message[0].toUpperCase() + e.message.slice(1) + '.' : 'La discussion n’est pas disponible.') : ''; };
  const heure = q => { const d = new Date(q), h = d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }); return d.toDateString() === new Date().toDateString() ? h : d.toLocaleDateString('fr-FR', { day:'numeric', month:'short' }) + ' ' + h; };
  function options(m) {
    const b = (t, f) => { const x = el('button', '', t); x.type = 'button'; x.onclick = async () => { choix.hidden = true; if (f) await f(); }; return x; };
    const l = [];
    if (m.effacable) l.push(b('Effacer', async () => { const r = await sb.rpc('effacer_message', { p_id:m.id }); dire(r.error); vu = null; lire(); }));
    if (!m.moi) l.push(b('Bloquer', async () => { if (await bloquerJoueur(m.pseudo)) { bloques.add(m.pseudo); vu = null; lire(); } }));
    if (!m.moi) l.push(b('Signaler', async () => { const r = await sb.rpc('signaler_message', { p_id:m.id }); dire(r.error); if (!r.error) etat.textContent = 'Message signalé, merci.'; vu = null; lire(); }));
    l.push(b('Annuler'));
    choix.replaceChildren(el('span', '', `${m.pseudo} : ${m.texte.slice(0, 40)}${m.texte.length > 40 ? '…' : ''}`), ...l); choix.hidden = false;
  }
  function bulle(m) {
    if (m.systeme) return el('p', 'fil-info', `${m.pseudo} ${m.texte}`);
    const d = el(m.texte == null ? 'div' : 'button', 'bulle' + (m.moi ? ' moi' : '') + (m.texte == null ? ' efface' : ''));
    const qui = el('small'); qui.append(nomme(el('span', '', m.moi ? 'Toi' : m.pseudo), m.pseudo), `, ${heure(m.quand)}`); d.append(qui, el('span', '', m.texte ?? 'Message effacé'));
    if (m.texte != null) { d.type = 'button'; d.onclick = () => options(m); }
    return d;
  }
  async function lire() {
    const { data, error } = await (ami === false ? sb.rpc('lire_general') : sb.rpc('lire_messages', { p_ami:ami })); if (fini) return;
    if (error) { dire(error); return; }
    const vus = (data || []).filter(m => !bloques.has(m.pseudo));
    const sceau = JSON.stringify(vus.map(m => [m.id, m.texte == null])); if (sceau === vu) return;
    if (ami === false && data?.length) { memoire('playzo_vu_general', data[data.length - 1].id); if (nouveauxGeneral) { nouveauxGeneral = 0; pastilleChat(); } }
    const bas = vu === null || fil.scrollHeight - fil.scrollTop - fil.clientHeight < 60; vu = sceau;
    fil.replaceChildren(...vus.map(bulle)); if (!vus.length) fil.append(el('p', 'vide', accueil));
    if (bas) fil.scrollTop = fil.scrollHeight;
  }
  form.onsubmit = async ev => {
    ev.preventDefault(); const t = champ.value.trim(); if (!t) return;
    envoi.disabled = true; const { error } = await (ami === false ? sb.rpc('envoyer_general', { p_texte:t }) : sb.rpc('envoyer_message', { p_texte:t, p_ami:ami })); envoi.disabled = false;
    dire(error); if (!error) { champ.value = ''; vu = null; await lire(); }
  };
  const tour = setInterval(() => { if (!document.hidden && fil.offsetParent) lire(); }, 4000);
  lire();
  return { arreter() { fini = true; clearInterval(tour); } };
}

/* La bulle « Messages », en bas à droite de toutes les pages du site. */
function pastilleChat() {
  const e = document.querySelector('#bulle-chat em'); if (!e) return;
  const n = (nonLus.clan || 0) + Object.values(nonLus.amis || {}).reduce((t, x) => t + x, 0);
  e.textContent = n > 99 ? '99+' : n || '';
  e.classList.toggle('point', !n && nouveauxGeneral > 0);   // du nouveau dans le chat général
  e.parentNode.setAttribute('aria-label', n ? `Messages, ${n} non lu${n > 1 ? 's' : ''}` : nouveauxGeneral ? 'Messages, du nouveau dans le chat général' : 'Messages');
}
(() => {
  if (!document.querySelector('nav.onglets') || /(chat|jouer|duel)(\.html)?$/.test(location.pathname)) return;
  const a = document.createElement('a'); a.id = 'bulle-chat'; a.href = 'chat.html'; a.setAttribute('aria-label', 'Messages');
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor"/></svg><span>Chat</span><em class="compteur"></em>';
  document.body.append(a); document.body.classList.add('avec-bulle');
  let avant = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) < 8) return; a.classList.toggle('cachee', y > avant && y > 120); avant = y; }, { passive:true });
})();

// ---------- Bloquer un joueur ----------
async function bloquerJoueur(pseudo) {
  if (!confirm(`Bloquer ${pseudo} ? Vous ne serez plus amis, il ne pourra plus te demander en ami ni t’inviter, et tu ne verras plus ses messages.`)) return false;
  const { error } = await sb.rpc('bloquer', { p_pseudo:pseudo });
  if (error) { alert(error.code === 'P0001' ? error.message : 'Le blocage n’est pas encore disponible.'); return false; }
  return true;
}
// ---------- Signaler un problème ----------
async function signalerProbleme() {
  let d = document.getElementById('d-probleme');
  if (!d) { d = el('dialog'); d.id = 'd-probleme'; document.body.append(d); }
  const { user, pseudo } = await moi().catch(() => ({}));
  const titre = el('h2', '', 'Signaler un problème'), note = el('p', 'note'), fermer = el('button', '', 'Fermer');
  note.setAttribute('role', 'status'); fermer.type = 'button'; fermer.onclick = () => d.close();
  if (!sb || !user || !pseudo) {
    const a = el('a', 'bouton plein', 'Écrire un e-mail'); a.href = 'mailto:contact@digitcraft.fr?subject=Probl%C3%A8me%20sur%20D%C3%A9fizo';
    d.replaceChildren(titre, el('p', '', 'Écris-nous à contact@digitcraft.fr.'), a, fermer); d.showModal(); return;
  }
  const f = el('form'), t = el('textarea'), envoi = el('button', 'plein', 'Envoyer');
  t.rows = 5; t.maxLength = 1000; t.required = true; t.minLength = 10; t.setAttribute('aria-label', 'Ton problème');
  t.placeholder = 'Qu’est-ce qui ne marche pas ? Sur quelle page, quel jeu ?';
  f.append(t, envoi);
  f.onsubmit = async e => {
    e.preventDefault(); envoi.disabled = true;
    const appareil = `${navigator.userAgent} | ${innerWidth}x${innerHeight}`;
    const { error } = await sb.rpc('signaler_probleme', { p_texte:t.value, p_page:location.pathname.split('/').pop() + location.search, p_appareil:appareil });
    envoi.disabled = false;
    if (error) note.textContent = error.code === 'P0001' ? error.message[0].toUpperCase() + error.message.slice(1) + '.' : 'L’envoi n’est pas encore disponible. Écris à contact@digitcraft.fr.';
    else { f.remove(); note.textContent = 'Merci, c’est envoyé.'; }
  };
  d.replaceChildren(titre, f, note, fermer); d.showModal();
}
addEventListener('click', e => { if (e.target.closest?.('[data-probleme]')) signalerProbleme(); });

// ---------- La grande bannière de la saison (accueil et défis) ----------
async function banniereSaison() {
  const zone = document.getElementById('ban-saison');
  if (!zone || !sb) return;
  const { data:s } = await sb.rpc('ma_saison').then(r => r, () => ({}));
  if (!s) return;
  const n = new Set(s.paliers.filter(r => r.seuil <= s.points).map(r => r.palier)).size;
  const a = el('a', 'ban-saison'); a.href = 'saison.html';
  if (s.c1) { a.style.setProperty('--c1', s.c1); a.style.setProperty('--c2', s.c2); }
  const zo = el('span', 'bs-zo'); zo.setAttribute('aria-hidden', 'true'); zo.innerHTML = persoSVG('zo', s.tenue || {});
  const texte = el('span', 'bs-texte'), jauge = el('span', 'bs-jauge'), i = el('i');
  i.style.width = Math.min(100, 2 * n) + '%'; jauge.append(i);
  texte.append(el('strong', '', `Pass ${s.nom}`), el('small', '', `${s.points ? `Palier ${n} sur 50` : '50 paliers à gagner'}, encore ${s.jours} jour${s.jours > 1 ? 's' : ''}`), jauge);
  a.append(zo, texte, el('em', '', 'Voir'));
  zone.replaceChildren(a);
}
addEventListener('DOMContentLoaded', () => banniereSaison());
if (document.readyState !== 'loading') banniereSaison();

// Application installée sur iPhone : la barre « fixée » remonte (défaut d’iOS). On ne la fixe plus :
// la page défile dans #defile, et la barre occupe simplement le bas de l’écran.
(() => {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installee = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const barre = document.querySelector('nav.onglets');
  if (!ios || !installee || !barre || !matchMedia('(max-width: 760px)').matches) return;
  const zone = document.createElement('div'); zone.id = 'defile';
  zone.append(...[...document.body.children].filter(e => e !== barre && !e.matches('script,dialog')));
  document.body.prepend(zone); zone.after(barre);
  document.documentElement.classList.add('coque');
  // Les pages qui remontent en haut avec scrollTo visent maintenant la zone qui défile.
  const avant = window.scrollTo.bind(window);
  window.scrollTo = (...a) => { avant(...a); zone.scrollTo(...a); };
  // Ancre dans l’adresse (#membres, #records…) : le navigateur ne la retrouve pas après le déplacement.
  addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();

/* Fluidité : les animations d'une partie de la page hors de l'écran se mettent en pause. */
if ('IntersectionObserver' in window) {
  const veille = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('au-loin', !x.isIntersecting)), { rootMargin:'120px' });
  document.querySelectorAll('main > *').forEach(x => veille.observe(x));
}
