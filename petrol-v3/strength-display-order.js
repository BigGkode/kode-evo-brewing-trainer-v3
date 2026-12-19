'use strict';
/* Presentation order only. Recipe IDs, array indexes and option values stay intact. */
document.addEventListener('DOMContentLoaded',()=>{
 const app=document.getElementById('kob-app');if(!app)return;
 const order=['Intense','Rich','Classic','Bright','Delicate','Tea-like','Mellow','Light','Ultra light'];
 function station(node){const explicit=node.dataset?.finish||node.dataset?.ecLighter;if(order.includes(explicit))return explicit;const candidates=[...node.querySelectorAll(':scope>strong,:scope>span,:scope>th')].map(el=>el.textContent.trim());candidates.push((node.textContent||'').trim());for(const value of candidates){const found=order.find(name=>value===name||value.startsWith(name));if(found)return found;}return null;}
 function update(){
  for(const parent of app.querySelectorAll('*')){if(parent.children.length<2||parent.children.length>12||parent instanceof SVGElement)continue;const children=[...parent.children],labels=children.map(station);if(labels.some(n=>!n)||new Set(labels).size!==labels.length)continue;const sorted=children.slice().sort((a,b)=>order.indexOf(station(a))-order.indexOf(station(b)));if(sorted.every((el,i)=>el===children[i]))continue;const selected=parent.tagName==='SELECT'?parent.value:null;parent.append(...sorted);if(selected!==null)parent.value=selected;}
  for(const el of app.querySelectorAll('.ej-direct-directions,.k5-directions,.sc-directions,.ec-directions')){const items=[...el.children];if(items.length===2&&/Lighter|Weaker|Stronger/.test(el.textContent)){if(items[0].textContent!=='← Stronger')items[0].textContent='← Stronger';if(items[1].textContent!=='Lighter →')items[1].textContent='Lighter →';}}
  for(const el of app.querySelectorAll('[aria-label*="from Delicate through Bright"]'))el.setAttribute('aria-label','EVO strength scale from Intense through Rich, Classic and Bright to Delicate. Classic is the reference.');
 }
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;update();});}).observe(app,{childList:true,subtree:true});update();
 window.evoStrengthDisplayOrder=Object.freeze(order.slice());
});
