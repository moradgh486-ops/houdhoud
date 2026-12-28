{
const $=(s,r=document)=>r.querySelector(s), app=$('#app'), nav=$('#nav'), over=$('#over');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n), rnd=a=>a[Math.random()*a.length|0];
const dayKey=(d=new Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tx=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return r*.3+g*.59+b*.11>142?'#221200':'#ffffff'};
const L=Object.fromEntries(D.letters.map(l=>[l.c,l])), SOLO='ادذرزو', TA='ـ';

/* ---------- état et sauvegarde ---------- */
const S={track:'',goal:40,lat:true,fx:true,all:false,exp:true,pho:true,suite:true,done:{},m:{},days:{},best:0,sur:{},pos:{}};
// La même base sert à deux applis : Houdhoud (apprendre) et Houdhoud Coran (écouter), choisie par config.js.
const COR=!!(window.HOUD&&HOUD.coran),KEY=COR?'houdhoud-coran-1':'houdhoud-1'; let cloud=null, timer;
const merge=o=>{if(!o)return;
  for(const k in o.done||{})S.done[k]=Math.max(S.done[k]||0,o.done[k]);
  for(const k in o.m||{})if(!S.m[k]||o.m[k].d>S.m[k].d)S.m[k]=o.m[k];
  for(const k in o.days||{})S.days[k]=Math.max(S.days[k]||0,o.days[k]);
  Object.assign(S.sur,o.sur);for(const k in o.pos||{})if(!S.pos[k]||o.pos[k].at>S.pos[k].at)S.pos[k]=o.pos[k];S.best=Math.max(S.best,o.best||0)};
const prefs=o=>{for(const k of['track','goal','lat','fx','all','exp','pho','suite'])if(o&&o[k]!==undefined)S[k]=o[k]};
try{const o=JSON.parse(localStorage.getItem(KEY));prefs(o);merge(o);if(COR){S.track='cor';if(!o){const v=JSON.parse(localStorage.getItem('houdhoud-1'));if(v)merge({sur:v.sur,pos:v.pos})}}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  clearTimeout(timer);if(cloud)timer=setTimeout(()=>cloud.set({json:JSON.stringify(S)}).catch(()=>{}),1500)}
(async()=>{try{const c=window.claude;if(!c||!c.use)return;
  const[u,db]=await Promise.all([c.use('user'),c.use('db')]);if(!u||!db)return;
  const id=await u.id();if(!id)return;const doc=db.doc('data/users/'+id+'/progression');
  const s=await doc.get();if(!s.exists&&s.metadata&&s.metadata.fromCache)return;
  if(s.exists){const o=JSON.parse(s.data().json);const fresh=!S.track;merge(o);if(fresh)prefs(o);if(fresh&&S.track&&!run){over.hidden=true;go()}}
  cloud=doc;save();if(!run&&over.hidden)go()}catch(e){}})();
const xp=()=>Object.values(S.days).reduce((a,b)=>a+b,0);
function streak(){const d=new Date;let n=0;if(!S.days[dayKey(d)])d.setDate(d.getDate()-1);while(S.days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
const STEP=[0,1,2,4,8,16,40];
function learn(key,ok){if(!key)return;const m=S.m[key]||{b:0,d:0};m.b=ok?Math.min(6,m.b+1):0;m.d=Date.now()+STEP[m.b]*864e5;S.m[key]=m}

/* ---------- sons ---------- */
const packs={}, A=new Audio();
const load=p=>packs[p]||(packs[p]=fetch('audio/'+p+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{packs[p]=null;return{}}));
let want=0;
async function say(p,k,slow){const n=++want;const d=await load(p);if(n!==want)return;
  if(d[k]){A.src='data:audio/mpeg;base64,'+d[k];A.playbackRate=slow?.62:1;A.play().catch(()=>{});return}
  if(p!=='versets'&&window.speechSynthesis){const v=speechSynthesis.getVoices().find(v=>/^ar/i.test(v.lang));if(v){const u=new SpeechSynthesisUtterance(k);u.voice=v;u.lang=v.lang;u.rate=slow?.5:.8;speechSynthesis.cancel();speechSynthesis.speak(u)}}}
const F=new Audio();let finF=null;const muet=()=>{F.onended=F.onerror=null;F.pause();if(finF){const f=finF;finF=null;f()}};
const hush=()=>{muet();want++;A.pause();A.defaultPlaybackRate=1};
let ac;function notes(fs,d=.11,type='triangle',vol=.13){if(!S.fx||(run&&run.calm))return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
  fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d*2.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d*2.4)})}catch(e){}}
const fxOk=()=>notes([587,880]), fxNo=()=>notes([220,175],.13,'sine'), fxWin=()=>notes([294,311,370,392,440,587],.12);

/* ---------- dessins ---------- */
const ic=(d,f)=>`<svg viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={snd:ic('<path d="M4 9.5v5h3.5L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11"/>'),x:ic('<path d="M5 5l14 14M19 5L5 19"/>'),
 path:ic('<path d="M6 20c8 0 12-3 8-7s-7-5 3-9"/><circle cx="6" cy="20" r="1.500"/><circle cx="17" cy="4" r="1.500"/>'),abc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9c0 6 3 7 9 7s9-1 9-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="21" r="2" fill="currentColor"/></svg>',
 game:ic('<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500v.01M17.500 14v.01"/>'),book:ic('<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>'),play:ic('<path d="M8 5l11 7-11 7z"/>',1),pause:ic('<path d="M8 5v14M16 5v14" stroke-width="4"/>'),prev:ic('<path d="M18 6l-8 6 8 6zM6 6v12"/>'),next:ic('<path d="M6 6l8 6-8 6zM18 6v12"/>'),me:ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
 lock:ic('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 018 0v3"/>'),pen:ic('<path d="M4 20l1.500-5L16 4.500l3.500 3.500L9 18.500z"/>')};
const pic=n=>!n?'':n[0]==='#'?`<span class="num">${n.slice(1)}</span>`:n[0]==='@'?`<span class="sq" style="background:${n.slice(1)}"></span>`:`<svg class="pic" viewBox="0 0 32 32" aria-hidden="true">${D.pics[n]||''}</svg>`;
const star8=(f,s)=>`<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="${f}" stroke="${s||'none'}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"><path d="M-33-33H33V33H-33zM0-46.700L46.700 0 0 46.700-46.700 0z"/></g></svg>`;
const star5=f=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.700 7.200.800-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z" fill="${f}"/></svg>`;
// Houdhoud, la huppe
function bird(mood){const e={joie:'<path d="M68 82q7-9 14 0" fill="none" stroke="#1d1a22" stroke-width="5" stroke-linecap="round"/>',triste:'<circle cx="75" cy="82" r="7" fill="#1d1a22"/><path d="M64 70l18 5" stroke="#8d3d12" stroke-width="4" stroke-linecap="round"/>'}[mood]||'<circle cx="75" cy="80" r="9" fill="#1d1a22"/><circle cx="72" cy="77" r="3" fill="#fff"/>';
 const up=mood==='joie', crest=[-62,-36,-10,16,42].map((a,i)=>`<g transform="rotate(${mood==='triste'?a*.35+42:a} 96 78)"><path d="M96 78C80 52 82 28 96 12c14 16 16 40 0 66z" fill="${i%2?'#f79a4a':'#ee7f2d'}"/><path d="M87 27C88 21 91 17 96 12c5 5 8 9 9 15q-9 5-18 0z" fill="#1d1a22"/><path d="M86 33q10 6 20 0" stroke="#fff" stroke-width="3" fill="none"/></g>`).join('');
 return `<svg class="bird" viewBox="0 0 200 200" aria-hidden="true"><path d="M138 142l50 26-12 16-52-22z" fill="#1d1a22"/><path d="M158 153l-10 18M176 162l-9 18" stroke="#fff" stroke-width="6"/>${crest}<path d="M96 52c-24 0-38 16-38 36 0 14-2 26-2 40 0 30 22 48 50 48 32 0 48-22 44-50-4-26-22-34-24-48-2-16-14-26-30-26z" fill="#f28a3a"/><path d="M58 112c-2 40 14 64 48 64 12 0 22-3 30-9-30 2-62-12-78-55z" fill="#ffd9ae"/>
 <g transform="${up?'rotate(-58 100 118)':''}"><path d="M98 106c26-10 56 6 64 46-30 14-62-2-64-46z" fill="#1d1a22"/><path d="M107 128q24-2 42-10M115 142q22 0 42-8M130 154q14 0 31-6" stroke="#fff" stroke-width="6" fill="none"/></g>
 <path d="M61 84C40 84 22 92 10 110c18-8 34-8 52-10z" fill="#3a2a22"/><path d="M61 84c-21 0-39 8-51 26 16-12 32-16 51-18z" fill="#6b4c3b"/>${e}<circle cx="84" cy="98" r="7" fill="#ff6f61" opacity=".7"/><path d="M96 174v14M116 174v14M88 190h16M108 190h16" stroke="#6b4c3b" stroke-width="6" stroke-linecap="round"/></svg>`}
// Décor de chaque monde (cadre 800x200)
function scene(i,co){const m=(p,c='#fff')=>`color-mix(in srgb,${co} ${p}%,${c})`, w=(y,h,p,c)=>{let d=`M0 ${y}`;for(let x=0;x<800;x+=100)d+=`q25-${h} 50 0t50 0`;return `<path d="${d}V200H0z" fill="${m(p,c)}"/>`};
 const sun=(x,y,r,c='#ffe27a')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, hill=(p,c,d)=>`<path d="${d}" fill="${m(p,c)}"/>`;
 const boat=(x,y,s,n)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62-12Q-58 26 0 26T62-12Q40 6 0 6T-62-12z" fill="#fff4dc"/><path d="M-56 4Q-46 26 0 26T56 4Q36 16 0 16T-56 4z" fill="#c8452f"/>${[...Array(n)].map((_,k)=>`<circle cx="${(k-(n-1)/2)*26}" cy="${n===1?46:-20}" r="10" fill="#ffd23f"/>`).join('')}</g>`;
 const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0Q4-50-4-96h9Q14-50 8 0z" fill="#7a4a23"/>${[-80,-40,0,40,80].map((a,k)=>`<path transform="rotate(${a} 0-96)" d="M0-96q-16-24 0-58 16 34 0 58z" fill="${k%2?'#2fb872':'#17794a'}"/>`).join('')}<circle cx="-7" cy="-90" r="6" fill="#d9822b"/><circle cx="8" cy="-88" r="6" fill="#b5601a"/></g>`;
 const dome=(x,h,wd,c)=>`<path d="M${x} 200V${200-h}h${wd}V200z" fill="${c}"/><path d="M${x} ${200-h}q0-${wd*.7} ${wd/2}-${wd*.85}q${wd/2} ${wd*.15} ${wd/2} ${wd*.85}z" fill="#ffd23f"/><path d="M${x+wd*.3} 200v-${h*.45}q${wd*.2}-${wd*.35} ${wd*.4} 0V200z" fill="#0b3c4f"/>`;
 const T=[
 ()=>sun(650,60,34)+w(120,14,75)+boat(400,112,.8,2)+boat(590,122,.95,3)+w(150,16,80,'#003')+boat(170,118,1.05,1),
 ()=>sun(130,56,30)+hill(60,'#fff','M0 130Q200 70 420 126T800 96V200H0z')+palm(250,166,.9)+palm(560,164,1)+palm(630,172,.7)+`<ellipse cx="400" cy="172" rx="150" ry="20" fill="#7fe0f5"/><path d="M340 164q0-34 20-34 12 0 10 12l10 20q30-14 44 4-20 14-60 8z" fill="#fff"/><path d="M372 138l14 4-14 4z" fill="#e8871e"/>`+hill(78,'#021','M0 178Q200 150 400 184T800 172V200H0z'),
 ()=>sun(400,70,40,'#fff')+w(116,18,70)+`<path d="M250 40v88q0 28 26 28t26-26" fill="none" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/>`+w(150,18,86,'#002')+`<path d="M520 158q30-32 74 0-44 30-74 0l-22-18v36z" fill="#ff8a5c"/><circle cx="574" cy="154" r="4" fill="#123"/>`,
 ()=>sun(620,66,44,'#fff1b8')+hill(62,'#fff','M0 140Q180 60 380 130T800 90V200H0z')+hill(84,'#fff','M0 172Q240 90 470 160T800 140V200H0z')+`<path d="M210 126q-6-34 14-38 8 24 18 2 18 4 14 36zM256 96q10-30 18-34 14 2 8 12-10 4-14 32zM212 126v26M222 126v26M242 126v26M252 126v26" fill="#7a4212" stroke="#7a4212" stroke-width="5"/>`+hill(88,'#410','M0 190Q260 140 520 188T800 178V200H0z'),
 ()=>sun(160,64,38)+w(104,20,62)+w(130,22,80)+w(156,20,55)+`<path d="M560 176q0-60 60-60t60 60z" fill="#ffd23f"/><path d="M590 176q0-60 30-60t30 60z" fill="#fff"/><path d="M620 116v78" stroke="#7a2b40" stroke-width="5"/>`+hill(30,'#ffe9b0','M0 184Q300 160 800 182V200H0z'),
 ()=>sun(640,52,26,'#fff')+hill(58,'#fff','M0 200L150 70 260 150 400 40 560 160 680 90 800 170V200z')+`<path d="M400 40l-34 28 20-2 14 14 16-14 22 4zM150 70l-24 22 16-2 12 10 24-6z" fill="#fff"/>`+hill(82,'#003','M0 200Q160 120 330 180T640 160 800 186V200z'),
 ()=>[0,1,2,3].map(k=>{const x=k*200,c=['#ffd23f','#22a7a0','#ffffff','#e8871e'][k];return `<rect x="${x+14}" y="70" width="172" height="130" fill="${m(60,'#200')}"/>`+[0,1,2,3,4].map(j=>`<path d="M${x+j*40} 40h40v44a20 20 0 01-40 0z" fill="${j%2?'#fff4dc':c}"/>`).join('')+`<path d="M${x+40} 200q0-54 30-54t30 54zM${x+110} 200q0-38 26-38t26 38z" fill="${c}"/><path d="M${x+58} 146l12-22 12 22zM${x+124} 162l12-20 12 20z" fill="#7a2413"/>`}).join(''),
 ()=>sun(400,60,46,'#fff1b8')+`<path d="M0 200V130h90v-24h70v40h110v-34h80v28h130v-40h90v30h100v-24h130V200z" fill="${m(60)}"/>`+dome(120,70,80,'#fff4dc')+dome(350,96,104,'#ffffff')+dome(610,64,76,'#fff4dc')+`<path d="M258 200V60h34v140z" fill="#fff4dc"/><path d="M252 60l23-34 23 34z" fill="#c8452f"/>`,
 ()=>{let s='';for(let x=0;x<=800;x+=100)for(let y=0;y<=200;y+=100)s+=`<g transform="translate(${x} ${y})"><path d="M-26-26h52v52h-52zM0-37L37 0 0 37-37 0z" fill="${m((x+y)/100%2?55:75)}"/><path d="M-10-10h20v20h-20zM0-14L14 0 0 14-14 0z" fill="#ffd23f"/></g><path d="M${x+50} ${y+36}l14 14-14 14-14-14z" fill="${m(80,'#001')}"/>`;return s}];
 return `<svg class="scene" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${T[Math.min(i,8)]()}</svg>`}

