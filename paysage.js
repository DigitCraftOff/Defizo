// Téléphone couché : remet en page les jeux pensés pour la hauteur, sans toucher à leurs fichiers.
// Ajouté dans le jeu par jouer.js ; sans effet en portrait et sur grand écran.
(() => {
  if (window.playzoPaysage) return;
  window.playzoPaysage = true;
  const couche = matchMedia('(orientation:landscape) and (max-height:520px)');
  const style = document.createElement('style');
  style.textContent = `@media (orientation:landscape) and (max-height:520px){
  /* cartes et plateaux : le titre s'efface, ses deux boutons passent à droite */
  .ecran{padding:6px 56px !important;min-height:0 !important;justify-content:flex-start !important}
  .ecran>div:has(>.tete){position:fixed;right:max(6px,env(safe-area-inset-right));top:6px;width:auto !important;margin:0 !important;z-index:5}
  .ecran .tete{display:block}.ecran .tete h1{display:none}.ecran .tete .rond{display:flex;margin:0 0 8px}.ecran .tete .outils{display:block;width:auto}
  .ecran>p{display:none}
  .ecran>.card-shadow{margin:0 auto}
  /* plateaux : les infos à gauche, le plateau sur toute la hauteur */
  .ecran>.card-shadow:has(>div>.grid){display:grid !important;grid-template-columns:200px auto;align-content:center;align-items:center;justify-items:center;width:max-content !important;max-width:none !important;column-gap:14px;padding:8px 12px !important}
  .ecran>.card-shadow:has(>div>.grid)>*{grid-column:1}
  .ecran>.card-shadow:has(>div>.grid)>div:has(>.grid){grid-column:2;grid-row:1/span 6;width:calc(100dvh - 44px) !important;max-width:none !important}
  .ecran>.card-shadow:has(>div>.grid-cols-7)>div:has(>.grid){width:calc((100dvh - 44px) * 1.12) !important}
  /* tables très hautes : deux colonnes */
  .ecran .card-shadow.deux{display:grid !important;grid-template-columns:1fr 1fr;align-items:start;align-content:start;max-width:none !important;width:100% !important;gap:8px 12px !important}
  .ecran .card-shadow.deux>*{min-width:0}
  .ecran .card-shadow.deux>:first-child,.ecran .card-shadow.deux>:last-child:is(button){grid-column:1/-1}
  .ecran .card-shadow.deux:has(table)>*{grid-column:1}.ecran .card-shadow.deux>:has(table){grid-column:2;grid-row:1/span 5}
  .ecran .card-shadow.deux .grid{justify-content:center;column-gap:2px !important}
  /* 2048 */
  main:has(>#board){display:grid !important;grid-template-columns:300px auto;column-gap:18px;align-content:center;align-items:center;width:max-content !important;max-width:none !important;padding:6px !important;margin:0 auto}
  main:has(>#board)>*{grid-column:1;margin-left:0 !important;margin-right:0 !important}
  main:has(>#board)>#board{grid-column:2;grid-row:1/span 6;width:calc(100dvh - 20px) !important;height:calc(100dvh - 20px) !important;max-width:none !important}
  main:has(>#board)>.bar{flex-wrap:wrap}main:has(>#board)>.bar button:not(#snd){flex:1 1 40% !important}main:has(>#board)>#help{font-size:12px}
}`;
  document.head.append(style);
  // Les tables de cartes changent de taille en cours de partie : on les réduit pour qu'elles tiennent.
  let zoom = 1;
  setInterval(() => {
    const c = document.querySelector('.ecran>.card-shadow,.ecran>div>.card-shadow');
    if (!c) return;
    if (!couche.matches || c.querySelector(':scope>div>.grid')) { if (c.style.zoom) c.style.zoom = ''; zoom = 1; return; }
    const h = c.getBoundingClientRect().height / (+c.style.zoom || 1);
    if (!c.classList.contains('deux') && c.children.length > 2 && h > (innerHeight - 14) * 1.65) return void c.classList.add('deux');
    if (c.classList.contains('deux') && c.children.length <= 2) c.classList.remove('deux');
    const z = Math.round(Math.max(.64, Math.min(1, (innerHeight - 14) / h)) * 50) / 50;
    if (z !== zoom || +c.style.zoom !== z) c.style.zoom = zoom = z;
  }, 500);
})();
