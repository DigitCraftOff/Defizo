const N=8,TOTAL=100,COL=['#ff2f55','#ffd21f','#3f6bff','#4fd13c','#b344e8','#ff8a14'],NAMES=['fraises','citrons','myrtilles','pommes','raisins','oranges'];
const WORLDS=[['La Vallée des vergers','#8fe0ff','#4bbf62','tree'],['La Forêt profonde','#c7a6ff','#5a3a9e','shroom'],['La Côte d’ambre','#ffd59e','#e8734a','palm'],['Les Cimes gelées','#cdf1ff','#4d7fc4','pine'],['Les Hauts étoilés','#2b2470','#0d0a2e','star']];
const $=id=>document.getElementById(id),cv=$('board'),g=cv.getContext('2d'),fx=$('fx'),f=fx.getContext('2d');
let grid=[],hole=[],moss=[],level=1,cfg,goal,moves,score,collected,tally,busy=false,sel=null,hammer,mix,arm=false,parts=[],floats=[],beams=[],rings=[],conf=[],flyers=[],halves=[],splats=[],shake=0,idle=0,hint=null,types=5,gen=0,W=0,C=0,rand=Math.random;
let save={level:1,best:0,stars:{},sound:true,inv:{ham:0,mix:0,extra:1},day:'',streak:0};
try{save=Object.assign(save,JSON.parse(localStorage.getItem('maree-haute')||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem('maree-haute',JSON.stringify(save))}catch(e){}};
const rnd=n=>rand()*n|0;
let wait=ms=>new Promise(r=>setTimeout(r,ms));
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};

/* ---------- son et musique ---------- */
let ac,beat=0;
function tone(fr,d,type,v,slide=1,at=0){if(!save.sound||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*slide,t+d);a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
const beep=(fr,d=.12,type='sine',v=.08)=>tone(fr,d,type,v,1.5);
let hiss;
function noiseHit(fr,d,v,q=1,at=0){if(!save.sound||!ac)return;if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+at;s.buffer=hiss;f.type='bandpass';f.frequency.setValueAtTime(fr,t);f.frequency.exponentialRampToValueAtTime(fr*.45,t+d);f.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(a).connect(ac.destination);s.start(t,Math.random()*.5,d+.02)}
const splash=combo=>{noiseHit(1400+combo*200,.16,.22,.8);noiseHit(500,.09,.18,2,.02)},knock=()=>{tone(190,.07,'sine',.12,.6);noiseHit(900,.03,.12,4)};
const jingle=a=>a.forEach((n,i)=>tone(n,.3,'triangle',.09,1,i*.11));
function wake(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
addEventListener('pointerdown',wake);
setInterval(()=>{if(!ac||!save.sound||document.hidden)return;const roots=[262,220,175,196],r=roots[(beat>>3)%4],mel=[1,1.25,1.5,2,1.5,1.25,1.5,2.5];if(beat%4===0)tone(r/2,.9,'sine',.045);tone(r*mel[(beat*3+(beat>>5))%8]*2,.22,'triangle',beat%2?.012:.022);beat++},260);
const sndLabel=()=>{for(const i of['snd1','snd2']){$(i).innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" style="display:block" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${save.sound?'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>':'<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'}</svg>`;$(i).setAttribute('aria-label',save.sound?'Couper le son':'Activer le son')}};
for(const i of['snd1','snd2'])$(i).onclick=()=>{save.sound=!save.sound;persist();sndLabel();wake()};

/* ---------- fruits réalistes, calculés pixel par pixel ---------- */
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,tint=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t));
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b}
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1,y*2.1)*.3+noise(x*4.3,y*4.3)*.15;
/* rho : distance normalisée au centre (1 = bord) ; albedo : couleur de la peau ; bump : relief fin */
function solid(c,o){
 const S=200,img=c.createImageData(S,S),d=img.data,e=.012;
 const z=(x,y)=>Math.sqrt(Math.max(0,1-o.rho(x,y)**2))*o.depth+(o.bump?o.bump(x,y):0);
 const L=[-.48,-.62,.62],H=[-.27,-.34,.9];
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const x=(i-S/2)/(S*.46),y=(j-S/2)/(S*.46),r=o.rho(x,y),al=clamp((1-r)*S*.2);if(al<=0)continue;
  let nx=-(z(x+e,y)-z(x-e,y))/(2*e),ny=-(z(x,y+e)-z(x,y-e))/(2*e),nz=1;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
  const dif=clamp((nx*L[0]+ny*L[1]+nz*L[2]+.25)/1.25),nh=clamp(nx*H[0]+ny*H[1]+nz*H[2]),spec=Math.pow(nh,o.shin)*o.spec+Math.pow(nh,8)*o.spec*.18;
  const rim=Math.pow(1-nz,3),bounce=clamp(ny)*(1-nz)*.5,col=o.albedo(x,y,r),k=(j*S+i)*4;
  for(let n=0;n<3;n++)d[k+n]=clamp((col[n]*(.3+.92*dif)+col[n]*bounce*.7+rim*(o.rim||[60,50,60])[n]*.5)*(1-.18*rim)+spec*255,0,255);
  d[k+3]=al*255}
 const t=document.createElement('canvas');t.width=t.height=S;t.getContext('2d').putImageData(img,0,0);c.drawImage(t,-70,-70,140,140);
}
function leaf3(c,x,y,l,a){c.save();c.translate(x,y);c.rotate(a);const q=c.createLinearGradient(0,-l*.3,0,l*.3);q.addColorStop(0,'#8cc63f');q.addColorStop(.5,'#3f8a22');q.addColorStop(1,'#1d4d10');c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.2,-l*.42,l*.7,-l*.3,l,0);c.bezierCurveTo(l*.7,l*.32,l*.25,l*.36,0,0);c.fill();c.strokeStyle='#c5e58a99';c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.04,l*.92,0);for(let i=1;i<5;i++){const p=l*i/5.5;c.moveTo(p,-l*.01);c.lineTo(p+l*.12,-l*.14);c.moveTo(p,0);c.lineTo(p+l*.12,l*.13)}c.stroke();c.restore()}
function stem(c,x0,y0,x1,y1){c.lineCap='round';for(const[w,col,dx]of[[7,'#4a2a0e',0],[3,'#9a6a36',-1.2]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0+dx,y0);c.quadraticCurveTo(x0-3+dx,(y0+y1)/2,x1+dx,y1);c.stroke()}}
const round=(x,y,cx,cy,r)=>Math.hypot(x-cx,y-cy)/r;
function paint(c,t){
 if(t===0){ /* fraise */
  const seed=(x,y)=>{const v=(y+1)*5.6,row=Math.floor(v),u=x/(1-.3*y)*5.6+(row%2)*.5,dx=u-Math.floor(u)-.5,dy=v-row-.5;return Math.hypot(dx,dy*1.15)};
  solid(c,{depth:.75,shin:38,spec:.55,rim:[190,30,20],rho:(x,y)=>Math.hypot(x/(1-.36*y)/.8,(y-.05)/.9),bump:(x,y)=>{const s=seed(x,y);return s<.3?-.05*(1-s/.3)+(s<.13?.035:0):0},
   albedo:(x,y)=>{const s=seed(x,y);let col=tint([214,20,32],[150,0,22],fbm(x*4,y*4)*.9+y*.25);col=tint(col,[235,105,60],(-y-.55)*1.6);if(s<.3)col=tint(col,[105,0,12],1-s/.3);if(s<.14)col=[228,190,80];return col}});
  for(const a of[-3.05,-2.4,-1.9,-1.25,-.7,-.1])leaf3(c,0,-48,32,a);stem(c,0,-47,6,-66)}
 if(t===1){ /* citron */
  c.save();c.rotate(-.5);
  solid(c,{depth:.68,shin:22,spec:.38,rim:[190,120,0],rho:(x,y)=>{const a=Math.atan2(y,x);return Math.hypot(x/.86,y/.66)/(1+.14*Math.pow(Math.abs(Math.cos(a)),14))},bump:(x,y)=>noise(x*26,y*26)*.022+noise(x*11,y*11)*.015,
   albedo:(x,y)=>tint(tint([255,213,22],[238,170,0],fbm(x*3,y*3)),[150,175,35],(Math.abs(x)-.72)*3)});
  c.restore();leaf3(c,24,-36,42,-.25)}
 if(t===2){ /* myrtille */
  solid(c,{depth:.9,shin:16,spec:.22,rim:[90,120,210],rho:(x,y)=>round(x,y,0,.03,.82),bump:(x,y)=>{const r=Math.hypot(x,(y+.42)*1.5),a=Math.atan2(y+.42,x);return r<.3?-.09*(1-r/.3)+(Math.abs(r-.2*(1+.3*Math.cos(a*6)))<.055?.07:0):0},
   albedo:(x,y)=>{let col=tint([62,78,160],[34,32,100],fbm(x*3+4,y*3));col=tint(col,[150,178,232],(fbm(x*5,y*5)-.38)*2.1);const r=Math.hypot(x,(y+.42)*1.5);if(r<.2)col=[24,16,34];return col}})}
 if(t===3){ /* pomme */
  solid(c,{depth:.82,shin:60,spec:.65,rim:[120,170,40],rho:(x,y)=>{const a=Math.atan2(y-.04,x),g=(v,w)=>Math.exp(-(((a-v)/w)**2));return Math.hypot(x,y-.04)/(.86*(1-.15*g(-1.5708,.34)-.07*g(1.5708,.25)))},
   bump:(x,y)=>-.16*Math.exp(-((x*x)*14+(y+.6)**2*22)),
   albedo:(x,y)=>{let col=tint([152,196,32],[92,150,22],fbm(x*2.5,y*2.5)+y*.3);col=tint(col,[220,205,70],(fbm(x*9,y*1.6)-.5)*1.3+(-x-.1)*.3);if(hash(Math.floor(x*38),Math.floor(y*38))>.965)col=tint(col,[250,245,180],.7);return col}});
  stem(c,0,-32,11,-64);leaf3(c,5,-48,40,-.3)}
 if(t===4){ /* raisin */
  const berries=[[-.45,-.36],[.45,-.36],[0,-.42],[-.25,.06],[.26,.04],[0,.48],[0,-.04]];
  stem(c,0,-32,9,-66);
  for(const[bx,by]of berries)solid(c,{depth:.34,shin:46,spec:.6,rim:[200,80,190],rho:(x,y)=>round(x,y,bx,by,.34),
   albedo:(x,y)=>{let col=tint([112,26,108],[52,6,66],fbm(x*4,y*4));col=tint(col,[150,130,190],(fbm(x*7+2,y*7)-.5)*1.6);const g=clamp(1-Math.hypot(x-bx-.1,y-by-.13)/.2);return tint(col,[205,60,150],g*.55)}});
  leaf3(c,4,-48,40,-2.85)}
 if(t===5){ /* tranche d'orange */
  const seg=(x,y)=>{const a=Math.atan2(y,x)+.2,n=a/(Math.PI/5),f=n-Math.floor(n),r=Math.hypot(x,y);return{n:Math.floor(n),edge:Math.min(f,1-f)*r*.62,r,a}};
  solid(c,{depth:.22,shin:70,spec:.5,rim:[200,90,0],rho:(x,y)=>Math.pow(Math.hypot(x,y)/.9,3),bump:(x,y)=>{const s=seg(x,y);if(s.r>.8)return noise(x*24,y*24)*.02;if(s.r>.72||s.edge<.028||s.r<.09)return .012;return noise(s.a*22,s.r*9+s.n*7)*.05},
   albedo:(x,y)=>{const s=seg(x,y);if(s.r>.8)return tint([240,112,0],[205,78,0],fbm(x*14,y*14));if(s.r>.72||s.edge<.028||s.r<.09)return[255,224,170];const v=noise(s.a*24,s.r*8+s.n*7);return tint(tint([238,115,0],[255,178,30],v),[255,222,130],(v-.68)*3)}})}
}
const sprites=COL.map((_,t)=>{const s=document.createElement('canvas');s.width=s.height=220;const c=s.getContext('2d');const q=c.createRadialGradient(110,178,4,110,178,70);c.save();c.translate(0,178);c.scale(1,.28);c.translate(0,-178);q.addColorStop(0,'#000a');q.addColorStop(1,'#0000');c.fillStyle=q;c.fillRect(20,90,180,180);c.restore();c.translate(110,106);c.scale(1.4,1.4);paint(c,t);return s});
const fruit=(c,t,s)=>c.drawImage(sprites[t],-s*.54,-s*.52,s*1.08,s*1.08);
const bake=draw=>{const k=document.createElement('canvas');k.width=k.height=220;const c=k.getContext('2d');shadow(c,110,182,62,16,.55);c.translate(110,106);c.scale(1.4,1.4);draw(c);return k};
let acornImg,orbImg;
function acorn(c,s){acornImg=acornImg||bake(x=>{
 solid(x,{depth:.75,shin:55,spec:.8,rim:[255,190,60],rho:(a,d)=>Math.hypot(a/(.72-.16*Math.max(0,d)),(d-.22)/.72),albedo:(a,d)=>tint([255,196,40],[176,108,8],fbm(a*9,d*1.6))});
 solid(x,{depth:.5,shin:14,spec:.25,rim:[120,80,30],rho:(a,d)=>Math.hypot(a/.82,(d+.34)/(d>-.34?.24:.5)),bump:(a,d)=>{const u=(a+d*.9)*7,v=(a-d*.9)*7;return Math.abs(Math.sin(u*1.6)*Math.sin(v*1.6))*.07},albedo:(a,d)=>tint([150,92,38],[92,52,18],noise(a*14,d*14))});
 stem(x,0,-52,9,-68)});c.drawImage(acornImg,-s*.54,-s*.52,s*1.08,s*1.08)}
