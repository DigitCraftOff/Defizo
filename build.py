# Génère les pages du site. Lancer : python3 build.py
import json
exec(open('catalogue.py').read())
exec(open('jeux.py').read())
NAV=[('index.html','jeux','Jeux'),('defis.html','cible','Défis'),('clan.html','blason','Clan'),('boutique.html','sac','Boutique'),('classements.html','coupe','Scores'),('compte.html','compte','Profil')]
SCRIPTS='<script src="config.js"></script><script src="supabase-client.js"></script><script src="catalogue.js"></script><script src="jeux.js"></script><script src="fiches.js"></script><script src="essai.js"></script><script src="marque.js"></script><script src="commun.js"></script>'
def tete(titre):
    return f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{titre}</title><meta name="theme-color" content="#2a3bd6"><link rel="icon" href="icones/icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icones/180.png"><link rel="manifest" href="manifest.webmanifest">
<link rel="preconnect" href="https://qhebiftctgzlmeisokmh.supabase.co" crossorigin><link rel="stylesheet" href="style.css">'''
def nav(ici): return ''.join(f'<a href="{u}" data-ic="{i}"{" aria-current=page" if u==ici else ""}>{t}</a>' for u,i,t in NAV)
def entete(ici): return f'<header class="haut"><div><a class="logo" href="index.html" data-logo aria-label="Défizo, accueil"></a><nav>{nav(ici)}</nav><div class="bourse" id="bourse"></div><a class="cloche" id="cloche" href="notifications.html" data-ic="cloche" aria-label="Notifications"{" aria-current=page" if ici=="notifications.html" else ""} hidden></a></div></header>'
def onglets(ici): return f'<nav class="onglets" aria-label="Navigation">{nav(ici)}</nav>'
PIED='<footer class="pied"><span data-logo></span><p>Des petits jeux faits maison.</p><a href="conditions.html">Conditions et confidentialité</a> <a href="cgv.html">Conditions de vente</a> <button type="button" class="lien" data-probleme>Signaler un problème</button></footer>'
PAGES={}
def page(nom,titre,corps,js='',large=False,avant=''):
    PAGES[nom]=dict(titre=titre,corps=corps,js=js,large=large,avant=avant)
    classe='' if large else ' class="etroit"'
    open(nom,'w').write(f'''{tete(titre+" · Défizo" if nom!="index.html" else "Défizo")}</head><body>
{entete(nom)}
{avant}<main{classe}>{corps}</main>
{PIED}
{onglets(nom)}
{SCRIPTS}
<script>
(()=>{{
{js}
}})();
</script></body></html>''')

# ---------- Chat : général, clan, amis ----------
page('chat.html','Chat','''<h1>Chat</h1>
<p class="vide" id="t-hors" hidden></p>
<div id="t-tout" hidden><nav class="puces onglets-amis" id="t-onglets" aria-label="Discussions"><button type="button" data-o="general">Général</button><button type="button" data-o="clan">Clan<em id="t-nc"></em></button><button type="button" data-o="amis">Amis<em id="t-na"></em></button></nav>
<p class="note" id="t-regle"></p>
<div id="t-amis"></div>
<section class="carte" id="t-boite"></section></div>''',r'''
const $=i=>document.getElementById(i); let fil=null, ami='';
const REGLES={general:'Tout le monde peut lire. Reste poli et ne donne jamais ton nom, ton adresse, ton numéro ou ton école. Écris @pseudo pour prévenir quelqu’un. Touche un message pour le signaler ou bloquer son auteur.',clan:'Visible des membres de ton clan.',amis:'Messages privés avec tes amis acceptés.'};
function ouvrir(qui,accueil){fil?.arreter(); $('t-boite').hidden=false; const z=el('div'); $('t-boite').replaceChildren(z); fil=discussion(z,qui,accueil)}
function compteurs(){$('t-nc').textContent=nonLus.clan||''; $('t-na').textContent=Object.values(nonLus.amis||{}).reduce((t,x)=>t+x,0)||''}
async function amis(){
  const {data,error}=await sb.rpc('mes_amis'); const l=(data||[]).filter(a=>a.mutuel);
  if(error||!l.length){const p=el('p','vide','Pas encore d’ami à qui écrire. '), a=el('a','bouton plein','Ajouter des amis'); a.href='amis.html'; $('t-amis').replaceChildren(p,a); $('t-boite').hidden=true; return}
  $('t-amis').replaceChildren(...l.map(a=>{const b=el('button','t-ami'+(a.pseudo===ami?' choisi':''),a.pseudo); b.type='button'; const n=nonLus.amis?.[a.pseudo]; if(n)b.append(el('em','compteur',n));
    b.onclick=()=>{ami=a.pseudo; delete nonLus.amis?.[ami]; compteurs(); amis(); ouvrir(ami,'Écris le premier message.')}; return b}));
}
async function onglet(o){
  o=REGLES[o]?o:'general'; fil?.arreter(); fil=null; $('t-boite').hidden=true; $('t-amis').replaceChildren(); $('t-regle').textContent=REGLES[o];
  $('t-onglets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o));
  if(o==='general')ouvrir(false,'Personne n’a encore écrit. Lance la discussion !');
  if(o==='clan'){const {data}=await sb.rpc('mon_clan'); if(data){ouvrir(null,'Dis bonjour à ton clan.'); nonLus.clan=0; compteurs()} else {const a=el('a','bouton plein','Trouver un clan'); a.href='clan.html'; $('t-amis').replaceChildren(el('p','vide','Tu n’es dans aucun clan.'),a)}}
  if(o==='amis'){ami=''; await amis()}
}
$('t-onglets').querySelectorAll('button').forEach(b=>b.onclick=()=>onglet(b.dataset.o));
(async()=>{
  const {user,pseudo}=await moi().catch(()=>({}));
  if(!sb||!pseudo){$('t-hors').hidden=false; const a=el('a','bouton plein',user?'Choisir mon pseudo':'Me connecter'); a.href='compte.html'; $('t-hors').replaceChildren('Connecte-toi pour discuter.',el('br'),a); return}
  $('t-tout').hidden=false; const n=await sb.rpc('non_lus'); if(!n.error&&n.data)nonLus=n.data; compteurs(); onglet(location.hash.slice(1));
})();''')

# ---------- Accueil ----------
page('index.html','Jeux','''<div class="journee" id="journee" hidden>
<a href="compte.html" id="j-moi"></a><a href="defis.html" data-ic="cadeau"><div><b>Cadeau du jour</b><small id="j-cadeau"></small></div></a><a href="defis.html" data-ic="cible"><div><b>Missions</b><small id="j-mission"></small></div></a></div>
<a class="reprendre" id="reprendre" hidden><img alt=""><div><small>Reprendre</small><b></b><span></span></div><em class="bouton plein">Jouer</em></a>
<section class="parcours" id="parcours" aria-labelledby="p-titre"><div class="p-tete"><h2 id="p-titre">Le parcours du jour</h2><p id="p-etat"></p></div><ol id="p-jeux"></ol></section>
<a class="ban-tournoi" id="ban-tournoi" href="defis.html"><img id="bt-img" alt=""><span><b id="bt-nom"></b><small>Tournoi de la semaine : une couronne à gagner</small></span></a>
<div class="familles" id="familles"></div>
<a class="salon-accueil" href="chat.html"><div><b>Le chat de Défizo</b><small id="salon-dernier">Viens discuter avec les autres joueurs.</small></div><em class="bouton plein">Discuter</em></a>
<div class="tete" id="liste"><h2 id="titre-liste">Tous les jeux</h2><div class="puces" id="filtres"></div></div>
<div class="outils"><input class="chercher" id="chercher" type="search" placeholder="Chercher un jeu" aria-label="Chercher un jeu" autocomplete="off"><select id="tri" aria-label="Ranger les jeux"><option value="famille">Par famille</option><option value="az">De A à Z</option><option value="records">Mes records d’abord</option></select><button type="button" id="hasard">Au hasard</button></div>
<div id="rayons"></div>
<div class="grille" id="grille" hidden></div><p class="vide" id="aucun" hidden></p>
<a class="vedettes" id="vedettes" href="vestiaire.html"><span class="troupe" id="troupe" aria-hidden="true"></span><span class="texte-v"><b>Crée ton personnage</b><small>Habits, montures et skins légendaires pour ton Zo</small></span><em class="bouton plein">Ouvrir le vestiaire</em></a>
<a class="annonce" href="boutique.html"><span id="a-zo"></span><div><b>Les packs sont arrivés</b><small>Fondateur, Cosmos, Féerie et Découverte, à essayer sur ta carte.</small></div><em class="bouton plein">Voir</em></a>
<section class="carte haut-du-tableau"><div class="tete"><h2>Les plus gros récolteurs de la semaine</h2><a class="bouton" href="classements.html">Tous les classements</a></div><div id="podium"></div></section>''',r'''
if(sb)sb.rpc('lire_general',{p_nb:5}).then(({data})=>{const m=(data||[]).filter(x=>x.texte!=null).pop(); if(m)document.getElementById('salon-dernier').textContent=`${m.moi?'Toi':m.pseudo} : ${m.texte}`;},()=>{});
const $=i=>document.getElementById(i), ids=Object.keys(JEUX);
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
let favoris=lire('playzo_favoris',[]), filtre='tout';
const plat=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const src=n=>typeof IMG!=='undefined'?IMG[n]:`img/${n}.webp`;   // l'aperçu embarque les images
const deFamille=f=>ids.filter(k=>JEUX[k].fam===f);
const RECENTS=['patinoire','ileauxtrous','cahincaha','lignedefond','quilledor'].filter(k=>JEUX[k]);
const SELECTIONS=[   // des envies, à côté des familles
  ['À jouer à plusieurs','<circle cx="8" cy="9" r="3.5"/><circle cx="16.5" cy="10" r="3"/><path d="M2.5 20c0-7 11-7 11 0M14 16c3-2 8-1 8 4"/>','#d93f27',[...DUELS,...SALONS,...DIRECTS]],
  ['Une partie en deux minutes','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>','#0d6b4a',['zephyr','coincoin','enretard','lame','gloup','gouache','yams','morpion','gratteciel','flipper']],
  ['Pour jouer au calme','<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.500z"/>','#3d3f8f',['jardindesneuf','chatsperches','lareussite','triomarche','sirops','demontage','estran','miettes','tousabord','envol','deneige','lacueillette']]];

/* ---- La vitrine : cinq jeux qui défilent, celui du jour en premier ---- */
const duJour=ids[jourParis()%ids.length];   // le même pour tout le monde
const vedettes=[duJour];
for(const f of Object.keys(FAM)){ const l=deFamille(f).filter(k=>!JEUX[k].paysage&&!vedettes.includes(k)); if(l.length&&vedettes.length<5&&JEUX[duJour].fam!==f) vedettes.push(l[(jourParis()+l.length)%l.length]); }
let rang=0, minuteur=0, arret=false;
const scene=$('u-scene'), points=$('u-points'), une=scene.closest('.une');
scene.replaceChildren(...vedettes.map((k,i)=>{const f=el('button','tel'), img=el('img'); img.src=src(k+'-h'); img.alt=''; if(JEUX[k].paysage) img.style.objectFit='contain';
  f.type='button'; f.setAttribute('aria-label','Voir '+JEUX[k].nom); f.append(img); f.onclick=()=>i===rang?$('u-jouer').click():aller_a(i); return f}));
points.replaceChildren(...vedettes.map((k,i)=>{const b=el('button'), img=el('img'); b.type='button'; img.src=src(k); img.alt=''; b.setAttribute('aria-label',JEUX[k].nom); b.append(img,el('i')); b.onclick=()=>aller_a(i); return b}));
function aller_a(i){
  rang=(i+vedettes.length)%vedettes.length; const k=vedettes[rang], j=JEUX[k], n=vedettes.length;
  $('u-jour').textContent=k===duJour?'Le jeu du jour':FAM[j.fam].nom;
  $('u-nom').textContent=j.nom; $('u-desc').textContent=j.desc; $('u-jouer').href='jouer.html?j='+k;
  [...scene.children].forEach((t,x)=>{let d=(x-rang+n)%n; if(d>n/2)d-=n; t.dataset.p=Math.abs(d)<2?d:'loin'; t.tabIndex=Math.abs(d)<2?0:-1});
  [...points.children].forEach((b,x)=>b.setAttribute('aria-current',x===rang));
  une.closest('body').style.setProperty('--scene',FAM[j.fam].c);
  const z=une.querySelector('.texte'); z.classList.remove('change'); void z.offsetWidth; z.classList.add('change');
  clearTimeout(minuteur); if(!arret&&!calme()) minuteur=setTimeout(()=>{ if(!une.isConnected)return; const l=document.getElementById('lecteur'); if(document.hidden||(l&&!l.hidden)){aller_a(rang);return} aller_a(rang+1)},5000);
  une.classList.toggle('tourne-seul',!arret&&!calme());
}
une.onpointerenter=e=>{if(e.pointerType==='mouse'){arret=true;clearTimeout(minuteur);une.classList.remove('tourne-seul')}};
une.onpointerleave=e=>{if(e.pointerType==='mouse'&&arret){arret=false;aller_a(rang)}};
let x0=null; scene.onpointerdown=e=>x0=e.clientX; scene.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>35)aller_a(rang+(e.clientX<x0?1:-1)); x0=null};
$('a-zo').innerHTML=zoSVG('cadeau'); $('u-zo').innerHTML=zoSVG('salut');
$('u-deco').innerHTML=[[6,18,26,0],[46,8,18,-3],[53,72,34,-6],[33,88,16,-2],[95,14,22,-5],[92,80,28,-1]].map(([x,y,t,d])=>`<i style="left:${x}%;top:${y}%;width:${t}px;animation-delay:${d}s">${ICONES.jeton}</i>`).join('');

