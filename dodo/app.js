{
const $=i=>document.getElementById(i),au=$('au'),FIN=75; // secondes de fin douce, comme dans son.js
const BRUITS=[
 ['chut','Chhh, chhh','<path d="M8 10h12a4 4 0 1 0-4-4M4 16h20a4.5 4.5 0 1 1-4.5 4.5M8 22h6"/>'],
 ['coeur','Battement de cœur','<path d="M16 26C6 19 4 14 6 10s7-4 10 1c3-5 8-5 10-1s0 9-10 16Z"/>'],
 ['ventre','Dans le ventre','<circle cx="16" cy="16" r="12"/><circle cx="17" cy="12" r="3.5"/><path d="M13 17c-3 4 1 7 5 6s5-4 3-6"/>'],
 ['pluie','Pluie','<path d="M9 17a5 5 0 0 1 0-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 1 9M10 22l-1 4M16 21l-1 4M22 22l-1 4"/>'],
 ['vagues','Vagues','<path d="M3 12c4-5 7-5 9 0s5 5 8 0 6-4 9 0M3 21c4-5 7-5 9 0s5 5 8 0 6-4 9 0"/>'],
 ['doux','Souffle doux','<path d="M5 9h22M8 14h16M5 19h22M11 24h10"/>']];
const note='<path d="M12 23V8l12-3v15"/><circle cx="9" cy="23" r="3.5"/><circle cx="21" cy="20" r="3.5"/>';
const AIRS=[['etoile','Ah ! vous dirai-je, maman',note],['lune','Au clair de la lune',note],['jacques','Frère Jacques',note],['brahms','Berceuse de Brahms',note]];
const TOUS=[...BRUITS,...AIRS],MIN=[15,30,45,60];
const RITUEL=['Baisser les lumières et éteindre les écrans','Bain tiède ou petite toilette','Couche propre et turbulette','Tétée ou biberon, au calme','Un câlin et la berceuse','La poser sur le dos, somnolente mais encore éveillée'];

const jour=()=>{const d=new Date(Date.now()-5*36e5);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}; // la nuit appartient à la veille jusqu'à 5 h
const S={son:'chut',min:30,lum:35,jour:'',fait:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('hdodo'))||{})}catch(e){}
if(!TOUS.some(s=>s[0]===S.son))S.son='chut';if(!MIN.includes(S.min))S.min=30;if(!Array.isArray(S.fait))S.fait=[];
const garder=()=>{try{localStorage.setItem('hdodo',JSON.stringify(S))}catch(e){}};
const nom=()=>TOUS.find(s=>s[0]===S.son)[1];

// --- lecteur : repos | attente | boucle | fin
let mode='repos',arret=0,pret=null,w=null,mot='',essai=0;
function ouvrier(){if(w)w.terminate();w=new Worker('son.js');
 w.onmessage=e=>{const u=b=>URL.createObjectURL(new Blob([b],{type:'audio/wav'}));if(pret)for(const x of[pret.boucle,pret.fin])URL.revokeObjectURL(x);
  pret={nom:e.data.nom,boucle:u(e.data.boucle),fin:u(e.data.fin)};if(mode==='attente'&&pret.nom===S.son)boucle()};
 w.onerror=()=>{if(mode==='attente'){mode='repos';mot='Le son n’a pas pu se préparer. Recharge l’appli.';dessin()}}}
const fabrique=()=>{ouvrier();w.postMessage(S.son)};
function lancer(){mot='';arret=Date.now()+S.min*6e4;if(pret?.nom===S.son)return boucle();mode='attente';silence();if(!w)fabrique();dessin()}
// Pendant la préparation, un silence garde l'autorisation de jouer donnée par le doigt (iPhone)
function silence(){au.loop=true;au.src=muet;au.play().catch(()=>{})}
const muet=(()=>{const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt());t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
function jouer(src,loop,m){mode=m;const k=++essai;au.loop=loop;au.src=src;
 au.play().then(()=>{if('mediaSession'in navigator&&window.MediaMetadata){navigator.mediaSession.metadata=new MediaMetadata({title:nom(),artist:'Houdhoud Dodo',artwork:[{src:new URL('icones/512.png',location.href).href,sizes:'512x512',type:'image/png'}]})}})
 .catch(()=>{if(k===essai&&mode!=='repos'){stop('Touche encore le bouton pour lancer le son.')}});dessin()}
const boucle=()=>jouer(pret.boucle,true,'boucle');
function stop(m=''){mode='repos';essai++;au.pause();mot=m;dessin()}
function pas(){if(mode==='boucle'&&Date.now()>=arret-FIN*1e3)jouer(pret.fin,false,'fin');dessin()}
au.ontimeupdate=()=>{if(mode==='boucle')pas()};
au.onended=()=>{if(mode==='fin')stop('Chut… elle dort peut-être.')};
// Un appel ou une autre appli a coupé le son
au.onpause=()=>{if(mode==='boucle'||(mode==='fin'&&!au.ended)){const k=essai;setTimeout(()=>{if(k===essai&&au.paused&&mode!=='repos'&&!au.ended)stop()},400)}};
if('mediaSession'in navigator)for(const[a,f]of[['play',()=>lancer()],['pause',()=>stop()],['stop',()=>stop()]])try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}

