const C='cronomarvel-v5';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(['./','index.html','logo-192.png'].map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 if(new URL(e.request.url).origin!==location.origin&&e.request.destination!=='image')return;
 if(e.request.method!=='GET'||e.request.url.includes('api.themoviedb.org')||e.request.destination==='audio'||e.request.headers.has('range'))return;
 const img=e.request.destination==='image';
 e.respondWith(img?caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(e.request,y));return x})):
  fetch(e.request,{cache:'no-cache'}).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(e.request,y));return x}).catch(()=>caches.match(e.request)));
});
