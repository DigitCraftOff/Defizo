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

// Le personnage en entier : la tête (avatar) et ce qu'on lui met.
const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${ENCRE}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>`;
const C_ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ENCRE}" stroke-width="2.200"/>`;
const TORSE = 'M36 57Q50 63 64 57L69 92Q50 98 31 92Z';
const TENUES = {
  base:    () => P(TORSE, '#2a3bd6'),
  marin:   () => P(TORSE, '#fff') + trait('M35 68h30M34 76h32M33 84h34', '#2a3bd6', 3.500),
  sweat:   () => P(TORSE, '#f0533a') + P('M40 80h20l2 9H38z', '#d63f27') + trait('M45 62v10M55 62v10', '#fff', 2) + C_(50, 73, 4.500, '#ffc62b'),
  maillot: () => P(TORSE, '#17a673') + trait('M50 62v32', '#fff', 6) + `<text x="50" y="82" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="14" fill="${ENCRE}">10</text>`,
  pyjama:  () => P(TORSE, '#4b3fa8') + etoile(41, 70, 4, '#ffe45c') + etoile(58, 80, 5, '#ffe45c') + etoile(43, 87, 3, '#fff'),
  costume: () => P(TORSE, '#242a52') + P('M42 60l8 18 8-18-8 3z', '#fff') + P('M50 66l-3 4 3 14 3-14z', '#f0533a'),
  armure:  () => P(TORSE, '#c3c9dd') + trait('M50 62v32M34 80q16 7 32 0', '#8b91ad', 2.500) + C_(50, 71, 5, '#ffc62b'),
  cape:    () => P(TORSE, '#2a3bd6') + P('M50 66l7 6-7 9-7-9z', '#ffc62b'),
};
const CHAPEAUX = {
  bonnet:    () => P('M28 26Q30 5 50 5t22 21z', '#17a673') + P('M27 23h46v8H27z', '#1fc089') + C_(50, 4, 5, '#fff'),
  casquette: () => P('M30 24Q31 8 50 8t20 16z', '#2a3bd6') + P('M58 24q22-3 26 6-14 0-26-1z', '#1b279c') + C_(50, 8, 3, '#ffc62b'),
  fete:      () => P('M37 20L51-7l14 27z', '#ff8fc4') + trait('M43 9l15 4M40 15l21 5', '#ffe45c', 3) + C_(51, -7, 4, '#ffc62b'),
  casque:    () => trait('M27 36Q25 8 50 8t23 28', ENCRE, 6) + P('M20 30h10v18H20z', '#f0533a') + P('M70 30h10v18H70z', '#f0533a'),
  pirate:    () => P('M20 24Q32 18 36 6q14-7 28 0 4 12 16 18-30 9-60 0z', '#242a52') + C_(50, 15, 4.500, '#fff') + trait('M43 22l14-6M57 22l-14-6', '#fff', 2),
  magicien:  () => P('M32 22Q46 14 50-9q14 10 14 31z', '#6b48e0') + P('M22 23q28-9 56 0-28 9-56 0z', '#8566f2') + etoile(50, 5, 5, '#ffe45c') + etoile(57, 15, 3.500, '#ffe45c'),
  couronnep: () => P('M37 19L34 3l10 7 6-11 6 11 10-7-3 16z', '#ffc62b') + C_(50, 13, 2.500, '#f0533a'),
  champion:  () => P('M32 20L27-1l13 9L50-9l10 17 13-9-5 21z', '#f2b705') + P('M32 17h36v6H32z', '#ffe45c') + C_(50, 8, 3.500, '#f0533a') + C_(27, -1, 3, '#fff') + C_(73, -1, 3, '#fff') + C_(50, -9, 3, '#fff'),
  explorateur: () => P('M33 22Q34 4 50 4t17 18z', '#c9a15f') + P('M19 23q31-10 62 0-31 9-62 0z', '#e0bd7e') + trait('M34 17q16-4 32 0', '#8a5d2a', 4),
};
const LUNETTES = {
  rondes: () => `<g fill="#ffffff55" stroke="${ENCRE}" stroke-width="2.500"><circle cx="43" cy="33" r="7"/><circle cx="57" cy="33" r="7"/></g>`,
  soleil: () => P('M33 29h16v5q-2 7-8 7t-8-7zM51 29h16v5q-2 7-8 7t-8-7z', '#242a52') + trait('M49 31h2M37 32l4-1', '#fff', 1.500),
  coeur:  () => [43, 57].map(x => P(`M${x} 41c-12-8-7-17 0-11 7-6 12 3 0 11z`, '#ff6f8a')).join('') + trait('M48 32h4', ENCRE, 2.500),
  pixel:  () => `<path d="M31 29h38v4h-4v4h-4v4h-8v-4h-2v-4h-2v4h-2v4h-8v-4h-4v-4h-4z" fill="${ENCRE}"/><path d="M37 33h4v4h-4zM55 33h4v4h-4z" fill="#fff"/>`,
};
const OBJETS = {
  ballon:   () => C_(81, 90, 11, '#fff') + P('M81 84l6 4-2 7h-8l-2-7z', ENCRE),
  glace:    () => P('M75 82l6 20 6-20z', '#e0a75a') + C_(81, 77, 8, '#ff8fc4') + C_(81, 68, 7, '#fff1c2') + C_(81, 61, 2.500, '#f0533a'),
  manette:  () => P('M69 80q12-6 24 0 6 16-3 16l-5-6h-8l-5 6q-9 0-3-16z', '#6b48e0') + C_(86, 84, 2.200, '#ffc62b') + trait('M73 84h6M76 81v6', '#fff', 2),
  baguette: () => trait('M76 92l13-28', ENCRE, 4) + etoile(90, 61, 10, '#ffc62b') + etoile(80, 56, 4, '#8566f2') + etoile(95, 76, 3.500, '#ff6f8a'),
  epee:     () => P('M80 78l8-36 5 4-7 34z', '#8fd3ff') + trait('M74 77l16 7', ENCRE, 5) + trait('M80 82l-3 10', '#8a5d2a', 5),
  fanion:   () => trait('M80 98V52', '#8a5d2a', 3.500) + P('M81 54l17 8-17 8z', '#f0533a') + etoile(87, 62, 3.500, '#fff'),
  trophee:  () => P('M70 66h22v8q0 12-11 12t-11-12z', '#f2b705') + trait('M70 70q-8 0-4 8t9 5M92 70q8 0 4 8t-9 5', '#f2b705', 3) + P('M78 86h6v7h-6zM73 93h16v6H73z', '#ffe45c'),
};
const PETITS = {
  chaton:    () => P('M7 108l1-11 8 6h4l8-6 1 11q2 14-11 14T7 108z', '#f98b2f') + C_(14, 109, 1.800, ENCRE) + C_(22, 109, 1.800, ENCRE) + trait('M16 115q2 2 4 0', ENCRE, 1.800),
  poussin:   () => C_(18, 112, 11, '#ffe45c') + C_(14, 109, 1.800, ENCRE) + C_(22, 109, 1.800, ENCRE) + P('M15 114h6l-3 4z', '#f98b2f') + trait('M16 101q2-5 5-3', ENCRE, 2),
  robot:     () => trait('M18 98v-7') + C_(18, 90, 3, '#f0533a') + P('M7 98h22v17H7z', '#9fc4ff') + C_(13, 105, 2.500, ENCRE) + C_(23, 105, 2.500, ENCRE) + P('M11 115h14v7H11z', '#6f93d8'),
  dragonnet: () => P('M7 104l-5-12 12 6zM29 104l5-12-12 6z', '#ffc62b') + C_(18, 110, 12, '#35c46a') + C_(14, 107, 2, ENCRE) + C_(22, 107, 2, ENCRE) + trait('M13 115q5 4 10 0', ENCRE, 2),
  fantome:   () => P('M6 122v-18q0-13 12-13t12 13v18l-6-5-6 5-6-5z', '#f4f6ff') + C_(14, 103, 2, ENCRE) + C_(22, 103, 2, ENCRE) + C_(18, 110, 2.500, '#ff8fa8'),
  escargot:  () => P('M3 122q0-8 10-8h22q2 8-6 8z', '#a9e8bd') + C_(14, 108, 11, '#e0a75a') + trait('M14 108q5-2 3 3t-9 1 1-11 12 4', ENCRE, 2) + trait('M31 114l3-10M27 114l-2-9', ENCRE, 2) + C_(34, 103, 2.500, '#fff') + C_(25, 104, 2.500, '#fff'),
};
const VUES = { plein:'-2 -13 104 140', chapeau:'18 -13 64 70', lunettes:'24 12 52 48', tenue:'24 50 52 52', objet:'62 46 38 58', compagnon:'0 86 38 40' };
function persoSVG(avatar, perso = {}, vue = 'plein') {
  const de = (liste, cle) => Object.hasOwn(liste, cle || '') ? liste[cle]() : '';
  const bras = d => trait(d, ENCRE, 6), main = (x, y) => C_(x, y, 5, '#fff'), pied = x => `<ellipse cx="${x}" cy="117" rx="9" ry="5" fill="#f0533a" stroke="${ENCRE}" stroke-width="2.500"/>`;
  const dos = perso.tenue === 'cape' ? P('M38 59Q22 80 17 108q33 9 66 0-5-28-21-49z', '#f0533a') : '';
  return `<svg class="perso" viewBox="${VUES[vue]}" aria-hidden="true">${dos}${bras('M42 92v23M58 92v23')}${pied(40)}${pied(60)}${bras('M36 66Q24 74 23 86M64 66q12 8 13 20')}` +
    `${de(TENUES, perso.tenue) || TENUES.base()}${main(23, 88)}${main(77, 88)}<g transform="translate(18 4)">${(AVATARS[avatar] || AVATARS.zo)()}</g>` +
    `${de(LUNETTES, perso.lunettes)}${de(CHAPEAUX, perso.chapeau)}${de(OBJETS, perso.objet)}${de(PETITS, perso.compagnon)}</svg>`;
}
const PERSO = ['chapeau','lunettes','tenue','objet','compagnon'];

// La petite image d'un article de la boutique.
function vignette(o) {
  const seul = { objet:OBJETS, compagnon:PETITS }[o.type];   // ces deux-là se montrent sans le personnage
  if (seul) return `<svg class="perso" viewBox="${o.type === 'objet' ? '63 47 36 56' : '-1 85 40 40'}" aria-hidden="true">${seul[o.valeur]?.() || ''}</svg>`;
  if (PERSO.includes(o.type)) return persoSVG('zo', { [o.type]:o.valeur }, o.type);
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
