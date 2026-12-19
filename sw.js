const VER="jard-v4-3";
const LOCAL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
const CDN=["https://cdn.jsdelivr.net/npm/@ericblade/quagga2@1.8.4/dist/quagga.min.js","https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{
  const c=await caches.open(VER);
  await c.addAll(LOCAL);
  await Promise.all(CDN.map(async u=>{try{await c.put(u,await fetch(u,{mode:"no-cors"}))}catch(_){}}));
  await self.skipWaiting()})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==VER)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url),same=u.origin===location.origin,cdn=CDN.includes(r.url);
  if(!same&&!cdn)return;
  if(r.mode==="navigate"){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(VER).then(c=>c.put("index.html",y));return x}).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(x=>{if(x&&(x.ok||x.type==="opaque")){const y=x.clone();caches.open(VER).then(c=>c.put(r,y))}return x}).catch(()=>hit);
    return hit||net}))});