// Petits décors posés le long du chemin, deux par monde (cadre 100x100)
function motif(sc,k){const g='#ffd23f',cr='#fff4dc',r='#c8452f',M=[
 [`<path d="M12 48Q15 78 50 78T88 48Q70 60 50 60T12 48z" fill="${cr}"/><path d="M15 58Q22 80 50 80T85 58Q70 70 50 70T15 58z" fill="${r}"/><path d="M50 60V14l26 34H50z" fill="#fff"/><path d="M45 60V24L26 48h19z" fill="${g}"/>`,
  `<path d="M50 24v52M34 36h32M22 58q4 24 28 24t28-24" fill="none" stroke="${cr}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="18" r="8" fill="none" stroke="${cr}" stroke-width="6"/>`],
 [`<path d="M46 88Q56 60 48 36h8q8 26 2 52z" fill="#7a4a23"/>${[-82,-42,0,42,82].map((q,i)=>`<path transform="rotate(${q} 52 38)" d="M52 38Q40 20 52 0q12 20 0 38z" fill="${i%2?'#2fb872':'#17794a'}"/>`).join('')}<circle cx="46" cy="42" r="5" fill="#d9822b"/><circle cx="58" cy="43" r="5" fill="#b5601a"/>`,
  `<ellipse cx="50" cy="82" rx="38" ry="8" fill="#7fe0f5"/><path d="M34 82V34M50 82V22M64 82V42" stroke="#17794a" stroke-width="5" stroke-linecap="round"/><path d="M34 40V24M50 28V12M64 48V32" stroke="#7a4212" stroke-width="10" stroke-linecap="round"/>`],
 [`<path d="M24 50q26-30 56 0-30 30-56 0L8 34v32z" fill="#ff8a5c"/><path d="M46 36q8 14 0 28" stroke="${cr}" stroke-width="5" fill="none"/><circle cx="66" cy="46" r="4" fill="#123"/>`,
  `<path d="M50 88Q40 60 50 44T46 12M50 66q18-6 20-24M48 54q-18-4-20-22" fill="none" stroke="#ff8fb0" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="24" r="6" fill="#fff" opacity=".6"/><circle cx="72" cy="10" r="4" fill="#fff" opacity=".6"/>`],
 [`<path d="M50 18L90 82H10z" fill="${cr}"/><path d="M50 18L62 82H38z" fill="${r}"/><path d="M50 50L58 82H42z" fill="#5a2410"/><path d="M50 18V6l14 5-14 5" fill="${g}" stroke="${g}" stroke-width="2"/>`,
  `<path d="M50 88V20M50 62H30V42M50 52h20V32" fill="none" stroke="#1f8a56" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="12" r="6" fill="#ff8fb0"/>`],
 [`<path d="M50 84Q8 62 16 34 24 14 50 14t34 20Q92 62 50 84z" fill="${cr}"/><path d="M50 82V18M48 82L28 24M52 82L72 24M46 80L18 42M54 80L82 42" stroke="#e58a6d" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M12 48Q16 14 50 14t38 34z" fill="${g}"/><path d="M36 48q0-34 14-34t14 34z" fill="#fff"/><path d="M50 14v72" stroke="#7a2b40" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="86" rx="28" ry="5" fill="#ffe9b0"/>`],
 [`<path d="M8 84L44 22 62 52 70 40 94 84z" fill="#fff" opacity=".45"/><path d="M44 22L30 46l9-3 6 8 7-8 6 2z" fill="#fff"/>`,
  `<path d="M26 68a16 16 0 010-32 22 22 0 0142-6 19 19 0 016 38z" fill="#fff" opacity=".85"/>`],
 [`<path d="M50 6v12M38 18h24l8 14H30zM30 32h40l-8 40H38zM38 72h24l4 10H34z" fill="${g}" stroke="${g}" stroke-width="3" stroke-linejoin="round"/><path d="M40 38h20l-4 28H44z" fill="#fff6cf"/><path d="M50 62q-8-8 0-20 8 12 0 20z" fill="#ff7b2e"/>`,
  `<path d="M38 14h24v10q0 8 12 16 14 26-10 46H36Q12 66 26 40q12-8 12-16z" fill="#22a7a0"/><path d="M21 56q8-8 15 0t14 0 14 0 15 0" fill="none" stroke="${cr}" stroke-width="5"/><path d="M34 14h32" stroke="${cr}" stroke-width="7" stroke-linecap="round"/>`],
 [`<path d="M22 86V52h56v34z" fill="${cr}"/><path d="M22 52q0-26 28-36 28 10 28 36z" fill="${g}"/><path d="M42 86V72q8-12 16 0v14z" fill="#0b3c4f"/><path d="M50 16V6" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M66 74A34 34 0 1158 18a27 27 0 108 56z" fill="${g}"/><path d="M74 30l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/>`],
 [`<path d="M24 24h52v52H24zM50 13l37 37-37 37-37-37z" fill="${g}"/><path d="M36 36h28v28H36zM50 30l20 20-20 20-20-20z" fill="#22a7a0"/><circle cx="50" cy="50" r="7" fill="#fff"/>`,
  `<path d="M24 24h52v52H24zM50 13l37 37-37 37-37-37z" fill="#fff"/><path d="M36 36h28v28H36zM50 30l20 20-20 20-20-20z" fill="${r}"/><circle cx="50" cy="50" r="7" fill="${g}"/>`]];
 return M[Math.min(sc,8)][k%2]}
// Chemin qui relie les étapes : or pour ce qui est fait, pointillé clair pour la suite
function sentier(){app.querySelectorAll('.steps').forEach(z=>{const N=[...z.querySelectorAll('.node')];if(!N.length)return;const P=N.map(n=>[parseFloat(n.style.getPropertyValue('--x')),n.offsetTop+46]);
 const seg=i=>{const[a,b]=P[i],[c,d]=P[i+1],m=(d-b)/2;return`M${a} ${b}C${a} ${b+m} ${c} ${d-m} ${c} ${d}`};let s='',dec='',k=0;
 for(let i=0;i<P.length-1;i++){const f=N[i].dataset.d&&(N[i+1].dataset.d||N[i+1].classList.contains('now'));s+=`<path d="${seg(i)}" class="${f?'fait':''}"/>`}
 P.forEach(([x,y],i)=>{if(N[i].classList.contains('now')||Math.abs(x)<25)return;const t=74;dec+=`<svg x="${(x>0?-122:122)-t/2}" y="${y-t/2+(i%2?10:-8)}" width="${t}" height="${t}" viewBox="0 0 100 100">${motif(+z.dataset.sc,k++)}</svg>`});
 let e=z.querySelector('.sentier');if(!e){z.insertAdjacentHTML('afterbegin','<svg class="sentier" aria-hidden="true"></svg>');e=z.querySelector('.sentier')}e.innerHTML=s+dec})}

/* ---------- parcours ---------- */
function chunk(a,n){const k=Math.ceil(a.length/n),o=[];let i=0;for(let j=0;j<k;j++){const s=Math.ceil((a.length-i)/(k-j));o.push(a.slice(i,i+s));i+=s}return o}
function worlds(t=S.track||'msa'){const T=D.tracks[t];
 const a=D.worlds.map((w,i)=>{const ls=D.letters.filter(l=>l.w===i),n=[];
  chunk(ls,3).forEach((c,j)=>n.push({id:`w${i}-l${j}`,k:'let',ls:c.map(l=>l.c),lab:'Lettres',g:c.map(l=>l.c).join(' ')}));
  n.push({id:`w${i}-c`,k:'con',c:w.k,lab:'Lecture',g:D.concepts[w.k].ex[0][0]});
  chunk(T.words[i],5).forEach((c,j)=>n.push({id:`${t}-w${i}-m${j}`,k:'mots',ws:c,lab:'Mots',p:(c.find(x=>x.i)||{}).i,g:c[0].a}));
  n.push({id:`${t}-w${i}-d`,k:'defi',lab:'Défi',p:'trophy'});return{...w,i,n,words:T.words[i],sc:i}});
 T.extra.forEach((e,j)=>{const i=8+j,n=[],p=`${t}-x${j}`;
  if(e.k)n.push({id:p+'-c',k:'con',c:e.k,lab:'Signes',g:'ٱ'});
  chunk(e.words,5).forEach((c,q)=>n.push({id:p+'-m'+q,k:'mots',ws:c,lab:e.words[0].i[0]==='#'?'Chiffres':'Mots',p:(c.find(x=>x.i)||{}).i,g:c[0].a}));
  if(e.phrases)chunk(e.phrases,4).forEach((c,q)=>n.push({id:p+'-p'+q,k:'phr',ps:c,lab:'Phrases',p:'speech-balloon'}));
  if(e.verses)e.verses.forEach((c,q)=>n.push({id:p+'-v'+q,k:'vers',vs:c,lab:'Sourate '+c[0].split(':')[0],g:c[0]===c.at(-1)?c[0]:c[0].split(':')[1]+'–'+c.at(-1).split(':')[1]}));
  n.push({id:p+'-d',k:'defi',lab:'Défi',p:'trophy'});a.push({...e,i,n,sc:t==='cor'?8:[3,7,4,1][j]})});
 return a}
const flat=()=>worlds().flatMap(w=>w.n.map(n=>({...n,w})));
const next=()=>flat().find(n=>!S.done[n.id]);
const knownL=()=>{const o=[];flat().forEach(n=>{if(n.k==='let'&&S.done[n.id])o.push(...n.ls)});return o};
const allWords=()=>['msa','cor'].flatMap(t=>[...D.tracks[t].words.flat(),...D.tracks[t].extra.flatMap(e=>e.words)]);
const knownW=()=>{const o=[];flat().forEach(n=>{if(n.k==='mots'&&S.done[n.id])o.push(...n.ws)});return o};

/* ---------- fabrique d'exercices (objets simples) ---------- */
const uniq=(a,f)=>{const s=new Set;return a.filter(x=>!s.has(f(x))&&s.add(f(x)))};
function wrongL(c,pool,n){const fam={'ب':'تثني','ت':'بثن','ث':'تبش','ن':'بتث','ي':'بتن','ج':'حخ','ح':'جخ','خ':'حج','د':'ذر','ذ':'دز','ر':'زدو','ز':'رذ','س':'شص','ش':'سث','ص':'ضسط','ض':'صظ','ط':'ظص','ظ':'طض','ع':'غح','غ':'عخ','ف':'قغ','ق':'فغ','و':'رم','ل':'اك','ك':'ل','ا':'ل','م':'هو','ه':'مة'}[c]||'';
 const p=uniq(pool.filter(x=>x!==c),x=>x);return shuf(shuf(p).sort((a,b)=>fam.includes(b)-fam.includes(a)).slice(0,n))}
// à l'oreille, on n'oppose pas des sons que la voix de synthèse distingue mal
const NEAR=['حهخ','سصث','دضذ','تطث','ظذزضث','قك','عاء','غرخ'], clear=(c,p)=>{const o=[...new Set(p)].filter(x=>x!==c&&!NEAR.some(g=>g.includes(c)&&g.includes(x)));return o.length>1?o:p};
const qL={
 son:(c,p)=>({k:'pick',key:'l:'+c,q:'Quelle lettre entends-tu ?',au:['lettres',L[c].v],o:shuf([c,...wrongL(c,clear(c,p),3)]).map(x=>({ar:x,ok:x===c})),r:`${c} : ${L[c].n}`}),
 nom:(c,p)=>({k:'pick',key:'l:'+c,q:'Comment s’appelle cette lettre ?',ar:c,o:shuf([c,...wrongL(c,p,3)]).map(x=>({t:`${L[x].n}, « ${L[x].t} »`,ok:x===c})),r:`${L[c].n}. ${L[c].s}`,rau:['lettres',L[c].v]}),
 forme:(c,p)=>{const f=SOLO.includes(c)?[TA+c]:[c+TA,TA+c+TA,TA+c],s=rnd(f);return{k:'pick',key:'l:'+c,q:'Quelle lettre se cache dans cette forme ?',ar:s,o:shuf([c,...wrongL(c,p,3)]).map(x=>({ar:x,ok:x===c})),r:`C’est ${L[c].n}, ${s[0]!==TA?'au début':s.endsWith(TA)?'au milieu':'à la fin'} d’un mot.`,rau:['lettres',L[c].v]}}};
const V3=[['َ','a'],['ِ','i'],['ُ','ou']], V6=[['َا','â'],['ِي','î'],['ُو','oû']];
function qSyl(c,long){const v=long?[...V6]:V3, lat=L[c].t, g=rnd(v),o=(long?shuf([g,...pick([...V3,...V6].filter(x=>x!==g),3)]):shuf(v));
 return Math.random()<.5?{k:'pick',key:'l:'+c,q:'Lis cette syllabe',ar:c+g[0],o:o.map(x=>({t:lat+x[1],ok:x===g})),r:`${c+g[0]} se lit « ${lat+g[1]} »`,rau:['syllabes',c+g[0]]}
 :{k:'pick',key:'l:'+c,q:'Quelle syllabe entends-tu ?',au:['syllabes',c+g[0]],o:o.filter(x=>x===g||!long||[...V3,...V6].indexOf(x)%3!==[...V3,...V6].indexOf(g)%3).map(x=>({ar:c+x[0],ok:x===g})),r:`${c+g[0]} se lit « ${lat+g[1]} »`}}
// deux sens trop proches (« Allah » / « d’Allah », « jour » / « journée ») ne sont jamais proposés ensemble
const mots=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-zœ]+/).filter(w=>w.length>3||w==='dis');
const close=(a,b)=>{const A=mots(a),B=mots(b);return A.some(x=>B.some(y=>x.startsWith(y)||y.startsWith(x)))};
const same=(x,y)=>x.f===y.f||x.a===y.a||close(x.f,y.f);
const others=(x,pool,n)=>pick(uniq(pool.filter(y=>!same(x,y)),y=>y.f),n);
const rw=x=>`${x.a} : ${x.f}`+(x.t&&S.lat?` (${x.t})`:'');
const qW={
 ecoute:(x,p)=>{const o=shuf([x,...others(x,p,3)]),im=o.every(y=>y.i);return{k:'pick',key:'m:'+x.a,q:'Que veut dire ce mot ?',au:['mots',x.a],o:o.map(y=>({t:y.f,p:im?y.i:'',ok:y===x})),r:rw(x)}},
 lis:(x,p)=>({k:'pick',key:'m:'+x.a,q:'Lis ce mot. Que veut-il dire ?',ar:x.a,o:shuf([x,...others(x,p,3)]).map(y=>({t:y.f,ok:y===x})),r:rw(x),rau:['mots',x.a]}),
 trouve:(x,p)=>({k:'pick',key:'m:'+x.a,q:`Où est écrit « ${x.f} » ?`,p:x.i,o:shuf([x,...others(x,p,3)]).map(y=>({ar:y.a,ok:y===x})),r:rw(x),rau:['mots',x.a]}),
 forge:x=>x.a.includes(' ')?{k:'order',key:'m:'+x.a,q:'Remets les mots dans l’ordre',f:x.f,ws:x.a.split(' '),au:['mots',x.a],r:rw(x)}:{k:'build',key:'m:'+x.a,f:x.f,p:x.i,a:x.a,r:rw(x)}};