function orb(c,s,now){orbImg=orbImg||bake(x=>solid(x,{depth:.95,shin:80,spec:1,rim:[255,255,255],rho:(a,d)=>Math.hypot(a,d-.03)/.82,albedo:(a,d)=>{const h=(Math.atan2(d,a)/6.283+1+Math.hypot(a,d)*.55)%1,f=n=>{const k=(n+h*12)%12;return 255*(.6-.4*Math.max(-1,Math.min(k-3,9-k,1)))};return tint([f(0),f(8),f(4)],[255,255,255],(noise(a*7,d*7)-.55)*2.5)}}));
 c.drawImage(orbImg,-s*.54,-s*.52,s*1.08,s*1.08);
 for(let i=0;i<4;i++){const a=now/700+i*1.57,r=s*.3,k=s*.09*(.5+.5*Math.sin(now/190+i*2)),x=Math.cos(a)*r,y=Math.sin(a)*r*.7;c.fillStyle='#fff';c.beginPath();for(let j=0;j<8;j++){const b=j*.785,d=j%2?k*.22:k;c.lineTo(x+Math.cos(b)*d,y+Math.sin(b)*d)}c.fill()}}
let crateImg;
function crate(c,s){crateImg=crateImg||(()=>{const k=document.createElement('canvas');k.width=k.height=200;const x=k.getContext('2d');
 wood(x,8,8,184,184,[222,170,100],46,21);
 const beam=(a,b,w,h,seed)=>{x.save();x.shadowColor='#000a';x.shadowBlur=9;x.shadowOffsetY=4;x.fillStyle='#be8444';x.fillRect(a,b,w,h);x.restore();wood(x,a,b,w,h,[190,132,68],h>w?200:26,seed)};
 x.save();x.translate(100,100);x.rotate(-.785);beam(-110,-14,220,28,8);x.restore();
 beam(8,8,184,28,3);beam(8,164,184,28,4);beam(8,36,28,128,5);beam(164,36,28,128,6);
 x.strokeStyle='#2e1806';x.lineWidth=6;x.strokeRect(8,8,184,184);
 for(const[a,b]of[[22,22],[178,22],[22,178],[178,178]])ball(x,a,b,8,8,'#f4f4f4','#8d8d92','#333338');return k})();
 c.drawImage(crateImg,-s*.47,-s*.47,s*.94,s*.94)}
function piece(c,p,s,now){
 if(p.chest){acorn(c,s);return}
 if(p.crate){crate(c,s);return}
 if(p.t<0&&p.s!=="r")return;
 if(p.s==='r'){orb(c,s,now);return}
 if(p.s){const line=p.s!=='b',pulse=.5+.5*Math.sin(now/180);c.save();c.globalCompositeOperation='lighter';
  const q=c.createRadialGradient(0,0,s*.12,0,0,s*.56),col=line?'90,200,255':'255,130,30';q.addColorStop(0,`rgba(${col},${.55+.3*pulse})`);q.addColorStop(.65,`rgba(${col},.28)`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.beginPath();c.arc(0,0,s*.56,0,7);c.fill();c.restore()}
 fruit(c,p.t,s*(p.s?.9:.98));
 if(p.s==='h'||p.s==='v'){c.save();if(p.s==='v')c.rotate(Math.PI/2);c.globalCompositeOperation='lighter';const o=(now/420)%1;
  for(const[h,a]of[[.16,.35],[.07,.8],[.025,1]]){const q=c.createLinearGradient(-s*.55,0,s*.55,0);q.addColorStop(0,'rgba(120,220,255,0)');q.addColorStop(.18,`rgba(170,235,255,${a})`);q.addColorStop(.5,`rgba(255,255,255,${a*.35})`);q.addColorStop(.82,`rgba(170,235,255,${a})`);q.addColorStop(1,'rgba(120,220,255,0)');c.fillStyle=q;c.beginPath();c.ellipse(0,0,s*.56,s*h*.5,0,0,7);c.fill()}
  c.strokeStyle='#fff';c.lineWidth=s*.05;c.lineCap=c.lineJoin='round';for(const d of[-1,1]){const x=d*s*(.3+o*.16);c.globalAlpha=1-o*.7;c.beginPath();c.moveTo(x,-s*.13);c.lineTo(x+d*s*.11,0);c.lineTo(x,s*.13);c.stroke()}c.restore()}
 if(p.s==='b'){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const t=(now/900+i*.111)%1,a=i*2.4+now/1400,d=s*(.3+t*.24),r=s*.07*(1-t);c.fillStyle=`rgba(255,${210-t*150|0},40,${1-t})`;c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d-t*s*.1,r,0,7);c.fill()}
  c.strokeStyle=`rgba(255,190,70,${.55+.4*Math.sin(now/130)})`;c.lineWidth=s*.04;c.beginPath();c.arc(0,0,s*.43,0,7);c.stroke();c.restore()}
}
let iceImg;
function frost(c,s){iceImg=iceImg||(()=>{const k=document.createElement('canvas');k.width=k.height=200;const x=k.getContext('2d'),R=seeded(12);
 const box=m=>{x.beginPath();x.roundRect?x.roundRect(m,m,200-2*m,200-2*m,34-m/2):x.rect(m,m,200-2*m,200-2*m)};
 let q=x.createLinearGradient(0,0,200,200);q.addColorStop(0,'rgba(235,252,255,.75)');q.addColorStop(.35,'rgba(150,215,250,.3)');q.addColorStop(.7,'rgba(110,180,235,.38)');q.addColorStop(1,'rgba(220,245,255,.8)');box(6);x.fillStyle=q;x.fill();
 x.save();box(6);x.clip();x.strokeStyle='rgba(255,255,255,.75)';for(let i=0;i<6;i++){let px=i%2?R()*200:i<3?8:192,py=i%2?(i<3?8:192):R()*200;x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(100-px)*.14+(R()-.5)*34;py+=(100-py)*.14+(R()-.5)*34;x.lineTo(px,py)}x.stroke()}
 for(let i=0;i<260;i++){const e=R()*4|0,a=R()*200,d=R()*R()*40,px=e<2?a:e===2?d:200-d,py=e<2?(e?200-d:d):a;x.fillStyle=`rgba(255,255,255,${.25+R()*.6})`;x.beginPath();x.arc(px,py,1+R()*2.6,0,7);x.fill()}
 x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(20,95);x.lineTo(95,20);x.lineTo(125,20);x.lineTo(20,125);x.fill();x.restore();
 box(6);x.lineWidth=7;x.strokeStyle='rgba(225,248,255,.95)';x.stroke();box(14);x.lineWidth=3;x.strokeStyle='rgba(80,150,210,.55)';x.stroke();return k})();
 c.drawImage(iceImg,-s*.49,-s*.49,s*.98,s*.98)}

/* ---------- décor animé ---------- */
const bg=$('bg'),b=bg.getContext('2d');
const PAL=[{sky:['#8ec9ee','#f3efd2'],leaf:['#2f5d1e','#4d8a2a','#7fb23c','#a9cc55'],dot:['#e8323c','#d91f2b'],petal:'#ffe3ee'},{sky:['#46365e','#c79c86'],leaf:['#1f2b1a','#3d4a26','#5c5a2c','#80672f'],dot:['#d7683a','#efe0c4'],petal:'#ffe9a8'},{sky:['#f08a55','#ffe3a6'],leaf:['#1f4a3a','#2f6b46','#5f8a3a','#b08a3a'],dot:['#ffae1f','#ff8a10'],petal:'#fff0d0'},{sky:['#7fa6c8','#eef5f8'],leaf:['#27414f','#48697a','#8fadbd','#dbe8ee'],dot:['#ffffff','#e6f4ff'],petal:'#ffffff'},{sky:['#05071c','#2c2a5e'],leaf:['#07101c','#101d33','#1c2b47','#2b3560'],dot:['#ffe9a0','#9fc4ff'],petal:'#fff3a6'}];
let backdrop=document.createElement('canvas'),bgKey='',motes=[];
/* bois : lames avec veines */
function wood(c,x,y,w,h,base,plank,seed){const R=seeded(seed);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let py=y;py<y+h;py+=plank){const t=R()*24-12;c.fillStyle=`rgb(${base[0]+t},${base[1]+t*.7},${base[2]+t*.5})`;c.fillRect(x,py,w,plank);
  for(let i=0;i<14;i++){c.strokeStyle=R()<.6?`rgba(40,18,4,${.08+R()*.2})`:`rgba(255,215,160,${.05+R()*.12})`;c.lineWidth=.5+R()*1.8;const yy=py+R()*plank,a=R()*5,f=.006+R()*.012,ph=R()*7;c.beginPath();for(let xx=x;xx<=x+w+12;xx+=12)c.lineTo(xx,yy+Math.sin(xx*f+ph)*a);c.stroke()}
  if(R()<.5){const kx=x+R()*w,ky=py+plank/2;for(let i=5;i>0;i--){c.strokeStyle=`rgba(40,16,2,${.5-i*.07})`;c.lineWidth=1.5;c.beginPath();c.ellipse(kx,ky,i*5,i*2,0,0,7);c.stroke()}}
  c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x,py+plank-2,w,2);c.fillStyle='rgba(255,220,170,.25)';c.fillRect(x,py,w,1.5)}
 c.restore()}
/* verger flou, comme une photo à faible profondeur de champ */
function orchard(w,h,world){
 const P=PAL[world],R=seeded(world*31+5),out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d');
 const layer=(scale,draw)=>{const t=document.createElement('canvas');t.width=Math.max(2,w/scale|0);t.height=Math.max(2,h/scale|0);const x=t.getContext('2d');x.scale(1/scale,1/scale);draw(x);
  let cur=t;for(let i=0;i<2;i++){const u=document.createElement('canvas');u.width=Math.max(2,cur.width/2|0);u.height=Math.max(2,cur.height/2|0);u.getContext('2d').drawImage(cur,0,0,u.width,u.height);const v=cur.getContext('2d');v.clearRect(0,0,cur.width,cur.height);v.drawImage(u,0,0,cur.width,cur.height)}
  c.imageSmoothingQuality='high';c.drawImage(cur,0,0,w,h)};
 const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,P.sky[0]);q.addColorStop(.6,P.sky[1]);c.fillStyle=q;c.fillRect(0,0,w,h);
 const blob=(x,y,cx,cy,r,col,a=0)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,r,r*.62,a,0,7);x.fill()};
 const foliage=(x,n,top,size,cols)=>{for(let i=0;i<n;i++){const px=R()*w,py=top+Math.pow(R(),.8)*(h-top)+Math.sin(px/w*9)*30;blob(x,y=0,px,py,size*(.5+R()),cols[R()*cols.length|0],R()*3.14)}};
 let y;
 layer(5,x=>foliage(x,260,h*.22,30,P.leaf.slice(1)));
 layer(3,x=>{foliage(x,240,h*.42,22,P.leaf);for(let i=0;i<34;i++){const px=R()*w,py=h*.35+R()*h*.55,r=7+R()*9;x.fillStyle=P.dot[i%2];x.beginPath();x.arc(px,py,r,0,7);x.fill();x.fillStyle='#fff8';x.beginPath();x.arc(px-r*.3,py-r*.3,r*.3,0,7);x.fill()}});
 layer(2,x=>{for(let i=0;i<120;i++){const side=i%2,px=side?w-Math.pow(R(),2)*w*.35:Math.pow(R(),2)*w*.35,py=R()*h*.16;blob(x,0,px,py,9+R()*16,P.leaf[R()*3|0],R()*3.14)}});
 c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const px=R()*w,py=R()*h*.75,r=5+R()*26,g2=c.createRadialGradient(px,py,0,px,py,r);g2.addColorStop(0,'rgba(255,240,190,.2)');g2.addColorStop(.8,'rgba(255,240,190,.13)');g2.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g2;c.beginPath();c.arc(px,py,r,0,7);c.fill()}
 c.globalCompositeOperation='source-over';
 const sun=c.createRadialGradient(w*.85,h*.08,0,w*.85,h*.08,h*.6);sun.addColorStop(0,world===4?'#cfd8ff55':'#fff3c288');sun.addColorStop(1,'#fff0');c.fillStyle=sun;c.fillRect(0,0,w,h);
 return out;
}
function paintBg(now,k){
 const w=innerWidth,h=innerHeight,world=cfg.world,key=w+'x'+h+':'+world;
 if(key!==bgKey){bgKey=key;bg.width=w;bg.height=h;backdrop=orchard(w,h,world);const c=backdrop.getContext('2d');wood(c,0,h*.86,w,h*.14,[126,80,42],34,world+2);const q=c.createLinearGradient(0,h*.86,0,h*.89);q.addColorStop(0,'#000a');q.addColorStop(1,'#0000');c.fillStyle=q;c.fillRect(0,h*.86,w,h*.03);
  b.drawImage(backdrop,0,0);motes=Array.from({length:14},()=>({x:Math.random(),y:Math.random(),s:.5+Math.random(),a:Math.random()*7}))}
 for(const m of motes){m.a+=.018*k;m.y+=(world===4?-.0005:.0009)*m.s*k;m.x+=Math.sin(m.a)*.0007*k;if(m.y>1.05)m.y=-.05;if(m.y<-.05)m.y=1.05;
  f.save();f.translate(m.x*w,m.y*h);f.rotate(m.a);f.scale(1,.35+.65*Math.abs(Math.sin(m.a*1.7)));f.globalAlpha=world===4?.35+.65*Math.abs(Math.sin(m.a*2)):.85;f.fillStyle=PAL[world].petal;f.beginPath();
  if(world===4||world===3)f.arc(0,0,2.6*m.s,0,7);else{f.moveTo(-6*m.s,0);f.quadraticCurveTo(0,-6*m.s,6*m.s,0);f.quadraticCurveTo(0,4*m.s,-6*m.s,0)}f.fill();f.restore()}
}
/* plateau en bois, calculé une fois par niveau */
const boardCv=document.createElement('canvas');let boardKey='';
function paintBoard(){
 const key=W+':'+gen;if(key===boardKey)return;boardKey=key;boardCv.width=boardCv.height=W;const c=boardCv.getContext('2d');c.translate(W*.022,W*.022);c.scale(.956,.956);
 const shape=m=>{c.beginPath();for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!hole[y][x]){const a=(x-m)*C,d=(y-m)*C,s=C*(1+2*m);c.roundRect?c.roundRect(a,d,s,s,C*.2):c.rect(a,d,s,s)}};
 c.save();c.translate(0,C*.08);shape(.17);c.fillStyle='#0008';c.fill();c.restore();
 for(const[m,base,seed]of[[.17,[92,52,24],3],[.13,[168,110,58],4],[.055,[60,34,16],5]]){c.save();shape(m);c.clip();wood(c,-C,-C,W+2*C,W+2*C,base,C*.7,seed);c.restore()}
 c.save();shape(0);c.clip();wood(c,0,0,W,W,[108,70,40],C,11);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(hole[y][x])continue;c.fillStyle=(x+y)%2?'rgba(20,8,0,.34)':'rgba(20,8,0,.16)';c.fillRect(x*C,y*C,C,C);
  const q=c.createLinearGradient(x*C,y*C,x*C,(y+1)*C);q.addColorStop(0,'rgba(0,0,0,.3)');q.addColorStop(.18,'rgba(0,0,0,0)');q.addColorStop(.92,'rgba(255,220,170,0)');q.addColorStop(1,'rgba(255,220,170,.22)');c.fillStyle=q;c.fillRect(x*C,y*C,C,C)}
 c.restore();
}