/* ---- Les cartes ---- */
function carte(k){
  const j=JEUX[k], c=el('article','jeu'), img=el('img'), a=el('a'), f=el('button');
  img.src=src(k); img.alt=''; img.style.objectPosition=j.pos; img.loading='lazy';
  a.href='jouer.html?j='+k; a.setAttribute('aria-label','Jouer à '+j.nom);
  f.type='button'; f.dataset.fav=k; f.innerHTML=ICONES.coeur; f.setAttribute('aria-label','Favori : '+j.nom); f.setAttribute('aria-pressed',favoris.includes(k));
  f.onclick=()=>{const oui=!favoris.includes(k);favoris=oui?[...favoris,k]:favoris.filter(x=>x!==k);try{localStorage.setItem('playzo_favoris',JSON.stringify(favoris))}catch(e){}
    document.querySelectorAll(`[data-fav="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',oui)); if(oui)coeurs(f); if(filtre==='fav')montrer()};
  const info=el('a','info','?'); info.href='jeu.html?j='+k; info.setAttribute('aria-label','Règles et classement : '+j.nom);
  c.style.setProperty('--c',j.c); c.append(img,el('h3','',j.nom),el('p','',j.genre),a,f,info);
  const record=j.lire(); if(record)c.append(el('span','record','Record '+nombre(record))); else if(j.nouveau)c.append(el('span','record neuf','Nouveau'));
  c.onpointermove=e=>{if(e.pointerType!=='mouse'||calme())return; const r=c.getBoundingClientRect(); c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*12+'deg'); c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*10+'deg')};
  c.onpointerleave=()=>{c.style.removeProperty('--rx');c.style.removeProperty('--ry')};
  return c;
}

/* ---- Les rayons : une rangée par famille ---- */
const voir=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){voir.unobserve(e.target);entree(e.target.querySelectorAll('.jeu'))}}),{threshold:.2});
function rayon(cle,nom,icone,couleur,liste){
  const s=el('section','rayon'), t=el('div','rayon-tete'), h=el('h3'), rail=el('div','rail');
  s.style.setProperty('--f',couleur); const i=el('span','insigne'); i.innerHTML=icone; h.append(i,nom,el('small','',liste.length+' jeux'));
  const fleche=(sens,texte,d)=>{const b=el('button','fleche');b.type='button';b.setAttribute('aria-label',texte+' : '+nom);b.innerHTML=picto(d);b.onclick=()=>rail.scrollBy({left:sens*rail.clientWidth*.8,behavior:calme()?'auto':'smooth'});return b};
  const g=fleche(-1,'Précédents','<path d="M15 5l-7 7 7 7"/>'), d=fleche(1,'Suivants','<path d="M9 5l7 7-7 7"/>');
  t.append(h); if(cle){const tout=el('button','tout','Tout voir'); tout.type='button'; tout.onclick=()=>choisir(cle,true); t.append(tout)} t.append(g,d);
  rail.append(...liste.map(carte)); const bords=()=>{g.disabled=rail.scrollLeft<8; d.disabled=rail.scrollLeft>rail.scrollWidth-rail.clientWidth-8; const tient=rail.scrollWidth<=rail.clientWidth+8; g.hidden=d.hidden=tient};
  rail.onscroll=bords; new ResizeObserver(bords).observe(rail);
  s.append(t,rail); voir.observe(s); return s;
}
const etoile=picto('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.800l-5.4 2.9 1.100-6.100-4.500-4.200 6.100-.8z"/>');

/* ---- La liste ---- */
const enGrille=new Map();
function montrer(){
  const q=plat($('chercher').value.trim()), tri=$('tri').value, rayons=filtre==='tout'&&!q&&tri==='famille';
  $('rayons').hidden=!rayons; $('grille').hidden=rayons;
  $('titre-liste').textContent=filtre==='tout'?'Tous les jeux':filtre==='fav'?'Mes favoris':FAM[filtre].nom;
  if(rayons){ voir.disconnect(); $('rayons').replaceChildren(rayon(null,'Nouveautés',etoile,'#f0533a',RECENTS),...Object.entries(FAM).map(([f,v])=>rayon(f,v.nom,v.ic,v.c,deFamille(f))),...SELECTIONS.map(([n,d,c,l])=>rayon(null,n,picto(d),c,l.filter(k=>JEUX[k])))); $('aucun').hidden=true; return }
  let liste=ids.filter(k=>(filtre==='tout'||(filtre==='fav'?favoris.includes(k):JEUX[k].fam===filtre))&&plat(JEUX[k].nom+' '+JEUX[k].genre+' '+FAM[JEUX[k].fam].nom).includes(q));
  if(tri==='az')liste.sort((a,b)=>JEUX[a].nom.localeCompare(JEUX[b].nom,'fr'));
  if(tri==='records')liste.sort((a,b)=>!!JEUX[b].lire()-!!JEUX[a].lire());
  // chaque carte glisse de son ancienne place vers la nouvelle
  const avant=new Map([...$('grille').children].map(c=>[c,c.getBoundingClientRect()]));
  const cartes=liste.map(k=>{if(!enGrille.has(k))enGrille.set(k,carte(k)); return enGrille.get(k)});
  $('grille').replaceChildren(...cartes);
  if(!calme()) cartes.forEach(c=>{const a=avant.get(c), n=c.getBoundingClientRect();
    if(a&&a.width) c.animate([{translate:`${a.left-n.left}px ${a.top-n.top}px`},{translate:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'});
    else c.animate([{scale:.7,opacity:0},{scale:1,opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1.2)'})});
  $('aucun').textContent=q?'Aucun jeu à ce nom.':'Aucun favori pour l’instant. Touche le cœur d’un jeu pour le garder ici.';
  $('aucun').hidden=liste.length>0;
}
function choisir(f,defiler){
  filtre=f; $('filtres').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===f));
  document.querySelectorAll('.famille').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===f)); montrer();
  if(defiler)$('liste').scrollIntoView({behavior:calme()?'auto':'smooth'});
}
$('filtres').replaceChildren(...[['tout','Tous'],...Object.entries(FAM).map(([f,v])=>[f,v.court]),['fav','Favoris']].map(([f,n])=>{const b=el('button','',n);b.type='button';b.dataset.f=f;b.setAttribute('aria-pressed',f===filtre);b.onclick=()=>choisir(f);return b}));
$('familles').replaceChildren(...Object.entries(FAM).map(([f,v])=>{const b=el('button','famille'), ev=el('span','eventail'), l=deFamille(f);
  b.type='button'; b.dataset.f=f; b.setAttribute('aria-pressed','false'); b.style.setProperty('--f',v.c);
  ev.append(...l.slice(0,3).map(k=>{const i=el('img');i.src=src(k);i.alt='';return i}));
  const t=el('span','nom'); t.innerHTML=v.ic; t.append(v.nom); b.append(ev,t,el('small','',l.length+' jeux')); b.onclick=()=>choisir(filtre===f?'tout':f,filtre!==f); return b}));
$('chercher').oninput=montrer;
$('hasard').onclick=()=>{ // un jeu tiré au sort, de préférence jamais essayé, après une petite roulette
  const jamais=ids.filter(k=>!JEUX[k].lire()), l=jamais.length?jamais:ids, k=l[Math.floor(Math.random()*l.length)];
  const partir=()=>{const a=el('a'); a.href='jouer.html?j='+k; document.body.append(a); a.click(); a.remove()};
  if(calme())return partir();
  const f=el('div','roulette'), boite=el('div','boite'), img=el('img'), nom=el('b','','On tire au sort…'); f.setAttribute('role','status'); img.alt='';
  boite.append(img,nom); f.append(boite); document.body.append(f);
  let n=0, t=0, fini=false; const fin=()=>{fini=true;clearTimeout(t);f.remove()}; f.onclick=fin;
  const tour=()=>{ if(fini||!f.isConnected)return;
    if(n<14){ img.src=src(ids[Math.floor(Math.random()*ids.length)]); img.animate([{translate:'0 -22px',opacity:.3},{translate:'0 0',opacity:1}],{duration:90}); t=setTimeout(tour,60+n*n); n++ }
    else { img.src=src(k); nom.textContent=JEUX[k].nom; boite.classList.add('gagne'); boite.append(confettis()); t=setTimeout(()=>{if(f.isConnected){fin();partir()}},900) } };
  tour() };
$('tri').onchange=montrer;
function reprendre(){
  let k=null; try{k=localStorage.getItem('dernier')}catch(e){} const r=$('reprendre'), j=Object.hasOwn(JEUX,k)?JEUX[k]:null; r.hidden=!j; if(!j)return;
  r.href='jouer.html?j='+k; r.querySelector('img').src=src(k); r.querySelector('b').textContent=j.nom;
  r.querySelector('span').textContent=j.lire()?'Ton record : '+nombre(j.lire()):j.genre;
}
function leParcours(){
  const p=parcours(), trois=jeuxDuParcours(), n=trois.filter(k=>p.faits.includes(k)).length;
  $('p-etat').textContent=(n===3?'Terminé, reviens demain.':n?n+' sur 3. Encore un effort.':'Joue une minute à chacun.')+(p.serie?' Série : '+p.serie+(p.serie>1?' jours.':' jour.'):'');
  $('p-jeux').replaceChildren(...trois.map(k=>{const li=el('li',p.faits.includes(k)?'fait':''), a=el('a'), img=el('img'); a.href='jouer.html?j='+k; img.src=src(k); img.alt=''; a.append(img,el('b','',JEUX[k].nom),el('small','',p.faits.includes(k)?'Fait':JEUX[k].genre)); li.append(a); return li}));
  $('parcours').classList.toggle('fini',n===3);
}
// Fin d'année : quelques flocons sur la vitrine.
function saison(){
  const d=new Date(), m=d.getMonth(), q=d.getDate(); if(!((m===11&&q>=15)||(m===0&&q<=6))||calme())return;
  const n=el('span','flocons'); n.setAttribute('aria-hidden','true');
  for(let i=0;i<26;i++){const f=el('i'); f.style.cssText=`left:${(i*37)%100}%;--t:${5+i%5}px;animation-duration:${7+i%6}s;animation-delay:${-(i*1.3)%11}s`; n.append(f)}
  une.append(n);
}
async function journee(){
  const e=api&&(await api.rpc('mon_etat')).data; $('journee').hidden=!e; if(!e)return;
  const bas=100*(e.niveau-1)**2, haut=100*e.niveau**2, m=$('j-moi');
  m.innerHTML=avatarSVG(e.avatar,e.cadre,e.perso)+'<div><b></b><small></small><div class="jauge"><i></i></div></div>';
  m.querySelector('b').textContent=`${e.pseudo}, niveau ${e.niveau}`; m.querySelector('small').textContent=`Encore ${haut-e.xp} XP pour le niveau ${e.niveau+1}`;
  m.querySelector('i').style.width=100*(e.xp-bas)/(haut-bas)+'%';
  $('j-cadeau').textContent=e.cadeau_dispo?'Il t’attend':'Ouvert. Reviens demain';
  const jour=e.missions.filter(x=>!x.semaine), pretes=e.missions.filter(x=>!x.prise&&x.fait>=x.cible).length;
  $('j-mission').textContent=pretes?`${pretes} à encaisser`:`${jour.filter(x=>x.prise).length} sur 3 aujourd’hui`;
}
// Trois personnages en vitrine ; le tien au milieu quand tu es connecté.
async function troupe(){
  const e=api&&(await api.rpc('mon_etat')).data;
  const modeles=[['zo',{tenue:'marin',monture:'nuage',objet:'ballons'}],
    e?[e.avatar,e.perso]:['zo',{tenue:'roi',monture:'licorne',aura:'etincelles',pelage:'rose'}],
    ['zo',{monture:'skate',chapeau:'casquette'}]];
  $('troupe').replaceChildren(...modeles.map(([a,p])=>{const s=el('span');s.innerHTML=persoSVG(a,p);return s}));
}
async function assidus(){
  const r=api?await api.rpc('classement_jetons',{p_jours:7}):{error:true};
  $('podium').replaceChildren(r.error?el('p','vide','Le classement n’est pas disponible pour le moment.'):tableau(r.data.slice(0,3),l=>nombre(l.jetons)+' jetons'));
}
{const t=jeuDuTournoi(); $('bt-img').src=src(t); $('bt-nom').textContent=JEUX[t].nom;}
aller_a(0); leParcours(); saison(); addEventListener('pageshow',e=>{if(e.persisted)leParcours()}); montrer(); entree($('familles').children); reprendre(); journee(); assidus(); troupe(); accueillir();''',large=True,avant='''<section class="une"><span class="deco" id="u-deco" aria-hidden="true"></span><div><div class="zone"><div class="texte" aria-live="off"><p class="jour" id="u-jour"></p><h1 id="u-nom"></h1><p id="u-desc"></p></div><div class="actions"><a class="bouton plein gros" id="u-jouer" href="#">Jouer</a><span id="u-zo"></span></div><div class="points" id="u-points"></div></div><div class="podiums" id="u-scene"></div></div></section>
<div id="ban-saison" class="en-tete"></div>
''')

# ---------- Défis : cadeau, missions, récompenses ----------
page('defis.html','Défis','''<div class="titre-zo"><div><h1>Défis</h1><p class="sous" id="etat">Chargement…</p></div><span id="zo"></span></div>
<div id="ban-saison"></div>
<section class="carte tournoi" id="tournoi"><div class="tournoi-tete"><img id="to-img" alt=""><div><h2>Tournoi de la semaine</h2><p id="to-nom"></p><small id="to-reste"></small></div><a class="bouton plein" id="to-jouer" href="#">Jouer</a></div>
<div class="recompense" id="to-prix" hidden><p id="to-resultat"></p><button type="button" class="plein" id="to-prendre">Prendre ma récompense</button></div>
<p class="note">Ton meilleur score de la semaine compte, même sous ton record. 1er : 500 jetons, couronne et titre Champion. 2e et 3e : 350 et 250 jetons, et la couronne. Tous les joueurs : 80 jetons et le fanion.</p><div class="roi" id="to-roi" hidden></div><div id="to-liste"></div></section>
<div id="contenu" hidden>
<section class="carte"><div class="ligne"><h2 data-ic="cadeau">Cadeau du jour</h2><button class="plein" id="cadeau">Ouvrir</button></div><p class="note" id="serie"></p><ol class="semaine" id="piste"></ol></section>
<section class="carte"><div class="ligne"><h2 data-ic="cible">Aujourd’hui</h2><span class="note" id="reste"></span></div><div id="m-jour"></div><p class="coffre" id="coffre"></p></section>
<section class="carte"><h2 data-ic="coupe">Cette semaine</h2><div id="m-semaine"></div></section>
<section class="carte"><h2>Offerts en montant de niveau</h2><p class="note" id="niveau"></p><div class="chemin" id="chemin"></div></section></div>''',r'''
const $=i=>document.getElementById(i); let occupe=false;
$('zo').innerHTML=zoSVG('cadeau');
function mission(m,e){
  const d=el('div','mission'+(m.prise?' faite':'')), g=el('div'), j=el('div','jauge'), i=el('i'), b=el('button',m.fait>=m.cible&&!m.prise?'plein':'');
  i.style.width=100*m.fait/m.cible+'%'; j.append(i);
  const gain=el('small'); gain.innerHTML=ICONES.jeton; gain.append(`${m.jetons} jetons et ${m.xp} XP`);
  g.append(el('b','',texteMission(m,e)),j,gain);
  if(m.prise){b.innerHTML=ICONES.coche;b.disabled=true;b.setAttribute('aria-label','Terminée')}
  else if(m.fait>=m.cible){b.textContent='Encaisser';b.onclick=()=>agir('reclamer_mission',{p_cle:m.cle})}
  else{b.textContent=`${m.fait}/${m.cible}`;b.disabled=true}
  d.append(g,b); return d;
}
async function montrer(){
  const e=api&&(await api.rpc('mon_etat')).data;
  if(!e){$('contenu').hidden=true;$('etat').innerHTML='Connecte-toi et choisis un pseudo dans <a href="compte.html">Compte</a> pour relever les défis.';return}
  $('contenu').hidden=false; $('etat').textContent='De nouvelles missions chaque jour à minuit.';
  $('cadeau').disabled=!e.cadeau_dispo; $('cadeau').textContent=e.cadeau_dispo?'Ouvrir':'Ouvert';
  $('serie').textContent=e.serie?`${e.serie} jour${e.serie>1?'s':''} d’affilée. Ne casse pas la série.`:'Reviens chaque jour : le cadeau grossit pendant 7 jours.';
  const rang=Math.min(7,e.cadeau_dispo?e.serie+1:e.serie);
  $('piste').replaceChildren(...[1,2,3,4,5,6,7].map(n=>{const li=el('li',n<rang||(n===rang&&!e.cadeau_dispo)?'pris':n===rang?'ici':'');li.innerHTML=(li.className==='pris'?ICONES.coche:ICONES.jeton);li.append(el('b','',40+10*n),el('small','',n<7?'J'+n:'J7+'));return li}));
  const jour=e.missions.filter(m=>!m.semaine), pris=jour.filter(m=>m.prise).length;
  $('reste').textContent=`${pris} sur 3`;
  $('m-jour').replaceChildren(...jour.map(m=>mission(m,e)));
  $('coffre').textContent=pris===3?'Coffre du jour ouvert. À demain !':'Termine les 3 : coffre bonus de 100 jetons et 50 XP.';
  $('m-semaine').replaceChildren(...e.missions.filter(m=>m.semaine).map(m=>mission(m,e)));
  $('niveau').textContent=`Tu es au niveau ${e.niveau}.`;
  const cadeaux=e.boutique.filter(o=>!o.prix&&!o.cents&&o.niveau>1).sort((a,b)=>a.niveau-b.niveau);
  $('chemin').replaceChildren(...cadeaux.map(o=>{const c=el('div',e.niveau>=o.niveau?'acquis':''),v=el('span','apercu');v.innerHTML=vignette(o);c.append(v,el('b','',o.nom),el('small','','Niveau '+o.niveau));return c}));
}
async function agir(nom,args){
  if(occupe)return; occupe=true;
  const depart=document.activeElement?.getBoundingClientRect();
  const {data,error}=await api.rpc(nom,args);
  if(!error&&data.pieces)pluie(depart);
  if(error)fete('Impossible',[error.message+'.'],'salut');
  else fete(data.coffre?'Coffre du jour !':data.niveau?`Niveau ${data.niveau} !`:'C’est gagné',[`+${data.pieces} jetons`,`+${data.xp} XP`],data.coffre||data.niveau?'coupe':'cadeau');
  await montrer(); await bourse(); occupe=false;
}
$('cadeau').onclick=()=>agir('ouvrir_cadeau');
async function tournoi(){
  const id=jeuDuTournoi(), j=JEUX[id], reste=7-(jourParis()+3)%7;
  $('to-img').src=typeof IMG!=='undefined'?IMG[id]:`img/${id}.webp`; $('to-nom').textContent=j.nom; $('to-jouer').href='jouer.html?j='+id;
  $('to-reste').textContent=reste>1?`Encore ${reste} jours, nouveau jeu lundi.`:'Dernier jour !';
  const r=sb?await sb.rpc('mon_tournoi'):{error:true};
  if(r.error||!r.data){$('to-liste').replaceChildren(el('p','vide',sb?'Le classement du tournoi n’est pas encore disponible.':'Le classement du tournoi s’affiche avec un compte en ligne.'));return}
  const t=r.data, p=t.precedent;
  $('to-prix').hidden=!p||p.reclame; if(p)$('to-resultat').textContent=`La semaine dernière, tu as fini ${p.rang===1?'1er':p.rang+'e'} à ${JEUX[p.jeu]?.nom||p.jeu}.`;
  const roi=t.classement[0]; $('to-roi').hidden=!roi;
  if(roi){const f=el('span'), d=el('div'); f.innerHTML=persoSVG(roi.avatar,roi.perso); d.append(el('small','','En tête cette semaine'),nomme(el('b','',roi.pseudo),roi.pseudo),el('small','',nombre(roi.score)+' '+j.unite)); $('to-roi').replaceChildren(f,d)}
  $('to-liste').replaceChildren(tableau(t.classement,l=>nombre(l.score)));
}
$('to-prendre').onclick=async()=>{const b=$('to-prendre'); b.disabled=true; const {data,error}=await sb.rpc('reclamer_tournoi');
  if(error)fete('Impossible',[error.message+'.'],'salut'); else{fete('Récompense du tournoi',[`+${data.jetons} jetons`,data.rang<=3?'La couronne de champion est à toi':'Le fanion est à toi'],'coupe'); await tournoi(); await montrer(); bourse()} b.disabled=false};
montrer(); tournoi();''')

# ---------- Boutique ----------
BOUTIQUE_CORPS='''<h1>Boutique</h1><p class="sous" id="etat">Chargement…</p><div id="contenu" hidden>
<section class="joueur garde-robe" id="joueur" aria-label="Ton personnage"><span id="j-av"></span><div><strong id="j-nom"></strong><span id="j-titre"></span><small id="j-niveau"></small></div><a class="bouton" id="vers" href="vestiaire.html">Mon vestiaire</a></section>
<div class="essayage" id="essayage" hidden><span id="e-av"></span><div><b id="e-nom"></b><small id="e-info"></small></div><button id="e-action"></button></div>
<section id="legendes" aria-labelledby="t-leg"><h2 id="t-leg">Les légendaires</h2><p>Des skins animés et des montures rares, à gagner en jouant.</p><div class="rail-leg" id="rail-leg"></div></section><div class="puces" id="ensembles"></div><div class="puces" id="onglets-b" role="tablist"></div><p class="note" id="collection"></p>
<div class="grille-b" id="rayon"></div>
<p class="note" style="margin-top:20px">Les jetons se gagnent en jouant ; le pass de saison en ajoute à ses paliers. Les articles payés par carte ne donnent aucun avantage dans les jeux.</p></div>
<div class="feuille" id="feuille" hidden><form><h2 id="p-nom"></h2><p id="p-prix"></p><p class="note" id="p-info"></p>
<label class="case" id="p-case"><input type="checkbox" id="p-accord" required><span>J’accepte les <a href="cgv.html" target="_blank">conditions de vente</a>. Je veux l’article tout de suite et je renonce à mon droit de rétractation. J’ai 18 ans, ou l’accord d’un parent.</span></label>
<button class="plein gros" id="p-payer">Payer par carte</button><button type="button" id="p-fermer">Fermer</button></form></div>'''
BOUTIQUE_JS=r'''
const $=i=>document.getElementById(i);
const RAYONS={avatar:'Personnages',tete:'Expressions',dos:'Dos',cou:'Cou',pelage:'Pelages',costume:'Costumes',monture:'Montures',visage:'Visage',tenue:'Hauts',bas:'Bas',chaussures:'Chaussures',chapeau:'Chapeaux',lunettes:'Lunettes',objet:'Objets',compagnon:'Compagnons',aura:'Effets',pack:'Packs',cadre:'Cadres',fond:'Fonds',couleur:'Couleurs',titre:'Titres',recharge:'Éclairs'};
const THEMES={p_fondateur:['or','Le premier pack de Défizo'],p_cosmos:['nuit','La tête dans les étoiles'],p_feerie:['arcenciel','Licorne et petits cœurs'],p_depart:['damier','Pour bien commencer, en jetons']};
const paiement=venteOuverte(); let passVu=false;
let rayon=new URLSearchParams(location.search).get('r'); if(!Object.hasOwn(RAYONS,rayon||''))rayon=VESTIAIRE?'costume':'avatar';
let cible=new URLSearchParams(location.search).get('o'), invite_=false;
if(window.VISE&&!VESTIAIRE){[rayon,cible]=window.VISE; window.VISE=null} let essai=null, E=null, occupe=false, neuf=true, essaye='';
const retour=new URLSearchParams(location.search).get('paiement');
if(VESTIAIRE){ $('contenu').classList.add('vestiaire'); $('legendes').hidden=true; }
for(const [k,n] of Object.entries(RAYONS)){const b=el('button','',n);b.dataset.r=k;b.setAttribute('role','tab');b.onclick=()=>{rayon=k;essai=null;neuf=true;dessiner()};$('onglets-b').append(b)}
habiller($('onglets-b'));
// Deux niveaux d’onglets : la grande famille, puis le rayon.
const ENSEMBLES={Personnage:['avatar','tete','visage','pelage'],Habits:['costume','tenue','bas','chaussures'],Accessoires:['chapeau','lunettes','cou','dos','objet'],Aventure:['monture','compagnon','aura'],Profil:['cadre','fond','couleur','titre','pack','recharge']};
const ensemble=()=>Object.keys(ENSEMBLES).find(k=>ENSEMBLES[k].includes(rayon));
if(VESTIAIRE){ delete ENSEMBLES.Profil; if(!ensemble())rayon='costume'; }
for(const [n,l] of Object.entries(ENSEMBLES)){const b=el('button','',n);b.type='button';b.onclick=()=>{rayon=l[0];essai=null;neuf=true;dessiner()};$('ensembles').append(b)}
const VISAGE={peau:'Couleur de peau',coiffure:'Coiffure',teinte:'Couleur des cheveux'};
// Une créature peut rester pattes nues : pantalon et chaussures s’enlèvent.
const fixe=o=>o.type==='avatar'||o.type in DEFAUTS&&!(CORPS[E.avatar]&&(o.type==='bas'||o.type==='chaussures'));
const EXPR={yeux:'Les yeux',bouche:'La bouche'}, GROUPES={visage:VISAGE,tete:EXPR};
const porte=o=>porteur(o,E.avatar)!==E.avatar?false:PERSO.includes(o.type)?(E.perso?.[o.type]||(fixe(o)?DEFAUTS[o.type]:''))===o.valeur&&(!(o.type in VISAGE)||E.avatar==='perso'):E[o.type]===o.valeur, aMoi=o=>o.type==='pack'?o.valeur.split(',').every(i=>E.possede.includes(i)):E.possede.includes(o.id);
const rarete=o=>o.type==='tenue'&&COSTUMES[o.valeur]?.leg||o.type==='monture'&&o.prix>=8000?'mythique legende':o.cents?'or':o.prix>=2000||o.niveau>=14?'legende':o.prix>=800||o.niveau>=7?'epique':o.prix>=350||o.niveau>=4?'rare':'';
const sur=(o,a)=>porteur(o,a)!==a?'zo':o.type in VISAGE?'perso':o.type==='yeux'&&!aLesYeux(a)||o.type==='bouche'&&!aLaBouche(a)?'zo':o.type==='pelage'&&!recolorable(a)?'zo':a;
function carte(){
  const lot=essai&&essai.type==='pack'?essai.valeur.split(',').map(i=>E.boutique.find(o=>o.id===i)):essai?[essai]:[];
  const v={avatar:E.avatar,cadre:E.cadre,fond:E.fond,couleur:E.couleur,titre:E.titre}, habits={...E.perso};
  for(const o of lot) if(PERSO.includes(o.type)){ habits[o.type]=o.valeur; v.avatar=sur(o,v.avatar); } else if(o.type in v) v[o.type]=o.valeur;
  $('joueur').className='joueur garde-robe fond-'+(v.fond||'bleu');
  $('j-av').innerHTML=persoSVG(v.avatar,habits)+avatarSVG(v.avatar,v.cadre,habits);
  $('j-nom').textContent=E.pseudo; nomme($('j-nom'),E.pseudo); $('j-nom').style.color=v.couleur||''; $('j-nom').classList.toggle('colore',!!v.couleur);
  $('j-titre').textContent=v.titre||''; $('j-niveau').textContent=`Niveau ${E.niveau}, ${rangDe(E.niveau)}`;
  const cle=JSON.stringify([v,habits]); if(essaye&&cle!==essaye&&!calme()){const c=$('joueur');void c.offsetWidth;c.classList.add('change')} essaye=cle;
}
// Ce qu'on peut faire avec l'article essayé.
function action(o){
  const b=$('e-action'); b.disabled=false; b.className=''; delete b.dataset.sur;
  $('essayage').hidden=!o; if(!o)return;
  $('e-av').innerHTML=o.type==='avatar'?persoSVG(o.valeur,E.perso):PERSO.includes(o.type)?persoSVG(sur(o,E.avatar),{...E.perso,[o.type]:o.valeur}):$('j-av').lastElementChild.outerHTML; $('e-nom').textContent=o.nom;
  const info=t=>$('e-info').textContent=t;
  if(o.type!=='recharge'&&aMoi(o)){
    if(o.type==='pack'){info('Tout le pack est à toi.');b.textContent='Obtenu';b.disabled=true}
    else if(porte(o)){info('Tu le portes.');b.textContent=fixe(o)?'Porté':'Retirer';b.disabled=fixe(o);b.onclick=()=>agir('equiper',{p_objet:o.id,p_retirer:true})}
    else{info(o.type in VISAGE&&E.avatar!=='perso'?'Ton visage remplacera ta tête actuelle.':o.type==='yeux'&&!aLesYeux(E.avatar)||o.type==='bouche'&&!aLaBouche(E.avatar)?'Cette tête garde la sienne : essaie avec la patate.':o.type==='pelage'&&!recolorable(E.avatar)?'Prends la patate ou un animal coloré pour le voir.':'Dans ta collection.');b.textContent='Porter';b.className='plein';b.onclick=()=>agir('equiper',{p_objet:o.id})}
  }else if(o.cents===-2){info(A_GAGNER[o.id]||'À gagner en jouant.');b.textContent='À gagner';b.disabled=true}
  else if(o.cents===-1){info('Seulement dans le Pack Fondateur.');b.textContent='Voir le pack';b.onclick=()=>{rayon='pack';essai=E.boutique.find(x=>x.type==='pack'&&x.valeur.split(',').includes(o.id));neuf=true;dessiner()}}
  else if(o.cents>0){info(o.type==='pack'?'Les '+o.valeur.split(',').length+' objets, pour toujours.':'Payé par carte, une seule fois.');b.textContent=euros(o.cents);b.className='plein';b.onclick=()=>payer(o)}
  else if(E.niveau<o.niveau){info(o.prix?`Se débloque au niveau ${o.niveau}.`:`Offert au niveau ${o.niveau}.`);b.textContent='Niveau '+o.niveau;b.disabled=true}
  else{
    info(E.pieces<o.prix?`Il te manque ${nombre(o.prix-E.pieces)} jetons.`:o.type==='recharge'?'XP et jetons doublés.':'Tu l’essaies.');
    b.textContent=o.prix+' jetons';b.className='plein';b.disabled=E.pieces<o.prix||(o.type==='recharge'&&E.eclairs>=50);
    b.onclick=()=>{if(b.dataset.sur){agir('acheter',{p_objet:o.id});return}b.dataset.sur=1;b.textContent='Confirmer ?'};
  }
}
const trouve=i=>E.boutique.find(o=>o.id===i);
const prix=o=>{const p=el('span','prix');
  if(o.type!=='recharge'&&aMoi(o)){p.innerHTML=ICONES.coche;p.append(porte(o)?'Porté':'À toi')}
  else if(o.cents===-1)p.textContent='En pack';
  else if(o.cents===-2)p.textContent='À gagner';
  else if(o.cents>0)p.textContent=euros(o.cents);
  else if(E.niveau<o.niveau)p.textContent='Niveau '+o.niveau;
  else{p.innerHTML=ICONES.jeton;p.append(nombre(o.prix))}
  return p};
// Un pack : son décor, ce qu'il contient, son prix.
function vitrine(o){
  const lot=o.valeur.split(',').map(trouve), [theme,phrase]=THEMES[o.id], un=t=>lot.find(x=>x.type===t);
  const a=el('button','pack-v fond-'+theme+(essai?.id===o.id?' choisi':'')), sc=el('span','scene'), av=el('span','vedette');
  av.innerHTML=avatarSVG(un('avatar').valeur,un('cadre')?.valeur); sc.append(av);
  if(un('fond')){const f=el('span','flotte f1');f.innerHTML=vignette(un('fond'));sc.append(f)}
  if(un('cadre')){const c=el('span','flotte f2');c.innerHTML=vignette(un('cadre'));sc.append(c)}
  if(un('titre'))sc.append(el('span','flotte ruban',un('titre').valeur));
  const bas=el('span','bas'), t=el('span','noms'), liste=el('span','contient');
  t.append(el('b','',o.nom),el('small','',phrase)); liste.append(...lot.map(x=>el('i','',x.nom)));
  const p=prix(o); p.classList.add('etiquette'); bas.append(t,p,liste); a.append(sc,bas);
  a.setAttribute('aria-pressed',essai?.id===o.id); a.onclick=()=>{essai=o;dessiner()}; return a;
}
const CADENAS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/></svg>';
function article(o){
  const ferme=VESTIAIRE&&!aMoi(o), mis=VESTIAIRE&&!ferme&&porte(o);
  const a=el('button','article '+rarete(o)+(essai?.id===o.id||mis?' choisi':'')+(ferme?' ferme':'')), v=el('span','apercu');
  v.innerHTML=vignette(o,E.avatar);
  a.append(v,el('b','',o.nom),prix(o)); a.setAttribute('aria-pressed',essai?.id===o.id||mis);
  if(ferme){const c=el('span','cadenas'); c.innerHTML=CADENAS; a.append(c); a.setAttribute('aria-label',o.nom+', verrouillé, voir en boutique')}
  a.onclick=VESTIAIRE?()=>enfiler(o):()=>{essai=o;dessiner()}; return a;
}
// Au vestiaire : ce qui est à toi s’enfile d’un toucher, le reste t’emmène à la boutique.
async function enfiler(o){
  if(!aMoi(o)){ if(window.APERCU){window.VISE=[rayon,o.id];aller('boutique.html')} else location.href=invite_?'compte.html':'boutique.html?r='+rayon+'&o='+o.id; return }
  const mis=porte(o); if(mis&&fixe(o))return;
  essai=o; await agir('equiper',{p_objet:o.id,p_retirer:mis}); essai=null; dessiner();
}
// Ce qu’on vise sur la durée : chaque légendaire montre où tu en es.
const LEGENDES=['v_solaire','m_phenix','v_galaxie','m_baleine','v_givre','v_cyber','v_ombre','m_dragonor'];
function legendes(){
  $('rail-leg').replaceChildren(...LEGENDES.map(trouve).filter(Boolean).map(o=>{
    const b=el('button','legende-v'+(essai?.id===o.id?' choisi':'')), v=el('span','scene'), jauge=el('span','jauge'), barre=el('i');
    v.innerHTML=persoSVG(porteur(o,E.avatar),{[o.type]:o.valeur});
    const part=aMoi(o)?1:Math.min(1,(Math.min(1,E.niveau/o.niveau)+Math.min(1,E.pieces/o.prix))/2);
    barre.style.width=Math.round(part*100)+'%'; jauge.append(barre);
    b.append(v,el('b','',o.nom),el('small','',aMoi(o)?'À toi':E.niveau<o.niveau?`Niveau ${o.niveau} et ${nombre(o.prix)} jetons`:`${nombre(o.prix)} jetons`),jauge);
    b.onclick=()=>{rayon=o.type==='monture'?'monture':'costume';essai=o;neuf=true;dessiner();$('joueur').scrollIntoView({behavior:calme()?'auto':'smooth',block:'start'})};
    return b}));
}
function dessiner(){
  const fam=ensemble(); $('ensembles').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===fam));
  $('onglets-b').querySelectorAll('button').forEach(b=>b.hidden=!ENSEMBLES[fam].includes(b.dataset.r));
  $('onglets-b').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.r===rayon);b.setAttribute('aria-selected',b.dataset.r===rayon)});
  const dans=o=>GROUPES[rayon]?o.type in GROUPES[rayon]:rayon==='costume'?o.type==='tenue'&&o.valeur in COSTUMES:rayon==='tenue'?o.type==='tenue'&&!(o.valeur in COSTUMES):o.type===rayon;
  const liste=E.boutique.filter(dans), tous=E.boutique.filter(o=>!['recharge','pack','pass'].includes(o.type));
  if(rayon==='pack') liste.sort((a,b)=>b.cents-a.cents);
  if(rayon==='avatar') liste.sort((a,b)=>(b.valeur==='zo')-(a.valeur==='zo'));
  if(rayon==='avatar') {} else if(['dos','cou','pelage','costume','monture','aura','bas','chaussures'].includes(rayon)) liste.sort((a,b)=>a.niveau-b.niveau||a.prix-b.prix);
  $('collection').textContent=rayon==='pack'?(paiement?'Les paiements par carte se font sur la page sécurisée de Stripe.':'Le paiement par carte n’est pas encore ouvert. Tu peux déjà essayer les packs.'):`Ta collection : ${tous.filter(aMoi).length} sur ${tous.length}`;
  const r=$('rayon'); r.className=rayon==='pack'?'packs':'grille-b';
  if(VESTIAIRE){ liste.sort((a,b)=>aMoi(b)-aMoi(a));
    $('collection').textContent=`${RAYONS[rayon]} : ${liste.filter(aMoi).length} sur ${liste.length} débloqués. En tout, ${tous.filter(o=>!['cadre','fond','couleur','titre'].includes(o.type)&&aMoi(o)).length} sur ${tous.filter(o=>!['cadre','fond','couleur','titre'].includes(o.type)).length}.`; }
  r.replaceChildren(...GROUPES[rayon]?Object.entries(GROUPES[rayon]).flatMap(([t,n])=>[el('h3','groupe',n),...liste.filter(o=>o.type===t).map(article)]):liste.map(rayon==='pack'?vitrine:article));
  if(neuf){entree(r.children);neuf=false}
  carte(); action(VESTIAIRE?null:essai); if(!VESTIAIRE)legendes();
}
async function montrer(){
  let e=api&&(await api.rpc('mon_etat')).data;
  // pas encore de compte : le vestiaire se visite quand même, tout sous cadenas sauf la tenue choisie
  invite_=!e; if(!e&&VESTIAIRE){ const d=CATALOGUE.find(o=>o.id===lireDepart()); e={pseudo:'Ton Zo',avatar:'zo',perso:d?{tenue:d.valeur}:{},possede:['a_zo',...(d?[d.id]:[])],boutique:CATALOGUE,niveau:1,pieces:0}; }
  if(!e){$('contenu').hidden=true;$('etat').innerHTML='Connecte-toi et choisis un pseudo dans <a href="compte.html">Compte</a> pour ouvrir ta boutique.';return}
  e.boutique=e.boutique.filter(o=>o.cents!==-3||e.possede.includes(o.id));   // les objets d’un seul joueur restent invisibles aux autres
  E=e; $('contenu').hidden=false;
  if(VESTIAIRE)$('etat').innerHTML=invite_?'<a href="compte.html">Crée ton compte</a> pour débloquer et porter tout ça.':'Touche un article pour le porter. Un cadenas t’emmène à la boutique.';
  else $('etat').textContent=retour==='ok'?'Merci ! Ton achat arrive dans ta collection (quelques secondes).':retour==='annule'?'Paiement annulé, rien n’a été débité.':'Touche un article pour l’essayer sur ton personnage.';
  if(essai) essai=E.boutique.find(o=>o.id===essai.id);
  // arrivé depuis le vestiaire : l’article visé est déjà à l’essai
  const vise=cible&&E.boutique.find(o=>o.id===cible); cible=null; if(vise)essai=vise;
  dessiner();
  if(vise)$('joueur').scrollIntoView({block:'start'});
  // arrivé depuis la page Saison : on ouvre directement l’achat du pass
  const veut=new URLSearchParams(location.search).get('pass'); if(veut&&!passVu){passVu=true; const p=E.boutique.find(o=>o.id===veut&&o.type==='pass'); if(p&&!E.possede?.includes(p.id))payer(p)}
}
function payer(o){
  $('feuille').hidden=false; $('p-nom').textContent=o.nom; $('p-prix').textContent=euros(o.cents); $('p-accord').checked=false;
  $('p-case').hidden=$('p-payer').hidden=!paiement; $('p-accord').required=paiement;
  $('p-info').textContent=paiement?'Ta carte est saisie chez Stripe. Défizo ne la voit jamais.':'Le paiement par carte n’est pas encore activé. Rien ne peut être débité.';
  $('feuille').querySelector('form').onsubmit=async ev=>{ev.preventDefault(); if(!paiement)return;
    $('p-payer').disabled=true; $('p-info').textContent='Ouverture de la page de paiement…';
    try{const {data}=await sb.auth.getSession();
      const r=await fetch('api/paiement',{method:'POST',headers:{authorization:'Bearer '+data.session.access_token,'content-type':'application/json'},body:JSON.stringify({article:o.id,accord:$('p-accord').checked})});
      const j=await r.json(); if(j.url){location.href=j.url;return} $('p-info').textContent=j.erreur||'Le paiement est indisponible.';
    }catch(x){$('p-info').textContent='Le paiement est indisponible pour le moment.'}
    $('p-payer').disabled=false};
}
$('p-fermer').onclick=()=>$('feuille').hidden=true;
async function agir(nom,args){
  if(occupe)return; occupe=true;
  const {error}=await api.rpc(nom,args);
  // costume enfilé alors qu’on est en patate : on repasse sur Zo
  const mis=essai&&porteur(essai,E.avatar)!==E.avatar&&(nom==='acheter'||nom==='equiper'&&!args.p_retirer);
  if(!error&&nom==='equiper'&&!args.p_retirer&&essai&&essai.type in VISAGE&&E.avatar!=='perso') await api.rpc('equiper',{p_objet:'a_perso'});
  if(error)fete('Impossible',[error.message+'.'],'salut');
  else if(nom==='acheter'){ for(const i of essai.type==='pack'?essai.valeur.split(','):essai.type==='recharge'?[]:essai.type in VISAGE?[essai.id,'a_perso']:[essai.id]) await api.rpc('equiper',{p_objet:i}); fete('C’est à toi',[essai.nom],'coupe') }
  if(!error&&mis) await api.rpc('equiper',{p_objet:'a_zo'});
  await montrer(); await bourse(); occupe=false;
}
montrer(); if(retour==='ok') setTimeout(()=>{montrer();bourse()},4000);'''
page('boutique.html','Boutique',BOUTIQUE_CORPS,'const VESTIAIRE=false;\n'+BOUTIQUE_JS)
page('vestiaire.html','Vestiaire',BOUTIQUE_CORPS.replace('<h1>Boutique</h1>','<h1>Vestiaire</h1>').replace('href="vestiaire.html">Mon vestiaire','href="boutique.html">La boutique'),'const VESTIAIRE=true;\n'+BOUTIQUE_JS)

# ---------- Classements ----------
page('classements.html','Classements','''<h1>Classements</h1><p class="sous">Les meilleurs records, et les plus gros joueurs.</p>
<div class="selecteur"><button type="button" id="general">Général</button><button type="button" id="ouvrir" aria-haspopup="dialog"><img id="o-img" alt="" hidden><span id="o-nom">Choisir un jeu</span></button></div>
<div class="mes-jeux" id="mes-jeux" hidden><p class="note">Tes jeux</p><div class="puces" id="raccourcis"></div></div>
<dialog id="catalogue-jeux" aria-labelledby="d-titre"><div class="d-tete"><h2 id="d-titre">Choisir un jeu</h2><button type="button" id="d-fermer">Fermer</button></div><input class="chercher" id="d-chercher" type="search" placeholder="Chercher un jeu" aria-label="Chercher un jeu" autocomplete="off"><div id="d-rayons"></div><p class="vide" id="d-aucun" hidden>Aucun jeu ne porte ce nom.</p></dialog>
<div class="filtres-c"><div class="puces segment" id="mesure"><button type="button" data-m="jetons" aria-pressed="true">Jetons récoltés</button><button type="button" data-m="temps" aria-pressed="false">Temps joué</button></div>
<div class="puces segment" id="portee"><button type="button" data-a="" aria-pressed="true">Tout le monde</button><button type="button" data-a="1" aria-pressed="false">Mes amis</button></div>
<p class="amis" id="amis" hidden><a class="bouton" href="amis.html">Gérer mes amis</a></p>
<div class="puces segment" id="periode"><button data-j="7" aria-pressed="true">7 derniers jours</button><button data-j="" aria-pressed="false">Depuis toujours</button></div></div>
<p class="alerte" id="autre-compte" hidden>Les records gardés sur cet appareil sont liés à un autre compte : ils ne sont pas envoyés sur celui-ci.</p>
<section class="carte"><h2 id="titre"></h2><p class="note" id="legende"></p><div id="liste"></div></section>
<details class="signaler" id="signaler" hidden><summary>Signaler un pseudo</summary><form id="f-signal"><input id="s-pseudo" maxlength="20" placeholder="Le pseudo à signaler" aria-label="Le pseudo à signaler" autocomplete="off" required><button>Signaler</button></form><p class="note" id="s-info" role="status"></p></details>''',r'''
const $=i=>document.getElementById(i), periode=$('periode'), liste=$('liste'), dialogue=$('catalogue-jeux');
let jeu=new URLSearchParams(location.search).get('j'), jours=7, tour=0, mes={}, entreAmis=false, pseudo=null, mesure='jetons';
const invitation=new URLSearchParams(location.search).get('ami');
if(invitation)location.replace('amis.html?ami='+encodeURIComponent(invitation));
if(!Object.hasOwn(JEUX,jeu)) jeu='';
const RAYONS={arcade:'Arcade et adresse',course:'Courses et sauts',puzzle:'Casse-têtes',cartes:'Cartes',societe:'Société et plateau'};
const plat=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function choisir(id){ jeu=id; if(dialogue.open)dialogue.close(); history.replaceState(null,'',id?'?j='+id:location.pathname); montrer(); }
function tuile(id){
  const b=el('button','tuile'), img=el('img'), mien=mes[id]||JEUX[id].lire(); b.type='button'; b.dataset.id=id; img.src=`img/${id}.webp`; img.alt=''; img.loading='lazy';
  b.append(img,el('span','',JEUX[id].nom)); if(mien)b.append(el('small','',nombre(mien))); b.onclick=()=>choisir(id); return b;
}
function ranger(){
  const q=plat($('d-chercher').value.trim()), blocs=[];
  for(const [f,nom] of Object.entries(RAYONS)){
    const l=Object.keys(JEUX).filter(k=>JEUX[k].fam===f&&plat(JEUX[k].nom+' '+JEUX[k].genre+' '+nom).includes(q)); if(!l.length)continue;
    const s=el('section'), g=el('div','tuiles'); g.append(...l.map(tuile)); s.append(el('h3','',nom),g); blocs.push(s);
  }
  $('d-rayons').replaceChildren(...blocs); $('d-aucun').hidden=!!blocs.length; marquer();
}
function marquer(){ dialogue.querySelectorAll('.tuile').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===jeu)); $('raccourcis').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===jeu)); }
function raccourcis(){
  const l=Object.keys(JEUX).filter(k=>mes[k]||JEUX[k].lire()).slice(0,8);
  $('mes-jeux').hidden=!l.length;
  $('raccourcis').replaceChildren(...l.map(k=>{const b=el('button','',JEUX[k].nom);b.type='button';b.dataset.id=k;b.onclick=()=>choisir(k);return b})); marquer();
}
$('ouvrir').onclick=()=>{$('d-chercher').value='';ranger();dialogue.showModal();dialogue.scrollTop=0};
$('d-fermer').onclick=()=>dialogue.close();
dialogue.onclick=e=>{if(e.target===dialogue)dialogue.close()};
$('d-chercher').oninput=ranger;
$('general').onclick=()=>choisir('');
$('mesure').querySelectorAll('button').forEach(b=>b.onclick=()=>{mesure=b.dataset.m;$('mesure').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));montrer()});
periode.querySelectorAll('button').forEach(b=>b.onclick=()=>{jours=b.dataset.j?+b.dataset.j:null;periode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));montrer()});
async function montrer(){
  const t=++tour, j=JEUX[jeu];
  $('general').setAttribute('aria-pressed',!jeu); $('ouvrir').setAttribute('aria-pressed',!!jeu);
  $('o-img').hidden=!j; if(j)$('o-img').src=`img/${jeu}.webp`; $('o-nom').textContent=j?j.nom:'Choisir un jeu';
  marquer(); periode.hidden=!!jeu; $('mesure').hidden=!!jeu;
  const or=!j&&mesure==='jetons';
  $('titre').textContent=j?j.nom:'Les plus gros joueurs';
  $('legende').textContent=j?'Record en '+j.unite:or?'Jetons gagnés en jouant, en relevant les défis et les missions. Les dépenser ne fait pas perdre de place.':'Temps passé à jouer, tous jeux confondus';
  if(!api){liste.replaceChildren(el('p','vide','Connexion impossible. Réessaie dans un instant.'));return}
  liste.replaceChildren(el('p','vide','Chargement…'));
  if(entreAmis&&!pseudo){liste.replaceChildren(el('p','vide','Connecte-toi et choisis un pseudo dans Profil pour ajouter des amis.'));return}
  const suite=entreAmis?'_amis':'';
  const {data,error}=j?await api.rpc('classement_jeu'+suite,{p_jeu:jeu}):await api.rpc((or?'classement_jetons':'classement_general')+suite,{p_jours:jours});
  if(t!==tour)return;
  if(error){liste.replaceChildren(el('p','vide','Impossible de charger le classement. Réessaie dans un instant.'));return}
  liste.replaceChildren(j?podium(data,l=>nombre(l.score),null,(d,m)=>`Encore ${nombre(d.score-m.score+1)} pour passer ${d.pseudo}.`)
    :or?podium(data,l=>nombre(l.jetons)+' jetons',null,(d,m)=>`Encore ${nombre(d.jetons-m.jetons+1)} jetons pour passer ${d.pseudo}.`)
    :podium(data,l=>duree(l.secondes),l=>l.nb_jeux+(l.nb_jeux>1?' jeux':' jeu'),(d,m)=>`Encore ${duree(d.secondes-m.secondes+60)} de jeu pour passer ${d.pseudo}.`));
  if(j){const a=el('a','bouton plein gros jouer-ici','Jouer à '+j.nom); a.href='jouer.html?j='+jeu; const f=el('a','bouton jouer-ici','Règles et fiche'); f.href='jeu.html?j='+jeu; liste.append(a,f)}
}
// Envoie d'abord les records de l'appareil, puis affiche.
async function actualiser(){
  try{ $('autre-compte').hidden=await synchroniser(); if(api){const s=await api.rpc('mes_stats'); mes=s.data?.records||{}} }catch(e){}
  raccourcis(); montrer();
}
function amis(){ $('amis').hidden=!entreAmis||!pseudo; }
function portee(oui){entreAmis=oui; $('portee').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',!!x.dataset.a===oui)); amis(); montrer()}
$('portee').querySelectorAll('button').forEach(b=>b.onclick=()=>portee(!!b.dataset.a));
$('f-signal').onsubmit=async e=>{e.preventDefault(); const {error}=await sb.rpc('signaler',{p_pseudo:$('s-pseudo').value});
  $('s-info').textContent=error?(error.code==='P0001'?error.message[0].toUpperCase()+error.message.slice(1)+'.':'Le signalement n’est pas encore disponible.'):'Merci, c’est noté.'; if(!error)$('s-pseudo').value=''};
raccourcis(); montrer(); actualiser();
moi().then(r=>{pseudo=r.pseudo; $('signaler').hidden=!(sb&&pseudo); if(!sb)$('portee').hidden=true; amis(); });
addEventListener('pageshow',e=>{if(e.persisted)actualiser()});''')

# ---------- Amis ----------
page('amis.html','Amis','''<h1>Mes amis</h1><p class="sous" id="a-resume">Vois qui est là, compare-toi et propose une partie.</p>
<div id="a-corps" hidden>
<nav class="puces onglets-amis" id="onglets" aria-label="Rubriques"><button type="button" data-o="liste">Amis<em id="n-demandes"></em></button><button type="button" data-o="classement">Classement</button><button type="button" data-o="nouvelles">Nouvelles</button><button type="button" data-o="parrainage">Parrainage</button></nav>
<p class="note" id="a-info" role="status"></p>
<div data-vue="liste">
<section class="carte" id="a-demandes" hidden><h2>Ils veulent être tes amis</h2><div class="liste-amis" id="d-liste"></div></section>
<section class="carte"><form id="f-ami" class="ligne-ami"><input id="a-pseudo" maxlength="20" placeholder="Pseudo de ton ami" aria-label="Pseudo de ton ami" autocomplete="off" required><button class="plein">Ajouter</button></form></section>
<section class="carte"><h2 id="a-titre">Tes amis</h2><div class="liste-amis" id="a-liste"></div></section>
<p class="note">Ta présence, ta fiche et tes records ne sont montrés qu’aux joueurs que tu as acceptés.</p></div>
<div data-vue="classement" hidden>
<div class="puces" id="critere"><button type="button" data-c="semaine" aria-pressed="true">Cette semaine</button><button type="button" data-c="xp" aria-pressed="false">Niveau</button><button type="button" data-c="duel" aria-pressed="false">Face à face</button></div>
<section class="carte"><h2 id="c-titre"></h2><p class="note" id="c-note"></p><div id="c-liste"></div></section></div>
<div data-vue="nouvelles" hidden><section class="carte"><h2>Leurs derniers records</h2><div class="liste-amis" id="n-liste"></div></section></div>
<div data-vue="parrainage" hidden>
<section class="carte parrainage" id="parrainage"><h2 data-ic="cadeau">Parraine tes amis</h2><p>Envoie ton lien à quelqu’un qui n’a pas encore de compte.</p><button type="button" class="plein gros" id="a-inviter">Envoyer mon lien d’invitation</button><p class="note" id="pr-info" role="status"></p>
<table class="gains"><tbody><tr><th>Ton filleul joue 10 minutes</th><td>300 jetons pour toi, 200 pour lui</td></tr><tr><th>Il passe au niveau 5</th><td>200 jetons de plus pour toi</td></tr><tr><th>Il atteint le niveau 10</th><td>500 jetons de plus pour toi</td></tr></tbody></table></section>
<section class="carte"><h2 id="pr-titre">Tes filleuls</h2><p class="note" id="pr-bilan"></p><div class="filleuls" id="pr-filleuls"></div></section>
<section class="carte"><h2>Cadeaux de parrain</h2><ul class="paliers" id="pr-paliers"></ul></section></div></div>
<p class="vide" id="a-hors" hidden></p>
<dialog id="fiche-ami" aria-labelledby="fa-nom"></dialog><dialog id="d-message"></dialog>''',r'''
const $=i=>document.getElementById(i), fiche=$('fiche-ami'), invite=new URLSearchParams(location.search).get('ami'); let pseudo=null, liste=[], vue=[], critere='semaine';
const phrase=e=>e?.code==='P0001'?e.message[0].toUpperCase()+e.message.slice(1)+'.':'Les amis ne sont pas encore disponibles.';
const bouton=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b};
const lien=(t,c,h)=>{const a=el('a','bouton '+c,t);a.href=h;return a};
const s=n=>n>1?'s':'';
const detailsDe=nom=>vue.find(x=>x.pseudo===nom);
function barreXP(x){const bas=100*(x.niveau-1)**2, haut=100*x.niveau**2, j=el('div','jauge'), i=el('i'); i.style.width=Math.max(3,Math.min(100,100*(x.xp-bas)/(haut-bas)))+'%'; j.append(i);
  j.setAttribute('role','img'); j.setAttribute('aria-label',`${nombre(haut-x.xp)} XP avant le niveau ${x.niveau+1}`); return j}
function portraitPied(a){const f=el('span','portrait'); f.innerHTML=persoSVG(a.avatar,a.perso); return f}
function ligne(a,sous,...actions){const d=el('div','ligne'+(a.en_ligne?' la':'')), t=el('div','qui'), c=el('div','actions');
  t.append(nomme(el('b','',a.pseudo),a.pseudo),el('small','',sous)); c.append(...actions); d.append(portraitPied(a),t,c); return d}

function onglet(o){
  if(!document.querySelector(`[data-vue="${o}"]`))o='liste';
  document.querySelectorAll('[data-vue]').forEach(v=>v.hidden=v.dataset.vue!==o);
  $('onglets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o));
  history.replaceState(null,'',location.pathname+location.search+(o==='liste'?'':'#'+o));
}
$('onglets').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('a-info').textContent='';onglet(b.dataset.o)});

async function charger(){
  const [m,d,v,f,p]=await Promise.all(['mes_amis','demandes_amis','amis_vue','fil_amis','mes_filleuls'].map(n=>sb.rpc(n)));
  if(m.error||d.error){$('a-info').textContent=phrase(m.error||d.error);return}
  liste=m.data; vue=v.data||[];
  $('a-demandes').hidden=!d.data.length; $('n-demandes').textContent=d.data.length||'';
  $('d-liste').replaceChildren(...d.data.map(a=>ligne(a,'Niveau '+a.niveau,bouton('Accepter','plein',()=>ajouter(a.pseudo)),bouton('Refuser','',async()=>{await sb.rpc('refuser_ami',{p_pseudo:a.pseudo}); charger()}),bouton('Bloquer','',async()=>{if(await bloquerJoueur(a.pseudo))charger()}))));
  const amis=liste.filter(a=>a.mutuel), ici=amis.filter(a=>a.en_ligne).length;
  $('a-titre').textContent=ici?`Tes amis, ${ici} en ligne`:'Tes amis';
  if(amis.length)$('a-resume').textContent=`${amis.length} ami${s(amis.length)}, ${ici} en ligne.`;
  $('a-liste').replaceChildren(...liste.map(a=>a.mutuel?ligne(a,`Niv. ${a.niveau}, ${enLigneDepuis(a).toLowerCase()}`,...(a.en_ligne?[bouton('Jouer','plein',()=>proposer(a))]:[]),boutonMessage(a.pseudo),bouton('Fiche','',()=>ouvrir(a)))
    :ligne(a,'En attente de sa réponse',bouton('Annuler','',()=>retirer(a.pseudo)))));
  if(!liste.length)$('a-liste').append(el('p','vide','Personne pour l’instant. Ajoute un pseudo ou envoie ton lien.'));
  classer(v.error); nouvelles(f); filleuls(p);
}
let chatAmi=null; const boite=$('d-message');
function boutonMessage(nom){const b=bouton('Message','',()=>ecrire(nom)); b.dataset.msg=nom; const n=nonLus.amis?.[nom]; if(n)b.append(el('em','compteur',n)); return b}
function ecrire(nom){
  const zone=el('div'); boite.replaceChildren(el('h2','',nom),zone,bouton('Fermer','',()=>boite.close())); boite.showModal(); chatAmi=discussion(zone,nom,'Écris le premier message.');
  document.querySelector(`[data-msg="${CSS.escape(nom)}"] em`)?.remove();
}
boite.addEventListener('close',()=>{chatAmi?.arreter(); chatAmi=null; presence()});

/* Classement entre amis */
function classer(erreur){
  const titres={semaine:['Qui a le plus joué','Temps de jeu des 7 derniers jours'],xp:['Les niveaux','Classés à l’expérience gagnée'],duel:['Toi contre eux','Ton score d’abord, sur les jeux où vous avez tous les deux un record']}[critere];
  $('c-titre').textContent=titres[0]; $('c-note').textContent=titres[1];
  const vide=t=>$('c-liste').replaceChildren(el('p','vide',t));
  if(erreur)return vide('Le classement entre amis n’est pas encore disponible.');
  if(vue.length<2)return vide('Ajoute un ami pour voir qui est devant.');
  if(critere==='duel'){
    $('c-liste').replaceChildren(...vue.filter(a=>!a.moi).sort((a,b)=>(b.devant+b.derriere)-(a.devant+a.derriere)).map(a=>{
      const d=el('button','duel'), n=a.devant+a.derriere, haut=el('div','score'), j=el('div','balance'), i=el('i'); d.type='button'; d.onclick=()=>ouvrir(a);
      haut.append(nomme(el('b','',a.pseudo),a.pseudo),el('b','chiffres-duel',`${a.devant} à ${a.derriere}`));
      const etat=el('small','',n?(a.devant>a.derriere?'Tu mènes':a.devant<a.derriere?'Devant toi':'Égalité'):'Aucun jeu en commun');
      i.style.width=(n?100*a.devant/n:50)+'%'; j.append(i); if(!n)j.classList.add('vide-duel'); d.append(portraitPied(a),haut,j,etat); return d}));
    return;
  }
  const val=x=>critere==='semaine'?x.semaine:x.xp, tri=[...vue].sort((a,b)=>val(b)-val(a));
  tri.forEach((x,i)=>x.rang=i&&val(x)===val(tri[i-1])?tri[i-1].rang:i+1);
  $('c-liste').replaceChildren(podium(tri,x=>critere==='semaine'?duree(x.semaine):'Niv. '+x.niveau,x=>x.jeux+' jeu'+(x.jeux>1?'x':''),
    (d,m)=>critere==='semaine'?`Encore ${duree(d.semaine-m.semaine+60)} de jeu pour passer ${d.pseudo}.`:`Encore ${nombre(d.xp-m.xp+1)} XP pour passer ${d.pseudo}.`));
}
$('critere').querySelectorAll('button').forEach(b=>b.onclick=()=>{critere=b.dataset.c; $('critere').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); classer()});

/* Nouvelles : leurs records récents */
const ilya=n=>n<3600?`il y a ${Math.max(1,Math.round(n/60))} min`:n<86400?`il y a ${Math.round(n/3600)} h`:`il y a ${Math.round(n/86400)} j`;
function nouvelles({data,error}){
  if(error){$('n-liste').replaceChildren(el('p','vide','Les nouvelles ne sont pas encore disponibles.'));return}
  const l=data.filter(r=>JEUX[r.jeu]);
  $('n-liste').replaceChildren(...l.map(r=>{
    const devant=r.mien!=null&&r.mien>=r.score, d=ligne(r,'',lien(devant?'Jouer':'Relever',devant?'':'plein','jouer.html?j='+r.jeu+(devant?'':'&defi='+r.score)));
    d.querySelector('.qui b').textContent=`${r.pseudo} : ${nombre(r.score)} à ${JEUX[r.jeu].nom}`;
    d.querySelector('.qui small').textContent=`${ilya(r.il_y_a)[0].toUpperCase()+ilya(r.il_y_a).slice(1)}, ${r.mien==null?'tu n’as pas encore de record':devant?'tu restes devant avec '+nombre(r.mien):'tu es à '+nombre(r.mien)}`;
    return d}));
  if(!l.length)$('n-liste').append(el('p','vide','Rien de neuf ces 14 derniers jours. Leurs prochains records s’afficheront ici.'));
}

/* Parrainage et progression des filleuls */
function filleuls({data,error}){
  if(error){$('pr-bilan').textContent='Le suivi des filleuls n’est pas encore disponible.';return}
  const ok=data.filter(f=>f.valide).length;
  const jetons=data.filter(f=>f.valide).slice(-20).reduce((t,f)=>t+300+(f.palier>=1?200:0)+(f.palier>=2?500:0),0);
  $('pr-titre').textContent=data.length?`Tes filleuls (${data.length})`:'Tes filleuls';
  $('pr-bilan').textContent=data.length?`${ok} validé${s(ok)}, ${nombre(jetons)} jetons gagnés grâce à eux.`:'Personne pour l’instant. Ton premier filleul apparaîtra ici avec sa progression.';
  $('pr-filleuls').replaceChildren(...data.map(f=>{
    const c=el('article','filleul'+(f.en_ligne?' la':'')), t=el('div','qui'), etapes=el('ol','etapes'), bas=el('div','actions');
    t.append(nomme(el('b','',f.pseudo),f.pseudo),el('small','',f.ami?enLigneDepuis(f):'Sa demande d’ami attend ta réponse'),el('span','niv',`Niveau ${f.niveau}`),barreXP(f),
      el('small','',`${duree(f.total)} de jeu, ${duree(f.semaine)} cette semaine, ${f.jeux} jeu${f.jeux>1?'x':''}`));
    for(const [nom,fait] of [['Inscrit',true],[f.valide?'10 min':`${Math.min(9,Math.floor(f.total/60))} / 10 min`,f.valide],['Niv. 5',f.valide&&f.niveau>=5],['Niv. 10',f.valide&&f.niveau>=10]])etapes.append(el('li',fait?'fait':'',nom));
    if(f.ami){if(f.en_ligne)bas.append(bouton('Jouer','plein',()=>proposer(f))); bas.append(bouton('Fiche','',()=>ouvrir(f)))}
    else bas.append(bouton('Accepter en ami','plein',()=>ajouter(f.pseudo)));
    c.append(portraitPied(f),t,etapes,bas); return c}));
  const n=ok;
  $('pr-paliers').replaceChildren(...[[3,'k_minizo','Mini Zo, un compagnon'],[5,'h_parrain','Haut-de-forme doré'],[10,'x_or','Pluie d’or et titre «\u00a0Ambassadeur\u00a0»']].map(([but,id,gain])=>{
    const li=el('li',n>=but?'pris':''), v=el('span','apercu'), d=el('div'), j=el('div','jauge'), i=el('i'), o=CATALOGUE.find(x=>x.id===id);
    v.innerHTML=vignette(o); i.style.width=100*Math.min(n,but)/but+'%'; j.append(i);
    d.append(el('b','',gain),el('small','',n>=but?'Gagné : à porter depuis ton vestiaire':`${n} sur ${but} filleuls validés`),j); li.append(v,d); return li}));
}

async function ajouter(nom){const {data,error}=await sb.rpc('ajouter_ami',{p_pseudo:nom});
  if(error){$('a-info').textContent=phrase(error);return}
  $('a-pseudo').value=''; await charger(); $('a-info').textContent=liste.find(a=>a.pseudo===data)?.mutuel?data+' fait partie de tes amis.':'Demande envoyée à '+data+'.'; presence()}
async function retirer(nom){await sb.rpc('retirer_ami',{p_pseudo:nom}); $('a-info').textContent=''; fiche.close(); charger()}
function tete(a){const h=el('div','d-tete'), t=nomme(el('h2','',a.pseudo),a.pseudo); t.id='fa-nom'; h.append(t,bouton('Fermer','',()=>fiche.close())); return h}
function proposer(a){
  const jeux=el('div','choix-duel');
  jeux.append(...[...DUELS,...SALONS,...DIRECTS].map(j=>bouton(JEUX[j].nom,'gros',async()=>{const code=codeSalon(), {error}=await sb.rpc('inviter',{p_pseudo:a.pseudo,p_jeu:j,p_code:code});
    if(error){$('a-info').textContent=phrase(error);fiche.close();return}
    try{sessionStorage.setItem('duel_hote_'+code,'1')}catch(e){} location.href=lienSalon(j,code)})));
  fiche.replaceChildren(tete(a),el('p','','À quoi voulez-vous jouer ?'),jeux); if(!fiche.open)fiche.showModal();
}
async function ouvrir(a){
  const {data:p,error}=await sb.rpc('profil_ami',{p_pseudo:a.pseudo}); if(error){$('a-info').textContent=phrase(error);return}
  const d=detailsDe(p.pseudo), zo=el('div','fa-zo'); zo.innerHTML=persoSVG(p.avatar,p.perso);
  const infos=el('p','fa-infos'); infos.append(el('b','',p.titre||rangDe(p.niveau)),el('span','',`Niveau ${p.niveau}`),el('span',p.en_ligne?'la':'',enLigneDepuis(p)),
    el('span','',`Sur Défizo depuis le ${new Date(p.depuis).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}`),
    el('span','',`${duree(p.secondes)} de jeu, ${p.jeux} jeu${p.jeux>1?'x':''} essayé${p.jeux>1?'s':''}`));
  const plus=[]; if(d){infos.append(barreXP(d)); const t=el('dl','fa-duel');
    for(const [k,v] of [['Cette semaine',duree(d.semaine)],['Tu mènes',`${d.devant} jeu${d.devant>1?'x':''}`],['Devant toi',`${d.derriere} jeu${d.derriere>1?'x':''}`]]){const x=el('div'); x.append(el('dt','',k),el('dd','',v)); t.append(x)} plus.push(t)}
  const rec=el('div','fa-records');
  const commun=r=>p.mes_records[r.jeu]?0:1;
  for(const r of [...p.records].sort((x,y)=>commun(x)-commun(y))){ if(!JEUX[r.jeu])continue; const l=el('a'), img=el('img'), moi=p.mes_records[r.jeu]; l.href='jouer.html?j='+r.jeu+(moi>=r.score?'':'&defi='+r.score); img.src=vignetteJeu(r.jeu); img.alt='';
    l.append(img,el('b','',JEUX[r.jeu].nom),el('span','',nombre(r.score)),el('small',moi>=r.score?'devant':'',moi?`Toi : ${nombre(moi)}`:'Pas encore joué')); rec.append(l)}
  if(!rec.children.length)rec.append(el('p','vide','Aucun record pour l’instant.'));
  const bas=el('div','fa-actions'); if(p.en_ligne)bas.append(bouton('Jouer ensemble','plein gros',()=>proposer(p)));
  bas.append(bouton('Retirer de mes amis','',()=>{if(confirm(`Retirer ${p.pseudo} de tes amis ?`))retirer(p.pseudo)}));
  bas.append(bouton('Bloquer ce joueur','',async()=>{fiche.close(); if(await bloquerJoueur(p.pseudo))charger()}));
  fiche.replaceChildren(tete(p),zo,infos,...plus,el('h3','','Ses records'),rec,bas); if(!fiche.open)fiche.showModal();
}
$('f-ami').onsubmit=e=>{e.preventDefault(); ajouter($('a-pseudo').value)};
$('a-inviter').onclick=async()=>{const u=new URL('index.html?parrain='+encodeURIComponent(pseudo),location.href).href;
  try{if(navigator.share)await navigator.share({title:'Défizo',text:'Viens jouer avec moi sur Défizo',url:u});else{await navigator.clipboard.writeText(u);$('pr-info').textContent='Lien copié.'}}catch(e){}};
moi().then(r=>{pseudo=r.pseudo; bourse();
  if(!sb||!pseudo){const p=$('a-hors'); p.hidden=false; if(!sb){p.textContent='Les amis sont disponibles sur le site en ligne.';return}
    const a=el('a','bouton plein','Me connecter'); a.href='compte.html'; p.textContent='Connecte-toi et choisis un pseudo pour avoir des amis. '; p.append(a); return}
  $('a-corps').hidden=false; onglet(invite?'liste':location.hash.slice(1)); charger(); const msg=new URLSearchParams(location.search).get('msg'); if(msg){history.replaceState(null,'',location.pathname); ecrire(msg)} if(invite){$('a-pseudo').value=invite; $('a-info').textContent='Touche Ajouter pour devenir amis avec '+invite+'.'}
  setInterval(()=>{if(!document.hidden&&!fiche.open)charger()},30000)});''')

# ---------- Fiche d'un jeu ----------
page('jeu.html','Fiche du jeu','''<article id="fiche"><figure class="affiche"><img id="f-fond" alt="" aria-hidden="true"><img id="f-img" alt=""></figure><div class="f-tete"><h1 id="f-nom"></h1><p class="sous" id="f-genre"></p><p id="f-desc"></p><p class="f-record" id="f-record" hidden></p><div class="f-actions"><a class="bouton plein gros" id="f-jouer" href="#">Jouer</a><button type="button" id="f-fav"></button><button type="button" id="f-defi" hidden>Défier un ami</button></div></div></article>
<section class="carte"><h2>Comment jouer</h2><ul class="regles" id="f-regles"></ul></section>
<section class="carte"><div class="tete"><h2>Les meilleurs</h2><a class="bouton" id="f-tout" href="classements.html">Tout le classement</a></div><p class="note" id="f-unite"></p><div id="f-top"></div></section>
<section><h2>Dans le même genre</h2><div class="voisins" id="f-voisins"></div></section>''',r'''
const $=i=>document.getElementById(i);
const id=window.FICHE||new URLSearchParams(location.search).get('j');
const src=n=>typeof IMG!=='undefined'?IMG[n]:`img/${n}.webp`;
if(!Object.hasOwn(JEUX,id)) location.replace('index.html');
else{
  const j=JEUX[id], mien=j.lire(); document.title=j.nom+' · Défizo';
  $('f-img').src=$('f-fond').src=src(id+'-h'); if(j.paysage)$('f-img').parentNode.classList.add('large');
  $('f-nom').textContent=j.nom; $('f-genre').textContent=j.genre; $('f-desc').textContent=j.desc; $('f-jouer').href='jouer.html?j='+id;
  if(mien){$('f-record').hidden=false; $('f-record').textContent='Ton record : '+nombre(mien)+' ('+j.unite+')'; $('f-defi').hidden=false; $('f-defi').onclick=()=>defier(id,mien)}
  const fav=()=>{try{return JSON.parse(localStorage.getItem('playzo_favoris'))||[]}catch(e){return []}};
  const peindre=()=>{const oui=fav().includes(id); $('f-fav').setAttribute('aria-pressed',oui); $('f-fav').textContent=oui?'Dans tes favoris':'Ajouter aux favoris'};
  $('f-fav').onclick=()=>{const l=fav(), oui=!l.includes(id); try{localStorage.setItem('playzo_favoris',JSON.stringify(oui?[...l,id]:l.filter(x=>x!==id)))}catch(e){} peindre(); if(oui)coeurs($('f-fav'))}; peindre();
  $('f-regles').replaceChildren(...(FICHES[id]||[j.desc]).map(t=>el('li','',t)));
  $('f-tout').href='classements.html?j='+id; $('f-unite').textContent='Record en '+j.unite;
  const autres=Object.keys(JEUX).filter(k=>k!==id&&JEUX[k].fam===j.fam), d=jourParis()%autres.length;
  $('f-voisins').replaceChildren(...[...autres.slice(d),...autres.slice(0,d)].slice(0,4).map(k=>{const a=el('a'), img=el('img'); a.href='jeu.html?j='+k; img.src=src(k); img.alt=''; a.append(img,el('b','',JEUX[k].nom)); return a}));
  (async()=>{const r=api?await api.rpc('classement_jeu',{p_jeu:id}):{error:true};
    $('f-top').replaceChildren(r.error?el('p','vide','Le classement n’est pas disponible pour le moment.'):tableau(r.data.slice(0,3),l=>nombre(l.score)))})();
}''',avant='')

# ---------- Compte ----------
page('compte.html','Profil','''<h1>Profil</h1><p class="sous" id="etat">Chargement…</p><section class="carte connexion" id="connexion" hidden><h2 data-ic="compte">Se connecter</h2><p class="note" id="c-note"></p><div class="fournisseurs" id="fournisseurs"></div></section>
<div id="profil" hidden>
<section class="joueur garde-robe" id="joueur"><span id="j-av"></span><div><strong id="j-nom"></strong><span id="j-titre"></span><small id="j-niveau"></small></div><a class="bouton" href="vestiaire.html">Habiller mon personnage</a><div class="xp"><div class="jauge"><i id="j-xp"></i></div><small id="j-reste"></small></div></section></div>
<nav class="puces onglets-profil" id="p-onglets" aria-label="Rubriques du profil"><button type="button" data-o="moi">Moi</button><button type="button" data-o="carnet">Carnet<em class="compteur" id="p-nc"></em></button><button type="button" data-o="trophees">Trophées</button><button type="button" data-o="compte">Compte</button></nav>

<div data-vue="moi"><p class="note" id="moi-vide">Ton niveau, tes chiffres et tes records s’affichent ici une fois connecté.</p><div id="moi-contenu" hidden>
<dl class="chiffres" id="chiffres"></dl>
<section class="carte"><h2>Prochaines récompenses</h2><p class="note" id="rang"></p><div class="chemin" id="chemin"></div></section>
<section class="carte"><h2>Tes records</h2><div id="records"></div></section></div></div>

<div data-vue="carnet" hidden>
<section class="carte prof-serie"><div class="prof-tete"><div class="prof-nombre"><b id="s-jours">0</b><span id="s-mot">jour de suite</span></div><div><h2>Ta série</h2><p class="note" id="s-info"></p><a class="bouton" href="index.html">Faire le parcours du jour</a></div></div><ul class="butins" id="s-butins"></ul></section>
<section class="carte"><div class="ligne"><h2>Ton carnet de tampons</h2><span class="note" id="ca-compte"></span></div><div class="jauge prof-jauge"><i id="ca-jauge"></i></div><p class="note">Joue une minute à un jeu pour gagner son tampon.</p><ul class="butins" id="c-butins"></ul>
<div class="puces prof-filtre" id="ca-filtre"><button type="button" data-f="tous" aria-pressed="true">Tous</button><button type="button" data-f="reste" aria-pressed="false">À tamponner</button><button type="button" data-f="pris" aria-pressed="false">Tamponnés</button></div><div id="carnet"></div></section>
<p class="note" id="pa-info"></p></div>

<div data-vue="trophees" hidden><section class="carte"><div class="ligne"><h2 data-ic="coupe">Trophées</h2><span class="note" id="t-compte"></span></div><p class="note" id="t-vide">Connecte-toi pour gagner des trophées.</p><ul class="trophees" id="trophees"></ul></section></div>

<div data-vue="compte" hidden>
<form class="carte" id="f-pseudo" hidden><label>Ton pseudo (visible dans les classements, 3 à 20 caractères)<input id="pseudo" minlength="3" maxlength="20" required></label><button class="plein">Enregistrer</button></form>
<section class="carte" id="installer" hidden><h2>Défizo sur ton écran d’accueil</h2><p class="note" id="i-info">Une icône, plein écran, comme une application.</p><button class="plein" id="i-bouton">Installer</button></section>
<section class="carte" id="mes-achats" hidden><h2>Mes achats</h2><ul class="achats" id="achats"></ul><p class="note">Un problème avec un achat : contact@digitcraft.fr. <a href="cgv.html">Conditions de vente</a></p></section>
<section class="carte" id="s-bloques" hidden><h2>Joueurs bloqués</h2><div class="liste-amis" id="l-bloques"></div></section>
<p class="liens-mod"><a class="bouton" id="l-moderation" href="moderation.html" hidden>Modération et statistiques</a> <button type="button" data-probleme>Signaler un problème</button></p>
<div id="actions" hidden><button id="sortir">Se déconnecter</button> <button id="effacer">Supprimer mon compte</button></div>
<p class="note" style="margin-top:24px">Défizo garde ton e-mail (pour te connecter), ton pseudo, tes records et ton temps de jeu. La connexion passe par Google ou Discord : le service peut aussi transmettre ton nom et ta photo : ils sont gardés avec ton compte, sans être affichés. Seuls le pseudo, le personnage, les records et le temps de jeu sont visibles des autres.</p></div>''',r'''
const $=i=>document.getElementById(i), etat=t=>$('etat').textContent=t; let adresse='';
// [nom, ce qu'il faut faire, texte de la médaille, couleur, avancement, but]
const TROPHEES=(e,s)=>[
  ['Premier pas','Joue ta première partie','1','#ffc62b',s.jeux,1],['Curieux','Essaie 5 jeux','5','#17a673',s.jeux,5],['Tour complet','Essaie tous les jeux',''+Object.keys(JEUX).length,'#8566f2',s.jeux,Object.keys(JEUX).length],
  ['Échauffé','Joue une heure en tout','1h','#3f8cff',Math.floor(s.secondes/60),60],['Marathon','Joue 10 heures en tout','10h','#f0533a',Math.floor(s.secondes/60),600],['Habitué','Joue 7 jours différents','7j','#ff8fc4',s.jours,7],
  ['Niveau 5','Atteins le niveau 5','N5','#17a673',e.niveau,5],['Niveau 10','Atteins le niveau 10','N10','#8566f2',e.niveau,10],['Chasseur de records','Un record dans 5 jeux','×5','#ffc62b',Object.keys(s.records).length,5]];
const ONGLETS=['moi','carnet','trophees','compte'];
function vue(o){
  document.querySelectorAll('#p-onglets button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o));
  document.querySelectorAll('[data-vue]').forEach(d=>d.hidden=d.dataset.vue!==o);
}
document.querySelectorAll('#p-onglets button').forEach(b=>b.onclick=()=>{vue(b.dataset.o);history.replaceState(null,'','#'+b.dataset.o)});
// Au retour d’un service de connexion, l’adresse porte un jeton : on ne lit que nos noms d’onglets.
vue(ONGLETS.includes(location.hash.slice(1))?location.hash.slice(1):'moi');
let filtre='tous';
function carnet(){
  const t=new Set(tampons()), ids=Object.keys(JEUX); $('ca-compte').textContent=t.size+' sur '+ids.length; $('ca-jauge').style.width=100*t.size/ids.length+'%';
  const blocs=Object.entries(FAM).map(([f,fam])=>{
    const tous=ids.filter(k=>JEUX[k].fam===f), montres=tous.filter(k=>filtre==='tous'||t.has(k)===(filtre==='pris'));
    if(!montres.length)return null;
    const bloc=el('section','prof-famille'), titre=el('h3'), ic=el('span'), grille=el('div','prof-tampons'); bloc.style.setProperty('--c',fam.c);
    ic.innerHTML=fam.ic; titre.append(ic,el('span','',fam.nom),el('small','',`${tous.filter(k=>t.has(k)).length} sur ${tous.length}`));
    grille.append(...montres.map(k=>{const pris=t.has(k), a=el('a',pris?'tampon pris':'tampon'), cadre=el('span'), img=el('img');
      a.href='jeu.html?j='+k; a.setAttribute('aria-label',JEUX[k].nom+(pris?', tamponné':', à découvrir')); img.src=typeof IMG!=='undefined'?IMG[k]:`img/${k}.webp`; img.alt=''; img.loading='lazy';
      cadre.append(img); if(pris){const v=el('i'); v.innerHTML=ICONES.coche; cadre.append(v)} a.append(cadre,el('small','',JEUX[k].nom)); return a}));
    bloc.append(titre,grille); return bloc}).filter(Boolean);
  if(!blocs.length)blocs.push(el('p','vide',filtre==='pris'?'Aucun tampon pour l’instant. Lance un jeu.':'Carnet complet, bravo !'));
  $('carnet').replaceChildren(...blocs);
}
document.querySelectorAll('#ca-filtre button').forEach(b=>b.onclick=()=>{filtre=b.dataset.f;document.querySelectorAll('#ca-filtre button').forEach(x=>x.setAttribute('aria-pressed',x===b));carnet()});
carnet();
// [clé, objet montré, ce qu'il faut, but, est-ce la série ?, ce qu'on gagne]
const PALIERS=[['tampons10','k_escargot','10 tampons',10,0,'Escargot voyageur'],['tampons20','v_cape','20 tampons',20,0,'Cape de héros'],['tampons37','h_explorateur','Carnet complet',Object.keys(JEUX).length,0,'Chapeau d’explorateur'],
  ['serie3',null,'3 jours',3,1,'150 jetons'],['serie7','k_fantome','7 jours',7,1,'Fantôme timide'],['serie30','o_trophee','30 jours',30,1,'Grand trophée']];
let cn=null;
function paliers(){
  $('pa-info').textContent=cn?'Ton carnet et ta série sont gardés sur ton compte.':'Avec un compte, ils sont gardés partout et tu peux prendre les récompenses.';
  const serie=cn?cn.meilleure:parcours().serie, n=tampons().length, encours=parcours().serie;
  $('s-jours').textContent=encours; $('s-mot').textContent=encours>1?'jours de suite':'jour de suite';
  $('s-info').textContent=`Termine le parcours du jour (3 jeux) pour la faire monter.${serie>encours?` Ton record : ${serie} jours.`:''}`;
  let aPrendre=0;
  const butin=([cle,obj,quoi,but,s,gain])=>{
    const fait=Math.min(but,s?serie:n), pris=cn?.pris.includes(cle), pret=!pris&&fait>=but, li=el('li','butin'+(pris?' pris':pret&&cn?' pret':'')), v=el('span','apercu'), o=obj&&CATALOGUE.find(x=>x.id===obj);
    if(o)v.innerHTML=vignette(o); else v.innerHTML=ICONES.jeton;
    const j=el('div','jauge'), i=el('i'); i.style.width=100*fait/but+'%'; j.append(i);
    li.append(el('span','prof-but',quoi),v,el('b','',gain));
    if(pris){const c=el('span','ok'); c.innerHTML=ICONES.coche; c.append('À toi'); li.append(c)}
    else if(cn&&pret){aPrendre++; const b=el('button','plein','Prendre'); b.type='button'; b.setAttribute('aria-label','Prendre : '+gain); b.onclick=async()=>{b.disabled=true; const {error}=await sb.rpc('reclamer_palier',{p_cle:cle});
      if(error){fete('Impossible',[error.message+'.'],'salut');b.disabled=false;return} fete('C’est à toi',[gain],'coupe'); cn.pris.push(cle); paliers(); bourse()}; li.append(b)}
    else li.append(j,el('small','',`${fait} sur ${but}`));
    return li};
  $('s-butins').replaceChildren(...PALIERS.filter(p=>p[4]).map(butin));
  $('c-butins').replaceChildren(...PALIERS.filter(p=>!p[4]).map(butin));
  $('p-nc').textContent=aPrendre||'';
}
paliers();
(async()=>{try{if(await synchroniser()&&(await moi()).pseudo){cn=await synchroCarnet(); carnet(); paliers()}}catch(e){}})();
async function profil(){
  const e=api&&(await api.rpc('mon_etat')).data, s=e&&(await api.rpc('mes_stats')).data;
  $('profil').hidden=!s; $('moi-contenu').hidden=!s; $('moi-vide').hidden=!!s; $('t-vide').hidden=!!s; if(!s)return;
  $('joueur').className='joueur garde-robe fond-'+(e.fond||'bleu'); $('j-av').innerHTML=persoSVG(e.avatar,e.perso)+avatarSVG(e.avatar,e.cadre,e.perso);
  $('rang').textContent=`Tu es ${rangDe(e.niveau)}, niveau ${e.niveau}. Chaque niveau rapporte 100 jetons.`;
  const suivants=e.boutique.filter(o=>!o.prix&&!o.cents&&o.niveau>e.niveau).sort((a,b)=>a.niveau-b.niveau).slice(0,8);
  $('chemin').replaceChildren(...suivants.map(o=>{const c=el('div'),v=el('span','apercu');v.innerHTML=vignette(o);c.append(v,el('b','',o.nom),el('small','','Niveau '+o.niveau));return c}));
  $('j-nom').textContent=e.pseudo; nomme($('j-nom'),e.pseudo); $('j-nom').style.color=e.couleur||''; $('j-nom').classList.toggle('colore',!!e.couleur);
  $('j-titre').textContent=e.titre||''; $('j-niveau').textContent=`Niveau ${e.niveau}, ${rangDe(e.niveau)}`;
  const bas=100*(e.niveau-1)**2, haut=100*e.niveau**2; $('j-xp').style.width=100*(e.xp-bas)/(haut-bas)+'%'; $('j-reste').textContent=`${nombre(haut-e.xp)} XP avant le niveau ${e.niveau+1}`;
  $('chiffres').replaceChildren(...[['Temps de jeu',duree(s.secondes)],['Jeux essayés',s.jeux],['Jours joués',s.jours],['Cadeaux d’affilée',e.serie]].map(([n,v])=>{const d=el('div');d.append(el('dt','',n),el('dd','',v));return d}));
  const t=TROPHEES(e,s);
  $('t-compte').textContent=`${t.filter(x=>x[4]>=x[5]).length} sur ${t.length}`;
  $('trophees').replaceChildren(...t.map(([nom,quoi,texte,c,fait,but])=>{const ok=fait>=but, li=el('li',ok?'gagne':''); li.innerHTML=medaille(texte,c,ok); li.append(el('b','',nom),el('small','',ok?quoi:`${quoi} (${Math.min(fait,but)}/${but})`)); return li}));
  const r=Object.entries(s.records).filter(([k])=>Object.hasOwn(JEUX,k));
  if(!r.length){const v=el('div','rien');v.innerHTML=zoSVG('coupe');v.append(el('p','vide','Aucun record pour l’instant. Lance un jeu.'));$('records').replaceChildren(v);return}
  $('records').replaceChildren(...r.map(([k,score])=>{const a=el('a','un-record'), img=el('img'), t=el('span'); img.src=`img/${k}.webp`; img.alt=''; t.append(el('b','',JEUX[k].nom),el('small','',JEUX[k].unite)); a.href='classements.html?j='+k; a.append(img,t,el('strong','',nombre(score)));
    const d=el('button','','Défier'); d.setAttribute('aria-label','Défier un ami à '+JEUX[k].nom); d.onclick=()=>defier(k,score); const l=el('div','ligne-record'); l.append(a,d); return l}));
}
function installation(){
  const ios=/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone;
  if(window.APERCU||(!invite&&!ios))return;
  $('installer').hidden=false; $('i-bouton').hidden=!invite;
  if(!invite)$('i-info').textContent='Dans Safari, touche Partager puis « Sur l’écran d’accueil ».';
  else $('i-bouton').onclick=async()=>{invite.prompt();await invite.userChoice;invite=null;$('installer').hidden=true};
}
document.addEventListener('installable',installation); installation();
// Les services proposés : ceux activés dans Supabase apparaissent tout seuls.
function connexion(){
  $('fournisseurs').replaceChildren(...Object.entries(SERVICES).map(([k,nom])=>{const b=el('button','service s-'+k,'Continuer avec '+nom); b.type='button'; b.disabled=!sb; b.insertAdjacentHTML('afterbegin',LOGOS[k]);
    b.onclick=async()=>{etat('Ouverture de '+nom+'…');
      const {error}=await sb.auth.signInWithOAuth({provider:k,options:{redirectTo:new URL('compte.html',location.href).href}});
      if(error)etat('La connexion avec '+nom+' n’a pas pu démarrer.')};
    return b}));
  $('c-note').textContent=sb?'Avec ton compte Google ou Discord, sans mot de passe à retenir.':'Les comptes marchent sur le site en ligne.';
}
// Retour d'un service qui a échoué ou a été annulé.
function retour(){
  const p=new URLSearchParams(location.hash.slice(1)), q=new URLSearchParams(location.search);
  if(!(p.get('error')||q.get('error')))return false;
  history.replaceState(null,'',location.pathname); return true;
}
const refus=retour();
async function bloques(){
  const {data}=await sb.rpc('mes_blocages'); $('s-bloques').hidden=!data?.length;
  $('l-bloques').replaceChildren(...(data||[]).map(p=>{const d=el('div','ligne'), q=el('div','qui'), b=el('button','','Débloquer'); b.type='button'; q.append(el('b','',p));
    b.onclick=async()=>{await sb.rpc('debloquer',{p_pseudo:p}); bloques()}; d.append(q,b); return d}));
}
async function montrer(){
  profil();
  if(!sb){$('connexion').hidden=false;connexion();etat('Mode essai : ta progression reste sur cet appareil.');return}
  const {user,pseudo}=await moi();
  if(pseudo)await offrirDepart().catch(()=>{});
  if(pseudo){sb.rpc('est_admin').then(({data})=>{$('l-moderation').hidden=data!==true}); bloques()}
  if(pseudo)sb.rpc('mes_achats').then(({data})=>{ $('mes-achats').hidden=!data?.length;
    $('achats').replaceChildren(...(data||[]).map(a=>{const li=el('li'), d=el('div'); d.append(el('b','',a.nom),el('small','',`${new Date(a.quand).toLocaleDateString('fr-FR')}, réf. ${a.ref}${a.rembourse?', remboursé':''}`));
      li.append(d,el('span','',(a.cents/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'}))); return li})) });
  $('connexion').hidden=!!user; if(!user)connexion(); $('f-pseudo').hidden=!user; $('actions').hidden=!user;
  $('pseudo').value=pseudo||''; if(user&&!pseudo)vue('compte');
  etat(!user?(refus?'La connexion a été annulée ou refusée. Réessaie.':'Connecte-toi pour entrer dans les classements.'):pseudo?`Salut ${pseudo}, tes parties comptent.`:'Dernière étape : choisis ton pseudo.');
}
$('f-pseudo').onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc('choisir_pseudo',{p:$('pseudo').value});
  if(error){etat(error.code==='23505'?'Ce pseudo est déjà pris.':error.code==='P0001'?'Ce pseudo n’est pas autorisé. Choisis-en un autre.':'Pseudo refusé : lettres, chiffres, espaces, . _ - uniquement.');return}montrer()};
$('sortir').onclick=async()=>{await couperPush().catch(()=>{});await sb.auth.signOut();montrer()};
$('effacer').onclick=async()=>{if(!confirm('Supprimer définitivement ton compte, tes records et tes achats ? Les articles payés seront perdus.'))return;await couperPush().catch(()=>{});const {error}=await sb.rpc('supprimer_mon_compte');if(error){etat('La suppression a échoué.');return}await sb.auth.signOut({scope:'local'});montrer()};
montrer();''')

# ---------- Conditions ----------
page('conditions.html','Conditions','''<h1>Conditions et confidentialité</h1>
<section class="carte texte"><h2>Éditeur</h2><p>Défizo est édité par Julien Larrazet, entrepreneur individuel (EI), sous le nom Digitcraft.<br>Adresse : 47 impasse des Champs, 40090 Bascons<br>E-mail : <a href="mailto:contact@digitcraft.fr">contact@digitcraft.fr</a><br>SIRET : 895 269 389 00014<br>Directeur de la publication : Julien Larrazet</p>
<h2>Notifications</h2><p>Si tu les actives sur ton appareil, Défizo garde l’adresse technique que ton navigateur lui donne pour te les envoyer. Elle passe par le service de ton navigateur (Google, Apple, Mozilla ou Microsoft). Tu peux les couper à tout moment sur la page Notifications.</p>
<h2>Hébergement</h2><p>Site : Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (privacy@vercel.com).<br>Comptes et classements : Supabase.</p></section>
<section class="carte texte"><h2>Tes données</h2><p>Si tu bloques un joueur ou signales un problème, Défizo enregistre ce blocage, ton message, la page et le type d’appareil utilisé. La modération voit les signalements, ainsi que des statistiques de fréquentation.</p><p>Le responsable du traitement est l’éditeur ci-dessus. Sans compte, ta progression et tes records restent sur ton appareil. Avec un compte (Google ou Discord), Défizo enregistre ton adresse e-mail, ton pseudo, tes records, ton temps de jeu, ta collection, ta liste d’amis, tes invitations à jouer, qui t’a parrainé (ton parrain voit ton pseudo, ton personnage, ton niveau, ton temps de jeu et le nombre de jeux essayés ; tes amis voient en plus ta présence, ta fiche et tes records), ta dernière visite, ta série et tes tampons. Si tu te connectes avec Google, Discord ou un autre service, il peut aussi transmettre ton nom et ta photo, qui ne sont pas affichés.</p>
<p>Si tu utilises les clans ou les messages, Défizo enregistre ton clan, les points que tu lui apportes et tes messages. Un message du chat général est visible de tous les joueurs connectés, un message de clan des membres du clan, un message privé de son destinataire ; ils sont effacés au bout de 30 jours. Un message signalé peut être lu par l’éditeur. Ces données servent à faire fonctionner ton compte et les classements, et à repérer les scores impossibles : ceux-ci sont mis de côté et vérifiés par l’éditeur, qui peut suspendre un compte en cas de triche. Tes amis acceptés voient aussi si tu es en ligne ou depuis quand tu ne l’es plus, et ta fiche. Ton pseudo, ton personnage, tes records et ton temps de jeu sont visibles des autres joueurs. Elles sont gardées jusqu’à la suppression de ton compte, que tu peux faire toi-même depuis la page Profil.</p>
<p>Tu peux demander à consulter, corriger, récupérer ou effacer tes données, ou t’opposer à leur traitement, en écrivant à <a href="mailto:contact@digitcraft.fr">contact@digitcraft.fr</a>. Si la réponse ne te convient pas, tu peux saisir la CNIL (cnil.fr).</p>
<p>Défizo n’affiche pas de publicité. Le site garde sur ton appareil ce qu’il faut pour fonctionner : connexion, records, favoris.</p></section>
<section class="carte texte"><h2>Règles</h2><p>Le jeu est gratuit. Les jetons se gagnent en jouant (le pass de saison, payant, en ajoute à ses paliers) et n’ont aucune valeur en argent. <span id="c-vente">Défizo ne vend rien pour le moment.</span> Choisis un pseudo correct : un compte qui triche ou qui insulte peut être retiré des classements. Dans les discussions : pas d’insultes, pas de harcèlement, pas de liens, et ne donne jamais ton adresse, ton numéro, ton école ou tes mots de passe. Un message gênant se signale en le touchant. Si tu as moins de 15 ans, demande l’accord d’un parent avant de créer un compte.</p>
<h2>Contact</h2><p>Une question ou un problème : <a href="mailto:contact@digitcraft.fr">contact@digitcraft.fr</a>.</p></section>''',r'''
if(venteOuverte()){const v=document.getElementById('c-vente'), a=el('a','','conditions de vente'); a.href='cgv.html';
  v.textContent='La boutique propose aussi des articles payants et un pass de saison : voir les '; v.append(a,'. Les achats sont enregistrés avec leur date, leur montant et ta référence de paiement ; la carte est traitée par Stripe.')}''')

# ---------- Conditions de vente ----------
page('cgv.html','Conditions de vente','''<h1>Conditions de vente</h1><p class="sous" id="v-etat"></p>
<section class="carte texte"><h2>Vendeur</h2><p>Julien Larrazet, entrepreneur individuel (EI), sous le nom Digitcraft, 47 impasse des Champs, 40090 Bascons. SIRET 895 269 389 00014. E-mail : <a href="mailto:contact@digitcraft.fr">contact@digitcraft.fr</a>.</p></section>
<section class="carte texte"><h2>Ce qui est vendu</h2><p>Des articles numériques qui décorent ton profil sur Défizo : avatars, cadres, fonds et titres, seuls ou en pack. Ils ne donnent aucun avantage de jeu et ne contiennent pas de jetons (le pass de saison est décrit plus bas). Ils sont liés à ton compte, sans valeur en argent, et ne se revendent ni ne s’échangent. Il n’y a ni tirage au sort ni abonnement. Jouer reste gratuit.</p>
<h2>Pass de saison</h2><p>Le pass débloque, pendant la saison dont les dates sont affichées sur la page Saison, des récompenses décoratives et des jetons, la monnaie du jeu, dont les quantités sont affichées palier par palier. Les jetons servent dans la boutique, y compris pour les recharges d’éclairs qui doublent l’XP ; ils ne se convertissent pas en argent. Il se paie une seule fois, sans renouvellement. En cas de remboursement, les récompenses et jetons du pass sont retirés. Les récompenses se gagnent en jouant : un palier non atteint à la fin de la saison n’est plus accessible.</p>
<h2>Prix et paiement</h2><p>Les prix sont en euros, toutes taxes comprises, affichés avant le paiement. <span id="v-tva"></span> Le paiement se fait en une fois sur la page sécurisée de Stripe : Défizo ne voit jamais ta carte.</p>
<h2>Commande et livraison</h2><p>Tu choisis un article, tu coches la case, tu paies : l’article arrive aussitôt dans ta collection. Tu reçois par e-mail la confirmation de ton achat, et tu le retrouves dans « Mes achats » sur la page Profil.</p>
<h2>Droit de rétractation</h2><p>Un achat en ligne ouvre en principe un délai de rétractation de 14 jours. Pour un contenu numérique livré immédiatement, ce droit s’éteint si tu demandes la livraison tout de suite et reconnais le perdre (article L221-28, 13° du Code de la consommation). C’est la case à cocher avant de payer. Sans la cocher, l’achat n’est pas possible.</p>
<h2>Mineurs</h2><p>Si tu as moins de 18 ans, demande l’accord d’un parent avant tout achat. Un parent peut nous écrire pour faire rembourser un achat fait sans son accord.</p></section>
<section class="carte texte"><h2>Garanties et réclamations</h2><p>Tu bénéficies de la garantie légale de conformité des contenus numériques (articles L224-25-12 et suivants du Code de la consommation). Un article manquant ou qui ne s’affiche pas : écris à <a href="mailto:contact@digitcraft.fr">contact@digitcraft.fr</a> avec ton pseudo et la date d’achat. Il sera corrigé ou remboursé, et un article remboursé est retiré de ta collection.</p>
<h2>Compte et arrêt du service</h2><p>Supprimer ton compte efface ta collection, articles achetés compris. Un compte suspendu pour triche ou insultes peut perdre l’accès au site. Si Défizo devait fermer, les joueurs seraient prévenus à l’avance.</p>
<h2>Médiation et litiges</h2><p>Écris-nous d’abord. Sans solution, tu peux saisir gratuitement un médiateur de la consommation. <span id="v-mediateur"></span> Ces conditions relèvent du droit français.</p></section>''',r'''
const $=i=>document.getElementById(i), c=window.PLAYZO||{}, m=c.mediateur;
$('v-etat').textContent=venteOuverte()?'':'La vente n’est pas encore ouverte : rien ne peut être débité.';
$('v-tva').textContent=c.tva?c.tva+'.':'';
if(m?.nom){const a=el('a','',m.nom); a.href=/^https:\/\//.test(m.site||'')?m.site:'#'; $('v-mediateur').append('Médiateur : ',a,m.adresse?', '+m.adresse+'.':'.')}
else $('v-mediateur').textContent='Le nom du médiateur sera indiqué ici avant l’ouverture de la vente.';''')

# ---------- Notifications ----------
page('moderation.html','Modération','''<h1>Modération</h1><p class="sous" id="m-etat">Chargement…</p>
<div id="m-tout" hidden><nav class="puces" id="m-onglets" aria-label="Rubriques"><button type="button" data-o="stats">Fréquentation</button><button type="button" data-o="signalements">Signalements<em id="m-ns"></em></button><button type="button" data-o="scores">Scores<em id="m-nc"></em></button><button type="button" data-o="joueurs">Joueurs</button></nav>
<p class="note" id="m-info" role="status"></p>
<div data-m="stats"><div class="tuiles" id="m-chiffres"></div><section class="carte"><h2>Joueurs par jour</h2><div class="barres" id="m-jours"></div></section><section class="carte"><h2>Jeux les plus joués (7 jours)</h2><div id="m-jeux"></div></section><p class="note">Seuls les joueurs connectés sont comptés.</p><section class="carte"><h2>Fluidité des jeux</h2><p class="note">Affiche pendant les parties, sur cet appareil seulement, le nombre d’images par seconde.</p><button type="button" class="bouton" id="m-compteur" onclick="const a=!localStorage.getItem(\'playzo.compteur\');a?localStorage.setItem(\'playzo.compteur\',1):localStorage.removeItem(\'playzo.compteur\');this.textContent=a?\'Masquer le compteur\':\'Afficher le compteur\'">Afficher le compteur</button></section></div>
<div data-m="signalements" hidden><section class="carte"><h2>Problèmes signalés</h2><div id="m-problemes"></div></section><section class="carte"><h2>Messages signalés</h2><div id="m-messages"></div></section><section class="carte"><h2>Pseudos signalés</h2><div id="m-pseudos"></div></section></div>
<div data-m="scores" hidden><section class="carte"><h2>Scores mis de côté</h2><p class="note">Trop hauts pour le temps joué.</p><div id="m-scores"></div></section></div>
<div data-m="joueurs" hidden><section class="carte"><h2>Suspendre un joueur</h2><p class="note">Efface ses scores et son temps de jeu, et l’écarte des classements.</p><form class="ligne-ami" id="m-suspendre"><input id="m-pseudo" maxlength="20" placeholder="Pseudo" aria-label="Pseudo à suspendre" required autocomplete="off"><button class="plein">Suspendre</button></form></section><section class="carte"><h2>Joueurs suspendus</h2><div id="m-suspendus"></div></section></div></div>''',r'''
const $=i=>document.getElementById(i);
const bouton=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b};
function onglet(o){document.querySelectorAll('[data-m]').forEach(v=>v.hidden=v.dataset.m!==o); $('m-onglets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o))}
$('m-onglets').querySelectorAll('button').forEach(b=>b.onclick=()=>onglet(b.dataset.o));
async function faire(args,question){
  if(question&&!confirm(question))return;
  const {error}=await sb.rpc('moderer',args); $('m-info').textContent=error?(error.code==='P0001'?error.message:'Action impossible.'):'C’est fait.'; charger();
}
function cas(titre,texte,...boutons){const d=el('div','cas'), a=el('div','boutons'); d.append(el('b','',titre)); if(texte)d.append(el('p','',texte)); a.append(...boutons); d.append(a); return d}
const remplir=(id,l,vide)=>$(id).replaceChildren(...(l.length?l:[el('p','vide',vide)]));
const quand=q=>new Date(q).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
async function charger(){
  if(localStorage.getItem('playzo.compteur'))$('m-compteur').textContent='Masquer le compteur';
  const [m,s]=await Promise.all([sb.rpc('moderation'),sb.rpc('statistiques')]);
  if(m.error||!m.data){$('m-etat').textContent='Cette page est réservée à la modération.'; return}
  $('m-etat').textContent='Ce qui demande ton attention.'; $('m-tout').hidden=false; const d=m.data, x=s.data;
  $('m-ns').textContent=d.problemes.length+d.messages.length+d.pseudos.length||''; $('m-nc').textContent=d.scores.length||'';
  remplir('m-problemes',d.problemes.map(p=>cas(`${p.pseudo||'Joueur parti'}, ${quand(p.quand)}`,p.texte+'\n'+[p.page,p.appareil].filter(Boolean).join(' · '),bouton('Traité','plein',()=>faire({p_type:'probleme',p_action:'traiter',p_id:p.id})))),'Aucun problème en attente.');
  remplir('m-messages',d.messages.map(p=>cas(`${p.pseudo}, ${p.signalements} signalement${p.signalements>1?'s':''}${p.efface?', masqué':''}`,p.texte,
    bouton('Effacer','plein',()=>faire({p_type:'message',p_action:'effacer',p_id:p.id})),bouton('Garder','',()=>faire({p_type:'message',p_action:'garder',p_id:p.id})))),'Aucun message signalé.');
  remplir('m-pseudos',d.pseudos.map(p=>cas(p.pseudo,`${p.signalements} signalement${p.signalements>1?'s':''}`,
    bouton('Renommer','plein',()=>faire({p_type:'pseudo',p_action:'renommer',p_pseudo:p.pseudo},`Renommer ${p.pseudo} ?`)),bouton('Garder','',()=>faire({p_type:'pseudo',p_action:'garder',p_pseudo:p.pseudo})))),'Aucun pseudo signalé.');
  remplir('m-scores',d.scores.map(p=>cas(`${p.pseudo}, ${JEUX[p.jeu]?.nom||p.jeu}`,`${nombre(p.score)} en ${duree(p.secondes)} de jeu`,
    bouton('Valider','plein',()=>faire({p_type:'score',p_action:'valider',p_pseudo:p.pseudo,p_jeu:p.jeu})),bouton('Refuser','',()=>faire({p_type:'score',p_action:'refuser',p_pseudo:p.pseudo,p_jeu:p.jeu})))),'Aucun score à vérifier.');
  remplir('m-suspendus',d.suspendus.map(p=>cas(p,'',bouton('Réintégrer','',()=>faire({p_type:'joueur',p_action:'reintegrer',p_pseudo:p})))),'Personne n’est suspendu.');
  if(!x)return;
  $('m-chiffres').replaceChildren(...[[x.inscrits,'inscrits',`${x.nouveaux} cette semaine`],[x.actifs_jour,'aujourd’hui','ont joué'],[x.actifs_semaine,'sur 7 jours',duree(x.minutes_semaine*60)+' de jeu'],[x.actifs_mois,'sur 30 jours',`${x.fideles} revenus 2 jours ou plus`]].map(([n,a,b])=>{const t=el('div','chiffre'); t.append(el('b','',nombre(n)),el('span','',a),el('small','',b)); return t}));
  const max=Math.max(1,...x.jours.map(j=>j.joueurs));
  $('m-jours').replaceChildren(...x.jours.map(j=>{const c=el('div'), i=el('i'); i.style.height=(70*j.joueurs/max)+'%'; c.append(el('b','',j.joueurs||''),i,el('small','',j.jour.slice(8))); return c}));
  remplir('m-jeux',x.jeux.map(j=>cas(JEUX[j.jeu]?.nom||j.jeu,`${j.joueurs} joueur${j.joueurs>1?'s':''}, ${duree(j.minutes*60)}`)),'Aucune partie cette semaine.');
}
$('m-suspendre').onsubmit=e=>{e.preventDefault(); const p=$('m-pseudo').value.trim(); if(p){faire({p_type:'joueur',p_action:'suspendre',p_pseudo:p},`Suspendre ${p} ? Ses scores et son temps de jeu seront effacés.`); $('m-pseudo').value=''}};
(async()=>{
  const {pseudo}=await moi().catch(()=>({}));
  if(!sb||!pseudo){$('m-etat').textContent='Connecte-toi avec le compte modérateur.'; return}
  onglet('stats'); charger();
})();''')

page('saison.html','Saison','''<header class="s-hero" id="s-hero"><div><h1 id="s-nom">La saison</h1><p id="s-etat">Chargement…</p></div><span id="s-zo" class="scene" aria-hidden="true"></span></header>
<div id="s-tout" hidden>
<section class="carte s-moi"><div class="ligne"><h2 id="s-palier"></h2><span class="note" id="s-points"></span></div><div class="s-barre"><i id="s-jauge"></i></div><p id="s-reste"></p><button type="button" class="plein" id="s-prendre" hidden></button></section>
<section class="s-offre" id="s-offre"><h2 id="s-titre-pass"></h2><div class="s-gros"><p><b id="s-jetons"></b><span>jetons à gagner</span></p><p><b id="s-nb"></b><span>récompenses exclusives</span></p></div><ul id="s-exclus"></ul><button type="button" class="plein gros" id="s-acheter"></button><p class="s-petit" id="s-info" role="status"></p></section>
<p class="s-actif" id="s-actif" hidden>Ton pass est actif : chaque palier te donne deux récompenses.</p>
<section class="carte"><h2>Comment ça marche</h2><ol class="s-regles"><li><b>Joue</b> à n’importe quel jeu : 1 point d’XP gagné = 1 point de saison.</li><li><b>Monte</b> jusqu’à 50 paliers, de 200 points pour les premiers à 600 pour les derniers.</li><li><b>Récupère</b> tes récompenses avant la fin : ce que tu prends reste à toi.</li><li><b>Chaque mois</b>, un nouveau pass commence et les paliers repartent de zéro.</li></ol></section>
<div class="puces s-pages" id="s-pages" aria-label="Paliers"></div><div class="s-entete" aria-hidden="true"><span></span><b>Gratuit</b><b class="or">Avec le pass</b></div>
<ol class="paliers" id="s-paliers"></ol></div>''',r'''
const $=i=>document.getElementById(i);
let S=null, occupe=false, page=null, moiOk=false;
const MAX=50;
const euros=c=>(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const nomDe=r=>r.type==='titre'?`Titre « ${r.nom} »`:r.nom;
function dessin(r){
  const s=el('span','gain'+(r.objet&&r.type==='titre'?' titre':''));
  if(!r.objet)s.innerHTML=ICONES.jeton; else if(r.type==='titre')s.textContent='Aa'; else s.innerHTML=r.type==='cadre'?avatarSVG('zo',r.valeur):persoSVG('zo',{[r.type]:r.valeur}); return s;
}
const seuil=n=>n?S.paliers.find(r=>r.palier===n).seuil:0;
const atteints=()=>new Set(S.paliers.filter(r=>r.seuil<=S.points).map(r=>r.palier)).size;
const libre=r=>!r.pris&&r.palier<=atteints()&&(r.voie==='libre'||S.pass);
async function prendre(liste){
  if(occupe)return; occupe=true; const eu=[]; let jetons=0;
  for(const r of liste){ const {error}=await sb.rpc('prendre_palier',{p_palier:r.palier,p_voie:r.voie}); if(error)continue; jetons+=r.jetons; if(r.objet)eu.push(nomDe(r)) }
  occupe=false;
  if(jetons)eu.unshift(`${nombre(jetons)} jetons`);
  if(eu.length)fete('C’est à toi',eu.length>6?[...eu.slice(0,5),`et ${eu.length-5} autres récompenses`]:eu,'coupe');
  charger();
}
function lot(r){
  if(!r.jetons&&!r.objet)return el('div','lot vide-l');
  const ferme=r.voie==='pass'&&!S.pass, pret=libre(r);
  const d=el('div','lot '+r.voie+(r.pris?' pris':'')+(pret?' pret':''));
  d.append(dessin(r)); if(r.objet)d.append(el('b','',nomDe(r))); if(r.jetons)d.append(el('b',r.objet?'plus':'',(r.objet?'+ ':'')+nombre(r.jetons)+' jetons'));
  if(pret){const b=el('button','plein','Prendre'); b.type='button'; b.onclick=()=>prendre([r]); d.append(b)}
  else d.append(el('small','',r.pris?'✓ Obtenu':ferme?'🔒 Pass':'Palier '+r.palier));
  return d;
}
function lignes(){
  const n=atteints(), debut=page*10+1;
  $('s-pages').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===page));
  $('s-paliers').replaceChildren(...Array.from({length:10},(_,i)=>{const p=debut+i, li=el('li',p<=n?'atteint':p===n+1?'suivant':''); li.append(el('span','num',p),...['libre','pass'].map(v=>lot(S.paliers.find(x=>x.palier===p&&x.voie===v)||{palier:p,voie:v}))); return li}));
}
async function charger(){
  const {data,error}=await sb.rpc('ma_saison');
  if(error||!data){$('s-etat').textContent=error?'La saison n’est pas encore disponible.':'Aucune saison en cours. La prochaine arrive.'; $('s-tout').hidden=true; return}
  S=data; $('s-tout').hidden=false;
  $('s-nom').textContent=S.nom; $('s-titre-pass').textContent='Pass '+S.nom;
  if(S.c1)$('s-hero').style.setProperty('--c1',S.c1), $('s-hero').style.setProperty('--c2',S.c2);
  if(!$('s-zo').firstChild)$('s-zo').innerHTML=persoSVG('zo',S.tenue||{});
  $('s-etat').textContent=`Encore ${S.jours} jour${S.jours>1?'s':''}, jusqu’au ${new Date(S.fin+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}.`;
  const n=atteints(), manque=n<MAX?seuil(n+1)-S.points:0;
  $('s-palier').textContent=`Palier ${n} sur ${MAX}`; $('s-points').textContent=`${nombre(S.points)} points`;
  $('s-jauge').style.width=Math.min(100,100*S.points/seuil(MAX))+'%';
  // Minutes par jour : environ 300 points de missions et bonus, 20 points la minute avec éclairs (50 min), 10 ensuite.
  const reste=Math.max(0,(seuil(MAX)-S.points)/S.jours-300), jour=Math.max(5,5*Math.ceil((reste<=1000?reste/20:50+(reste-1000)/10)/5));
  $('s-reste').textContent=!moiOk?'Connecte-toi pour compter tes points.':n===MAX?'Tu as fini la saison, bravo.':`Encore ${manque} points pour le palier ${n+1}. ${jour>120?'Il reste peu de temps pour finir : prends ce que tu peux.':`Pour finir la saison : environ ${jour} min de jeu par jour, avec tes missions.`}`;
  const prets=moiOk?S.paliers.filter(libre):[];
  $('s-prendre').hidden=!prets.length; $('s-prendre').textContent=prets.length>1?`Tout récupérer (${prets.length})`:'Récupérer ma récompense'; $('s-prendre').onclick=()=>prendre(prets);
  const P=S.paliers.filter(r=>r.voie==='pass'), ex=P.filter(r=>r.objet);
  $('s-offre').hidden=S.pass; $('s-actif').hidden=!S.pass;
  $('s-jetons').textContent=nombre(P.reduce((t,r)=>t+r.jetons,0)); $('s-nb').textContent=ex.length;
  $('s-exclus').replaceChildren(...ex.map(r=>{const li=el('li'); li.append(dessin(r),el('span','',nomDe(r)),el('small','',`Palier ${r.palier}`)); return li}));
  const vente=venteOuverte(), deja=P.filter(r=>r.palier<=n).reduce((t,r)=>t+r.jetons,0);
  $('s-acheter').textContent=vente?`Prendre le pass, ${euros(S.prix)}`:`${euros(S.prix)}, bientôt disponible`; $('s-acheter').disabled=!vente;
  $('s-info').textContent=(deja?`Tes paliers déjà atteints comptent : ${nombre(deja)} jetons t’attendent. `:'Les jetons et les récompenses se débloquent en montant les paliers. ')+(vente?'Il vaut pour la saison en cours. Payé une seule fois, sans abonnement. Moins de 18 ans : demande à un parent.':'Le paiement par carte n’est pas encore ouvert.');
  if(page===null){page=Math.min(4,Math.floor(n/10));
    $('s-pages').replaceChildren(...[0,1,2,3,4].map(i=>bouton(`${i*10+1} à ${i*10+10}`,()=>{page=i; lignes()})))}
  lignes();
}
const bouton=(t,f)=>{const b=el('button','',t); b.type='button'; b.onclick=f; return b};
$('s-acheter').onclick=()=>{location.href=moiOk?'boutique.html?pass='+S.pass_objet:'compte.html'};
(async()=>{
  if(!sb){$('s-etat').textContent='La saison s’affiche sur le site en ligne.'; return}
  moiOk=!!(await moi().catch(()=>({}))).pseudo;
  charger();
})();''')

page('notifications.html','Notifications','''<h1>Notifications</h1><p class="sous" id="n-resume"></p>
<p class="vide" id="n-hors" hidden></p>
<div id="n-corps" hidden>
<section class="carte"><div class="tete"><h2>Récentes</h2><button type="button" id="n-tout">Tout marquer comme lu</button></div><div class="liste-notifs" id="n-liste"></div></section>
<section class="carte"><h2>Sur ce téléphone</h2><p id="n-etat"></p><button type="button" class="plein" id="n-push" hidden></button></section>
<section class="carte"><h2>Ce que tu reçois</h2><div id="n-genres"></div></section></div>''',r'''
const $=i=>document.getElementById(i);
const GENRES={amis:['Amis','Demandes, invitations à jouer, parrainage'],messages:['Messages','Messages des amis et discussion du clan'],clan:['Clan','Arrivées, demandes et coffres'],batailles:['Batailles','Défis, débuts et résultats'],records:['Records','Quand un ami te dépasse']};
const ICONE={amis:'amis',messages:'cartes',clan:'blason',batailles:'cible',records:'coupe'};
const depuis=q=>{const s=(Date.now()-new Date(q))/1000; return s<60?'À l’instant':s<3600?`Il y a ${Math.floor(s/60)} min`:s<86400?`Il y a ${Math.floor(s/3600)} h`:`Il y a ${Math.floor(s/86400)} j`};
async function charger(){
  const {data,error}=await sb.rpc('mes_notifications');
  if(error||!data){$('n-corps').hidden=true; $('n-hors').hidden=false; $('n-hors').textContent='Les notifications ne sont pas encore disponibles.'; return}
  $('n-corps').hidden=false; const n=data.liste.filter(x=>!x.lue).length;
  $('n-resume').textContent=n?`${n} à lire`:'Tout est lu.'; $('n-tout').hidden=!n; pastilleCloche(n);
  $('n-liste').replaceChildren(...data.liste.map(x=>{const a=el('a','notif'+(x.lue?'':' neuve')), ic=el('span','n-ic'), t=el('span','qui');
    a.href=lienSur(x.lien); ic.innerHTML=ICONES[ICONE[x.genre]]||ICONES.cloche;
    t.append(el('b','',x.titre),...(x.texte?[el('span','',x.texte)]:[]),el('small','',depuis(x.quand)+(x.nombre>1?`, ${x.nombre} fois`:''))); a.append(ic,t);
    a.onclick=async e=>{if(x.lue)return; e.preventDefault(); await sb.rpc('lire_notifications',{p_id:x.id}); location.href=a.href; setTimeout(charger,100)}; return a}));
  if(!data.liste.length)$('n-liste').append(el('p','vide','Rien pour l’instant. Ajoute des amis ou rejoins un clan.'));
  $('n-genres').replaceChildren(...Object.entries(GENRES).map(([g,[nom,quoi]])=>{const l=el('label','case'), c=el('input'), t=el('span'); c.type='checkbox'; c.checked=!data.refus.includes(g);
    t.append(el('b','',nom),el('small','',quoi)); c.onchange=async()=>{const r=await sb.rpc('regler_notification',{p_genre:g,p_oui:c.checked}); if(r.error)c.checked=!c.checked}; l.append(c,t); return l}));
}
async function telephone(){
  const b=$('n-push'), dire=t=>$('n-etat').textContent=t; b.hidden=true;
  const e=await etatPush();
  if(e==='installer')return dire('Sur iPhone, ajoute d’abord Défizo à l’écran d’accueil (bouton Partager), puis reviens ici.');
  if(e==='absent')return dire('Ce navigateur ne permet pas les notifications.');
  if(e==='ferme')return dire('Les notifications sur téléphone ne sont pas encore activées sur Défizo.');
  if(e==='refuse')return dire('Les notifications sont bloquées. Autorise-les dans les réglages du navigateur.');
  b.hidden=false; b.textContent=e==='actif'?'Désactiver':'Activer'; b.className=e==='actif'?'':'plein';
  dire(e==='actif'?'Cet appareil reçoit les notifications, même quand Défizo est fermé.':'Reçois les nouvelles même quand Défizo est fermé.');
  b.onclick=async()=>{b.disabled=true; try{if(e==='actif')await couperPush(); else await activerPush(); await telephone()}catch(x){dire('L’activation a échoué. Réessaie dans un instant.')} b.disabled=false};
}
$('n-tout').onclick=async()=>{await sb.rpc('lire_notifications'); charger()};
(async()=>{
  const {user,pseudo}=await moi().catch(()=>({})); bourse();
  if(!sb||!pseudo){const p=$('n-hors'); p.hidden=false; const a=el('a','bouton plein',user?'Choisir mon pseudo':'Me connecter'); a.href='compte.html'; p.replaceChildren('Connecte-toi pour recevoir des notifications.',el('br'),a); return}
  await charger(); telephone(); setInterval(()=>{if(!document.hidden)charger()},30000);
})();''')

# ---------- Clan ----------
page('clan.html','Clan','''<div id="k-hors" hidden><h1>Les clans</h1><p class="vide" id="k-pourquoi"></p></div>
<section class="carte" id="k-invits" hidden><h2>Invitations reçues</h2><div class="liste-clans" id="k-il"></div></section>
<p class="note" id="k-info-i" role="status"></p>
<div id="k-sans" hidden><h1>Les clans</h1><p class="sous">Fais équipe : chaque partie jouée fait monter ton clan.</p>
<p class="note" id="k-info-s" role="status"></p>
<section class="carte"><h2>Rejoindre un clan</h2><input type="search" id="k-chercher" placeholder="Nom ou sigle" aria-label="Chercher un clan" autocomplete="off"><div class="liste-clans" id="k-annuaire"></div></section>
<section class="carte"><h2>Créer ton clan</h2><form id="k-creer"><label>Nom<input id="c-nom" minlength="3" maxlength="24" required autocomplete="off"></label>
<label>Sigle (2 à 4 lettres)<input id="c-sigle" minlength="2" maxlength="4" required autocomplete="off"></label>
<label>En une phrase<input id="c-desc" maxlength="140" autocomplete="off"></label>
<div id="c-blason"></div><label class="case"><input type="checkbox" id="c-ouvert" checked><span>Ouvert à tous (sinon tu acceptes chaque demande)</span></label>
<button class="plein gros">Créer le clan</button></form></section></div>
<div id="k-avec" hidden>
<header class="tete-clan" id="k-tete"></header>
<nav class="puces onglets-clan" id="k-onglets" aria-label="Rubriques du clan"><button type="button" data-o="discussion">Discussion<em id="k-nl"></em></button><button type="button" data-o="bataille">Bataille<em id="k-nb"></em></button><button type="button" data-o="membres">Membres<em id="k-nd"></em></button><button type="button" data-o="objectif">Objectif</button><button type="button" data-o="recompenses">Récompenses<em id="k-nr"></em></button><button type="button" data-o="records">Records</button><button type="button" data-o="clans">Clans</button></nav>
<p class="note" id="k-info" role="status"></p>
<div data-vue="discussion"><div id="k-resume"></div><section class="carte" id="k-chat"></section></div>
<div data-vue="bataille" hidden><div id="k-bataille"></div></div>
<div data-vue="membres" hidden><section class="carte" id="k-demandes" hidden><h2>Ils veulent entrer</h2><div class="liste-amis" id="k-dl"></div></section>
<section class="carte"><div class="tete"><h2 id="k-mt"></h2><button type="button" class="plein" id="k-inviter">Inviter des amis</button></div><p class="note">Classés sur les points de la semaine. Touche un membre pour le gérer ou l’ajouter en ami.</p><div class="liste-amis" id="k-membres"></div></section>
<section class="carte"><h2>Les rangs du clan</h2><dl class="rangs" id="k-rangs"></dl><p class="note" id="k-places"></p></section>
<section class="carte" id="k-reglages" hidden><h2>Réglages du clan</h2><form id="k-modif"><label>Description<input id="m-desc" maxlength="140" autocomplete="off"></label><div id="m-blason"></div><label class="case"><input type="checkbox" id="m-ouvert"><span>Ouvert à tous</span></label><button class="plein">Enregistrer</button></form></section>
<button type="button" id="k-quitter">Quitter le clan</button></div>
<div data-vue="objectif" hidden><section class="carte"><h2>Le coffre de la semaine</h2><p id="k-semaine"></p><div class="jauge grosse"><i id="k-jauge"></i></div><ul class="coffres" id="k-coffres"></ul><p class="note" id="k-moi"></p></section>
<section class="carte"><h2>Niveau du clan</h2><p id="k-niveau"></p><div class="jauge"><i id="k-jn"></i></div><p class="note">Chaque niveau ajoute 2 places, jusqu’à 40.</p></section>
</div>
<div data-vue="recompenses" hidden><section class="carte"><h2>Récompenses de clan</h2><p class="note" id="k-rn"></p><ul class="recompenses" id="k-rec"></ul></section></div>
<div data-vue="records" hidden><section class="carte"><h2>Les records du clan</h2><p class="note">Le meilleur score du clan sur chaque jeu.</p><div class="liste-amis" id="k-records"></div></section></div>
<div data-vue="clans" hidden><section class="carte"><h2>Classement des clans</h2><div class="puces" id="k-tri"><button type="button" data-t="semaine" aria-pressed="true">Cette semaine</button><button type="button" data-t="total" aria-pressed="false">Depuis toujours</button></div><div class="liste-clans" id="k-classement"></div></section></div></div>
<dialog id="k-fiche"></dialog>''',r'''
const $=i=>document.getElementById(i), fiche=$('k-fiche'); let clan=null, chat=null, tri='semaine';
const bouton=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b};
const phrase=e=>e?.code==='P0001'?e.message[0].toUpperCase()+e.message.slice(1).replace('adjoints','sous-chefs')+'.':'Les clans ne sont pas encore disponibles.';
const COULEURS=['#2a3bd6','#f0533a','#17a673','#ffc62b','#8b3fd6','#e0479e','#0f9bb8','#12153a'], EMBLEMES=['eclair','coupe','coeur','jeton','cible','cadeau','jeux','cartes','amis','sac','blason'], NIVEAU_EMBLEME={amis:2,sac:3,blason:4};
let victoires={};
const ROLES={chef:'Chef',adjoint:'Sous-chef',membre:'Membre'}, RANGS={ancien:'Vétéran',membre:'Membre',recrue:'Recrue'};
let rangs=null;
const titreDe=m=>m.role==='chef'?(clan.embleme==='couronne'?'Fondateur':'Chef'):m.role==='adjoint'?'Sous-chef':RANGS[rangs?.[m.pseudo]]||'Membre';
const invite=c=>c.ouvert||c.role!=='membre'||c.membres.some(m=>m.moi&&rangs?.[m.pseudo]==='ancien');
const PALIERS=[[2000,100],[6000,250],[15000,500]];
const info=t=>{$('k-info').textContent=$('k-info-s').textContent=t||''};
function blason(c){const b=el('span','blason'); b.style.setProperty('--c',COULEURS[c.couleur]||COULEURS[0]); b.innerHTML=ICONES[c.embleme==='couronne'?'couronne':EMBLEMES.includes(c.embleme)?c.embleme:'eclair']; if(c.embleme==='couronne')b.classList.add('fondateur'); return b}
const sceau=c=>c.embleme==='couronne'?[el('span','sceau','Clan fondateur')]:[];
function choixBlason(boite,v){
  if(v.embleme==='couronne'){boite.replaceChildren(el('p','note','La couronne du clan fondateur ne se change pas.')); return v}
  const rendu=()=>{const e=el('div','choix'), t=el('div','choix');
    EMBLEMES.forEach((n,i)=>{const x=bouton('', '',()=>{v.embleme=n;rendu()}); x.append(blason({embleme:n,couleur:v.couleur})); x.setAttribute('aria-pressed',v.embleme===n); x.setAttribute('aria-label','Emblème '+(i+1));
      const besoin=NIVEAU_EMBLEME[n]; if(besoin&&(clan?.niveau||1)<besoin){x.disabled=true; x.classList.add('verrou'); x.append(el('small','','Niv. '+besoin)); x.setAttribute('aria-label',`Emblème ${i+1}, débloqué au niveau ${besoin}`)} e.append(x)});
    COULEURS.forEach((c,i)=>{const x=bouton('','teinte',()=>{v.couleur=i;rendu()}); x.style.background=c; x.setAttribute('aria-pressed',v.couleur===i); x.setAttribute('aria-label','Couleur '+(i+1)); t.append(x)});
    boite.replaceChildren(el('p','','Ton blason'),e,t)};
  rendu(); return v;
}
async function appeler(nom,args){const {data,error}=await sb.rpc(nom,args); if(error){info(phrase(error));return {ok:false}} info(''); return {ok:true,data}}

function carteClan(c,i){
  const d=el('div','un-clan'), t=el('div','qui');
  t.append(el('b','',`${c.nom} [${c.sigle}]`),...sceau(c),el('small','',`Niv. ${c.niveau}, ${c.membres}/${c.places} membres, ${nombre(tri==='total'?c.points:c.semaine)} points${tri==='total'?'':' cette semaine'}${victoires[c.id]?`, ${victoires[c.id]} victoire${victoires[c.id]>1?'s':''}`:''}`));
  if(c.description)t.append(el('small','desc',c.description));
  if(i!=null)d.append(el('span','rang-clan',i+1));
  d.append(blason(c),t);
  if(!clan){const plein=c.membres>=c.places, b=bouton(c.demande?'Demandé':plein?'Complet':c.ouvert?'Rejoindre':'Demander','plein',async()=>{const r=await appeler('rejoindre_clan',{p_clan:c.id}); if(r.ok){if(r.data==='demande')info('Demande envoyée. Le chef doit l’accepter.'); charger()}}); b.disabled=c.demande||plein; d.append(b)}
  else if(c.id===clan.id)d.classList.add('le-mien');
  else if(clan.role!=='membre')d.append(bouton('Défier','',async()=>{if(!confirm(`Défier le clan ${c.nom} ? 3 manches sur 48 heures.`))return; const r=await appeler('defier_clan',{p_clan:c.id}); if(r.ok){info('Défi envoyé à '+c.nom+'.'); charger()}}));
  return d;
}
async function annuaire(){
  const r=await appeler('clans_liste',{p_recherche:clan?'':$('k-chercher').value,p_tri:tri}); if(!r.ok)return;
  victoires=(await sb.rpc('victoires_clans')).data||{};
  const boite=clan?$('k-classement'):$('k-annuaire');
  boite.replaceChildren(...r.data.map((c,i)=>carteClan(c,clan?i:null)));
  if(!r.data.length)boite.append(el('p','vide',$('k-chercher').value?'Aucun clan à ce nom.':'Aucun clan pour l’instant : crée le premier.'));
}
let attente; $('k-chercher').oninput=()=>{clearTimeout(attente); attente=setTimeout(annuaire,300)};
$('k-tri').querySelectorAll('button').forEach(b=>b.onclick=()=>{tri=b.dataset.t; $('k-tri').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); annuaire()});

function onglet(o){
  if(!document.querySelector(`#k-avec [data-vue="${o}"]`))o='discussion';
  document.querySelectorAll('#k-avec [data-vue]').forEach(v=>v.hidden=v.dataset.vue!==o);
  $('k-onglets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o));
  history.replaceState(null,'',location.pathname+location.search+(o==='discussion'?'':'#'+o));
  if(o==='clans')annuaire();
}
$('k-onglets').querySelectorAll('button').forEach(b=>b.onclick=()=>{info('');onglet(b.dataset.o)});
addEventListener('hashchange',()=>{if(clan)onglet(location.hash.slice(1))});

function membre(m){
  const d=el('button','ligne'+(m.en_ligne?' la':'')), f=el('span','portrait'), t=el('span','qui'); d.type='button'; f.innerHTML=persoSVG(m.avatar,m.perso);
  t.append(nomme(el('b','',m.pseudo+(m.moi?' (toi)':'')),m.pseudo),el('small','',`${titreDe(m)}, niv. ${m.niveau}, ${enLigneDepuis(m).toLowerCase()}`));
  const p=el('span','pts'); p.append(el('b','',nombre(m.semaine)),el('small','',`${nombre(m.points)} en tout`)); d.append(f,t,p); d.onclick=()=>gerer(m); return d;
}
function gerer(m){
  if(m.moi)return;
  const faire=async(a,q)=>{if(q&&!confirm(q))return; fiche.close(); const r=await appeler('gerer_membre',{p_pseudo:m.pseudo,p_action:a}); if(r.ok)charger()};
  const l=[bouton('Ajouter en ami','plein',async()=>{fiche.close(); const r=await appeler('ajouter_ami',{p_pseudo:m.pseudo}); if(r.ok)info('Demande d’ami envoyée à '+m.pseudo+'.')})];
  if(rangs&&(clan.role==='chef'||(clan.role==='adjoint'&&m.role==='membre')))for(const [k,n] of Object.entries(RANGS)){
    if(m.role==='membre'&&(rangs[m.pseudo]||'membre')===k)continue;
    l.push(bouton(`Passer ${n.toLowerCase()}`,'',async()=>{fiche.close(); const r=await appeler('nommer_rang',{p_pseudo:m.pseudo,p_rang:k}); if(r.ok)charger()}))}
  if(clan.role==='chef'){l.push(...(m.role==='adjoint'?(rangs?[]:[bouton('Retirer le rôle de sous-chef','',()=>faire('membre'))]):[bouton('Nommer sous-chef','',()=>faire('adjoint'))]),
    bouton('Donner la place de chef','',()=>faire('chef',`Donner la place de chef à ${m.pseudo} ?`)))}
  if(clan.role==='chef'||(clan.role==='adjoint'&&m.role==='membre'))l.push(bouton('Exclure du clan','',()=>faire('exclure',`Exclure ${m.pseudo} ?`)));
  l.push(bouton('Bloquer ce joueur','',async()=>{fiche.close(); if(await bloquerJoueur(m.pseudo)){chat?.arreter(); chat=null; charger()}}));
  fiche.replaceChildren(nomme(el('h2','',m.pseudo),m.pseudo),el('p','note',titreDe(m)),...l,bouton('Fermer','',()=>fiche.close())); fiche.showModal();
}
function resume(c){
  const enLigne=c.membres.filter(m=>m.en_ligne||m.moi).length, but=(PALIERS.find(p=>c.semaine<p[0])||PALIERS[2])[0];
  const tuile=(titre,texte,o)=>{const b=bouton('','tuile',()=>onglet(o)); b.append(el('b','',titre),el('small','',texte)); return b};
  const g=el('div','tuiles');
  g.append(tuile(`${c.membres.length} membre${c.membres.length>1?'s':''}`,`${enLigne} en ligne, ${c.places} places`,'membres'),
    tuile('Coffre',`${nombre(c.semaine)} / ${nombre(but)} points`,'objectif'),tuile('Bataille','Affronter un clan','bataille'),tuile('Récompenses','Titres et objets','recompenses'));
  const l=[g]; if(invite(c))l.push(bouton('Inviter des amis','plein gros',inviter));
  $('k-resume').replaceChildren(...l);
}
function peindre(){
  const c=clan, t=el('div');
  t.append(el('h1','',c.nom),...sceau(c),el('p','',`[${c.sigle}] Niveau ${c.niveau}, ${c.membres.length}/${c.places} membres`)); if(c.description)t.append(el('p','desc',c.description));
  $('k-tete').replaceChildren(blason(c),t);
  $('k-mt').textContent=`Membres (${c.membres.length})`; $('k-membres').replaceChildren(...c.membres.map(membre));
  $('k-inviter').hidden=!invite(c);
  $('k-rangs').replaceChildren(...[[c.embleme==='couronne'?'Fondateur':'Chef','Dirige le clan : réglages, sous-chefs, rangs.'],['Sous-chef','Accepte les demandes, donne les rangs, lance les batailles.'],
    ['Vétéran','Un membre de confiance : il peut inviter ses amis.'],['Membre','Joue, discute et participe aux batailles.'],['Recrue','Le rang d’arrivée dans le clan.']].flatMap(([a,b])=>[el('dt','',a),el('dd','',b)]));
  const libres=c.places-c.membres.length; $('k-places').textContent=libres>0?`Il reste ${libres} place${libres>1?'s':''} dans le clan.`:'Le clan est complet.';
  resume(c);
  $('k-inviter').onclick=inviter;
  $('k-demandes').hidden=!c.demandes.length; $('k-nd').textContent=c.demandes.length||'';
  $('k-dl').replaceChildren(...c.demandes.map(x=>{const d=el('div','ligne'), f=el('span','portrait'), q=el('div','qui'), a=el('div','actions'); f.innerHTML=persoSVG(x.avatar,x.perso);
    q.append(nomme(el('b','',x.pseudo),x.pseudo),el('small','','Niveau '+x.niveau));
    const rep=v=>async()=>{const r=await appeler('gerer_membre',{p_pseudo:x.pseudo,p_action:v}); if(r.ok)charger()};
    a.append(bouton('Accepter','plein',rep('accepter')),bouton('Refuser','',rep('refuser'))); d.append(f,q,a); return d}));
  $('k-reglages').hidden=c.role!=='chef';
  const prochain=PALIERS.find(p=>c.semaine<p[0])||PALIERS[2];
  $('k-semaine').textContent=`${nombre(c.semaine)} points gagnés ensemble cette semaine.`;
  $('k-jauge').style.width=Math.min(100,100*c.semaine/prochain[0])+'%';
  $('k-coffres').replaceChildren(...PALIERS.map(([seuil,gain],i)=>{const li=el('li'), pris=c.coffres.includes(i+1), ok=c.semaine>=seuil;
    const b=bouton(pris?'Ouvert':ok?'Ouvrir':'Fermé',ok&&!pris?'plein':'',async()=>{const r=await appeler('ouvrir_coffre_clan',{p_palier:i+1}); if(r.ok){confettis(); info(`+${r.data} jetons !`); bourse(); charger()}});
    b.disabled=pris||!ok||c.moi_semaine<100; const d=el('div'); d.append(el('b','',`${nombre(seuil)} points`),el('small','',`${gain} jetons pour chacun`)); li.append(d,b); return li}));
  $('k-moi').textContent=c.moi_semaine<100?`Tu as ${c.moi_semaine} points cette semaine. Il en faut 100 (environ 10 minutes de jeu) pour ouvrir les coffres.`:`Ta part cette semaine : ${nombre(c.moi_semaine)} points. Les compteurs repartent chaque lundi.`;
  const bas=2000*(c.niveau-1)**2, haut=2000*c.niveau**2;
  $('k-niveau').textContent=`Niveau ${c.niveau} : encore ${nombre(haut-c.points)} points avant le suivant.`; $('k-jn').style.width=Math.max(3,100*(c.points-bas)/(haut-bas))+'%';
  const rec=c.records.filter(r=>JEUX[r.jeu]).sort((a,b)=>JEUX[a.jeu].nom.localeCompare(JEUX[b.jeu].nom,'fr'));
  $('k-records').replaceChildren(...rec.map(r=>{const d=el('a','ligne'), img=el('img'), q=el('span','qui'); d.href='jouer.html?j='+r.jeu; img.src=vignetteJeu(r.jeu); img.alt='';
    q.append(el('b','',JEUX[r.jeu].nom),el('small','',`${r.pseudo} : ${nombre(r.score)}${r.mien==null?'':r.mien>=r.score?'':', toi : '+nombre(r.mien)}`)); d.append(img,q); return d}));
  if(!rec.length)$('k-records').append(el('p','vide','Aucun record pour l’instant.'));
}
const reste=s=>s>=3600?`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')}`:`${Math.max(1,Math.floor(s/60))} min`;
function carte(titre,...corps){const s=el('section','carte'); s.append(el('h2','',titre),...corps); return s}
function ligneDefi(d){
  const l=el('div','un-clan'), q=el('div','qui'), chef=clan.role!=='membre';
  q.append(el('b','',`${d.nom} [${d.sigle}]`),el('small','',d.recu?'Vous défie':'En attente de leur réponse')); l.append(blason(d),q);
  const rep=oui=>async()=>{const r=await appeler('repondre_defi',{p_id:d.id,p_oui:oui}); if(r.ok)charger()};
  if(chef){if(d.recu)l.append(bouton('Accepter','plein',rep(true)),bouton('Refuser','',rep(false))); else l.append(bouton('Annuler','',rep(false)))}
  return l;
}
async function batailles(){
  const {data:b,error}=await sb.rpc('batailles_clan');
  if(error||!b){$('k-bataille').replaceChildren(carte('Batailles de clans',el('p','vide','Les batailles ne sont pas encore disponibles.')));return}
  const recus=b.defis.filter(d=>d.recu).length; $('k-nb').textContent=clan.role!=='membre'&&recus?recus:'';
  const l=[], e=b.en_cours;
  if(e){
    let nous=0, eux=0; e.manches.forEach(m=>{if(m.nous>m.eux)nous++; else if(m.eux>m.nous)eux++});
    const score=el('div','duel-clans'), moi_=el('div'), lui=el('div');
    moi_.append(blason(clan),el('b','',clan.nom)); lui.append(blason(e.adversaire),el('b','',e.adversaire.nom)); score.append(moi_,el('strong','',`${nous} - ${eux}`),lui);
    const manches=e.manches.filter(m=>JEUX[m.jeu]).map(m=>{const d=el('div','manche'), t=el('div','qui'), img=el('img'), j=el('div','balance'), i=el('i'), tot=m.nous+m.eux;
      img.src=vignetteJeu(m.jeu); img.alt=''; i.style.width=(tot?100*m.nous/tot:50)+'%'; j.append(i); if(!tot)j.classList.add('vide-duel');
      t.append(el('b','',JEUX[m.jeu].nom),el('small','',`Vous ${nombre(m.nous)}, eux ${nombre(m.eux)}`),j,
        el('small','',m.joueurs.length?m.joueurs.slice(0,3).map(x=>`${x.pseudo} ${nombre(x.score)}`).join(', '):'Personne n’a encore joué.'));
      d.append(img,t); if(e.peut_jouer){const a=el('a','bouton plein',m.mien==null?'Jouer':'Rejouer'); a.href='jouer.html?j='+m.jeu; d.append(a)} return d});
    l.push(carte(`Bataille en cours, encore ${reste(e.reste)}`,score,...manches,el('p','note',e.peut_jouer?'Chaque manche additionne les 3 meilleurs scores de chaque clan. Le clan qui gagne le plus de manches l’emporte.':'Tu es arrivé après le début : tu joueras la prochaine.')));
  }
  if(b.defis.length)l.push(carte('Défis',...b.defis.map(ligneDefi)));
  if(!e){const a=carte('Lancer une bataille',el('p','',clan.role==='membre'?'Le chef et les sous-chefs peuvent défier un autre clan.':'Choisis un clan dans le classement et touche « Défier ». La bataille dure 48 heures, sur 3 jeux tirés au sort.'));
    if(clan.role!=='membre')a.append(bouton('Choisir un adversaire','plein',()=>onglet('clans'))); l.push(a)}
  if(b.passees.length){const h=b.passees.map(p=>{const li=el('li'), d=el('div'), res=p.ecart>0?'Victoire':p.ecart<0?'Défaite':'Égalité';
      d.append(el('b','',`${res} contre ${p.nom}`),el('small','',p.joue?(p.pris?'Récompense prise':`${p.ecart>0?200:p.ecart<0?50:100} jetons à prendre`):'Tu n’as pas joué')); li.append(d);
      if(p.joue&&!p.pris)li.append(bouton('Prendre','plein',async()=>{const r=await appeler('reclamer_bataille',{p_id:p.id}); if(r.ok){confettis(); info(`+${r.data} jetons !`); bourse(); batailles()}})); return li});
    const u=el('ul','coffres'); u.append(...h); l.push(carte('Batailles passées',el('p','note',`${b.bilan.v} victoire${b.bilan.v>1?'s':''}, ${b.bilan.n} nul${b.bilan.n>1?'s':''}, ${b.bilan.d} défaite${b.bilan.d>1?'s':''}`),u))}
  $('k-bataille').replaceChildren(...l);
}
async function recompenses(){
  const {data:x,error}=await sb.rpc('recompenses_clan');
  if(error||!x){$('k-rn').textContent='Les récompenses ne sont pas encore disponibles.'; $('k-rec').replaceChildren(); return}
  $('k-rn').textContent=`Ton clan est au niveau ${x.niveau} et compte ${x.victoires_clan} victoire${x.victoires_clan>1?'s':''}. Elles restent à toi, même si tu changes de clan.`;
  $('k-nr').textContent=x.liste.filter(r=>r.ok&&!r.pris).length||'';
  $('k-rec').replaceChildren(...x.liste.map(r=>{const o=CATALOGUE.find(c=>c.id===r.id), li=el('li',r.pris?'pris':r.ok?'prete':''), img=el('span','r-img'), t=el('div','qui'); if(o)img.innerHTML=vignette(o);
    const faire=r.pris?'Dans ta collection':r.niveau?(x.niveau<r.niveau?`Clan au niveau ${r.niveau}`:r.ok?'Débloqué':`Encore ${nombre(500-x.mes_points)} points de ta part`):r.ok?'Débloqué':`${Math.min(x.mes_victoires,r.victoires)} sur ${r.victoires} bataille${r.victoires>1?'s':''} gagnée${r.victoires>1?'s':''}`;
    t.append(el('b','',r.nom),el('small','',({titre:'Titre',cadre:'Cadre de profil',objet:'Objet'})[r.type]+'. '+faire)); li.append(img,t);
    if(r.ok&&!r.pris)li.append(bouton('Prendre','plein',async()=>{const a=await appeler('reclamer_recompense_clan',{p_objet:r.id}); if(a.ok){confettis(); info(`${r.nom} est dans ta collection.`); recompenses()}}));
    else if(r.pris){const a=el('a','bouton','Porter'); a.href='boutique.html?o='+r.id; li.append(a)} return li}));
}
async function invitations(){
  const {data}=await sb.rpc('mes_invitations_clan'); const l=data||[];
  $('k-invits').hidden=!l.length;
  $('k-il').replaceChildren(...l.map(c=>{const d=el('div','invit'), t=el('div','qui'), a=el('div','boutons');
    t.append(el('b','',`${c.nom} [${c.sigle}]`),...sceau(c),el('small','',`Invité par ${c.de}. Niveau ${c.niveau}, ${c.membres} membre${c.membres>1?'s':''}`));
    const repondre=async oui=>{const r=await sb.rpc('repondre_invitation_clan',{p_clan:c.id,p_oui:oui}); $('k-info-i').textContent=r.error?phrase(r.error):''; if(!r.error){if(oui){confettis(); chat?.arreter(); chat=null} charger()}};
    a.append(bouton('Rejoindre','plein',()=>repondre(true)),bouton('Refuser','',()=>repondre(false))); d.append(blason(c),t,a); return d}));
}
async function inviter(){
  const {data,error}=await sb.rpc('amis_a_inviter');
  const titre=el('h2','','Inviter des amis'), liste=el('div','liste-inviter'), note=el('p','note'); note.setAttribute('role','status');
  if(error)note.textContent='Les invitations ne sont pas encore disponibles.';
  else if(!data?.length){note.textContent='Tu n’as pas encore d’ami à inviter.'; const a=el('a','bouton plein','Ajouter des amis'); a.href='amis.html'; liste.append(a)}
  else liste.append(...data.map(x=>{const li=el('div','invit'), b=bouton({libre:'Inviter',invite:'Invité',membre:'Dans le clan',ailleurs:'Inviter'}[x.etat],x.etat==='libre'||x.etat==='ailleurs'?'plein':'',async()=>{
      b.disabled=true; const r=await sb.rpc('inviter_clan',{p_pseudo:x.pseudo}); if(r.error){note.textContent=phrase(r.error); b.disabled=false}else{b.textContent='Invité'; b.className=''; note.textContent=`Invitation envoyée à ${x.pseudo}.`}});
    b.disabled=x.etat==='invite'||x.etat==='membre'; const t=el('div','qui'); t.append(nomme(el('b','',x.pseudo),x.pseudo)); if(x.etat==='ailleurs')t.append(el('small','','Déjà dans un autre clan')); li.append(t,b); return li}));
  fiche.replaceChildren(titre,liste,note,bouton('Fermer','',()=>fiche.close())); if(!fiche.open)fiche.showModal();
}
async function charger(){
  const r=await appeler('mon_clan'); if(!r.ok){$('k-sans').hidden=true; $('k-avec').hidden=true; $('k-hors').hidden=false; $('k-pourquoi').textContent='Les clans ne sont pas encore disponibles.'; return}
  clan=r.data; $('k-sans').hidden=!!clan; $('k-avec').hidden=!clan; invitations();
  if(!clan){chat?.arreter(); chat=null; annuaire(); return}
  {const {data,error}=await sb.rpc('rangs_clan'); rangs=error?null:data}
  peindre(); await batailles(); await recompenses();
  if(!chat){$('m-desc').value=clan.description; $('m-ouvert').checked=clan.ouvert; const v=choixBlason($('m-blason'),{embleme:clan.embleme,couleur:clan.couleur});
    $('k-modif').onsubmit=async e=>{e.preventDefault(); const x=await appeler('modifier_clan',{p_description:$('m-desc').value,p_ouvert:$('m-ouvert').checked,p_embleme:v.embleme,p_couleur:v.couleur}); if(x.ok){info('Enregistré.'); charger()}};
    onglet(location.hash.slice(1)); chat=discussion($('k-chat'),null,'Dis bonjour à ton clan.')}
}
$('k-quitter').onclick=async()=>{if(!confirm('Quitter le clan ? Si tu es le chef, un autre membre prendra ta place.'))return; const r=await appeler('quitter_clan'); if(r.ok){chat?.arreter(); chat=null; clan=null; charger()}};
(async()=>{
  const {user,pseudo}=await moi().catch(()=>({}));
  if(!sb||!pseudo){$('k-hors').hidden=false; const a=el('a','bouton plein',user?'Choisir mon pseudo':'Me connecter'); a.href='compte.html'; $('k-pourquoi').replaceChildren('Connecte-toi pour créer ou rejoindre un clan.',el('br'),a); return}
  const neuf=choixBlason($('c-blason'),{embleme:'eclair',couleur:0});
  $('k-creer').onsubmit=async e=>{e.preventDefault(); const r=await appeler('creer_clan',{p_nom:$('c-nom').value,p_sigle:$('c-sigle').value,p_embleme:neuf.embleme,p_couleur:neuf.couleur,p_description:$('c-desc').value,p_ouvert:$('c-ouvert').checked}); if(r.ok){await charger(); scrollTo(0,0)}};
  await charger();
  setInterval(()=>{if(!document.hidden&&clan&&!fiche.open)charger()},30000);
})();''')

# ---------- Lecteur ----------
STYLE_JEU='''.barre-jeu{display:flex;align-items:center;gap:10px;padding:8px 10px 11px;background:var(--bleu);color:#fff}.barre-jeu h1{font-size:19px;margin:0 auto 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.barre-jeu button,.barre-jeu a{padding:6px 11px;flex:none}.scene-jeu{flex:1;position:relative;min-height:0}.scene-jeu iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.lecteur aside{position:fixed;inset:0 0 0 auto;width:min(360px,100%);background:var(--blanc);color:var(--encre);border-left:2px solid var(--encre);padding:16px;overflow-y:auto;z-index:4}
.attente{position:absolute;inset:0;background:var(--bleu);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;z-index:2}.attente[hidden]{display:none}
.attente img{width:min(280px,80%);aspect-ratio:4/3;object-fit:cover;border-radius:18px;border:3px solid var(--encre)}.attente b{font-size:28px}
.bilan .boite{max-height:calc(100dvh - 32px);overflow-y:auto}.bilan .zo{width:96px}.bilan .chiffres{width:100%;grid-template-columns:1fr 1fr;margin:4px 0}.bilan .chiffres div{background:var(--fond)}
@media(max-width:420px){.barre-jeu #voir{font-size:0}.barre-jeu #voir svg{width:20px;height:20px}}
/* paysage : plus de barre, un petit bouton « ⋯ » posé sur le jeu */
#plus,#menu-jeu{display:none}
@media (orientation:landscape) and (max-height:520px){body.lecteur{background:#000;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}
.barre-jeu{display:none}
#plus:not([hidden]){display:block;position:fixed;z-index:6;top:max(6px,env(safe-area-inset-top));left:calc(env(safe-area-inset-left) + 6px);width:38px;height:30px;padding:0;border:0;border-radius:999px;background:#0b0e2a99;color:#fff;font:800 20px/26px sans-serif;box-shadow:0 0 0 1px #ffffff40}
#plus.bas{top:auto;bottom:max(6px,env(safe-area-inset-bottom))}#plus.droite{left:auto;right:calc(env(safe-area-inset-right) + 6px)}#plus.milieu{top:50%}
#menu-jeu:not([hidden]){display:flex;position:fixed;inset:0;z-index:7;align-items:center;justify-content:center;background:#07041c99;padding:10px}
#menu-jeu div{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(420px,100%);max-height:100%;overflow:auto;background:var(--fond);color:var(--encre);border:2px solid var(--encre);border-radius:18px;padding:14px;box-sizing:border-box}
#menu-jeu b{grid-column:1/-1;text-align:center;font-size:18px}#menu-jeu button{margin:0}#menu-jeu button.plein{grid-column:1/-1}
#defi{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:5;width:max-content;max-width:70vw;border-radius:14px;border:2px solid var(--encre);font-size:13px}
#gain{top:8px}}'''
LECTEUR='''<header class="barre-jeu"><a class="bouton" id="sortir-jeu" href="index.html" aria-label="Retour aux jeux" data-ic="retour"></a><h1 id="nom"></h1><a class="bouton" id="compte" href="compte.html" hidden></a><button id="plein" aria-label="Plein écran" hidden>⛶</button><button id="voir" aria-pressed="false" aria-label="Classement" data-ic="coupe">Classement</button></header>
<div id="defi" role="status" hidden><span></span><button type="button">OK</button></div><div id="gain" role="status" hidden></div>
<div class="scene-jeu"><iframe id="jeu" title="Jeu" allow="fullscreen; autoplay; accelerometer; gyroscope; web-share"></iframe><div class="attente" id="attente"><img alt=""><b></b><small></small></div></div>
<button type="button" id="plus" aria-label="Menu du jeu" aria-haspopup="true" hidden>⋯</button><div id="menu-jeu" role="dialog" aria-label="Menu du jeu" hidden></div>
<aside id="panneau" hidden><button id="fermer" style="float:right">Fermer</button><h2>Classement</h2><p class="note" id="legende"></p><div id="liste"></div><button class="plein" id="defier" hidden>Défier un ami</button></aside>'''
open('jouer.html','w').write(f'''{tete("Jouer · Défizo")}
<style>html{{overflow:hidden;overscroll-behavior:none}}
body{{height:100dvh;padding:0;overflow:hidden;overscroll-behavior:none;display:flex;flex-direction:column}}
{STYLE_JEU}</style></head><body class="lecteur">
{LECTEUR}
{SCRIPTS}
<script src="jouer.js"></script><script>
document.querySelector('.scene-jeu').addEventListener('touchmove',e=>{{if(e.cancelable)e.preventDefault()}},{{passive:false}});
const Q=new URLSearchParams(location.search), id=Q.get('j');
if(!Object.hasOwn(JEUX,id)) location.replace('index.html');
else {{
  const salon=(Q.get('salon')||'').toUpperCase(), direct=(DIRECTS.includes(id)||SALONS.includes(id))&&(Q.has('direct')||/^[A-Z0-9]{{5}}$/.test(salon))?{{code:/^[A-Z0-9]{{5}}$/.test(salon)?salon:null}}:null;
  const jouer=()=>lancerJeu(id,{{direct,charger:c=>c.src=`jeux/${{id}}/index.html`+(direct&&SALONS.includes(id)?'?salon':''),defi:Q.get('defi'),quitter:()=>location.href='index.html',autre:k=>location.href='jouer.html?j='+k}});
  if(direct||!(DUELS.includes(id)||DIRECTS.includes(id)||SALONS.includes(id))||Q.has('solo')||Q.has('defi')) jouer(); else choisirMode(id,()=>{{history.replaceState(null,'','jouer.html?j='+id+'&solo=1'); jouer()}});
}}
</script></body></html>''')

# ---------- Parties à deux ----------
open('duel.html','w').write(f'''{tete("Jouer à deux · Défizo")}
<link rel="stylesheet" href="duel.css"></head><body class="page-duel">
<header class="barre-duel"><a class="bouton" href="index.html" aria-label="Retour aux jeux" data-ic="retour"></a><h1 id="nom"></h1></header>
<main class="etroit" id="duel"></main>
{SCRIPTS}
<script src="duel-regles.js"></script><script src="duel.js"></script>
</body></html>''')

# Installation sur l'écran d'accueil du téléphone
json.dump({"name":"Défizo","short_name":"Défizo","lang":"fr","start_url":"index.html","display":"standalone","background_color":"#2a3bd6","theme_color":"#2a3bd6",
  "icons":[{"src":f"icones/{n}.png","sizes":f"{n}x{n}","type":"image/png","purpose":"any maskable"} for n in (192,512)]},open('manifest.webmanifest','w'))

# Chaque script et feuille de style porte l’empreinte de son contenu : le téléphone peut garder sa copie
# et l’afficher tout de suite, une nouvelle version a une nouvelle adresse (voir sw.js).
import glob, hashlib, os, re
def _version(m):
    nom=m.group(2)
    if not os.path.exists(nom): return m.group(0)
    return f'{m.group(1)}="{nom}?v={hashlib.sha1(open(nom,"rb").read()).hexdigest()[:8]}"'
for p in glob.glob('*.html'):
    t=open(p,encoding='utf8').read()
    open(p,'w',encoding='utf8').write(re.sub(r'\b(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"',_version,t))