// --- affichage
$('bruits').innerHTML=BRUITS.map(carte).join('');$('airs').innerHTML=AIRS.map(carte).join('');
function carte([id,n,p]){return`<button data-son="${id}"><svg viewBox="0 0 32 32" aria-hidden="true">${p}</svg>${n}</button>`}
$('min').innerHTML=MIN.map(m=>`<button data-min="${m}">${m} min</button>`).join('');
function dessin(){const on=mode!=='repos',r=Math.max(0,Math.ceil((arret-Date.now())/6e4));
 const t=mode==='attente'?'Le son se prépare…':mode==='fin'?'Le son s’éteint doucement…':on?`${nom()}, encore ${r} min`:mot||`${nom()}, ${S.min} min`;
 for(const i of['etat','vet'])if($(i).textContent!==t)$(i).textContent=t;
 document.body.classList.toggle('joue',on);$('jouer').setAttribute('aria-label',on?'Arrêter le son':'Lancer le son');$('ico').setAttribute('d',on?'M7 6h10v12H7z':'M8 5v14l11-7z');
 for(const b of document.querySelectorAll('[data-son]'))b.setAttribute('aria-pressed',b.dataset.son===S.son);
 for(const b of document.querySelectorAll('[data-min]'))b.setAttribute('aria-pressed',+b.dataset.min===S.min)}
$('jouer').onclick=()=>mode==='repos'?lancer():stop();
document.addEventListener('click',e=>{const s=e.target.closest('[data-son]'),m=e.target.closest('[data-min]');
 if(s){const change=S.son!==s.dataset.son;if(!change&&mode!=='repos')return;S.son=s.dataset.son;garder();if(change)fabrique();lancer()} // toucher un son le fait entendre tout de suite
 if(m){S.min=+m.dataset.min;garder();mot='';if(mode==='fin')lancer();else{arret=Date.now()+S.min*6e4;dessin()}}});
setInterval(pas,1000);

// --- rituel, remis à zéro chaque soir
function rituel(){if(S.jour!==jour()){S.jour=jour();S.fait=[]}
 $('rituel').innerHTML=RITUEL.map((t,i)=>`<li><label><input type="checkbox" id="r${i}" ${S.fait.includes(i)?'checked':''}><span>${t}</span></label></li>`).join('')}
$('rituel').onchange=e=>{if(S.jour!==jour()){const i=+e.target.id.slice(1),c=e.target.checked;rituel();$('r'+i).checked=c}S.fait=RITUEL.map((_,i)=>i).filter(i=>$('r'+i).checked);garder()};

// --- veilleuse
let verrou=null,cache=0;
const eveil=async()=>{try{const v=await navigator.wakeLock.request('screen');if($('veille').hidden)v.release();else verrou=v}catch(e){}};
const lueur=()=>$('lueur').style.opacity=(S.lum/100)**1.4;
const montrer=()=>{$('vcmd').classList.remove('off');clearTimeout(cache);cache=setTimeout(()=>$('vcmd').classList.add('off'),6000)};
$('lum').value=S.lum;lueur();
$('lum').oninput=()=>{S.lum=+$('lum').value;lueur();garder();montrer()};
function eteindre(){$('veille').hidden=true;document.body.style.overflow='';clearTimeout(cache);verrou?.release().catch(()=>{});verrou=null;$('vl').focus()}
$('vl').onclick=()=>{$('veille').hidden=false;document.body.style.overflow='hidden';montrer();eveil();$('vx').focus()};
$('vx').onclick=eteindre;
$('veille').onclick=e=>{if(e.target.closest('#vcmd'))return montrer();if($('vcmd').classList.contains('off'))montrer();else{clearTimeout(cache);$('vcmd').classList.add('off')}};
document.addEventListener('keydown',e=>{if($('veille').hidden)return;if(e.key==='Escape')eteindre();else{montrer();if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('vx')?$('lum'):$('vx')).focus()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!$('veille').hidden)eveil();if(S.jour!==jour())rituel();pas()});

rituel();dessin();fabrique();
if('serviceWorker'in navigator&&location.protocol==='https:'&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