const qP=x=>({k:'order',key:'m:'+x.a,q:'Écoute, puis remets la phrase dans l’ordre',f:x.f,ws:x.a.split(' '),au:['mots',x.a],r:rw(x)});
const phrQ=(x,p)=>({k:'pick',key:'m:'+x.a,q:'Que veut dire cette phrase ?',ar:x.a,au:['mots',x.a],o:shuf([x,...others(x,p,2)]).map(y=>({t:y.f,ok:y===x})),r:rw(x)});
const vObj=r=>({r,...D.verses[r]});
const qV={
 ordre:r=>{const v=vObj(r);return{k:'order',qr:1,key:'v:'+r,q:'Écoute, puis remets le verset dans l’ordre',ws:v.a.split(' '),au:['versets',r],r:v.a}},
 sens:(r,all)=>{const v=vObj(r),w=v.a.split(' '),ok=v.g.map((g,i)=>i).filter(i=>v.g[i][0]!=='(');const i=rnd(ok),g=v.g[i];const pool=uniq(all.flatMap(q=>D.verses[q].g).filter(x=>x!==g&&x[0]!=='('&&!close(x,g)),x=>x.toLowerCase());
  return{k:'pick',qr:1,key:'v:'+r,q:'Que veut dire ce mot ?',ar:w[i],o:shuf([g,...pick(pool,3)]).map(t=>({t,ok:t===g})),r:`${w[i]} : ${g}`}},
 quel:(r,all)=>({k:'pick',qr:1,key:'v:'+r,q:'Quel verset entends-tu ?',au:['versets',r],o:shuf([r,...pick(all.filter(x=>x!==r&&D.verses[x].a!==D.verses[r].a),2)]).map(x=>({ar:D.verses[x].a,ok:x===r})),r:D.verses[r].a})};
const pairsL=cs=>({k:'pairs',q:'Associe chaque lettre à son nom',ps:cs.map(c=>[c,L[c].n,'lettres',L[c].v])});
const pairsW=ws=>({k:'pairs',q:'Associe chaque mot à son sens',ps:uniq(ws,x=>x.f).slice(0,5).map(x=>[x.a,x.f,'mots',x.a])});
const words=ws=>ws.map(({a,f,t,i})=>({a,f,t,i}));

function steps(n){const o=[],before=[];for(const x of flat()){if(x.id===n.id)break;if(x.k==='let')before.push(...x.ls)}
 const wpool=()=>{const W=n.w.words;return W&&W.length>3?W:[...(W||[]),...allWords().filter(x=>x.i).slice(0,20)]};
 if(n.k==='let'){const c=n.ls,p=[...before,...c];
  c.forEach((x,i)=>{o.push({k:'card',l:x},{k:'trace',l:x});if(i)o.push(qL.son(x,p.slice(0,p.length-c.length+i+1)))});
  o.push(...shuf(c.flatMap(x=>[qL.son(x,p),qL.nom(x,p),qL.forme(x,p)])));
  o.push(...pick(before,2).map(x=>qL.son(x,p)));if(p.length>2)o.push(pairsL([...c,...pick(before,Math.max(0,4-c.length))]))}
 if(n.k==='con'){const C=D.concepts[n.c];o.push({k:'concept',c:n.c});const p=before.filter(x=>x!=='ا');
  if(C.mark)o.push(...pick([...p,...p,...p,...p],8).map(c=>qSyl(c,n.c==='long')));
  else if(C.q){const lab=e=>e[2].split(' : ')[0];o.push(...shuf(C.ex).map(e=>({k:'pick',qr:1,q:'Comment s’appelle ce signe ?',ar:e[0],o:shuf([e,...pick(C.ex.filter(y=>y!==e),3)]).map(y=>({t:lab(y),ok:y===e})),r:e[2]})))}
  else{const pk=e=>[C.t.includes('hamza')?'syllabes':'mots',e[0]];o.push(...shuf([...C.ex,...C.ex]).map((e,i)=>i%2?{k:'pick',q:'Comment se lit-il ?',ar:e[0],o:shuf(C.ex).map(y=>({t:y[1],ok:y===e})),r:`${e[0]} se lit « ${e[1]} ». ${e[2]}.`,rau:pk(e)}:{k:'pick',q:'Qu’entends-tu ?',au:pk(e),o:shuf(C.ex).map(y=>({ar:y[0],ok:y===e})),r:`${e[0]} se lit « ${e[1]} »`}));o.push(...pick(p,2).map(c=>qSyl(c)))}}
 if(n.k==='mots'){const W=n.ws,p=wpool();for(let i=0;i<W.length;i+=2){const g=W.slice(i,i+2);g.forEach(x=>o.push({k:'word',x:words([x])[0]}));g.forEach(x=>o.push(qW.ecoute(x,p)))}
  o.push(...shuf([...W.map(x=>qW.lis(x,p)),...pick(W,3).map(qW.forge),...pick(W,2).map(x=>qW.trouve(x,p))]),pairsW(W))}
 if(n.k==='phr'){n.ps.forEach(x=>o.push({k:'word',x:{a:x.a,f:x.f}},phrQ(x,n.w.phrases)));o.push(...shuf(n.ps).map(qP))}
 if(n.k==='vers'){const all=n.w.verses.flat();n.vs.forEach(r=>{o.push({k:'verse',r});o.push(qV.sens(r,all))});
  o.push(...n.vs.filter(r=>D.verses[r].a.includes(' ')).map(qV.ordre),...pick(n.vs,3).map(r=>qV.quel(r,all)),...pick(n.vs,2).map(r=>qV.sens(r,all)))}
 if(n.k==='defi'){const w=n.w;
  if(w.i<8){const ls=w.n.filter(x=>x.k==='let').flatMap(x=>x.ls),p=before;o.push(...pick([...ls,...ls],4).map(c=>rnd([qL.son,qL.nom,qL.forme])(c,p)),...pick(p.filter(c=>c!=='ا'),2).map(c=>qSyl(c,w.i>0)))}
  if(w.words&&w.words.length)o.push(...pick(w.words,w.i<8?5:10).map(x=>rnd([qW.ecoute,qW.lis,qW.trouve,qW.forge])(x,wpool())));
  if(w.phrases)o.push(...pick(w.phrases,8).map((x,i)=>i%2?qP(x):phrQ(x,w.phrases)));
  if(w.verses){const all=w.verses.flat();o.push(...pick(all,10).map((r,i)=>i%3===0&&D.verses[r].a.includes(' ')?qV.ordre(r):i%3===1?qV.quel(r,all):qV.sens(r,all)))}
  o.push(...(w.words&&w.words.length>3?[pairsW(shuf(w.words))]:[]))}
 return o}
const due=()=>Object.keys(S.m).filter(k=>S.m[k].d<=Date.now());
function review(){const W=allWords(),P=D.tracks.msa.extra[3].phrases,kl=knownL().length>3?knownL():D.letters.slice(0,5).map(l=>l.c),vs=Object.keys(D.verses);
 return pick(due(),14).map(k=>{const v=k.slice(2);if(k[0]==='l')return L[v]&&rnd([qL.son,qL.nom,qL.forme])(v,kl);
  if(k[0]==='v')return D.verses[v]&&qV.sens(v,vs);const x=W.find(y=>y.a===v);if(x)return rnd([qW.ecoute,qW.lis,qW.forge])(x,knownW().length>3?knownW():W.slice(0,12));const q=P.find(y=>y.a===v);return q&&qP(q)}).filter(Boolean)}

/* ---------- leçon ---------- */
let run=null, st=null;
function start(n,list){run={id:n.id,t:n.lab,co:n.w?n.w.co:'#0f9fc4',calm:n.k==='vers'||(n.w&&!!n.w.verses),q:list||steps(n),i:0,ok:0,tot:0,combo:0,t0:Date.now()};open_();draw()}
function open_(){over.hidden=false;nav.hidden=true;over.className='';over.style.setProperty('--co',run?run.co:'#0f9fc4');over.style.setProperty('--tx',tx(run?run.co:'#0f9fc4'))}
function close_(){if(quit){quit();quit=null}A.onpause=null;hush();A.onended=null;stopGame();run=null;over.hidden=true;over.innerHTML='';go()}
const sounds=(au,big)=>au?`<div class="sounds"><button class="snd ${big?'big':''}" data-au="0" aria-label="Écouter">${I.snd}</button><button class="snd slow" data-au="1" aria-label="Écouter lentement">lent</button></div>`:'';
const bar=(x='')=>`<div class="bar"><button class="x" data-close aria-label="Quitter">${I.x}</button>${x}</div>`;
const frame=(body,foot,cls='')=>{over.innerHTML=bar(`<div class="prog" role="progressbar" aria-label="Progression"><i style="width:${run.i/run.q.length*100}%"></i></div>`)+`<div class="body"><div class="in">${body}</div></div><div class="foot"><div>${foot}</div></div>`};
const btn=(t,a='',d)=>`<button class="btn" id="go" ${a} ${d?'disabled':''}>${t}</button>`;
let cur=null; // son de l'étape
function draw(){const s=run.q[run.i];if(!s)return finish();st={};cur=s.au||null;
 if(s.k==='card'){const l=L[s.l],so=SOLO.includes(s.l);cur=['lettres',l.v];
  frame(`<div class="hero"><span class="ar huge pop">${s.l}</span><h2>${l.n}</h2><p>${l.s}</p></div>${sounds(cur)}<p class="tip"><b>Pour t’en souvenir.</b> ${l.m}</p>${forms(s.l)}${so?'<p class="note">Cette lettre ne s’attache jamais à la suivante.</p>':''}`,btn('Je l’écris'))}
 if(s.k==='trace'){cur=['lettres',L[s.l].v];frame(`<h2>Trace ${L[s.l].n} avec ton doigt</h2><p>${L[s.l].d}</p><div class="pad"><canvas class="tr" id="cv" width="660" height="660" aria-label="Zone de tracé"></canvas></div><div class="row"><button class="chip" id="demo">Montre-moi</button><button class="chip" id="clr">Effacer</button></div>`,`${btn('Trace la lettre','',true)}`);tracer(s.l,run.co,()=>{const b=$('#go');if(b.disabled){b.disabled=false;b.textContent='Bien tracé, continuer';fxOk();say(...cur)}})}
 if(s.k==='concept'){const C=D.concepts[s.c];cur=null;frame(`<h2>${C.t}</h2><p>${C.p}</p><div class="ex">${C.ex.map((e,i)=>C.q?`<button data-n style="cursor:default"><span class="g qr">${e[0]}</span><span>${e[2]}</span></button>`:`<button data-ex="${i}"><span class="ar g">${e[0]}</span><span><b>${e[1]}</b><br>${e[2]}</span>${I.snd}</button>`).join('')}</div>`,btn('J’ai compris'));
  over.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>exSay(s.c,C.ex[b.dataset.ex][0]))}
 if(s.k==='word'){const x=s.x;cur=['mots',x.a];frame(`<h2>${x.t===undefined?'Nouvelle phrase':'Nouveau mot'}</h2>${pic(x.i)}<p class="ar ${x.a.length>13?'mid':'huge'} pop" style="${x.a.length>13?'':'font-size:clamp(64px,19vw,104px)'}">${x.a}</p>${S.lat&&x.t?`<p style="font-size:20px">${x.t}</p>`:''}<h2>${x.f}</h2>${sounds(cur)}`,btn('Continuer'))}
 if(s.k==='verse'){const v=vObj(s.r),w=v.a.split(' ');cur=['versets',s.r];frame(`<p>Sourate ${s.r.split(':')[0]}, verset ${s.r.split(':')[1]}</p><div class="verse">${w.map((x,i)=>`<button data-n style="cursor:default"><span class="qr">${x}</span><small>${v.g[i]}</small></button>`).join('')}</div>${sounds(cur)}<p class="note">Lis de droite à gauche. Le sens de chaque mot est écrit dessous.</p>`,btn('Continuer'))}
 if(s.k==='pick'){const long=s.qr&&s.o.some(o=>o.ar);frame(`<h2>${s.q}</h2>${s.p?pic(s.p):''}${s.ar?`<p class="${s.qr?'qr':'ar'} ${s.ar.length>9?'mid':'huge'}">${s.ar}</p>`:''}${s.au?sounds(s.au,!s.ar):''}<div class="opts ${long||s.o.some(o=>o.t&&o.t.length>34)?'one':''}">${s.o.map((o,i)=>`<button class="opt ${o.ar?(s.qr?'qr':'ar'):''}" data-o="${i}" ${o.ar&&o.ar.length>9&&!s.qr?'style="font-size:25px"':''}>${o.p?pic(o.p):''}${o.ar||`<span>${o.t}</span>`}</button>`).join('')}</div>`,btn('Vérifier','',true));
  over.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(st.end)return;st.c=+b.dataset.o;over.querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#go').disabled=false})}
 if(s.k==='build'){const parts=s.a.match(/[\u0621-\u063A\u0641-\u064A\u0671][\u064B-\u0655\u0670]*/g);st.parts=parts;st.t=shuf(parts.map((_,i)=>i));if(parts.length>1&&st.t.every((x,i)=>x===i))st.t.reverse();st.p=[];cur=['mots',s.a];
  frame(`<h2>Assemble le mot « ${s.f} »</h2>${pic(s.p)}<div class="slot" id="slot"></div>${sounds(cur)}<div class="row" id="tiles" style="direction:rtl"></div>`,btn('Vérifier','',true));build()}
 if(s.k==='order'){st.parts=s.ws;st.t=shuf(s.ws.map((_,i)=>i));if(st.t.every((x,i)=>s.ws[x]===s.ws[i]))st.t.reverse();st.p=[];st.o=1;
  frame(`<h2>${s.q}</h2>${s.f?`<p>« ${s.f} »</p>`:''}${sounds(s.au)}<div class="slot" id="slot"></div><div class="row" id="tiles" style="direction:rtl"></div>`,btn('Vérifier','',true));build(s.qr)}
 if(s.k==='pairs'){st.l=shuf(s.ps.map((_,i)=>i));st.r=shuf(st.l);st.n=0;frame(`<h2>${s.q}</h2><div class="opts">${st.l.map((a,i)=>`<button class="opt ar" data-a="${a}">${s.ps[a][0]}</button><button class="opt" data-b="${st.r[i]}">${s.ps[st.r[i]][1]}</button>`).join('')}</div>`,btn('Continuer','',true));pairs(s)}
 $('#go').onclick=()=>act(s);
 if(cur&&s.k!=='trace'&&s.k!=='build')say(...cur)}
const exSay=(c,a)=>c==='hamza'||(a in(exSay.s||{}))?say('syllabes',a):load('syllabes').then(d=>say(d[a]?'syllabes':'mots',a));
const forms=c=>{const s=SOLO.includes(c);return`<div class="forms">${[['Seule',c],['Début',s?c:c+TA],['Milieu',s?TA+c:TA+c+TA],['Fin',TA+c]].map(([t,f])=>`<div><span class="ar">${f}</span>${t}</div>`).join('')}</div>`};
function build(qr){const sl=$('#slot'),ti=$('#tiles'),c=qr?'qr':'ar';
 sl.innerHTML=st.o?st.p.map((x,i)=>`<button class="chip ${c}" data-p="${i}">${st.parts[x]}</button>`).join(''):st.p.length?`<button class="ar w pop" id="undo" aria-label="Retirer la dernière lettre">${st.p.map(x=>st.parts[x]).join('')}</button>`:'<span class="note">Touche les lettres dans l’ordre, en partant de la droite</span>';
 ti.innerHTML=st.t.map(x=>`<button class="chip ${c}" data-t="${x}" ${st.p.includes(x)?'disabled':''}>${st.parts[x]}</button>`).join('');
 ti.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(st.end)return;st.p.push(+b.dataset.t);build(qr)});
 sl.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(st.end)return;st.p.splice(b.dataset.p,1);build(qr)});
 const u=$('#undo');if(u)u.onclick=()=>{if(st.end)return;st.p.pop();build(qr)};
 $('#go').disabled=st.p.length<st.parts.length}