/* ---------- niveaux ---------- */
const SHAPES=[[],['0,0','7,0','0,7','7,7'],['0,0','1,0','0,1','7,0','6,0','7,1','0,7','1,7','0,6','7,7','6,7','7,6'],['3,0','4,0','3,7','4,7'],['0,3','0,4','7,3','7,4'],['3,3','4,3','3,4','4,4'],['0,0','7,0','3,3','4,3','3,4','4,4','0,7','7,7']];
function levelCfg(l){
 const R=seeded(l*7919),world=Math.floor((l-1)/20),diff=(l-1)/99;
 const kinds=['score','coll','moss','ice','acorn'];
 const kind=l<=5?kinds[l-1]:kinds[(l-1+Math.floor((l-1)/5)*2)%5];
 const types=l<8?5:l<45?(l%4===0?6:5):(l%3===0?5:6);
 const shape=l<6?0:(R()*SHAPES.length)|0;
 return{kind,types,shape,world,diff,R}
}
function build(l){
 cfg=levelCfg(l);types=cfg.types;const{kind,diff,R}=cfg;
 hole=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>SHAPES[cfg.shape].includes(x+','+y)));
 moss=Array.from({length:N},()=>Array(N).fill(0));
 grid=Array.from({length:N},()=>Array(N).fill(null));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(hole[y][x])continue;let t;do t=rnd(types);while((typeAt(x-1,y)===t&&typeAt(x-2,y)===t)||(typeAt(x,y-1)===t&&typeAt(x,y-2)===t));const p=P(t,x,y);p.vy=y-N;grid[y][x]=p}
 const open=()=>{const a=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!hole[y][x])a.push([x,y]);return a};
 const pick=(list,n)=>{const out=[];while(n-->0&&list.length)out.push(list.splice(R()*list.length|0,1)[0]);return out};
 goal={kind};
 if(kind==='score')goal.n=Math.round((2500+diff*3500)/100)*100;
 if(kind==='coll'){const two=l>12;const a=R()*types|0,b=(a+1+(R()*(types-1)|0))%types;goal.list=(two?[a,b]:[a]).map(t=>({t,n:Math.round(two?14+diff*16:18+diff*14)}));goal.n=goal.list.reduce((s,o)=>s+o.n,0)}
 if(kind==='moss'){const zone=open().filter(([x,y])=>[y>=5,x>=2&&x<=5&&y>=2&&y<=5,(x<2||x>5)&&y>=3,(x+y)%2===0&&y>=3][l%4]);goal.n=0;for(const[x,y]of zone){moss[y][x]=diff>.4&&R()<diff*.3?2:1;goal.n+=moss[y][x]}}
 if(kind==='ice'){const cells=pick(open().filter(c=>c[1]>1),Math.round(8+diff*6));cells.forEach(([x,y])=>grid[y][x].ice=true);goal.n=cells.length}
 if(kind==='acorn'){const cols=pick([1,2,5,6],l<30?2:3);cols.forEach(x=>{const y=l>30&&!hole[4][x]?4:3,p=grid[y][x];p.chest=true;p.t=-2});goal.n=cols.length}
 if(l>=8&&(kind==='score'||kind==='coll'))pick(open().filter(c=>c[1]>=3&&c[1]<=6),l<26?3:Math.round(4+diff*5)).forEach(([x,y])=>{const p=grid[y][x];p.crate=true;p.t=-2})
}
const MOVES=[22,17,30,33,28,25,38,45,21,21,31,36,23,28,40,29,18,43,34,38,33,21,20,32,12,19,28,47,42,39,26,45,28,28,24,60,17,20,29,45,22,45,33,45,25,28,45,23,38,56,29,32,14,24,36,45,41,43,40,24,37,49,18,45,52,19,45,45,49,44,45,14,36,36,30,45,48,31,60,60,16,45,45,21,36,45,26,50,29,41,49,54,28,33,45,25,21,32,25,32];

