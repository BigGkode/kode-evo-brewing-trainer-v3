'use strict';
// One progression shared by Settings, home entries and learning invitations.
function evoJourneyInitial(saved,existing,dilution){
 const strength=saved?.strength===true||(!saved&&existing)||dilution;
 const classicComplete=saved?.classicComplete===true;
 const everydayReady=saved?.everydayReady===true||(classicComplete&&saved?.showLearn===false);
 return {everydayReady,strength,showLearn:saved?.showLearn!==false,classicComplete,brewFirst:classicComplete||(strength&&(saved?.brewFirst??existing))};
}
window.evoJourneyInitial=evoJourneyInitial;
function evoJourneyHome(strength,dilution){
 return {explore:strength,future:strength&&dilution,brew:!strength?'Start with your guided Classic.':dilution?'Choose your route and start brewing.':'Choose your strength and start brewing.'};
}
window.evoJourneyHome=evoJourneyHome;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),settings=by('userSettings');
 const group=settings?.querySelector('[data-settings-group="Brew routes"]');if(!group)return;
 const key='kode-v3-journey-v1',dilution=by('settingDilution');
 let saved=null,existing=false;try{saved=JSON.parse(localStorage.getItem(key));existing=!!localStorage.getItem('kode-v3-user-settings-v1');}catch{}
 let state=evoJourneyInitial(saved,existing,dilution.checked);
 window.getEvoJourneyProgress=()=>({...state});
 function persist(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
 persist();
 group.classList.add('esa-journey');group.querySelector('summary strong').textContent='Your EVO journey';
 const preferences=settings.querySelector('[data-settings-group="Brew preferences"]');if(preferences)preferences.before(group);
 const fieldset=group.querySelector('fieldset'),original=dilution.closest('label');original.hidden=true;
 fieldset.replaceChildren(original);
 const content=document.createElement('div');content.className='ej-content';
 content.innerHTML=`<p class="ej-intro">Choose what you’re ready to explore.</p><label class="ej-home-visibility" for="settingHomeLearn"><span>Show Learn EVO on Home</span><input id="settingHomeLearn" type="checkbox" role="switch"></label><ol class="ej-stages">
 <li data-stage="classic"><span class="ej-number">01</span><div><h3>Guided Classic</h3><p>Learn the technique. Find your reference.</p><span class="ej-available">Always available</span></div></li>
 <li data-stage="strength"><span class="ej-number">02</span><div><h3><label for="settingExploreStrength">Explore strength</label></h3><p>Choose your strength with Direct brewing.</p><button type="button" data-journey-explore>Enable and explore →</button></div><input id="settingExploreStrength" type="checkbox" role="switch" aria-label="Explore strength"></li>
 <li data-stage="dilution"><span class="ej-number">03</span><div><h3><label for="settingJourneyDilution">Dilution &amp; EVO+</label></h3><p>Brew stronger. Add water. Find your finish.</p><small data-next-strength>Next: enable Explore strength</small></div><input id="settingJourneyDilution" type="checkbox" role="switch" aria-label="Dilution and EVO+"></li>
 <li data-stage="future"><span class="ej-number">04</span><div><h3>Shape the future</h3><p>Understand what your choices could mean.</p><small data-next-dilution>Available after Dilution</small><button type="button" data-journey-future>Open →</button></div></li></ol>`;
 fieldset.append(content);
 const strength=by('settingExploreStrength'),route=by('settingJourneyDilution');
 const showLearn=by('settingHomeLearn');
 const home=app.querySelector('.petrol-start-panel');
 const learnCard=home?.querySelector('[data-petrol-start="learn"]');
 const hideLearn=document.createElement('button');hideLearn.type='button';hideLearn.className='ej-hide-learn';hideLearn.textContent='Hide';hideLearn.setAttribute('aria-label','Hide Learn EVO from Home');
 hideLearn.onclick=()=>{state.showLearn=false;persist();sync();};
 if(home)home.append(hideLearn);
 function positionHide(){hideLearn.hidden=!state.showLearn||!learnCard||learnCard.hidden;if(hideLearn.hidden)return;hideLearn.style.top=(learnCard.offsetTop+7)+'px';hideLearn.style.left=(learnCard.offsetLeft+learnCard.offsetWidth-49)+'px';}
 if(home&&learnCard){new ResizeObserver(()=>requestAnimationFrame(positionHide)).observe(home);window.addEventListener('resize',()=>requestAnimationFrame(positionHide));}
 const more=document.createElement('button');more.type='button';more.className='ej-home-settings';more.textContent='More options in Settings ↗';more.onclick=()=>offer();
 const links=home?.querySelector('.petrol-home-intro-links');if(links)links.before(more);
 function sync(){
  if(dilution.checked&&!state.strength){state.strength=true;persist();}
  strength.checked=state.strength;route.checked=dilution.checked;route.disabled=!state.strength;
  content.querySelector('[data-next-strength]').hidden=state.strength;
  content.querySelector('[data-next-dilution]').hidden=dilution.checked;
  content.querySelector('[data-journey-future]').hidden=!dilution.checked;
  content.querySelector('[data-journey-explore]').hidden=state.strength;
  for(const [name,on]of [['classic',true],['strength',state.strength],['dilution',dilution.checked],['future',dilution.checked]])content.querySelector(`[data-stage="${name}"]`).classList.toggle('ej-enabled',on);
  group.querySelector('summary small').textContent=state.strength?`Explore strength${dilution.checked?' · Dilution & EVO+':''}`:'Guided Classic · Explore next';
  app.classList.toggle('ej-strength-off',!state.strength);app.classList.toggle('ej-dilution-off',!dilution.checked);
  const visibility=evoJourneyHome(state.strength,dilution.checked);
  const explore=home?.querySelector('[data-petrol-start="learn-with"]'),future=home?.querySelector('[data-petrol-start="choices"]');
  if(explore)explore.hidden=true;if(future)future.hidden=true;
  const brewCopy=home?.querySelector('[data-petrol-start="explore"] small');if(brewCopy)brewCopy.textContent=visibility.brew;
  showLearn.checked=state.showLearn;
  const learn=home?.querySelector('[data-petrol-start="learn"]'),brew=home?.querySelector('[data-petrol-start="explore"]');
  const returning=state.everydayReady||state.classicComplete||state.strength;
  const learnFirst=state.showLearn&&!returning;
  app.classList.toggle('ej-learn-first',learnFirst);
  if(learn&&brew){learn.hidden=!state.showLearn||returning;const first=learnFirst?learn:brew;if(first.parentElement.firstElementChild!==first)first.parentElement.prepend(first);}
  if(learn){learn.querySelector('strong').textContent='Meet & learn EVO';learn.querySelector('small').textContent='Get set up. Learn the technique. Start your Classic.';}
  if(brew){brew.classList.toggle('ejo-home-secondary',learnFirst);brew.querySelector('strong').textContent=learnFirst?'Already know EVO? Brew Direct →':'Brew with EVO';}
  if(brewCopy)brewCopy.textContent=returning?'Choose your strength and cup size.':'Choose your Direct recipe.';
  requestAnimationFrame(positionHide);

  if(brewCopy&&state.everydayReady&&!dilution.checked)brewCopy.textContent='Choose your Direct recipe and start brewing.';
  // EVO+ belongs to the dilution step; retain the existing planner preference control.
  const plus=app.querySelector('[data-plus-enabled]');if(plus)plus.closest('label').hidden=true;
 }
 window.enterEvoDirect=()=>{state.strength=true;state.everydayReady=true;state.brewFirst=true;persist();sync();by('methodHome').click();window.openEvoDirectRecipes?.('Classic',250);};
 function setDilution(on){dilution.checked=on;dilution.dispatchEvent(new Event('change',{bubbles:true}));
  const plus=app.querySelector('[data-plus-enabled]');if(plus){plus.checked=on;plus.dispatchEvent(new Event('change',{bubbles:true}));}
 }
 strength.addEventListener('change',()=>{state.strength=strength.checked;if(!state.strength)setDilution(false);persist();sync();});
 route.addEventListener('change',()=>{setDilution(route.checked);sync();});
 showLearn.addEventListener('change',()=>{state.showLearn=showLearn.checked;persist();sync();});
 dilution.addEventListener('change',()=>requestAnimationFrame(sync));
 content.querySelector('[data-journey-explore]').onclick=()=>{state.strength=true;persist();sync();settings.close();app.querySelector('[data-petrol-start="learn-with"]')?.click();};
 content.querySelector('[data-journey-future]').onclick=()=>{settings.close();window.openEvoChoices?.();};
 settings.addEventListener('change',()=>requestAnimationFrame(sync));
 by('userSettingsButton').addEventListener('click',()=>requestAnimationFrame(sync));
 by('settingsReset').addEventListener('click',()=>{state=evoJourneyInitial(null,false,false);persist();requestAnimationFrame(sync);});
 const prompt=document.createElement('dialog');prompt.className='ej-direct-intro';prompt.setAttribute('aria-labelledby','ej-direct-title');
 const wordmark=app.querySelector('.petrol-header-mark')?.innerHTML||'EVO.';
 const directIcon=id=>by(id)?.querySelector('svg')?.outerHTML||'';
 const directHome=app.querySelector('.petrol-quick-home svg')?.outerHTML||'Home';
 prompt.innerHTML='<div class="ej-direct-shell"><div class="ej-direct-header"><button type="button" data-direct-back>‹ Back</button><button type="button" data-direct-home aria-label="Home">'+directHome+'</button><span class="ej-direct-logo">'+wordmark+'</span><button type="button" data-direct-recipes aria-label="My recipes">'+directIcon('myRecipesButton')+'</button><button type="button" data-direct-settings aria-label="Settings">'+directIcon('userSettingsButton')+'</button></div><div class="ej-direct-content"><h2 id="ej-direct-title">Discover EVO Direct</h2><p class="ej-direct-lead">Four new recipes.<br>One familiar technique.</p><div class="ej-direct-map" aria-label="Two lighter recipes, Classic as your reference, and two stronger recipes"><div class="ej-direct-stations"><span class="ej-delicate">Delicate</span><span class="ej-bright">Bright</span><span class="ej-classic">Classic<small>Your reference</small></span><span class="ej-rich">Rich</span><span class="ej-intense">Intense</span></div><div class="ej-direct-directions"><span>← Lighter</span><span>Stronger →</span></div></div><section class="ej-direct-start"><h3>Find your cup.</h3><ol class="ej-direct-suggestions"><li><strong>Try Delicate.</strong><span>Compare it with your Classic.</span></li><li><strong>Try Intense.</strong><span>Experience the stronger end.</span></li><li><strong>Choose your strength and size.</strong><span>Brew your way.</span></li></ol><p class="ej-direct-reference">Same EVO technique throughout.</p></section></div><div class="ej-direct-actions"><button type="button" data-direct-continue>Try Delicate →</button><button type="button" data-direct-explore>Explore freely →</button></div></div>';
 app.append(prompt);
 const backToFeedback=()=>{prompt.close();if(!feedback.open)feedback.showModal();};
 prompt.querySelector('[data-direct-back]').onclick=backToFeedback;
 prompt.addEventListener('cancel',event=>{event.preventDefault();backToFeedback();});
 prompt.querySelector('[data-direct-home]').onclick=()=>{prompt.close();by('methodHome').click();};
 prompt.querySelector('[data-direct-recipes]').onclick=()=>{prompt.close();by('myRecipesButton').click();};
 prompt.querySelector('[data-direct-settings]').onclick=()=>{prompt.close();by('userSettingsButton').click();};
 let resumeDirect=null;
 const enterDirect=finish=>{state.everydayReady=true;state.brewFirst=true;state.strength=true;persist();sync();prompt.close();by('methodHome').click();if(resumeDirect){const resume=resumeDirect;resumeDirect=null;resume();}else window.openEvoDirectRecipes(finish,250,resume=>{resumeDirect=resume;if(!prompt.open)prompt.showModal();},finish==='Delicate');};
 prompt.querySelector('[data-direct-continue]').onclick=()=>enterDirect('Delicate');
 prompt.querySelector('[data-direct-explore]').onclick=()=>enterDirect('Classic');

 const feedback=document.createElement('dialog');feedback.className='ej-completion-prompt ej-classic-feedback';feedback.setAttribute('aria-labelledby','ej-feedback-title');
 feedback.innerHTML='<h2 id="ej-feedback-title">Your Classic</h2><p class="ej-feedback-target">Target: <strong data-feedback-target></strong><span>First pour to last drips.</span></p><p class="ej-feedback-question">Your last drips finished…</p><div class="ej-feedback-choices"><button type="button" data-result="fast">Before target</button><button type="button" data-result="target">On target</button><button type="button" data-result="slow">After target</button></div><p data-feedback-advice role="status">Choose your timing, then taste your cup.</p><button type="button" data-repeat-classic>Repeat Classic →</button><button type="button" data-feedback-done>Done for now</button><button type="button" data-feedback-ready>Next: Discover EVO Direct →<small>Four new recipes. Classic is your reference.</small></button>';
 app.append(feedback);
 const advice={fast:'Try a slightly finer grind. Keep the same pouring rhythm.',target:'On target. Taste your cup—this is your Classic reference.',get slow(){return window.kodeKettleType==='traditional'?'Try a slightly coarser grind first. If still slow, check for a slow or interrupted centre pour.':'Try a slightly coarser grind first. If still slow, check your flow rate and keep to 1 circle/sec.';}};
 for(const button of feedback.querySelectorAll('[data-result]'))button.onclick=()=>{feedback.querySelector('[data-feedback-advice]').textContent=advice[button.dataset.result];for(const choice of feedback.querySelectorAll('[data-result]'))choice.setAttribute('aria-pressed',String(choice===button));};
 feedback.querySelector('[data-repeat-classic]').onclick=()=>{feedback.close();by('startLearning').click();window.selectKodeLearningSlide?.(7);window.startKodeFirstClassicBrew?.();};
 feedback.querySelector('[data-feedback-done]').onclick=()=>{feedback.close();by('methodHome').click();};
 feedback.querySelector('[data-feedback-ready]').onclick=()=>{feedback.close();if(!prompt.open)prompt.showModal();};
 let completedRun=false;
 function completedClassic(){
  if(by('simPhase')?.textContent.trim()!=='Brew complete'){completedRun=false;return;}
  if(window.kodeClassicDemonstration||completedRun||!window.isKodeFirstClassicBrew?.()||!app.classList.contains('brew-screen'))return;
  completedRun=true;state.classicComplete=true;persist();sync();
  let recorded=feedback.querySelector('[data-recorded-finish]');if(!recorded){recorded=document.createElement('p');recorded.dataset.recordedFinish='';feedback.querySelector('.ej-feedback-target').after(recorded);}const finish=window.kodeRecordedBrewFinish;recorded.hidden=!finish;if(finish){const n=Math.floor(finish.elapsed);recorded.textContent='Your last drips · '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
  feedback.querySelector('[data-feedback-target]').textContent=document.querySelector('.focus-target strong')?.textContent.trim()||'your recipe target';
  feedback.querySelector('[data-feedback-advice]').textContent='Compare your timing, then taste your cup.';
  for(const choice of feedback.querySelectorAll('[data-result]'))choice.setAttribute('aria-pressed','false');
  if(!feedback.open)feedback.showModal();
 }
 if(by('simPhase'))new MutationObserver(completedClassic).observe(by('simPhase'),{childList:true,subtree:true,characterData:true});
 new MutationObserver(completedClassic).observe(app,{attributes:true,attributeFilter:['class']});
 // Existing calls to explore offer the next step through the same settings control.
 function offer(){by('userSettingsButton').click();requestAnimationFrame(()=>{group.open=true;sync();settings.scrollTop=0;});}
 app.addEventListener('click',event=>{
  const target=event.target.closest('[data-petrol-start="learn-with"],[data-ready-explore],[data-find-range]');
  if(target&&!state.strength){event.preventDefault();event.stopImmediatePropagation();offer();}
  const brew=event.target.closest('[data-petrol-start="explore"]');
  if(brew&&!state.strength){event.preventDefault();event.stopImmediatePropagation();window.enterEvoDirect();}
 },true);
 window.evoJourneyState=()=>({strength:state.strength,dilution:dilution.checked});
 sync();
});
