// Zwischenspeicher: Spieldateien nur neu laden, wenn sie sich geändert haben
const C='syg-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('syg-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  if(u.searchParams.has('v')||/\/fonts\/|icon-/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(r);if(h)return h;const a=await fetch(r);if(a.ok){const k=a.clone();e.waitUntil((async()=>{try{for(const q of await c.keys()){const w=new URL(q.url);if(w.pathname===u.pathname&&w.search!==u.search)await c.delete(q)}await c.put(r,k)}catch(x){}})())}return a})());return}
  if(r.mode==='navigate')e.respondWith((async()=>{const c=await caches.open(C);try{const a=await fetch(r,{cache:'no-cache'});if(a.ok)e.waitUntil(c.put('./',a.clone()).catch(()=>{}));return a}catch(x){const h=await c.match('./');if(h)return h;throw x}})())});
