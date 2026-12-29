const cache='zhixi-2',assets=['./','./index.html','./style.css','./app.js','./bank.js','./store.js','./hills.svg','./icon.png','./large.png','./app.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zhixi-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).then(async r=>{if(r.ok&&assets.some(a=>new URL(a,self.registration.scope).href===e.request.url)){let c=await caches.open(cache);await c.put(e.request,r.clone())}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))} 
