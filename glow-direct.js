// Glowyrm en direct : de vrais joueurs dans la même arène.
// Ajouté au jeu par jouer.js, sans toucher au fichier du jeu (on peut le remplacer).
// Chaque appareil fait vivre son propre serpent et l'envoie aux autres par un canal
// temps réel Supabase ; le premier arrivé fait aussi vivre les robots.
// C'est la victime qui constate sa collision. Pas de classement : rien n'est vérifié par un serveur.
(() => {
  const D = window.PLAYZO_DIRECT;
  if (!D || window.glowDirect) return;
  window.glowDirect = true;

  const MAX = 4, RAYON = 2000, VIVANTS = 9;           // joueurs par salon, taille, serpents visés
  const CADENCE = [200, 200, 200, 300, 400];          // ms entre deux envois selon le nombre de joueurs
  const moi = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  const autres = new Map();                           // clé -> serpent venu d'un autre appareil
  const morts = new Map();                            // clé -> vie déjà terminée
  let canal = null, salle = 0, depuis = Date.now(), joueurs = [moi], actif = false, vie = 0, envoi = 0, dernier = '', corps = true, nRobot = 0;

  /* ---------- Ce qui arrive des autres est nettoyé ---------- */
  const texte = v => String(v ?? '').replace(/[<>&"'`\\]/g, '').slice(0, 12) || 'Joueur';
  const nb = (v, min, max, def = min) => Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : def;
  const cle = v => /^[a-z0-9:]{1,24}$/.test(v) ? v : null;
  const motif = v => PATS.includes(v) ? v : 'plain';

  /* ---------- Habillage ---------- */
  const style = document.createElement('style');
  style.textContent = `#gd{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#07041ccc;padding:12px;box-sizing:border-box;font-family:system-ui,sans-serif;color:#fff}
#gd[hidden]{display:none}#gd .c{background:#1a1046;border:2px solid #a78bff66;border-radius:20px;padding:16px 18px;width:min(420px,100%);max-height:100%;overflow:auto;text-align:center}
#gd h2{margin:0 0 6px;font-size:20px}#gd p{margin:6px 0;font-size:14px;color:#c9c0ff}#gd .code{font-size:30px;font-weight:900;letter-spacing:.2em;color:#7dffb0;margin:2px 0}
#gd button{font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 14px;margin:4px;cursor:pointer;background:#ffffff1a;color:#fff}
#gd button.go{background:linear-gradient(135deg,#7c5cff,#2ee6c5);font-size:17px;padding:12px 28px}
#gdbar{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:30;display:flex;gap:8px;align-items:center;background:#0e0828cc;border-radius:999px;padding:4px 6px 4px 12px;font:700 13px system-ui,sans-serif;color:#fff;white-space:nowrap}
#gdbar button{font:inherit;border:0;border-radius:999px;background:#7c5cff;color:#fff;padding:4px 10px;cursor:pointer}
body.gd #pausebtn,body.gd #pause{display:none!important}`;
  document.head.append(style);
  const faire = (tag, texteDe = '', classe = '') => { const e = document.createElement(tag); e.textContent = texteDe; if (classe) e.className = classe; return e; };
  const bouton = (t, action, classe) => { const b = faire('button', t, classe); b.type = 'button'; b.onclick = action; return b; };
  const panneau = faire('div'); panneau.id = 'gd';
  const barre = faire('div'); barre.id = 'gdbar'; barre.hidden = true;
  const compteur = faire('span'); barre.append(compteur, bouton('Inviter', () => salonOuvert()));
  barre.lastChild.hidden = !D.code;
  document.body.append(panneau, barre); document.body.classList.add('gd');
  const montrer = (...elements) => { const c = faire('div', '', 'c'); c.append(...elements); panneau.replaceChildren(c); panneau.hidden = false; };

  /* ---------- Les écrans ---------- */
  function partage() {
    const b = bouton('Envoyer le lien', async () => {
      try { if (navigator.share) await navigator.share({ title:'Playzo', text:`Rejoins-moi dans Glowyrm.io, code ${D.code}`, url:D.lien }); else { await navigator.clipboard.writeText(D.lien); b.textContent = 'Lien copié'; } } catch (e) {}
    });
    return b;
  }
  function invitation() {
    if (!D.code) return [];
    const liste = faire('div');
    D.amis().then(amis => {
      for (const a of amis) if (a.en_ligne) {
        const b = bouton('Inviter ' + a.pseudo, async () => { b.disabled = true; b.textContent = await D.inviter(a.pseudo) ? a.pseudo + ' est invité' : 'Invitation impossible'; });
        liste.append(b);
      }
      if (!liste.children.length) liste.append(faire('p', 'Aucun ami connecté pour l’instant : envoie-lui le lien.'));
    });
    return [faire('p', 'Code du salon'), faire('div', D.code, 'code'), partage(), liste];
  }
  const combien = () => joueurs.length < 2 ? 'Tu es seul pour l’instant, des robots jouent avec toi.' : `${joueurs.length} joueurs dans l’arène.`;
  const etat = faire('p');
  function entree() {
    etat.textContent = combien();
    montrer(faire('h2', D.code ? 'Salon privé' : 'Arène en direct'), ...invitation(), etat, bouton('Jouer', jouer, 'go'));
  }
  function salonOuvert() { montrer(faire('h2', 'Inviter un ami'), ...invitation(), bouton('Retour au jeu', () => panneau.hidden = true)); }
  function perdu(killer) {
    etat.textContent = combien();
    montrer(faire('h2', killer ? `Écrasé par ${killer.name}` : 'Tu as touché la barrière'),
      faire('p', `Longueur ${Math.floor(me.maxScore)}, ${me.kills} élimination${me.kills > 1 ? 's' : ''}`), etat,
      bouton('Revenir dans l’arène', jouer, 'go'), ...(D.code ? [bouton('Inviter un ami', salonOuvert)] : []));
  }

  /* ---------- Les robots, tenus par le premier arrivé ---------- */
  const hote = () => joueurs[0] === moi;
  function robots() {
    if (!actif) return;
    if (!hote()) { snakes = snakes.filter(s => !s.bot); return; }
    for (const s of snakes) if (s.loin && s.robot) { s.loin = false; s.bot = true; autres.delete(s.cle); }   // on reprend ceux du joueur parti
    let n = snakes.filter(s => s.bot && s.alive).length;
    while (n < VIVANTS - joueurs.length) {
      const s = makeSnake(BOT_NAMES[(Math.random() * BOT_NAMES.length) | 0], true); s.cle = moi + ':' + (nRobot++); s.robot = true; snakes.push(s); n++;
    }
  }

  /* ---------- Entrer en jeu ---------- */
  function serpent() {
    const s = makeSnake(texte(D.pseudo || myName), false);
    s.hue = skinHue; s.rainbow = skinRainbow; s.pat = SKIN_PAT[skinRainbow ? 'rainbow' : skinHue]; s.shield = 180; s.cle = moi;
    return s;
  }
  function jouer() {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); startAmbience(); } catch (e) {}
    panneau.hidden = true; barre.hidden = false;
    $('overlay').style.display = 'none'; paused = false;
    vie++; corps = true;
    if (!actif) {
      armed = {}; teamOn = false; mode = 'classic'; const m = window.__mut; window.__mut = 0; newGame(); window.__mut = m;
      actif = true; R = RAYON; royale = true; royT = -1e12; nextEv = 1e12; evPing = null; hill = null; jellies = []; currents = []; usedBoost = {};
      snakes = [...autres.values()]; foods = []; while (foods.length < FOOD_MAX * 0.7) spawnFood(); for (let i = 0; i < POW_MAX; i++) spawnPower();
    } else snakes = snakes.filter(s => s !== me);
    me = serpent(); snakes.push(me); camX = me.x; camY = me.y; running = true;
    robots(); compte();
  }

  /* ---------- Les règles, adaptées au direct ---------- */
  const mourir = die;
  window.die = (s, killer) => {
    if (!actif) return mourir(s, killer);
    if (s.loin || !s.alive) return;                        // chacun juge ses propres serpents
    morts.set(s.cle, s === me ? vie : 1);
    emettre('mort', { k:s.cle, v:s === me ? vie : 1, par:killer ? killer.cle : '', i:moi });
    mourir(s, killer);
  };
  const finir = endRun;
  window.endRun = (killer, win) => {
    if (!actif) return finir(killer, win);
    meta.coins += me.kills * 4; saveMeta();               // le record solo, lui, ne bouge pas
    setTimeout(() => perdu(killer), 700);
  };
  window.victory = () => {};
  window.setPause = v => { if (!actif) return; };
  const tableau = hud;
  window.hud = () => {
    tableau(); if (!actif) return;
    const titre = $('board').querySelector('b'); if (titre) titre.textContent = `EN DIRECT · ${joueurs.length} JOUEUR${joueurs.length > 1 ? 'S' : ''}`;
  };

  /* ---------- Envoyer ---------- */
  const emettre = (event, payload) => { if (canal && joueurs.length > 1) canal.send({ type:'broadcast', event, payload }); };
  const paquet = s => {
    const p = [s.cle, Math.round(s.x), Math.round(s.y), +s.angle.toFixed(2), +s.want.toFixed(2), s.boost ? 1 : 0, Math.round(s.score), s.shield | 0, s.kills | 0, s.hue, s.rainbow ? 1 : 0, s.pat, s.name, s.turbo | 0, s.ghost | 0, s.shieldPow | 0];
    if (corps) p.push(s.segs.filter((g, i) => i % 4 === 0).slice(0, 120).map(g => [Math.round(g.x), Math.round(g.y)]));
    return p;
  };
  function diffuser() {
    if (!actif || joueurs.length < 2 || document.hidden) return;
    const liste = snakes.filter(s => s.alive && !s.loin);
    emettre('s', { i:moi, v:vie, l:liste.map(paquet) });
    corps = false;
  }
  function cadencer() { clearInterval(envoi); envoi = setInterval(diffuser, CADENCE[Math.min(joueurs.length, MAX)] || 400); }

  /* ---------- Recevoir ---------- */
  function retirer(k) { autres.delete(k); snakes = snakes.filter(s => !(s.loin && s.cle === k)); }
  function recevoir(m) {
    const qui = cle(m?.i); if (!qui || qui === moi || !joueurs.includes(qui) || !Array.isArray(m.l)) return;
    const vus = new Set(), t = performance.now();
    for (const p of m.l.slice(0, VIVANTS + 1)) {
      const k = cle(p?.[0]); if (!k) continue;
      const robot = k !== qui, v = robot ? 1 : nb(m.v, 1, 1e6);
      if (robot && (qui !== joueurs[0] || !k.includes(':'))) continue;   // seuls les robots du premier arrivé comptent
      if ((morts.get(k) || 0) >= v) continue;
      vus.add(k);
      let s = autres.get(k);
      const x = nb(p[1], -3000, 3000, 0), y = nb(p[2], -3000, 3000, 0), angle = nb(p[3], -7, 7, 0), neuf = !s || s.vie !== v;
      if (neuf) {
        if (s) retirer(k);
        s = makeSnake(texte(p[12]), false); Object.assign(s, { cle:k, vie:v, loin:true, robot, x, y, px:x, py:y, angle, score:nb(p[6], 10, 1e5) });
        s.segs = []; for (let i = 0; i < targetLen(s); i++) s.segs.push({ x:x - Math.cos(angle) * i * SP, y:y - Math.sin(angle) * i * SP });
        autres.set(k, s); if (actif) snakes.push(s);
      }
      if (Array.isArray(p[16]) && p[16].length > 1) {          // le corps complet, à l'arrivée d'un joueur
        const pts = p[16].slice(0, 120).map(g => ({ x:nb(g?.[0], -3000, 3000, x), y:nb(g?.[1], -3000, 3000, y) }));
        s.segs = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 4; j++) s.segs.push({ x:pts[i].x + (pts[i + 1].x - pts[i].x) * j / 4, y:pts[i].y + (pts[i + 1].y - pts[i].y) * j / 4 });
      }
      // La position reçue date d'un instant : on la prolonge, puis on corrige en douceur.
      const vite = p[13] > 0 ? 6.1 : p[5] ? 5.2 : 3, avance = 6 * vite;
      const ex = x + Math.cos(angle) * avance - s.x, ey = y + Math.sin(angle) * avance - s.y;
      if (Math.hypot(ex, ey) > 260) { for (const g of s.segs) { g.x += ex; g.y += ey; } s.x += ex; s.y += ey; s.cx = s.cy = 0; }
      else { s.cx = ex; s.cy = ey; }
      Object.assign(s, { angle, want:nb(p[4], -7, 7, 0), boost:!!p[5], score:nb(p[6], 10, 1e5), shield:nb(p[7], 0, 600), kills:nb(p[8], 0, 999), hue:nb(p[9], 0, 360), rainbow:!!p[10], pat:motif(p[11]), turbo:nb(p[13], 0, 600), ghost:nb(p[14], 0, 600), shieldPow:nb(p[15], 0, 600), recu:t });
    }
    for (const [k, s] of autres) if (s.proprio === qui && !vus.has(k)) retirer(k);
    for (const k of vus) autres.get(k).proprio = qui;
  }
  function mort(m) {
    const k = cle(m?.k), qui = cle(m?.i); if (!k || !qui || !joueurs.includes(qui)) return;
    const s = autres.get(k); if (!s || s.proprio !== qui) return;
    morts.set(k, s.vie);
    const par = m.par === moi ? me : autres.get(m.par) || snakes.find(q => q.cle === m.par) || null;
    s.loin = false; if (actif) mourir(s, par && par.alive ? par : null);
    retirer(k); autres.delete(k); snakes = snakes.filter(q => q !== s);
  }

  // Entre deux messages : les serpents des autres glissent vers leur vraie place.
  const avancer = step;
  window.step = () => {
    if (actif) {
      for (const s of snakes) if (s.loin) { const dx = (s.cx || 0) * 0.12, dy = (s.cy || 0) * 0.12; s.x += dx; s.y += dy; s.cx -= dx || 0; s.cy -= dy || 0; }
      const t = performance.now();
      for (const [k, s] of autres) if (t - s.recu > 4000) retirer(k);
    }
    avancer();
    if (actif) { robots(); R = RAYON; toucher(); }
  };

  /* ---------- Une tête qui entre dans un de mes serpents ---------- */
  // Mon corps est exact chez moi : si la tête d'un autre s'y enfonce nettement, je le lui signale.
  const intouchable = s => s.shield > 0 || s.shieldPow > 0 || s.ghost > 0;
  const dedans = (s, o, part) => {
    const lim = (radiusOf(o) + radiusOf(s)) * part;
    for (let i = 2; i < o.segs.length; i++) if ((o.segs[i].x - s.x) ** 2 + (o.segs[i].y - s.y) ** 2 < lim * lim) return true;
    return false;
  };
  function toucher() {
    const t = performance.now();
    for (const s of snakes) if (s.loin && s.alive && !intouchable(s) && !(t - (s.signale || 0) < 700)) {
      const o = snakes.find(o => !o.loin && o.alive && !intouchable(o) && dedans(s, o, .7));
      if (o) { s.signale = t; emettre('touche', { k:s.cle, par:o.cle, i:moi }); }
    }
  }
  function touche(m) {
    const qui = cle(m?.i), k = cle(m?.k); if (!actif || !k || !qui || qui === moi || !joueurs.includes(qui)) return;
    const s = snakes.find(q => !q.loin && q.cle === k), o = autres.get(cle(m.par));
    if (s && o && s.alive && o.alive && o.proprio === qui && !intouchable(s) && !intouchable(o) && dedans(s, o, 1.8)) window.die(s, o);
  }

  /* ---------- Le salon ---------- */
  function compte() {
    compteur.textContent = `${joueurs.length} joueur${joueurs.length > 1 ? 's' : ''}${D.code ? ' · ' + D.code : ''}`;
    etat.textContent = combien();
  }
  function rejoindre() {
    const nom = D.code ? 'playzo-glow-' + D.code : 'playzo-glow-public-' + salle;
    const c = canal = D.sb.channel(nom, { config:{ presence:{ key:moi }, broadcast:{ self:false } } });
    let entre = false;
    c.on('broadcast', { event:'s' }, ({ payload }) => recevoir(payload))
      .on('broadcast', { event:'mort' }, ({ payload }) => mort(payload))
      .on('broadcast', { event:'touche' }, ({ payload }) => touche(payload))
      .on('presence', { event:'sync' }, async () => {
        if (canal !== c) return;
        const file = Object.entries(c.presenceState()).map(([id, v]) => [v[0]?.t || 0, id]).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map(x => x[1]);
        const rang = file.indexOf(moi); if (rang < 0) return;
        if (rang >= MAX) {                                   // salon complet
          canal = null; await D.sb.removeChannel(c);
          if (!D.code && salle < 40) { salle++; return rejoindre(); }
          return montrer(faire('h2', 'Salon complet'), faire('p', `Il y a déjà ${MAX} joueurs. Réessaie dans un instant.`));
        }
        const avant = joueurs; joueurs = file.slice(0, MAX);
        for (const [k, s] of autres) if (!joueurs.includes(s.proprio) && !s.robot) retirer(k);
        if (joueurs.some(j => !avant.includes(j))) corps = true;
        compte(); cadencer(); robots();
        if (!entre) { entre = true; entree(); }
      })
      .subscribe(s => {
        if (s === 'SUBSCRIBED') c.track({ t:depuis });
        else if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && canal === c && !entre) montrer(faire('h2', 'Connexion impossible'), faire('p', 'Reviens en arrière et réessaie dans un instant.'));
      });
  }
  addEventListener('pagehide', () => { clearInterval(envoi); if (canal) D.sb.removeChannel(canal); });

  montrer(faire('h2', 'Connexion à l’arène…'));
  rejoindre();
})();
