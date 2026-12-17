'use strict';
// Keep the established engine lesson indices for brew/practice return paths.
window.kodeFiveScreenLearning=true;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),seat=by('learnSeatSlide'),pour=by('learnPourSlide');
 const route=[0,1,3,7],panels=['approvedLearnSlide','learnEquipmentSlide','learnPourSlide','learnSeatSlide'].map(by);
 if(!seat||!pour)return;
 app.classList.add('learn-five-flow');
 for(const [i,panel] of panels.entries()){
  panel.setAttribute('aria-label','Learn EVO · '+['Meet EVO','Your equipment','Practise your pour','Your first Classic'][i]+' · '+(i+1)+' of 5');
  panel.querySelectorAll('.learn-eight-count,.practice-kicker>span:last-child').forEach(count=>count.textContent='0'+(i+1)+' / 05');
  const dots=panel.querySelector('.learn-shared-dots');
  const after=document.createElement('button');after.type='button';after.disabled=true;after.setAttribute('aria-label','Step 5: Understand your cup, after brewing');dots?.append(after);
 }
 const equipment=by('learnEquipmentSlide');
 equipment.querySelector('h2').textContent='Your equipment';
 equipment.querySelector('.practice-subtitle').textContent='Choose your kettle and scales.';
 for(const button of equipment.querySelectorAll('[data-choice]')){
  const scale=button.dataset.choice==='scale';
  button.textContent=scale?button.dataset.value+' g':button.dataset.value==='0'?'Gooseneck':'Traditional';
 }
 equipment.querySelectorAll('.eps-equipment-label').forEach(label=>{if(label.textContent==='Scales')label.textContent='Scales · smallest weight shown';});
 const equipmentIntro=document.createElement('p');equipmentIntro.className='e5-equipment-intro';equipmentIntro.textContent='EVO adapts the pouring guidance and timings to your kettle and scales.';
 equipment.querySelector('.practice-subtitle').after(equipmentIntro);
 const equipmentWhy=equipment.querySelector('[data-action="why"]');if(equipmentWhy){const legend=equipment.querySelector('fieldset .eps-equipment-label');const row=document.createElement('span');row.className='e5-kettle-heading';const label=document.createElement('span');label.textContent=legend.textContent;row.append(label,equipmentWhy);legend.replaceChildren(row);legend.classList.add('e5-kettle-legend');}
 equipment.querySelector('.equipment-guidance-note').innerHTML='<dl class="e5-kit"><div><dt>Brewer</dt><dd>FB45</dd></div><div><dt>Filter paper</dt><dd>Wave 185/45</dd></div><div><dt>Have ready</dt><dd>Server</dd></div></dl>';
 equipment.querySelector('.learn-shared-forward').textContent='Next →';
 const setup=document.createElement('p');setup.className='e5-practice-setup';setup.innerHTML='<span>Fit the paper. Set scales to <strong>0 g.</strong></span><span>Use <strong>cold water</strong> in your kettle.</span>';
 pour.querySelector('.practice-subtitle').after(setup);
 const pourFoundation=document.createElement('p');pourFoundation.className='e5-pour-foundation';pourFoundation.textContent='Height, circle size and rhythm work together. Practise until the movement feels natural.';pour.querySelector('.practice-subtitle').after(pourFoundation);
 const waterSetup=document.createElement('p');waterSetup.className='e5-water-setup';waterSetup.innerHTML='<strong>For your water-only practice</strong><br>Fit the paper. Place the setup on scales and zero to 0 g. Fill your kettle with cold water.';equipment.querySelector('.equipment-guidance-note').after(waterSetup);
 pour.querySelector('[data-action="practice"]').textContent='Practise with the guide →';
 // The approved fourth screen combines preparation, recipe and readiness.
 const art=seat.querySelector('.li-setup')?.outerHTML||'';
 seat.querySelector('.practice-copy').innerHTML='<h2>Your first Classic</h2><p class="practice-subtitle">Your reference cup.</p><div class="e5-ticket"><div>Classic · Direct</div><section><span>Coffee<strong>14 g</strong></span><span>Brew water<strong>250 g</strong></span><span>Temperature<strong>94°C</strong></span></section></div><h3 class="e5-section-title">Get ready</h3><div class="e5-prepare e5-prepare-simple"><div class="e5-art">'+art+'</div><ul class="e5-ready-list"><li>Dry Wave 185 paper seated.</li><li>14 g freshly ground coffee (on the finer side of filter), gently levelled.</li><li>Full setup on scales. Zero to 0 g.</li></ul></div><h3 class="e5-section-title">Your EVO sequence</h3><ol class="e5-timings"><li><span>1 · Bloom</span><b data-e5-bloom></b></li><li><span>2 · Delay after bloom</span><b>60 s</b></li><li><span>3 · Pour</span><b data-e5-pour></b></li></ol><p class="e5-time-note">Target <strong data-e5-target></strong> · first pour to last drips.</p>';
 const classicHeading=seat.querySelector('.practice-copy>h2'),classicBand=seat.querySelector('.e5-ticket>div');
 classicHeading.textContent='Classic · Your reference brew';
 classicBand.replaceChildren(classicHeading);
 const ticketTitle=document.createElement('h2');ticketTitle.className='e5-ticket-title';ticketTitle.textContent='Your first brew ticket';seat.querySelector('.e5-ticket').before(ticketTitle);
 seat.querySelector('.practice-copy>.practice-subtitle').remove();
 seat.querySelector('.e5-timings').classList.add('e5-horizontal-sequence');
 seat.querySelector('.e5-timings').innerHTML='<li><span>BLOOM</span><b>100 g</b><small data-e5-bloom></small></li><li><span>DELAY</span><b>60 s</b><small>After bloom</small></li><li><span>POUR</span><b>Add 150 g</b><small data-e5-pour></small></li>';
 const sequenceTechnique=document.createElement('p');sequenceTechnique.className='e5-sequence-technique';sequenceTechnique.textContent='Use the EVO technique for both pours.';seat.querySelector('.e5-timings').before(sequenceTechnique);
 const finalWeight=document.createElement('p');finalWeight.className='e5-final-weight';finalWeight.textContent='Finish at 250 g total on your scales.';seat.querySelector('.e5-timings').after(finalWeight);
 let stamp='';
 function syncClassic(){
  const traditional=window.kodeKettleType==='traditional',trial=Number(window.kodeTraditionalRate),rate=traditional?([12,15,18].includes(trial)?trial:15):10;
  const target=app.querySelector('.focus-target strong')?.textContent.trim()||'Your recipe target',key=rate+'|'+target;
  if(stamp===key)return;stamp=key;
  pourFoundation.hidden=true;
  setup.hidden=true;
  waterSetup.hidden=false;
  if(!traditional){pour.querySelector('h2').textContent='Learn EVO | POUR';pour.querySelector('.practice-subtitle').innerHTML='<span class="evo-kettle-version">Gooseneck version</span>';}
  const sequenceHeading=seat.querySelector('.e5-timings').previousElementSibling.previousElementSibling;
  sequenceHeading.textContent='Your EVO sequence';
  sequenceTechnique.hidden=!traditional;
  seat.querySelector('[data-e5-bloom]').textContent='in '+Math.round(100/rate)+' s';
  seat.querySelector('[data-e5-pour]').textContent='in '+Math.round(150/rate)+' s';
  seat.querySelector('[data-e5-target]').textContent=target;
 }
 syncClassic();new MutationObserver(syncClassic).observe(by('foundationPrep'),{attributes:true,attributeFilter:['hidden','data-lesson']});document.addEventListener('change',syncClassic);
 const target=app.querySelector('.focus-target strong');if(target)new MutationObserver(syncClassic).observe(target,{childList:true,subtree:true,characterData:true});
 const feedback=app.querySelector('.ej-classic-feedback');
 if(feedback){
  feedback.classList.add('e5-result');feedback.querySelector('h2').textContent='Understand your cup';
  const header=panels[0].querySelector('.practice-top').cloneNode(true);header.classList.add('e5-result-header');
  const actions=[()=>{feedback.close();window.returnToKodePreviousBrewStep?.();},()=>{feedback.close();by('methodHome').click();},null,()=>{feedback.close();by('myRecipesButton').click();},()=>{feedback.close();by('userSettingsButton').click();}];
  [...header.children].forEach((button,i)=>{button.removeAttribute('data-lesson-nav');button.removeAttribute('data-action');if(actions[i])button.onclick=actions[i];});
  const meta=document.createElement('div');meta.className='e5-result-meta';meta.innerHTML='<span>AFTER YOUR CLASSIC</span><span>05 / 05</span>';feedback.prepend(header,meta);
  feedback.querySelector('[data-feedback-ready]').innerHTML='Discover EVO Direct →';
  feedback.oncancel=event=>{event.preventDefault();feedback.close();window.returnToKodePreviousBrewStep?.();};
 }
 // Catch the current route before legacy delegated Back handlers can exit Learn.
 app.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  const panel=button.closest('#approvedLearnSlide,#learnEquipmentSlide,#learnPourSlide,#learnSeatSlide');
  if(!panel||button.closest('.learn-shared-dots'))return;
  const isBack=button.matches('[data-action="back"],[data-action="previous"],[data-lesson-nav="prepBack"],.petrol-unified-back')||button===panel.querySelector('.learn-shared-footer>button:first-child');
  if(isBack){event.preventDefault();event.stopImmediatePropagation();const i=panels.indexOf(panel);if(i===0)window.openEvoSystemIntroduction?.();else window.selectKodeLearningSlide(route[i-1]);}
 },true);
});
