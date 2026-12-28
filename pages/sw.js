"use strict";
const BASE=new URL("./",self.location.href);
const CACHE="hambone-public-launcher-v2";
const shell=new URL("./",BASE).href;
const assets=["./","style.css","connect.js","manifest.webmanifest","icon-192.png","icon-512.png","demo.js","art/hero.webp","art/last-meridian.webp","art/beneath-quiet.webp","art/northbound.webp","art/glass-orchard.webp","art/ash-atlas.webp","art/afterlight.webp"].map(p=>new URL(p,BASE).href);
const allowed=new Set(assets);
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(assets.map(async url=>{const response=await fetch(new Request(url,{credentials:"omit",cache:"reload"}));if(!response.ok||response.redirected)throw Error("Launcher shell unavailable");await cache.put(url,response);}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith("hambone-public-launcher-")&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==BASE.origin||url.search||req.headers.has("Range"))return;
 if(req.mode==="navigate"&&(url.href===shell||url.href===new URL("index.html",BASE).href)){event.respondWith(fetch(req).catch(async()=>await caches.match(shell,{cacheName:CACHE})||Response.error()));return;}
 if(!allowed.has(url.href)||url.href===shell)return;
 event.respondWith((async()=>await caches.match(url.href,{cacheName:CACHE})||fetch(req))());
});
