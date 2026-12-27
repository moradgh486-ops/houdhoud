// Analyse d'une photo réduite : empreinte visuelle, netteté, photo ratée. Aucun accès au réseau.
const Analyse={
 // seuils de netteté (0 = très flou, 1 = très net) selon la sévérité choisie
 SEUILS:{douce:.32,normale:.42,stricte:.50},

 mesurer(d,w,h){ // d : pixels RGBA
  const n=w*h,g=new Float32Array(n),H=new Uint32Array(256);let s=0,s2=0;
  for(let i=0,j=0;i<n;i++,j+=4){const v=.299*d[j]+.587*d[j+1]+.114*d[j+2];g[i]=v;H[v|0]++;s+=v;s2+=v*v}
  const q=p=>{let c=0;for(let i=0;i<256;i++)if((c+=H[i])>=n*p)return i;return 255};
  const moy=s/n;
  return{moy,ecart:Math.sqrt(Math.max(0,s2/n-moy*moy)),bas:q(.01),haut:q(.998),p5:q(.05),p95:q(.95),net:this.nettete(g,w,h),...this.empreinte(d,g,w,h)}},

 // On refloute la photo : une photo nette perd beaucoup de détails, une photo floue presque pas.
 // La mesure se fait par zones et retient les plus nettes, pour épargner les portraits à fond flou.
 nettete(g,w,h){
  const N=8,F=[0,1].map(()=>new Float64Array(N*N)),V=[0,1].map(()=>new Float64Array(N*N)),C=new Float64Array(N*N),R=4;
  const passe=(k,pas,saut,L,M)=>{for(let m=0;m<M;m++){const o=m*saut;let som=0;
   for(let i=0;i<9;i++)som+=g[o+i*pas];
   let av=som/9;
   for(let i=R+1;i<L-R;i++){som+=g[o+(i+R)*pas]-g[o+(i-R-1)*pas];const b=som/9,df=Math.abs(g[o+i*pas]-g[o+(i-1)*pas]),db=Math.abs(b-av);av=b;
    const x=k?m:i,y=k?i:m,t=(y*N/h|0)*N+(x*N/w|0);
    F[k][t]+=df;if(df>db)V[k][t]+=df-db;if(!k)C[t]++}}};
  if(w<20||h<20)return 1;
  // léger lissage : sans lui, le grain des photos de nuit passerait pour de la netteté
  {const l=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1,o=y*w+1;x<w-1;x++,o++)l[o]=(g[o-w-1]+g[o-w+1]+g[o+w-1]+g[o+w+1]+2*(g[o-w]+g[o-1]+g[o+1]+g[o+w])+4*g[o])/16;
   for(let y=0;y<h;y++){l[y*w]=l[y*w+1];l[y*w+w-1]=l[y*w+w-2]}l.copyWithin(0,w,2*w);l.copyWithin((h-1)*w,(h-2)*w,(h-1)*w);g=l}
  passe(0,1,w,w,h);passe(1,w,1,h,w);
  const r=[];
  for(let t=0;t<N*N;t++){const e0=F[0][t]/C[t],e1=F[1][t]/C[t];if(e0+e1<2.4)continue; // zone unie : ne dit rien
   const a=V[0][t]/(F[0][t]||1),b=V[1][t]/(F[1][t]||1);
   r.push(Math.min(e0<.8?1:a,e1<.8?1:b))}
  if(r.length<2)return 0;
  r.sort((a,b)=>b-a);return r[Math.floor(r.length*.15)]},

 empreinte(d,g,w,h){
  const moyenne=(X,Y,c)=>{const o=new Float32Array(X*Y);
   for(let y=0;y<Y;y++)for(let x=0;x<X;x++){const x0=x*w/X|0,x1=Math.max(x0+1,(x+1)*w/X|0),y0=y*h/Y|0,y1=Math.max(y0+1,(y+1)*h/Y|0);let s=0,k=0;
    for(let j=y0;j<y1;j+=2)for(let i=x0;i<x1;i+=2){s+=c<0?g[j*w+i]:d[(j*w+i)*4+c];k++}o[y*X+x]=s/k}return o};
  const m=moyenne(9,8,-1),bits=[0,0];
  for(let y=0,b=0;y<8;y++)for(let x=0;x<8;x++,b++)if(m[y*9+x]>m[y*9+x+1])bits[b>>5]|=1<<(b&31);
  const sig=new Uint8Array(768);[0,1,2].forEach(c=>sig.set(moyenne(16,16,c).map(Math.round),c*256));
  return{h0:bits[0],h1:bits[1],sig}},

 ratee(p){
  if(p.haut<60)return'Toute noire';
  if(p.bas>205&&p.moy>232)return'Toute blanche';
  if(p.ecart<8||p.p95-p.p5<14&&p.ecart<14)return'Rien à voir';
  return''},

 bitsDiff(a,b){let n=0;for(let v of[a.h0^b.h0,a.h1^b.h1]){v-=v>>>1&0x55555555;v=(v&0x33333333)+(v>>>2&0x33333333);n+=Math.imul(v+(v>>>4)&0x0f0f0f0f,0x01010101)>>>24}return n},

 // 2 : la même image (autre taille ou compression) · 1 : très ressemblante (rafale) · 0 : différente
 pareil(a,b){
  const k=this.bitsDiff(a,b);if(k>14)return 0;
  const ra=a.w/a.h,rb=b.w/b.h,r=Math.abs(ra/rb-1);if(r>.1)return 0;
  let s=0,m=0;for(let i=0;i<768;i++){const e=Math.abs(a.sig[i]-b.sig[i]);s+=e;if(e>m)m=e}s/=768;
  return k<=8&&r<.02&&s<4&&m<26?2:s<15?1:0}
};
if(typeof module!=='undefined')module.exports=Analyse;
