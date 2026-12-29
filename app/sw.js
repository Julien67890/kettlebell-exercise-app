// Offline support. The version changes when the app changes; the new copy is used at the next launch.
const C='kettlebell-c135178251',PRE=["./","manifest.webmanifest","../assets/icon-192.png","../assets/icon-512.png","../assets/fonts/barlow-400-latin.woff2","../assets/fonts/barlow-500-latin.woff2","../assets/fonts/barlow-600-latin.woff2","../assets/fonts/barlow-700-latin.woff2","../assets/fonts/barlow-condensed-600-latin.woff2","../assets/fonts/barlow-condensed-700-latin.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kettlebell-')&&n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 e.respondWith(caches.open(C).then(c=>e.request.mode=='navigate'?c.match('./'):c.match(e.request)).then(r=>r||fetch(e.request)))});
