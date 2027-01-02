// La marque Défizo : logo, mascotte Zo (un jeton de salle d'arcade), avatars et icônes. Tout est dessiné ici.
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
  givre:     () => anneau('#8fd3ff') + autour(8, (x, y) => `<path d="M${x - 5} ${y}h10M${x - 2.5} ${y - 4.3}l5 8.6M${x + 2.5} ${y - 4.3}l-5 8.6" stroke="#3f8cff" stroke-width="1.8" stroke-linecap="round"/>`),
  sapin:     () => anneau('#17865a') + autour(8, (x, y, i) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${i % 2 ? '#f0533a' : '#ffc62b'}" stroke="${ENCRE}" stroke-width="1.2"/>`),
  bonbon:    () => anneau('#fff') + anneau('#ff6fae', 'stroke-dasharray="8 7.2"') + autour(4, (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#ffc62b" stroke="${ENCRE}" stroke-width="1.2"/>`),
  serpentin: () => anneau('#8566f2', 'stroke-dasharray="14 8"') + autour(12, (x, y, i, a) => `<rect x="${x - 2}" y="${y - 3.5}" width="4" height="7" rx="1" fill="${['#f0533a', '#ffc62b', '#2fbf7a'][i % 3]}" transform="rotate(${a + 35} ${x} ${y})"/>`),
  marguerite:() => anneau('#2fbf7a') + autour(7, (x, y) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-4" rx="2.6" ry="4" fill="#fff" stroke="#c9ccdd" stroke-width=".6" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#ffc62b"/></g>`),
  trefle:    () => anneau('#17a673') + autour(8, (x, y) => `<g fill="#2fbf7a" stroke="#0d6b4a" stroke-width=".8"><circle cx="${x - 2.6}" cy="${y}" r="3"/><circle cx="${x + 2.6}" cy="${y}" r="3"/><circle cx="${x}" cy="${y - 3}" r="3"/></g>`),
  menthe:    () => anneau('#17a673'),
  pointille: () => anneau('#2a3bd6', 'stroke-dasharray="6 5.400" stroke-linecap="round"'),
  jetons:    () => autour(10, (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffc62b" stroke="${ENCRE}" stroke-width="1.500"/>`),
  laurier:   () => autour(18, (x, y, i, a) => i === 0 ? '' : `<ellipse cx="${x}" cy="${y}" rx="5.500" ry="2.600" fill="#3f9e4d" transform="rotate(${a + (i % 2 ? 30 : -30)} ${x} ${y})"/>`),
  etoiles:   () => anneau('#2a3bd6') + autour(6, (x, y) => etoile(x, y, 7, '#ffc62b')),
  flammes:   () => autour(12, (x, y, i, a) => `<path d="M0-8C5-2 5 4 0 5S-5-2 0-8z" fill="${i % 2 ? '#ffc62b' : '#f0533a'}" transform="translate(${x} ${y}) rotate(${a})"/>`),
  blason:    () => anneau('#2a3bd6') + autour(5, (x, y) => `<path d="M-5.500-6h11v6q-1 5-5.500 7-4.500-2-5.500-7z" fill="#ffc62b" stroke="${ENCRE}" stroke-width="1.500" transform="translate(${x} ${y})"/>`),
  bataille:  () => anneau('#f0533a') + anneau('#12153a', 'stroke-dasharray="3 12.200"') + autour(4, (x, y) => etoile(x, y, 7.500, '#ffc62b')),
  comete:    () => anneau('#6b48e0') + anneau('#8fe3ff', 'stroke-dasharray="46 140" stroke-linecap="round" class="tourne"') + etoile(55, 14, 8, '#8fe3ff') + etoile(8, 52, 5, '#fff'),
  coeurs:    () => autour(10, (x, y, i) => `<path d="M0 4C-7-1-4-6 0-2C4-6 7-1 0 4z" fill="${i % 2 ? '#ff8fc4' : '#f0533a'}" transform="translate(${x} ${y}) scale(1.15)"/>`),
  or:        () => anneau('#f2b705') + anneau('#fff0a8', 'stroke-dasharray="14 31.600" stroke-linecap="round"') + etoile(53, 10, 8, '#f2b705'),
};
function avatarSVG(cle, cadre, perso) {
  const d = (AVATARS[cle] || AVATARS.zo)(perso || {});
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
  return `<svg class="mot" viewBox="0 -8 204 74" role="img" aria-label="Défizo">${l('M37 29.500C37 13 9 13 9 29.500S37 46 37 29.500') + l('M37 7v39')}${l('M52 30h26C78 13 52 13 52 30c0 16 17 19 25 11') + l('M62 3l9-7')}${l('M102 45V17c0-9 6-11 13-9') + l('M93 22h19')}${l('M126 19v27') + l('M126 7v.100')}${l('M139 19h21l-21 27h22')}<g transform="translate(156.6 1.6) scale(.82)">${tete('#ffc62b')}${yeux()}${sourire}</g></svg>`;
}
const I = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  jeux:    I('<rect x="3" y="3" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="2"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="2"/><path d="M14 13.500l7 3.750-7 3.750z"/>'),
  coupe:   I('<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3.500c0 4 2 5 4 5M17 5h3.500c0 4-2 5-4 5M12 14v5M8 21h8"/>'),
  sac:     I('<path d="M5 8h14l-1 13H6zM9 10V6a3 3 0 0 1 6 0v4"/>'),
  amis:    I('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-7 12.500-7 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 15c2.500.7 3.500 2.500 3.500 5"/>'),
  compte:  I('<circle cx="12" cy="8" r="4.500"/><path d="M4 21c1-9 15-9 16 0"/>'),
  eclair:  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2L4 13.500h6L9.500 22 20 9.500h-6.500z" fill="#f0533a" stroke="#12153a" stroke-width="1.800" stroke-linejoin="round"/></svg>',
  jeton:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc62b" stroke="#12153a" stroke-width="1.800"/><path d="M9.500 7.500l7 4.500-7 4.500z" fill="#12153a"/></svg>',
  cadeau:  I('<path d="M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7C7 7 6.500 2.500 9 3s3 4 3 4 .500-3.500 3-4 2 4-3 4"/>'),
  cible:   I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l8-8"/>'),
  etiquette: I('<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.500" cy="7.500" r="1.200"/>'),
  coeur:   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15 3 8.800A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.300c0 6.200-9 11.700-9 11.700z" stroke-width="2.200" stroke-linejoin="round"/></svg>',
  cartes:  I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>'),
  coche:   I('<path d="M5 13l5 5 9-11"/>'),
  couronne: I('<path d="M4 18L3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16"/>'),
  cloche:  I('<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'),
  blason:  I('<path d="M12 3l8 3v5c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V6z"/><path d="M9 12l2 2 4-4.500"/>'),
  retour:  I('<path d="M11 5l-7 7 7 7M5 12h15"/>'),
};

// Le personnage en entier : la tête (avatar) et ce qu'on lui met.
// ---------- Le personnage : visage, habits, costumes, montures, effets ----------
const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${ENCRE}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>`;
const C_ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ENCRE}" stroke-width="2.200"/>`;
const E_ = (x, y, rx, ry, f, t = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${ENCRE}" stroke-width="2.500"${t ? ` transform="rotate(${t} ${x} ${y})"` : ''}/>`;
const boudin = (d, c, w = 8) => trait(d, ENCRE, w + 5) + trait(d, c, w);   // bras, jambes, queues

// Le visage que chacun compose : peau, coiffure, couleur des cheveux.
const PEAUX = { clair:'#ffe0c7', peche:'#f7c6a0', dore:'#e5ab78', ambre:'#c4855a', brun:'#96603f', ebene:'#66412d' };
const TEINTES = { noir:'#2b2733', chatain:'#7a4a2b', blond:'#f5cc50', roux:'#de632c', blanc:'#e9ebf4', bleu:'#3f8cff', rose:'#ff6fae', vert:'#2fbf7a', violet:'#8566f2' };
const boules = (pts, r, c) => pts.map(([x, y]) => C_(x, y, r, c)).join('');
const COIFFURES = {   // [derrière la tête, devant]
  court:    c => ['', P('M11 31Q7 10 33 11q22 1 20 22-4-9-10-13-11 6-28 6z', c)],
  long:     c => [P('M9 30Q9 7 32 7t23 23l3 27q-8 6-16 1l-2-24H24l-2 24q-8 5-16-1z', c), P('M11 31Q11 11 32 11t21 20Q42 29 37 18 28 30 11 31z', c)],
  carre:    c => [P('M8 32Q8 8 32 8t24 24l2 18q-7 4-13 0l-2-18H21l-2 18q-6 4-13 0z', c), P('M12 27Q15 11 32 11t20 16q-20-6-40 0z', c)],
  boucles:  c => [boules([[10,30],[9,42],[54,30],[55,42]], 8, c), boules([[13,23],[20,15],[30,11],[40,13],[49,19],[53,27]], 7.5, c)],
  afro:     c => [boules([[8,27],[11,15],[20,6],[32,2],[44,6],[53,15],[56,27],[54,40],[10,40]], 8, c) + rond(32, 27, 25, c), P('M12 30Q14 12 32 12t20 18q-9-9-20-8-12-1-20 8z', c)],
  chignon:  c => [C_(32, 7, 10, c), P('M11 33Q8 11 32 11t21 22q-8-14-21-14T11 33z', c)],
  couettes: c => [E_(7, 42, 8, 15, c, 18) + E_(57, 42, 8, 15, c, -18), P('M11 30Q12 11 32 11t21 19q-11-2-21-11-9 9-21 11z', c) + C_(10, 29, 4, '#f0533a') + C_(54, 29, 4, '#f0533a')],
  crete:    c => ['', P('M23 18Q22 2 32 4q3-8 8-4-1 4 2 6l5-1q-6 4-5 14-9-6-19-1z', c)],
  rase:     () => ['', ''],
};
function visage(p = {}) {
  const peau = PEAUX[p.peau] || PEAUX.peche, poil = TEINTES[p.teinte] || TEINTES.chatain;
  const [dos, devant] = (COIFFURES[p.coiffure] || COIFFURES.court)(poil);
  const oeil = x => `<ellipse cx="${x}" cy="30" rx="4.400" ry="5" fill="#fff" stroke="${ENCRE}" stroke-width="1.600"/>` + rond(x + .4, 30.8, 2.7, ENCRE) + rond(x + 1.4, 29.4, 1, '#fff');
  return dos + C_(11, 36, 4.500, peau) + C_(53, 36, 4.500, peau) + `<circle cx="32" cy="34" r="21" fill="${peau}" stroke="${ENCRE}" stroke-width="3"/>` +
    (p.yeux && p.yeux !== 'ronds' && de(YEUX, p.yeux) ? YEUX[p.yeux]() : `<g class="yeux">${oeil(24.5)}${oeil(39.5)}</g>`) + trait('M20 22q4-2.500 8 0M36 22q4-2.500 8 0', ENCRE, 2) + trait('M30 37q2 2 4 0', ENCRE, 1.600) +
    (p.bouche && p.bouche !== 'sourire' && de(BOUCHES, p.bouche) ? BOUCHES[p.bouche]() : P('M25 42q7 9 14 0z', '#fff')) + rond(18, 40, 3, '#ff5f7a44') + rond(46, 40, 3, '#ff5f7a44') + devant;
}
AVATARS.perso = visage;

const TORSE = 'M36 57Q50 63 64 57L69 92Q50 98 31 92Z';
const nb = (t, x, y, n, f = ENCRE) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="${n}" fill="${f}">${t}</text>`;
const TENUES = {
  base:    () => P(TORSE, '#2a3bd6') + C_(50, 73, 6, '#ffc62b') + trait('M48 73h4', ENCRE, 2),
  marin:   () => P(TORSE, '#fff') + trait('M35 68h30M34 76h32M33 84h34', '#2a3bd6', 3.500),
  sweat:   () => P(TORSE, '#f0533a') + P('M40 80h20l2 9H38z', '#d63f27') + trait('M45 62v10M55 62v10', '#fff', 2) + C_(50, 73, 4.500, '#ffc62b'),
  maillot: () => P(TORSE, '#17a673') + trait('M50 62v32', '#fff', 6) + nb('10', 50, 82, 14),
  pyjama:  () => P(TORSE, '#4b3fa8') + etoile(41, 70, 4, '#ffe45c') + etoile(58, 80, 5, '#ffe45c') + etoile(43, 87, 3, '#fff'),
  costume: () => P(TORSE, '#242a52') + P('M42 60l8 18 8-18-8 3z', '#fff') + P('M50 66l-3 4 3 14 3-14z', '#f0533a'),
  armure:  () => P(TORSE, '#c3c9dd') + trait('M50 62v32M34 80q16 7 32 0', '#8b91ad', 2.500) + C_(50, 71, 5, '#ffc62b'),
  cape:    () => P(TORSE, '#2a3bd6') + P('M50 66l7 6-7 9-7-9z', '#ffc62b'),
  robe:    () => P('M37 57Q50 63 63 57L66 76 77 104Q50 114 23 104L34 76z', '#ff6fae') + P('M34 74q16 6 32 0v6q-16 6-32 0z', '#fff') + boules([[36,95],[50,100],[64,95]], 2.500, '#ffe45c'),
  blouson: () => P(TORSE, '#4b6cb7') + P('M42 59l8 8 8-8 0 34H42z', '#fff') + trait('M42 59v34M58 59v34') + C_(38, 75, 2.500, '#ffc62b') + P('M59 72h8v8h-8z', '#3a579b'),
  kimono:  () => P(TORSE, '#d8344f') + trait('M40 59l18 22M60 59L48 73', '#fff', 5) + P('M33 80h34v8H33z', '#242a52') + etoile(61, 68, 4, '#ffe45c'),
  hawai:   () => P(TORSE, '#16b3c4') + [[41,68],[60,74],[44,86],[60,89]].map(([x, y]) => etoile(x, y, 6, '#ff8fc4') + rond(x, y, 1.6, '#ffe45c')).join('') + trait('M43 59l7 9 7-9', '#fff', 3),
};
const MANCHES = { base:['#2a3bd6'], marin:['#fff'], sweat:['#f0533a'], maillot:['#17a673', 1], pyjama:['#4b3fa8'], costume:['#242a52'], armure:['#c3c9dd'], cape:['#2a3bd6'], robe:['#ff6fae', 1], blouson:['#4b6cb7'], kimono:['#d8344f'], hawai:['#16b3c4', 1] };

// Les costumes remplacent tout : haut, jambes, chaussures, et ils encadrent le visage.
const capuche = (c, plus = '') => `<path d="M50 6c-23 0-33 16-32 33 1 16 14 24 32 24s31-8 32-24C83 22 73 6 50 6zm0 13c14 0 21 9 21 20s-9 20-21 20-21-9-21-20 7-20 21-20z" fill="${c}" fill-rule="evenodd" stroke="${ENCRE}" stroke-width="2.500"/>` + plus;
const COSTUMES = {
  dino:       { m:'#3fbf5f', j:'#3fbf5f', p:'#2a9a48', dos:() => boudin('M62 92Q86 100 92 116', '#3fbf5f', 10) + [[84,96],[92,104],[96,112]].map(([x, y]) => P(`M${x - 5} ${y + 3}l8-10 3 11z`, '#ffc62b')).join(''), torse:() => P(TORSE, '#3fbf5f') + E_(50, 79, 11, 14, '#d9f7a8') + trait('M42 74h16M41 82h18', '#a8d676', 2), tete:() => capuche('#3fbf5f', [[36,9],[50,2],[64,9]].map(([x, y]) => P(`M${x - 6} ${y + 6}l6-12 6 12z`, '#ffc62b')).join('') + rond(33, 16, 3, '#fff') + rond(67, 16, 3, '#fff') + rond(33, 16, 1.5, ENCRE) + rond(67, 16, 1.5, ENCRE)) },
  abeille:    { m:'#242a52', j:'#242a52', p:'#242a52', dos:() => E_(20, 66, 18, 11, '#dff2ff', -28) + E_(80, 66, 18, 11, '#dff2ff', 28), torse:() => P(TORSE, '#ffc62b') + trait('M35 70q15 6 30 0M32 83q18 7 36 0', '#242a52', 6), tete:() => capuche('#ffc62b', trait('M38 9Q33-4 25-5M62 9q5-13 13-14') + C_(25, -5, 4, '#242a52') + C_(75, -5, 4, '#242a52')) },
  requin:     { m:'#5e86b5', j:'#5e86b5', p:'#46689a', dos:() => P('M64 80l24 6-10 8 8 12-22-10z', '#5e86b5'), torse:() => P(TORSE, '#5e86b5') + E_(50, 81, 11, 13, '#fff'), tete:() => capuche('#5e86b5', P('M42 8Q50-14 64 8z', '#5e86b5') + trait('M31 25l4 5 5-7 5 5 5-7 5 7 5-5 5 7 4-5', '#fff', 3) + C_(32, 15, 3, '#fff') + C_(68, 15, 3, '#fff')) },
  panda:      { m:'#242a52', j:'#242a52', p:'#242a52', torse:() => P(TORSE, '#fff') + trait('M36 60q14 8 28 0', '#242a52', 7), tete:() => C_(24, 12, 10, '#242a52') + C_(76, 12, 10, '#242a52') + capuche('#fff', E_(35, 14, 6, 4.500, '#242a52', -30) + E_(65, 14, 6, 4.500, '#242a52', 30)) },
  ninja:      { m:'#2c2f45', j:'#2c2f45', p:'#1b1d30', dos:() => trait('M66 56l18-30', ENCRE, 5) + trait('M81 31l6-9', '#f0533a', 5), torse:() => P(TORSE, '#2c2f45') + P('M32 78h36v7H32z', '#d8344f') + trait('M42 59l8 12 8-12', '#d8344f', 3), tete:() => capuche('#2c2f45', P('M29 24q21-6 42 0v7q-21-6-42 0z', '#d8344f') + P('M27 47q23 8 46 0l-4 12q-19 8-38 0z', '#2c2f45')) },
  astronaute: { m:'#eef1fb', j:'#eef1fb', p:'#8b91ad', dos:() => P('M26 58h12v34H26zM62 58h12v34H62z', '#c3c9dd'), torse:() => P(TORSE, '#eef1fb') + P('M40 70h20v14H40z', '#c3c9dd') + rond(45, 75, 2.500, '#f0533a') + rond(55, 75, 2.500, '#17a673') + trait('M44 80h12', ENCRE, 2) + P('M36 58q14 8 28 0v5q-14 8-28 0z', '#f98b2f'), tete:() => `<circle cx="50" cy="36" r="32" fill="#8fd3ff" opacity=".22"/><circle cx="50" cy="36" r="32" fill="none" stroke="${ENCRE}" stroke-width="2.500"/>` + trait('M27 25q5-12 17-15', '#fff', 4) },
  chevalier:  { m:'#c3c9dd', j:'#9aa1bd', p:'#6f7694', dos:() => P('M38 59Q22 80 20 108q30 8 60 0-2-28-18-49z', '#2a3bd6'), torse:() => P(TORSE, '#c3c9dd') + P('M41 66h18v12q-2 8-9 12-7-4-9-12z', '#f0533a') + trait('M50 68v19M43 74h14', '#ffc62b', 3), tete:() => capuche('#c3c9dd', P('M46 6q-2-14 14-17 12 2 10 12-10-6-18 8z', '#f0533a') + P('M27 20q23-12 46 0v7q-23-10-46 0z', '#9aa1bd') + boules([[31,23],[50,18],[69,23]], 1.800, '#6f7694')) },
  sorciere:   { m:'#5b3fa8', j:'#3a2a70', p:'#242a52', dos:() => P('M38 59Q22 80 16 108l12-4 8 8 14-6 14 6 8-8 12 4q-6-28-22-49z', '#3a2a70'), torse:() => P(TORSE, '#5b3fa8') + P('M33 79h34v7H33z', '#242a52') + P('M45 78h10v9H45z', '#ffc62b'), tete:() => P('M32 20Q48 8 52-14q6 4 16 3-6 8 0 30z', '#5b3fa8') + E_(50, 20, 34, 7, '#3a2a70') + P('M33 12h34v6H33z', '#f98b2f') },
  pirate:     { m:'#fff', j:'#4a3326', p:'#2b1d14', torse:() => P(TORSE, '#fff') + P('M36 58l-4 36h13l2-33zM64 58l4 36H55l-2-33z', '#b0283e') + P('M33 82h34v7H33z', '#242a52') + C_(50, 85, 4, '#ffc62b'), tete:() => CHAPEAUX.pirate() + trait('M27 23L71 45', ENCRE, 2.500) + E_(57, 34, 7, 6.500, '#242a52') },
  heros:      { m:'#2a3bd6', j:'#2a3bd6', p:'#f0533a', dos:() => P('M38 59Q18 80 10 112q40 4 74-6-4-28-22-47z', '#f0533a'), torse:() => P(TORSE, '#2a3bd6') + P('M38 66l12-5 12 5-12 17z', '#ffc62b') + etoile(50, 71, 6, '#f0533a') + P('M32 84h36v6H32z', '#ffc62b'), tete:() => `<path d="M29 29q10-7 21 0 11-7 21 0l-3 10q-8 6-18-3-10 9-18 3zm8 4a6 5 0 1 0 12 0 6 5 0 1 0-12 0zm14 0a6 5 0 1 0 12 0 6 5 0 1 0-12 0z" fill="#f0533a" fill-rule="evenodd" stroke="${ENCRE}" stroke-width="2"/>` },
  chef:       { m:'#fff', j:'#4a4f6d', p:'#242a52', torse:() => P(TORSE, '#fff') + trait('M42 60l8 9 8-9', '#f0533a', 4) + boules([[44,74],[44,84],[56,74],[56,84]], 2, '#c3c9dd'), tete:() => P('M33 22V9Q17 5 25-5t18-4q7-9 16-1 15-5 18 5t-10 13v14z', '#fff') + trait('M34 17h32', '#c3c9dd', 2.500) },
  banane:     { m:'#ffdb3d', j:'#ffdb3d', p:'#8a5d2a', dos:() => P('M50-14q36 12 33 62-2 46-39 64-5 1-6-3 30-30 28-60T50-14z', '#f5c518'), torse:() => P(TORSE, '#ffdb3d') + trait('M44 66q-3 12 0 24', '#e5b800', 3), tete:() => capuche('#ffdb3d', P('M46 6l1-13h8l-1 13z', '#8a5d2a')) },
  robot:      { m:'#9fc4ff', j:'#6f93d8', p:'#4a67a8', torse:() => P('M32 58h36v36H32z', '#9fc4ff') + P('M39 65h22v14H39z', '#1d2466') + trait('M42 72h4l3-4 4 8 3-4h3', '#5df0a0', 2) + boules([[41,87],[50,87],[59,87]], 3, '#ffc62b'), tete:() => `<path d="M22 12h56v50H22zM32 22v30h36V22z" fill="#9fc4ff" fill-rule="evenodd" stroke="${ENCRE}" stroke-width="2.500" stroke-linejoin="round"/>` + trait('M50 12V1') + C_(50, -2, 4.500, '#f0533a') + C_(20, 37, 5, '#6f93d8') + C_(80, 37, 5, '#6f93d8') },
  roi:        { m:'#b0283e', j:'#6b48e0', p:'#f2b705', dos:() => P('M36 59Q18 82 14 114q36 8 72 0-4-32-22-55z', '#b0283e') + trait('M16 111q34 8 68 0', '#fff', 6), torse:() => P(TORSE, '#6b48e0') + trait('M37 60q13 14 26 0', '#fff', 7) + boules([[43,66],[50,69],[57,66]], 1.400, ENCRE) + C_(50, 79, 5, '#ffc62b'), tete:() => P('M31 19L27-6l13 10L50-12l10 16 13-10-4 25z', '#ffc62b') + P('M31 16h38v6H31z', '#fff') + boules([[50,5]], 3.500, '#f0533a') },
};

const BAS = {   // couleur des jambes, et ce qui se porte par-dessus
  jean:    { c:'#4659a8' },
  jogging: { c:'#7a819c', plus:() => trait('M39 94v17M61 94v17', '#fff', 2) },
  cargo:   { c:'#8a7a46', plus:() => P('M35 98h8v9h-8zM57 98h8v9h-8z', '#9d8c55') },
  short:   { c:'#f98b2f', court:1 },
  jupe:    { c:'#d8344f', court:1, dessus:() => P('M33 86h34l8 20q-25 8-50 0z', '#d8344f') + trait('M42 90l-4 17M50 90v19M58 90l4 17', '#a9213a', 2) },
  tutu:    { c:'#ff8fc4', court:1, dessus:() => P('M34 86h32l14 14-8-1-4 7-8-5-10 7-10-7-8 5-4-7-8 1z', '#ffb3d9') + trait('M34 88h32', '#ff5fa8', 4) },
  dore:    { c:'#f2b705', plus:() => etoile(43, 101, 4, '#fff') + etoile(57, 108, 3, '#fff') },
};
const basket = (x, c) => `<ellipse cx="${x}" cy="117" rx="9.500" ry="5.500" fill="${c}" stroke="${ENCRE}" stroke-width="2.500"/>` + trait(`M${x - 6} 119h12`, '#fff', 2);
const CHAUSSURES = {
  baskets: x => basket(x, '#f0533a'),
  vertes:  x => basket(x, '#17a673'),
  bottes:  x => P(`M${x - 6} 104h12v10q6 1 5 7H${x - 7}z`, '#8a5d2a') + trait(`M${x - 6} 108h12`, '#e0bd7e', 2.500),
  sandales:x => E_(x, 119, 9.500, 3.500, '#e0a75a') + trait(`M${x - 6} 118l6-6 6 6`, '#8a5d2a', 2.500),
  lapins:  x => E_(x - 4, 109, 2.800, 7, '#ffd3e6', -20) + E_(x + 4, 109, 2.800, 7, '#ffd3e6', 20) + E_(x, 117, 9.500, 6, '#ffd3e6') + rond(x - 3, 116, 1.4, ENCRE) + rond(x + 3, 116, 1.4, ENCRE),
  patins:  x => P(`M${x - 6} 107h12v9l4 2v3H${x - 8}z`, '#6b48e0') + C_(x - 5, 124, 3.200, '#ffc62b') + C_(x + 5, 124, 3.200, '#ffc62b'),
  lumiere: x => basket(x, '#eef1fb') + trait(`M${x - 8} 122h16`, '#2fe6ff', 3.500) + rond(x - 4, 115, 1.8, '#ff6fae') + rond(x + 3, 115, 1.8, '#8566f2'),
  or:      x => basket(x, '#f2b705') + etoile(x + 2, 115, 4, '#fff'),
};

const CHAPEAUX = {
  serrecoeur: () => trait('M28 27Q50 8 72 27', '#f0533a', 4) + trait('M38 17L31 1M62 17l7-16', ENCRE, 2) + [[31, -1], [69, -1]].map(([x, y]) => `<path d="M${x} ${y + 8}c-13-8-8-18 0-11 8-7 13 3 0 11z" fill="#ff6fae" stroke="${ENCRE}" stroke-width="2"/>`).join(''),
  coquille:   () => P('M28 27Q26 -2 50 -2t22 29l-7-7-7 8-8-8-8 8-7-8z', '#fff6dc') + rond(41, 9, 2.5, '#ffc62b') + rond(60, 13, 2, '#ffc62b'),
  chapka:    () => P('M29 25Q30 3 50 3t21 22z', '#8a5d2a') + P('M26 20h48v11H26z', '#fbe7cb') + P('M29 27q-7 5-6 17 4 4 8 0l1-16zM71 27q7 5 6 17-4 4-8 0l-1-16z', '#fbe7cb') + etoile(50, 13, 5, '#f0533a'),
  bonnet:    () => P('M28 26Q30 5 50 5t22 21z', '#17a673') + P('M27 23h46v8H27z', '#1fc089') + C_(50, 4, 5, '#fff'),
  casquette: () => P('M30 24Q31 8 50 8t20 16z', '#2a3bd6') + P('M58 24q22-3 26 6-14 0-26-1z', '#1b279c') + C_(50, 8, 3, '#ffc62b'),
  fete:      () => P('M37 20L51-7l14 27z', '#ff8fc4') + trait('M43 9l15 4M40 15l21 5', '#ffe45c', 3) + C_(51, -7, 4, '#ffc62b'),
  casque:    () => trait('M27 36Q25 8 50 8t23 28', ENCRE, 6) + P('M20 30h10v18H20z', '#f0533a') + P('M70 30h10v18H70z', '#f0533a'),
  pirate:    () => P('M20 24Q32 18 36 6q14-7 28 0 4 12 16 18-30 9-60 0z', '#242a52') + C_(50, 15, 4.500, '#fff') + trait('M43 22l14-6M57 22l-14-6', '#fff', 2),
  magicien:  () => P('M32 22Q46 14 50-9q14 10 14 31z', '#6b48e0') + P('M22 23q28-9 56 0-28 9-56 0z', '#8566f2') + etoile(50, 5, 5, '#ffe45c') + etoile(57, 15, 3.500, '#ffe45c'),
  couronnep: () => P('M37 19L34 3l10 7 6-11 6 11 10-7-3 16z', '#ffc62b') + C_(50, 13, 2.500, '#f0533a'),
  parrain:   () => P('M31 18L34-12q16-6 32 0l3 30z', '#f2b705') + P('M33 6h34v8H33z', '#2a3bd6') + P('M20 18q30-7 60 0l-1 5q-29 6-58 0z', '#ffc62b') + P('M50-4l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z', '#fff'),
  champion:  () => P('M32 20L27-1l13 9L50-9l10 17 13-9-5 21z', '#f2b705') + P('M32 17h36v6H32z', '#ffe45c') + C_(50, 8, 3.500, '#f0533a') + C_(27, -1, 3, '#fff') + C_(73, -1, 3, '#fff') + C_(50, -9, 3, '#fff'),
  explorateur: () => P('M33 22Q34 4 50 4t17 18z', '#c9a15f') + P('M19 23q31-10 62 0-31 9-62 0z', '#e0bd7e') + trait('M34 17q16-4 32 0', '#8a5d2a', 4),
  chat:      () => P('M28 23L27 2l18 11zM72 23l1-21-18 11z', '#242a52') + P('M32 17l-1-8 8 5zM68 17l1-8-8 5z', '#ff8fc4'),
  fleurs:    () => trait('M29 23q21-13 42 0', '#2f9e4d', 4) + [[30,22,'#ff6fae'],[39,15,'#ffe45c'],[50,12,'#fff'],[61,15,'#8fd3ff'],[70,22,'#f0533a']].map(([x, y, c]) => C_(x, y, 5.500, c) + rond(x, y, 2, '#ffc62b')).join(''),
  paille:    () => P('M33 20Q34 3 50 3t17 17z', '#f5d77a') + E_(50, 21, 34, 6.500, '#f5d77a') + trait('M34 15q16 4 32 0', '#f0533a', 4),
  bandeau:   () => P('M28 20q22-9 44 0v8q-22-8-44 0z', '#f0533a') + P('M71 23l14-4-6 7 8 8-16-5z', '#f0533a'),
};
const LUNETTES = {
  rondes: () => `<g fill="#ffffff55" stroke="${ENCRE}" stroke-width="2.500"><circle cx="43" cy="33" r="7"/><circle cx="57" cy="33" r="7"/></g>`,
  soleil: () => P('M33 29h16v5q-2 7-8 7t-8-7zM51 29h16v5q-2 7-8 7t-8-7z', '#242a52') + trait('M49 31h2M37 32l4-1', '#fff', 1.500),
  coeur:  () => [43, 57].map(x => P(`M${x} 41c-12-8-7-17 0-11 7-6 12 3 0 11z`, '#ff6f8a')).join('') + trait('M48 32h4', ENCRE, 2.500),
  pixel:  () => `<path d="M31 29h38v4h-4v4h-4v4h-8v-4h-2v-4h-2v4h-2v4h-8v-4h-4v-4h-4z" fill="${ENCRE}"/><path d="M37 33h4v4h-4zM55 33h4v4h-4z" fill="#fff"/>`,
  monocle:() => `<circle cx="57" cy="33" r="8" fill="#ffffff44" stroke="#c99400" stroke-width="3"/>` + trait('M63 39q5 10 1 22', '#c99400', 1.800),
  ski:    () => trait('M29 34h-3M71 34h3', ENCRE, 5) + P('M30 27q20-5 40 0v10q-4 8-13 5l-7-5-7 5q-9 3-13-5z', '#16b3c4') + trait('M35 30l8-1', '#fff', 3),
};
const OBJETS = {
  ballon:   () => C_(81, 90, 11, '#fff') + P('M81 84l6 4-2 7h-8l-2-7z', ENCRE),
  glace:    () => P('M75 82l6 20 6-20z', '#e0a75a') + C_(81, 77, 8, '#ff8fc4') + C_(81, 68, 7, '#fff1c2') + C_(81, 61, 2.500, '#f0533a'),
  manette:  () => P('M69 80q12-6 24 0 6 16-3 16l-5-6h-8l-5 6q-9 0-3-16z', '#6b48e0') + C_(86, 84, 2.200, '#ffc62b') + trait('M73 84h6M76 81v6', '#fff', 2),
  baguette: () => trait('M76 92l13-28', ENCRE, 4) + etoile(90, 61, 10, '#ffc62b') + etoile(80, 56, 4, '#8566f2') + etoile(95, 76, 3.500, '#ff6f8a'),
  epee:     () => P('M80 78l8-36 5 4-7 34z', '#8fd3ff') + trait('M74 77l16 7', ENCRE, 5) + trait('M80 82l-3 10', '#8a5d2a', 5),
  fanion:   () => trait('M80 98V52', '#8a5d2a', 3.500) + P('M81 54l17 8-17 8z', '#f0533a') + etoile(87, 62, 3.500, '#fff'),
  banniere: () => trait('M80 98V44', '#8a5d2a', 3.500) + P('M72 46h18v26l-9-6-9 6z', '#2a3bd6') + etoile(81, 56, 5, '#ffc62b'),
  trophee:  () => P('M70 66h22v8q0 12-11 12t-11-12z', '#f2b705') + trait('M70 70q-8 0-4 8t9 5M92 70q8 0 4 8t-9 5', '#f2b705', 3) + P('M78 86h6v7h-6zM73 93h16v6H73z', '#ffe45c'),
  guitare:  () => boudin('M82 84l12-28', '#8a5d2a', 4) + C_(78, 94, 12, '#f98b2f') + C_(84, 82, 8, '#f98b2f') + rond(80, 90, 4, ENCRE),
  parapluie:() => trait('M80 96V52', ENCRE, 3) + P('M58 56q3-26 23-26t23 26q-6-6-11 0-6-6-12 0-6-6-12 0-5-6-11 0z', '#8566f2') + trait('M81 30v-5'),
  ballons:  () => trait('M78 88L68 48M78 88l8-48M78 88l20-36', ENCRE, 1.500) + E_(68, 40, 9, 11, '#f0533a') + E_(98, 44, 9, 11, '#ffc62b') + E_(86, 30, 9, 11, '#2fbf7a'),
};
const PETITS = {
  colombe:   () => E_(18, 111, 11, 8, '#fff') + C_(26, 103, 6, '#fff') + P('M31 102l5 2-5 2z', '#ffa41c') + rond(27, 101, 1.4, ENCRE) + P('M14 109q-9-14-12-2 3 8 14 8z', '#e6ebfb') + P('M8 112l-8 7 11-2z', '#fff'),
  coeurvolant: () => P('M10 106q-12-12-10 3 3 7 11 5zM26 106q12-12 10 3-3 7-11 5z', '#fff') + `<path d="M18 122c-18-11-11-27 0-17 11-10 18 6 0 17z" fill="#ff6fae" stroke="${ENCRE}" stroke-width="2"/>` + rond(14, 110, 1.6, ENCRE) + rond(22, 110, 1.6, ENCRE) + trait('M15 114q3 3 6 0', ENCRE, 1.6),
  abeillette: () => E_(12, 101, 6, 9, '#dff0ff') + E_(23, 101, 6, 9, '#dff0ff') + E_(18, 113, 12, 9, '#ffc62b') + trait('M15 105v16M22 105v16', ENCRE, 3.5) + rond(9, 111, 1.8, ENCRE) + trait('M10 105l-4-6', ENCRE, 1.6),
  rainette:  () => E_(18, 116, 13, 10, '#4cc45a') + C_(11, 105, 5.5, '#4cc45a') + C_(25, 105, 5.5, '#4cc45a') + rond(11, 105, 2.4, ENCRE) + rond(25, 105, 2.4, ENCRE) + trait('M11 116q7 5 14 0', ENCRE, 1.8) + trait('M8 126h7M21 126h7', '#2f8f45', 3),
  bonhomme:  () => C_(18, 115, 11, '#fff') + C_(18, 100, 8, '#fff') + P('M11 94h14M13 94v-8h10v8', '#242a52') + rond(15, 99, 1.6, ENCRE) + rond(21, 99, 1.6, ENCRE) + P('M18 101l9 2-9 2z', '#f98b2f') + trait('M11 107q7 4 14 0', '#f0533a', 4) + rond(18, 114, 1.6, ENCRE) + rond(18, 119, 1.6, ENCRE),
  manchot:   () => P('M7 122v-16q0-15 11-15t11 15v16z', '#3b4272') + E_(18, 113, 7, 10, '#fff') + rond(14, 101, 2.2, '#fff') + rond(22, 101, 2.2, '#fff') + rond(14, 101, 1.3, ENCRE) + rond(22, 101, 1.3, ENCRE) + P('M14 104h8l-4 5z', '#ffa41c') + P('M9 122h8v4H9zM19 122h8v4h-8z', '#ffa41c'),
  chaton:    () => P('M7 108l1-11 8 6h4l8-6 1 11q2 14-11 14T7 108z', '#f98b2f') + C_(14, 109, 1.800, ENCRE) + C_(22, 109, 1.800, ENCRE) + trait('M16 115q2 2 4 0', ENCRE, 1.800),
  poussin:   () => C_(18, 112, 11, '#ffe45c') + C_(14, 109, 1.800, ENCRE) + C_(22, 109, 1.800, ENCRE) + P('M15 114h6l-3 4z', '#f98b2f') + trait('M16 101q2-5 5-3', ENCRE, 2),
  robot:     () => trait('M18 98v-7') + C_(18, 90, 3, '#f0533a') + P('M7 98h22v17H7z', '#9fc4ff') + C_(13, 105, 2.500, ENCRE) + C_(23, 105, 2.500, ENCRE) + P('M11 115h14v7H11z', '#6f93d8'),
  minizo:    () => trait('M13 119v7M23 119v7', ENCRE, 2.500) + P('M9 126h6v3H9zM21 126h6v3h-6z', '#f0533a') + C_(18, 109, 12, '#ffc62b') + C_(18, 109, 9, '#ffd85a') + C_(14, 107, 1.800, ENCRE) + C_(22, 107, 1.800, ENCRE) + trait('M13 112q5 5 10 0', ENCRE, 2),
  dragonnet: () => P('M7 104l-5-12 12 6zM29 104l5-12-12 6z', '#ffc62b') + C_(18, 110, 12, '#35c46a') + C_(14, 107, 2, ENCRE) + C_(22, 107, 2, ENCRE) + trait('M13 115q5 4 10 0', ENCRE, 2),
  fantome:   () => P('M6 122v-18q0-13 12-13t12 13v18l-6-5-6 5-6-5z', '#f4f6ff') + C_(14, 103, 2, ENCRE) + C_(22, 103, 2, ENCRE) + C_(18, 110, 2.500, '#ff8fa8'),
  escargot:  () => P('M3 122q0-8 10-8h22q2 8-6 8z', '#a9e8bd') + C_(14, 108, 11, '#e0a75a') + trait('M14 108q5-2 3 3t-9 1 1-11 12 4', ENCRE, 2) + trait('M31 114l3-10M27 114l-2-9', ENCRE, 2) + C_(34, 103, 2.500, '#fff') + C_(25, 104, 2.500, '#fff'),
};

// Les montures. assis : on monte à califourchon ; vole : elle flotte.
// Chaque monture a trois plans : d (loin, derrière tout), c (le corps), f (devant le cavalier : selle, encolure).
// y : où se pose le bas du cavalier. jambes : califourchon, assis, aucune, debout. main : la main sur les rênes.
const oeilM = (x, y, r = 3.6) => `<g>${rond(x, y, r, ENCRE)}${rond(x + 1.2, y - 1.2, r * .33, '#fff')}</g>`;
const battre = (d) => `<g class="aile">${d}</g>`;
const flamme = d => `<g class="feu">${d}</g>`;
const patte = (x, c, sabot, y = 124) => boudin(`M${x} ${y}q-3 10 1 20`, c, 10) + E_(x + 1, 147, 8, 4.4, sabot);
const selle = (c, lisere, bijou = '#fff') => P('M27 96q25 12 50 0l6 18q-31 13-62 0z', c) + trait('M23 110q29 11 56 0', lisere, 3.5) + P('M26 93q5-7 11 0l-3 8z', lisere) + P('M67 101l10-9 3 9z', lisere) + etoile(51, 111, 5, bijou);
const equide = (robe, ombreR, crin, crin2, tapis, lisere, plus = '') => ({ y:100, jambes:'califourchon', main:[23, 91], bride:[-21, 98], galop:1,
  d: () => boudin('M86 108q28 2 24 40', crin, 13) + trait('M90 108q17 8 17 34', crin2, 5) + patte(36, ombreR, '#2b1d14') + patte(80, ombreR, '#2b1d14'),
  c: () => patte(24, robe, '#3a2a20') + patte(68, robe, '#3a2a20') + E_(52, 114, 39, 18, robe) + `<path d="M20 122q32 14 64 0-8 12-32 12t-32-12z" fill="#000" opacity=".1"/>`,
  f: () => selle(tapis, lisere) + boudin('M26 112Q-2 108 -5 90', robe, 17) + '<g transform="translate(-13 7)">' + E_(3, 80, 19, 12, robe, 26) + E_(-10, 87, 8, 7, ombreR, 26) + rond(-13, 87, 1.6, ENCRE) + P('M6 70l2-18 11 15z', robe) + P('M10 66l2-8 4 8z', '#ff9fc0') +
    boudin('M16 68q18 10 14 40', crin, 8) + trait('M15 74q12 14 11 32', crin2, 3.5) + P('M2 68q8-10 16-2-9 0-12 9z', crin) + oeilM(2, 77) + trait('M-4 84l18 12M-9 80l20-10', lisere, 2.5) + plus + '</g>' });
const dracon = (peau, ombreD, ventreD, aileD, corne, tapis, gemme = '') => ({ y:100, jambes:'califourchon', main:[23, 90], bride:[-23, 97], vole:1,
  d: () => battre(P('M54 108Q52 54 104 26q-2 16 12 22-18 0-12 18-16-8-18 10-12-8-14 10-10-2-18 22z', aileD) + trait('M56 104q10-40 46-72M66 96q16-22 42-30M62 100q10-6 22-14', ombreD, 2.5)) +
    boudin('M82 118q34 20 44-16', peau, 13) + P('M119 104l8-20 9 19z', corne) + boudin('M38 126q-8 12 2 20', ombreD, 12) + boudin('M80 126q10 10 2 20', ombreD, 12),
  c: () => boudin('M28 124q-8 14 4 22', peau, 13) + boudin('M70 126q-6 14 6 22', peau, 13) + trait('M27 148h12M71 150h12', corne, 3) + E_(53, 115, 40, 20, peau) + E_(50, 127, 26, 8, ventreD) + trait('M34 127q16 5 32 0', ombreD, 2) + [72, 84].map(x => P(`M${x} 99l8-10 3 14z`, corne)).join(''),
  f: () => selle(tapis, corne) + boudin('M24 112Q-6 108 -6 86', peau, 18) + trait('M16 109q-17-3-19-20', ventreD, 6) + '<g transform="translate(-13 7)">' + E_(4, 76, 21, 15, peau, 12) + E_(-12, 82, 10, 8, peau, 12) + rond(-17, 80, 1.8, ENCRE) + P('M8 64q4-18 18-22-6 10-2 24z', corne) + P('M-4 64q-4-14 4-22 0 10 8 20z', corne) + P('M22 78l14 2-13 8z', aileD) + oeilM(1, 72, 4.2) + trait('M-8 66l14 3', ENCRE, 2.5) +
    flamme(P('M-20 88q-22-4-30 12 13-5 15 3 4-10 21-7z', '#f98b2f') + P('M-22 90q-12 0-17 7 8-2 9 2 2-6 10-5z', '#ffe45c')) + '</g>' + gemme });
const MONTURES = {
  montgolfiere: { y:108, jambes:'assis', main:[12, 104], vole:1,
    d: () => P('M52 -44c42 0 64 30 58 62-5 26-32 42-44 60H38C26 60-1 44-6 18-12-14 10-44 52-44z', '#ff6fae') + P('M52-44c18 0 26 30 24 62-2 26-12 42-16 60H44c-4-18-14-34-16-60-2-32 6-62 24-62z', '#ffc62b') + trait('M38 78L18 122M66 78l20 44', ENCRE, 2),
    f: () => P('M10 120h84l-9 30H19z', '#c9833c') + P('M7 114h90v10H7z', '#8a5d2a') + trait('M22 134h60M25 143h54', '#8a5d2a', 2.5) + `<path d="M52 147c-13-8-8-17 0-10 8-7 13 2 0 10z" fill="#f0533a"/>` },
  coccinelle: { y:104, jambes:'assis', main:[14, 104], galop:1, d: () => trait('M24 134l-10 14M50 138v13M76 134l10 14', ENCRE, 5),
    c: () => P('M2 134q0-38 50-38t52 38q-50 16-102 0z', '#e8372b') + trait('M52 98v46', ENCRE, 2.5) + [[24,120],[40,134],[68,132],[84,118],[68,108]].map(([x, y]) => rond(x, y, 6, ENCRE)).join(''),
    f: () => C_(0, 124, 17, '#242a52') + oeilM(-7, 120, 4) + oeilM(5, 120, 3.4) + trait('M-9 131q7 6 15 1', '#fff', 2) + trait('M-6 108q-8-18-18-14M6 108q0-20 10-20', ENCRE, 2.5) + C_(-24, 94, 3.5, '#e8372b') + C_(16, 88, 3.5, '#e8372b') },
  luge: { y:108, jambes:'assis', main:[14, 106], galop:1, d: () => trait('M108 122h20M112 134h16', '#8fb4ff', 3),
    c: () => trait('M26 126v18M76 126v18', '#8a5d2a', 5) + trait('M-6 132q-6 16 16 16h88', '#c3c9dd', 6) + P('M4 112h90q8 2 4 10l-6 8H12z', '#c2361f') + trait('M14 121h78', '#ffc62b', 3),
    f: () => trait('M14 106Q-2 112 4 128', '#8a5d2a', 3) + C_(-4, 130, 6, '#fff') + [[112,104],[-18,112],[104,146]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .4}s">${etoile(x, y, 5, '#8fd3ff')}</g>`).join('') },
  skate: { y:0, jambes:'debout', main:[6, 70], c: () => trait('M-16 112h16M-10 124h12M104 118h16', '#8fb4ff', 3) + P('M8 119q2 9 12 9h60q10 0 12-9-8 4-12 3H20q-4 1-12-3z', '#f0533a') + trait('M26 126h48', '#ffc62b', 3) + C_(25, 135, 6.5, '#242a52') + C_(75, 135, 6.5, '#242a52') + rond(25, 135, 2.4, '#ffc62b') + rond(75, 135, 2.4, '#ffc62b') },
  trottinette: { y:0, jambes:'debout', main:[10, 66], c: () => P('M10 122h74q6 1 8 7H12z', '#2a3bd6') + trait('M30 125h44', '#8fb4ff', 2) + P('M80 120q14-8 20 6h-8q-4-6-12-6z', '#f0533a') + C_(86, 136, 9, '#242a52') + rond(86, 136, 3.5, '#c3c9dd'),
    f: () => boudin('M14 132L4 66', '#c3c9dd', 5) + boudin('M-6 66h22', '#f0533a', 6) + C_(15, 135, 10, '#242a52') + rond(15, 135, 4, '#c3c9dd') + C_(1, 80, 4, '#ffe45c') },
  canard: { y:118, jambes:'aucune', main:[24, 108], galop:1, d: () => P('M84 108q20-4 22-22-18 2-28 14z', '#ffdb3d'),
    c: () => E_(52, 112, 48, 15, '#e9b91f'),
    f: () => P('M4 110q48 22 96 0 6 34-48 34T4 110z', '#ffdb3d') + trait('M26 128q14 10 30 4', '#e9b91f', 3) + boudin('M16 118Q-2 108 6 88', '#ffdb3d', 16) + C_(8, 80, 18, '#ffdb3d') + P('M-7 82q-20-1-23 9 14 6 26-1z', '#f98b2f') + oeilM(4, 74, 4) + rond(8, 86, 3.5, '#ff9fc0') + P('M2 62q4-10 14-8-8 2-6 9z', '#ffdb3d') +
      trait('M-6 144q10-8 20 0t20 0 20 0 20 0 20 0 18 0', '#3f8cff', 5) + trait('M4 154q10-6 20 0t20 0M66 154q10-6 20 0', '#8fd3ff', 3) },
  tortue: { y:103, jambes:'assis', main:[18, 98], d: () => [34, 84].map(x => E_(x, 142, 11, 9, '#5aa84c')).join(''),
    c: () => [20, 72].map(x => E_(x, 145, 13, 9, '#7ccf6b') + trait(`M${x - 6} 150v-4M${x + 2} 151v-4`, ENCRE, 1.6)).join('') + P('M94 134l16 8-18 2z', '#7ccf6b') + P('M6 136q0-42 46-42t48 42q-46 15-94 0z', '#2f8f52') + trait('M30 100l-10 36M52 95v49M74 100l12 36M16 120q36 10 76 0', '#1f6b3b', 2.8) + P('M4 134q48 17 98 0l-3 9q-46 15-92 0z', '#e0bd7e'),
    f: () => P('M32 100q20 9 40 0l2 7q-22 10-44 0z', '#f0533a') + boudin('M14 130Q-4 126-4 108', '#7ccf6b', 14) + C_(-4, 100, 17, '#7ccf6b') + oeilM(-10, 96, 4) + oeilM(4, 97, 3) + trait('M-14 108q8 7 17 1', ENCRE, 2.2) + rond(2, 106, 3, '#ff9fc0') + P('M-12 85q10-10 20 0l-4 6q-8-6-14 0z', '#f0533a') },
  nuage: { y:106, jambes:'assis', main:[22, 104], vole:1, c: () => P('M8 130q-20-3-13-20 5-12 19-8 6-18 28-9 12-12 28 0 20-8 26 10 18-3 17 14-2 15-20 13z', '#e6ebfb'),
    f: () => P('M2 138q-19-2-13-18 5-10 18-5 8-14 24-6 12-11 27-1 15-9 27 3 16-6 23 7 14 0 11 11-4 13-20 9-12 10-28 2-14 10-32 1-18 8-37-3z', '#fff') + trait('M8 128q10 7 22 1M62 134q12 6 24-3', '#cfd8f5', 3) + oeilM(34, 124, 3) + oeilM(58, 124, 3) + trait('M41 129q5 5 10 0', ENCRE, 2) + rond(27, 130, 3.5, '#ffb3d9') + rond(65, 130, 3.5, '#ffb3d9') },
  balai: { y:100, jambes:'califourchon', main:[14, 103], vole:1, d: () => P('M80 92q26-8 46-22-6 18 8 28-18 6-6 24-24-8-46-22z', '#e0a75a') + trait('M88 100l32-18M92 104l32 2M89 108l28 18', '#a8693a', 2.5),
    f: () => boudin('M-14 108L86 102', '#a8693a', 7) + P('M76 93h11v19H76z', '#f0533a') + C_(-15, 108, 6, '#ffc62b') + trait('M-2 108v14', ENCRE, 1.5) + C_(-2, 126, 6, '#8fe3ff') + [[104,122],[122,112],[132,128]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .5}s">${etoile(x, y, 6, '#ffe45c')}</g>`).join('') },
  cheval: { ...equide('#fff', '#dfe3f4', '#f0533a', '#ffc62b', '#2a3bd6', '#ffc62b'), y:100 },
  tapis: { y:108, jambes:'assis', main:[20, 110], vole:1, c: () => P('M2 112q24-10 48-2t48-4l14 26q-30 12-60 3t-64 5z', '#b0283e') + trait('M14 118q19-6 36 0t40-3M6 131q26-7 46 0t50-3', '#ffc62b', 3),
    f: () => P('M-10 136q30-12 62-3t62-5l-2 8q-30 13-60 4t-62 6z', '#8a1f3d') + etoile(52, 124, 7, '#ffe45c') + trait('M-10 138l-6 12M-4 140l-4 12M106 134l5 12M112 131l7 11', '#ffc62b', 3) },
  ovni: { y:112, jambes:'aucune', face:1, vole:1, d: () => `<path class="eclat" d="M28 138l-20 34h86l-20-34z" fill="#8fe3ff" opacity=".35"/>`,
    c: () => E_(51, 112, 46, 10, '#6f7694'),
    f: () => P('M-10 126q12-18 61-18t61 18q-18 22-61 22t-61-22z', '#c3c9dd') + P('M2 112q49 20 98 0l4 8q-53 22-106 0z', '#8fd3ff') + [-2, 18, 40, 62, 84, 104].map((x, i) => `<g class="eclat" style="animation-delay:${-i * .3}s">${C_(x, 130 + (i % 5 ? 5 : 0), 4.5, ['#ff6fae', '#ffe45c', '#5df0a0'][i % 3])}</g>`).join('') + trait('M30 143q21 6 42 0', '#8b91ad', 2.5) },
  moto: { y:100, jambes:'califourchon', main:[15, 86], galop:1, d: () => flamme(P('M112 130q24-6 36 4-16 0-14 8-10-5-22-2z', '#f98b2f')) + boudin('M70 132h42', '#8b91ad', 7),
    c: () => C_(92, 134, 19, '#242a52') + C_(92, 134, 8, '#c3c9dd') + trait('M92 134L52 126 20 134', '#6f7694', 8) + P('M30 108q22-18 46-4l22 8q4 6-6 8l-24 2-12 14H38z', '#f0533a') + trait('M38 108q14-8 30 0', '#ffc62b', 4) + P('M44 120h22l-4 16H46z', '#8b91ad') + trait('M49 125h13M49 130h11', ENCRE, 2),
    f: () => P('M56 96q16-6 30 8l-32 4z', '#242a52') + C_(6, 134, 19, '#242a52') + C_(6, 134, 8, '#c3c9dd') + boudin('M8 134L24 96', '#c3c9dd', 6) + P('M-14 122q12-18 36-8l-4 8q-16-6-28 6z', '#f0533a') + boudin('M24 96L14 84', '#242a52', 5) + C_(27, 100, 8, '#ffe45c') + `<path class="eclat" d="M20 96l-40-10v24z" fill="#ffe45c" opacity=".4"/>` },
  loup: { y:100, jambes:'califourchon', main:[23, 91], bride:[-21, 100], galop:1, d: () => P('M80 112q20-30 44-30-8 8-2 12-8 2-4 10-10 0-10 10-12 14-28 6z', '#8b91ad') + patte(36, '#6f7694', '#4a4f6d') + patte(80, '#6f7694', '#4a4f6d'),
    c: () => patte(24, '#a9afca', '#e9ebf4') + patte(68, '#a9afca', '#e9ebf4') + E_(52, 114, 39, 19, '#a9afca') + trait('M30 126q22 8 44 0', '#e9ebf4', 7),
    f: () => selle('#242a52', '#8fe3ff', '#8fe3ff') + P('M30 108q-2 26-20 18 3-4 0-6-8 0-8-8 5 0 3-5-7-4-3-10z', '#e9ebf4') + boudin('M24 110L-2 96', '#a9afca', 18) + '<g transform="translate(-12 7)">' + P('M-6 76L-4 48l16 20zM12 70l16-20 2 28z', '#a9afca') + P('M-2 66v-9l6 9zM18 66l7-9 1 11z', '#ff9fc0') + C_(8, 84, 21, '#a9afca') + P('M-6 82q-22 0-24 12 12 12 30 4z', '#e9ebf4') + E_(-28, 92, 4.5, 3.8, ENCRE) + trait('M-24 100q8 6 18-1', ENCRE, 2) + P('M-16 101l3 6 3-5z', '#fff') + oeilM(2, 80, 4) + oeilM(16, 80, 3) + trait('M-4 72l11 4M22 72l-10 4', ENCRE, 2.5) + '</g>' },
  licorne: equide('#fff', '#e4e6f8', '#ff8fc4', '#8566f2', '#8566f2', '#ffc62b', P('M4 68L-12 34l24 29z', '#ffc62b') + trait('M-6 46l8-3M-2 55l8-3', '#e0a200', 2) + trait('M90 112q14 8 12 30', '#8fd3ff', 4) + [[-20,54],[10,40],[112,96],[104,150]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .4}s">${etoile(x, y, 6, i % 2 ? '#ffc62b' : '#8fe3ff')}</g>`).join('')),
  baleine: { y:104, jambes:'assis', main:[14, 102], vole:1, d: () => P('M92 122q14-6 16-24 8 8 18 4-2 16-12 16 10 8 6 18-12-6-18-2z', '#2f6fd0'),
    c: () => P('M-26 122q4-28 62-28 50 0 66 24-14 34-70 32t-58-28z', '#3f8cff') + P('M-24 128q30 4 60 2t56-6q-18 28-60 26-44-2-56-22z', '#dff0ff') + trait('M-8 138q30 8 62 4M2 144q22 6 40 3', '#8fb4ff', 2) + oeilM(-4, 114, 5) + trait('M-24 128q14 6 26 0', ENCRE, 2.5) + rond(8, 124, 4, '#ff9fc0') + P('M40 138q10 18 28 16-4-12-8-20z', '#2f6fd0'),
    f: () => P('M30 96q21 10 42 0l3 9q-24 11-48 0z', '#ffc62b') + flamme(P('M-8 94q-4-18-20-18 14 2 14 16M-8 94q4-22 20-20-14 4-14 20z', '#8fe3ff')) + [[-34,78],[14,66],[-10,62]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .5}s">${C_(x, y, 4, '#dff2ff')}</g>`).join('') },
  fusee: { y:100, jambes:'califourchon', main:[8, 101], vole:1, d: () => flamme(P('M98 102q40-10 44 12-4 24-44 14 16-8 16-14t-16-12z', '#f98b2f') + P('M100 109q22-4 26 6t-26 9z', '#ffe45c')) + P('M62 108l34-30 2 38zM62 124l34 30 2-38z', '#d8344f'),
    c: () => P('M-22 115q24-26 66-21h58v42H44q-42 7-66-21z', '#eef1fb') + P('M-22 115q9-11 21-17v34q-13-6-21-17z', '#f0533a') + trait('M88 95v40', '#2a3bd6', 7) + C_(18, 116, 11, '#8fd3ff') + rond(15, 113, 3, '#fff') + P('M46 132l28 12 4-12z', '#f0533a'),
    f: () => P('M30 95q20 8 42 0l2 8q-22 10-46 0z', '#242a52') + boudin('M8 101v-7h12', '#ffc62b', 4) },
  dragon: dracon('#35c46a', '#1f8f4a', '#d9f7a8', '#8566f2', '#ffc62b', '#f0533a'),
  phenix: { y:100, jambes:'califourchon', main:[22, 89], vole:1, d: () => battre(P('M44 112Q4 88-34 30q18 8 24 4-6 14 8 18-8 10 10 16-6 10 14 16l24 16z', '#f0533a') + P('M58 112q40-24 78-82-18 8-24 4 6 14-8 18 8 10-10 16 6 10-14 16l-24 16z', '#f0533a') + P('M40 104Q12 80-16 46q6 18 16 22-2 10 14 18zM62 104q28-24 56-58-6 18-16 22 2 10-14 18z', '#ffc62b')) +
      flamme([['#f0533a', 'M84 118q34 2 58 30-26-8-30 0-10-18-34-18z'], ['#f98b2f', 'M84 122q22 10 30 42-16-18-24-12-2-16-14-22z'], ['#ffc62b', 'M88 114q32-12 62 0-24 0-28 8-12-8-34 0z']].map(([c, d]) => P(d, c)).join('')),
    c: () => boudin('M40 130q-6 10 0 18M68 130q6 10 0 18', '#ffc62b', 5) + E_(53, 115, 36, 19, '#f98b2f') + E_(48, 124, 22, 9, '#ffc62b'),
    f: () => P('M28 97q24 11 48 0l3 10q-27 12-54 0z', '#b0283e') + trait('M27 105q26 11 50 0', '#ffe45c', 3) + boudin('M26 112Q-4 108 -5 86', '#f98b2f', 15) + '<g transform="translate(-13 6)">' + flamme(P('M14 66q-2-28 26-32-16 10-6 16-14 0-8 22z', '#f0533a') + P('M12 66q4-16 18-18-8 6-4 10-8 2-8 12z', '#ffc62b')) + C_(6, 76, 17, '#f98b2f') + P('M-9 74q-22 2-20 16 6-8 22-4z', '#ffc62b') + oeilM(1, 73, 4.2) + trait('M-6 67l13 4', ENCRE, 2.5) + '</g>' +
      [[-30,110],[130,88],[118,128],[-16,44]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .4}s">${etoile(x, y, 7, '#ffc62b')}</g>`).join('') },
  dragonor: dracon('#f2b705', '#b07d00', '#fff1c2', '#d8344f', '#fff', '#242a52', [[-30,58],[120,40],[132,130],[-22,130]].map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .4}s">${etoile(x, y, 8, '#ffe45c')}</g>`).join('') + P('M44 108l7-6 7 6-7 9z', '#8fe3ff')),
};
// La monture seule, pour la boutique.
const dessinMonture = v => { const m = MONTURES[v]; return m ? (m.d?.() || '') + (m.c?.() || '') + (m.f?.() || '') : ''; };
// Les jambes du cavalier, de part et d’autre de la monture.
function cavalier(m, r) {
  const y = m.y, l = r.large + 1, bas = (d, c) => c ? boudin(d, c, l) : trait(d, ENCRE, 7);
  const pied = (x, py) => `<g transform="translate(0 ${py - 117})">${r.pied(x)}</g>`;
  if (m.jambes === 'califourchon') return bas(`M56 ${y - 7}Q26 ${y - 3} 41 ${y + 21}`, r.jambe) + pied(36, y + 23) + trait(`M30 ${y + 24}q6 9 15 0`, '#c3c9dd', 3);
  if (m.jambes === 'assis') return bas(`M56 ${y - 6}Q26 ${y - 4} 30 ${y + 18}`, r.jambe) + pied(26, y + 20);
  return '';
}

// Les effets tournent autour du personnage.
const semis = [[2,12],[96,6],[-6,58],[108,52],[6,98],[98,104],[22,-6],[82,32]];
const notes = (x, y, c) => trait(`M${x + 4} ${y}v-14l9-3`, c, 3) + rond(x, y + 1, 4.5, c);
const AURAS = {
  carnaval:   () => semis.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 47})"><rect x="-3" y="-6" width="6" height="12" rx="1.5" fill="${['#f0533a', '#ffc62b', '#2fbf7a', '#3f8cff', '#ff6fae'][i % 5]}"/></g>`),
  papillons:  () => semis.map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(${i % 2 ? .8 : 1.1})"><path d="M0 0Q-11-12-9 0T0 2Q9 12 9 0T0 0z" fill="${['#ff8fc4', '#8fd3ff', '#ffc62b'][i % 3]}" stroke="${ENCRE}" stroke-width="1.4"/><path d="M0-5v10" stroke="${ENCRE}" stroke-width="2" stroke-linecap="round"/></g>`),
  blizzard:   () => semis.map(([x, y], i) => i % 2 ? rond(x, y, 3.5, '#bfe6ff') : trait(`M${x - 8} ${y}h16M${x - 4} ${y - 7}l8 14M${x + 4} ${y - 7}l-8 14`, '#3f8cff', 2.4)),
  or:         () => semis.map(([x, y], i) => etoile(x, y, i % 2 ? 6 : 9, i % 3 ? '#f2b705' : '#ffc62b')),
  etincelles: () => semis.map(([x, y], i) => etoile(x, y, i % 2 ? 5 : 8, i % 3 ? '#ffc62b' : '#8fe3ff')),
  coeurs:     () => semis.map(([x, y], i) => `<path d="M0 6C-11-2-6-10 0-4C6-10 11-2 0 6z" fill="${i % 2 ? '#ff6fae' : '#f0533a'}" transform="translate(${x} ${y}) scale(${i % 3 ? .9 : 1.2})"/>`),
  bulles:     () => semis.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 5 : 8}" fill="#8fd3ff55" stroke="#3f8cff" stroke-width="1.800"/>` + rond(x - 2, y - 2, 1.4, '#fff')),
  notes:      () => semis.map(([x, y], i) => notes(x, y, ['#2a3bd6', '#f0533a', '#17a673'][i % 3])),
  flammes:    () => semis.map(([x, y], i) => `<path d="M0-11C7-3 7 6 0 7S-7-3 0-11z" fill="#f0533a" transform="translate(${x} ${y})"/><path d="M0-4C3 0 3 5 0 5S-3 0 0-4z" fill="#ffc62b" transform="translate(${x} ${y})"/>`),
  neige:      () => semis.map(([x, y], i) => trait(`M${x - 6} ${y}h12M${x - 3} ${y - 5}l6 10M${x + 3} ${y - 5}l-6 10`, '#7fb8ff', 2)),
  arcenciel:  () => ['#f0533a', '#ffc62b', '#2fbf7a', '#3f8cff', '#8566f2'].map((c, i) => `<path d="M${-6 + i * 6} 92V56a${56 - i * 6} ${64 - i * 6} 0 0 1 ${112 - i * 12} 0v36" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".85"/>`),
};

// Chaque monture a son cadrage pour remplir sa petite image.
const CADRAGES = { montgolfiere:'-22 -48 148 202', coccinelle:'-30 82 140 74', luge:'-26 96 160 60', skate:'-18 88 136 62', trottinette:'-14 54 126 96', canard:'-34 56 148 104', tortue:'-30 78 146 80', nuage:'-18 84 140 72', balai:'-24 62 166 76', tapis:'-20 98 142 56', ovni:'-16 92 134 82',
  cheval:'-38 32 164 144', licorne:'-44 34 168 142', loup:'-50 46 180 110', moto:'-24 74 178 84', baleine:'-40 56 176 108', fusee:'-28 68 176 92', dragon:'-66 26 208 130', phenix:'-52 26 208 140', dragonor:'-66 26 210 136' };
// ---------- Les créatures : de nouvelles têtes, et un corps à chacune ----------
const museau = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const gueule = museau(32, 41, 11, 8, '#fff4e3') + museau(32, 37, 4, 2.8, ENCRE) + trait('M32 39v3q-3 4-7 1M32 42q3 4 7 1', ENCRE, 2);
const rondo = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ENCRE}" stroke-width="3"/>`;
Object.assign(AVATARS, {
  chien:   () => tete('#d99a5b') + forme('M14 16Q-2 14 1 40q8 6 14-8zM50 16q16-2 13 24-8 6-14-8z', '#8a5a32') + museau(41, 28, 8, 9, '#8a5a32') + yeux() + gueule + forme('M29 45h6v5q-3 4-6 0z', '#ff6f8a'),
  lapin:   () => forme('M17 22Q6-12 17-10t9 28zM47 22q11-34 0-32t-9 28z', '#d7cbe8') + trait('M17 13L14-2M47 13l3-15', '#ff9fc0', 5) + tete('#d7cbe8') + yeux() + gueule + forme('M29 45h6v6h-6z', '#fff') + joues,
  ours:    () => rondo(13, 16, 9, '#a5683d') + rondo(51, 16, 9, '#a5683d') + rond(13, 16, 4, '#e8b98a') + rond(51, 16, 4, '#e8b98a') + tete('#a5683d') + yeux() + gueule,
  cochon:  () => forme('M13 25L9 8l18 7zM51 25l4-17-18 7z', '#ff9fb5') + tete('#ff9fb5') + yeux() + museau(32, 40, 10, 7, '#f57795') + museau(28, 40, 2, 3, ENCRE) + museau(36, 40, 2, 3, ENCRE) + trait('M27 50q5 3 10 0') + joues,
  koala:   () => rondo(9, 22, 12, '#a3a9c2') + rondo(55, 22, 12, '#a3a9c2') + rond(9, 22, 6, '#f4f6ff') + rond(55, 22, 6, '#f4f6ff') + tete('#a3a9c2') + yeux(30) + museau(32, 39, 6.5, 8.5, ENCRE) + rond(30, 35, 1.8, '#fff') + trait('M27 51q5 3 10 0'),
  singe:   () => rondo(9, 34, 8, '#8b5a3c') + rondo(55, 34, 8, '#8b5a3c') + rond(9, 34, 4, '#f4cfa6') + rond(55, 34, 4, '#f4cfa6') + tete('#8b5a3c') + museau(24, 30, 10, 11, '#f4cfa6') + museau(40, 30, 10, 11, '#f4cfa6') + museau(32, 43, 15, 11, '#f4cfa6') + yeux(30) + rond(29, 38, 1.4, ENCRE) + rond(35, 38, 1.4, ENCRE) + trait('M23 44q9 9 18 0'),
  vache:   () => forme('M17 17Q8 10 10 0q8 4 14 11zM47 17q9-7 7-17-8 4-14 11z', '#f2d58a') + forme('M13 26Q-4 20 0 34q6 6 14 1zM51 26q17-6 13 8-6 6-14 1z', '#f4f6ff') + tete('#f4f6ff') + museau(19, 23, 9, 8, ENCRE) + yeux() + museau(32, 43, 13, 9, '#ffb3c4') + museau(27, 42, 2, 2.5, ENCRE) + museau(37, 42, 2, 2.5, ENCRE) + trait('M28 49q4 2 8 0'),
  tigre:   () => rondo(13, 15, 8, '#f79a2e') + rondo(51, 15, 8, '#f79a2e') + tete('#f79a2e') + trait('M32 12v8M24 14l2 6M40 14l-2 6M10 30l9 2M10 38l8-1M54 30l-9 2M54 38l-8-1', ENCRE, 3) + yeux() + gueule,
  lion:    () => Array.from({ length:12 }, (_, i) => rondo(+(32 + 25 * Math.cos(i / 6 * Math.PI)).toFixed(1), +(34 + 25 * Math.sin(i / 6 * Math.PI)).toFixed(1), 9, '#c2661f')).join('') + tete('#ffbf4d') + yeux() + gueule,
  axolotl: () => trait('M11 24L-2 14M9 34L-6 32M12 43L0 51M53 24l13-10M55 34l15-2M52 43l12 8', '#e0559a', 5.5) + tete('#ffb3d0') + rond(21, 30, 4, ENCRE) + rond(43, 30, 4, ENCRE) + rond(22.4, 28.6, 1.3, '#fff') + rond(44.4, 28.6, 1.3, '#fff') + trait('M22 39q10 9 20 0') + joues,
  monstre: () => forme('M16 19L8 1l18 10zM48 19l8-18-18 10z', '#fff1c2') + tete('#35b8c9') + rondo(32, 27, 11, '#fff') + rond(32, 28, 5, ENCRE) + rond(34, 26, 1.8, '#fff') + forme('M19 42q13 14 26 0z', ENCRE) + `<path d="M23 42.500l3 5 3-5zM35 42.500l3 5 3-5z" fill="#fff"/>`,
  alien:   () => trait('M22 14L17 0M42 14l5-14') + rondo(17, 0, 4.500, '#ff6fae') + rondo(47, 0, 4.500, '#ff6fae') + tete('#8ee05a') + museau(22, 30, 7, 10, ENCRE) + museau(42, 30, 7, 10, ENCRE) + rond(24, 26, 2.4, '#fff') + rond(44, 26, 2.4, '#fff') + trait('M27 46q5 3 10 0'),
  spectre: () => tete('#dfe6ff') + museau(24, 29, 4.500, 7, ENCRE) + museau(40, 29, 4.500, 7, ENCRE) + rond(25.500, 26, 1.600, '#fff') + rond(41.500, 26, 1.600, '#fff') + museau(32, 43, 5, 6, ENCRE) + joues,
  cactus:  () => tete('#3fae62') + trait('M17 20v5M47 18v5M10 36h5M49 40h5M20 50l2-4M44 50l-2-4M32 14v5', '#d9f7a8', 2) + yeux(31) + sourire + joues + [0, 72, 144, 216, 288].map(a => `<ellipse cx="44" cy="6" rx="4" ry="6" fill="#ff6fae" stroke="${ENCRE}" stroke-width="1.800" transform="rotate(${a} 44 12)"/>`).join('') + rond(44, 12, 3.500, '#ffe45c'),
  trex:    () => forme('M20 14l5-12 7 10 7-10 5 12z', '#ff8a3d') + tete('#5fbf4a') + yeux(27) + museau(32, 42, 17, 10, '#8fd96f') + rond(25, 38, 1.600, ENCRE) + rond(39, 38, 1.600, ENCRE) + trait('M19 45q13 6 26 0') + `<path d="M23 46.500l2.500 4 2.500-3.200zM36 47.500l2.500 3 2.500-4z" fill="#fff"/>`,
});

// Queues et ailes, derrière le corps.
const queue = {
  touffe:  (c, bout = '#fff') => boudin('M62 88q24 2 24-24', c, 13) + trait('M86 70v-6', bout, 11),
  fine:    c => boudin('M62 90q22 6 22-14t10-18', c, 6),
  pompon:  () => C_(68, 90, 9, '#fff'),
  tire:    c => trait('M62 89q18 4 16-8t-9-4 4 12 14-2', ENCRE, 6) + trait('M62 89q18 4 16-8t-9-4 4 12 14-2', c, 2.500),
  queueDe: (c, t) => boudin('M62 90q22 4 24 22', c, 11) + (t ? C_(87, 112, 7, t) : ''),
};
const ailes = c => P('M38 68Q4 40 6 70q9-4 11 6 8-3 10 6 6-4 11 0zM62 68q34-28 32 2-9-4-11 6-8-3-10 6-6-4-11 0z', c);
// c : pelage ; v : ventre ; p : pattes ; q : queue et ailes ; bas : autre chose que des jambes.
const CORPS = {
  chat:      { c:'#8f93b8', v:'#e7e8f5', p:'#6d7199', q:c => queue.fine(c) },
  renard:    { c:'#f98b2f', v:'#fff', p:'#3a2a20', q:c => queue.touffe(c) },
  chien:     { c:'#d99a5b', v:'#fbe7cb', p:'#8a5a32', q:c => queue.fine(c) },
  lapin:     { c:'#d7cbe8', v:'#fff', p:'#fff', q:() => queue.pompon() },
  ours:      { c:'#a5683d', v:'#e8b98a', p:'#6f4225', q:c => C_(66, 89, 7, c) },
  cochon:    { c:'#ff9fb5', v:'#ffd0dc', p:'#f57795', q:c => queue.tire(c) },
  koala:     { c:'#a3a9c2', v:'#f4f6ff', p:'#747a96' },
  singe:     { c:'#8b5a3c', v:'#f4cfa6', p:'#f4cfa6', q:c => queue.tire(c) },
  vache:     { c:'#f4f6ff', v:'#ffb3c4', p:'#2b2733', q:c => queue.queueDe(c, '#2b2733'), taches:1 },
  tigre:     { c:'#f79a2e', v:'#fff4e3', p:'#c2661f', q:c => queue.queueDe(c) + trait('M76 92l3 8M83 100l-7 4', ENCRE, 3), rayures:1 },
  lion:      { c:'#ffbf4d', v:'#ffe2a6', p:'#e09a2a', q:c => queue.queueDe(c, '#c2661f') },
  panda:     { c:'#2b2d52', v:'#fff', p:'#1b1d38' },
  pingouin:  { c:'#3b4272', v:'#fff', p:'#ffa41c' },
  grenouille:{ c:'#57c84d', v:'#d9f7a8', p:'#3aa832' },
  serpent:   { c:'#35c46a', v:'#a9e8bd', p:'#35c46a', bas:'serpent' },
  hibou:     { c:'#a8693a', v:'#f3d3ae', p:'#ffc62b', q:() => ailes('#8a5228'), plumes:1 },
  dragon:    { c:'#8566f2', v:'#d6c9ff', p:'#5b3fb8', q:c => ailes('#b9a5ff') + queue.queueDe(c, '#ffc62b') },
  trex:      { c:'#5fbf4a', v:'#d9f7a8', p:'#3f8f30', q:c => boudin('M62 90Q88 96 92 118', c, 14) },
  poulpe:    { c:'#e0559a', v:'#ffb3d5', p:'#e0559a', bas:'tentacules' },
  axolotl:   { c:'#ffb3d0', v:'#ffe0ec', p:'#f28ab5', q:c => queue.queueDe(c) },
  monstre:   { c:'#35b8c9', v:'#a8ecf2', p:'#1f8a98', q:c => queue.queueDe(c, '#ffc62b') },
  alien:     { c:'#8ee05a', v:'#d6ffb8', p:'#5fb832' },
  spectre:   { c:'#dfe6ff', v:'#fff', p:'#dfe6ff', bas:'spectre' },
  cactus:    { c:'#3fae62', v:'#5cc87c', p:'#c9743f', plumes:0, pot:1 },
  fraise:    { c:'#f0533a', v:'#ff7a62', p:'#17a673', graines:1 },
  licorne:   { c:'#f4f6ff', v:'#ffd9ec', p:'#ffc62b', q:() => boudin('M62 88q24 0 22 28', '#ff8fc4', 10) + trait('M66 92q14 6 14 22', '#8566f2', 5) },
  fee:       { c:'#ff8fc4', v:'#ffd0e6', p:'#e0559a', q:() => ailes('#bfe6ff') },
  fusee:     { c:'#3f8cff', v:'#dff0ff', p:'#f0533a' },
};
// Une autre couleur de pelage que celle de naissance.
const PELAGES = { nuit:'#5468e8', rose:'#ff86bd', menthe:'#3fd3a2', violet:'#a06cf0', tomate:'#ff6448', neige:'#eaf4ff', ombre:'#565b7e', or:'#f4b90a' };
const recolorable = a => !!CORPS[a] && !['panda','licorne','vache','spectre','zo_or'].includes(a);
function ventre(c, poil) {
  return P(TORSE, poil) + `<ellipse cx="50" cy="78" rx="11" ry="13" fill="${c.v}"/>` +
    (c.taches ? museau(40, 67, 5, 6, ENCRE) + museau(61, 85, 6, 5, ENCRE) : '') +
    (c.rayures ? trait('M34 70l7 2M33 80l7 1M66 70l-7 2M67 80l-7 1', ENCRE, 3) : '') +
    (c.plumes ? trait('M44 74l3 3 3-3M50 74l3 3 3-3M47 83l3 3 3-3', '#c98f5c', 2) : '') +
    (c.graines ? [[40,66],[60,68],[44,80],[58,82],[50,73]].map(([x, y]) => museau(x, y, 1.4, 2.2, '#ffd9b0')).join('') : '');
}
const BASSINS = {
  tentacules: k => ['M40 88q-4 16-20 20', 'M46 90q0 22-12 30', 'M54 90q0 22 12 30', 'M60 88q4 16 20 20'].map(d => boudin(d, k, 8)).join(''),
  spectre:    k => P('M31 88h38q2 18 14 30-10 2-15-6-3 14-13 6-6 10-13 0-4 4-10 2 6-14-1-32z', k),
  serpent:    k => E_(50, 112, 30, 10, k) + E_(52, 101, 21, 9, k) + boudin('M76 114q14 0 14-12', k, 7) + trait('M30 112h40M38 102h28', '#a9e8bd', 2.500),
};

// La patate : un seul corps tout rond, le visage dessus. Les habits en épousent la forme.
const PATATE = 'M50 11C68 11 76 24 77 40C79 53 87 62 87 77C87 94 70 103 50 103S13 94 13 77C13 62 21 53 23 40C24 24 32 11 50 11Z';
AVATARS.patate = p => `<path d="M32 9c14 0 19 9 20 18 1 8 7 13 7 22 0 12-12 17-27 17S5 61 5 49c0-9 6-14 7-22 1-9 6-18 20-18z" fill="#d9a35f" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/>` +
  rond(15, 46, 1.8, '#a8713a') + rond(50, 52, 2.2, '#a8713a') + rond(44, 15, 1.6, '#a8713a') + trogne(p);
CORPS.patate = { c:'#d9a35f', p:'#8a5a32', boule:1, visage:() => rond(27, 22, 1.8, '#a8713a') + rond(72, 54, 2.4, '#a8713a') + rond(25, 68, 1.8, '#a8713a') + rond(68, 90, 2, '#a8713a') };
// Zo, le personnage de base : un jeton sur deux jambes fines.
CORPS.zo = { c:'#ffc62b', p:'#f0533a', boule:1, jeton:1, strie:'#e0a200', eclats:() => '' };
CORPS.zo_or = { c:'#f2b705', p:'#c98f00', boule:1, jeton:1, strie:'#fff0a8', eclats:() => etoile(52, 16, 7, '#fff') + etoile(10, 46, 5, '#fff') };
let numero = 0;
const enGrand = d => `<g transform="translate(50 40) scale(1.3) translate(-50 -37)">${d}</g>`;   // le visage, bien lisible sur la patate
// Les habits de Zo : un vrai vêtement qui dépasse du jeton, avec col, poches et boutons.
const HAUT = 'M21 61Q50 75 79 61L84 82Q50 94 16 82Z';
const drap = (c, d = HAUT) => P(d, c) + `<path d="M18 80Q50 90 82 80l2 2Q50 94 16 82z" fill="#000" opacity=".14"/>`;
const boutons = (y0, c) => [y0, y0 + 7].map(y => C_(50, y, 2.2, c)).join('');
const col = (c, f = c) => P('M38 65l12 10-12 2-6-9z', f) + P('M62 65l-12 10 12 2 6-9z', c);
const HABITS = {
  base:    () => drap('#2a3bd6') + trait('M26 70q24 11 48 0', '#8fb4ff', 2) + C_(50, 79, 6.5, '#ffc62b') + P('M48 75.5l6 3.5-6 3.5z', ENCRE),
  marin:   () => drap('#fff') + trait('M22 72q28 12 56 0M20 79q30 12 60 0M19 85q31 10 62 0', '#2a3bd6', 3) + P('M30 65l20 13 20-13 3 7-23 15-23-15z', '#2a3bd6') + trait('M31 69l19 13 19-13', '#fff', 1.6) + P('M46 79h8l3 9-7-4-7 4z', '#f0533a'),
  sweat:   () => drap('#f0533a') + P('M24 62q26 22 52 0l-4 9q-22 17-44 0z', '#d63f27') + trait('M43 75v10M57 75v10', '#fff', 2.2) + C_(43, 86, 1.8, '#fff') + C_(57, 86, 1.8, '#fff') + P('M34 82h32l4 8q-20 6-40 0z', '#d63f27') + etoile(50, 80, 4, '#ffc62b'),
  maillot: () => drap('#17a673') + P('M44 68h12v21H44z', '#fff') + nb('10', 50, 84, 11) + trait('M24 72l8 16M76 72l-8 16', '#fff', 3) + trait('M36 66q14 8 28 0', '#ffc62b', 3.5),
  pyjama:  () => drap('#4b3fa8') + etoile(30, 77, 4.5, '#ffe45c') + etoile(69, 80, 5.5, '#ffe45c') + etoile(62, 71, 3, '#fff') + etoile(36, 85, 3, '#fff') + trait('M50 69v21', '#8f86e0', 1.8) + boutons(74, '#fff') + col('#8f86e0'),
  costume: () => drap('#242a52') + P('M39 66l11 22 11-22-11 5z', '#fff') + P('M50 71l-3.5 4 3.5 13 3.5-13z', '#f0533a') + trait('M39 66l-7 8 8 2 10 13M61 66l7 8-8 2-10 13', '#6b72a8', 2) + P('M66 78l8-2v5l-8 2z', '#fff') + C_(30, 80, 2.4, '#ffc62b'),
  armure:  () => drap('#c3c9dd') + trait('M50 68v22M22 80q28 12 56 0', '#8b91ad', 2.5) + P('M41 71h18v7q-2 8-9 11-7-3-9-11z', '#2a3bd6') + etoile(50, 78, 5, '#ffc62b') + P('M12 66q2-12 16-8l-3 12z', '#9aa1bd') + P('M88 66q-2-12-16-8l3 12z', '#9aa1bd') + [27, 73].map(x => rond(x, 84, 2, '#6f7694')).join(''),
  cape:    () => drap('#2a3bd6') + P('M50 68l12 9-12 14-12-14z', '#ffc62b') + nb('P', 50, 82, 10, '#f0533a') + P('M18 80h64l1 5q-33 11-66 0z', '#f0533a') + C_(24, 63, 4, '#ffc62b') + C_(76, 63, 4, '#ffc62b'),
  robe:    () => drap('#ff6fae', 'M22 62Q50 76 78 62L92 96q-10 7-21 1-10 8-21 2-11 6-21-2-11 6-21-1z') + P('M19 76q31 13 62 0v6q-31 13-62 0z', '#fff') + P('M50 85l-9-4v9zM50 85l9-4v9z', '#d8344f') + C_(50, 85, 3, '#d8344f') + [[26,90],[38,94],[62,94],[74,90],[50,95]].map(([x, y]) => C_(x, y, 2.4, '#ffe45c')).join(''),
  blouson: () => drap('#4b6cb7') + P('M40 66q10 6 20 0l-2 24H42z', '#fff') + etoile(50, 79, 5, '#f0533a') + col('#3a579b') + trait('M41 69l1 20M59 69l-1 20', '#ffc62b', 1.6) + P('M24 76h11v8H24zM65 76h11v8H65z', '#3a579b'),
  kimono:  () => drap('#d8344f') + trait('M31 66l27 24M69 66L48 80', '#fff', 6) + P('M19 80q31 11 62 0v7q-31 11-62 0z', '#242a52') + P('M45 83h10v8H45zM47 90l-5 12h6zM53 90l5 12h-6z', '#242a52') + etoile(67, 74, 4, '#ffe45c') + etoile(28, 75, 3, '#ffe45c'),
  hawai:   () => drap('#16b3c4') + [[28,76],[68,74],[37,85],[64,86],[76,81]].map(([x, y]) => etoile(x, y, 6, '#ff8fc4') + rond(x, y, 1.8, '#ffe45c')).join('') + col('#fff') + boutons(78, '#fff'),
};
// Les skins légendaires : le corps change de matière, les ailes battent, des éclats tournent autour.
const eclats = (pts, f) => pts.map(([x, y], i) => `<g class="eclat" style="animation-delay:${-i * .35}s">${f(x, y, i)}</g>`).join('');
const AUTOUR = [[2,20],[98,12],[-4,70],[104,64],[10,108],[94,104],[30,-10],[76,-6]];
const grandesAiles = d => `<g class="aile">${d}<g transform="translate(100 0) scale(-1 1)">${d}</g></g>`;
Object.assign(COSTUMES, {
  solaire: { leg:1, m:'#f98b2f', j:'#d63f27', p:'#ffc62b', corps:['#ffd84a','#f98b2f'],
    dos:() => grandesAiles(P('M38 76Q4 74-16 10q14 12 20 6-4 14 12 18-8 8 8 16-4 8 16 12z', '#f0533a') + P('M36 70Q12 62-4 28q10 8 14 6-2 10 10 14-4 6 10 10z', '#ffc62b') + P('M34 64Q20 56 10 40q8 4 10 4 0 8 12 12z', '#fff1c2')),
    torse:() => P(TORSE, '#f98b2f') + P('M50 62q14 12 8 22-2-6-6-6 2 10-6 14-12-6-6-18 2 6 6 6-6-8 4-18z', '#ffe45c') + trait('M36 60q14 10 28 0', '#d63f27', 4),
    tete:() => P('M34 16Q26 0 40-12q-4 12 4 14Q40-12 54-22q-4 14 4 16 8-4 8-12 10 16-2 32-14-8-30 2z', '#f0533a') + P('M40 15q-4-10 4-16 0 8 6 8-2-10 8-14-2 10 4 12 4 0 5-5 2 10-5 17-11-6-22-2z', '#ffc62b') + P('M45 17l5-7 5 7-5 7z', '#8fe3ff'),
    devant:() => eclats(AUTOUR, (x, y, i) => `<path d="M${x} ${y - 9}c6 7 6 14 0 15s-6-8 0-15z" fill="${i % 2 ? '#ffc62b' : '#f0533a'}"/>`) },
  galaxie: { leg:1, m:'#3b2a8c', j:'#2a1f66', p:'#8566f2', corps:['#4b3fc0','#8fe3ff'],
    dos:() => `<g class="aile"><ellipse cx="50" cy="66" rx="66" ry="17" fill="none" stroke="#8fe3ff" stroke-width="4" transform="rotate(-14 50 66)"/></g>` + C_(-10, 84, 8, '#ff8fc4') + C_(110, 46, 11, '#ffc62b') + trait('M96 50q14 4 30-12', '#f98b2f', 3),
    torse:() => P(TORSE, '#3b2a8c') + [[40,68],[58,74],[45,84],[62,88],[52,64]].map(([x, y], i) => etoile(x, y, i % 2 ? 3 : 5, i % 2 ? '#8fe3ff' : '#fff')).join('') + trait('M36 82q14-16 30-10', '#ff8fc4', 2.5),
    tete:() => etoile(32, 24, 5, '#fff') + etoile(70, 52, 4, '#8fe3ff') + etoile(28, 50, 3, '#ffc62b') + etoile(66, 22, 3, '#ff8fc4') + P('M28 16q22-16 44 0-22-8-44 0z', '#8fe3ff') + [[30,10],[50,0],[70,10]].map(([x, y]) => trait(`M${x} ${y + 8}V${y}`) + etoile(x, y - 2, 6, '#ffe45c')).join(''),
    devant:() => eclats(AUTOUR, (x, y, i) => etoile(x, y, i % 2 ? 4 : 7, ['#fff', '#8fe3ff', '#ff8fc4'][i % 3]) + rond(x + 7, y + 6, 1.6, '#8566f2')) },
  givre: { leg:1, m:'#8fd3ff', j:'#5e86b5', p:'#dff2ff', corps:['#dff4ff','#7fb8ff'],
    dos:() => grandesAiles(P('M38 74L-8 64l18-6-26-24 30 8-12-28 24 22 2-22 10 30z', '#bfe6ff') + trait('M32 66L-4 42M30 60L14 24M30 70L-2 64', '#fff', 2.5)),
    torse:() => P(TORSE, '#8fd3ff') + P('M50 62l10 12-10 18-10-18z', '#dff2ff') + trait('M50 68v18M43 72l14 10M57 72L43 82', '#3f8cff', 2) + P('M34 58l8 10 8-8 8 8 8-10-16 4z', '#fff'),
    tete:() => P('M28 20L24-4l13 12 3-24 10 22 10-22 3 24L76-4l-4 24q-22-9-44 0z', '#bfe6ff') + P('M28 20q22-9 44 0l-1 6q-21-8-42 0z', '#7fb8ff') + P('M46 14l4-8 4 8-4 7z', '#fff') + trait('M32 8l3 8M50-8v14', '#fff', 2),
    devant:() => eclats(AUTOUR, (x, y) => trait(`M${x - 6} ${y}h12M${x - 3} ${y - 5}l6 10M${x + 3} ${y - 5}l-6 10`, '#3f8cff', 2.2)) },
  cyber: { leg:1, m:'#1d2466', j:'#242a52', p:'#2fe6ff', corps:['#2b2f55','#2fe6ff'],
    dos:() => grandesAiles(P('M40 62L0 34l-20 6 16 10-22 6 26 8-16 12 56 0z', '#242a52') + trait('M34 62L4 42M32 68L-10 56M32 74l-30 6', '#2fe6ff', 3)),
    torse:() => P(TORSE, '#1d2466') + trait('M40 62v10l8 6v14M60 62v10l-8 6', '#2fe6ff', 2.5) + C_(50, 76, 6, '#ff3fa4') + rond(50, 76, 2.5, '#fff') + trait('M34 86h10M56 86h10', '#5df0a0', 2.5),
    tete:() => P('M27 28q23-7 46 0l-3 14q-20 7-40 0z', '#0b1030') + `<g class="eclat">${trait('M34 35h10M56 35h10', '#2fe6ff', 4.5)}</g>` + trait('M45 46h10', '#2fe6ff', 2.5) + P('M21 26h8v20h-8zM71 26h8v20h-8z', '#ff3fa4') + trait('M75 26l8-24', '#2fe6ff', 3) + C_(83, 0, 4, '#5df0a0'),
    devant:() => eclats(AUTOUR, (x, y, i) => `<path d="M${x - 4} ${y - 4}h8v8h-8z" fill="${['#2fe6ff', '#ff3fa4', '#5df0a0'][i % 3]}" transform="rotate(${i * 20} ${x} ${y})"/>`) },
  ombre: { leg:1, m:'#242038', j:'#1a1630', p:'#8566f2', corps:['#2e2850','#8566f2'],
    dos:() => grandesAiles(P('M40 72Q20 30-24 22q10 10 8 18 14-2 14 14 14-4 12 12 14-2 12 14l18 6z', '#4b2f7a') + trait('M36 68Q14 38-18 26M30 60L8 56M32 68l-12 2', '#8566f2', 2.5)) + P('M32 60Q6 86 4 112l14-8 8 10 12-10 12 12 12-12 12 10 8-10 14 8q-2-26-28-52z', '#242038'),
    torse:() => P(TORSE, '#242038') + P('M50 64l9 11-9 13-9-13z', '#8566f2') + rond(50, 75, 3, '#ff6fae') + trait('M36 60l12 12M64 60L52 72', '#4b2f7a', 3),
    tete:() => P('M30 20Q10 6 14-18q4 18 24 22zM70 20q20-14 16-38-4 18-24 22z', '#4b2f7a') + `<g class="eclat"><path d="M34 30l14 4-2 6q-8 2-12-10zM66 30l-14 4 2 6q8 2 12-10z" fill="#ff3fa4"/></g>`,
    devant:() => eclats(AUTOUR, (x, y, i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 6}" fill="#8566f2" opacity=".75"/>` + rond(x, y, 1.8, '#fff')) },
});
// ---------- La tenue du Créateur : un seul joueur la possède ----------
const ROUGE = '#e3172f', NOIR = '#1c1830', OR = '#ffc62b';
const piece = (x, y, r) => C_(x, y, r, OR) + trait(`M${x - r * .28} ${y - r * .45}l${r * .75} ${r * .45}-${r * .75} ${r * .45}z`, ENCRE, Math.max(1.4, r * .2));   // un jeton frappé du triangle « jouer »
// Un dégradé à son nom propre : plusieurs dessins peuvent cohabiter sur la même page.
const teinte = (...c) => { const id = 'cr' + (++numero); return { def:`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`, f:`url(#${id})` }; };
const teintes = () => ({ or:teinte('#fff3b0', '#ffc62b', '#c98a00'), rouge:teinte('#ff5468', '#e3172f', '#8f0a1e'), noir:teinte('#453d6b', '#1c1830', '#0e0b1c'), blanc:teinte('#ffffff', '#e4e7f7') });
const defs = t => `<defs>${Object.values(t).map(x => x.def).join('')}</defs>`;
const lueur = (d, l = 2, o = .7) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${l}" stroke-linecap="round" opacity="${o}"/>`;
const eclair4 = (x, y, r, f) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${f}" stroke="${ENCRE}" stroke-width="1.200"/>`;
const ENSEIGNES = {
  coeur:   f => `<path d="M0 6C-11-2-6-10 0-4C6-10 11-2 0 6z" fill="${f}"/>`,
  pique:   f => `<path d="M0-8C11 0 8 8 1 4l3 5h-8l3-5C-8 8-11 0 0-8z" fill="${f}"/>`,
  carreau: f => `<path d="M0-8Q3-3 6 0Q3 3 0 8Q-3 3-6 0Q-3-3 0-8z" fill="${f}"/>`,
  trefle:  f => `<g fill="${f}"><circle cy="-4" r="3.600"/><circle cx="-4" cy="2" r="3.600"/><circle cx="4" cy="2" r="3.600"/><path d="M-1 1h2l2 8h-6z"/></g>`,
};
const enseigne = (n, x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">${ENSEIGNES[n](f)}</g>`;
// Le King : ailes qui battent, cape qui ondule, grande couronne, sceptre et trésors en orbite.
const sansMouvement = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const plume = (l, c, bout) => `<path d="M0 0C10-7 ${l * .7}-9 ${l} 0C${l * .7} 9 10 7 0 0z" fill="${c}" stroke="${ENCRE}" stroke-width="2.200" stroke-linejoin="round"/><path d="M${l * .62}-6.200Q${l * .88}-5 ${l} 0Q${l * .88} 5 ${l * .62} 6.200Q${l * .74} 0 ${l * .62}-6.200z" fill="${bout}"/><path d="M6 0H${l * .6}" stroke="${bout}" stroke-width="1" opacity=".7"/>`;
// Les plumes partent de l'épaule (0 0) : l'aile entière pivote autour de ce point.
const aileRoyale = t => [[[-142, 70], [-156, 82], [-170, 88], [175, 82], [160, 70], [146, 54]], [[-128, 58], [-150, 64], [-172, 62], [166, 50]], [[-136, 36], [-164, 40], [172, 32]]]
  .map((rang, i) => rang.map(([a, l]) => `<g transform="rotate(${a})">${plume(l, i === 1 ? t.rouge.f : t.noir.f, t.or.f)}</g>`).join('')).join('');
const couronnette = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 6L-11-6-5-1 0-9 5-1 11-6 9 6z" fill="${f}" stroke="${ENCRE}" stroke-width="1.800" stroke-linejoin="round"/>`;
const joyau = (x, y, f) => P(`M${x} ${y - 8}l7 8-7 9-7-9z`, f) + lueur(`M${x - 3} ${y - 1}l3-4`, 1.300, .9);
// Trésors qui tournent autour de la taille, sans jamais passer devant le visage.
const orbite = () => {
  const tour = 'M-36 98C-36 108 2 114 50 114S136 108 136 98 98 86 50 86-36 88-36 98z';
  const pieces = [() => couronnette(0, 0, 1, OR), () => joyau(0, 0, '#ff5468'), () => couronnette(0, 0, 1, OR), () => joyau(0, 0, '#2fe6ff')];
  return pieces.map((f, i) => sansMouvement() ? '' : `<g>${f()}<animateMotion dur="9s" begin="${-i * 2.250}s" repeatCount="indefinite" path="${tour}"/></g>`).join('');
};
Object.assign(COSTUMES, {
  createur: { leg:1, boite:'-52 -46 204 174', grand:'-52 -46 204 232', m:'#d3132b', j:NOIR, p:OR, corps:[OR, '#e0a200'],
    dos:() => {
      const t = teintes();
      return defs(t) + `<circle cx="50" cy="50" r="74" fill="${OR}" opacity=".12"/><circle cx="50" cy="50" r="52" fill="#fff3b0" opacity=".30"/>`
        + '<g class="rayons">' + Array.from({ length:12 }, (_, i) => `<path d="M48 50l-7-88h18z" fill="${OR}" opacity=".20" transform="rotate(${i * 30} 50 50)"/>`).join('') + '</g>'
        + [1, -1].map(m => `<g transform="translate(${50 - m * 16} 68) scale(${m} 1)"><g class="vol-royal">${aileRoyale(t)}</g></g>`).join('')
        + '<g transform="translate(50 58)"><g class="cape">' + P('M-18 0Q-46 28-54 68q14-8 22 2 10-10 20 0 6-9 12 0 6-9 12 0 10-10 20 0 8-10 22-2Q46 28 18 0z', t.rouge.f)
        + P('M-55 66q14-8 22 2 10-10 20 0 6-9 12 0 6-9 12 0 10-10 20 0 8-10 23-2l2 9q-14-7-23 3-10-10-20 0-6-9-12 0-6-9-12 0-10-10-20 0-8-10-23-3z', t.blanc.f)
        + [-44, -22, 0, 22, 44].map(x => `<path d="M${x} 68l2.500 7h-5z" fill="${NOIR}"/>`).join('') + lueur('M-26 20Q-36 38-42 54', 2.500, .45) + trait('M-12 14Q-18 40-22 60M12 14q6 26 10 46', '#8f0a1e', 2.500) + '</g></g>';
    },
    torse:() => { const t = teintes(); return defs(t) + P(TORSE, t.rouge.f)
      + P('M50 62l-10 32h20z', t.noir.f) + trait('M42 61l-7 33M58 61l7 33', OR, 2.800)
      + P('M29 55q21 17 42 0l4 10q-25 20-50 0z', t.blanc.f) + [[35,66,-20],[43,71,-8],[57,71,8],[65,66,20]].map(([x, y, a]) => `<path d="M${x} ${y - 2.500}l1.800 5h-3.600z" fill="${NOIR}" transform="rotate(${a} ${x} ${y})"/>`).join('')
      + trait('M36 64q14 20 28 0', OR, 2.400) + C_(50, 80, 9, t.or.f) + couronnette(50, 81, .55, NOIR) + lueur('M44 78q2-4 7-4', 1.600, .9); },
    tete:() => { const t = teintes(); return defs(t) + `<g transform="translate(50 14) scale(.84) translate(-50 -14)"><g class="leve">`
      + P('M25 7L17-22q10 10 16 9Q38-18 39-31q9 9 11 18 2-9 11-18 1 13 6 18 6 1 16-9L75 7q-25-7-50 0z', t.or.f)
      + P('M33-6Q38-26 50-28t17 22q-17-6-34 0z', t.rouge.f) + trait('M50-28V-9M41-24q-3 8-2 16M59-24q3 8 2 16', OR, 2)
      + P('M24 6q26-9 52 0l-1 10q-25-8-50 0z', t.or.f) + [32, 41, 59, 68].map((x, i) => C_(x, 10 - (i === 1 || i === 2 ? 1.500 : 0), 2.800, i % 2 ? '#2fe6ff' : '#ff5468')).join('') + joyau(50, 8, t.rouge.f)
      + [[17, -24], [39, -33], [61, -33], [83, -24]].map(([x, y]) => C_(x, y, 3.800, t.blanc.f)).join('') + C_(50, -31, 4.500, t.or.f) + trait('M50-35v-8M46-40h8', ENCRE, 4.500) + trait('M50-35v-8M46-40h8', OR, 2)
      + lueur('M23-12l3 13', 2, .9) + [[28,-8],[72,-8],[50,-19]].map(([x, y], i) => `<g class="scintille" style="animation-delay:${-i * .6}s">${eclair4(x, y, 6, '#fff')}</g>`).join('') + '</g></g>'; },
    devant:() => { const t = teintes(); return defs(t)
      + '<g transform="translate(95 27) rotate(12)">' + P('M-3-30h6v74h-6z', t.or.f) + C_(0, 46, 4.500, t.or.f) + P('M-9-31q9 7 18 0l-2-6h-14z', t.or.f) + C_(0, -47, 11, t.rouge.f) + trait('M-11-47H11M0-58v22', OR, 2) + couronnette(0, -61, .8, OR) + lueur('M-6-50q1-5 6-6', 2, .9) + `<g class="scintille">${eclair4(7, -54, 9, '#fff')}</g>` + C_(0, 0, 6.500, OR) + '</g>'
      + orbite()
      + [[-36, 14, 9], [134, 10, 7], [-42, 98, 7], [140, 96, 9], [2, -30, 7], [108, -30, 9], [-14, 44, 5], [124, 50, 5]].map(([x, y, r], i) => `<g class="scintille" style="animation-delay:${-i * .45}s">${eclair4(x, y, r, i % 2 ? '#fff' : OR)}</g>`).join('')
      + (sansMouvement() ? '' : [[-24, 0], [14, 1.700], [84, 3.100], [122, .8], [-8, 2.400], [108, 4]].map(([x, d], i) => `<g transform="translate(${x} -40)"><g class="pluie-or" style="animation-delay:${-d}s">${i % 2 ? piece(0, 0, 4.500) : joyau(0, 0, OR)}</g></g>`).join('')); } },
});
// La Manette royale : une manette d'or géante qui crache des flammes, avec le nom sur sa bannière.
MONTURES.createur = { y:0, jambes:'debout', vole:1, face:1,
  d: () => { const t = teintes(); return defs(t) + `<ellipse cx="50" cy="180" rx="50" ry="5" fill="${NOIR}" opacity=".12"/>` + ['', 'translate(100 0) scale(-1 1)'].map(m => `<g transform="${m}"><g class="eclat"><path d="M-14 134Q-34 130-48 144q13-3 17 0-13 5-12 16 11-12 29-8z" fill="${t.rouge.f}" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/><path d="M-15 140q-13 0-21 9 12-3 21 2z" fill="${t.or.f}"/></g></g>`).join(''); },
  c: () => { const t = teintes(); return defs(t)
    + P('M14 119h72q27 0 35 21 9 26-5 33-14 6-31-17H15Q-2 179-16 173q-14-7-5-33 8-21 35-21z', t.or.f) + lueur('M-12 137q7-12 24-13h44', 3, .85)
    + P('M-6 135h7v-7h8v7h7v8h-7v7H1v-7h-7z', t.noir.f)
    + [[97,130,'#2fe6ff'],[107,139,ROUGE],[87,139,'#2fbf7a'],[97,148,'#8566f2']].map(([x, y, f]) => C_(x, y, 4.6, f) + rond(x - 1.4, y - 1.4, 1.2, '#fff')).join('')
    + [20, 80].map(x => C_(x, 136, 7, t.noir.f) + rond(x, 134.500, 3.200, '#6d66a0')).join('') + trait('M42 128h16', '#c98a00', 3); },
  f: () => { const t = teintes(); return defs(t)
    + P('M14 147l-14 3 7 9-7 10 18-3zM86 147l14 3-7 9 7 10-18-3z', '#8f0a1e') + P('M12 143q38-7 76 0v22q-38-7-76 0z', t.rouge.f) + trait('M17 147q33-5 66 0M17 162q33-5 66 0', OR, 1.4)
    + `<text x="51" y="155.500" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="13.500" letter-spacing="2" fill="#fff" stroke="${ENCRE}" stroke-width="2.600" paint-order="stroke">KIYATAA</text>`; } };
CADRAGES.createur = '-52 108 204 76';
// L'aura : les quatre couleurs du jeu de cartes et des jetons, en orbite autour.
AURAS.createur = () => [[-20,6,'coeur'],[118,12,'pique'],[-32,58,'jeton'],[130,66,'carreau'],[-24,108,'trefle'],[122,112,'jeton']].map(([x, y, n]) => n === 'jeton' ? piece(x, y, 8) : C_(x, y, 9.500, '#fff') + enseigne(n, x, y, .85, n === 'coeur' || n === 'carreau' ? ROUGE : NOIR));
CADRES.createur = () => anneau(NOIR) + anneau(ROUGE, 'stroke-dasharray="39.500 6.060"') + `<circle cx="32" cy="34" r="31.500" fill="none" stroke="${OR}" stroke-width="1.600"/><circle cx="32" cy="34" r="26.500" fill="none" stroke="${OR}" stroke-width="1.600"/>` + anneau('#fff', 'stroke-dasharray="14 168" stroke-linecap="round" class="tourne"') + `<path d="M20 9l-3-12 8 6 7-10 7 10 8-6-3 12z" fill="${OR}" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>` + rond(32, 3, 2, ROUGE) + C_(8, 52, 6.500, '#fff') + enseigne('coeur', 8, 52, .6, ROUGE) + C_(56, 52, 6.500, '#fff') + enseigne('pique', 56, 52, .6, NOIR);

// ---------- La Princesse rose : une seule joueuse la possède (matlmth) ----------
const ROSE = '#ff3f9e', PRUNE = '#a3126b', NACRE = '#ffd9ee', CIEL = '#7fe9ff';
const roses = () => ({ rose:teinte('#ffa6d6', '#ff3f9e', '#c4157a'), pale:teinte('#fff4fa', '#ffd0ea', '#ff9fd0'), or:teinte('#fff3b0', '#ffc62b', '#c98a00'), aile:teinte('#ffffff', '#ffc4f1', '#b79cff', '#8fe9ff') });
const coeur = (x, y, e, f) => `<path transform="translate(${x} ${y}) scale(${e})" d="M0 7C-13-2-7-12 0-5C7-12 13-2 0 7z" fill="${f}" stroke="${ENCRE}" stroke-width="1.600" stroke-linejoin="round"/>`;
const noeud = (x, y, e, f) => `<g transform="translate(${x} ${y}) scale(${e})">${P('M-2 2L-9 16l5-1 3 5 4-15zM2 2l7 14-5-1-3 5-4-15z', f)}${P('M0 0C-6-10-18-10-17 0S-6 10 0 0z', f)}${P('M0 0C6-10 18-10 17 0S6 10 0 0z', f)}${C_(0, 0, 4.500, f)}</g>`;
const papillon = (x, y, e, f) => `<g transform="translate(${x} ${y}) scale(${e})"><g class="scintille">${['', 'scale(-1 1)'].map(m => `<path transform="${m}" d="M0 0C4-12 16-10 12-1 17 6 6 12 0 2z" fill="${f}" stroke="${ENCRE}" stroke-width="1.600" stroke-linejoin="round"/>`).join('')}${trait('M0-4V7', ENCRE, 2)}</g></g>`;
const ronde = () => {
  const tour = 'M-40 96C-40 110 0 120 50 120S140 110 140 96 100 84 50 84-40 82-40 96z';
  return sansMouvement() ? '' : [0, 1, 2, 3, 4, 5].map(i => `<g>${i % 2 ? coeur(0, 0, .9, i % 3 ? ROSE : '#ff7ac2') : papillon(0, 0, .8, i % 4 ? CIEL : '#c9a6ff')}<animateMotion dur="10s" begin="${-i * 1.667}s" repeatCount="indefinite" path="${tour}"/></g>`).join('');
};
Object.assign(COSTUMES, {
  princesse: { leg:1, boite:'-52 -46 204 180', grand:'-54 -46 208 234', m:'#ff6fbb', j:'#ff9fd0', p:ROSE, corps:[OR, '#e0a200'],
    dos:() => {
      const t = roses(), arc = ['#ff5c8a', '#ffb347', '#ffe45c', '#6fdc8c', '#6fc8ff', '#b79cff'];
      // une aile de fée : deux lobes nacrés, qui partent de l'épaule (0 0)
      const aileFee = P('M0 0C-18-52-78-78-86-44-94-14-52 6 0 2z', t.aile.f) + P('M0 4C-36 2-72 22-62 44-50 68-14 40 0 10z', t.aile.f)
        + trait('M-6-2Q-36-34-70-46M-8 0Q-42-16-72-20M-6 8Q-30 18-50 40', '#d86fc4', 1.800) + coeur(-66, -40, .8, ROSE) + C_(-48, 38, 4, '#fff') + lueur('M-78-46q4-14 20-14', 3, .9);
      return defs(t) + `<circle cx="50" cy="50" r="76" fill="${ROSE}" opacity=".10"/><circle cx="50" cy="50" r="54" fill="#fff" opacity=".45"/>`
        + '<g class="rayons">' + Array.from({ length:12 }, (_, i) => `<path d="M48 50l-7-86h18z" fill="${ROSE}" opacity=".14" transform="rotate(${i * 30} 50 50)"/>`).join('') + '</g>'
        + arc.map((c, i) => `<path d="M${-34 + i * 6} 66A${84 - i * 6} ${84 - i * 6} 0 0 1 ${134 - i * 6} 66" fill="none" stroke="${c}" stroke-width="6" opacity=".75"/>`).join('')
        + [1, -1].map(m => `<g transform="translate(${50 - m * 18} 62) scale(${m} 1)"><g class="vol-royal">${aileFee}</g></g>`).join('')
        // la longue chevelure en anglaises, de part et d'autre
        + '<g class="leve">' + [1, -1].map(m => `<g transform="translate(${50 - m * 30} 30) scale(${m} 1)">${[[0, 0, 13], [-9, 15, 12], [-3, 30, 11], [-13, 43, 10], [-7, 56, 8]].map(([x, y, r]) => C_(x, y, r, '#ff7ac2') + lueur(`M${x - r * .6} ${y - r * .2}q2-6 8-7`, 2, .6)).join('')}</g>`).join('') + '</g>';
    },
    torse:() => { const t = roses(); return defs(t) + P(TORSE, t.rose.f) + P('M30 55q10 12 20 3 10 9 20-3l3 9q-12 12-23 2-11 10-23-2z', t.pale.f) + coeur(50, 74, 1.100, CIEL) + trait('M40 78L34 92M60 78l6 14', '#fff', 1.800); },
    tete:() => { const t = roses(); return defs(t) + '<g class="leve">'
      + P('M26 20L22 2q7 7 12 6 4-14 8-16 2 10 8 12 0-20 0-22 0 2 0 22 6-2 8-12 4 2 8 16 5 1 12-6l-4 18q-24-9-48 0z', t.or.f)
      + [[22, 1], [42, -9], [50, -20], [58, -9], [78, 1]].map(([x, y], i) => C_(x, y, i === 2 ? 4.500 : 3.200, i === 2 ? CIEL : '#fff')).join('')
      + P('M25 18q25-10 50 0l-1 8q-24-8-48 0z', t.or.f) + coeur(50, 12, 1.250, ROSE) + [34, 66].map(x => coeur(x, 19, .6, ROSE)).join('')
      + lueur('M47 9q1-3 4-3', 1.500, .95) + [[31, -2], [69, -2], [50, -10]].map(([x, y], i) => `<g class="scintille" style="animation-delay:${-i * .6}s">${eclair4(x, y, 6, '#fff')}</g>`).join('')
      + noeud(20, 22, .85, t.rose.f) + [27, 73].map(x => C_(x, 49, 2.600, '#fff') + coeur(x, 55, .65, ROSE)).join('') + '</g>'; },
    devant:() => { const t = roses(); return defs(t)
      // la robe de bal : trois volants, des roses et des cœurs
      + '<g class="robe">' + P('M31 72q19 8 38 0 26 16 40 44-8 9-19 1-9 11-20 3-9 11-20 2-11 9-20-2-11 8-20-3-11 8-19-1 14-28 40-44z', t.rose.f)
      + P('M34 73q16 7 32 0 18 11 27 28-8 7-14 0-7 9-15 2-7 8-14 1-7 7-14-1-8 7-15-2-6 7-14 0 9-17 27-28z', t.pale.f)
      + P('M37 74q13 6 26 0 9 6 14 15-6 5-10 0-5 6-10 1-7 6-14 0-5 5-10-1-4 5-10 0 5-9 14-15z', t.rose.f)
      + [[4, 112], [30, 116], [70, 116], [96, 112]].map(([x, y]) => coeur(x, y, .75, '#fff')).join('') + [22, 50, 78].map(x => noeud(x, x === 50 ? 97 : 93, .45, t.or.f)).join('')
      + trait('M31 73q19 8 38 0', '#c98a00', 5) + trait('M31 73q19 8 38 0', '#ffd75e', 2.600) + noeud(50, 76, .6, t.rose.f) + lueur('M20 96Q10 104 2 116', 2.500, .6) + '</g>'
      // la baguette, dans la main droite
      + '<g transform="translate(95 27) rotate(14)">' + P('M-2.500-34h5v56h-5z', t.or.f) + trait('M-2.500-22l5 7M-2.500-6l5 7', ROSE, 2) + noeud(0, -28, .6, t.rose.f) + `<g transform="translate(0 -48)"><g class="scintille">${eclair4(0, 0, 24, '#fff')}</g>${etoile(0, 0, 15, '#ffd75e')}${coeur(0, 1, .65, ROSE)}</g>` + C_(0, 0, 6.500, OR) + '</g>'
      + ronde()
      + [[-36, 10, 9], [136, 8, 7], [-44, 66, 6], [142, 74, 9], [4, -30, 7], [110, -30, 9], [-16, 36, 5], [124, 44, 5]].map(([x, y, r], i) => `<g class="scintille" style="animation-delay:${-i * .45}s">${eclair4(x, y, r, i % 2 ? '#fff' : '#ff8fd0')}</g>`).join('')
      + (sansMouvement() ? '' : [[-30, 0], [10, 1.700], [88, 3.100], [128, .8], [-12, 2.400], [110, 4]].map(([x, d], i) => `<g transform="translate(${x} -42)"><g class="pluie-or" style="animation-delay:${-d}s">${i % 2 ? coeur(0, 0, .7, ROSE) : `<path d="M0-6C8-6 8 4 0 7C-8 4-8-6 0-6z" fill="#ffb3dc" stroke="${ENCRE}" stroke-width="1.200"/>`}</g></g>`).join('')); } },
});
// Le carrosse des cygnes : un nuage rose porté par deux cygnes, avec le nom.
const cygne = t => P('M22 152c-30 14-66 2-62-24q3-14 16-14-8 12 2 18 10 6 20-2 20-14 36-2z', t.pale.f) + trait('M-26 141q14 8 28 1M-18 150q14 6 26-1', '#ff9fd0', 2)
  + boudin('M-26 130q-20-6-14-24 5-13 16-8', '#fff', 9) + C_(-23, 99, 9, '#fff') + P('M-16 96l12 4-11 6z', '#ffb02b') + rond(-23, 97, 2, ENCRE) + P('M-31 90l2-9 5 5 4-7 3 8 5-3-3 9q-8-4-16-3z', t.or.f);
MONTURES.princesse = { y:0, jambes:'debout', vole:1, face:1,
  d: () => `<ellipse cx="50" cy="180" rx="60" ry="6" fill="${ROSE}" opacity=".18"/>`,
  c: () => { const t = roses(); return defs(t) + [[8, 138, 20], [32, 146, 25], [68, 146, 25], [92, 138, 20], [50, 136, 24]].map(([x, y, r]) => C_(x, y, r, t.pale.f)).join('') + [[14, 140], [86, 140], [50, 128]].map(([x, y]) => coeur(x, y, .9, ROSE)).join(''); },
  f: () => { const t = roses(); return defs(t) + [1, -1].map(m => `<g transform="translate(${50 - m * 50} 0) scale(${m} 1)">${cygne(t)}</g>`).join('')
    + P('M8 147l-14 3 7 9-7 10 18-3zM92 147l14 3-7 9 7 10-18-3z', PRUNE) + P('M6 143q44-7 88 0v22q-44-7-88 0z', t.rose.f) + trait('M11 147q39-5 78 0M11 162q39-5 78 0', '#ffd75e', 1.400)
    + `<text x="51" y="155.500" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="13.500" letter-spacing="2" fill="#fff" stroke="${ENCRE}" stroke-width="2.600" paint-order="stroke">MATLMTH</text>`; } };
CADRAGES.princesse = '-52 82 204 104';
AURAS.princesse = () => [[-22, 6, 'c'], [118, 10, 'p'], [-34, 56, 'p'], [132, 62, 'c'], [-40, 30, 'c'], [142, 34, 'p']].map(([x, y, n], i) => n === 'c' ? coeur(x, y, 1.500, i % 3 ? ROSE : '#fff') : papillon(x, y, 1.100, i % 2 ? '#c9a6ff' : CIEL));
CADRES.princesse = () => anneau(ROSE) + anneau('#fff', 'stroke-dasharray="3 12.200" stroke-linecap="round"') + `<circle cx="32" cy="34" r="31.500" fill="none" stroke="#ffc62b" stroke-width="1.600"/><circle cx="32" cy="34" r="26.500" fill="none" stroke="#ffc62b" stroke-width="1.600"/>` + anneau('#fff', 'stroke-dasharray="14 168" stroke-linecap="round" class="tourne"') + `<path d="M19 10l-3-13 8 7 4-9 4 5 4-5 4 9 8-7-3 13z" fill="#ffc62b" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>` + coeur(32, 5, .55, ROSE) + coeur(8, 52, 1, ROSE) + coeur(56, 52, 1, ROSE);

// ---------- Le Guerrier d'émeraude : un seul joueur le possède (Opablya) ----------
const VERT = '#18b45b', SAPIN = '#0d5c33', NUIT = '#0f2a1f', POMME = '#8dff9e';
const verts = () => ({ vert:teinte('#7dffa8', '#18b45b', '#0a6b35'), fonce:teinte('#2f6b4c', '#15412d', '#0a2417'), acier:teinte('#f4fffa', '#bfe0cf', '#6f9a86'), or:teinte('#fff3b0', '#ffc62b', '#c98a00') });
const gemme = (x, y, e, f) => `<g transform="translate(${x} ${y}) scale(${e})">${P('M0-9L7-2 0 10-7-2z', f)}${trait('M-7-2H7M0-9L-3-2 0 10 3-2z', ENCRE, .8)}${lueur('M-3-3l2-3', 1.200, .95)}</g>`;
const ecu = (x, y, e, f) => `<g transform="translate(${x} ${y}) scale(${e})">${P('M-10-10q10 4 20 0 2 16-10 22-12-6-10-22z', f)}${trait('M0-6V8M-6-1H6', '#ffd75e', 2.400)}</g>`;
const lames = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">${[45, -45].map(a => `<g transform="rotate(${a})">${P('M-2.500 5L-2-13 0-17 2-13 2.500 5z', '#e4fff0')}${trait('M-6 6H6', '#ffc62b', 3)}${trait('M0 7v6', SAPIN, 3)}</g>`).join('')}</g>`;
const feuVert = (x, y, e, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${e})"><g class="feu"><path d="M0 12C-12 10-11-2-4-9c0 5 3 7 4 5-3-9 1-14 7-19-1 9 9 12 6 23-2 7-7 12-13 12z" fill="#18b45b" stroke="${ENCRE}" stroke-width="1.600" stroke-linejoin="round"/><path d="M0 10c-6 0-6-7 0-12 0 5 7 4 4 10-1 2-2 2-4 2z" fill="#c8ff7a"/></g></g>`;
const cercle = () => {
  const tour = 'M-40 96C-40 110 0 120 50 120S140 110 140 96 100 84 50 84-40 82-40 96z';
  return sansMouvement() ? '' : [0, 1, 2, 3, 4, 5].map(i => `<g>${i % 3 === 0 ? ecu(0, 0, .75, VERT) : i % 3 === 1 ? gemme(0, 0, 1, '#3ee68a') : lames(0, 0, .75)}<animateMotion dur="9s" begin="${-i * 1.500}s" repeatCount="indefinite" path="${tour}"/></g>`).join('');
};
Object.assign(COSTUMES, {
  emeraude: { leg:1, boite:'-54 -46 208 180', grand:'-56 -46 212 234', m:'#15412d', j:NUIT, p:'#ffc62b', corps:[OR, '#e0a200'],
    dos:() => {
      const t = verts();
      // une aile de dragon, qui part de l'épaule (0 0)
      const ailedragon = P('M0-4Q-22-54-84-62-72-46-82-38-68-36-72-18-56-24-56-6-42-16-38 2-22-10-14 14z', t.vert.f)
        + P('M-4-4Q-26-46-70-53-56-38-66-30-52-26-56-13-42-18-42-2-28-10-26 4-16-6-10 8z', t.fonce.f)
        + trait('M-4-6Q-28-50-84-62M-4-4Q-34-34-72-18M-4-2Q-28-18-56-6M-4 0Q-20-8-38 2', '#8dff9e', 2.200) + P('M-84-62l-8-6 11-2z', '#ffc62b') + lueur('M-60-56q12 2 22 9', 2.500, .7);
      // deux grandes épées croisées dans le dos
      const epee = a => `<g transform="translate(50 62) rotate(${a})">${P('M-6 20V-78L0-92 6-78V20z', t.acier.f)}${trait('M0-78V14', VERT, 2.200)}${P('M-17 20h34l-4 8h-26z', t.or.f)}${P('M-4 28h8v18h-8z', t.fonce.f)}${C_(0, 50, 6, t.vert.f)}</g>`;
      return defs(t) + `<circle cx="50" cy="50" r="76" fill="${VERT}" opacity=".12"/><circle cx="50" cy="50" r="52" fill="#d6ffe4" opacity=".38"/>`
        + '<g class="rayons">' + Array.from({ length:12 }, (_, i) => `<path d="M48 50l-7-86h18z" fill="${VERT}" opacity=".18" transform="rotate(${i * 30} 50 50)"/>`).join('') + '</g>'
        + epee(-38) + epee(38)
        + [1, -1].map(m => `<g transform="translate(${50 - m * 18} 66) scale(${m} 1)"><g class="vol-royal">${ailedragon}</g></g>`).join('')
        + '<g transform="translate(50 58)"><g class="cape">' + P('M-18 0Q-44 28-52 70l14-8 3 16 13-14 10 16 10-14 12 16 8-18 13 12 4-14 16 8Q46 28 18 0z', t.fonce.f)
        + trait('M-12 10Q-24 38-32 62M12 10q12 28 20 52', VERT, 3) + lueur('M-27 20Q-36 38-43 56', 2.500, .4) + '</g></g>';
    },
    torse:() => { const t = verts(); return defs(t) + P(TORSE, t.vert.f)
      + [68, 78, 87].map(y => trait(`M34 ${y}q16 7 32 0`, NUIT, 2.400)).join('') + P('M50 60l11 10-11 22-11-22z', t.fonce.f) + gemme(50, 72, .9, '#6dffaa')
      // épaulières à pointes
      + [1, -1].map(m => `<g transform="translate(${50 - m * 24} 60) scale(${m} 1)">${P('M12-6Q-8-10-13 10q12-3 24 4z', t.or.f)}${P('M-6-4l-9-11 14 5zM3-7L1-20l8 12z', t.acier.f)}</g>`).join('')
      + trait('M31 58q19 13 38 0', '#ffc62b', 2.600) + lueur('M36 66q-3 10-2 18'); },
    tete:() => { const t = verts(); return defs(t) + '<g class="leve">'
      // le panache
      + P('M50-2C40-26 60-40 84-32 70-30 70-24 76-18 64-22 62-16 66-8 58-12 54-8 54 0z', t.vert.f) + trait('M52-2Q52-24 72-30', SAPIN, 2)
      // les cornes
      + [1, -1].map(m => `<g transform="translate(${50 - m * 22} 12) scale(${m} 1)">${P('M4-4C-14-2-26-14-22-34-18-22-8-18 6-16z', t.acier.f)}${trait('M-15-14l6-6M-6-9l4-8', '#6f9a86', 1.800)}</g>`).join('')
      // le heaume
      + P('M24 24Q22-6 50-8t26 32l-7 3-4-9q-15-6-30 0l-4 9z', t.vert.f) + trait('M50-6V13', '#ffd75e', 4) + trait('M26 14q24-11 48 0', '#ffd75e', 3) + gemme(50, 9, 1.050, '#b6ff6a')
      + [31, 40, 60, 69].map(x => C_(x, x === 31 || x === 69 ? 14 : 10.500, 1.700, '#ffe79a')).join('') + lueur('M31 6q6-9 14-10', 2.200, .8)
      + [[34, -6], [68, 2]].map(([x, y], i) => `<g class="scintille" style="animation-delay:${-i * .7}s">${eclair4(x, y, 6, '#fff')}</g>`).join('') + '</g>'
      // le regard du combattant et la peinture de guerre
      + trait('M35 24l10 4M65 24l-10 4', ENCRE, 3) + trait('M29 39l6 2M29 43l6 1M71 39l-6 2M71 43l-6 1', VERT, 2.200); },
    devant:() => { const t = verts(); return defs(t)
      // la grande hache d'émeraude, dans la main droite
      + '<g transform="translate(95 27) rotate(13)">' + P('M-3-40h6v92h-6z', t.fonce.f) + trait('M-3-8l6 5M-3 6l6 5M-3 20l6 5', '#ffc62b', 2) + C_(0, 54, 4.500, t.or.f)
      + [1, -1].map(m => `<g transform="scale(${m} 1)">${P('M2-40Q12-42 24-56 38-32 24-10 14-22 2-22z', t.vert.f)}${trait('M24-52q9 20 0 38', '#d6ffe4', 2.200)}</g>`).join('')
      + P('M-4-40L0-58 4-40z', t.acier.f) + gemme(0, -31, .8, '#b6ff6a') + `<g class="scintille">${eclair4(22, -50, 9, '#fff')}</g>` + C_(0, 0, 6.500, OR) + '</g>'
      // le bouclier, dans la main gauche
      + '<g transform="translate(2 32) rotate(-12) scale(.82)">' + P('M-19-22q19 7 38 0 4 30-19 42-23-12-19-42z', t.or.f) + P('M-15-17q15 5 30 0 2 22-15 32-17-10-15-32z', t.fonce.f) + gemme(0, -3, 1.300, '#3ee68a') + lueur('M-14-12q0 10 4 16', 2, .7) + '</g>'
      + cercle()
      + [[-40, 12, 8], [140, 10, 7], [-44, 66, 6], [144, 70, 9], [4, -30, 7], [112, -28, 9]].map(([x, y, r], i) => `<g class="scintille" style="animation-delay:${-i * .45}s">${eclair4(x, y, r, i % 2 ? '#fff' : POMME)}</g>`).join('')
      + (sansMouvement() ? '' : [[-30, 0], [12, 1.700], [88, 3.100], [128, .8], [-12, 2.400], [108, 4]].map(([x, d], i) => `<g transform="translate(${x} 150)"><g class="braise" style="animation-delay:${-d}s">${i % 2 ? C_(0, 0, 3.200, POMME) : gemme(0, 0, .55, '#3ee68a')}</g></g>`).join('')); } },
});
// Le roc de guerre : un rocher volant hérissé de cristaux, gardé par deux dragons.
const drakon = t => boudin('M12 158q-34 4-44-20-6-16 6-28', VERT, 11) + P('M-34 104q0-16 18-16 10 0 20 10l8 2-6 8-18 2q-6 6-16 4-7-3-6-10z', t.vert.f)
  + P('M-28 92l-9-14 16 9zM-17 88l1-16 8 17z', t.or.f) + rond(-17, 98, 3.400, '#ffe45c') + rond(-16, 98, 1.400, ENCRE) + trait('M-4 110l-14 2', ENCRE, 2) + P('M-2 110l2 5 3-6z', '#fff')
   + feuVert(12, 109, .8, 100);
MONTURES.emeraude = { y:0, jambes:'debout', vole:1, face:1,
  d: () => `<ellipse cx="50" cy="180" rx="60" ry="6" fill="${SAPIN}" opacity=".20"/>`,
  c: () => { const t = verts(); return defs(t) + [[-8, 150, -24], [108, 150, 24], [10, 170, -8], [90, 170, 8]].map(([x, y, a]) => feuVert(x, y, .9, 180 + a)).join('')
    + P('M-6 124L16 118 36 123 64 118 84 123 106 120 96 146 78 150 68 172 52 162 38 178 26 156 6 148z', t.fonce.f) + trait('M8 128l14 20M92 128L78 150M40 132l10 26 12-24', '#0a2417', 2.500)
    + P('M-6 124L16 118 36 123 64 118 84 123 106 120 98 130 82 128 66 134 50 127 34 134 18 128 2 130z', t.vert.f)
    + [[16, 160, -20], [84, 158, 18], [52, 170, 2]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${gemme(x, y, 1.500, '#3ee68a')}</g>`).join(''); },
  f: () => { const t = verts(); return defs(t) + [1, -1].map(m => `<g transform="translate(${50 - m * 50} 0) scale(${m} 1)">${drakon(t)}</g>`).join('')
    + P('M8 147l-14 3 7 9-7 10 18-3zM92 147l14 3-7 9 7 10-18-3z', NUIT) + P('M6 143q44-7 88 0v22q-44-7-88 0z', t.vert.f) + trait('M11 147q39-5 78 0M11 162q39-5 78 0', '#ffd75e', 1.400)
    + `<text x="51" y="155.500" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="13.500" letter-spacing="2" fill="#fff" stroke="${ENCRE}" stroke-width="2.600" paint-order="stroke">OPABLYA</text>`; } };
CADRAGES.emeraude = '-52 82 204 104';
AURAS.emeraude = () => [[-34, -8, 'g'], [136, -4, 'l'], [-42, 58, 'l'], [144, 56, 'g']].map(([x, y, n]) => n === 'g' ? gemme(x, y, 1.300, '#3ee68a') : n === 'l' ? lames(x, y, 1) : ecu(x, y, 1, VERT));
CADRES.emeraude = () => anneau(VERT) + anneau(NUIT, 'stroke-dasharray="6 9.180"') + `<circle cx="32" cy="34" r="31.500" fill="none" stroke="#ffc62b" stroke-width="1.600"/><circle cx="32" cy="34" r="26.500" fill="none" stroke="#ffc62b" stroke-width="1.600"/>` + anneau('#fff', 'stroke-dasharray="14 168" stroke-linecap="round" class="tourne"') + `<path d="M18 11L6-1q14 0 20 6l6-10 6 10q6-6 20-6L46 11z" fill="${VERT}" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>` + gemme(32, 6, .6, '#b6ff6a') + gemme(8, 52, .85, '#3ee68a') + gemme(56, 52, .85, '#3ee68a');

// La tête des habits et des chapeaux (centre 50 38, rayon 23) agrandie à la taille du jeton (centre 50 49, rayon 31).
const surJeton = d => d ? `<g transform="translate(50 49) scale(1.35) translate(-50 -38)">${d}</g>` : '';
function jeton(corps, p, poil, parts) {
  const { costume, monture, cle, nu } = parts, assis = !!monture && monture.jambes !== 'debout', profil = !!monture && !monture.face, id = 'jt' + (++numero);
  const bas = costume ? { c:costume.j } : de(BAS, p.bas);
  const teinte = costume?.corps?.[0] || poil, strie = costume?.corps?.[1] || corps.strie;
  const membre = (d, c) => c ? boudin(d, c, 6) : trait(d, ENCRE, 5.5);
  const jambeC = bas && !bas.court ? bas.c : null;
  const jambes = assis ? '' : (profil ? ['M56 74L60 115', 'M45 74L41 115'] : ['M40 74v41', 'M60 74v41']).map(d => membre(d, jambeC)).join('');
  const chausse = costume ? x => basket(x, costume.p) : de(CHAUSSURES, p.chaussures) || (x => E_(x, 117, 10, 5.8, corps.p));
  const pieds = assis ? '' : profil ? chausse(57) + chausse(37) : chausse(38) + chausse(62);
  const manche = costume ? costume.m : nu ? null : MANCHES[cle][0];
  const courte = !costume && !nu && MANCHES[cle][1];
  // le bras droit descend quand on tient un objet ; le gauche part vers les rênes quand on est monté
  const tient = !!de(OBJETS, p.objet);
  const bras = [profil ? null : 'M23 57Q5 46 11 27', tient ? 'M77 58q14 5 12 26' : profil ? null : 'M77 57q22-11 17-30'].filter(Boolean);
  const moignons = [profil ? null : 'M23 57q-8-4-11-9', tient ? 'M77 58q8 3 10 10' : profil ? null : 'M77 57q10-5 13-10'].filter(Boolean);
  const traces = bras.map(d => membre(d, courte ? null : manche)).join('') + (courte ? moignons.map(d => membre(d, manche)).join('') : '');
  const main = (x, y) => (manche && !courte ? C_(x + (x < 50 ? 1 : -1), y + (y < 50 ? 5 : -5), 4.6, '#fff') : '') + C_(x, y, 6, costume ? costume.p : '#fff');
  const mains = (profil ? '' : main(11, 26)) + (tient ? main(89, 85) : profil ? '' : main(94, 26));
  const habit = costume ? drap(costume.m) + `<clipPath id="${id}h"><path d="${HAUT}"/></clipPath><g clip-path="url(#${id}h)"><g transform="translate(50 67) scale(1.75 .76) translate(-50 -57)">${costume.torse()}</g></g><path d="${HAUT}" fill="none" stroke="${ENCRE}" stroke-width="2.500"/>`
    : nu ? '' : (HABITS[cle] || HABITS.base)();
  const culotte = bas && !costume ? P('M27 80h46l3 15q-10 5-22 0l-4-5-4 5q-12 5-22 0z', bas.c) : '';
  const dessus = !costume && bas?.dessus && !assis ? `<g transform="translate(50 82) scale(1.5 1) translate(-50 -88)">${bas.dessus()}</g>` : '';
  // de face, un disque ; de côté, on voit la tranche du jeton
  const disque = profil
    ? `<ellipse cx="56" cy="49" rx="29" ry="31" fill="${strie}" stroke="${ENCRE}" stroke-width="3.5"/>` + trait('M76 30l7 3M82 42l5 1M82 56l5-1M76 68l7-3', ENCRE, 1.8) +
      `<ellipse cx="46" cy="49" rx="27" ry="31" fill="${teinte}"/><ellipse cx="43" cy="49" rx="19" ry="23" fill="none" stroke="${strie}" stroke-width="3.2" stroke-dasharray="5.4 6.6"/>` +
      trait('M27 36q4-10 13-13', '#fff', 4) + `<ellipse cx="46" cy="49" rx="27" ry="31" fill="none" stroke="${ENCRE}" stroke-width="3.5"/>`
    : `<circle cx="50" cy="49" r="31" fill="${teinte}"/><circle cx="50" cy="49" r="23" fill="none" stroke="${strie}" stroke-width="3.2" stroke-dasharray="5.4 6.6"/>` +
      surJeton(`<g transform="translate(18 4)">${ombre}${reflet}</g>`) + `<circle cx="50" cy="49" r="31" fill="none" stroke="${ENCRE}" stroke-width="3.5"/>`;
  const piece = disque;
  // le visage et ce qu’on porte sur la tête se tournent vers l’avant
  const vers = (d, dx, sx = 1) => !profil || !d ? d : `<g transform="translate(${50 + dx} 0) scale(${sx} 1) translate(-50 0)">${d}</g>`;
  const dx = costume?.tete ? -6 : -10;
  const tete = vers(`<g transform="translate(18 4)">${trogne(p)}</g>`, dx, .84) + vers(costume?.tete?.() || '', dx + 1, .9) + vers(de(LUNETTES, p.lunettes)?.() || '', dx, .84) + vers(de(CHAPEAUX, p.chapeau)?.() || '', -6, .92);
  const figure = jambes + pieds + traces + piece + culotte + habit + dessus + mains +
    surJeton(tete) +
    (de(COUS, p.cou) ? `<g transform="translate(50 70) scale(1.3 .95) translate(-50 -58)">${COUS[p.cou]()}</g>` : '') + (tient ? `<g transform="translate(11 -4)">${OBJETS[p.objet]()}</g>` : '') + corps.eclats();
  const dosZo = (de(DOS, p.dos) ? `<g transform="translate(50 60) scale(1.25 1.05) translate(-50 -70)">${DOS[p.dos]()}</g>` : '') + (costume?.dos ? `<g transform="translate(0 -8)">${costume.dos()}</g>` : '') +
    (!costume && p.tenue === 'cape' ? P('M28 56Q8 80 6 108q44 10 88 0-2-28-22-52z', '#f0533a') : '');
  const derriere = vers(dosZo, 14, .78);
  const monte = { bas:80, large:6, epaule:profil ? [50, 63] : [24, 60], manche:courte ? null : manche, gant:costume ? costume.p : '#fff', rayon:6, jambe:jambeC, pied:chausse };
  return [derriere + figure, monte];
}
function patate(corps, p, poil, parts) {
  const { costume, monture, cle, nu } = parts, assis = !!monture && monture.jambes !== 'debout', profil = !!monture && !monture.face, id = 'pt' + (++numero);
  const bas = costume ? { c:costume.j } : de(BAS, p.bas);
  const jambes = (assis ? [] : ['M40 96v19', 'M60 96v19']).map(d => boudin(d, bas && !bas.court ? bas.c : poil, 9)).join('');
  const pied = x => E_(x, 117, 9.5, 5.8, corps.p);
  const chausse = costume ? x => basket(x, costume.p) : de(CHAUSSURES, p.chaussures) || pied;
  const pieds = assis ? '' : chausse(40) + chausse(60);
  const manche = costume ? costume.m : nu ? poil : MANCHES[cle][0];
  const courte = !costume && !nu && MANCHES[cle][1];
  const habit = nu ? '' : `<rect x="8" y="57" width="84" height="50" fill="${manche}"/><g transform="translate(50 56) scale(1.85 1.32) translate(-50 -57)">${costume ? costume.torse() : TENUES[cle]()}</g>`;
  const culotte = bas && !costume ? `<path d="M8 88q42 9 84 0v20H8z" fill="${bas.c}" stroke="${ENCRE}" stroke-width="2.500"/>` : '';
  const dessus = !costume && bas?.dessus && !assis ? `<g transform="translate(50 90) scale(1.75 1) translate(-50 -88)">${bas.dessus()}</g>` : '';
  const tient = !!de(OBJETS, p.objet), bras = [profil ? null : 'M22 68Q11 72 12 83', profil && !tient ? null : 'M78 68q12 4 11 15'].filter(Boolean).map(d => boudin(d, courte ? poil : manche, 7)).join('') + (courte && !profil ? trait('M22 68q-6 2-8 6M78 68q6 2 8 6', manche, 7) : '');
  const corpsRond = `<clipPath id="${id}"><path d="${PATATE}"/></clipPath><path d="${PATATE}" fill="${poil}"/>${corps.visage()}<g clip-path="url(#${id})">${habit}${culotte}</g>` +
    `<path d="M20 84q8 17 30 17t30-17q-4 19-30 19T20 84z" fill="#000" opacity=".12"/><path d="${PATATE}" fill="none" stroke="${ENCRE}" stroke-width="3"/>`;
  const figure = jambes + pieds + corpsRond + dessus + (de(COUS, p.cou) ? `<g transform="translate(50 64) scale(1.55 1.1) translate(-50 -58)">${COUS[p.cou]()}</g>` : '') + bras + (profil ? '' : C_(12, 85, 5.5, poil)) + (profil && !tient ? '' : C_(89, 85, 5.5, poil)) +
    `<g transform="translate(${profil ? -10 : 0} 0)">` + enGrand(`<g transform="translate(18 4)">${trogne(p)}</g>`) + '</g>' +
    `<g transform="translate(${profil ? -7 : 0} 0)">${costume?.tete?.() || ''}${enGrand(de(LUNETTES, p.lunettes)?.() || '')}</g>` + (de(CHAPEAUX, p.chapeau) ? `<g transform="translate(0 -2)">${CHAPEAUX[p.chapeau]()}</g>` : '') + (p.objet && de(OBJETS, p.objet) ? `<g transform="translate(11 -4)">${OBJETS[p.objet]()}</g>` : '');
  const derriere = (de(DOS, p.dos) ? `<g transform="translate(50 70) scale(1.22 1.1) translate(-50 -70)">${DOS[p.dos]()}</g>` : '') + (costume?.dos?.() || '') + (!costume && p.tenue === 'cape' ? P('M30 60Q8 84 6 110q44 10 88 0-2-26-24-50z', '#f0533a') : '');
  return [derriere + figure, { bas:100, large:9, epaule:profil ? [50, 72] : [22, 68], manche:courte ? poil : manche, gant:poil, rayon:5.5, jambe:bas && !bas.court ? bas.c : poil, pied:chausse }];
}
// ---------- Expressions, et ce qu'on porte au cou et sur le dos ----------
const paire = f => `<g class="yeux">${f(25, -1)}${f(39, 1)}</g>`;
const grosOeil = (x, y = 29, r = 5.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r + 1}" fill="#fff" stroke="${ENCRE}" stroke-width="1.800"/>` + rond(x, y + 1, r - 2, ENCRE) + rond(x + 1.5, y - 1.2, 1.7, '#fff') + rond(x - 1.2, y + 2.4, .8, '#fff');
const coeurOeil = x => `<path d="M${x} ${34}c-9-6-6-12 0-8 6-4 9 2 0 8z" fill="#f0533a" stroke="${ENCRE}" stroke-width="1.500"/>`;
const YEUX = {
  ronds:    () => yeux(),
  brillants:() => paire(x => grosOeil(x)),
  joyeux:   () => paire(x => trait(`M${x - 4} 31q4-6 8 0`, ENCRE, 2.800)),
  clin:     () => `<g class="yeux">${grosOeil(25)}${trait('M35 30q4-5 8 0', ENCRE, 2.800)}</g>`,
  dodo:     () => paire(x => trait(`M${x - 4} 29q4 4 8 0`, ENCRE, 2.800)) + trait('M46 18h4l-4 5h4', ENCRE, 1.500),
  coquin:   () => paire((x, s) => trait(`M${x - 5} ${25 + s * 2}l10 ${-s * 4}`, ENCRE, 2.500) + rond(x, 30, 3, ENCRE) + rond(x + 1, 29, 1, '#fff')),
  etoiles:  () => paire(x => etoile(x, 29, 6.5, '#ffb400') + rond(x, 29, 1.8, ENCRE)),
  coeurs:   () => paire(x => coeurOeil(x)),
  spirales: () => paire(x => rond(x, 29, 5.5, '#fff') + trait(`M${x} 29q2-1 1 1.500t-3 0 0-4 5 0 0 6-7-1`, ENCRE, 1.300)),
  cyclope:  () => `<g class="yeux">${grosOeil(32, 28, 9)}</g>`,
};
const BOUCHES = {
  sourire:  () => sourire,
  rire:     () => P('M24 37h16q-1 10-8 10t-8-10z', '#8a1f3d') + museau(32, 45, 4.5, 2.2, '#ff6f8a'),
  langue:   () => sourire + P('M29 42h7v5q-3.500 5-7 0z', '#ff6f8a'),
  oh:       () => museau(32, 41, 3.6, 4.6, ENCRE),
  chat:     () => trait('M25 39q3.500 5 7 0q3.500 5 7 0', ENCRE, 2.400),
  dents:    () => sourire + P('M28.500 41.500h7v5h-7z', '#fff') + trait('M32 42v4.500', ENCRE, 1.200),
  moustache:() => P('M32 39q-5-5-11-1-4 3-8 0 2 9 11 7 5-1 8-4 3 3 8 4 9 2 11-7-4 3-8 0-6-4-11 1z', '#4a2e1f') + trait('M29 47q3 2 6 0', ENCRE, 2),
  bulle:    () => trait('M27 39q5 3 10 0') + `<circle cx="37" cy="45" r="8" fill="#ff8fc4" stroke="${ENCRE}" stroke-width="2"/>` + rond(34, 42, 2, '#fff'),
  vampire:  () => sourire + `<path d="M27 40.500l2.500 6 2.500-4.500zM37 40.500l-2.500 6-2.500-4.500z" fill="#fff" stroke="${ENCRE}" stroke-width="1.200"/>`,
};
const trogne = (p = {}) => (de(YEUX, p.yeux) || YEUX.ronds)() + (de(BOUCHES, p.bouche) || BOUCHES.sourire)() + joues;
// Change les yeux d'une tête toute faite (celles qui ont le regard de la maison).
const regard = (tete, p) => de(YEUX, p.yeux) && p.yeux !== 'ronds' ? tete.replace(yeux(), YEUX[p.yeux]()).replace(yeux(31), `<g transform="translate(0 2)">${YEUX[p.yeux]()}</g>`) : tete;
const aLesYeux = a => a === 'patate' || a === 'perso' || !!CORPS[a]?.boule || !!AVATARS[a]?.({}).match(yeux()) || !!AVATARS[a]?.({}).match(yeux(31));
const aLaBouche = a => a === 'perso' || !!CORPS[a]?.boule;

// Au cou et sur le dos. Dessinés pour un buste étroit ; la patate les élargit.
const COUS = {
  echarpe:  () => P('M34 55q16 9 32 0l2 8q-18 11-36 0z', '#f0533a') + P('M56 63l11-2 3 24-10 1z', '#f0533a') + trait('M59 70l10-1M60 78l10-1', '#fff', 2.500),
  papillon: () => P('M50 62l-13-7v15zM50 62l13-7v15z', '#d8344f') + C_(50, 62, 3.500, '#d8344f'),
  cravate:  () => P('M46 57h8l-2 6h-4z', '#17a673') + P('M48 63h4l6 22-8 8-8-8z', '#17a673') + trait('M45 74l9 5M44 82l8 5', '#fff', 2),
  collier:  () => trait('M36 57q14 18 28 0', '#f2b705', 3) + C_(50, 67, 5.500, '#f2b705') + etoile(50, 67, 4, '#fff'),
  medaille: () => P('M38 56l12 17 12-17h-7l-5 8-5-8z', '#2a3bd6') + C_(50, 77, 8, '#ffc62b') + nb('1', 50, 81.500, 12),
  hawaien:  () => [[37,58,'#ff6fae'],[41,65,'#ffe45c'],[47,69,'#fff'],[55,69,'#ff8a3d'],[61,64,'#8fd3ff'],[65,57,'#ff6fae']].map(([x, y, c]) => C_(x, y, 5, c) + rond(x, y, 1.6, '#ffc62b')).join(''),
};
const aile = d => `<g transform="translate(100 0) scale(-1 1)">${d}</g>` + d;
const DOS = {
  sac:      () => P('M25 50h50q11 2 11 16v28q0 9-9 9H23q-9 0-9-9V66q0-14 11-16z', '#17a673') + P('M8 72h10v24H8zM82 72h10v24H82z', '#0f7a54') + trait('M36 56q2-8 14-8t14 8', ENCRE, 3),
  ange:     () => aile(P('M34 66Q14 30-8 44q10 4 4 10 12 0 7 10 12-1 9 10 10-2 12 8z', '#fff')),
  chauve:   () => aile(P('M34 66Q18 34-10 40q10 8 6 20 8-6 13 2 6-6 11 2 6-4 12 8z', '#5b3fa8')),
  papillon: () => aile(P('M36 70C10 20-18 40-4 62q6 9 22 8C-4 74-2 100 14 100t22-24z', '#ff8fc4') + C_(7, 52, 5, '#ffe45c') + C_(14, 88, 4, '#8fd3ff')),
  jetpack:  () => aile(P('M14 58q8-12 16 0v36H14z', '#c3c9dd') + P('M14 66h16v7H14z', '#f0533a') + P('M16 94h12l-2 6h-8z', '#6f7694') + `<path d="M17 101q5 22 5 24t5-24z" fill="#ff8a3d"/><path d="M19.500 101q2.500 12 2.500 14t2.500-14z" fill="#ffe45c"/>`),
  surf:     () => `<g transform="rotate(24 50 68)">${E_(50, 58, 15, 62, '#8fd3ff')}${trait('M50 0v116', '#fff', 4)}${trait('M39 30l22 0M39 40l22 0', '#f0533a', 4)}</g>`,
  carapace: () => E_(50, 73, 45, 36, '#2f8f52') + trait('M11 62l14 10-9 20M89 62l-14 10 9 20M10 80h12M90 80H78', '#1f6b3b', 3.500),
  soleil:   () => Array.from({ length:12 }, (_, i) => `<path d="M46 4l4-14 4 14z" fill="#ffc62b" transform="rotate(${i * 30} 50 56)"/>`).join('') + `<circle cx="50" cy="56" r="46" fill="#ffe45c" opacity=".55"/>`,
};

const VUES = { plein:'-2 -13 104 140', grand:'-48 -24 188 196', visage:'14 -6 72 74', chapeau:'14 -14 72 74', lunettes:'24 12 52 48', tenue:'18 46 64 64', costume:'8 -16 84 128', bas:'24 80 52 48', chaussures:'26 98 48 32', objet:'56 24 50 80' };
// Les mêmes cadrages, pour Zo qui a une grosse tête ronde.
const VUES_JETON = { plein:'-2 -22 104 149', visage:'6 -4 88 90', chapeau:'6 -24 88 90', lunettes:'16 16 68 64', tenue:'4 20 92 98', costume:'-4 -24 108 152', bas:'8 50 84 76', chaussures:'22 96 56 34', objet:'50 14 56 104' };
const DEFAUTS = { yeux:'ronds', bouche:'sourire', peau:'peche', coiffure:'court', teinte:'chatain', bas:'jean', chaussures:'baskets' };
const de = (liste, cle) => Object.hasOwn(liste, cle || '') ? liste[cle] : null;
function persoSVG(avatar, perso = {}, vue = 'plein') {
  const p = perso || {}, costume = de(COSTUMES, p.tenue), monture = de(MONTURES, p.monture), aura = de(AURAS, p.aura);
  const humain = avatar === 'perso', creature = de(CORPS, avatar);
  const poil = creature && (recolorable(avatar) && PELAGES[p.pelage] || creature.c);
  const peau = humain ? PEAUX[p.peau] || PEAUX.peche : creature ? poil : '#fff';
  const cle = de(TENUES, p.tenue) ? p.tenue : 'base', nu = creature && !costume && !de(TENUES, p.tenue);
  const [manche, courte] = costume ? [costume.m] : nu ? [poil] : MANCHES[cle];
  const basNu = creature && !costume && !de(BAS, p.bas);
  const bas = costume ? { c:costume.j } : basNu ? { c:poil } : de(BAS, p.bas) || BAS.jean;
  const assis = !!monture && monture.jambes !== 'debout';
  // poulpe, serpent, fantôme : pas de jambes tant qu'on n'enfile rien et qu'on ne monte pas à califourchon
  const profil = !!monture && !monture.face;
  if (creature?.boule) return cadre(...(creature.jeton ? jeton : patate)(creature, p, poil, { costume, monture, cle, nu }));
  const bassin = basNu && !assis && !de(CHAUSSURES, p.chaussures) ? de(BASSINS, creature.bas) : null;
  const jambes = assis ? [] : ['M43 90v23', 'M57 90v23'];
  let membres = bassin ? bassin(poil) : jambes.map(d => boudin(d, bas.court ? peau : bas.c)).join('');
  if (bas.court) membres += (assis ? [] : ['M43 90v9', 'M57 90v9']).map(d => trait(d, bas.c, 8)).join('');
  const patte = x => E_(x, 117, 9, 5.500, creature.p) + trait(`M${x - 3} 121v-3M${x + 3} 121v-3`, ENCRE, 1.500);
  const chausse = costume ? x => basket(x, costume.p) : de(CHAUSSURES, p.chaussures) || (creature ? patte : CHAUSSURES.baskets);
  const pieds = bassin || assis ? '' : chausse(41) + chausse(59);
  const tient = !!de(OBJETS, p.objet), bras = [profil ? null : 'M38 66Q26 72 23 86', profil && !tient ? null : 'M62 66q12 6 15 20'].filter(Boolean).map(d => boudin(d, courte ? peau : manche, 6.5)).join('') +
    (courte && !profil ? trait('M38 66q-6 2-9 6M62 66q6 2 9 6', manche, 6.5) : '');
  let tete = regard((AVATARS[avatar] || AVATARS.zo)(p), p);
  if (creature && poil !== creature.c) tete = tete.replaceAll(creature.c, poil);
  const corps = (de(DOS, p.dos)?.() || '') + (costume?.dos?.() || '') + (!costume && p.tenue === 'cape' ? P('M38 59Q22 80 17 108q33 9 66 0-5-28-21-49z', '#f0533a') : '') +
    (!costume && creature?.q?.(poil) || '') +
    membres + pieds + (assis ? '' : bas.plus?.() || '') + (assis ? '' : bas.dessus?.() || '') + bras + (costume ? costume.torse() : nu ? ventre(creature, poil) : TENUES[cle]()) + (profil ? '' : C_(23, 88, 5, peau)) + (profil && !tient ? '' : C_(77, 88, 5, peau)) + (de(COUS, p.cou)?.() || '') +
    `<g transform="translate(18 4)">${tete}</g>` +
    (costume?.tete?.() || '') + (de(LUNETTES, p.lunettes)?.() || '') + (de(CHAPEAUX, p.chapeau)?.() || '') + (de(OBJETS, p.objet)?.() || '');
  return cadre(profil ? `<g transform="translate(50 0) scale(.88 1) translate(-50 0)">${corps}</g>` : corps, { bas:94, large:9, epaule:profil ? [50, 68] : [38, 66], manche:courte ? peau : manche, gant:peau, rayon:5, jambe:bas.court ? peau : bas.c, pied:chausse });
  function cadre(figure, r) {
  const ami = de(PETITS, p.compagnon)?.() || '';
  const place = !monture ? '' : assis ? 'translate(84 40)' : 'translate(-24 16)';
  const entier = vue === 'plein';
  const boite = vue === 'costume' && costume?.boite ? costume.boite : entier && costume?.grand ? costume.grand : entier && (monture || aura || p.dos || costume?.leg) ? VUES.grand : creature?.jeton ? (vue === 'plein' && !p.chapeau && !costume ? VUES.plein : VUES_JETON[vue] || VUES.plein) : VUES[vue] || VUES.plein;
  const effet = aura ? aura() : [];
  const fond = p.aura === 'arcenciel' ? effet.join('') : '';
  const devant = fond ? '' : effet.map((s, i) => `<g class="eclat" style="animation-delay:${-i * .37}s">${s}</g>`).join('');
  const dy = assis ? monture.y - r.bas : 0, jambe = assis ? cavalier(monture, r) : '';
  let renes = '';
  if (monture?.main) {
    const [ex, ey] = r.epaule, [hx, hy] = monture.main, y = ey + dy, d = `M${ex} ${y}Q${Math.min(ex, hx) - 8} ${(y + hy) / 2 + 4} ${hx} ${hy}`;
    renes = (monture.bride ? trait(`M${monture.bride[0]} ${monture.bride[1]}Q${(monture.bride[0] + hx) / 2} ${hy + 12} ${hx} ${hy}`, '#7a4a2b', 2.8) : '') + (r.manche ? boudin(d, r.manche, r.large) : trait(d, ENCRE, 5.5)) + C_(hx, hy, r.rayon, r.gant);
  }
  const scene = (monture?.d?.() || '') + (monture?.c?.() || '') + `<g transform="translate(0 ${dy})"><g class="pp">${figure}</g></g>` + (monture?.f?.() || '') + jambe + renes;
  return `<svg class="perso${monture?.vole ? ' vole' : monture?.galop ? ' galope' : ''}${costume?.leg ? ' legendaire' : ''}" viewBox="${boite}" aria-hidden="true">${fond}<g class="tout">${scene}</g>${costume?.devant?.() || ''}` +
    `${ami ? `<g class="ami-p"><g transform="${place}">${ami}</g></g>` : ''}${devant}</svg>`;
  }
}
const PERSO = ['yeux','bouche','cou','dos','pelage','peau','coiffure','teinte','tenue','bas','chaussures','chapeau','lunettes','objet','compagnon','monture','aura'];

// La petite image d'un article de la boutique.
const cadrer = (boite, dessin) => `<svg class="perso" viewBox="${boite}" aria-hidden="true">${dessin}</svg>`;
// Un costume complet se porte sur Zo : la patate n’en montre presque rien.
const porteur = (o, a = 'zo') => o.type === 'tenue' && COSTUMES[o.valeur] && a === 'patate' ? 'zo' : a;
function vignette(o, moi = 'zo') {
  const v = o.valeur;
  // les articles portés se montrent sur le personnage du joueur : ce qu’il voit est ce qu’il aura
  const qui = CORPS[moi] ? porteur(o, moi) : 'zo';
  if (o.type === 'objet') return persoSVG(qui, { objet:v }, 'objet');
  if (o.type === 'compagnon') return cadrer('-1 85 40 40', PETITS[v]?.() || '');
  if (o.type === 'monture') return cadrer(CADRAGES[v] || '-32 42 166 134', dessinMonture(v));
  if (o.type === 'yeux' || o.type === 'bouche') return cadrer('6 8 52 52', tete('#ffc62b') + cannelure('#e0a200') + trogne({ [o.type]:v }));
  if (o.type === 'dos') return cadrer('-22 -16 144 144', `<g transform="translate(50 60) scale(1.25 1.05) translate(-50 -70)">${DOS[v]?.() || ''}</g><circle cx="50" cy="60" r="31" fill="#e7e9f6" stroke="#b9bedc" stroke-width="2.500"/>`);
  if (o.type === 'cou') return cadrer('26 46 48 48', COUS[v]?.() || '');
  if (o.type === 'aura') return cadrer('-22 -22 144 144', (AURAS[v]?.() || []).join('') + `<g transform="translate(18 22)">${AVATARS.zo()}</g>`);
  if (o.type === 'peau' || o.type === 'coiffure' || o.type === 'teinte') return persoSVG('perso', { [o.type]:v }, 'visage');
  if (o.type === 'tenue') return persoSVG(qui, { tenue:v }, COSTUMES[v] ? 'costume' : 'tenue');
  if (PERSO.includes(o.type)) return persoSVG(qui, { [o.type]:v }, o.type);
  if (o.type === 'avatar') return persoSVG(v, {});
  if (o.type === 'pelage') return persoSVG('zo', { pelage:v });
  if (o.type === 'cadre') return avatarSVG('zo', v);
  if (o.type === 'fond') return `<i class="echantillon fond-${v}"></i>`;
  if (o.type === 'couleur') return `<i class="pastille" style="background:${v}"></i>`;
  if (o.type === 'titre') return ICONES.etiquette;
  if (o.type === 'pack') return zoSVG('cadeau');
  return ICONES.eclair;
}

// Médaille d'un trophée : son ruban, sa couleur, et ce qui est écrit dessus.
const medaille = (texte, couleur, gagnee) => `<svg viewBox="0 0 64 72" aria-hidden="true">${forme('M18 40L10 68l10-4 6 7 8-27zM46 40l8 28-10-4-6 7-8-27z', gagnee ? '#f0533a' : '#c3c6dc')}<circle cx="32" cy="30" r="26" fill="${gagnee ? couleur : '#dfe1ef'}" stroke="${ENCRE}" stroke-width="3"/><circle cx="32" cy="30" r="19" fill="#fff" opacity="${gagnee ? .9 : .7}" /><text x="32" y="36.5" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="${texte.length > 2 ? 15 : 19}" fill="${gagnee ? ENCRE : '#6b6f92'}">${texte}</text></svg>`;
