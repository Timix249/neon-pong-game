const CACHE='neon-night-shift-v4.2';
const ASSETS=['./','./index.html','./arcade.css','./arcade.js','./originals.js','./new-a.js','./new-b.js','./manifest.webmanifest',...['180','192','512'].map(n=>'./assets/icon-'+n+'.png'),...Array.from({length:15},(_,i)=>'./assets/game-'+(i+1)+'.svg')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('neon-night-shift-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return}event.respondWith(caches.match(r).then(hit=>hit??fetch(r)));});