function pairs(s){let a=null,b=null,miss=0;const clr=()=>{over.querySelectorAll('.opt').forEach(x=>x.classList.remove('bad'))};
 over.querySelectorAll('.opt').forEach(x=>x.onclick=()=>{if(x.classList.contains('good'))return;clr();
  if(x.dataset.a){a=x;const p=s.ps[x.dataset.a];say(p[2],p[3])}else b=x;
  over.querySelectorAll('.opt').forEach(y=>y.setAttribute('aria-pressed',y===a||y===b));
  if(a&&b){if(a.dataset.a===b.dataset.b){for(const y of[a,b]){y.classList.add('good');y.setAttribute('aria-pressed',false);setTimeout(()=>y.classList.add('gone'),350)}fxOk();if(++st.n===s.ps.length){run.tot++;if(miss<2)run.ok++;$('#go').disabled=false;st.end=1}}
   else{miss++;a.classList.add('bad');b.classList.add('bad');fxNo();for(const y of[a,b])y.setAttribute('aria-pressed',false)}a=b=null}})}
function act(s){if(['card','trace','concept','word','verse','pairs'].includes(s.k)||st.end){hush();run.i++;return draw()}
 let ok;if(s.k==='pick'){ok=s.o[st.c].ok;over.querySelectorAll('[data-o]').forEach((b,i)=>{b.setAttribute('aria-pressed',false);if(s.o[i].ok)b.classList.add('good');else if(i===st.c)b.classList.add('bad','shake')})}
 else ok=st.p.map(x=>st.parts[x]).join('|')===st.parts.join('|');
 st.end=1;if(!s.again){run.tot++;if(ok)run.ok++;learn(s.key,ok)}run.combo=ok?run.combo+1:0;
 if(!ok&&!s.again)run.q.push({...s,again:1});ok?fxOk():fxNo();save();
 const f=over.querySelector('.foot');f.classList.add(ok?'ok':'no');const T=ok?(run.combo>=4?`${run.combo} d’affilée !`:rnd(['Bravo !','Exact !','Bien vu !','Parfait !'])):'Pas tout à fait';
 const[h,...t]=s.r.split(' : ');f.firstElementChild.innerHTML=`<div class="fb">${run.calm?'':bird(ok?'joie':'triste')}<div><h3>${T}</h3><p>${s.qr?(t.length?`<span class="qr" style="font-size:24px">${h}</span> : ${t.join(' : ')}`:`<span class="qr" style="font-size:22px">${h}</span>`):t.length&&/[\u0600-\u06ff]/.test(h)?`<span class="ar">${h}</span> : ${t.join(' : ')}`:s.r.replace(/[\u0600-\u06ff]+( [\u0600-\u06ff]+)*/g,m=>`<span class="ar">${m}</span>`)}</p></div></div>${btn('Continuer')}`;
 $('#go').onclick=()=>act(s);$('#go').focus({preventScroll:true});const au=s.rau||cur||s.au;if(au&&(s.k!=='pick'||s.rau||!ok))setTimeout(()=>st&&st.end&&say(...au),ok?260:420)}
function finish(){const r=run,acc=r.tot?r.ok/r.tot:1,stars=acc>=.9?3:acc>=.7?2:1,g=10+r.ok*2,k=dayKey(),before=S.days[k]||0,firstDay=!before;
 S.days[k]=before+g;if(r.id&&r.id!=='rev')S.done[r.id]=Math.max(S.done[r.id]||0,stars);save();const goal=before<S.goal&&before+g>=S.goal;
 over.innerHTML=`<div class="body"><div class="in">${r.calm?`<div style="width:150px;margin:auto">${star8('#ffd23f',r.co)}</div>`:`<div style="width:200px;margin:auto">${bird('joie')}</div>`}<h1 style="font-size:40px">${r.id==='rev'?'Révision terminée':'Leçon terminée'}</h1><div class="row" style="gap:4px">${[1,2,3].map(i=>`<span class="pop" style="width:56px">${star5(i<=stars?'#f5b301':'var(--line)')}</span>`).join('')}</div><div class="stats"><div><b>+${g}</b>points</div><div><b>${Math.round(acc*100)} %</b>de réussite</div><div><b>${streak()}</b>${streak()>1?'jours de suite':'jour'}</div></div><p>${goal?'Objectif du jour atteint. À demain !':r.id==='rev'?'Ta mémoire te remercie.':'Un carreau de plus dans ta mosaïque.'}</p></div></div><div class="foot"><div>${btn('Continuer')}</div></div>`;
 if(!r.calm){fxWin();confetti()}const id=r.id;run=null;$('#go').onclick=()=>{over.hidden=true;go(id!=='rev')}}
function confetti(){const c=['#ffd23f','#0f9fc4','#e0476f','#1f9d63','#e8871e'];for(let i=0;i<44;i++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${Math.random()*100}vw;background:${rnd(c)};animation-delay:${Math.random()*.8}s;transform:rotate(45deg)`;document.body.append(e);setTimeout(()=>e.remove(),3600)}}

/* ---------- tracé : on compare l'encre au modèle ---------- */
async function tracer(ch,co,done){const cv=$('#cv'),x=cv.getContext('2d',{willReadFrequently:true}),N=660;try{await document.fonts.load('700 300px Naskh',ch)}catch(e){}
 if(!cv.isConnected)return;const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c.getContext('2d',{willReadFrequently:true})},g=mk(),ink=mk();
 let fs=400;g.font=`700 ${fs}px Naskh`;g.direction='rtl';let m=g.measureText(ch),W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;fs*=Math.min(440/W,440/H,9);g.font=`700 ${fs}px Naskh`;m=g.measureText(ch);
 g.textAlign='left';m=g.measureText(ch);const px=(N-m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2,py=(N+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;g.fillStyle='#000';g.fillText(ch,px,py);
 const mask=g.getImageData(0,0,N,N).data;let tot=0;for(let i=3;i<mask.length;i+=16)if(mask[i]>128)tot++;
 const wide=mk();wide.drawImage(g.canvas,0,0);wide.globalCompositeOperation='source-over';for(let a=0;a<12;a++)wide.drawImage(g.canvas,Math.cos(a*.5236)*30,Math.sin(a*.5236)*30);const near=wide.getImageData(0,0,N,N).data;
 const guide=mk();guide.drawImage(g.canvas,0,0);guide.globalCompositeOperation='source-in';guide.fillStyle=getComputedStyle(cv).color;guide.fillRect(0,0,N,N);
 const LW=54;let reveal=null;const paint=()=>{x.clearRect(0,0,N,N);x.globalAlpha=.2;x.drawImage(guide.canvas,0,0);x.globalAlpha=1;if(reveal!==null){x.save();x.beginPath();ch==='ا'?x.rect(0,0,N,N*reveal):x.rect(N*(1-reveal),0,N,N);x.clip();x.fillStyle=co;x.font=g.font;x.textAlign='left';x.direction='rtl';x.fillText(ch,px,py);x.restore()}x.globalAlpha=.88;x.drawImage(ink.canvas,0,0);x.globalAlpha=1};paint();
 ink.lineWidth=LW;ink.lineCap=ink.lineJoin='round';ink.strokeStyle=ink.fillStyle=co;let p=null,ok=false;
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N]};
 cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}p=pos(e);ink.beginPath();ink.arc(p[0],p[1],LW/2,0,7);ink.fill();paint()};
 cv.onpointermove=e=>{if(!p)return;const q=pos(e);ink.beginPath();ink.moveTo(...p);ink.lineTo(...q);ink.stroke();p=q;paint()};
 cv.onpointerup=cv.onpointercancel=()=>{if(!p)return;p=null;if(ok)return;const d=ink.getImageData(0,0,N,N).data;let hit=0,out=0,all=0;for(let i=3;i<d.length;i+=16){if(d[i]>128){all++;if(mask[i]>128)hit++;if(near[i]<100)out++}}
  if(hit/tot>.74&&out/all<.34){ok=true;done()}else if(out/all>=.34){const b=$('#go');if(b)b.textContent='Reste sur le modèle, puis réessaie'}else{const b=$('#go');if(b)b.textContent=`Trace la lettre (${Math.round(hit/tot*100)} %)`}};
 $('#clr').onclick=()=>{ink.clearRect(0,0,N,N);paint()};
 $('#demo').onclick=()=>{const t0=performance.now();ink.clearRect(0,0,N,N);const f=t=>{if(!cv.isConnected)return;reveal=Math.min(1,(t-t0)/1500);paint();if(t-t0<2300)requestAnimationFrame(f);else{reveal=null;paint();}};requestAnimationFrame(f);const b=$('#go');if(b&&b.disabled)setTimeout(()=>{if(b.isConnected&&b.disabled&&!$('#skip')){const s=document.createElement('button');s.id='skip';s.className='chip';s.textContent='Passer';s.onclick=()=>{b.disabled=false;b.click()};b.before(s)}},1500)}}

/* ---------- pages ---------- */
function home(jump){const all=flat(),nx=next(),k=dayKey(),td=S.days[k]||0,p=Math.min(1,td/S.goal);let c=0;
 app.innerHTML=`<div class="top"><div class="seg" role="group" aria-label="Parcours"><button data-tr="msa" aria-pressed="${S.track==='msa'}">Littéraire</button><button data-tr="cor" aria-pressed="${S.track==='cor'}">Coranique</button></div><div aria-label="Jours de suite">${`<svg viewBox="0 0 32 32">${D.pics.fire}</svg>`}${streak()}</div><div aria-label="Objectif du jour : ${td} points sur ${S.goal}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="18" cy="18" r="14" fill="none" stroke="#f5a800" stroke-width="${p?6:0}" stroke-linecap="round" stroke-dasharray="${p*88} 88" transform="rotate(-90 18 18)"/></svg>${td}</div></div>`+
 worlds().map(w=>`<section class="world" style="--co:${w.co};--tx:${tx(w.co)}"><header><h2>${w.t}</h2><p>${w.s}</p></header>${scene(w.sc,w.co)}<div class="steps" data-sc="${w.sc}">${w.n.map(n=>{const d=S.done[n.id],now=nx&&nx.id===n.id,open=d||now||S.all,x=Math.round(Math.sin(c++*.9)*92);
  return`<button class="node ${now?'now':''}" id="n-${n.id}" data-d="${d?1:''}" data-id="${n.id}" ${open?'':'disabled'} style="--x:${x}px;--hx:${x>0?-100:100}px;--nc:${d?'#5a3500':'#10303f'}" aria-label="${n.lab}${d?', terminé':open?'':', verrouillé'}">${star8(d?'#ffd23f':open?'#fff':'var(--off)',now?'#ffd23f':'')}<b>${!open?I.lock:n.p?pic(n.p):`<span class="${n.k==='vers'?'':'ar'}" style="font-size:${n.k==='vers'?25:n.g.length>4?21:32}px;line-height:1.3;${n.k==='vers'?'font-family:Baloo':''}">${n.g}</span>`}</b><span class="lab">${n.lab}</span><span class="stars">${d?[1,2,3].map(i=>star5(i<=d?(tx(w.co)[1]==='f'?'#ffd23f':'var(--sf)'):'rgba(255,255,255,.4)')).join(''):''}</span>${now?`<span class="here">${bird()}</span>`:''}</button>`}).join('')}</div></section>`).join('')+
 `<div class="fin"><h2>${nx?'La suite du voyage t’attend plus haut':'Tu as terminé tout le parcours !'}</h2><p>${nx?`${all.filter(n=>S.done[n.id]).length} leçons sur ${all.length}`:'Continue avec les révisions et les jeux.'}</p></div>`;
 sentier();document.fonts.ready.then(sentier);
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start(all.find(n=>n.id===b.dataset.id)));
 app.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{S.track=b.dataset.tr;save();home(true)});
 if(jump&&nx)requestAnimationFrame(()=>{const e=document.getElementById('n-'+nx.id);if(nx.id===all[0].id)scrollTo(0,0);else e.scrollIntoView({block:'center'})})}
const ORDER='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
let fiche=false;
function alpha(){const k=new Set(knownL());app.innerHTML=`<div class="page"><div><h1>Les 28 lettres</h1><p id="alt"></p></div><div class="seg" role="group" aria-label="Quand je touche une lettre"><button data-fi="">Écouter</button><button data-fi="1">Ouvrir la fiche</button></div><div class="grid">${[...ORDER].map(c=>{const l=L[c],co=D.worlds[l.w].co;return`<button class="let ${k.has(c)||S.all?'':'off'}" data-l="${c}" style="--co:${co};--tx:${k.has(c)||S.all?tx(co):'inherit'}"><span class="ar">${c}</span><small>${l.n}</small></button>`}).join('')}</div><p class="note">Les lettres en couleur sont celles que tu as déjà apprises.</p></div>`;
 const m=()=>{app.querySelectorAll('[data-fi]').forEach(b=>b.setAttribute('aria-pressed',!!b.dataset.fi===fiche));$('#alt').textContent=(fiche?'Touche une lettre pour ouvrir sa fiche : ses formes, son tracé, plusieurs écritures.':'Touche les lettres pour les entendre, autant que tu veux.')+' Ça se lit de droite à gauche.'};m();
 app.querySelectorAll('[data-fi]').forEach(b=>b.onclick=()=>{fiche=!!b.dataset.fi;m()});
 app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(fiche){sheet(b.dataset.l);return}app.querySelectorAll('.let.lu').forEach(x=>x.classList.remove('lu'));b.classList.add('lu');say('lettres',L[b.dataset.l].v)})}
function sheet(c){const l=L[c],co=D.worlds[l.w].co;run=null;open_();over.style.setProperty('--co',co);over.style.setProperty('--tx',tx(co));cur=['lettres',l.v];
 const ex=D.tracks[S.track||'msa'].words.flat().find(x=>x.i&&x.a.replace(/[أإآ]/g,'ا').includes(c)),sy=c==='ا'?['أَ','إِ','أُ','آ']:[...V3,...V6].map(v=>c+v[0]);
 over.innerHTML=bar(`<b>${l.n}</b>`)+`<div class="body"><div class="in" style="justify-content:start"><div class="hero"><span class="ar huge">${c}</span><p>${l.s}</p></div>${sounds(cur)}<h2>Ses formes</h2>${forms(c)}<h2>Avec les voyelles</h2><div class="row" style="direction:rtl">${sy.map(x=>`<button class="chip ar" data-s="${x}">${x}</button>`).join('')}</div><h2>La même lettre, quatre écritures</h2><div class="fam">${[['Naskh','les livres'],['Kufi','les logos'],['Ruqaa','à la main'],['BalooAr','les BD']].map(([f,t])=>`<div><span style="font-family:${f};font-weight:700">${c}</span>${t}</div>`).join('')}</div><h2>Trace-la</h2><p>${l.d}</p><div class="pad"><canvas class="tr" id="cv" width="660" height="660" aria-label="Zone de tracé"></canvas></div><div class="row"><button class="chip" id="demo">Montre-moi</button><button class="chip" id="clr">Effacer</button></div>${ex?`<h2>Dans un mot</h2><button class="chip" data-w="${ex.a}" style="display:grid;justify-items:center">${pic(ex.i)}<span class="ar" style="font-size:40px">${ex.a}</span>${ex.f}</button>`:''}</div></div>`;
 over.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say('syllabes',b.dataset.s));const w=over.querySelector('[data-w]');if(w)w.onclick=()=>say('mots',w.dataset.w);tracer(c,co,fxOk);say(...cur)}

