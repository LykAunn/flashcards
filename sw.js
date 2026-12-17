// Flashcards offline support. Version 272d11068e: changing this file is what makes phones fetch the new app.
const CACHE='flashcards-272d11068e';
const FILES=["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('flashcards-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    // Pages: try the network for up to 3 s so updates arrive, otherwise use the saved copy.
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const net=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),3000))]);if(net.ok)c.put('index.html',net.clone());return net}
      catch(err){return (await c.match('index.html'))||(await c.match('./'))||Response.error()}})());return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
});
