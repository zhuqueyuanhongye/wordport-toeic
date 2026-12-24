const cacheName='wordport-toeic-v1';
const root=new URL('./',self.location.href).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.add(root)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate'||!req.url.startsWith(root))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const previous=await cache.match(root);
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),previous?2800:20000);
  try{
   const res=await fetch(req,{signal:ctrl.signal});
   if(res.ok&&res.headers.get('Content-Type')?.includes('text/html')){await cache.put(root,res.clone());return res}
   return previous||res;
  }catch(error){if(previous)return previous;throw error}
  finally{clearTimeout(timer)}
 })());
});