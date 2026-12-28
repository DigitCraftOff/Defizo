// La marque Playzo : logo, mascotte Zo (un jeton de salle d'arcade), avatars et icônes. Tout est dessiné ici.
const ENCRE = '#12153a';
const trait = (d, c = ENCRE, l = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forme = (d, f) => `<path d="${d}" fill="${f}" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/>`;
const rond = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const yeux = (y = 29) => '<g class="yeux">' + rond(25, y, 3.6, ENCRE) + rond(39, y, 3.6, ENCRE) + rond(26.2, y - 1.3, 1.2, '#fff') + rond(40.2, y - 1.3, 1.2, '#fff') + '</g>';
const sourire = trait('M26 39q6 5.5 12 0');
const ombre = `<path d="M9.500 37A22.500 22.500 0 0 0 54.500 37Q45 52 32 52T9.500 37z" fill="#000" opacity=".13"/>`;
const reflet = `<path d="M15 27q3-10 13-13" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".55"/>`;
const tete = f => `<circle cx="32" cy="34" r="23" fill="${f}"/>${ombre}${reflet}<circle cx="32" cy="34" r="23" fill="none" stroke="${ENCRE}" stroke-width="3"/>`;
const joues = rond(19, 38, 3, '#ff6f8a66') + rond(45, 38, 3, '#ff6f8a66');
const cannelure = c => `<circle cx="32" cy="34" r="17" fill="none" stroke="${c}" stroke-width="2.500" stroke-dasharray="4 4.900"/>`;
const etoile = (x, y, r, f) => `<path d="M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z" fill="${f}"/>`;
const AVATARS = {
  zo:        () => tete('#ffc62b') + cannelure('#e0a200') + yeux() + sourire + joues,
  zo_or:     () => tete('#f2b705') + cannelure('#fff0a8') + yeux() + trait('M25 39q7 8 14 0') + etoile(50, 14, 9, '#fff') + etoile(12, 50, 6, '#fff'),
  chat:      () => forme('M11 30L12 6l18 10z', '#8f93b8') + forme('M53 30L52 6 34 16z', '#8f93b8') + tete('#8f93b8') + yeux() + forme('M29 37h6l-3 3.500z', '#ff8fa8') + trait('M32 41q-3 4-6 1M32 41q3 4 6 1', ENCRE, 2.500) + trait('M4 35l12 2M4 44l12-2M60 35l-12 2M60 44l-12-2', ENCRE, 2),
  fraise:    () => tete('#f0533a') + forme('M32 15l-13-5 3 11 10-4 10 4 3-11z', '#17a673') + yeux(31) + sourire + rond(17, 40, 1.600, '#ffd9b0') + rond(47, 40, 1.600, '#ffd9b0') + rond(32, 50, 1.600, '#ffd9b0') + rond(24, 47, 1.600, '#ffd9b0') + rond(40, 47, 1.600, '#ffd9b0'),
  renard:    () => forme('M11 29L12 6l17 9z', '#f98b2f') + forme('M53 29L52 6 35 15z', '#f98b2f') + tete('#f98b2f') + `<path d="M13 40q10-4 19 6 9-10 19-6-4 15-19 15T13 40z" fill="#fff"/>` + yeux() + rond(32, 43, 3.200, ENCRE),
  grenouille:() => `<circle cx="19" cy="15" r="10" fill="#57c84d" stroke="${ENCRE}" stroke-width="3"/><circle cx="45" cy="15" r="10" fill="#57c84d" stroke="${ENCRE}" stroke-width="3"/>` + tete('#57c84d') + rond(19, 15, 6, '#fff') + rond(45, 15, 6, '#fff') + rond(19, 16, 3, ENCRE) + rond(45, 16, 3, ENCRE) + trait('M18 37q14 13 28 0') + joues,
  serpent:   () => tete('#35c46a') + yeux(27) + sourire + forme('M29 43h6v8l-3 4-3-4z', '#ff6f8a') + rond(16, 37, 3, '#a9e8bd') + rond(48, 37, 3, '#a9e8bd'),
  panda:     () => rond(13, 16, 9, ENCRE) + rond(51, 16, 9, ENCRE) + tete('#fff') + `<ellipse cx="23" cy="31" rx="8" ry="9" fill="${ENCRE}" transform="rotate(35 23 31)"/><ellipse cx="41" cy="31" rx="8" ry="9" fill="${ENCRE}" transform="rotate(-35 41 31)"/>` + rond(25, 30, 2.600, '#fff') + rond(39, 30, 2.600, '#fff') + rond(32, 40, 3.200, ENCRE) + trait('M27 46q5 4 10 0'),
  pingouin:  () => tete('#3b4272') + `<path d="M32 21c5-8 19-4 17 9-1 14-9 22-17 22s-16-8-17-22c-2-13 12-17 17-9z" fill="#fff"/>` + yeux() + forme('M26 37h12l-6 7z', '#ffa41c'),
  dragon:    () => forme('M17 19L9 4l17 9zM47 19l8-15-17 9z', '#fff1c2') + tete('#8566f2') + yeux() + trait('M24 40q8 6 16 0') + `<path d="M28 42.400l2 4 2-3.600M36 42.400l-2 4-2-3.600" fill="#fff"/>`,
  fee:       () => forme('M14 30C-2 14 2 44 14 42zM50 30c16-16 12 14 0 12z', '#bfe6ff') + tete('#ff8fc4') + yeux() + sourire + forme('M32 3l3 6.500 7 .8-5 4.800 1.400 7-6.400-3.600-6.400 3.600 1.400-7-5-4.800 7-.8z', '#ffe45c'),
  hibou:     () => forme('M12 24L10 6l15 10zM52 24l2-18-15 10z', '#a8693a') + tete('#a8693a') + rond(23, 30, 9.500, '#fff') + rond(41, 30, 9.500, '#fff') + rond(23, 30, 4.500, ENCRE) + rond(41, 30, 4.500, ENCRE) + rond(24.500, 28.500, 1.500, '#fff') + rond(42.500, 28.500, 1.500, '#fff') + forme('M28 38h8l-4 7z', '#ffc62b') + trait('M22 49l4 3 6-3 6 3 4-3', '#f3d3ae', 2.500),
  poulpe:    () => trait('M14 48q-6 12-10 5M24 54q-2 12-9 7M40 54q2 12 9 7M50 48q6 12 10 5', '#e0559a', 6) + tete('#e0559a') + yeux() + rond(32, 42, 4, ENCRE) + rond(18, 22, 3, '#ffb3d5') + rond(45, 18, 2, '#ffb3d5'),
  fusee:     () => trait('M32 11V5') + rond(32, 5, 4, '#f0533a') + tete('#3f8cff') + `<rect x="15" y="22" width="34" height="16" rx="8" fill="#dff0ff" stroke="${ENCRE}" stroke-width="3"/>` + rond(26, 30, 3.400, ENCRE) + rond(38, 30, 3.400, ENCRE) + trait('M27 46q5 3 10 0'),
  lune:      () => tete('#d9def5') + rond(18, 24, 4.500, '#b8bfe0') + rond(46, 45, 5.500, '#b8bfe0') + rond(43, 20, 2.500, '#b8bfe0') + trait('M21 31q4-4 8 0M35 31q4-4 8 0') + sourire + joues + etoile(56, 9, 7, '#ffc62b'),
  couronne:  () => tete('#ffc62b') + forme('M15 19L11 3l12 8 9-10 9 10 12-8-4 16z', '#ffe45c') + yeux(31) + sourire + joues + rond(32, 13, 2.600, '#f0533a'),
  licorne:   () => forme('M13 26L11 7l16 10zM51 26l2-19-16 10z', '#fff') + tete('#fff') + forme('M27 15l5-14 5 14z', '#ffc62b') + `<path d="M10 31q2-16 20-19-3 9-9 9 1 6-11 10z" fill="#ff8fc4"/><path d="M54 31q-2-16-20-19 3 9 9 9-1 6 11 10z" fill="#8566f2"/>` + yeux(33) + trait('M27 43q5 4 10 0') + joues,
  astronaute:() => tete('#f4f6ff') + `<circle cx="32" cy="33" r="16" fill="#1d2466" stroke="${ENCRE}" stroke-width="3"/>` + rond(27, 32, 3, '#fff') + rond(38, 32, 3, '#fff') + trait('M28 40q4 3 8 0', '#fff', 2.500) + trait('M21 28q2-7 9-9', '#8fb4ff', 3) + rond(9, 34, 4, '#f0533a') + rond(55, 34, 4, '#f0533a'),
};

// Les cadres entourent l'avatar.
const anneau = (c, plus = '') => `<circle cx="32" cy="34" r="29" fill="none" stroke="${c}" stroke-width="4" ${plus}/>`;
const autour = (n, f) => Array.from({ length:n }, (_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return f(+(32 + 30 * Math.cos(a)).toFixed(1), +(34 + 30 * Math.sin(a)).toFixed(1), i, a * 180 / Math.PI + 90); }).join('');
const CADRES = {
  menthe:    () => anneau('#17a673'),
  pointille: () => anneau('#2a3bd6', 'stroke-dasharray="6 5.400" stroke-linecap="round"'),
  jetons:    () => autour(10, (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffc62b" stroke="${ENCRE}" stroke-width="1.500"/>`),
  laurier:   () => autour(18, (x, y, i, a) => i === 0 ? '' : `<ellipse cx="${x}" cy="${y}" rx="5.500" ry="2.600" fill="#3f9e4d" transform="rotate(${a + (i % 2 ? 30 : -30)} ${x} ${y})"/>`),
  etoiles:   () => anneau('#2a3bd6') + autour(6, (x, y) => etoile(x, y, 7, '#ffc62b')),
  flammes:   () => autour(12, (x, y, i, a) => `<path d="M0-8C5-2 5 4 0 5S-5-2 0-8z" fill="${i % 2 ? '#ffc62b' : '#f0533a'}" transform="translate(${x} ${y}) rotate(${a})"/>`),
  comete:    () => anneau('#6b48e0') + anneau('#8fe3ff', 'stroke-dasharray="46 140" stroke-linecap="round" class="tourne"') + etoile(55, 14, 8, '#8fe3ff') + etoile(8, 52, 5, '#fff'),
  coeurs:    () => autour(10, (x, y, i) => `<path d="M0 4C-7-1-4-6 0-2C4-6 7-1 0 4z" fill="${i % 2 ? '#ff8fc4' : '#f0533a'}" transform="translate(${x} ${y}) scale(1.15)"/>`),
  or:        () => anneau('#f2b705') + anneau('#fff0a8', 'stroke-dasharray="14 31.600" stroke-linecap="round"') + etoile(53, 10, 8, '#f2b705'),
};
function avatarSVG(cle, cadre) {
  const d = (AVATARS[cle] || AVATARS.zo)();
  return `<svg class="av" viewBox="-4 -2 72 72" aria-hidden="true">${CADRES[cadre] ? `<g transform="translate(32 34) scale(.82) translate(-32 -34)">${d}</g>` + CADRES[cadre]() : d}</svg>`;
}

// Zo en entier, avec des bras et des jambes : la mascotte de la maison.
function zoSVG(pose = 'salut') {
  const l = (d, w = 4.500) => trait(d, ENCRE, w), main = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff" stroke="${ENCRE}" stroke-width="2.500"/>`;
  const pied = x => `<ellipse cx="${x}" cy="88" rx="8" ry="4.500" fill="#f0533a" stroke="${ENCRE}" stroke-width="2.500"/>`;
  const POSES = {
    salut:  '<g class="bras">' + l('M12 42Q0 40 2 24') + main(2, 22) + '</g>' + l('M56 44q10 6 8 18') + main(64, 63),
    cadeau: l('M11 46q-9 18 7 26M57 46q9 18-11 26'),
    coupe:  l('M12 40Q-1 32 3 18') + main(3, 17) + l('M56 40q13-8 9-22') + main(65, 17),
  };
  const objet = pose === 'cadeau' ? forme('M19 64h26v18H19z', '#17a673') + forme('M16 58h32v8H16z', '#1fc089') + trait('M32 58v24', '#ffc62b', 5) + trait('M32 58c-11 0-11-9-2-6l2 6 2-6c9-3 9 6-2 6', '#ffc62b', 3) + main(18, 72) + main(46, 72) : '';
  return `<svg class="zo" viewBox="-8 2 84 94" aria-hidden="true">${l('M25 54v32M39 54v32')}${pied(23)}${pied(43)}${POSES[pose] || POSES.salut}${AVATARS.zo()}${objet}</svg>`;
}

// Le nom, dessiné lettre par lettre : le « o » est Zo.
function logoSVG(couleur = 'currentColor') {
  const l = d => trait(d, couleur, 9);
  return `<svg class="mot" viewBox="0 0 220 66" role="img" aria-label="Playzo">${l('M9 17v42') + l('M9 29.500C9 13 37 13 37 29.500S9 46 9 29.500')}${l('M51 7v38')}${l('M93 29.500C93 13 65 13 65 29.500S93 46 93 29.500') + l('M93 18v27')}${l('M107 18l13 26M135 18l-19 41')}${l('M148 18h21l-21 27h22')}<g transform="translate(166 1.6) scale(.82)">${tete('#ffc62b')}${yeux()}${sourire}</g></svg>`;
}
const I = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  jeux:    I('<rect x="3" y="3" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="2"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="2"/><path d="M14 13.500l7 3.750-7 3.750z"/>'),
  coupe:   I('<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3.500c0 4 2 5 4 5M17 5h3.500c0 4-2 5-4 5M12 14v5M8 21h8"/>'),
  sac:     I('<path d="M5 8h14l-1 13H6zM9 10V6a3 3 0 0 1 6 0v4"/>'),
  compte:  I('<circle cx="12" cy="8" r="4.500"/><path d="M4 21c1-9 15-9 16 0"/>'),
  eclair:  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2L4 13.500h6L9.500 22 20 9.500h-6.500z" fill="#f0533a" stroke="#12153a" stroke-width="1.800" stroke-linejoin="round"/></svg>',
  jeton:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc62b" stroke="#12153a" stroke-width="1.800"/><path d="M9.500 7.500l7 4.500-7 4.500z" fill="#12153a"/></svg>',
  cadeau:  I('<path d="M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7C7 7 6.500 2.500 9 3s3 4 3 4 .500-3.500 3-4 2 4-3 4"/>'),
  cible:   I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l8-8"/>'),
  etiquette: I('<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.500" cy="7.500" r="1.200"/>'),
  coeur:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15 3 8.800A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.300c0 6.200-9 11.700-9 11.700z" stroke-width="2.200" stroke-linejoin="round"/></svg>',
  cartes:  I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>'),
  coche:   I('<path d="M5 13l5 5 9-11"/>'),
  retour:  I('<path d="M11 5l-7 7 7 7M5 12h15"/>'),
};

// La petite image d'un article de la boutique.
function vignette(o) {
  if (o.type === 'avatar') return avatarSVG(o.valeur);
  if (o.type === 'cadre') return avatarSVG('zo', o.valeur);
  if (o.type === 'fond') return `<i class="echantillon fond-${o.valeur}"></i>`;
  if (o.type === 'couleur') return `<i class="pastille" style="background:${o.valeur}"></i>`;
  if (o.type === 'titre') return ICONES.etiquette;
  if (o.type === 'pack') return zoSVG('cadeau');
  return ICONES.eclair;
}

// Médaille d'un trophée : son ruban, sa couleur, et ce qui est écrit dessus.
const medaille = (texte, couleur, gagnee) => `<svg viewBox="0 0 64 72" aria-hidden="true">${forme('M18 40L10 68l10-4 6 7 8-27zM46 40l8 28-10-4-6 7-8-27z', gagnee ? '#f0533a' : '#c3c6dc')}<circle cx="32" cy="30" r="26" fill="${gagnee ? couleur : '#dfe1ef'}" stroke="${ENCRE}" stroke-width="3"/><circle cx="32" cy="30" r="19" fill="#fff" opacity="${gagnee ? .9 : .7}" /><text x="32" y="36.5" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="${texte.length > 2 ? 15 : 19}" fill="${gagnee ? ENCRE : '#6b6f92'}">${texte}</text></svg>`;
