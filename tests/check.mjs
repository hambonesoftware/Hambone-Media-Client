import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const manifest=JSON.parse(read("public/manifest.webmanifest"));
assert.equal(manifest.scope,"/client/"); assert.equal(manifest.start_url,"/client/");
for(const icon of manifest.icons)assert(fs.existsSync(path.join(root,"public",icon.src.split("/").at(-1))));
assert(!/localStorage|sessionStorage|indexedDB/.test(read("public/app.js")));
const handlers={},cacheNames=[],stored=[],deleted=[];
const shellCache={put:async(p,r)=>stored.push(p)};
const self={location:{origin:"https://media.example"},addEventListener:(n,f)=>handlers[n]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
class Request{constructor(p,opts){this.path=p;this.opts=opts;}}
const caches={open:async n=>{cacheNames.push(n);return shellCache;},keys:async()=>["unrelated","hambone-client-shell-v4","hambone-client-shell-v5","hambone-client-shell-v1.0.0","hambone-client-shell-v1.0.0-2","hambone-client-shell-v1.0.0-3","hambone-client-shell-v1.0.0-4"],delete:async n=>deleted.push(n),match:async p=>({cached:p})};
vm.runInNewContext(read("public/sw.js"),{self,caches,Request,URL,fetch:async req=>({ok:true,redirected:false,req}),Response:{error:()=>({error:true})}});
let pending;handlers.install({waitUntil:p=>pending=p});await pending;
assert.deepEqual(cacheNames,["hambone-client-shell-v1.0.0-4"]);assert.equal(stored.length,7);for(const p of stored)assert(p.startsWith("/client/")&&!p.includes("/api/"));
handlers.activate({waitUntil:p=>pending=p});await pending;assert.deepEqual(deleted,["hambone-client-shell-v4","hambone-client-shell-v5","hambone-client-shell-v1.0.0","hambone-client-shell-v1.0.0-2","hambone-client-shell-v1.0.0-3"]);
function intercept(url,{method="GET",mode="cors",range=false}={}){
 let result;handlers.fetch({request:{url,method,mode,headers:{has:n=>range&&n==="Range"}},respondWith:r=>result=r});return result;
}
for(const p of ["/api/auth/me","/api/media/1/stream","/api/media/1/artwork","/api/hls/abc/master.m3u8","/hls.js","/client/private.json","/client/app.js?x=1"])assert.equal(intercept("https://media.example"+p),undefined,p);
assert.equal(intercept("https://other.example/client/app.js"),undefined);
assert.equal(intercept("https://media.example/client/app.js",{range:true}),undefined);
assert.equal(intercept("https://media.example/client/app.js",{method:"POST"}),undefined);
assert.equal((await intercept("https://media.example/client/app.js")).cached,"/client/app.js");
assert((await intercept("https://media.example/client/",{mode:"navigate"})).ok);
let submit,redirected,error={textContent:""},server={value:""};
vm.runInNewContext(read("pages/connect.js"),{URL,location:{assign:v=>redirected=v},document:{getElementById:id=>id==="connect-form"?{addEventListener:(_,f)=>submit=f}:id==="server"?server:error}});
for(const input of ["http://host:8096","https://u:p@host","https://host/library","https://host/?token=x","https://host/#secret","javascript:alert(1)"]){
 redirected=undefined;server.value=input;submit({preventDefault(){}});assert.equal(redirected,undefined,input);assert(error.textContent);
}
server.value="https://192.168.1.5:8096";submit({preventDefault(){}});assert.equal(redirected,"https://192.168.1.5:8096/client/");
console.log("PASS: manifest/icon files, no browser credential storage, service-worker exact public allowlist and bypass, HTTPS connect validation");
const publicManifest=JSON.parse(read("pages/manifest.webmanifest"));
assert.equal(publicManifest.start_url,"./");assert.equal(publicManifest.scope,"./");
const publicHandlers={},publicStored=[];
const publicSelf={location:{href:"https://hambonesoftware.github.io/Hambone-Media-Client/sw.js"},addEventListener:(n,f)=>publicHandlers[n]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
const publicCaches={open:async()=>({put:async(p,r)=>publicStored.push(p)}),keys:async()=>[],match:async p=>({cached:p})};
vm.runInNewContext(read("pages/sw.js"),{self:publicSelf,caches:publicCaches,Request,URL,fetch:async req=>({ok:true,redirected:false,req}),Response:{error:()=>({error:true})}});
publicHandlers.install({waitUntil:p=>pending=p});await pending;
assert.equal(publicStored.length,14);assert(publicStored.every(p=>p.startsWith("https://hambonesoftware.github.io/Hambone-Media-Client/")));
function publicIntercept(url,method="GET"){
 let result;publicHandlers.fetch({request:{url,method,mode:"cors",headers:{has:()=>false}},respondWith:r=>result=r});return result;
}
for(const url of ["https://192.168.1.5:8096/api/auth/me","https://192.168.1.5:8096/client/","https://hambonesoftware.github.io/api/media","https://hambonesoftware.github.io/Hambone-Media-Client/connect.js?host=example"])assert.equal(publicIntercept(url),undefined,url);
assert.equal((await publicIntercept("https://hambonesoftware.github.io/Hambone-Media-Client/connect.js")).cached,"https://hambonesoftware.github.io/Hambone-Media-Client/connect.js");
console.log("PASS: installable public launcher, subpath-scoped shell, no private-origin interception");
