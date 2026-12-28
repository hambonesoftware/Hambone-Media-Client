"use strict";
document.getElementById("connect-form").addEventListener("submit",event=>{
  event.preventDefault();
  const error=document.getElementById("connect-error");error.textContent="";
  try{
    const value=document.getElementById("server").value.trim(),url=new URL(value);
    if(url.protocol!=="https:"||url.username||url.password||url.pathname!=="/"||url.search||url.hash||!url.hostname)throw Error("Use an HTTPS server origin only, such as https://media.example.home:8096.");
    location.assign(url.origin+"/client/");
  }catch(e){error.textContent=e.message||"Enter a valid HTTPS address.";}
});

if(typeof navigator!=="undefined"&&"serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(()=>{});
