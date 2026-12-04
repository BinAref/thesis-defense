// Release v16 — cache every resource before activating the new release.
importScripts('src/config/precache.js');
const CACHE=self.TD_RELEASE.cacheName;
const ROOT=new URL('./',self.location.href);
const READY=new URL('__offline_ready__',ROOT).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(self.TD_RELEASE.files.map(path=>new Request(new URL(path,ROOT),{cache:'reload'})));
    await cache.put(READY,new Response('ready'));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(self.TD_RELEASE.prefix)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
    for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true}))client.postMessage({type:'offline-ready'});
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
  if(url.searchParams.has('refresh')){event.respondWith(fetch(request,{cache:'no-store'}));return;}
  event.respondWith((async()=>{
    const cached=await caches.match(request,{cacheName:CACHE});if(cached)return cached;
    if(request.mode==='navigate'){const shell=await caches.match(new URL('index.html',ROOT).href,{cacheName:CACHE});if(shell)return shell;}
    return fetch(request);
  })());
});

self.addEventListener('message',event=>{
  if(event.data?.type!=='refresh-cache'||!event.ports[0])return;
  event.waitUntil((async()=>{const port=event.ports[0];try{
    const nonce=Date.now().toString();
    const freshUrl=path=>{const url=new URL(path,ROOT);url.searchParams.set('refresh',nonce);return url;};
    const manifest=await fetch(freshUrl('src/config/precache.js'),{cache:'no-store'});
    if(!manifest.ok||!(await manifest.text()).includes('"'+CACHE+'"'))throw Error('New release available; retry update');
    const entries=await Promise.all(self.TD_RELEASE.files.map(async path=>{const response=await fetch(freshUrl(path),{cache:'no-store'});if(!response.ok)throw Error('Unavailable: '+path);return [new URL(path,ROOT).href,response];}));
    const cache=await caches.open(CACHE);await Promise.all(entries.map(([url,response])=>cache.put(url,response)));await cache.put(READY,new Response('ready'));port.postMessage({ok:true});
  }catch(error){port.postMessage({ok:false,error:String(error.message||error)});}})());
});
