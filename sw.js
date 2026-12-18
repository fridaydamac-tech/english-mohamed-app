const CACHE='eng-a1-v4';
const CORE=['./','./index.html','./audio1.js','./audio2.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);})); }).then(function(){ return self.clients.claim(); }));
});
function isShell(url,req){
  if(req.mode==='navigate') return true;
  return url.pathname==='/'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/sw.js');
}
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var url=new URL(e.request.url);
  if(url.origin!==location.origin) return;
  if(isShell(url,e.request)){
    e.respondWith(fetch(e.request).then(function(res){
      if(res && res.status===200){ var copy=res.clone(); caches.open(CACHE).then(function(c){ c.put(e.request,copy).catch(function(){}); }); }
      return res;
    }).catch(function(){ return caches.match(e.request,{ignoreSearch:true}).then(function(hit){ return hit||caches.match('./index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){
    if(hit) return hit;
    return fetch(e.request).then(function(res){
      if(res && res.status===200){ var copy=res.clone(); caches.open(CACHE).then(function(c){ c.put(e.request,copy).catch(function(){}); }); }
      return res;
    });
  }));
});
