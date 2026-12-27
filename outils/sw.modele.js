// Garde l'appli sur l'appareil pour l'ouvrir sans connexion. Le Coran audio est géré par app.js (« Garder hors connexion »).
const P='@PREFIXE@',V=P+'@VERSION@',F=@FICHIERS@;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==V&&x!=='houdhoud-coran').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||['sourates/','dodo/'].some(d=>u.pathname.startsWith(new URL(d,registration.scope).pathname)))return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
