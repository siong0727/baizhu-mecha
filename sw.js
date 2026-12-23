/* 白蛛机甲: opens the game without a network. Nothing in here depends on the version of the game.
   The page: from the network, and when that takes longer than 3.5 seconds or fails, the last version that is complete in the store (boot-web.js puts it there).
   The pieces under app/: their names change with their content, so what is in the store is right. Everything else goes to the network as usual. */
'use strict';
const HOME=new URL('./',self.location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const at=u.origin+u.pathname;
 if(r.mode==='navigate'){if(at===HOME||at===HOME+'index.html')e.respondWith(page(u.searchParams.has('old')));return}
 if(at.startsWith(HOME+'app/'))e.respondWith(piece(r,at));
});
const kept=()=>caches.open('baizhu-shell').then(c=>c.match(HOME));
async function page(old){
 if(old){const k=await kept();if(k)return k}
 const stop=new AbortController(),net=fetch(HOME,{cache:'no-cache',signal:stop.signal}),late=new Promise(r=>setTimeout(r,3500));let r=null;setTimeout(()=>stop.abort(),25000);
 try{r=await Promise.race([net,late])}catch(e){/* no network */}
 if(r&&r.ok)return r;const k=await kept();return k||net;
}
async function piece(r,at){const c=await caches.open('baizhu-app'),k=await c.match(at);return k||fetch(r)}