/* ---------- jeux ---------- */
let raf=0,gtm=0;const stopGame=()=>{cancelAnimationFrame(raf);clearTimeout(gtm)};
function games(){const d=due().length;app.innerHTML=`<div class="page"><div><h1>Jouer et réviser</h1><p>Cinq minutes par jour valent mieux qu’une heure le dimanche.</p></div><div class="games">
 <button class="game" id="g-rev" style="--co:#1f9d63;--tx:#fff"><span class="art">${pic('seedling')}</span><span><h2>Révision</h2>${d?`${d} élément${d>1?'s':''} à revoir avant que tu l${d>1?'es':'’'}oublie${d>1?'s':'s'}`:'Rien à revoir pour l’instant. Reviens demain.'}</span></button>
 <button class="game" id="g-rain" style="--co:#0f9fc4;--tx:#fff"><span class="art ar">ب ت ث</span><span><h2>Pluie de lettres</h2>Écoute et attrape la bonne goutte. Record : ${S.best}</span></button>
 <button class="game" id="g-mem" style="--co:#e8871e;--tx:#221200"><span class="art">${pic('house')} ${pic('fish')}</span><span><h2>Memory</h2>Retrouve chaque mot et son image</span></button>
 <button class="game" id="g-name" style="--co:#e0476f;--tx:#fff"><span class="art ar">سَارَة</span><span><h2>Mon prénom</h2>Regarde ton prénom s’écrire en arabe</span></button></div></div>`;
 $('#g-rev').onclick=()=>{const q=review();if(q.length)start({id:'rev',lab:'Révision'},q)};$('#g-rain').onclick=rain;$('#g-mem').onclick=memory;$('#g-name').onclick=nameGame}
function rain(){run=null;open_();const kl=knownL(),ls=kl.length>4?kl:['ا','ب','ت','ث','ن'];let score=0,left=45,last=performance.now(),spawn=0,ds=[],goal,hits=0;
 over.innerHTML=bar('<b>Pluie de lettres</b>')+`<div class="hud"><span id="tm">45 s</span><button class="chip" id="tg"></button><span id="sc">0</span></div><div class="rain" id="rn"></div>`;const R=$('#rn');
 const ask=()=>{goal=rnd(ls);$('#tg').innerHTML=`${L[goal].n}`;say('lettres',L[goal].v)};$('#tg').onclick=()=>say('lettres',L[goal].v);ask();
 const add=()=>{const c=!ds.some(d=>d.c===goal)||Math.random()<.3?goal:rnd(ls),e=document.createElement('button');e.className='drop';e.textContent=c;const d={c,e,x:Math.random()*Math.max(10,R.clientWidth-80),y:-80};
  e.onpointerdown=ev=>{ev.preventDefault();if(d.c===goal){score+=1;hits++;fxOk();$('#sc').textContent=score;e.remove();ds=ds.filter(q=>q!==d);ask()}else{score=Math.max(0,score-1);$('#sc').textContent=score;fxNo();e.classList.add('shake');e.style.background='#ffc2d1'}};R.append(e);ds.push(d)};
 const f=t=>{if(!R.isConnected)return;const dt=Math.min(.05,(t-last)/1000);last=t;left-=dt;spawn-=dt;if(spawn<0){add();spawn=Math.max(.55,1.1-hits*.02)}const v=85+hits*4;ds.forEach(d=>{d.y+=v*dt;d.e.style.transform=`translate(${d.x}px,${d.y}px)`});ds=ds.filter(d=>d.y<R.clientHeight||(d.e.remove(),0));$('#tm').textContent=Math.ceil(left)+' s';
  if(left>0)raf=requestAnimationFrame(f);else{hush();const rec=score>S.best;S.best=Math.max(S.best,score);S.days[dayKey()]=(S.days[dayKey()]||0)+Math.min(20,score);save();fxWin();if(rec)confetti();end(`${score} goutte${score>1?'s':''} attrapée${score>1?'s':''}`,rec?'Nouveau record !':`Record à battre : ${S.best}`,rain)}};raf=requestAnimationFrame(f)}
function end(h,p,again){over.innerHTML=`<div class="body"><div class="in"><div style="width:200px;margin:auto">${bird('joie')}</div><h1 style="font-size:36px">${h}</h1><p>${p}</p></div></div><div class="foot"><div>${btn('Rejouer')}<button class="btn alt" data-close>Terminer</button></div></div>`;$('#go').onclick=again}
function memory(){run=null;open_();over.style.setProperty('--co','#e8871e');over.style.setProperty('--tx','#221200');let pool=knownW().filter(x=>x.i);if(pool.length<6)pool=D.tracks[S.track||'msa'].words.slice(0,4).flat().filter(x=>x.i);
 const ws=pick(uniq(pool,x=>x.i),6),cs=shuf(ws.flatMap(x=>[{x,t:1},{x,t:0}]));let up=[],n=0,mv=0;
 over.innerHTML=bar('<b>Memory</b>')+`<div class="body"><div class="in"><div class="cards">${cs.map((_,i)=>`<button class="mem" data-c="${i}" aria-label="Carte ${i+1}">${star8('#ffd23f')}</button>`).join('')}</div></div></div>`;
 const B=[...over.querySelectorAll('.mem')],show=(i,v)=>{const c=cs[i];B[i].classList.toggle('up',v);B[i].innerHTML=v?(c.t?`<span class="ar">${c.x.a}</span>`:pic(c.x.i)):star8('#ffd23f')};
 B.forEach((b,i)=>b.onclick=()=>{if(up.length>1||b.classList.contains('up'))return;show(i,true);up.push(i);say('mots',cs[i].x.a);if(up.length<2)return;mv++;const[a,c]=up;if(cs[a].x===cs[c].x){B[a].classList.add('done');B[c].classList.add('done');up=[];fxOk();if(++n===6){S.days[dayKey()]=(S.days[dayKey()]||0)+12;save();gtm=setTimeout(()=>{fxWin();confetti();end('Toutes les paires !',`En ${mv} essais`,memory)},900)}}else gtm=setTimeout(()=>{show(a,false);show(c,false);up=[]},1100)})}
const NAMES={mohamed:'محمد',mohammed:'محمد',ahmed:'أحمد',mourad:'مراد',morad:'مراد',sarah:'سارة',sara:'سارة',fatima:'فاطمة',yasmine:'ياسمين',karim:'كريم',ali:'علي',omar:'عمر',youssef:'يوسف',yousra:'يسرى',ines:'إيناس',lina:'لينا',adam:'آدم',nadia:'نادية',leila:'ليلى',layla:'ليلى',sofia:'صوفيا',ibrahim:'إبراهيم',amina:'أمينة',khadija:'خديجة',aicha:'عائشة',hamza:'حمزة',bilal:'بلال',nour:'نور',salma:'سلمى',rachid:'رشيد',said:'سعيد',hassan:'حسن',samir:'سمير',marie:'ماري',pierre:'بيير',jean:'جان',thomas:'توماس',julie:'جولي',lucas:'لوكاس',emma:'إيما',louis:'لويس',camille:'كاميل',nicolas:'نيكولا',sophie:'صوفي',david:'دافيد',paul:'بول',claire:'كلير',hugo:'هوغو',lea:'ليا',chloe:'كلوي',manon:'مانون'};
function toAr(n){n=n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z\- ]/g,'').trim();if(NAMES[n])return NAMES[n];
 const M=[['ch','ش'],['kh','خ'],['gh','غ'],['th','ت'],['dh','ذ'],['ph','ف'],['ou','و'],['oo','و'],['au','و'],['eau','و'],['ee','ي'],['ai','ي'],['ei','ي'],['qu','ك'],['ck','ك'],['dj','ج'],['a','ا'],['b','ب'],['c','ك'],['d','د'],['e',''],['f','ف'],['g','غ'],['h','ه'],['i','ي'],['j','ج'],['k','ك'],['l','ل'],['m','م'],['n','ن'],['o','و'],['p','ب'],['q','ق'],['r','ر'],['s','س'],['t','ت'],['u','و'],['v','ف'],['w','و'],['x','كس'],['y','ي'],['z','ز'],['-',' '],[' ',' ']].sort((a,b)=>b[0].length-a[0].length);
 let o='',i=0;const s=n.replace(/([b-df-hj-np-tv-z])\1/g,'$1').replace(/c(?=[eiy])/g,'s').replace(/g(?=[eiy])/g,'j');while(i<s.length){const m=M.find(m=>s.startsWith(m[0],i));if(!m){i++;continue}let r=m[1];if(i===0&&m[0]==='e')r='إ';else if(i===0&&/^[iy]$/.test(m[0]))r=m[0]==='i'?'إي':'ي';else if(i===0&&/^(o|u|ou|au)$/.test(m[0]))r='أو';else if(i===0&&m[0]==='a')r='أ';else if(m[0]==='e'&&i===s.length-1&&/[iea]/.test(s[i-1]||''))r='';o+=r;i+=m[0].length}return o}
function nameGame(){run=null;open_();over.style.setProperty('--co','#e0476f');over.style.setProperty('--tx','#ffffff');
 over.innerHTML=bar('<b>Mon prénom</b>')+`<div class="body"><div class="in"><h2>Écris ton prénom</h2><input class="txt" id="prenom" maxlength="24" autocomplete="off" aria-label="Ton prénom" placeholder="Sarah"><div class="hero"><span class="ar mid" id="nm" style="min-height:1.6em"></span></div><div class="lets" id="nl"></div><p class="note">C’est une proposition d’après le son. Plusieurs orthographes sont parfois possibles.</p></div></div>`;
 const f=()=>{const a=toAr($('#prenom').value||'Sarah');$('#nm').textContent=a;const B={'أ':'ا','إ':'ا','آ':'ا','ئ':'ي','ى':'ا','ة':'ت'};$('#nl').innerHTML=[...a].filter(c=>c.trim()).map(c=>{const l=L[B[c]||c];return l?`<div style="background:color-mix(in srgb,${D.worlds[l.w].co} 82%,#000)"><span class="ar">${c}</span><bdi dir="ltr">${c==='ة'?'Tâ’ marboûta':c==='ى'?'Alif maqsoûra':l.n}</bdi></div>`:''}).join('')};$('#prenom').oninput=f;f()}

/* ---------- Coran : écouter, suivre, mémoriser ---------- */
const sura={};const loadS=n=>sura[n]||(sura[n]=fetch(`coran/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(P=>{if(!P.p)P.p=[P.d];return P}).then(async P=>{if(WEB&&!P.l)try{const r=await fetch(`phonetique/${n}.json`);if(r.ok)P.l=await r.json()}catch(e){}return P}).catch(e=>{delete sura[n];throw e}));
const SIL='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
// reprise : pour chaque sourate, verset (j), secondes dans ce verset (d) et date (at). d<0 = rien à reprendre.
try{const o=JSON.parse(localStorage.getItem('houdhoud-pos'));for(const n in o||{})if(!S.pos[n])S.pos[n]={j:o[n],d:0,at:1};localStorage.removeItem('houdhoud-pos')}catch(e){}
const rep=n=>{const p=S.pos[n];return p&&p.d>=0?p:null};
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let quit=null;addEventListener('pagehide',()=>quit&&quit());document.addEventListener('visibilitychange',()=>document.hidden&&quit&&quit());
// Appli installée (window.HOUD défini par config.js) : récitation d'origine, en ligne ou gardée sur l'appareil.
const WEB=window.HOUD||null;let garde=new Set;const boite=()=>caches.open('houdhoud-coran');
const inv=async()=>{if(!WEB)return;try{garde=new Set((await(await boite()).keys()).map(q=>WEB.num(q.url)));if((location.hash||'#'+TABS[0][0])==='#coran'&&over.hidden)go()}catch(e){}};
const mo=b=>b<1e6?'moins de 1 Mo':Math.round(b/1e6)+' Mo';
async function garder(s,pas){const r=await fetch(WEB.audio(s.n));if(!r.ok||!r.body)throw 0;const t=+r.headers.get('content-length')||s.o,R=r.body.getReader(),L=[];let g=0;for(;;){const{done,value}=await R.read();if(done)break;L.push(value);g+=value.length;pas(Math.min(99,Math.floor(g/t*100)))}
 if(g<t)throw 0;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 await(await boite()).put(WEB.audio(s.n),new Response(new Blob(L,{type:'audio/mpeg'}),{headers:{'content-type':'audio/mpeg','content-length':String(g)}}));garde.add(s.n)}
const oter=async n=>{await(await boite()).delete(WEB.audio(n));garde.delete(n)};
// Bandeau de l'onglet Coran : galerie d'arcs et lanternes
const arches=()=>`<svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[0,1,2,3,4].map(i=>`<path d="M${i*80} 110V60Q${i*80+6} 26 ${i*80+40} 10 ${i*80+74} 26 ${i*80+80} 60V110h-10V64Q${i*80+66} 36 ${i*80+40} 24 ${i*80+14} 36 ${i*80+10} 64V110z" fill="#fff" opacity=".16"/>${i%2?`<path d="M${i*80+40} 24v18" stroke="#ffd23f" stroke-width="2"/><path d="M${i*80+34} 42h12l5 8-5 26h-12l-5-26z" fill="#ffd23f"/><path d="M${i*80+36} 51h8l-2 18h-4z" fill="#fff6cf"/>`:`<g transform="translate(${i*80+40} 74) scale(.2)" fill="#fff" opacity=".28"><path d="M-33-33H33V33H-33zM0-46.700L46.700 0 0 46.700-46.700 0z"/></g>`}`).join('')}</svg>`;
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');let ordre='coran',cherche='';
const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// Recherche dans les versets : numéro (2:255), mots français, phonétique approchée ou arabe avec ou sans voyelles.
const fold=s=>s.replace(/[œŒ]/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const son=s=>fold(s).replace(/[ʿ’'‘`·]/g,'').replace(/[^a-z]+/g,' ').replace(/ou|oo/g,'u').replace(/ee/g,'i').replace(/dj/g,'j').replace(/sh/g,'ch').replace(/dh/g,'z').replace(/q/g,'k').replace(/o/g,'u').replace(/e/g,'a').replace(/([a-z])\1+/g,'$1').trim();
const ara=(s,k)=>s.replace(/و\u0670/g,k?'و':'ا').replace(/\u0670/g,k?'':'ا').replace(/[\u0610-\u061a\u064b-\u065f\u06d6-\u06ed\u0640ءٴ]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ؤ/g,'و').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const SURNOM=[[/^(aya|ayat|ayatou|ayatu|verset)(oul|ul|al|el|du|duu)?(koursi|kursi|korsi|koursiy|trone)$/,2,255],[/^verset(dela)?lumiere$/,24,35]];
let index=null;const indexer=()=>index||(index=(async()=>{const O=[];for(let a=0;a<D.sourates.length;a+=12)O.push(...await Promise.all(D.sourates.slice(a,a+12).map(async s=>{const P=await loadS(s.n);return P.v.map((v,j)=>({s,j,v,l:P.l&&P.l[j],f:fold(v.f),p:P.l?son(P.l[j].replace(/-/g,' ')):'',a:ara(v.a),b:ara(v.a,1)}))})));return O.flat()})().catch(e=>{index=null;throw e}));
const surNom=(s,q)=>plain(s.t+' '+s.f).includes(q)||plain(s.t.replace(/^[^-]+-/,'')).startsWith(q);
// « 2:255 », « 2 255 », « sourate 2 verset 255 », « baqara 255 »
function adresse(t){const u=fold(t).replace(/\b(sourate|surate|verset|versets|v)\b/g,' ').trim(),m=u.match(/^(\d+)\s*[:.,;\/ -]\s*(\d+)$/),k=!m&&u.match(/^([^\d]*[a-z][^\d]*?)\s*[:.,-]?\s*(\d+)$/);
 for(const[re,a,b]of SURNOM)if(re.test(plain(t)))return[[D.sourates[a-1],b]];
 return m?D.sourates.filter(s=>s.n==m[1]).map(s=>[s,+m[2]]):k&&plain(k[1])?D.sourates.filter(s=>surNom(s,plain(k[1]))).map(s=>[s,+k[2]]):null}
