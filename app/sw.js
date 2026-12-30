// Offline support. The version changes when the app changes; the page is asked to the network first (3 s at most, whole file)
// so that an update shows at once; offline or on a slow network, the saved copy is used.
const C='kettlebell-0479fe826f',PRE=["./","manifest.webmanifest","../assets/icon-192.png","../assets/icon-512.png","../assets/fonts/barlow-400-latin.woff2","../assets/fonts/barlow-500-latin.woff2","../assets/fonts/barlow-600-latin.woff2","../assets/fonts/barlow-700-latin.woff2","../assets/fonts/barlow-condensed-600-latin.woff2","../assets/fonts/barlow-condensed-700-latin.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kettlebell-')&&n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const page=c=>{const net=fetch('./',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw 0;const b=await r.blob(),h={headers:{'content-type':'text/html; charset=utf-8'}};await c.put('./',new Response(b,h));return new Response(b,h)});
 return c.match('./').then(old=>old?Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>old):net)};
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 e.respondWith(caches.open(C).then(c=>e.request.mode=='navigate'?page(c):c.match(e.request)).then(r=>r||fetch(e.request)))});
