const CACHE='canasta-v42';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','html2canvas.min.js'];
const STATIC_CDNS=['cdn.jsdelivr.net','unpkg.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.pathname.startsWith('/api/'))return;
  if(u.origin!==self.location.origin){
    if(!STATIC_CDNS.includes(u.hostname))return;
    e.respondWith(caches.match(r).then(hit=>{
      const net=fetch(r).then(res=>{
        if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}
        return res;
      }).catch(()=>hit);
      return hit||net;
    }));
    return;
  }
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}
    return res;
  }).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Promise.reject(new Error('offline'))))));
});