const lettresAr=/[\u0621-\u064a\u0671]/;
function trouver(X,t){
 if(lettresAr.test(t)){const q=ara(t),n=q.replace(/ا/g,'');return X.filter(x=>x.a.includes(q)||x.b.includes(q)||(n.length>3&&x.a.replace(/ا/g,'').includes(n))).map(x=>({x}))}
 const M=fold(t).split(/[^a-z0-9]+/).filter(Boolean);if(!M.length)return[];
 const ph=M.join('[^a-z0-9]+'),RP=new RegExp('(^|[^a-z0-9])'+ph),RM=M.map(m=>new RegExp('(^|[^a-z0-9])'+m)),A1=[],A2=[],A3=[];
 const J=son(t.replace(/3/g,'').replace(/7/g,'h')).split(' ').filter(Boolean),lg=J.join('').length;
 // chaque lettre peut être doublée ou coupée par une liaison ; le « a » de l'article et la voyelle finale d'un mot sont facultatifs
 const RS=lg>3?new RegExp('(^| )'+J.map((w,k)=>[...w].map((c,i)=>`${c}+(?: ${c}+)*`).map((c,i)=>k&&!i&&w[0]==='a'?`(?:${c})?`:c).join(' ?')).join('(?:[aiu]n?)? ?')):null;
 for(const x of X){if(RP.test(x.f))A1.push({x,m:[new RegExp(ph)]});else if(RM.every(e=>e.test(x.f)))A2.push({x,m:M.map(m=>new RegExp('\\b'+m))});else if(RS&&x.p&&RS.test(x.p))A3.push({x,ph:true})}
 return[...A1,...A2,...A3]}
// extrait autour du premier mot trouvé, avec les mots trouvés surlignés
function extrait(r){const f=r.x.v.f;if(!r.m||fold(f).length!==f.length)return esc(f.length>170?f.slice(0,160).replace(/\s\S*$/,'')+'…':f);
 const g=fold(f),Z=r.m.map(e=>{const m=e.exec(g);return m&&[m.index,m.index+m[0].length]}).filter(Boolean).sort((a,b)=>a[0]-b[0]);let a=Math.max(0,(Z[0]||[0])[0]-60),b=Math.min(f.length,a+170);if(a)a=f.indexOf(' ',a)+1;if(b<f.length)b=Math.max(f.lastIndexOf(' ',b),(Z[0]||[0,0])[1]);
 let o='',c=a;for(const[u,w]of Z){if(u<c||w>b)continue;o+=esc(f.slice(c,u))+'<mark>'+esc(f.slice(u,w))+'</mark>';c=w}return(a?'… ':'')+o+esc(f.slice(c,b))+(b<f.length?' …':'')}
function coran(){const nb=D.sourates.filter(s=>S.sur[s.n]).length;
 app.innerHTML=`<div class="page"><div class="ban"><h1>Écouter le Coran</h1><p>Suis la récitation verset par verset et répète pour mémoriser. Même sans savoir lire, tu peux commencer par écouter.${nb?` Tu connais ${nb} sourate${nb>1?'s':''} sur ${D.sourates.length}.`:''}</p>${arches()}</div><div id="last"></div><div class="find"><input id="q" type="search" placeholder="Sourate, verset ou mot" aria-label="Chercher une sourate, un verset ou un mot" autocomplete="off" value="${esc(cherche)}"><div class="seg" role="group" aria-label="Ordre">${[['coran','Ordre du Coran'],['fin','Courtes d’abord']].map(([k,t])=>`<button data-o="${k}">${t}</button>`).join('')}</div></div><p class="note" id="aide">Exemples : baqara, 2:255, miséricorde${WEB?', rabbi':''}</p><div class="suras" id="sl0"></div><div id="vsr" aria-live="polite"></div><p class="note">Le Coran complet, 114 sourates. Récitation : Saad Al-Ghamdi. Traduction : Muhammad Hamidullah.</p></div>`;
 const list=()=>{const q=plain(cherche),all=ordre==='fin'?[D.sourates[0],...D.sourates.slice(1).reverse()]:D.sourates,ad=q||lettresAr.test(cherche)?adresse(cherche):null,arabe=lettresAr.test(cherche),L=arabe?all.filter(s=>ara(cherche).length>1&&ara(s.ar).includes(ara(cherche))):ad?ad.map(a=>a[0]):q?all.filter(s=>/^\d+$/.test(q)?String(s.n)===q:surNom(s,q)):all;
 app.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===ordre));
 $('#sl0').innerHTML=L.map(s=>`<button data-su="${s.n}"><span class="no">${star8(S.sur[s.n]?'#ffd23f':'var(--med)')}<b>${s.n}</b></span><span><b>${s.t}</b><small>${s.f}, ${s.c} versets${S.sur[s.n]?' · apprise':rep(s.n)&&rep(s.n).j>=0?` · reprise au verset ${rep(s.n).j+1}`:''}${garde.has(s.n)?' · hors connexion':''}</small></span><span class="qr">${s.ar}</span></button>`).join('')||(/^\d+$/.test(q)?'<p>Il y a 114 sourates. Pour un verset, écris le numéro de la sourate puis celui du verset, par exemple 2:255.</p>':'');versets(ad,q,arabe,L.length)
 app.querySelectorAll('[data-su]').forEach(b=>b.onclick=()=>reader(D.sourates.find(s=>s.n==b.dataset.su)))};
 let tour=0,att=0;const versets=(ad,q,arabe,ns)=>{const Z=$('#vsr'),moi_=++tour,t=cherche;clearTimeout(att);app.querySelector('.page').classList.toggle('cherche',!!cherche.trim());
  const montre=(R,max,phr)=>{if(moi_!==tour||!Z.isConnected)return;Z.innerHTML=(R.length?`<h2>${R.length>1?R.length+' versets':'1 verset'}</h2>`+R.slice(0,max).map((r,k)=>`<button class="vr" data-r="${k}"><b>${r.x.s.t}, verset ${r.x.j+1}</b><span class="qr">${r.x.v.a.length>110?r.x.v.a.slice(0,110).replace(/\s\S*$/,'')+' …':r.x.v.a}</span>${r.ph&&r.x.l?`<span class="phv">${esc(r.x.l.length>150?r.x.l.slice(0,140).replace(/\s\S*$/,'')+'…':r.x.l)}</span>`:''}<small>${extrait(r)}</small></button>`).join('')+(R.length>max?`<button class="btn alt" id="plus">Voir plus de versets</button>`:''):phr?`<p>${phr}</p>`:'');
   Z.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const x=R[b.dataset.r].x;reader(x.s,false,x.j)});if($('#plus'))$('#plus').onclick=()=>montre(R,max+30)};
  if(ad){if(!ad.length)return montre([],0,ns?'':'Aucune sourate trouvée. Essaie un numéro de 1 à 114.');const B=ad.filter(([s,n])=>n>0&&n<=s.c);if(!B.length)return montre([],0,`${ad[0][0].t} compte ${ad[0][0].c} versets.`);
   Promise.all(B.map(async([s,n])=>{const P=await loadS(s.n);return{x:{s,j:n-1,v:P.v[n-1],l:P.l&&P.l[n-1]},ph:!!P.l}})).then(R=>montre(R,30),()=>montre([],0,'Vérifie ta connexion, puis réessaie.'));return}
  if(!arabe&&(q.length<3||/^\d+$/.test(q))||arabe&&ara(t).length<2){Z.innerHTML=q&&!ns&&!/^\d+$/.test(q)?'<p>Écris au moins trois lettres.</p>':'';return}
  if(!Z.querySelector('.vr'))Z.innerHTML='<p>Recherche dans les versets…</p>';
  att=setTimeout(()=>indexer().then(X=>{if(moi_===tour)montre(trouver(X,t),30,ns?'Aucun verset ne contient ces mots.':'Rien trouvé. Vérifie l’orthographe ou essaie un seul mot.')},()=>montre([],0,'Les versets ne se sont pas chargés. Vérifie ta connexion, puis réessaie.')),250)};
 $('#q').oninput=e=>{cherche=e.target.value;list()};app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ordre=b.dataset.o;list()});list();
 const l=D.sourates.filter(s=>rep(s.n)).sort((x,y)=>S.pos[y.n].at-S.pos[x.n].at)[0];
 if(l){$('#last').innerHTML=`<button class="btn" id="res">${I.play}<span>Reprendre ${l.t}<small>${S.pos[l.n].j<0?'au début':'verset '+(S.pos[l.n].j+1)+' sur '+l.c}</small></span></button>`;$('#res').onclick=()=>{A.src=SIL;A.play().catch(()=>{});reader(l,true)}}else $('#last').remove()}
