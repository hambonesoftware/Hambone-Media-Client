"use strict";
const $=id=>document.getElementById(id);
const demo=[
{title:"The Last Meridian",file:"last-meridian",meta:"2026 · Sci-fi · 1h 58m",kind:"movies",summary:"At the edge of a fractured world, a lone cartographer follows a signal that could rewrite the map of humanity.",progress:64},
{title:"Beneath the Quiet",file:"beneath-quiet",meta:"2025 · Thriller · 1h 44m",kind:"movies",summary:"A remote village guards a secret buried under the still water of its lake.",progress:31},
{title:"Northbound",file:"northbound",meta:"2026 · Adventure · 2h 06m",kind:"movies",summary:"An unexpected winter journey through the mountains brings two strangers together.",progress:12},
{title:"The Glass Orchard",file:"glass-orchard",meta:"2026 · Drama · Season 1",kind:"shows",summary:"Three generations return to an abandoned orchard and unravel its luminous history."},
{title:"Ash & Atlas",file:"ash-atlas",meta:"2025 · Fantasy · Season 2",kind:"shows",summary:"Two unlikely companions wander a world where forgotten places wake with each sunrise."},
{title:"Afterlight",file:"afterlight",meta:"2026 · Mystery · 1h 37m",kind:"movies",summary:"A photographer captures an impossible light on the horizon and follows it into the unknown."}
];
function el(tag,text,klass){const e=document.createElement(tag);if(klass)e.className=klass;if(text)e.textContent=text;return e;}
function poster(item){const p=el("div","","poster"),img=el("img");img.src="art/"+item.file+".webp";img.alt="";p.append(img);return p;}
function card(item,wide){const c=el("article","","card"),b=el("button","","poster-button");b.setAttribute("aria-label","Details "+item.title);const p=poster(item);if(wide&&item.progress){const bar=el("progress","","progress-track");bar.max=100;bar.value=item.progress;bar.setAttribute("aria-label","Demo watch progress");p.append(bar);}b.append(p);b.onclick=()=>showDetails(item);c.append(b,el("h3",item.title,"card-title"),el("p",item.meta,"detail"));return c;}
function shelf(title,items,wide=false){const s=el("section","","shelf"),h=el("div","","shelf-header"),row=el("div","","shelf-track"+(wide?" resume":""));h.append(el("h2",title));const more=el("button","View all →");more.onclick=()=>showView(title==="Continue watching"?"continue":title==="Movies"?"movies":title==="Shows"?"shows":"library");h.append(more);for(const i of items)row.append(card(i,wide));s.append(h,row);$("demo-shelves").append(s);}
function showDetails(item){$("demo-poster").replaceChildren(...poster(item).childNodes);$("demo-title").textContent=item.title;$("demo-meta").textContent=item.meta;$("demo-summary").textContent=item.summary;$("demo-sheet").showModal();}
function showView(view,query=""){for(const b of document.querySelectorAll("[data-demo]")){if(b.dataset.demo===view)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");}$("demo-hero").hidden=view!=="home";$("demo-intro").hidden=view==="home";$("demo-grid").replaceChildren();$("demo-shelves").replaceChildren();
 if(view==="home"){shelf("Continue watching",demo.filter(i=>i.progress),true);shelf("Recently added",[demo[5],demo[3],demo[2],demo[0],demo[1],demo[4]]);shelf("Movies",demo.filter(i=>i.kind==="movies"));shelf("Shows",demo.filter(i=>i.kind==="shows"));return;}
 $("demo-heading").textContent=({library:"Library",movies:"Movies",shows:"Shows",continue:"Continue watching",favorites:"Favorites",collections:"Collections"})[view]||"Library";
 const list=demo.filter(i=>(view==="movies"||view==="shows"?i.kind===view:view==="continue"?i.progress:view==="favorites"?["Northbound","Afterlight"].includes(i.title):true)&&(!query||i.title.toLowerCase().includes(query.toLowerCase())));
 for(const i of list)$("demo-grid").append(card(i,false));}
function connect(){if($("demo-sheet").open)$("demo-sheet").close();$("connect-dialog").showModal();}
for(const id of ["connect-open","connect-footer","demo-play","demo-sheet-connect"])$(id).onclick=connect;
$("connect-close").onclick=()=>$("connect-dialog").close();$("demo-close").onclick=()=>$("demo-sheet").close();$("demo-detail").onclick=()=>showDetails(demo[0]);
for(const b of document.querySelectorAll("[data-demo]"))b.onclick=()=>showView(b.dataset.demo);
$("demo-search-form").onsubmit=e=>{e.preventDefault();showView("library",$("demo-search").value);};
showView("home");
