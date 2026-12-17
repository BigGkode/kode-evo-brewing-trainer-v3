'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app');if(!app||!by('welcomeDiscover'))return;
 const dialog=document.createElement('dialog');dialog.id='fb45Discover';dialog.setAttribute('aria-labelledby','fbd-title');app.append(dialog);
 let page=0,returnFromZone=null;
 const zones=[
 ['Bypass zone','Control water above the coffee bed.','Above the coffee bed, minimal contact between the basket and paper helps control bypass. Ridge Technology™ shapes the paper so water is directed into and through the coffee.','Phase_1-1'],
 ['Extraction zone','Guide water through the coffee.','This zone supports a stable coffee bed, even water distribution and controlled turbulence for more uniform extraction.','Phase_2-1'],
 ['Exit zone','Guide the brewed coffee out.','Receptor Technology™ guides the brewed coffee towards the outlet across the coffee bed. The exit geometry is designed to support even flow and controlled aeration.','Phase_3-1']
 ];
 const image=(name,alt)=>`<img class="fbd-source-art" src="petrol-v3/art/discover-${name}.webp" alt="${alt}">`;
 function close(force=false){if(returnFromZone&&!force){returnFromZone();return;}dialog.querySelector('video')?.pause();dialog.close();}
 function render(){
 dialog.querySelector('video')?.pause();
 const title=['Meet the FB45','Two technologies. One system.'][page];
 const body=page===0?`<div class="fbd-learn-photo"><img src="petrol-v3/art/28aa239b77e9cba5.png" alt="Black KODE FB45 brewer"></div><h3>Water takes the easiest route.</h3><p>The FB45 limits water escaping through the filter’s sides, guiding more through the coffee bed.</p><p>Three zones guide that flow. Explore them below, then discover the technologies behind them.</p><div class="fbd-zones">${zones.map(([name,line,copy,file])=>`<details><summary><b>${name}</b><span aria-hidden="true">＋</span></summary><div class="fbd-zone-detail">${image(file,name+' technical illustration')}<h3>${line}</h3><p>${copy}</p></div></details>`).join('')}</div>`:`<div class="fbd-technologies"><section><h3>Receptor Technology™</h3><div class="fbd-tech-row">${image('Receptor_Tech','Original KODE Receptor Technology detail')}<p>Supports coffee distribution and guides brewed coffee towards the outlet across the bed.</p></div></section><section><h3>Ridge Technology™</h3><div class="fbd-tech-row">${image('Ridge_Tech','Original KODE Ridge Technology detail')}<p>Shapes every filter paper to a consistent geometry, based on the smallest paper in the stack. This maintains paper integrity, controls bypass and ensures repeatable positioning.</p></div></section></div><aside class="fbd-technique-banner"><h3>Your pour matters.</h3><p>To get the best from the FB45’s design, use EVO | POUR—height, flow rate and rotation speed working together.</p></aside>`;
 dialog.innerHTML=`<div class="fbd-shell"><svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><filter id="fbd-line-blue" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feColorMatrix type="matrix" values="0 0 0 0 .663 0 0 0 0 .859 0 0 0 0 .898 2 2 2 0 -.14"/></filter></defs></svg><header><button data-close>‹ Back</button><span class="fbd-brand">EVO<span>·</span></span><button data-home aria-label="Home">⌂</button></header><div class="fbd-meta"><span>DISCOVER THE FB45</span><span>${String(page+1).padStart(2,'0')} / 02</span></div><div class="fbd-content">${page===0?'<div class="fbd-opening-belief"><p>There’s no wrong way to brew coffee.<br><strong>But there could be a smarter way.</strong></p><p>More control. More understanding. More from every bean.</p></div>':''}<h2 id="fbd-title">${title}</h2>${body}</div><footer><button data-back>‹ ${page===0?'Close':'Back'}</button><span class="fbd-dots" aria-label="Step ${page+1} of 2">${[0,1].map(i=>`<i class="${i===page?'active':''}"></i>`).join('')}</span><button class="fbd-next" data-next>${page===0?'Next →':'Learn EVO →'}</button></footer></div>`;
 const shared=app.querySelector('#learnEquipmentSlide .practice-top')||app.querySelector('#foundationPrep .practice-top');
 if(shared){const header=shared.cloneNode(true);header.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));header.classList.add('fbd-shared-header');dialog.querySelector('header').replaceWith(header);[...header.children].forEach((el,i)=>{el.removeAttribute('data-action');el.removeAttribute('data-lesson-nav');el.onclick=()=>{if(i===0)close();else if(i===1){close(true);by('methodHome')?.click();}else if(i===3)by('myRecipesButton')?.click();else if(i===4)by('userSettingsButton')?.click();};});}
 dialog.querySelector('[data-close]')?.addEventListener('click',()=>close());dialog.querySelector('[data-home]')?.addEventListener('click',()=>{close(true);by('methodHome')?.click();});
 dialog.querySelector('[data-back]').onclick=()=>{if(page>0){page--;render();}else close();};
 dialog.querySelector('[data-next]').onclick=()=>{if(page<1){page++;render();}else{close();by('startLearning')?.click();}};
 const content=dialog.querySelector('.fbd-content'),footer=dialog.querySelector('footer');
 // Page title follows the section label, as on the other learning screens.
 const pageTitle=content.querySelector(':scope>h2');if(pageTitle)content.prepend(pageTitle);
 const zonePanel=document.createElement('div');zonePanel.className='fbd-zone-panel';zonePanel.hidden=true;dialog.querySelector('.fbd-shell').append(zonePanel);
 let originSummary=null;
 const returnToOverview=()=>{zonePanel.hidden=true;content.inert=false;footer.inert=false;returnFromZone=null;originSummary?.focus();};
 function showZone(index){
  const [name,line,copy,file]=zones[index];
  zonePanel.innerHTML=`<h2>${name}</h2><div class="fbd-zone-image">${image(file,name+' technical illustration')}</div><h3>${line}</h3><p>${copy}</p><nav class="fbd-zone-nav" aria-label="Brewer zones"><button data-zone-prev>‹ Previous</button><span>${index+1} / ${zones.length}</span><button data-zone-next>${index<zones.length-1?'Next zone →':'Explore the technology →'}</button></nav>`;
  zonePanel.hidden=false;content.inert=true;footer.inert=true;returnFromZone=returnToOverview;zonePanel.scrollTop=0;
  zonePanel.querySelector('[data-zone-prev]').onclick=()=>index>0?showZone(index-1):returnToOverview();
  zonePanel.querySelector('[data-zone-next]').onclick=()=>{if(index<zones.length-1)showZone(index+1);else{page=1;render();}};
 }
 dialog.querySelectorAll('.fbd-zones details').forEach((item,index)=>item.querySelector('summary').addEventListener('click',event=>{event.preventDefault();originSummary=item.querySelector('summary');showZone(index);}));
 }
 dialog.addEventListener('cancel',event=>{if(returnFromZone){event.preventDefault();returnFromZone();}});
 dialog.addEventListener('close',()=>dialog.querySelector('video')?.pause());
 by('welcomeDiscover').addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(window.kodeBrewState?.running)by('simPlay')?.click();page=0;render();dialog.showModal();},true);
});