// Explications (tafsir Al-Mukhtasar, QuranEnc.com v1.0.0) : texte affiché tel quel, sans aucune modification.
const taf={};const loadT=n=>taf[n]||(taf[n]=fetch(`tafsir/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete taf[n];throw e}));
const PAS=7;
const rd={mode:'tr',rep:1,slow:false,one:false};
const DT=576/22050,LAG=.05,KB=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
const trames=b=>{const o=[];let p=0;while(p+4<=b.length&&b[p]===255&&(b[p+1]&246)===242&&b[p+2]>>4){o.push(p);p+=Math.floor(72000*KB[b[p+2]>>4]/22050)+(b[p+2]>>1&1)}if(!o.length)throw 0;return o};
const enligne=async n=>{try{const m=await(await boite()).match(WEB.audio(n));if(m)return{b:await m.blob()}}catch(e){}return{b:WEB.audio(n)}};
const charge=(s,P,q)=>WEB?enligne(s.n):P.s?Promise.resolve({b:new Blob([Uint8Array.from(atob(P.s),c=>c.charCodeAt())],{type:'audio/mpeg'})}):fetch(`coran/${s.n}-${q}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(x=>({b:new Blob([x],{type:'audio/mpeg'}),o:trames(new Uint8Array(x))}));
// sourate suivante prête d'avance (début en mémoire si elle est courte), pour que le son ne s'interrompe pas entre deux sourates
const prepare=async s=>{const P=await loadS(s.n),c=await charge(s,P,0);if(typeof c.b==='string'&&s.o<8e6)try{const r=await fetch(c.b);if(r.ok)c.b=await r.blob()}catch(e){}return{n:s.n,c}};
let relais=null;
async function reader(s,auto,aller){run=null;open_();over.style.setProperty('--co','#0b6e62');over.style.setProperty('--tx','#ffffff');
 const mots=!!D.verses[s.n+':1'];if(rd.mode==='mot'&&!mots)rd.mode='tr';
 over.innerHTML=bar(`<b>${s.t}</b>`)+'<div class="body"><div class="in"><p>Chargement de la sourate…</p></div></div>';
 let V,bas,P;try{P=await loadS(s.n);V=P.v;bas=s.n===1||s.n===9?{a:'أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ',f:'Je cherche refuge auprès d’Allah contre Satan le banni. Cette formule se dit avant de lire ; elle ne fait pas partie de la sourate.'}:D.verses['1:1']}catch(e){const q=over.querySelector('.in');if(!over.hidden&&q){q.innerHTML='<p>La sourate ne s’est pas chargée. Vérifie ta connexion, puis réessaie.</p><button class="btn" id="go">Réessayer</button>';$('#go').onclick=()=>reader(s)}return}
 const inn=over.querySelector('.in');if(!inn||over.hidden)return;
 const long=V.length>20;const sv=rep(s.n);let i=sv&&sv.j<V.length?Math.max(bas?-1:0,sv.j):bas?-1:0,off=sv?Math.max(0,sv.d-1.5):0,repris=!!sv&&(i>=0||off>0),k=0,on=false,wait=false,err=false,shown=new Set;const root=inn;if(aller>=0){i=aller;off=0;repris=false}if(auto==='suite'){i=bas?-1:0;off=0;repris=false}
 const vs=(v,j)=>`<div class="ayah" data-v="${j}"><button class="qr" aria-label="Écouter le verset ${j+1}">${v.a} <span class="end">${arNum(j+1)}</span></button>${P.l?`<p class="pho">${esc(P.l[j])}</p>`:''}<p data-tr>${esc(v.f)}</p>${mots?`<div class="verse" data-mm>${v.a.split(' ').map((w,q)=>`<span><span class="qr">${w}</span><small>${D.verses[s.n+':'+(j+1)].g[q]}</small></span>`).join('')}</div>`:''}</div>`;
 const lot=g=>{const a=g*PAS+1,b=Math.min(V.length,a+PAS-1);return a===b?`verset ${a}`:`versets ${a} à ${b}`};
 inn.style.justifyContent='start';inn.innerHTML=`<div class="hero"><span class="qr" style="font-size:42px">${s.ar}</span><p>${s.f}, ${s.c} versets</p></div><div class="seg wrap" role="group" aria-label="Affichage">${[['tr','Traduction'],...(mots?[['mot','Mot à mot']]:[]),['ar','Arabe seul'],['mem','Par cœur']].map(([m,t])=>`<button data-m="${m}">${t}</button>`).join('')}</div>${long?`<label class="jump">Aller au verset <select id="jp">${V.map((v,j)=>`<option value="${j}">${j+1}</option>`).join('')}</select></label>`:''}<p class="note" id="hint" aria-live="polite"></p>${bas?`<div class="ayah" data-v="-1"><button class="qr" aria-label="Écouter la formule d’ouverture">${bas.a}</button>${P.l?`<p class="pho">${s.n===1||s.n===9?'Aʿoûdhou bi-llâhi mina-ch-chayṭâni-r-rajîm':'Bismi-llâhi-r-raḥmâni-r-raḥîm'}</p>`:''}${bas.f?`<p data-tr>${bas.f}</p>`:''}</div>`:''}${P.l?`<div class="set phs"><span>Phonétique<small>Pour suivre sans savoir lire l’arabe</small></span><button class="sw" role="switch" id="ph" aria-label="Phonétique"></button></div>${CLE}`:''}<div class="set" id="xs"><span>M’arrêter tous les ${PAS} versets<small>Pour lire l’explication de ce que je viens d’entendre</small></span><button class="sw" role="switch" id="xp" aria-label="M’arrêter tous les ${PAS} versets"></button></div>${V.map((v,j)=>vs(v,j)+((j+1)%PAS===0||j===V.length-1?`<section class="exp" data-e="${Math.floor(j/PAS)}"><button class="tet" aria-expanded="false"><span>Explication</span><small>${lot(Math.floor(j/PAS))}</small></button><div class="cor" hidden></div></section>`:'')).join('')}${WEB?`<button class="btn alt" id="hors"></button>`:''}<button class="btn alt" id="know"></button>`;
 const f=document.createElement('div');f.className='foot';f.innerHTML=`<div><div class="ctl"><button class="x" id="pv" aria-label="Verset précédent">${I.prev}</button><button class="snd" id="pp"></button><button class="x" id="nx" aria-label="Verset suivant">${I.next}</button></div><div class="tri"><button class="chip" id="rp"></button><button class="chip" id="one"></button><button class="chip" id="sl"></button></div></div>`;over.append(f);
 const el=j=>root.querySelector(`[data-v="${j}"]`);
 const view=()=>{root.dataset.mode=rd.mode;root.classList.toggle('sanspho',!S.pho);if($('#ph'))$('#ph').setAttribute('aria-checked',S.pho);root.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===rd.mode));$('#hint').textContent=err?'Cette partie ne s’est pas chargée. Vérifie ta connexion, puis touche lecture.':wait&&on?'Chargement de la récitation…':repris&&!on?`Reprise ${i<0?'au début':'au verset '+(i+1)}. Touche lecture pour continuer.`:rd.mode==='mem'?'Récite de mémoire, puis touche un verset pour le découvrir et l’écouter.':'Touche un verset pour l’écouter.';
  root.querySelectorAll('.ayah').forEach(a=>{a.classList.toggle('cur',+a.dataset.v===i);a.classList.toggle('hid',rd.mode==='mem'&&a.dataset.v>=0&&!shown.has(+a.dataset.v))});
  if(long)$('#jp').value=Math.max(0,i);$('#pp').classList.toggle('load',wait&&on);$('#pp').innerHTML=on?I.pause:I.play;$('#pp').setAttribute('aria-label',on?'Pause':'Écouter');$('#rp').textContent=rd.rep>1?(on?`Écoute ${Math.min(k+1,rd.rep)}/${rd.rep}`:`Répéter ×${rd.rep}`):'Répéter';$('#one').textContent=rd.one?'Un verset':'Tout lire';$('#sl').textContent=rd.slow?'Lent':'Normal';
  $('#xp').setAttribute('aria-checked',S.exp);$('#rp').setAttribute('aria-pressed',rd.rep>1);$('#one').setAttribute('aria-pressed',rd.one);$('#sl').setAttribute('aria-pressed',rd.slow);$('#know').textContent=S.sur[s.n]?'Apprise. Toucher pour annuler':'Je connais cette sourate'};
 // courte sourate : une seule piste. Longue sourate : parties coupées dans un silence, la suivante est chargée d'avance.
 const pk=j=>j<0?0:V[j].k||0,beg=j=>j<0?0:V[j].t,fin=j=>j<V.length-1&&pk(j+1)===pk(j)?V[j+1].t:P.p[pk(j)];
 // Les parties sont en débit variable : les sauts du lecteur y seraient imprécis. On repère donc chaque trame MP3
 // (576 échantillons) et on lit le fichier à partir de celle du verset. orig = temps du fichier où commence la source en cours.
 const data={};let part=-1,gap=false,tok=0,orig=0,url='';
 const load=q=>data[q]||(data[q]=charge(s,P,q).catch(e=>{delete data[q];throw e}));
 const src=b=>{if(url)URL.revokeObjectURL(url);url='';if(typeof b==='string'){A.src=b;return}url=URL.createObjectURL(b);A.src=url};let cu=null;
 const now=()=>orig+A.currentTime;
 const put=t=>{if(!cu.o){A.currentTime=t;return}const f=t?Math.max(0,Math.min(cu.o.length-1,Math.round((t+LAG)/DT)-3)):0;orig=f*DT-(f?LAG:0);src(f?cu.b.slice(cu.o[f],cu.b.size,'audio/mpeg'):cu.b)};
 const speed=()=>{A.defaultPlaybackRate=A.playbackRate=rd.slow?.75:1};
 const start_=()=>{speed();const me=tok;A.play().catch(()=>{if(me===tok&&root.isConnected&&A.paused&&!gap&&!wait){on=false;view()}})};
 // place la lecture au début du verset j, en changeant de partie si besoin
 const veille=q=>A.onerror=()=>{if(root.isConnected&&part===q){part=-1;delete data[q];err=true;on=false;const p=S.pos[s.n];if(p&&p.j===i)off=Math.max(0,p.d-1.5);view()}};
 const seek=async(j,touch)=>{i=j;err=false;const q=pk(j),me=++tok,R=relais;relais=null;
  if(R&&R.n===s.n&&!q){cu=R.c;url=R.url;data[0]=Promise.resolve(cu);orig=0;part=0;wait=false;off=0;veille(0);if(A.error)A.onerror();else if(on)start_();return}
  if(q===part&&!wait){put(beg(j)+off);off=0;if(on)start_();return}
  wait=true;part=-1;if(touch&&on){A.src=SIL;A.play().catch(()=>{})}
  try{const c=await load(q);if(me!==tok||!root.isConnected)return;cu=c;
   if(!c.o){orig=0;await new Promise((ok,no)=>{A.onloadedmetadata=ok;A.onerror=no;src(c.b);A.load()});if(me!==tok||!root.isConnected)return;
    veille(q)}
   part=q;wait=false;off=Math.min(off,Math.max(0,fin(j)-beg(j)-1));if(c.o||beg(j)+off>0)put(beg(j)+off);off=0;if(on)start_();for(const x in data)if(x<q||x>q+1)delete data[x]}
  catch(e){if(me!==tok||!root.isConnected)return;wait=false;err=true;on=false;delete data[q]}
  view()};
 // mémorise l'endroit exact ; 'save' l'envoie aussi vers les autres appareils
 let vu=Date.now(),env=vu;
 const mark=(sync)=>{if(wait||part<0||!(on||repris||now()>.5))return;S.pos[s.n]={j:i,d:+Math.max(0,now()-beg(i)).toFixed(1),at:Date.now()};vu=Date.now();if(sync){env=vu;save()}else local()};
 const fini=()=>{repris=false;S.pos[s.n]={j:-1,d:-1,at:Date.now()};save()};
 const show=()=>{view();el(i).scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 const play=j=>{muet();clearTimeout(gtm);gap=false;on=true;seek(j,true);show()};
 const again=()=>{gap=true;A.pause();tok++;put(beg(i));view();gtm=setTimeout(()=>{gap=false;if(root.isConnected&&on)start_()},500)};
 const stop=()=>{A.pause();on=false;k=0;if(rd.one)seek(i);else{seek(bas?-1:0);fini()}view()};
 // à la fin, la sourate suivante démarre aussitôt : le son est lancé d'abord, l'écran suit
 const apres=D.sourates[s.n]&&D.sourates.find(x=>x.n===s.n+1),chaine=()=>S.suite&&apres&&!rd.one&&rd.mode!=='mem';let pret=null,essai=0,dec=0;
 const annonce=()=>{if(!pret&&chaine()&&Date.now()-essai>10000){essai=Date.now();prepare(apres).then(x=>pret=x,()=>{})}};
 const enchaine=()=>{clearInterval(dec);clearTimeout(gtm);muet();fermer();A.onpause=A.onerror=A.onended=null;on=false;
  if(pret){relais=pret;if(typeof pret.c.b==='string'){relais.url='';A.src=pret.c.b}else A.src=relais.url=URL.createObjectURL(pret.c.b)}else A.src=SIL;
  speed();A.play().catch(()=>{});reader(apres,'suite')};
 // explications : une carte tous les PAS versets, ouverte d'elle-même quand la lecture y arrive
 const carte=async(g,ouvre,fin_)=>{const e=root.querySelector(`[data-e="${g}"]`),t=e.querySelector('.tet'),c=e.querySelector('.cor');muet();clearInterval(dec);c.hidden=!ouvre;t.setAttribute('aria-expanded',ouvre);if(!ouvre)return;
  // dernière explication : la sourate suivante part toute seule, sauf si on touche l'écran pour lire
  let enc=null;if(apres&&g===Math.floor((V.length-1)/PAS)){enc=document.createElement('div');enc.className='enc';enc.innerHTML='<button class="btn"></button><button class="chip" hidden>Rester ici</button>';const[b,z]=enc.children;b.onclick=enchaine;b.textContent=`Écouter la suite : ${apres.t}`;
   if(fin_&&chaine()){let n=10;const dit_=()=>b.textContent=`${apres.t} dans ${n} s`,non=()=>{clearInterval(dec);b.textContent=`Écouter la suite : ${apres.t}`;z.hidden=true};z.hidden=false;dit_();z.onclick=non;for(const x of['touchmove','wheel'])root.parentNode.addEventListener(x,non,{once:true,passive:true});const cache_=()=>{if(document.hidden&&root.isConnected&&!z.hidden&&!on&&F.paused)enchaine()};document.addEventListener('visibilitychange',cache_,{once:true});clearInterval(dec);dec=setInterval(()=>{if(!root.isConnected||on||!F.paused)return non();if(--n<1||document.hidden)enchaine();else dit_()},1000)}}
  const pose=h=>{c.innerHTML=h;if(enc)c.prepend(enc)};
  pose('<p>Chargement de l’explication…</p>');const va=()=>e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});if(fin_)va();
  let T;try{T=await loadT(s.n)}catch(x){if(root.isConnected)pose('<p>L’explication ne s’est pas chargée. Vérifie ta connexion, puis touche « Explication » deux fois.</p>');return}
  if(!root.isConnected||c.hidden)return;const a=g*PAS,L=T.slice(a,a+PAS),suite=a+PAS<V.length,dit=!!(WEB&&WEB.sens);
  pose((dit?'<button class="chip lis">Écouter le sens en français</button>':'')+L.map((x,q)=>`<div class="tx"><b>${a+q+1}</b><p>${esc(x)}</p></div>`).join('')+`<p class="note">Al-Mukhtasar (tafsir abrégé), traduction française, QuranEnc.com, version 1.0.0.</p>${suite?`<button class="btn sui">Écouter la suite, ${lot(g+1)}</button>`:''}`);
  if(suite)c.querySelector('.sui').onclick=()=>{carte(g,false);go1(a+PAS)};
  // vrai lecteur : Youssouf Leclerc lit la traduction, un fichier par verset
  if(dit){const b=c.querySelector('.lis'),R=c.querySelectorAll('.tx'),n0=D.sourates.slice(0,s.n-1).reduce((x,y)=>x+y.c,0)+a+1;let lit=false;
   b.onclick=()=>{if(lit){muet();return}if(on)$('#pp').onclick();muet();lit=true;let q=0;
    finF=()=>{lit=false;b.textContent='Écouter le sens en français';R.forEach(x=>x.classList.remove('dit'))};
    const va_=()=>{if(!b.isConnected||q>=L.length){muet();return}b.textContent=`Arrêter (verset ${a+q+1})`;R.forEach((x,k)=>x.classList.toggle('dit',k===q));F.src=WEB.sens(n0+q);F.play().catch(()=>{})};
    F.onended=()=>{q++;va_()};F.onerror=()=>{muet();b.textContent='Pas de connexion. Toucher pour réessayer'};va_()}}
  if(fin_)va()};
 // vrai si la lecture doit s'arrêter après le verset j (jamais écran verrouillé, ni en récitation par cœur)
 const halte=j=>S.exp&&!rd.one&&rd.mode!=='mem'&&!document.hidden&&j>=0&&((j+1)%PAS===0||j===V.length-1);
 const tick=()=>{if(!on||gap||wait||A.seeking)return;const t=now();if(Date.now()-vu>3000)mark(Date.now()-env>60000);
  if(part===P.p.length-1&&P.p[part]-t<90)annonce();
  if(part+1<P.p.length&&P.p[part]-t<90)load(part+1).catch(()=>{});
  if(!A.ended&&t<fin(i)-(rd.rep>1&&k+1<rd.rep||rd.one?.045:0))return;
  k++;if(i>=0&&k<rd.rep)return again();k=0;if(rd.one||i>=V.length-1){const h=halte(i),g=Math.floor(i/PAS);if(!h&&chaine()){fini();enchaine();return}stop();if(h)carte(g,true,true);return}
  if(halte(i)){const g=Math.floor(i/PAS);on=false;A.pause();repris=false;seek(i+1);S.pos[s.n]={j:i,d:0,at:Date.now()};save();view();carte(g,true,true);return}
  i++;if(pk(i)!==part){seek(i);return show()}
  while(i<V.length-1&&pk(i+1)===part&&now()>=fin(i)&&rd.rep<2&&!halte(i))i++;show()};
 want++;let clos=false;const fermer=()=>{if(clos)return;clos=true;clearInterval(iv);clearInterval(dec);A.onloadedmetadata=null;if(url)URL.revokeObjectURL(url);url=''},iv=setInterval(()=>{if(!root.isConnected){A.onerror=null;fermer();return}tick()},30);
 // écran verrouillé, le minuteur est ralenti : à la fin du fichier, on est forcément au dernier verset
 A.onended=()=>{if(!root.isConnected)return;if(on&&part===P.p.length-1&&rd.rep<2&&!rd.one)i=V.length-1;tick()};
 // coupure venue du téléphone (appel, autre appli) : on note l'endroit et on repasse sur pause
 A.onpause=()=>{if(root.isConnected&&on&&!gap&&!wait&&A.paused&&!A.ended){on=false;mark(true);view()}};
 quit=()=>{if(root.isConnected&&on)mark(true)};
 const go1=j=>{k=0;off=0;repris=false;play(Math.max(bas?-1:0,Math.min(V.length-1,j)))};
 root.querySelectorAll('.ayah>button').forEach(b=>b.onclick=()=>{const j=+b.parentNode.dataset.v;shown.add(j);go1(j)});
 root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{rd.mode=b.dataset.m;shown.clear();view()});
 $('#pp').onclick=()=>{if(on){clearTimeout(gtm);gap=false;mark(true);on=false;A.pause()}else if(wait||part!==pk(i))play(i);else{muet();on=true;start_()}view()};if(long)$('#jp').onchange=e=>go1(+e.target.value);$('#pv').onclick=()=>go1(i-1);$('#nx').onclick=()=>go1(i+1);
 $('#rp').onclick=()=>{rd.rep={1:3,3:5,5:10,10:1}[rd.rep];view()};$('#one').onclick=()=>{rd.one=!rd.one;view()};$('#sl').onclick=()=>{rd.slow=!rd.slow;speed();view()};
 root.querySelectorAll('.tet').forEach(b=>b.onclick=()=>carte(+b.parentNode.dataset.e,b.getAttribute('aria-expanded')!=='true'));
 if($('#ph'))$('#ph').onclick=()=>{S.pho=!S.pho;save();view()};
 $('#xp').onclick=()=>{S.exp=!S.exp;save();view()};
 $('#know').onclick=()=>{S.sur[s.n]=!S.sur[s.n];save();view()};
 if(WEB){const h=$('#hors');let occ=false;const vh=t=>h.textContent=t||(garde.has(s.n)?`Disponible hors connexion. Toucher pour libérer ${mo(s.o)}`:`Garder hors connexion (${mo(s.o)})`);vh();
  h.onclick=async()=>{if(occ)return;occ=true;try{if(garde.has(s.n))await oter(s.n);else{vh('Téléchargement…');await garder(s,p=>vh(`Téléchargement… ${p} %`))}vh()}catch(e){vh('Le téléchargement a échoué. Toucher pour réessayer')}occ=false};
  const ms=navigator.mediaSession;if(ms)try{ms.metadata=new MediaMetadata({title:s.t+' · '+s.f,artist:'Saad Al-Ghamdi',album:COR?'Houdhoud Coran':'Houdhoud',artwork:[{src:'icones/512.png',sizes:'512x512',type:'image/png'}]});const pp=()=>$('#pp')&&$('#pp').onclick();
   for(const[k,f]of[['play',()=>{if(!on)pp()}],['pause',()=>{if(on)pp()}],['previoustrack',()=>go1(i-1)],['nexttrack',()=>go1(i+1)]])ms.setActionHandler(k,()=>{if(root.isConnected)f()})}catch(e){}}
 cur=null;if(auto)on=true;seek(i);view();if(i>0||aller>=0){const e=el(i);e.scrollIntoView({block:e.offsetHeight>over.querySelector('.body').clientHeight*.7?'start':'center'})}}

