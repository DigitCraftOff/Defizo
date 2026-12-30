// Ce que les jeux en direct ont en commun : le salon (4 joueurs), la liste des présents,
// les messages, les invitations et les fenêtres posées sur le jeu.
// Ajouté dans le jeu par jouer.js, avant le module du jeu.
window.salonDirect = function (jeu, { nom, message, change, max = 4, seul = 'Tu es seul pour l’instant, des robots jouent avec toi.' }) {
  const D = window.PLAYZO_DIRECT, MAX = max;
  const moi = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  let canal = null, rang = 0, entre = false;
  const S = { D, MAX, moi, joueurs:[moi], noms:{ [moi]:'' } };

  /* ---------- Ce qui arrive des autres est nettoyé ---------- */
  S.texte = v => String(v ?? '').replace(/[<>&"'`\\]/g, '').slice(0, 12) || 'Joueur';
  S.nb = (v, min, max, def = min) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(max, Math.max(min, +v)) : def;
  S.noms[moi] = S.texte(D.pseudo || 'Invité');
  S.hote = () => S.joueurs[0] === moi;

  /* ---------- Les fenêtres ---------- */
  const style = document.createElement('style');
  style.textContent = `#gd{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#07041ccc;padding:12px;box-sizing:border-box;font-family:system-ui,sans-serif;color:#fff}
#gd[hidden],#gdbar[hidden]{display:none}#gd .c{background:#1a1046;border:2px solid #a78bff66;border-radius:20px;padding:14px 18px;width:min(420px,100%);max-height:100%;overflow:auto;text-align:center;box-sizing:border-box}
#gd h2{margin:0 0 6px;font-size:20px;color:#fff}#gd p{margin:5px 0;font-size:14px;color:#c9c0ff}#gd .code{font-size:28px;font-weight:900;letter-spacing:.2em;color:#7dffb0;margin:0}
#gd button{font:inherit;font-weight:800;border:0;border-radius:12px;padding:9px 14px;margin:3px;cursor:pointer;background:#ffffff1a;color:#fff;width:auto;min-width:0}
#gd button.go{background:linear-gradient(135deg,#7c5cff,#2ee6c5);font-size:17px;padding:11px 28px}
#gdbar{position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:50;display:flex;gap:8px;align-items:center;background:#0e0828cc;border-radius:999px;padding:3px 5px 3px 12px;font:700 12px system-ui,sans-serif;color:#fff;white-space:nowrap}
#gdbar button{font:inherit;border:0;border-radius:999px;background:#7c5cff;color:#fff;padding:3px 10px;cursor:pointer;width:auto;min-height:0}`;
  document.head.append(style);
  const faire = S.faire = (tag, texte = '', classe = '') => { const e = document.createElement(tag); e.textContent = texte; if (classe) e.className = classe; return e; };
  const bouton = S.bouton = (t, action, classe) => { const b = faire('button', t, classe); b.type = 'button'; b.onclick = action; return b; };
  const panneau = faire('div'); panneau.id = 'gd';
  const barre = faire('div'); barre.id = 'gdbar'; barre.hidden = true;
  const compteur = faire('span'), inviterEnJeu = bouton('Inviter', () => salonOuvert());
  inviterEnJeu.hidden = !D.code; barre.append(compteur, inviterEnJeu); document.body.append(panneau, barre);
  S.montrer = (...elements) => { const c = faire('div', '', 'c'); c.append(...elements); panneau.replaceChildren(c); panneau.hidden = false; };
  S.cacher = () => { panneau.hidden = true; barre.hidden = false; };
  S.ouvert = () => !panneau.hidden;

  function invitation() {
    if (!D.code) return [];
    const liste = faire('div'), partager = bouton('Envoyer le lien', async () => {
      try { if (navigator.share) await navigator.share({ title:'Playzo', text:`Rejoins-moi dans ${nom}, code ${D.code}`, url:D.lien }); else { await navigator.clipboard.writeText(D.lien); partager.textContent = 'Lien copié'; } } catch (e) {}
    });
    D.amis().then(amis => {
      for (const a of amis) if (a.en_ligne) {
        const b = bouton('Inviter ' + a.pseudo, async () => { b.disabled = true; b.textContent = await D.inviter(a.pseudo) ? a.pseudo + ' est invité' : 'Invitation impossible'; });
        liste.append(b);
      }
      if (!liste.children.length) liste.append(faire('p', 'Aucun ami connecté pour l’instant : envoie-lui le lien.'));
    });
    return [faire('p', 'Code du salon'), faire('p', D.code, 'code'), partager, liste];
  }
  const combien = () => S.joueurs.length < 2 ? seul : `${S.joueurs.length} joueurs dans le salon.`;
  const etat = faire('p'); S.etat = () => { etat.textContent = combien(); return etat; };
  S.entree = jouer => S.montrer(faire('h2', D.code ? 'Salon privé' : 'En direct'), ...invitation(), S.etat(), bouton('Jouer', jouer, 'go'));
  function salonOuvert() { const avant = [...panneau.children], cache = panneau.hidden; S.montrer(faire('h2', 'Inviter un ami'), ...invitation(), bouton('Retour au jeu', () => { panneau.replaceChildren(...avant); panneau.hidden = cache; })); }
  S.inviter = salonOuvert;

  /* ---------- Le salon ---------- */
  S.emettre = (event, payload) => { if (canal && S.joueurs.length > 1) canal.send({ type:'broadcast', event, payload:{ ...payload, i:moi, n:S.noms[moi] } }); };
  const compte = () => { compteur.textContent = `${S.joueurs.length} joueur${S.joueurs.length > 1 ? 's' : ''}${D.code ? ' · ' + D.code : ''}`; etat.textContent = combien(); };
  S.rejoindre = pret => {
    const c = canal = D.sb.channel('playzo-' + jeu + '-' + (D.code || 'public-' + rang), { config:{ presence:{ key:moi }, broadcast:{ self:false } } });
    c.on('broadcast', { event:'m' }, ({ payload }) => {
        const qui = payload?.i; if (qui === moi || !S.joueurs.includes(qui)) return;
        S.noms[qui] = S.texte(payload.n); message(qui, payload);
      })
      .on('presence', { event:'sync' }, async () => {
        if (canal !== c) return;
        const file = Object.entries(c.presenceState()).map(([id, v]) => { if (id !== moi) S.noms[id] = S.texte(v[0]?.n); return [v[0]?.t || 0, id]; }).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map(x => x[1]);
        const place = file.indexOf(moi); if (place < 0) return;
        if (place >= MAX) {                                  // salon complet
          canal = null; await D.sb.removeChannel(c);
          if (!D.code && rang < 40) { rang++; return S.rejoindre(pret); }
          return S.montrer(faire('h2', 'Salon complet'), faire('p', `Il y a déjà ${MAX} joueurs. Réessaie dans un instant.`));
        }
        S.joueurs = file.slice(0, MAX); compte(); change();
        if (!entre) { entre = true; pret(); }
      })
      .subscribe(s => {
        if (s === 'SUBSCRIBED') c.track({ t:S.depuis, n:S.noms[moi] });
        else if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && canal === c && !entre) S.montrer(faire('h2', 'Connexion impossible'), faire('p', 'Reviens en arrière et réessaie dans un instant.'));
      });
  };
  S.depuis = Date.now();
  S.envoyer = payload => S.emettre('m', payload);
  // Un téléphone mis de côté ne doit pas figer la partie des autres : il rend sa place puis revient en fin de file.
  document.addEventListener('visibilitychange', () => {
    if (!canal || !entre) return;
    if (document.hidden) canal.untrack(); else { S.depuis = Date.now(); canal.track({ t:S.depuis, n:S.noms[moi] }); }
  });
  addEventListener('pagehide', () => { if (canal) D.sb.removeChannel(canal); });
  S.montrer(faire('h2', 'Connexion au salon…'));
  return S;
};
