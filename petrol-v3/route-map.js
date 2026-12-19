'use strict';
(()=>{
 const order=['Intense','Rich','Classic','Bright','Delicate','Tea-like','Mellow','Light','Ultra light'];
 const sources=['Delicate','Bright','Classic','Rich','Intense'];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mapState({route='Direct',source=5,finish='Classic'}={}){
  const start=route==='Direct'?finish:sources[source-1];
  return {route,start,finish,startIndex:order.indexOf(start),finishIndex:order.indexOf(finish)};
 }
 window.evoRouteMapState=mapState;
 function routeDiagram(state){
  const plus=!document.getElementById('kob-app').classList.contains('ejh-plus-off'),y=i=>32+i*47,left=95,right=285,colours=['#4e301f','#70482f','#96643f','#bd986c','#dfc7a5'];
  const diluting=state.route==='Dilution'&&state.startIndex>=0&&state.startIndex<5&&state.finishIndex>state.startIndex;
  let svg='<path d="M95 32V220" stroke="#CC1A25" stroke-width="5" fill="none"/><path d="M285 55.5V'+(plus?384.5:196.5)+'" stroke="#FFF1E1" stroke-width="3" fill="none"/>';
  if(diluting){const a=y(state.startIndex),b=y(state.finishIndex-1)+23.5;svg+='<path d="M122 '+a+'H285V'+b+'" fill="none" stroke="#99C4E0" stroke-width="4"/><path d="m191 '+(a-5)+' 8 5-8 5m89 '+((a+b)/2-4)+' 5 7 5-7" fill="none" stroke="#99C4E0" stroke-width="1.5"/>';}
  for(let i=0;i<5;i++){const selected=state.route==='Direct'&&state.finishIndex===i,interchange=diluting&&state.startIndex===i,cy=y(i);if(interchange)svg+='<path d="M95 '+(cy-10)+'H122A10 10 0 0 1 122 '+(cy+10)+'H95A10 10 0 0 1 95 '+(cy-10)+'Z" fill="#1C343F" stroke="#FFF1E1" stroke-width="1"/><circle cx="122" cy="'+cy+'" r="7" fill="'+colours[i]+'" stroke="#99C4E0" stroke-width="3"/>';svg+='<circle cx="95" cy="'+cy+'" r="'+(selected?11:7)+'" fill="'+colours[i]+'" stroke="'+(selected?'#FFF1E1':interchange?'#CC1A25':'#FFF1E1')+'" stroke-width="'+(selected?3:1.5)+'"/>';svg+=selected?'<rect x="0" y="'+(cy-14)+'" width="80" height="28" fill="#CC1A25"/><text x="40" y="'+(cy+5)+'" text-anchor="middle" class="erm-ticket-label">'+esc(order[i])+'</text>':'<text x="80" y="'+(cy+5)+'" text-anchor="end">'+esc(order[i])+'</text>';}
  for(let i=1;i<(plus?order.length:5);i++){const selected=diluting&&state.finishIndex===i,cy=y(i-1)+23.5;svg+='<circle cx="285" cy="'+cy+'" r="'+(selected?11:7)+'" fill="'+(i<5?colours[i]:['var(--evo-tea-like)','var(--evo-mellow)','var(--evo-light)','var(--evo-ultra-light)'][i-5])+'" stroke="'+(selected?'#FFF1E1':'#FFF1E1')+'" stroke-width="'+(selected?3:1.5)+'"/>';svg+=selected?'<rect x="300" y="'+(cy-14)+'" width="80" height="28" fill="#99C4E0"/><text x="340" y="'+(cy+5)+'" text-anchor="middle" class="erm-ticket-label erm-light-label">'+esc(order[i])+'</text>':'<text x="303" y="'+(cy+5)+'">'+esc(order[i])+'</text>';}
  svg+='<rect x="10" y="-55" width="170" height="30" fill="#CC1A25"/><text x="95" y="-35" text-anchor="middle" class="erm-method-ticket">Direct</text><text x="95" y="-7" text-anchor="middle" class="erm-method-note">Plan by brew water</text><rect x="200" y="-55" width="170" height="30" fill="#99C4E0"/><text x="285" y="-35" text-anchor="middle" class="erm-method-ticket erm-light-label">Dilution</text><text x="285" y="-7" text-anchor="middle" class="erm-method-note">Plan by finished cup</text>';
  svg+='<g fill="#1C343F"><circle cx="10" cy="-40" r="4"/><circle cx="180" cy="-40" r="4"/><circle cx="200" cy="-40" r="4"/><circle cx="370" cy="-40" r="4"/></g>';
  if(plus)svg+='<rect x="199" y="232" width="68" height="24" rx="4" fill="#99C4E0"/><text x="233" y="249" text-anchor="middle" class="erm-method-ticket erm-light-label">EVO+</text>';
  return svg.replace(/<circle cx="(95|285)" cy="([^"]+)" r="11" fill="([^"]+)" stroke="#FFF1E1" stroke-width="3"\/>/g,(_,x,cy,fill)=>'<circle cx="'+x+'" cy="'+cy+'" r="14" fill="#1C343F" stroke="#FFF1E1" stroke-width="1.5"/><circle cx="'+x+'" cy="'+cy+'" r="9" fill="'+fill+'" stroke="#FFF1E1" stroke-width="2"/>');
 }
 window.evoRouteMapDiagram=routeDiagram;
 function aboutArtwork(){
  // Same server/scale paths and FB45 SVG used by the rendered Learn EVO 08/08.
  const server=`<svg viewBox="0 0 160 132" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M59 8h42l-3 17c0 21 21 52 24 65q2 12-12 12H50q-14 0-12-12c3-13 24-44 24-65zM104 28q34-4 24 24l-13 13M44 92q36 8 72 0"/><rect x="26" y="106" width="108" height="23" rx="5"/><rect x="59" y="110" width="42" height="15" rx="2"/><text x="80" y="121" text-anchor="middle" stroke="none" fill="currentColor" font-family="Arial" font-size="11">0 g</text></svg>`;
  const dilution=`<svg viewBox="0 0 160 230" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M40 15h66l-7 54q-24 9-52 0zM106 27h12q24 19-15 28M46 52h54M80 124v12m-5-5 5 5 5-5M80 85C78 93 68 100 68 108a12 12 0 0 0 24 0c0-8-10-15-12-23"/><path d="M40 145h66l-7 54q-24 9-52 0zM106 157h12q24 19-15 28M43 164h60"/><text x="77" y="223" text-anchor="middle" stroke="none" fill="currentColor" font-family="Arial" font-size="11">Your finished cup</text></svg>`;
  return `<h2>Two routes.<br>Two ways to plan.</h2><section class="erm-lesson"><h3><b class="erm-method-strip">Direct</b><span>Plan by brew water</span></h3><div class="erm-lesson-grid"><div class="erm-approved-setup"><img src="petrol-v3/art/fb45-line.svg" alt="FB45 brewer on server and scale">${server}</div><div class="erm-numbered"><section><small>01</small><h4>Water</h4><p>Choose the water you brew with.</p></section><section><small>02</small><h4>Strength</h4><p>Choose your EVO station.</p></section><section><small>03</small><h4>Brew</h4><p>EVO calculates the coffee dose.</p></section></div></div></section><section class="erm-lesson"><h3><b class="erm-method-strip erm-method-dilution">Dilution</b><span>Plan by finished cup</span></h3><div class="erm-lesson-grid"><div class="erm-dilution-art">${dilution}</div><div class="erm-numbered"><section><small>01</small><h4>Your cup</h4><p>Choose finished size and strength.</p></section><section><small>02</small><h4>Brew stronger</h4><p>EVO calculates the starting brew.</p></section><section><small>03</small><h4>Add water</h4><p>Reach your chosen finish.</p></section></div></div></section><p class="erm-lesson-note">The map shows the journey. Your ticket gives the quantities.</p>`;
 }
 let modal,returnFocus;
 function close(){const about=modal?.querySelector('.erm-about[open]');if(about){about.open=false;about.querySelector('summary').focus();return;}modal?.close();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
 window.openEvoRouteMap=(options={})=>{
  const state=mapState(options);
  if(!modal){modal=document.createElement('dialog');modal.id='evoRouteMap';document.getElementById('kob-app').append(modal);modal.addEventListener('cancel',e=>{e.preventDefault();close();});modal.addEventListener('click',e=>{
   if(e.target.closest('[data-map-back]'))close();
   if(e.target.closest('[data-map-home]')){const parent=returnFocus?.closest('dialog');modal.close();if(parent?.open)parent.close();document.getElementById('methodHome')?.click();}
   const external=e.target.closest('[data-map-external]');if(external)document.getElementById(external.dataset.mapExternal)?.click();
  });modal.addEventListener('toggle',e=>{if(!e.target.matches('.erm-about'))return;const opened=e.target.open;modal.querySelector('header button').setAttribute('aria-label',opened?'Back to the map':'Back to previous screen');modal.querySelector('.erm-return').textContent=opened?'‹ Back to the map':'‹ '+modal.dataset.returnLabel;},true);}
  returnFocus=document.activeElement;
  modal.dataset.route=state.route;
  const diagram=routeDiagram(state);
  const journey=state.route==='Direct'?`Direct → ${state.finish}`:`${state.start} → ${state.finish}`;
  const ticket=options.ticket;
  const ticketMarkup=ticket?`<article class="erm-brew-ticket" aria-label="Your selected brew ticket"><div class="erm-compact-band"><b>${esc(ticket.label)}</b>${state.route==='Dilution'?`<span class="erm-via">via ${esc(state.start)}</span>`:''}<span class="erm-ticket-logo"><svg viewBox="0 0 248 86" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6 14h52v10H17v16h35v10H17v16h41v10H6zM73 14h13l27 48 27-48h13l-35 62h-10z"/><ellipse cx="192" cy="45" rx="31" ry="29" fill="none" stroke="currentColor" stroke-width="10"/><path d="m204 38 24-25" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="240" cy="71" r="5" fill="#CC1A25"/></svg></span></div><div class="erm-compact-values"><div class="erm-brew-pair"><div><small>COFFEE</small><b>${esc(ticket.dose)}</b></div><div><small>BREW WATER</small><b>${esc(ticket.water)}</b></div></div><div class="erm-compact-add">${state.route==='Dilution'?`<small>ADD WATER</small><b>${esc(ticket.added)}</b>`:''}</div><div class="erm-compact-cup"><small>FINISHED CUP</small><b>${esc(ticket.finished)}</b></div></div></article>`:'';
  const backLabel=(window.kodeActivePlannerRecipe?.method||window.kodeSelectedBrewMethod)==='EVO_LR'?'Back to Brew with EVO LR':options.returnLabel||'Back to my ticket';
  modal.dataset.returnLabel=backLabel;
  modal.innerHTML=`<div class="erm-shell"><header><button type="button" data-map-back>‹ Back</button><span>EVO<span class="erm-dot">.</span></span></header><div class="erm-content"><h2>Two routes.<br>Your destination.</h2><section class="erm-route-headings"><div><h3><i></i>Direct</h3><p>Plan by brew water</p></div><div><h3><i></i>Dilution</h3><p>Plan by finished cup</p></div></section><svg class="erm-diagram" viewBox="0 -70 380 ${document.getElementById('kob-app').classList.contains('ejh-plus-off')?340:490}" role="img" aria-label="Direct serves Intense, Rich, Classic, Bright and Delicate. Dilution travels from a stronger starting station to a lighter finish, with EVO+ shown only when enabled. Current journey: ${esc(journey)}.">${diagram}</svg>${ticketMarkup}</div><button type="button" class="erm-return" data-map-back>‹ ${esc(backLabel)}</button></div>`;
  const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${p}</svg>`;
  const mark=document.querySelector('#kob-app .petrol-header-mark svg')?.outerHTML||'EVO<span class="erm-dot">.</span>';
  const recipes=document.querySelector('#myRecipesButton svg')?.outerHTML||svg('<path d="M6 3h12v18l-6-4-6 4z"/>');
  const settings=document.querySelector('#userSettingsButton svg')?.outerHTML||svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>');
  modal.querySelector('header').innerHTML=`<button type="button" data-map-back aria-label="Back to previous screen">‹ Back</button><button type="button" data-map-home aria-label="Home">${svg('<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>')}</button><span class="erm-brand" aria-label="EVO">${mark}</span><button type="button" data-map-external="myRecipesButton" aria-label="My recipes">${recipes}</button><button type="button" data-map-external="userSettingsButton" aria-label="Settings">${settings}</button>`;
  const selectedMethod=window.kodeActivePlannerRecipe?.method||window.kodeSelectedBrewMethod;
  const selectedLogo=selectedMethod==='EVO_LR'?window.evoLrWordmark:selectedMethod==='TSIM'?window.tsimWordmark:null;
  if(selectedLogo&&modal.querySelector('.erm-ticket-logo'))modal.querySelector('.erm-ticket-logo').innerHTML=selectedLogo;
  if(!modal.open)modal.showModal();modal.querySelector('[data-map-back]').focus({preventScroll:true});
 };
})();