/* ---------- profil ---------- */
function me(){const all=flat(),dn=all.filter(n=>S.done[n.id]),COL=9,R=Math.ceil(all.length/COL),W=COL*100,H=R*100,d0=new Date,days=[...Array(7)].map((_,i)=>{const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-6+i);return[d.toLocaleDateString('fr',{weekday:'short'}),S.days[dayKey(d)]||0]}),mx=Math.max(S.goal,...days.map(d=>d[1]));
 app.innerHTML=`<div class="page"><h1>Ma mosaïque</h1><div><svg class="mosaic" viewBox="0 0 ${W} ${H}" role="img" aria-label="${dn.length} carreaux posés sur ${all.length}">${all.map((n,i)=>{const x=i%COL*100+50,y=(i/COL|0)*100+50,o=S.done[n.id];return`<g transform="translate(${x} ${y})"><path d="M-33-33H33V33H-33zM0-46.700L46.700 0 0 46.700-46.700 0z" fill="${o?n.w.co:'#14526a'}"/>${o?`<path d="M-19-19h38v38h-38zM0-27L27 0 0 27-27 0z" fill="#fff4dc"/><path d="M-9-9H9V9H-9zM0-13L13 0 0 13-13 0z" fill="${o===3?'#ffc400':n.w.co}"/>`:''}</g>`}).join('')}</svg><p style="margin-top:10px">${dn.length} carreau${dn.length>1?'x':''} sur ${all.length}. Chaque leçon en pose un, au cœur doré si tu décroches trois étoiles.</p></div>
 <div class="stats"><div><b>${streak()}</b>jour${streak()>1?'s':''} de suite</div><div><b>${xp()}</b>points</div><div><b>${Object.keys(S.m).filter(k=>k[0]==='m'&&S.m[k].b>0).length}</b>mots retenus</div></div>
 <div><h2>Ma semaine</h2><div class="week">${days.map(([t,v])=>`<div>${v||''}<i style="height:${v/mx*78}px"></i>${t}</div>`).join('')}</div></div>
 <div><h2 style="margin-bottom:10px">Réglages</h2>
 <div class="set"><span>Objectif par jour</span><div class="seg" style="margin:0">${[[20,'Détente'],[40,'Régulier'],[80,'Intense']].map(([g,t])=>`<button data-g="${g}" aria-pressed="${S.goal===g}">${t}</button>`).join('')}</div></div>
 ${[['lat','Lecture en lettres latines','Coupe-la dès que tu te sens prêt'],['fx','Petits sons du jeu','Les voix restent toujours actives'],['all','Tout débloquer','Pour explorer librement ou si tu as déjà des bases']].map(([k,t,s])=>`<div class="set"><span>${t}<small>${s}</small></span><button class="sw" role="switch" data-k="${k}" aria-checked="${S[k]}" aria-label="${t}"></button></div>`).join('')}
 ${trans()}${WEB?`<div class="set"><span>Écouter le Coran<small>Avec Houdhoud Coran, l’autre appli. Colle son adresse dans Safari pour l’installer.</small></span><button class="chip" id="aut">Copier l’adresse</button></div>`:''}
 <div class="set"><span>Recommencer à zéro<small>Efface ta progression</small></span><button class="chip" id="rst">Effacer</button></div></div>
 <p class="note">Voix des lettres et des mots : voix de synthèse. Versets : récitation de Saad Al-Ghamdi. Texte coranique : Noble Qur’an Encyclopedia, via quran-json. ${WEB?'':`Traduction de l’onglet Coran : Muhammad Hamidullah, via tanzil.net. ${CREDC()} `}Le mot à mot est un sens approché pour apprendre à lire, il ne remplace pas une traduction reconnue ni un enseignant.</p></div>`;
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.goal=+b.dataset.g;save();me()});app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S[b.dataset.k]=!S[b.dataset.k];save();b.setAttribute('aria-checked',S[b.dataset.k])});
 transB(me);if($('#aut'))copier($('#aut'),new URL('sourates/',location.href.split('#')[0]).href);
 const r=$('#rst');r.onclick=()=>{if(!r.dataset.s){r.dataset.s=1;r.textContent='Sûr ? Touche encore';return}Object.assign(S,{done:{},m:{},days:{},best:0,sur:{},pos:{},track:''});save();location.hash='parcours';welcome()}}
const trans=()=>`<div class="set"><span>Transférer ma progression<small>Pour passer d’un appareil ou d’une version à l’autre</small></span><button class="chip" id="trf">Ouvrir</button></div><div id="trz" hidden><textarea id="trt" rows="4" aria-label="Code de progression" placeholder="Colle ici le code de ton autre appareil"></textarea><div class="tri"><button class="chip" id="trc">Afficher mon code</button><button class="chip" id="tri">Utiliser ce code</button></div><p class="note" id="trm" aria-live="polite"></p></div>
 ${WEB&&garde.size?`<div class="set"><span>Sourates hors connexion<small>${garde.size} sourate${garde.size>1?'s':''}, ${mo(D.sourates.filter(s=>garde.has(s.n)).reduce((a,s)=>a+s.o,0))}</small></span><button class="chip" id="vid">Tout retirer</button></div>`:''}`;
function transB(page){const T=$('#trt'),M=t=>$('#trm').textContent=t;$('#trf').onclick=()=>{const z=$('#trz');z.hidden=!z.hidden;$('#trf').textContent=z.hidden?'Ouvrir':'Fermer'};
 $('#trc').onclick=()=>{T.value='HOUD1:'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(S))));T.select();const ok=()=>M('Code copié. Colle-le dans l’autre version, au même endroit.'),no=()=>M('Copie tout le texte ci-dessus, puis colle-le dans l’autre version.');try{navigator.clipboard.writeText(T.value).then(ok,no)}catch(e){no()}};
 $('#tri').onclick=()=>{try{const v=T.value.trim();if(!v.startsWith('HOUD1:'))throw 0;const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(v.slice(6)),c=>c.charCodeAt())));if(!o||typeof o.done!=='object')throw 0;merge(o);prefs(o);save();page();$('#trz').hidden=false;$('#trf').textContent='Fermer';$('#trm').textContent='Progression ajoutée.'}catch(e){M('Ce code n’est pas complet. Recopie-le en entier.')}};
 if($('#vid'))$('#vid').onclick=async()=>{for(const n of[...garde])await oter(n);page()};}
const copier=(b,u)=>b.onclick=()=>{const ok=()=>b.textContent='Adresse copiée',no=()=>b.textContent=u;try{navigator.clipboard.writeText(u).then(ok,no)}catch(e){no()}};
const CREDC=()=>`${WEB?'Sens lu en français : Youssouf Leclerc, via Islamic Network. ':''}Explications du Coran : Al-Mukhtasar (tafsir abrégé), traduction française publiée par QuranEnc.com, version 1.0.0.`;
const CLE=`<details class="cle"><summary>Comment lire la phonétique</summary><dl><dt>â î oû</dt><dd>La voyelle est longue : tiens-la deux fois plus.</dd><dt>an in oun</dt><dd>Le « n » s’entend toujours : « ane », « ine », « oune ».</dd><dt>r</dt><dd>Roulé, comme en espagnol.</dd><dt>gh</dt><dd>Le « r » français de Paris.</dd><dt>kh</dt><dd>La « jota » espagnole, un raclement léger.</dd><dt>ḥ</dt><dd>Un souffle chaud du fond de la gorge.</dd><dt>h</dt><dd>Un « h » soufflé, comme l’anglais hello. Il s’entend.</dd><dt>ʿ</dt><dd>Une contraction au fond de la gorge.</dd><dt>’</dt><dd>Un petit arrêt de la voix.</dd><dt>th</dt><dd>L’anglais think, la langue entre les dents.</dd><dt>dh</dt><dd>L’anglais this, la langue entre les dents.</dd><dt>q</dt><dd>Un « k » prononcé très au fond.</dd><dt>ṣ ḍ ṭ ẓ</dt><dd>s, d, t et dh, mais lourds et graves.</dd><dt>j</dt><dd>Le « dj » de Djibouti.</dd><dt>-</dt><dd>Les mots se lisent liés, sans pause.</dd></dl><p>Quand le récitateur enchaîne les mots, certains « n » se fondent dans la lettre suivante : tu peux entendre « mir rabbihim » pour « min rabbihim ». La phonétique est une aide pour commencer. Le texte arabe et ton oreille passent toujours avant.</p></details>`;
// Réglages de Houdhoud Coran
function regl(){const n=Object.values(S.sur).filter(Boolean).length;app.innerHTML=`<div class="page"><h1>Réglages</h1><div>
 <div class="set"><span>M’arrêter tous les ${PAS} versets<small>Pour lire l’explication de ce que je viens d’entendre</small></span><button class="sw" role="switch" id="rx" aria-checked="${S.exp}" aria-label="M’arrêter tous les ${PAS} versets"></button></div>
 <div class="set"><span>Enchaîner les sourates<small>À la fin d’une sourate, la suivante démarre toute seule</small></span><button class="sw" role="switch" id="se" aria-checked="${S.suite}" aria-label="Enchaîner les sourates"></button></div>
 <div class="set"><span>Phonétique<small>Sous chaque verset, pour suivre sans savoir lire l’arabe</small></span><button class="sw" role="switch" id="rp_" aria-checked="${S.pho}" aria-label="Phonétique"></button></div>
 <div class="set"><span>Sourates apprises<small>${n} sur ${D.sourates.length}</small></span></div>
 ${trans()}
 <div class="set"><span>Apprendre à lire l’arabe<small>Avec Houdhoud, l’autre appli. Colle son adresse dans Safari.</small></span><button class="chip" id="aut">Copier l’adresse</button></div>
 <div class="set"><span>Recommencer à zéro<small>Efface ta place dans les sourates et celles que tu as apprises</small></span><button class="chip" id="rst">Effacer</button></div></div>
 <p class="note">Récitation : Saad Al-Ghamdi, via mp3quran.net. Texte coranique : Noble Qur’an Encyclopedia, via quran-json. Traduction : Muhammad Hamidullah, via tanzil.net. Phonétique : faite pour Houdhoud à partir du texte arabe. ${CREDC()} Une explication ne remplace pas un enseignant.</p></div>`;
 $('#se').onclick=e=>{S.suite=!S.suite;save();e.currentTarget.setAttribute('aria-checked',S.suite)};$('#rp_').onclick=e=>{S.pho=!S.pho;save();e.currentTarget.setAttribute('aria-checked',S.pho)};$('#rx').onclick=e=>{S.exp=!S.exp;save();e.currentTarget.setAttribute('aria-checked',S.exp)};transB(regl);copier($('#aut'),new URL('../',location.href.split('#')[0]).href);
 const r=$('#rst');r.onclick=()=>{if(!r.dataset.s){r.dataset.s=1;r.textContent='Sûr ? Touche encore';return}Object.assign(S,{sur:{},pos:{}});save();regl()}}
function welcome(){run=null;nav.hidden=true;over.hidden=false;over.className='onb';over.innerHTML=`<div class="body"><div class="in">${bird()}<h1>Marhaban !</h1><p style="font-size:19px">Je suis Houdhoud, la huppe. Tu ne connais aucune lettre ? Parfait, on part de zéro ensemble, cinq minutes par jour.</p><button class="pickb" data-w="msa"><span class="a">كِتَاب</span><span>Arabe littéraire<small>Lire, écrire, saluer, former des phrases</small></span></button><button class="pickb" data-w="cor"><span class="a">نُور</span><span>Arabe coranique<small>Lire et comprendre les premières sourates mot à mot</small></span></button><p>L’alphabet est commun : tu peux changer quand tu veux.</p></div></div>`;
 over.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.track=b.dataset.w;save();start(flat()[0])})}

/* ---------- navigation ---------- */
const TABS=COR?[['coran','Sourates',I.book,coran],['reglages','Réglages',I.me,regl]]:[['parcours','Parcours',I.path,()=>home(true)],['alphabet','Alphabet',I.abc,alpha],...(WEB?[]:[['coran','Coran',I.book,coran]]),['jeux','Jeux',I.game,games],['moi','Moi',I.me,me]];
function go(jump){const h=location.hash.slice(1),t=TABS.find(x=>x[0]===h)||TABS[0];nav.hidden=false;const d=due().length;
 nav.innerHTML=TABS.map(x=>`<button data-tab="${x[0]}" ${x===t?'aria-current="page"':''}>${x[2]}${x[1]}${x[0]==='jeux'&&d?`<i>${d}</i>`:''}</button>`).join('');nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.tab===(location.hash.slice(1)||TABS[0][0]))go();else location.hash=b.dataset.tab});t[3]();if(t[0]!=='parcours')scrollTo(0,0)}
addEventListener('hashchange',()=>{if(over.hidden)go()});
over.addEventListener('click',e=>{const b=e.target.closest('[data-au],[data-close]');if(!b)return;if(b.dataset.close!==undefined)return close_();if(cur)say(...cur,b.dataset.au==='1')});
addEventListener('keydown',e=>{if(over.hidden)return;if(e.key==='Escape'&&S.track)close_();const o=over.querySelectorAll('[data-o]');if(+e.key>0&&o[e.key-1])o[e.key-1].click()});
if(window.claude&&claude.hot&&claude.hot.snapshot)claude.hot.snapshot(()=>({run:run?JSON.parse(JSON.stringify(run)):null}));
function boot(d){if(COR){go();return}if(S.track)go();else welcome();if(d&&d.run&&S.track){run=d.run;open_();draw()}load('lettres').then(()=>load('syllabes')).then(()=>load('mots')).then(()=>{if(S.track==='cor')load('versets')})}
if(window.claude&&claude.hot&&claude.hot.ready)claude.hot.ready(boot);else boot();
if(location.hostname==='localhost')window.__test={S,flat,steps,start,run:()=>run,st:()=>st};
inv();
}