/* ---------- logique ---------- */
const P=(t,x,y)=>({t,s:null,x,y,vx:x,vy:y,sc:1,dead:false,v:0});
const inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const at=(x,y)=>inb(x,y)?grid[y][x]:null;
const typeAt=(x,y)=>{const p=at(x,y);return p&&p.s!=='r'?p.t:-9};
function runs(){const out=[];for(const h of[true,false])for(let a=0;a<N;a++){let b=0;while(b<N){const c=i=>h?[i,a]:[a,i],t=typeAt(...c(b));let e=b+1;while(e<N&&t>=0&&typeAt(...c(e))===t)e++;if(t>=0&&e-b>=3)out.push({h,cells:Array.from({length:e-b},(_,i)=>c(b+i))});b=e}}return out}
function groups(){const gs=[];for(const r of runs()){const q={runs:[r],keys:new Set(r.cells.map(c=>c+''))};for(let i=gs.length-1;i>=0;i--)if([...q.keys].some(k=>gs[i].keys.has(k))){q.runs.push(...gs[i].runs);gs[i].keys.forEach(k=>q.keys.add(k));gs.splice(i,1)}gs.push(q)}return gs}
function swapCells(a,b){const p=grid[a[1]][a[0]],q=grid[b[1]][b[0]];grid[a[1]][a[0]]=q;grid[b[1]][b[0]]=p;q.x=a[0];q.y=a[1];p.x=b[0];p.y=b[1]}
const special=(p,q)=>(p.s==='r'&&!q.chest)||(q.s==='r'&&!p.chest)||(p.s&&q.s);
function allMoves(){const out=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const[dx,dy]of[[1,0],[0,1]]){const a=[x,y],b=[x+dx,y+dy],p=at(...a),q=at(...b);if(!p||!q||p.ice||q.ice||p.crate||q.crate)continue;if(special(p,q)){out.push([a,b]);continue}swapCells(a,b);if(runs().length)out.push([a,b]);swapCells(a,b)}return out}
const findMove=()=>{const m=allMoves();return m.length?m[Math.random()*m.length|0]:null};
const line=(set,y)=>{for(let x=0;x<N;x++)if(inb(x,y))set.add(x+','+y)},colm=(set,x)=>{for(let y=0;y<N;y++)if(inb(x,y))set.add(x+','+y)};
const area=(set,cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y))set.add(x+','+y)};
const ofType=t=>{const a=[];grid.forEach((row,y)=>row.forEach((p,x)=>{if(p&&p.t===t&&p.s!=='r')a.push([x,y])}));return a};
function breakCrate(x,y){const p=grid[y][x];if(p.dead)return;p.dead=true;score+=80;burst(x,y,'#c58a4a',12);burst(x,y,'#7a4c22',6);noiseHit(700,.18,.3,1.5);tone(140,.12,'square',.07,.5)}
async function destroy(set,keep,combo){
 const done=new Set();
 for(const k of set){const[x,y]=k.split(',').map(Number),p=grid[y][x];if(!p||!p.s||p.ice||done.has(k))continue;done.add(k);
  if(p.s==='h'){line(set,y);beams.push({h:true,i:y,l:1})}
  if(p.s==='v'){colm(set,x);beams.push({h:false,i:x,l:1})}
  if(p.s==='b'){area(set,x,y,1);rings.push({x:x+.5,y:y+.5,r:2,l:1})}
  if(p.s==='r'){ofType(rnd(types)).forEach(c=>set.add(c+''));rings.push({x:x+.5,y:y+.5,r:5,l:1})}
  shake=Math.min(12,shake+5);tone(90,.35,'sawtooth',.07,.5)}
 let n=0,first;
 for(const k of set){const[x,y]=k.split(',').map(Number),p=grid[y][x];if(!p||p.chest)continue;if(moss[y][x]>0){moss[y][x]--;score+=50}
  if(p.crate){breakCrate(x,y);continue}
  if(p.ice){p.ice=false;score+=60;keep.delete(k);burst(x,y,'#dff8ff',8);continue}
  if(keep.has(k))continue;n++;first=first||[x,y];p.dead=true;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const z=at(x+dx,y+dy);if(z&&z.crate&&!z.dead)breakCrate(x+dx,y+dy)}
  if(goal.kind==='coll'&&p.s!=='r'){const o=goal.list.find(o=>o.t===p.t);if(o)tally[p.t]=(tally[p.t]||0)+1}
  if(goal.kind==='coll'&&p.s!=='r'&&goal.list.some(o=>o.t===p.t))fly(x,y,p.t);
  if(p.s!=='r'&&p.t>=0){halves.push({x:x+.5,y:y+.5,t:p.t,l:1,a:Math.random()*3.14,vy:-.05-Math.random()*.04,vx:(Math.random()-.5)*.03});splats.push({x:x+.5,y:y+.5,c:COL[p.t],l:1,seed:Math.random()*999|0})}
  burst(x,y,p.s==='r'?'#fff':COL[p.t],5)}
 const pts=n*20*combo;score+=pts;
 if(n){floats.push({x:first[0]+.5,y:first[1]+.5,t:'+'+pts,l:1});splash(combo);tone(300+combo*110,.14,'triangle',.08,1.6);tone(600+combo*160,.1,'sine',.05,1.4,.05)}
 hud();await wait(200);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(grid[y][x]&&grid[y][x].dead)grid[y][x]=null;
}
function fly(x,y,t){const q=cv.getBoundingClientRect(),r={left:q.left+q.width*.022,top:q.top+q.width*.022,width:q.width*.956},G=$('goal').getBoundingClientRect(),s=r.width/N;flyers.push({t,x0:r.left+(x+.5)*s,y0:r.top+(y+.5)*s,x1:G.left+G.width/2,y1:G.top+G.height/2,s,l:-flyers.length*.05})}
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*7,v=.04+Math.random()*.09;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.05,l:1,c:i%4?col:'#ffffffcc',r:.04+Math.random()*.07,star:false})}}
async function drop(){
 let max=0;
 for(let x=0;x<N;x++){const slots=[];for(let y=N-1;y>=0;y--)if(!hole[y][x])slots.push(y);
  const stack=slots.map(y=>grid[y][x]).filter(Boolean);slots.forEach(y=>grid[y][x]=null);let above=0;
  slots.forEach((y,i)=>{let p=stack[i];if(!p){p=P(rnd(types),x,y);p.vy=-1-above++}max=Math.max(max,y-p.vy);p.y=y;grid[y][x]=p})}
 await wait(150+max*50);
}
async function fall(){
 for(;;){await drop();let got=0;
  for(let x=0;x<N;x++){let y=N-1;while(y>0&&hole[y][x])y--;const p=grid[y][x];if(p&&p.chest){grid[y][x]=null;collected++;score+=500;got++;floats.push({x:x+.5,y:y+.3,t:'+500',l:1});burst(x,y,'#ffc21f',20)}}
  if(!got)return;jingle([784,988,1319]);hud()}
}
const PRAISE=['Belle cueillette !','Panier plein !','Pluie de fruits !','TORNADE AU VERGER !','RÉCOLTE DU SIÈCLE !'];
function praise(t){const e=$('praise');e.textContent=t;e.style.fontSize=t.length>22?'22px':'32px';e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
async function cascade(prefer){
 let combo=1,gs;
 while((gs=groups()).length){
  const set=new Set(),keep=new Set(),make=[];
  for(const q of gs){q.keys.forEach(k=>set.add(k));
   const long=Math.max(...q.runs.map(r=>r.cells.length)),cross=q.runs.some(r=>r.h)&&q.runs.some(r=>!r.h);
   const s=long>=5?'r':cross?'b':long===4?(q.runs[0].h?'v':'h'):null;
   if(s){const pref=prefer.map(c=>c+'').find(k=>q.keys.has(k)),r=q.runs[0].cells;const k=pref||r[r.length>>1]+'';const[x,y]=k.split(',').map(Number);if(!grid[y][x].s&&!grid[y][x].ice){keep.add(k);make.push([x,y,s])}}}
  await destroy(set,keep,combo);
  for(const[x,y,s]of make){const p=grid[y][x];p.s=s;if(s==='r')p.t=-1;p.sc=1.7;rings.push({x:x+.5,y:y+.5,r:1,l:1})}
  if(make.length)jingle([880,1175]);
  await fall();prefer=[];combo++;
  if(combo>2)praise(PRAISE[Math.min(combo-3,4)]);
 }
}
async function play(a,b){
 if(busy)return;const p=at(...a),q=at(...b);if(!p||!q)return;
 if(p.crate||q.crate){$('msg').textContent='Cette caisse ne s’échange pas : aligne des fruits juste à côté.';knock();return}
 if(p.ice||q.ice){$('msg').textContent='Pris dans la glace : aligne-le pour le libérer.';beep(150,.1,'square',.04);return}
 busy=true;hint=null;$('msg').textContent='';const my=gen;
 swapCells(a,b);knock();await wait(170);
 const sp=special(p,q);
 if(!sp&&!runs().length){swapCells(a,b);beep(150,.15,'square',.04);await wait(170);busy=false;return}
 moves--;hud();
 if(sp){
  const set=new Set([a+'',b+'']),[x,y]=b;
  if(p.s==='r'&&q.s==='r'){area(set,x,y,N);praise('APOCALYPSE FRUITÉE !')}
  else if((p.s==='r'&&!q.chest)||(q.s==='r'&&!p.chest)){const r=p.s==='r'?p:q,o=r===p?q:p;r.s=null;r.t=o.t<0?0:o.t;ofType(o.t).forEach(c=>{const z=grid[c[1]][c[0]];if(o.s)z.s=o.s==='b'?'b':rnd(2)?'h':'v';set.add(c+'');rings.push({x:c[0]+.5,y:c[1]+.5,r:.8,l:1})});shake=10}
  else{const bombs=(p.s==='b')+(q.s==='b');p.s=q.s=null;
   if(bombs===2){area(set,x,y,2);rings.push({x:x+.5,y:y+.5,r:4,l:1})}else for(let d=-bombs;d<=bombs;d++){line(set,y+d);colm(set,x+d);if(inb(0,y+d))beams.push({h:true,i:y+d,l:1});if(inb(x+d,0))beams.push({h:false,i:x+d,l:1})}
   shake=12;tone(70,.5,'sawtooth',.1,.5)}
  await destroy(set,new Set(),2);await fall();
 }
 await cascade([b,a]);
 if(my===gen)await endTurn();
}
function progress(){
 if(goal.kind==='score')return score;if(goal.kind==='coll')return goal.list.reduce((s,o)=>s+Math.min(o.n,tally[o.t]||0),0);
 if(goal.kind==='acorn')return collected;if(goal.kind==='ice')return goal.n-grid.flat().filter(p=>p&&p.ice).length;return goal.n-moss.flat().reduce((s,v)=>s+v,0)
}
async function endTurn(){
 hud();idle=performance.now();const my=gen;
 if(progress()>=goal.n){
  const left=moves,stars=left>=cfg.total*.3?3:left>=cfg.total*.12?2:1;score+=left*200;
  const free=grid.flat().filter(p=>p&&!p.s&&!p.chest&&!p.ice&&!p.crate),boom=new Set();
  if(left&&free.length){praise('BOUQUET FINAL !');for(let i=Math.min(left,8);i>0&&free.length;i--){const p=free.splice(rnd(free.length),1)[0];p.s=rnd(2)?'h':'v';p.sc=1.8;boom.add(p.x+','+p.y);moves--;hud();beep(700+i*60,.08);await wait(110)}await wait(250);await destroy(boom,new Set(),2);await fall();await cascade([])}
  if(my!==gen)return;hud();
  save.stars[level]=Math.max(save.stars[level]||0,stars);save.level=Math.max(save.level,Math.min(TOTAL,level+1));save.best=Math.max(save.best,score);persist();jingle([523,659,784,1047,784,1047,1319]);party();
  return modal(level===TOTAL?'Verger conquis !':'Niveau réussi !',stars,`Score : ${score}`,level===TOTAL?'Rejouer':'Niveau suivant',()=>start(level===TOTAL?level:level+1))}
 if(moves<=0&&save.inv.extra>0){jingle([392,330,262]);modal('Presque !',0,`Plus de coups. Objectif atteint à ${Math.floor(progress()/goal.n*100)} %.`,`+5 coups (${save.inv.extra} en réserve)`,()=>{save.inv.extra--;persist();moves=5;busy=false;idle=performance.now();hud();praise('+5 coups !')});$('alt').style.display='';$('alt').onclick=()=>{$('modal').style.display='none';start(level)};return}
 if(moves<=0){jingle([392,330,262]);return modal('Presque !',0,`Plus de coups. Objectif atteint à ${Math.floor(progress()/goal.n*100)} %.`,'Réessayer',()=>start(level))}
 if(!allMoves().length){praise('On mélange !');await shuffle()}
 busy=false;
}
async function shuffle(){
 const cells=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(grid[y][x]&&!grid[y][x].chest&&!grid[y][x].crate)cells.push([x,y]);
 const all=cells.map(([x,y])=>grid[y][x]);let tries=0;
 do{for(let i=all.length-1;i>0;i--){const j=rnd(i+1);[all[i],all[j]]=[all[j],all[i]]}
  cells.forEach(([x,y],i)=>{const p=all[i];p.x=x;p.y=y;grid[y][x]=p});
  if(++tries>40)all.forEach(p=>{if(!p.s)p.t=rnd(types)});if(tries>100)all.forEach(p=>p.ice=false)}while((runs().length||!allMoves().length)&&tries<200);
 await wait(400);
}

/* ---------- écrans ---------- */
function show(id){$('home').classList.toggle('on',id==='home');$('game').classList.toggle('on',id==='game')}
const starCache={};
function starImg(on){return starCache[on]||(starCache[on]=(()=>{const k=document.createElement('canvas');k.width=k.height=160;const c=k.getContext('2d');shadow(c,80,146,56,10,.35);
 const pt=(i,R)=>{const a=-1.5708+i*.6283,d=i%2?R*.5:R;return[80+Math.cos(a)*d,80+Math.sin(a)*d]};
 const path=R=>{c.beginPath();for(let i=0;i<10;i++)c.lineTo(...pt(i,R));c.closePath()};
 path(72);c.fillStyle=on?'#8a5400':'#8c7a62';c.lineJoin='round';c.lineWidth=8;c.strokeStyle=c.fillStyle;c.stroke();c.fill();
 for(let i=0;i<10;i++){c.beginPath();c.moveTo(80,80);c.lineTo(...pt(i,70));c.lineTo(...pt(i+1,70));c.closePath();const l=.5+.5*Math.cos(-1.5708+(i+.5)*.6283+2.2);c.fillStyle=on?`rgb(${200+55*l|0},${125+115*l|0},${10+110*l*l|0})`:`rgb(${150+70*l|0},${138+70*l|0},${118+70*l|0})`;c.fill()}
 if(on){const q=c.createRadialGradient(62,56,2,62,56,30);q.addColorStop(0,'#ffffffee');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(30,26,66,62)}
 return k.toDataURL()})())}
function modal(title,stars,text,btn,fn,star=true){$('quit').style.display='';$('alt').style.display='none';$('mt').textContent=title;const win=/réussi|conquis/.test(title);$('card').classList.toggle('win',win);$('mascot').innerHTML=win?CREST:'';$('mascot').style.display=win?'flex':'none';$('stars').innerHTML=star?[0,1,2].map(i=>`<img alt="${i<stars?'étoile gagnée':'étoile vide'}" class="${i<stars?'on':''}" style="animation-delay:${.2+i*.3}s" src="${starImg(i<stars)}">`).join(''):'';$('mp').innerHTML=text;$('go').textContent=btn;$('modal').style.display='flex';$('go').onclick=()=>{wake();$('modal').style.display='none';fn()}}
$('quit').onclick=()=>{$('modal').style.display='none';if($('game').classList.contains('on'))openMap()};
const goalText=()=>({score:`Marque ${goal.n} points`,coll:goal.list&&'Ramasse '+goal.list.map(o=>o.n+' '+NAMES[o.t]).join(' et '),moss:'Nettoie toute la mousse',ice:`Libère ${goal.n} fruits gelés`,acorn:`Descends ${goal.n} glands d'or`})[goal.kind];
function preview(l){
 const keep=[grid,hole,moss,goal,cfg,types];rand=seeded(l);build(l);const text=goalText(),n=MOVES[l-1]||25;[grid,hole,moss,goal,cfg,types]=keep;rand=Math.random;
 modal('Niveau '+l,save.stars[l]||0,`<b>${text}</b><br>en ${n} coups`,'Jouer',()=>start(l));
}
function start(l){
 gen++;level=l;rand=Math.random;score=0;collected=0;tally={};hammer=3+save.inv.ham;mix=2+save.inv.mix;arm=false;sel=null;hint=null;halves=[];splats=[];parts=[];floats=[];beams=[];rings=[];conf=[];
 build(l);cfg.total=moves=MOVES[l-1]||25;
 if(!allMoves().length)shuffle();
 busy=false;idle=performance.now();flyers=[];
 $('msg').textContent=goalText()+'.'+(grid.flat().some(p=>p&&p.crate)?' Casse les caisses en alignant à côté.':'');for(const row of grid)for(const p of row)if(p){p.vy=p.y-N-1-(N-p.y)*.35-p.x*.12;p.v=0}
 show('game');hud();praise(goalText()+' !');
}
const icons={};
function icon(kind){return icons[kind]||(icons[kind]=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const c=k.getContext('2d');c.lineCap=c.lineJoin='round';
 const line=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(p=>c.lineTo(...p));c.stroke()};
 if(kind==='harpoon'){line([[10,56],[44,22]],9,'#4a2c12');line([[10,56],[44,22]],4,'#b98248');const q=c.createLinearGradient(34,8,58,32);q.addColorStop(0,'#fff');q.addColorStop(.5,'#aebccb');q.addColorStop(1,'#5b6b7c');c.fillStyle=q;c.beginPath();c.moveTo(59,5);c.lineTo(52,32);c.lineTo(45,22);c.lineTo(43,21);c.lineTo(32,12);c.closePath();c.fill();c.strokeStyle='#2f3b48';c.lineWidth=2.5;c.stroke();line([[18,42],[26,50]],4,'#2f3b48')}
 else for(const[w,col]of[[9,'#155a86'],[5,'#3fb0e8'],[1.8,'#e8fbff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let a=0;a<12.4;a+=.2){const d=3+a*2;c.lineTo(32+Math.cos(a)*d,32+Math.sin(a)*d*.92)}c.stroke()}
 return k.toDataURL()})())}
function label(id,kind,text,name){const e=$(id);e.innerHTML=`<img alt="" src="${icon(kind)}">${text}`;e.setAttribute('aria-label',name+' '+text)}
function hud(){
 if(!goal)return;$('lvl').textContent='Niveau '+level;$('moves').textContent=Math.max(0,moves);$('score').textContent=score;
 const G=$('goal'),done=Math.max(0,Math.min(goal.n,progress())),left=goal.n-done;
 G.innerHTML='';
 const icon=(draw,n)=>{const s=document.createElement('span'),c=document.createElement('canvas');c.width=c.height=60;const x=c.getContext('2d');x.translate(30,30);draw(x);s.append(c,n);G.append(s)};
 if(goal.kind==='coll'){goal.list.forEach(o=>{const r=Math.max(0,o.n-(tally[o.t]||0));icon(x=>fruit(x,o.t,60),r||'✓')});$('goalTxt').textContent='À ramasser'}
 else if(goal.kind==='acorn'){icon(x=>acorn(x,60),left);$('goalTxt').textContent='À descendre'}
 else{G.textContent=goal.kind==='score'?goal.n:left;$('goalTxt').textContent={score:'Points à marquer',moss:'Mousse à nettoyer',ice:'Fruits à dégeler'}[goal.kind]}
 $('prog').style.width=done/goal.n*100+'%';
 label('ham','harpoon','× '+hammer,'Harpon');label('mix','whirl','× '+mix,'Tourbillon');$('ham').classList.toggle('sel',arm);
}

/* ---------- parcours : paysage peint par tuiles ---------- */
const STEP=104,H=TOTAL*STEP+240,TILE=256;
const nodeX=i=>50+Math.sin(i*.82)*31,nodeY=i=>H-130-i*STEP;
const worldAt=y=>Math.max(0,Math.min(4,Math.floor((H-130+52-y)/(20*STEP))));
let MW=390,scene=null;
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);draw(c.getContext('2d'));return c};
function ball(c,x,y,rx,ry,a,b,d){const q=c.createRadialGradient(x-rx*.35,y-ry*.45,1,x,y,Math.max(rx,ry)*1.15);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,d);c.fillStyle=q;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()}
const shadow=(c,x,y,rx,ry,al=.4)=>{const q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(0,0,0,${al})`);q.addColorStop(.6,`rgba(0,0,0,${al*.7})`);q.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(x,y);c.scale(rx,ry);c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()};
/* feuillage : des centaines de feuilles, plus claires côté soleil */
function canopy(c,R,cx,cy,rx,ry,cols,n=520){
 ball(c,cx,cy,rx*.82,ry*.82,cols[1],cols[0],cols[0]);
 for(let i=0;i<n;i++){const a=R()*7,d=Math.sqrt(R()),x=cx+Math.cos(a)*d*rx,y=cy+Math.sin(a)*d*ry,light=(-(x-cx)/rx-(y-cy)/ry*1.4)*.6+(R()-.5)*1.1;
  c.fillStyle=cols[light>.65?3:light>.1?2:light>-.5?1:0];c.beginPath();c.ellipse(x,y,rx*.1,rx*.052,R()*3.14,0,7);c.fill()}
}
function trunk(c,x,y,h,w){const q=c.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,'#8a6238');q.addColorStop(.45,'#5d3d1f');q.addColorStop(1,'#2e1c0d');c.fillStyle=q;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w*.45,y-h*.4,x-w*.5,y-h);c.lineTo(x+w*.5,y-h);c.quadraticCurveTo(x+w*.45,y-h*.4,x+w*1.1,y);c.fill();c.strokeStyle='#2a180966';c.lineWidth=1;for(let i=-1;i<2;i++){c.beginPath();c.moveTo(x+i*w*.4,y-3);c.lineTo(x+i*w*.25,y-h*.8);c.stroke()}}
/* chaque élément est peint une fois dans un carré de 200, pied en (100,180) */
const sprite=(seed,draw)=>canvas(200,200,c=>draw(c,seeded(seed)));
const ART={
 apple:s=>sprite(s,(c,R)=>{shadow(c,112,180,70,18);trunk(c,100,180,70,13);canopy(c,R,100,82,70,62,['#1d4414','#2f6a1e','#4f942a','#92c446']);for(let i=0;i<13;i++){const x=55+R()*90,y=45+R()*75;ball(c,x,y,6,6,'#ffb0a0','#d21f28','#6d0710')}}),
 oak:s=>sprite(s,(c,R)=>{shadow(c,112,180,66,17);trunk(c,100,180,75,12);canopy(c,R,100,80,64,60,['#14241a','#24402a','#40622f','#77883c'])}),
 bush:s=>sprite(s,(c,R)=>{shadow(c,108,178,56,13);canopy(c,R,100,148,52,34,['#1f4a18','#356f23','#579a30','#95c24e'],300);for(let i=0;i<9;i++){const x=62+R()*76,y=128+R()*36;ball(c,x,y,4,4,'#fff','#f4a7c4','#a8527a')}}),
 flowers:s=>sprite(s,(c,R)=>{for(let i=0;i<22;i++){const x=55+R()*90,y=135+R()*45,col=['#ffffff','#ffd2e6','#ffdb3d','#c9a8ff','#ff8f6b'][R()*5|0];c.strokeStyle='#376b1c';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y+14);c.lineTo(x,y);c.stroke();c.fillStyle=col;for(let p=0;p<6;p++){c.beginPath();c.ellipse(x+Math.cos(p*1.05)*5,y+Math.sin(p*1.05)*3.5,4.5,3,p*1.05,0,7);c.fill()}ball(c,x,y,3,2.5,'#fff2a0','#e8a000','#8a5200')}}),
 rock:s=>sprite(s,(c,R)=>{shadow(c,110,176,56,15);for(const[x,y,r]of[[88,155,32],[124,164,22],[104,170,16]]){c.save();c.beginPath();for(let i=0;i<9;i++){const a=i*.698,d=r*(.82+R()*.3);c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*.72)}c.closePath();c.clip();ball(c,x,y,r*1.1,r*.85,'#d9d6cc','#8d8a80','#3f3d38');for(let i=0;i<60;i++){c.fillStyle=R()<.5?'#0002':'#fff3';c.fillRect(x-r+R()*r*2,y-r+R()*r*2,2,2)}c.restore()}}),
 house:s=>sprite(s,(c,R)=>{shadow(c,112,178,80,18);const wall=(x,w,a,b)=>{const q=c.createLinearGradient(x,0,x+w,0);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(x,108,w,68)};wall(48,62,'#f3e2bd','#dcc291');wall(110,44,'#b89a6c','#8f744d');
  c.fillStyle='#8d8a80';c.fillRect(48,168,106,9);c.fillStyle='#5a3a1c';c.fillRect(132,82,13,26);
  const roof=(pts,a,b)=>{const q=c.createLinearGradient(0,60,0,112);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();c.fill()};
  roof([[40,112],[79,62],[118,112]],'#e8d2a8','#d9bd8a');roof([[79,62],[130,62],[164,112],[118,112]],'#b8502f','#7c2d17');c.strokeStyle='#4a180a88';c.lineWidth=1.5;for(let y=70;y<112;y+=8){c.beginPath();c.moveTo(79+(y-62)*.78,y);c.lineTo(130+(y-62)*.68,y);c.stroke()}
  c.strokeStyle='#6e3a18';c.lineWidth=6;c.beginPath();c.moveTo(39,114);c.lineTo(79,61);c.lineTo(119,114);c.stroke();
  c.fillStyle='#6a3f1d';c.beginPath();c.moveTo(68,176);c.lineTo(68,142);c.arc(79,142,11,3.14,6.28);c.lineTo(90,176);c.fill();ball(c,86,155,2.5,2.5,'#fff0a0','#d9a11f','#7a4c04');
  for(const[x,y]of[[53,124],[94,124],[124,128]]){c.fillStyle='#4a2a10';c.fillRect(x-1,y-1,15,17);const q=c.createLinearGradient(x,y,x+13,y+15);q.addColorStop(0,'#fff3b0');q.addColorStop(1,'#e89a2a');c.fillStyle=q;c.fillRect(x+1,y+1,11,13);c.fillStyle='#4a2a10';c.fillRect(x+5,y,2,15);c.fillRect(x,y+6,13,2)}
  for(let i=0;i<3;i++)ball(c,142+i*9,66-i*17,9+i*3,8+i*3,'#ffffffcc','#e8e8e888','#cccccc00')}),
 fence:s=>sprite(s,(c,R)=>{shadow(c,104,178,76,8,.3);for(const y of[148,163]){c.fillStyle='#8a5b2c';c.fillRect(36,y,130,7);c.fillStyle='#c99558';c.fillRect(36,y,130,2)}for(let x=40;x<170;x+=31){c.fillStyle='#6e4520';c.fillRect(x,136,9,42);c.fillStyle='#b58048';c.fillRect(x,136,4,42);ball(c,x+4.5,136,5,3,'#e0b070','#a06c38','#5a3614')}}),
 mushroom:s=>sprite(s,(c,R)=>{shadow(c,112,178,52,13);const one=(x,y,k)=>{const q=c.createLinearGradient(x-14*k,0,x+14*k,0);q.addColorStop(0,'#fff6df');q.addColorStop(1,'#b89a6a');c.fillStyle=q;c.beginPath();c.moveTo(x-10*k,y-52*k);c.quadraticCurveTo(x-18*k,y,x-10*k,y);c.lineTo(x+12*k,y);c.quadraticCurveTo(x+18*k,y-8*k,x+9*k,y-52*k);c.fill();
   c.fillStyle='#d9c29a';c.beginPath();c.ellipse(x,y-52*k,40*k,11*k,0,0,7);c.fill();const g2=c.createRadialGradient(x-14*k,y-82*k,3,x,y-58*k,46*k);g2.addColorStop(0,'#ff9a7a');g2.addColorStop(.5,'#c8261f');g2.addColorStop(1,'#5c0a08');c.fillStyle=g2;c.beginPath();c.moveTo(x-42*k,y-52*k);c.bezierCurveTo(x-36*k,y-106*k,x+36*k,y-106*k,x+42*k,y-52*k);c.quadraticCurveTo(x,y-40*k,x-42*k,y-52*k);c.fill();
   for(let i=0;i<9;i++)ball(c,x+(R()-.5)*54*k,y-(60+R()*24)*k,(2+R()*3.5)*k,(1.6+R()*2.5)*k,'#fff','#f6ead2','#c9b590')};one(92,178,1);one(140,180,.55)}),
 fern:s=>sprite(s,(c,R)=>{for(let f=0;f<9;f++){const a=-3.14+f*.39+R()*.2,len=45+R()*30;for(let i=2;i<14;i++){const t=i/14,x=100+Math.cos(a)*len*t,y=176+Math.sin(a)*len*t*.7+t*t*20;c.fillStyle=['#2f6b2a','#46862f','#67a33c'][f%3];for(const d of[-1,1]){c.beginPath();c.ellipse(x,y+d*4*(1-t),10*(1-t)+2,3,a+d*.9,0,7);c.fill()}}}}),
 palm:s=>sprite(s,(c,R)=>{shadow(c,128,180,54,13);for(let i=0;i<11;i++){const t=i/11,x=96+Math.sin(t*1.7)*24,y=180-t*112;ball(c,x,y,10-t*3,9,'#c79a5c','#85592c','#3e250e')}const tx=121,ty=66;
  for(let f=0;f<8;f++){const a=f*.79+R()*.3,len=62+R()*22,ex=tx+Math.cos(a)*len,ey=ty+Math.sin(a)*len*.55+26,mx=tx+Math.cos(a)*len*.55,my=ty+Math.sin(a)*len*.3-22;
   for(let i=1;i<22;i++){const t=i/22,x=(1-t)**2*tx+2*(1-t)*t*mx+t*t*ex,y=(1-t)**2*ty+2*(1-t)*t*my+t*t*ey;c.strokeStyle=['#1f6a2c','#2f8a36','#58a83c'][(f+i)%3];c.lineWidth=3;c.beginPath();c.moveTo(x-8*(1-t)-3,y+14*(1-t)+3);c.quadraticCurveTo(x,y-3,x+8*(1-t)+3,y+14*(1-t)+3);c.stroke()}
   c.strokeStyle='#8fb84a';c.lineWidth=2;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my,ex,ey);c.stroke()}
  for(const[x,y]of[[114,74],[128,76],[121,82]])ball(c,x,y,8,8,'#c99a5a','#7a4c22','#35200c')}),
 shells:s=>sprite(s,(c,R)=>{for(let i=0;i<4;i++){const x=60+R()*80,y=145+R()*35,r=8+R()*8;shadow(c,x+3,y+4,r*1.3,r*.6,.3);ball(c,x,y,r,r*.75,'#fff8ee','#f0bfa4','#a8705a');c.strokeStyle='#a8705a88';c.lineWidth=1.2;for(let j=-3;j<4;j++){c.beginPath();c.moveTo(x,y+r*.6);c.lineTo(x+j*r*.28,y-r*.6);c.stroke()}}}),
 pine:s=>sprite(s,(c,R)=>{shadow(c,114,180,58,14);trunk(c,100,180,30,9);for(let i=0;i<6;i++){const y=160-i*24,w=62-i*8.5;const tier=(off,col,sh)=>{c.fillStyle=col;c.beginPath();c.moveTo(100,y-44+off);for(let k=0;k<=8;k++)c.lineTo(100+w*sh-k*w*sh/4,y+off+(k%2?-7:4));c.closePath();c.fill()};tier(0,'#15352f',1);tier(-3,'#2a5a48',.9);c.fillStyle='#eef7ff';c.beginPath();c.moveTo(100,y-46);c.lineTo(100-w*.62,y-12);c.quadraticCurveTo(100-w*.35,y-20,100-w*.18,y-12);c.quadraticCurveTo(100,y-26,100+w*.2,y-14);c.quadraticCurveTo(100+w*.4,y-22,100+w*.55,y-13);c.fill()}}),
 snowrock:s=>sprite(s,(c,R)=>{shadow(c,110,176,56,14,.25);ball(c,100,160,42,28,'#aab4bd','#66717c','#2f3942');ball(c,96,146,36,17,'#ffffff','#eef5fb','#b4c8da')}),
 night:s=>sprite(s,(c,R)=>{shadow(c,112,180,60,15);trunk(c,100,180,70,10);canopy(c,R,100,84,58,62,['#0a1622','#132a3a','#1f4652','#3f7a72'],420);for(let i=0;i<10;i++){const x=55+R()*90,y=40+R()*90,q=c.createRadialGradient(x,y,0,x,y,9);q.addColorStop(0,'#fff7b0');q.addColorStop(.3,'#ffd84ab0');q.addColorStop(1,'#ffd84a00');c.fillStyle=q;c.fillRect(x-9,y-9,18,18)}}),
 crystal:s=>sprite(s,(c,R)=>{const q=c.createRadialGradient(100,155,4,100,155,70);q.addColorStop(0,'#6fe8ff88');q.addColorStop(1,'#6fe8ff00');c.fillStyle=q;c.fillRect(30,85,140,140);for(const[x,h,w,l]of[[78,44,11,-.35],[102,74,15,.05],[126,50,12,.3]]){c.save();c.translate(x,176);c.rotate(l);const g2=c.createLinearGradient(-w,0,w,0);g2.addColorStop(0,'#e8fdff');g2.addColorStop(.45,'#69cfee');g2.addColorStop(.55,'#3a86c4');g2.addColorStop(1,'#274a8a');c.fillStyle=g2;c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h*.75);c.lineTo(0,-h);c.lineTo(w,-h*.75);c.lineTo(w,0);c.fill();c.restore()}})
};
/* terrain calculé pixel par pixel : relief, eau, lumière rasante */
const TBL=(()=>{const R=seeded(1234),t=new Float32Array(65536);for(let i=0;i<65536;i++)t[i]=R();return t})();
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=(yi&255)<<8,b=((yi+1)&255)<<8,x0=xi&255,x1=(xi+1)&255;
 const p=TBL[a|x0],q=TBL[a|x1],r=TBL[b|x0],s=TBL[b|x1];return p+(q-p)*u+(r-p+(p-q+s-r)*u)*v}
const tfbm=(x,y)=>vn(x,y)*.55+vn(x*2.13+17,y*2.13+5)*.27+vn(x*4.7+3,y*4.7+41)*.12+vn(x*9.9,y*9.9)*.06;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* par région : herbe sombre, herbe claire, roche, relief, forêt */
const BIO=[
 {a:[62,88,38],b:[142,150,70],rock:[128,112,88],amp:.75,water:[38,92,104]},
 {a:[30,56,40],b:[76,100,58],rock:[96,96,84],amp:.95,water:[26,66,70]},
 {a:[150,112,66],b:[214,180,118],rock:[164,112,76],amp:.8,water:[28,112,134]},
 {a:[150,170,192],b:[214,222,234],rock:[92,100,114],amp:1.15,water:[50,92,122]},
 {a:[22,34,60],b:[52,72,100],rock:[66,70,100],amp:1.15,water:[20,44,86]}];
const boundY=w=>nodeY(w*20)+52;
const pathPx=y=>nodeX((H-130-y)/STEP)/100*MW;
const riverY=(x,w)=>nodeY(w*20+9)-STEP/2+Math.sin(x/MW*5+w*2)*26+(vn(x/45,w*9)-.5)*26;
const coast=y=>{const a=nodeY(60)+40,z=nodeY(40)+40;if(y<a||y>z)return -99;return (MW*.17+Math.sin(y/90)*22+(vn(y/34,7)-.5)*34)*Math.min(1,(y-a)/130,(z-y)/130)};
/* renvoie hauteur ; o reçoit la distance à l'eau et au chemin */
function heightAt(x,y,o){
 const w=worldAt(y);let amp=BIO[w].amp;
 if(w<4){const d=y-boundY(w+1);if(d<150)amp+=(BIO[w+1].amp-amp)*(1-d/150)}
 const n=tfbm(x/150,y/150),ridge=1-Math.abs(vn(x/88+9,y/88+2)*2-1);
 let h=.42+(n-.5)*.85*amp+Math.max(0,ridge-.55)*Math.max(0,amp-.7)*.9*sm(.45,.7,n)+(vn(x/23,y/23)-.5)*.055+(vn(x/9,y/9)-.5)*.016;
 const dp=Math.abs(x-pathPx(y)),flat=1-sm(16,100,dp+(tfbm(x/34,y/34)-.5)*70);h+=(.44-h)*flat*.9;
 let wd=1e3;
 if(w<5){const ry=riverY(x,w);wd=Math.abs(y-ry+(tfbm(x/22,y/22)-.5)*16)-(12+vn(x/30,y/30)*9)}
 const c=coast(y);if(c>-90)wd=Math.min(wd,x-c);
 {const ux=x+(tfbm(x/38,y/38)-.5)*75,uy=y+(tfbm(x/38+9,y/38+4)-.5)*75,lk=tfbm(ux/125+31,uy/100+8);if(lk<.33)wd=Math.min(wd,(lk-.29)*420+Math.max(0,100-dp)*.9)}
 if(wd<34)h+=(.3+Math.max(-.05,wd/34*.12)-h)*(1-sm(0,34,wd));
 o.wd=wd;o.dp=dp;o.w=w;return h}
function terrain(c,top,hh){
 const W=Math.ceil(MW),Hh=Math.ceil(hh)+1,P=15,S=W+P+1,N2=S*(Hh+P+1),hm=new Float32Array(N2),wd=new Float32Array(N2),dp=new Float32Array(N2),o={};
 for(let j=0;j<Hh+P+1;j++)for(let i=0;i<S;i++){const k=j*S+i;hm[k]=heightAt(i-P,top+j-P,o);wd[k]=o.wd;dp[k]=o.dp}
 const cvs=document.createElement('canvas');cvs.width=W;cvs.height=Hh;const x2=cvs.getContext('2d'),img=x2.createImageData(W,Hh),D=img.data;
 for(let j=0;j<Hh;j++){const y=top+j;for(let i=0;i<W;i++){const k=(j+P)*S+i+P,h=hm[k],dx=hm[k+1]-hm[k-1],dy=hm[k+S]-hm[k-S];
  const jit=(vn(i/40,y/40)-.5)*110,wy=worldAt(y+jit);let B=BIO[wy],B2=null,t=0;
  if(wy<4){const d=y+jit-boundY(wy+1);if(d<80){B2=BIO[wy+1];t=.5-d/160}}
  if(wy>0){const d=boundY(wy)-(y+jit);if(d<80){B2=BIO[wy-1];t=.5-d/160}}
  const m=sm(.32,.7,tfbm(i/62+40,y/62)),grain=vn(i/2.3,y/2.3)-.5,slope=Math.hypot(dx,dy)*26;
  const rk=sm(.4,.85,slope)*.85+sm(.66,.8,h)*.6,snow=(wy===3?sm(.6,.7,h):sm(.82,.92,h))*(1-sm(.55,1.1,slope));
  let r=B.a[0]+(B.b[0]-B.a[0])*m,g=B.a[1]+(B.b[1]-B.a[1])*m,b=B.a[2]+(B.b[2]-B.a[2])*m,rr0=B.rock[0],rg=B.rock[1],rb=B.rock[2];
  if(B2){r+=(B2.a[0]+(B2.b[0]-B2.a[0])*m-r)*t;g+=(B2.a[1]+(B2.b[1]-B2.a[1])*m-g)*t;b+=(B2.a[2]+(B2.b[2]-B2.a[2])*m-b)*t;rr0+=(B2.rock[0]-rr0)*t;rg+=(B2.rock[1]-rg)*t;rb+=(B2.rock[2]-rb)*t}
  const rm=Math.min(1,rk),strata=1+(vn(i/14,h*90)-.5)*.34*rm;r=(r+(rr0-r)*rm)*strata;g=(g+(rg-g)*rm)*strata;b=(b+(rb-b)*rm)*strata;
  if(snow>0){const s=wy===4?[150,168,206]:[240,244,250];r+=(s[0]-r)*snow;g+=(s[1]-g)*snow;b+=(s[2]-b)*snow}
  /* lumière venant du haut-gauche + ombre portée */
  let lum=1+Math.max(-.46,Math.min(.5,(dx+dy)*17));
  {const over=hm[k-14*S-14]-h-.045;if(over>0)lum*=1-Math.min(.38,over*5)}
  lum*=1+grain*.14;
  r*=lum*(lum>1?1.05:.96);g*=lum;b*=lum*(lum>1?.94:1.1);
  const w=wd[k];
  if(w<0){const deep=sm(0,26,-w),W0=B.water,rip=(vn(i/11,y/4)-.5)*26+(vn(i/3,y/2)>.8?14:0),sh=w>-3.5?1:0;
   r=W0[0]*(1.45-deep*.75)+rip*.7;g=W0[1]*(1.4-deep*.7)+rip;b=W0[2]*(1.32-deep*.55)+rip;if(sh){r=r*.4+215*.6;g=g*.4+232*.6;b=b*.4+232*.6}}
  else if(w<8){const s=1-w/8,sand=wy===3?[206,214,224]:wy===4?[82,88,124]:[190,164,112];r+=(sand[0]-r)*s;g+=(sand[1]-g)*s;b+=(sand[2]-b)*s}
  const p=dp[k]+(vn(i/13,y/13)-.5)*7;
  if(p<19&&w>=0){const e=1-sm(11,19,p),dirt=wy===3?[176,170,166]:wy===4?[124,118,150]:wy===2?[196,152,100]:[170,136,92],rut=Math.abs(p-6)<2?.86:1,sp=1+grain*.34+(vn(i/5,y/5)-.5)*.2;
   r+=(dirt[0]*sp*rut-r)*e;g+=(dirt[1]*sp*rut-g)*e;b+=(dirt[2]*sp*rut-b)*e}
  const q=(j*W+i)*4;D[q]=r;D[q+1]=g;D[q+2]=b;D[q+3]=255}}
 x2.putImageData(img,0,0);c.drawImage(cvs,0,top)}
/* végétation et constructions, petites et nombreuses */
function buildScene(){
 const R=seeded(91),o={},items=[];
 const spr=(n,f)=>[1,2,3,4].map(s=>canvas(96,96,c=>f(c,seeded(s*77+n))));
 const leaf=cols=>(c,R)=>{shadow(c,62,72,30,13,.5);canopy(c,R,46,48,27,25,cols,260)};
 const conif=(cols,snow)=>(c,R)=>{shadow(c,62,80,24,9,.5);c.fillStyle='#3a2716';c.fillRect(45,70,6,12);for(let i=0;i<5;i++){const y=74-i*13,w=26-i*4.2;for(const[dx,col]of[[-1,cols[1]],[1,cols[0]]]){c.fillStyle=col;c.beginPath();c.moveTo(48,y-24);for(let k=0;k<=4;k++)c.lineTo(48+dx*w*k/4,y+(k%2?-4:2)+R()*3);c.lineTo(48,y+3);c.fill()}if(snow){c.fillStyle='#e9f1fa';c.beginPath();c.moveTo(48,y-24);c.lineTo(48-w*.7,y-4);c.lineTo(48-w*.3,y-9);c.lineTo(48,y-5);c.lineTo(48+w*.25,y-11);c.fill()}}};
 const arts={
  oak:spr(1,leaf(['#22361a','#38531f','#5b7528','#99a23e'])),
  orchard:spr(2,(c,R)=>{leaf(['#1f3b16','#35591d','#587d28','#8ea73c'])(c,R);for(let i=0;i<11;i++){const x=30+R()*32,y=34+R()*28;ball(c,x,y,2.6,2.6,'#ffb89a','#c3302a','#64100c')}}),
  deep:spr(3,leaf(['#0d1f1a','#16342a','#28503a','#4d7248'])),
  autumn:spr(4,leaf(['#4a2810','#7c4418','#ad6a22','#d79c3a'])),
  pine:spr(5,conif(['#10291f','#285040'])),
  frost:spr(6,conif(['#142b34','#34596a'],true)),
  night:spr(7,conif(['#070f22','#1d3352'])),
  olive:spr(8,leaf(['#3a4422','#58662f','#7f8a46','#b3b46c'])),
  palm:[1,2,3].map(s=>ART.palm(s*9)),
  rock:spr(9,(c,R)=>{shadow(c,60,66,32,13,.45);for(const[x,y,r]of[[40,56,19],[62,62,13],[52,66,9]]){const pts=[];for(let i=0;i<7;i++){const a=i*.9,d=r*(.75+R()*.4);pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.75])}c.fillStyle='#565048';c.beginPath();pts.forEach(p=>c.lineTo(...p));c.fill();c.fillStyle='#aaa292';c.beginPath();c.moveTo(x-r*.15,y-r*.3);for(const p of pts.slice(3,7))c.lineTo(...p);c.fill()}}),
  house:spr(10,(c,R)=>{const roof=[['#c4653c','#8a3a22'],['#8a8f9a','#565b66'],['#a9844a','#735628'],['#b5543a','#7a2c1e']][R()*4|0];shadow(c,62,66,42,20,.5);
    c.save();c.translate(46,48);c.rotate((R()-.5)*.5);c.fillStyle='#d9c6a0';c.fillRect(-26,6,52,18);c.fillStyle='#b39d76';c.fillRect(12,6,14,18);
    for(const[pts,col]of[[[[-30,8],[-20,-18],[20,-18],[30,8]],roof[1]],[[[-30,8],[-20,-18],[20,-18],[12,-4],[-22,-4]],roof[0]]]){c.fillStyle=col;c.beginPath();pts.forEach(p=>c.lineTo(...p));c.fill()}
    c.strokeStyle='#0004';c.lineWidth=1;for(let y=-14;y<8;y+=4){c.beginPath();c.moveTo(-26-(y+14)*.2,y);c.lineTo(26+(y+14)*.2,y);c.stroke()}
    c.fillStyle='#53351c';c.fillRect(-6,13,8,11);c.fillStyle='#ffd878';c.fillRect(-20,11,7,7);c.fillRect(9,11,7,7);c.fillStyle='#4a3626';c.fillRect(10,-24,7,11);c.restore()}),
  crystal:spr(11,(c,R)=>{const q=c.createRadialGradient(48,62,2,48,62,40);q.addColorStop(0,'#79d8ff99');q.addColorStop(1,'#79d8ff00');c.fillStyle=q;c.fillRect(8,22,80,80);for(const[x,h,w,l]of[[36,26,7,-.3],[50,44,9,.05],[64,30,7,.32]]){c.save();c.translate(x,72);c.rotate(l);for(const[d,col]of[[-1,'#cdefff'],[1,'#3e6fb8']]){c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(d*w,0);c.lineTo(d*w,-h*.75);c.lineTo(0,-h);c.fill()}c.restore()}})
 };
 const MIXES=[[['orchard',4],['oak',5],['autumn',1],['rock',1]],[['deep',6],['pine',5],['oak',1],['rock',1]],[['olive',5],['palm',3],['rock',3]],[['frost',9],['rock',1]],[['night',11],['rock',1],['crystal',.7]]];
 const SIZE={house:46,rock:30,palm:66,crystal:44};
 const add=(x,y,type,size)=>{if(heightAt(x,y,o)>.7&&type!=='rock')return false;if(o.wd<9||o.dp<size*.36+27)return false;items.push({x,y,s:size,img:arts[type][R()*arts[type].length|0]});return true};
 /* villages avec champs */
 const fields=[],busyAt=(x,y,r)=>[...fields].some(f=>Math.hypot(f.x-x,f.y-y)<f.r+r);
 for(let y=H-330,n=0;y>200;y-=560+R()*260,n++){const w=worldAt(y),side=pathPx(y)>MW/2?1:-1,x=MW/2-side*(MW*.3),yy=y+R()*60;if(w===4||heightAt(x,yy,o)>.66||o.wd<55||o.dp<80)continue;
  if(w<2)for(const[dx,dy]of[[0,74],[-14,-68]])fields.push({x:x+dx,y:yy+dy,r:40,rot:(R()-.5)*.6,c:[['#a98c3e','#d2b65c'],['#5d7a2c','#86a13c'],['#77592f','#96743f']][R()*3|0]});
  for(const[dx,dy]of[[-24,-16],[22,-2],[-8,26],[32,30]])add(x+dx,yy+dy,'house',SIZE.house*(.9+R()*.2));fields.push({x,y:yy+5,r:48})}
 for(let y=20;y<H+40;y+=13)for(let x=-6;x<MW+12;x+=16){const xx=x+R()*14,yy=y+R()*11,w=worldAt(yy),mix=MIXES[w],forest=tfbm(xx/95+70,yy/95+13);
  if(forest<(w===1?.43:w===2?.57:w===3?.56:.5)&&R()>.025)continue;let t=R()*mix.reduce((s,m)=>s+m[1],0),type=mix[0][0];for(const[n,p]of mix)if((t-=p)<=0){type=n;break}
  const size=(SIZE[type]||36)*(.75+R()*.5);if(!busyAt(xx,yy,size*.3))add(xx,yy,type,size)}
 items.sort((a,b)=>a.y-b.y);scene={items,fields:fields.filter(f=>f.c)};
}
function paintTile(cv2,top){
 const d=Math.min(2,devicePixelRatio||1),h=Math.min(TILE,H-top);cv2.width=MW*d;cv2.height=h*d;const c=cv2.getContext('2d');c.scale(d,d);c.translate(0,-top);const bot=top+h;
 terrain(c,top,h);
 for(const f of scene.fields){if(f.y<top-60||f.y>bot+60)continue;c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.fillStyle='#0004';c.fillRect(-34,-25,72,56);c.fillStyle=f.c[0];c.fillRect(-36,-28,72,56);c.strokeStyle=f.c[1];c.lineWidth=2.4;for(let i=-32;i<36;i+=6){c.beginPath();c.moveTo(i,-26);c.lineTo(i,26);c.stroke()}c.strokeStyle='#5a3f22';c.lineWidth=1.2;c.strokeRect(-36,-28,72,56);c.restore()}
 /* ponts de pierre */
 for(let w=0;w<5;w++){let y=riverY(MW/2,w);for(let i=0;i<4;i++)y=riverY(pathPx(y),w);if(y<top-90||y>bot+90)continue;
  c.save();c.translate(pathPx(y),y);c.rotate(Math.atan((pathPx(y-20)-pathPx(y+20))/40));c.fillStyle='#0007';c.fillRect(-18,-24,48,60);c.fillStyle='#8d857a';c.fillRect(-23,-32,46,64);
  for(let j=-32;j<32;j+=8)for(let i=-18;i<18;i+=12){c.fillStyle=['#b3aa9b','#a49b8c','#bdb5a6'][Math.abs(i+j)%3];c.fillRect(i+((j/8)&1)*5,j+1,10,6)}
  for(const s of[-23,18]){c.fillStyle='#6d665c';c.fillRect(s,-36,6,72);c.fillStyle='#d3ccbd';c.fillRect(s,-36,2,72);for(const p of[-36,30])ball(c,s+3,p+3,6,6,'#e6dfd0','#9a9285','#4a453d')}c.restore()}
 for(const o of scene.items){if(o.y<top-20||o.y-o.s>bot)continue;c.drawImage(o.img,o.x-o.s/2,o.y-o.s*.82,o.s,o.s)}
 /* la nuit : lanternes le long de la route */
 {const lim=boundY(4);if(top<lim)for(let y=Math.max(top-30,60);y<Math.min(bot+30,lim);y+=1){if(y%150)continue;const x=pathPx(y)+(y%300?30:-30),q=c.createRadialGradient(x,y,1,x,y,34);q.addColorStop(0,'#ffd98add');q.addColorStop(.2,'#ffb34a66');q.addColorStop(1,'#ffb34a00');c.fillStyle=q;c.fillRect(x-34,y-34,68,68);c.fillStyle='#2a1c10';c.fillRect(x-1.5,y,3,13);ball(c,x,y,3.5,4.5,'#fff6c8','#ffc24a','#8a4a10')}}
}
/* blason de victoire */
const crestImg=canvas(320,260,c=>{c.scale(2,2);
 const gold=(y0,y1)=>{const q=c.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#fff0b0');q.addColorStop(.45,'#d9ac3c');q.addColorStop(.55,'#a97a18');q.addColorStop(1,'#f0cc66');return q};
 for(const d of[-1,1])for(let i=0;i<10;i++){const t=i/9,a=1.75-t*1.9,x=80+d*Math.cos(a)*58,y=66+Math.sin(a)*52;
  for(const s of[-1,1]){c.save();c.translate(x,y);c.rotate(d*(-a*.9+1.2)+s*.6);c.fillStyle=gold(-10,10);c.strokeStyle='#5c400a';c.lineWidth=.8;c.beginPath();c.ellipse(0,-7,3.4,8.5,0,0,7);c.fill();c.stroke();c.restore()}}
 const shield=k=>{c.beginPath();c.moveTo(80-40*k,66-40*k);c.quadraticCurveTo(80,66-50*k,80+40*k,66-40*k);c.bezierCurveTo(80+43*k,66+12*k,80+24*k,66+38*k,80,66+54*k);c.bezierCurveTo(80-24*k,66+38*k,80-43*k,66+12*k,80-40*k,66-40*k);c.closePath()};
 c.save();c.shadowColor='#000b';c.shadowBlur=14;c.shadowOffsetY=6;shield(1);c.fillStyle=gold(16,120);c.fill();c.restore();
 const red=c.createRadialGradient(66,44,4,80,68,62);red.addColorStop(0,'#d8564a');red.addColorStop(.6,'#8e1c16');red.addColorStop(1,'#430705');shield(.83);c.fillStyle=red;c.fill();c.strokeStyle='#4a3006';c.lineWidth=2;c.stroke();
 c.save();shield(.83);c.clip();c.fillStyle='#ffffff1f';c.beginPath();c.ellipse(62,30,46,26,-.4,0,7);c.fill();c.restore();
 c.save();c.translate(80,66);c.shadowColor='#000a';c.shadowBlur=8;c.shadowOffsetY=4;fruit(c,0,54);c.restore();
 c.fillStyle=gold(2,26);c.strokeStyle='#5c400a';c.lineWidth=1.2;c.beginPath();c.moveTo(58,24);c.lineTo(54,6);c.lineTo(68,15);c.lineTo(80,1);c.lineTo(92,15);c.lineTo(106,6);c.lineTo(102,24);c.quadraticCurveTo(80,18,58,24);c.fill();c.stroke();
 for(const[x,y]of[[54,6],[80,2],[106,6]])ball(c,x,y,3.4,3.4,'#fff6d0','#e0b040','#6a4a08')}).toDataURL();
const CREST=`<img class="crest" src="${crestImg}" alt="">`;
const FLAG='<svg class="flag" viewBox="0 0 40 56" width="40" height="56" aria-hidden="true"><path d="M8 54V4" stroke="#3a2a16" stroke-width="4" stroke-linecap="round"/><path d="M8 54V4" stroke="#d9b45a" stroke-width="2" stroke-linecap="round"/><path class="cloth" d="M10 7C20 2 26 13 38 9L32 19L38 29C26 33 20 22 10 27Z" fill="#a8231c" stroke="#f0cd72" stroke-width="1.5"/><circle cx="8" cy="4" r="3.5" fill="#f6d77e"/></svg>';
let tileWatch,tileQueue=[],tileBusy=false;
/* une tuile à la fois, la plus proche de l'écran d'abord */
function pump(){if(tileBusy)return;tileBusy=true;setTimeout(()=>{const sc=$('scroll'),mid=sc.scrollTop+sc.clientHeight/2;let best=-1,bd=1e12;tileQueue=tileQueue.filter(t=>t.isConnected&&t.dataset.want);tileQueue.forEach((t,i)=>{const d=Math.abs(+t.dataset.top+TILE/2-mid);if(d<bd){bd=d;best=i}});
 if(best>=0){const t=tileQueue.splice(best,1)[0];paintTile(t,+t.dataset.top);t.dataset.on=1;t.classList.add('on')}tileBusy=false;if(tileQueue.length)pump()},8)}
function drawMap(){
 const root=$('path');root.style.height=H+'px';const w=root.clientWidth||Math.min(500,innerWidth);if(!scene||w!==MW){MW=w;buildScene()}
 tileWatch&&tileWatch.disconnect();root.innerHTML='';
 tileWatch=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target;if(e.isIntersecting){t.dataset.want=1;if(!t.dataset.on){tileQueue.push(t);pump()}}else{delete t.dataset.want;if(t.dataset.on){t.width=t.height=0;delete t.dataset.on;t.classList.remove('on')}}}),{root:$('scroll'),rootMargin:'900px 0px'});
 for(let top=0;top<H;top+=TILE){const t=document.createElement('canvas');t.className='tile';t.width=t.height=0;t.dataset.top=top;t.style.top=top+'px';t.style.height=Math.min(TILE,H-top)+'px';root.append(t);tileWatch.observe(t)}
 let html='';
 for(let k=0;k<5;k++){html+=`<div class="sign" style="top:${k===0?H-78:nodeY(k*20)+34}px"><small>Chapitre ${['I','II','III','IV','V'][k]}</small>${WORLDS[k][0]}</div>`}
 for(let i=0;i<TOTAL;i++){const l=i+1,n=save.stars[l]||0,cls=l>save.level?'lock':l===save.level?'cur':n?'done':'';html+=`<button class="node ${cls}${l%20===0?' boss':''}" data-l="${l}" style="left:${nodeX(i)}%;top:${nodeY(i)}px" aria-label="Niveau ${l}"><span>${l}</span>${n?'<i>'+'★'.repeat(n)+'</i>':''}${cls==='cur'?FLAG:''}</button>`}
 root.insertAdjacentHTML('beforeend',html);$('total').textContent='★ '+Object.values(save.stars).reduce((a,b)=>a+b,0);
}
function openMap(){gen++;busy=false;parts=[];floats=[];show('home');drawMap();giftState();$('scroll').scrollTop=nodeY(save.level-1)-innerHeight*.55}
$('path').onclick=e=>{const b=e.target.closest('.node');if(!b)return;wake();const l=+b.dataset.l;if(l>save.level){beep(160,.12,'square',.04);return}preview(l)};
$('help').onclick=()=>{if(busy)return;modal('Les bonus',0,'<canvas id="demo" width="640" height="520" style="width:100%"></canvas>','J\'ai compris',()=>{},false);$('quit').style.display='none';
 const c=$('demo').getContext('2d');[['h','4 en ligne','vide une rangée'],['b','Forme en L ou T','explosion autour'],['r','5 en ligne','aspire une sorte de fruit']].forEach(([s,a,d],i)=>{c.save();c.translate(80,85+i*170);c.fillStyle='#5a3214';c.beginPath();c.roundRect?c.roundRect(-70,-70,140,140,24):c.rect(-70,-70,140,140);c.fill();piece(c,{t:0,s},128,500);c.restore();c.fillStyle='#f3e7c6';c.font='700 40px Fredoka,system-ui';c.fillText(a,175,75+i*170);c.font='500 32px Fredoka,system-ui';c.fillText(d,175,122+i*170)})};
$('back').onclick=()=>{if(!busy)openMap()};

/* ---------- cadeau du jour ---------- */
const REWARDS=[{ham:1},{mix:1},{extra:1},{ham:2},{mix:2},{extra:1,ham:1},{ham:3,mix:3,extra:2}],RNAME={ham:'harpon',mix:'tourbillon',extra:'joker +5 coups'};
const dayKey=(shift=0)=>{const d=new Date();d.setDate(d.getDate()+shift);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const listing=r=>Object.entries(r).map(([k,n])=>`${n} ${k==='extra'&&n>1?'jokers +5 coups':RNAME[k]+(n>1&&k!=='extra'?'s':'')}`).join('<br>');
function paintChest(c,open){c.clearRect(0,0,128,128);shadow(c,64,108,52,12);const box=(x,y,w,h,a,b)=>{const q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(x,y,w,h)};
 if(open){const q=c.createRadialGradient(64,58,4,64,58,58);q.addColorStop(0,'#fff8b0');q.addColorStop(1,'#ffd83a00');c.fillStyle=q;c.fillRect(0,0,128,128)}
 const lift=open?22:0;c.fillStyle='#8a5326';c.beginPath();c.moveTo(16,62-lift);c.bezierCurveTo(16,22-lift,112,22-lift,112,62-lift);c.fill();box(16,62,96,44,'#a96a32','#5a3212');box(16,58-lift,96,9,'#ffe39a','#b07c18');for(const x of[26,94])box(x,(open?62:38),8,open?44:68,'#ffdd80','#8a5c08');box(52,58,24,26,'#ffe9a8','#b07c18');box(61,66,6,12,'#4a2c08','#4a2c08')}
function giftState(){const ready=save.day!==dayKey();$('gift').classList.toggle('ready',ready);paintChest($('gift').firstChild.getContext('2d'),false)}
function openGift(){
 if(save.day===dayKey()){modal('Cadeau du jour',0,`Déjà récupéré. Reviens demain !<br><br>En réserve : ${save.inv.ham} harpons, ${save.inv.mix} tourbillons, ${save.inv.extra} jokers.`,'OK',()=>{},false);$('quit').style.display='none';return}
 const streak=save.day===dayKey(-1)?save.streak+1:1,r=REWARDS[(streak-1)%7];
 modal('Cadeau du jour',0,`<canvas id="chest" width="128" height="128" style="width:130px"></canvas><br>Jour ${(streak-1)%7+1} sur 7`,'Ouvrir le coffre',()=>{
  save.day=dayKey();save.streak=streak;for(const k in r)save.inv[k]+=r[k];persist();jingle([523,659,784,1047,1319]);party();giftState();
  modal('Bravo !',0,`<canvas id="chest" width="128" height="128" style="width:130px"></canvas><br><b>${listing(r)}</b>`,'Super !',()=>{},false);$('quit').style.display='none';paintChest($('chest').getContext('2d'),true)},false);
 $('quit').style.display='none';paintChest($('chest').getContext('2d'),false);
}
$('gift').onclick=()=>{wake();openGift()};

/* ---------- entrées ---------- */
let down=null;
const cell=e=>{const r=cv.getBoundingClientRect(),m=r.width*.022,s=r.width*.956;return[Math.floor((e.clientX-r.left-m)/s*N),Math.floor((e.clientY-r.top-m)/s*N)]};
cv.onpointerdown=async e=>{
 if(busy||!goal)return;const c=cell(e);if(!at(...c))return;idle=performance.now();hint=null;
 if(arm){if(at(...c).chest)return;arm=false;hammer--;save.inv.ham=Math.min(save.inv.ham,hammer);persist();busy=true;const my=gen;shake=8;tone(120,.25,'square',.09,.5);await destroy(new Set([c+'']),new Set(),1);await fall();await cascade([]);if(my===gen)await endTurn();return}
 if(sel&&Math.abs(sel[0]-c[0])+Math.abs(sel[1]-c[1])===1){const a=sel;sel=null;play(a,c);return}
 sel=c;down={c,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);
};
cv.onpointermove=e=>{if(!down||busy)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.max(Math.abs(dx),Math.abs(dy))<cv.clientWidth/N*.35)return;const a=down.c,b=Math.abs(dx)>Math.abs(dy)?[a[0]+Math.sign(dx),a[1]]:[a[0],a[1]+Math.sign(dy)];down=null;sel=null;play(a,b)};
cv.onpointerup=cv.onpointercancel=()=>down=null;
$('ham').onclick=()=>{if(busy||!hammer)return;arm=!arm;sel=null;$('msg').textContent=arm?'Touche la case à casser.':'';hud()};
$('mix').onclick=async()=>{if(busy||!mix)return;mix--;save.inv.mix=Math.min(save.inv.mix,mix);persist();busy=true;sel=null;arm=false;const my=gen;hud();await shuffle();if(my===gen)busy=false};
$('redo').onclick=()=>{if(!busy)start(level)};

/* ---------- rendu ---------- */
function party(){for(let i=0;i<170;i++)conf.push({x:Math.random()*innerWidth,y:-Math.random()*innerHeight*.7,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,a:Math.random()*7,c:COL[i%6],l:1})}
let last=0;
let glints=[],nextGlint=0,gk;
function glint(c,p,t){gk=gk||document.createElement('canvas');const S=Math.ceil(C*2);if(gk.width!==S)gk.width=gk.height=S;const x=gk.getContext('2d');
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,S,S);x.translate(S/2,S/2);x.scale(2,2);fruit(x,p.t,C*.95);
 x.globalCompositeOperation='source-in';const o=-C+2*C*t,gr=x.createLinearGradient(o-C*.25,o-C*.25,o+C*.25,o+C*.25);gr.addColorStop(0,'#fff0');gr.addColorStop(.5,'#fff8');gr.addColorStop(1,'#fff0');x.fillStyle=gr;x.fillRect(-C,-C,2*C,2*C);
 c.globalCompositeOperation='lighter';c.drawImage(gk,-C/2,-C/2,C,C);c.globalCompositeOperation='source-over';
 const a=Math.sin(t*Math.PI),r=C*.16*a,sx=-C*.18,sy=-C*.2;c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const q=i*.785,d=i%2?r*.22:r;c.lineTo(sx+Math.cos(q)*d,sy+Math.sin(q)*d)}c.fill()}
function draw(now){
 requestAnimationFrame(draw);const k=Math.min(3,(now-last)/16.7)||1;last=now;
 if(fx.width!==innerWidth||fx.height!==innerHeight){fx.width=innerWidth;fx.height=innerHeight}
 f.clearRect(0,0,fx.width,fx.height);for(const q of conf){q.x+=q.vx*k;q.y+=q.vy*k;q.a+=.1*k;f.save();f.translate(q.x,q.y);f.rotate(q.a);f.fillStyle=q.c;f.fillRect(-5,-3,10,6*Math.abs(Math.cos(q.a*2))+1);f.restore()}conf=conf.filter(q=>q.y<fx.height);
 const on=goal&&$('game').classList.contains('on');
 for(const q of flyers){q.l+=.028*k;const e=Math.max(0,q.l),t=e*e*(3-2*e),x=q.x0+(q.x1-q.x0)*t,y=q.y0+(q.y1-q.y0)*t-Math.sin(t*Math.PI)*90,s=q.s*(1.1-.5*t);if(q.l>0&&q.l<1)f.drawImage(sprites[q.t],x-s/2,y-s/2,s,s)}flyers=flyers.filter(q=>q.l<1);
 if(!on)return;paintBg(now,k);
 const room=innerHeight-$('wrap').offsetTop-90,max=Math.max(260,Math.min(500,innerWidth,room));if($('wrap').style.width!==max+'px')$('wrap').style.width=max+'px';
 const s=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1));if(s&&s!==W){W=cv.width=cv.height=s;C=W/N}
 g.clearRect(0,0,W,W);g.save();if(shake>.3){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=Math.pow(.85,k)}
 const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
 paintBoard();g.drawImage(boardCv,0,0);g.save();g.translate(W*.022,W*.022);g.scale(.956,.956);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!hole[y][x]&&moss[y][x]){g.save();rr(x*C+2,y*C+2,C-4,C-4,C*.18);g.clip();g.fillStyle=moss[y][x]>1?'#2c5214':'#5f8f26';g.fillRect(x*C,y*C,C,C);for(let i=0;i<70;i++){g.fillStyle=['#8fc23c99','#1f3d0c99','#c2dc6a88'][i%3];g.beginPath();g.arc(x*C+C*hash(i,x+y*8),y*C+C*hash(x+y*8,i+3),C*(.02+hash(i,i)*.035),0,7);g.fill()}g.restore()}
 if(!busy&&!hint&&now-idle>4500)hint=findMove();
 if(!busy&&now>nextGlint){nextGlint=now+1800;const l=grid.flat().filter(p=>p&&p.t>=0&&!p.s&&!p.ice&&!p.crate);if(l.length)glints.push({p:l[rnd(l.length)],t0:now})}
 glints=glints.filter(q=>now-q.t0<700);
 for(const q of splats){q.l-=.022*k;const R=seeded(q.seed);g.globalAlpha=Math.max(0,q.l)*.55;g.fillStyle=q.c;g.beginPath();for(let i=0;i<9;i++){const a=R()*7,d=C*(.1+R()*.45),r=C*(.03+R()*.1)*(i?1:2.2),x=q.x*C+(i?Math.cos(a)*d:0),y=q.y*C+(i?Math.sin(a)*d:0);g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.fill()}g.globalAlpha=1;
 g.save();g.beginPath();g.rect(-C*.2,-C*.2,W+C*.4,W+C*.4);g.clip();
 for(const row of grid)for(const p of row){if(!p)continue;
  p.vx+=(p.x-p.vx)*Math.min(1,.3*k);const dy=p.y-p.vy;
  if(Math.abs(dy)>.02){p.v=Math.min(.5,p.v+.04*k);p.vy+=Math.sign(dy)*Math.min(Math.abs(dy),dy<0?Math.max(p.v,-dy*.3):p.v*k)}else{if(p.v>.15)p.sq=1;p.vy=p.y;p.v=0}
  p.sq=(p.sq||0)*Math.pow(.82,k);
  if(p.dead)p.sc*=Math.pow(.78,k);else p.sc+=(1-p.sc)*.2*k;
  const isSel=sel&&sel[0]===p.x&&sel[1]===p.y,isHint=hint&&hint.some(c=>c[0]===p.x&&c[1]===p.y);
  g.save();g.translate((p.vx+.5)*C,(p.vy+.5)*C);
  if(isSel){g.fillStyle='#fff6';rr(-C/2,-C/2,C,C,C*.22);g.fill()}
  const sc=p.sc*(isSel?1.12+Math.sin(now/120)*.05:isHint?1+Math.sin(now/130)*.11:1),sq=Math.sin(p.sq*3)*.14;g.scale(sc*(1+sq),sc*(1-sq));
  if(isHint)g.rotate(Math.sin(now/110)*.12);
  piece(g,p,C,now);if(p.ice)frost(g,C);else{const q=glints.find(q=>q.p===p);if(q&&!p.s&&p.t>=0&&!p.dead)glint(g,p,Math.max(0,Math.min(1,(now-q.t0)/700)))}g.restore()}
 g.restore();
 g.globalCompositeOperation='lighter';
 for(const b of beams){b.l-=.05*k;const t=C*.7*Math.max(0,b.l);g.globalAlpha=Math.max(0,b.l);for(const[m,col]of[[1,'#ffe14d'],[.45,'#fff']]){g.fillStyle=col;const o=(b.i+.5)*C-t*m/2;b.h?g.fillRect(0,o,W,t*m):g.fillRect(o,0,t*m,W)}}
 for(const r of rings){r.l-=.045*k;g.globalAlpha=Math.max(0,r.l);g.strokeStyle='#fff';g.lineWidth=C*.18*Math.max(0,r.l);g.beginPath();g.arc(r.x*C,r.y*C,C*r.r*Math.max(0,1-r.l),0,7);g.stroke()}
 g.globalCompositeOperation='source-over';
 for(const q of halves){q.l-=.03*k;q.vy+=.006*k;q.x+=q.vx*k;q.y+=q.vy*k;g.globalAlpha=Math.max(0,Math.min(1,q.l*1.8));
  for(const d of[-1,1]){g.save();g.translate(q.x*C,q.y*C);g.rotate(q.a);g.translate(d*(1-q.l)*C*.5,0);g.rotate(d*(1-q.l)*1.8);g.beginPath();g.rect(d<0?-C:0,-C,C,2*C);g.clip();g.rotate(-q.a);fruit(g,q.t,C*.95);g.restore()}}
 for(const q of parts){q.x+=q.vx*k;q.y+=q.vy*k;q.vy+=.005*k;q.l-=.028*k;g.globalAlpha=Math.max(0,q.l);g.fillStyle=q.c;const r=C*q.r*Math.max(0,q.l)*(q.star?2:1);g.beginPath();if(q.star){for(let i=0;i<8;i++){const a=i*.785+q.l*3,d=i%2?r*.35:r;g.lineTo(q.x*C+Math.cos(a)*d,q.y*C+Math.sin(a)*d)}}else g.arc(q.x*C,q.y*C,r,0,7);g.fill()}
 for(const t of floats){t.y-=.018*k;t.l-=.02*k;g.globalAlpha=Math.max(0,Math.min(1,t.l*2));g.font=`700 ${C*.48}px Fredoka,system-ui`;g.textAlign='center';g.lineWidth=C*.11;g.lineJoin='round';g.strokeStyle='#4a1f5c';g.strokeText(t.t,t.x*C,t.y*C);g.fillStyle='#fff';g.fillText(t.t,t.x*C,t.y*C)}
 g.globalAlpha=1;g.restore();g.restore();
 halves=halves.filter(q=>q.l>0);splats=splats.filter(q=>q.l>0);parts=parts.filter(q=>q.l>0);floats=floats.filter(q=>q.l>0);beams=beams.filter(q=>q.l>0);rings=rings.filter(q=>q.l>0);
}
function boot(d){sndLabel();openMap();if(d&&d.level&&d.level<=save.level)start(d.level);else if(save.day!==dayKey())openGift();requestAnimationFrame(draw)}
window.claude?.hot?.snapshot?.(()=>({level:$('game').classList.contains('on')?level:0}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
