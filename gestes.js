// Ajouté à chaque jeu par jouer.js : sur téléphone, un doigt qui glisse doit commander le jeu,
// pas faire bouger la page (sinon le navigateur, surtout sur iPhone, reprend le geste en cours de route).
(() => {
  const defile = el => {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      const s = getComputedStyle(el), page = el === document.documentElement || el === document.body;
      const y = el.scrollHeight > el.clientHeight + 1 && (/(auto|scroll)/.test(s.overflowY) || (page && s.overflowY !== 'hidden'));
      const x = el.scrollWidth > el.clientWidth + 1 && /(auto|scroll)/.test(s.overflowX);
      if (x || y) return true;
    }
    return false;
  };
  document.documentElement.style.overscrollBehavior = 'none';
  let libre = false;
  addEventListener('touchstart', e => { libre = defile(e.target); }, { capture:true, passive:true });
  addEventListener('touchmove', e => { if (!libre && e.cancelable && e.target.type !== 'range') e.preventDefault(); }, { capture:true, passive:false });
})();
