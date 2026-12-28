// Bewaart alleen de laatst geladen pagina, zodat de app ook zonder internet opent en netjes kan melden dat er geen verbinding is.
// Met internet komt alles altijd vers van het net.
const DOOS='deuntje',PAGINA='./';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(DOOS).then(c=>c.add(new Request(PAGINA,{cache:'reload'}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(DOOS).then(c=>c.put(PAGINA,k)).catch(()=>{}))}return r});
  const oud=()=>caches.match(PAGINA,{cacheName:DOOS});
  // Reageert het net niet binnen acht seconden, dan komt de bewaarde pagina.
  const traag=new Promise(ok=>setTimeout(ok,8000)).then(oud).then(r=>r||net);
  e.respondWith(Promise.race([net,traag]).catch(async err=>{const r=await oud();if(r)return r;throw err}));
});
