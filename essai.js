// Mode essai (config.js vide) : mêmes règles que la base, gardées sur cet appareil. Rien n'est partagé.
function creerEssai() {
  const CLE = 'playzo_essai';
  const jour = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('en-CA', { timeZone:'Europe/Paris' });
  const neuf = () => ({ xp:0, pieces:100, eclairs:50, maj:Date.now(), serie:0, cadeau:'', prises:[], avatar:'zo', couleur:null, titre:null, cadre:null, fond:null, perso:{}, possede:[], records:{}, activite:{} });
  let e; try { e = Object.assign(neuf(), JSON.parse(localStorage.getItem(CLE))); } catch (x) { e = neuf(); }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) {} };
  const niv = x => Math.floor(Math.sqrt(x / 100)) + 1;
  const eclairs = () => Math.min(50, e.eclairs + Math.floor((Date.now() - e.maj) / 6e5));
  const donner = (gx, gp) => { const a = niv(e.xp); e.xp += gx; const b = niv(e.xp); gp += 100 * (b - a); e.pieces += gp; return { xp:gx, pieces:gp, niveau: b > a ? b : null }; };
  const ORDRE = Object.keys(JEUX), ACTION = ORDRE.filter(k => JEUX[k].cat === 'action');
  const lundi = () => { const d = new Date(jour()); return new Date(d - (d.getUTCDay() + 6) % 7 * 864e5).toISOString().slice(0, 10); };
  const vedette = () => ORDRE[jourParis() % ORDRE.length];
  function missions() {
    const j = Object.entries(e.activite).filter(([k]) => k.startsWith(jour() + '|')).map(([k, v]) => [k.split('|')[1], v]);
    const s = f => j.filter(([g]) => f(g)).reduce((t, [, v]) => t + v.s, 0), min = f => Math.floor(s(f) / 60);
    const jeux = j.filter(([, v]) => v.s >= 60).length, tout = min(() => true);
    const sem = Object.entries(e.activite).filter(([k]) => k.slice(0, 10) >= lundi());
    const jours = new Set(sem.filter(([, v]) => v.s >= 60).map(([k]) => k.slice(0, 10))).size;
    const pool = [['min5',0,0,5,tout,60,30], ['jeux2',0,1,2,jeux,60,30], ['vedette',0,2,3,min(g => g === vedette()),80,40],
      ['action',1,0,6,min(g => ACTION.includes(g)),90,50], ['reflexion',1,1,6,min(g => !ACTION.includes(g)),90,50], ['jeux3',1,2,3,jeux,90,50],
      ['record',2,0,1,j.filter(([, v]) => v.r).length,120,70], ['min15',2,1,15,tout,120,70], ['jeux4',2,2,4,jeux,120,70],
      ['s_jours',3,0,4,jours,250,150], ['s_minutes',3,1,60,Math.floor(sem.reduce((t, [, v]) => t + v.s, 0) / 60),250,150]];
    return pool.filter(m => m[1] === 3 || m[2] === (jourParis() + m[1]) % 3).map(([cle, g, , cible, fait, jetons, xp]) =>
      ({ cle, semaine:g === 3, cible, fait:Math.min(fait, cible), jetons, xp, prise:e.prises.includes((g === 3 ? lundi() : jour()) + '|' + cle) }));
  }
  const possede = o => e.possede.includes(o.id) || (!o.prix && !o.cents && niv(e.xp) >= o.niveau);
  const exige = (ok, m) => { if (!ok) throw new Error(m); };
  const profil = () => ({ pseudo:'Toi', avatar:e.avatar, couleur:e.couleur, titre:e.titre, cadre:e.cadre, perso:e.perso, niveau:niv(e.xp), moi:true, rang:1 });
  const f = {
    mon_etat: () => ({ ...profil(), perso:e.perso, fond:e.fond, xp:e.xp, pieces:e.pieces, eclairs:eclairs(), serie: e.cadeau >= jour(1) ? e.serie : 0, cadeau_dispo:e.cadeau !== jour(), missions:missions(), jeu_du_jour:vedette(), possede:CATALOGUE.filter(possede).map(o => o.id), boutique:[...CATALOGUE].sort((a,b) => a.niveau - b.niveau || a.prix - b.prix) }),
    mes_stats: () => { const par = {}, jours = new Set(); let secondes = 0; for (const [k, v] of Object.entries(e.activite)) { const [d, g] = k.split('|'); par[g] = (par[g] || 0) + v.s; secondes += v.s; if (v.s >= 60) jours.add(d); }
      return { records:{ ...e.records }, secondes, jeux:Object.values(par).filter(s => s >= 60).length, jours:jours.size }; },
    enregistrer: ({ p_jeu, p_score = 0, p_secondes = 0 }) => {
      let gx = 0, gp = 0; const k = jour() + '|' + p_jeu, a = e.activite[k] || (e.activite[k] = { s:0, r:false });
      if (p_secondes > 0) {
        const avant = a.s; a.s += p_secondes;
        const m = Math.floor(a.s / 60) - Math.floor(avant / 60);
        if (m > 0) { const d = eclairs(), b = Math.min(m, d); e.maj = d >= 50 ? Date.now() : e.maj + Math.floor((Date.now() - e.maj) / 6e5) * 6e5; e.eclairs = d - b; gx += 10 * (m + b); gp += 2 * (m + b); }
        if (avant < 60 && a.s >= 60) gx += 30;
      }
      if (p_score > (e.records[p_jeu] || 0)) { e.records[p_jeu] = p_score; if (a.s >= 30 && !a.r) { a.r = true; gx += 50; } }
      return donner(gx, gp);
    },
    ouvrir_cadeau: () => { exige(e.cadeau !== jour(), 'cadeau déjà ouvert'); e.serie = e.cadeau === jour(1) ? e.serie + 1 : 1; e.cadeau = jour(); return donner(20, 50 + 10 * Math.min(e.serie - 1, 6)); },
    reclamer_mission: ({ p_cle }) => { const m = missions().find(x => x.cle === p_cle); exige(m, 'mission inconnue'); exige(!m.prise, 'mission déjà réclamée'); exige(m.fait >= m.cible, 'mission non terminée');
      e.prises.push((m.semaine ? lundi() : jour()) + '|' + p_cle); let { xp, jetons } = m;
      const coffre = !m.semaine && missions().filter(x => !x.semaine).every(x => x.prise); if (coffre) { xp += 50; jetons += 100; }
      return { ...donner(xp, jetons), coffre }; },
    acheter: ({ p_objet }) => { const o = CATALOGUE.find(x => x.id === p_objet); exige(o, 'objet inconnu'); exige(!o.cents, 'cet objet ne s’achète pas avec des jetons'); exige(niv(e.xp) >= o.niveau, 'niveau insuffisant'); exige(o.type === 'recharge' || !possede(o), 'déjà à toi'); exige(o.type !== 'pack' || o.valeur.split(',').some(i => !e.possede.includes(i)), 'déjà à toi'); exige(e.pieces >= o.prix, 'pas assez de jetons');
      if (o.type === 'recharge') { exige(eclairs() < 50, 'éclairs déjà au maximum'); e.eclairs = 50; e.maj = Date.now(); } else if (o.type === 'pack') e.possede.push(...o.valeur.split(',').filter(i => !e.possede.includes(i))); else e.possede.push(o.id); e.pieces -= o.prix; },
    offrir_depart: ({ p_objet }) => { if (e.depart) return false; e.depart = p_objet; if (!e.possede.includes(p_objet)) e.possede.push(p_objet); return true; },
    equiper: ({ p_objet, p_retirer }) => { const o = CATALOGUE.find(x => x.id === p_objet); exige(o && !['recharge','pack'].includes(o.type) && possede(o), 'objet non possédé'); if (PERSO.includes(o.type)) { if (p_retirer) delete e.perso[o.type]; else e.perso[o.type] = o.valeur; } else e[o.type] = p_retirer && o.type !== 'avatar' ? null : o.valeur; },
    classement_jeu: ({ p_jeu }) => e.records[p_jeu] ? [{ ...profil(), score:e.records[p_jeu] }] : [],
    classement_general: ({ p_jours }) => { const min = p_jours ? jour(p_jours - 1) : ''; const l = Object.entries(e.activite).filter(([k, v]) => k.slice(0, 10) >= min && v.s); return l.length ? [{ ...profil(), secondes:l.reduce((t, [, v]) => t + v.s, 0), nb_jeux:new Set(l.map(([k]) => k.split('|')[1])).size }] : []; },
  };
  return { rpc: async (n, a = {}) => { try { const data = f[n](a); garder(); return { data:data ?? null, error:null }; } catch (x) { return { data:null, error:{ message:x.message } }; } } };
}
