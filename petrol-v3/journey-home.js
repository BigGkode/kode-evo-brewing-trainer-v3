'use strict';
function evoHomeAvailability(state){return {dilution:state.beta===true&&state.dilution===true,choices:state.beta===true&&state.choices===true,plus:state.beta===true&&state.plus===true};}
function evoFoundationDisplay(state){return ['expanded','compact','hidden'].includes(state.foundationDisplay)?state.foundationDisplay:state.collapsed?'compact':'expanded';}
function evoHomeSetOption(state,option,enabled){if(!['beta','dilution','choices','plus'].includes(option)||option!=='beta'&&!state.beta||option==='plus'&&!state.plusIntroduced)return {...state};return {...state,[option]:enabled===true};}
function evoHomeStageSummary(state){const access=evoHomeAvailability(state);if(!state.beta)return 'Stage 2 is off. Home and Brew with EVO show Foundation Direct. Your Stage 2 selections are kept.';const parts=[];if(access.dilution)parts.push('Dilution: Learn Dilution on your journey and Dilution in Brew with EVO.');if(access.choices)parts.push('EVO efficiency on Foundation; Explore EVO+ within Dilution when enabled.');if(access.plus)parts.push('Brew with EVO+: available in the brewing centre.');return parts.length?parts.join(' '):'Stage 2 is on. Choose Dilution or Choices below. Nothing extra appears until you choose it.';}
function evoHomeSetLessonHidden(state,action,hidden){if(!['fb45','learn','practice','meet-dilution'].includes(action))return state;return {...state,hiddenLessons:[...new Set(hidden?[...(state.hiddenLessons||[]),action]:(state.hiddenLessons||[]).filter(value=>value!==action))]};}
if(typeof module!=='undefined')module.exports={evoHomeAvailability,evoHomeSetOption,evoHomeStageSummary,evoFoundationDisplay,evoHomeSetLessonHidden};
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),home=app?.querySelector('.petrol-start-panel'),settings=by('userSettings');if(!home||!settings)return;
 const key='kode-petrol-home-v2';let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
 let state={beta:false,dilution:false,choices:false,plus:false,collapsed:false,...saved},betaUnlocked=false;

 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
 const journeySteps=['fb45','learn','practice','meet-dilution'];
 function progress(){view.querySelectorAll('.ejh-step').forEach(button=>{button.closest('li').hidden=!!state.hiddenLessons?.includes(button.dataset.ejh);button.classList.remove('ejh-current','ejh-complete');button.removeAttribute('aria-current');});settings.querySelectorAll('[data-ejh-visible]').forEach(input=>input.checked=!state.hiddenLessons?.includes(input.dataset.ejhVisible));}
 function setHidden(action,hidden){state=evoHomeSetLessonHidden(state,action,hidden);save();progress();}
 settings.addEventListener('change',event=>{const action=event.target.dataset.ejhVisible;if(action)setHidden(action,!event.target.checked);});
 const view=document.createElement('section');view.id='evoJourneyHome';home.append(view);home.classList.add('ejh-active');
 const button=(label,action,kind='ejh-link')=>'<button type="button" class="'+kind+'" data-ejh="'+action+'">'+label+'</button>';
 const step=(n,title,copy,action)=>'<li>'+button('<span class="ejh-number">'+n+'</span><span><strong>'+title+'</strong><small>'+copy+'</small></span><span>›</span>',action,'ejh-step')+'</li>';
 const learnStep=()=>step(2,'Learn EVO','Learn the technique. Practise. Brew.','learn');
 const pourMethods=()=>button('<span><strong>Explore pour methods</strong><small>Traditional Simple · Traditional Advanced · EVO LR</small></span><span>›</span>','pour-methods','ejh-pour-entry');
 const methodsDialog=document.createElement('dialog');methodsDialog.className='ejh-pour-screen';methodsDialog.setAttribute('aria-labelledby','ejhPourTitle');methodsDialog.innerHTML='<div class="ejh-pour-shell"><div class="ejh-pour-header"></div><section class="ejh-pour-content"><h2 id="ejhPourTitle">Explore pour methods</h2><p>EVO POUR is your foundation.</p><div class="ejh-default-pour"><strong>EVO POUR</strong><small>Default · Recommended</small></div><h3>Other pour methods</h3><div class="ejh-method-name">Traditional · Simple</div><div class="ejh-method-name"><span class="ejh-tadv-label">TADV</span><span>Traditional · Advanced</span></div><div class="ejh-method-name">EVO LR · Versions</div></section><footer><button type="button" data-pour-back>‹ Back</button></footer></div>';app.append(methodsDialog);
 const closeMethods=()=>methodsDialog.close();methodsDialog.querySelector('[data-pour-back]').onclick=closeMethods;
 function openMethods(){
  showMethodOverview();
  const source=app.querySelector('#learnEquipmentSlide .practice-top');const container=methodsDialog.querySelector('.ejh-pour-header');container.replaceChildren();
  if(source){const header=source.cloneNode(true);header.removeAttribute('id');header.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));[...header.children].forEach((control,i)=>{control.removeAttribute('data-action');control.removeAttribute('data-lesson-nav');if(i===0)control.onclick=closeMethods;if(i===1)control.onclick=()=>{closeMethods();homePage();};if(i===3)control.onclick=()=>window.openEvoBrewingHelp?.();if(i===4)control.onclick=()=>{closeMethods();by('userSettingsButton')?.click();};});container.append(header);}
  if(!methodsDialog.open)methodsDialog.showModal();
 }
 const methodContent=methodsDialog.querySelector('.ejh-pour-content'),methodOverview=methodContent.innerHTML;
 function selectMethod(method){window.kodeSelectedBrewMethod=method;document.dispatchEvent(new Event('kode-method-change'));render();}
 function showMethodOverview(){
  methodContent.innerHTML=methodOverview;
  const evo=methodContent.querySelector('.ejh-default-pour'),simple=methodContent.querySelector('.ejh-method-name');
  const evoButton=document.createElement('button');evoButton.type='button';evoButton.className=evo.className;evoButton.innerHTML=evo.innerHTML;evo.replaceWith(evoButton);
  evoButton.onclick=()=>{selectMethod('EVO');closeMethods();window.openEvoDirectRecipes?.('Classic',250,returnToHub);};
  const simpleButton=document.createElement('button');simpleButton.type='button';simpleButton.className=simple.className;simpleButton.innerHTML=window.tsimWordmark+'<span style="color:#FFFFFF">Traditional · Simple ›</span>';simple.replaceWith(simpleButton);simpleButton.onclick=showTsim;
  const lr=methodContent.querySelector('.ejh-method-name:last-child'),lrButton=document.createElement('button');lrButton.type='button';lrButton.className=lr.className;lrButton.innerHTML=window.evoLrWordmark+'<span>EVO LR · Light roast ›</span>';lr.replaceWith(lrButton);lrButton.onclick=showEvoLr;
  const otherHeading=methodContent.querySelector('h3');otherHeading.innerHTML='Other pours<small class="ejh-kettle-heading">Gooseneck only</small>';otherHeading.before(lrButton);
  methodsDialog.querySelector('[data-pour-back]').onclick=closeMethods;
 }
 function showTsim(){
  methodContent.innerHTML='<h2 id="ejhPourTitle">'+window.tsimWordmark+'</h2><p>Traditional Simple</p><div class="tsim-intro-recipe"><div><small>Coffee · Delicate</small><strong>15 g</strong></div><div><small>Brew water</small><strong>250 g</strong></div><div><small>Temperature</small><strong>94°C</strong></div></div><ol class="tsim-intro-sequence"><li><span><strong>Bloom · 50 g</strong>6 cm · 7 g/s</span><span>20%</span></li><li><span><strong>Delay · 33 seconds</strong>From the end of the bloom</span></li><li><span><strong>Turbulent pour · 100 g</strong>6 cm · 10 g/s · reach 150 g total</span><span>40%</span></li><li><span><strong>Passive central finish · 100 g</strong>4 g/s · reach 250 g total</span><span>40%</span></li></ol><p>Choose your brew water and strength. Quantities and delay scale with brew water.</p><button type="button" class="tsim-start">Brew with TSIM →</button>';
  const tsimStart=methodContent.querySelector('.tsim-start');tsimStart.disabled=window.kodeKettleType==='traditional';if(tsimStart.disabled)tsimStart.textContent='Gooseneck kettle required';
  methodContent.querySelector('.tsim-start').onclick=()=>{if(window.kodeKettleType==='traditional')return;selectMethod('TSIM');closeMethods();window.openTsimDirectRecipes?.('Delicate',250,openMethods);};
  methodsDialog.querySelector('[data-pour-back]').onclick=showMethodOverview;
 }
 function showEvoLr(){
  methodContent.innerHTML='<h2 id="ejhPourTitle">'+window.evoLrWordmark+'</h2><p>EVO LR · Light roast · 1 / 2</p><p>An alternative EVO pouring method for light-roast coffee. Start with a central bloom, then finish with a slower, gentle circular pour.</p><h3>Why this approach?</h3><p>The bloom wets the grounds and lets trapped gas escape.</p><p>The slower circular finish spreads the water while limiting disturbance of the coffee bed—helping control the movement of fine particles that can slow drainage.</p><button type="button" class="elr-start">Next →</button>';
  methodContent.scrollTop=0;
  methodContent.querySelector('.elr-start').onclick=showEvoLrTechnique;
  methodsDialog.querySelector('[data-pour-back]').onclick=showMethodOverview;
 }
 function showEvoLrTechnique(){
  const plan=window.evoPlannerModel.calculate({size:250,finish:'Classic'});
  methodContent.innerHTML='<h2 id="ejhPourTitle">'+window.evoLrWordmark+'</h2><p>EVO LR · Light roast · 2 / 2</p><div class="tsim-intro-recipe"><div><small>Coffee · Classic</small><strong>'+plan.dose+' g</strong></div><div><small>Brew water</small><strong>250 g</strong></div><div><small>Temperature</small><strong>94°C</strong></div></div><ol class="tsim-intro-sequence"><li><span><strong>1 · Bloom — 100 g</strong>Pour into the centre at 10 g/s.<br>Finish in 10 seconds.</span></li><li><span><strong>2 · Wait — 60 seconds</strong>Start the delay when your bloom pour ends.</span></li><li><span><strong>3 · Finish — add 150 g</strong>Pour at 4 g/s, about 3 cm above the brewer.<br>Make small 3 cm circles—one each second.<br>Stop at 250 g total.</span></li></ol><button type="button" class="elr-start">Brew with EVO LR →</button>';
  methodContent.scrollTop=0;
  methodContent.querySelector('.elr-start').onclick=()=>{selectMethod('EVO_LR');closeMethods();window.openEvoLrDirectRecipes?.('Classic',250,openMethods);};
  methodsDialog.querySelector('[data-pour-back]').onclick=showMethodOverview;
 }


 let screen='home';
 function render(){const access=evoHomeAvailability(state);
  view.innerHTML='<div class="ejh-body"><h2>Your EVO journey</h2><p>Your pace. Your journey.</p><details class="ejh-foundation" '+(!state.collapsed?'open':'')+'><summary>Foundation Direct<small>Your technique. Your confidence. Your cup.</small></summary><ol>'+step(1,'Get to know your FB45','Meet your brewer. Get set up.','fb45')+learnStep()+(access.choices?step(3,'EVO efficiency','Your recipe. Your coffee use. Your cost.','choices'):'')+'</ol></details>'+(access.dilution?'<details class="ejh-foundation ejh-dilution"><summary>Dilution<small>A different route to your chosen cup.</small></summary><ol>'+step(1,'Learn Dilution','Meet the method. Explore your cup. Brew it.','meet-dilution')+(access.choices?step(2,'Explore EVO+','More choice. Understand your impact.','choices-two'):'')+'</ol></details>':'')+pourMethods()+'</div><div class="ejh-brew">'+button('<span><strong>Brew with EVO</strong><small>'+(access.dilution?'Direct · Dilution':'Direct · strength & size')+'</small></span><span>›</span>','brew','ejh-main')+'</div>';
  if(window.kodeSelectedBrewMethod==='TSIM'){view.querySelector('.ejh-main strong').textContent='Brew with TSIM';view.querySelector('.ejh-main small').textContent='Direct · strength & size';view.querySelector('.ejh-brew').insertAdjacentHTML('beforeend',button('Switch to EVO','switch-evo','ejh-method-reset'));}
  if(window.kodeSelectedBrewMethod==='EVO_LR'){view.querySelector('.ejh-main strong').textContent='Brew with EVO LR';view.querySelector('.ejh-brew').insertAdjacentHTML('beforeend',button('Switch to EVO','switch-evo','ejh-method-reset'));}
  progress();
  const dilution=view.querySelector('.ejh-dilution');if(dilution){dilution.hidden=state.dilutionDisplay==='hidden';dilution.open=state.dilutionDisplay==='expanded';dilution.addEventListener('toggle',()=>{if(!dilution.isConnected||dilution.hidden)return;state.dilutionDisplay=dilution.open?'expanded':'compact';save();homeSettingsView();});}
  const foundation=view.querySelector('details'),display=evoFoundationDisplay(state);foundation.hidden=display==='hidden';foundation.open=display==='expanded';
  foundation.addEventListener('toggle',event=>{if(!foundation.isConnected||foundation.hidden)return;state.collapsed=!event.target.open;state.foundationDisplay=event.target.open?'expanded':'compact';save();homeSettingsView();});
 }
 function closeSettings(){if(settings.open)settings.close();}
 function homePage(){screen='home';by('methodHome').click();render();}
 function learning(index=0){by('startLearning').click();window.selectKodeLearningSlide?.(index);}
 function returnToHub(){homePage();}
 function openDilution(){window.openEvoDilutionRecipes?.('Classic',250,returnToHub);}
 function act(action){const access=evoHomeAvailability(state);
  if(action==='switch-evo'){selectMethod('EVO');return;}
  if(action==='brew'&&window.kodeSelectedBrewMethod==='EVO_LR'){window.openEvoLrDirectRecipes?.('Classic',250,returnToHub);return;}
  if(action==='brew'&&window.kodeSelectedBrewMethod==='TSIM'){window.openTsimDirectRecipes?.('Delicate',250,returnToHub);return;}
  if(action==='pour-methods'){openMethods();return;}
  if(action==='home'){homePage();return;}if(action==='brew'){window.openEvoDirectRecipes?.('Classic',250,returnToHub);return;}
  if(action==='fb45'){by('welcomeDiscover')?.click();return;}
  if(action==='first-classic'){learning(7);by('evoSystemIntroduction')?.close();return;}
  if(action==='learn'){learning();return;}if(action==='practice'){window.openEvoBrewWithMe?.();return;}
  if(action==='direct'){window.openEvoDirectRecipes?.('Classic',250,returnToHub);return;}
  if(action==='enable-dilution'&&state.beta){state.dilution=true;save();sync();openDilution();return;}
  if(action==='dilution'&&access.dilution){openDilution();return;}
  if(action==='learn-dilution'&&access.dilution){window.openEvoDilutionLesson?.(2);return;}
  if(action==='meet-dilution'&&access.dilution){window.openEvoDilutionLesson?.(0);return;}
  if(action==='practise-dilution'&&access.dilution){window.openEvoDilutionLesson?.(3);return;}
  if(action==='choices'&&access.choices){window.openEvoChoices?.(1);return;}if(action==='choices-two'&&access.choices){window.openEvoChoices?.(2);return;}
  if(action==='plus'&&access.plus){window.planEvoChoicesFinish?.('Mellow');}
 }
 view.addEventListener('click',event=>{const b=event.target.closest('[data-ejh]');if(b&&!b.matches('summary'))act(b.dataset.ejh);});
 // Keep old route controls and their listeners as backing controls, with one visible owner.
 const oldJourney=settings.querySelector('.esa-journey');oldJourney?.setAttribute('hidden','');
 const startup=settings.querySelector('[data-settings-group="Start screen"]');startup?.setAttribute('hidden','');
 const beta=document.createElement('details');beta.className='esa-group ejh-beta';beta.innerHTML='<summary><span><strong>Beta setup</strong><small>Stage 2 testing</small></span></summary><div class="esa-group-body"><form data-beta-auth><p data-beta-help></p><label>Beta password<input type="password" name="password" required minlength="4" autocomplete="off"></label><label data-beta-confirm>Confirm password<input type="password" name="confirm" autocomplete="off"></label><button type="submit">Open Stage 2 setup</button><p data-beta-status role="status"></p></form><div data-beta-options hidden><label><span>Stage 2 enabled</span><input type="checkbox" data-beta-setting="beta"></label><label><span>Dilution<small>Add to the journey and Brew with EVO</small></span><input type="checkbox" data-beta-setting="dilution"></label><label><span>Choices<small>A separate experience explaining your ticket and costs</small></span><input type="checkbox" data-beta-setting="choices"></label><label data-beta-plus><span>Brew with EVO+<small>Introduced and activated through Choices</small></span><input type="checkbox" data-beta-setting="plus"></label><p data-beta-plus-note>Choices introduces EVO+ and lets you activate it.</p><button type="button" data-beta-lock>Lock beta setup</button></div></div>';
 settings.querySelector('#settingsStatus').before(beta);
 const homeSettings=document.createElement('details');homeSettings.className='esa-group ejh-home-settings';homeSettings.innerHTML='<summary><span class="esa-row-icon" aria-hidden="true">⌂</span><span><strong>Home</strong><small data-home-summary></small></span><span class="esa-chevron" aria-hidden="true">⌄</span></summary><div class="esa-group-body"><label>Foundation on Home<select data-foundation-display><option value="expanded">Expanded · show all three steps</option><option value="compact">Compact · one expandable row</option><option value="hidden">Hidden · keep off Home</option></select></label><label>Dilution on Home<select data-dilution-display><option value="expanded">Expanded · show all three steps</option><option value="compact">Compact · one expandable row</option><option value="hidden">Hidden · keep off Home</option></select></label><p>Choose how much guidance you see. This does not mark your progress or change your brewing options.</p><button type="button" data-revisit-foundation>Revisit Foundation →</button></div>';beta.before(homeSettings);
 const learntSettings=document.createElement('div');learntSettings.className='ejh-visibility-settings';learntSettings.innerHTML='<h4>Lessons on Home</h4><p>Switch a lesson on to show it on Home. Hidden lessons remain available to restore.</p>'+[['fb45','Get to know your FB45'],['learn','Learn EVO'],['meet-dilution','Learn Dilution']].map(([action,label])=>'<label><span>'+label+'</span><input type="checkbox" role="switch" data-ejh-visible="'+action+'" aria-label="Show '+label+' on Home"></label>').join('');homeSettings.querySelector('.esa-group-body').append(learntSettings);progress();
 const restoreAll=document.createElement('button');restoreAll.type='button';restoreAll.className='ejh-restore-all';restoreAll.textContent='Restore all lessons to Home';restoreAll.onclick=()=>{state.hiddenLessons=[];state.foundationDisplay='expanded';state.collapsed=false;state.dilutionDisplay='expanded';save();render();homeSettingsView();restoreAll.textContent='All enabled lessons are back on Home';};homeSettings.querySelector('.esa-group-body').prepend(restoreAll);
 // Put individual visibility controls before the older section display options.
 restoreAll.after(learntSettings);
 function homeSettingsView(){homeSettings.querySelector('[data-dilution-display]').value=state.dilutionDisplay||'compact';const mode=evoFoundationDisplay(state);homeSettings.querySelector('select').value=mode;homeSettings.querySelector('[data-home-summary]').textContent='Foundation · '+mode[0].toUpperCase()+mode.slice(1);}
 homeSettings.querySelector('[data-dilution-display]').onchange=event=>{state.dilutionDisplay=event.target.value;save();render();homeSettingsView();};
 homeSettings.querySelector('select').onchange=event=>{state.foundationDisplay=event.target.value;state.collapsed=state.foundationDisplay!=='expanded';save();render();homeSettingsView();};
 homeSettings.querySelector('[data-revisit-foundation]').onclick=()=>{state.foundationDisplay='expanded';state.collapsed=false;save();closeSettings();homePage();homeSettingsView();};
 homeSettings.addEventListener('toggle',()=>{if(homeSettings.open)for(const other of settings.querySelectorAll('.esa-group'))if(other!==homeSettings)other.open=false;});
 const stageSummary=document.createElement('p');stageSummary.className='ejh-stage-summary';stageSummary.setAttribute('role','status');beta.querySelector('[data-beta-options]').prepend(stageSummary);
 const backToJourney=document.createElement('button');backToJourney.type='button';backToJourney.className='ejh-back-to-journey';backToJourney.textContent='Back to your EVO journey →';backToJourney.onclick=()=>{closeSettings();homePage();};beta.querySelector('[data-beta-options]').append(backToJourney);
 const kept=document.createElement('p');kept.className='ejh-stage-note';kept.textContent='Turning Stage 2 off hides these features. It keeps your selections, recipes and records. Choices introduces EVO+; you choose when to activate it.';backToJourney.before(kept);
 async function digest(value){const data=new TextEncoder().encode(value);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');}
 function betaView(){betaUnlocked=true;beta.querySelector('[data-beta-lock]').hidden=true;beta.querySelector('[data-beta-help]').textContent=state.passwordHash?'Enter your beta password.':'Set a password for Stage 2 testing on this device.';beta.querySelector('[data-beta-confirm]').hidden=!!state.passwordHash;beta.querySelector('[data-beta-auth]').hidden=betaUnlocked;beta.querySelector('[data-beta-options]').hidden=!betaUnlocked;for(const input of beta.querySelectorAll('[data-beta-setting]')){input.checked=state[input.dataset.betaSetting]===true;input.disabled=input.dataset.betaSetting!=='beta'&&!state.beta;}stageSummary.textContent=evoHomeStageSummary(state);beta.querySelector('summary small').textContent=state.beta?'Stage 2 on · Manage your options':'Stage 2 off · Foundation Direct';beta.querySelector('[data-beta-plus]').hidden=!state.plusIntroduced;beta.querySelector('[data-beta-plus-note]').hidden=!!state.plusIntroduced;}
 beta.querySelector('form').addEventListener('submit',async event=>{event.preventDefault();event.stopPropagation();const form=event.target,status=beta.querySelector('[data-beta-status]');if(!state.passwordHash&&form.elements.password.value!==form.elements.confirm.value){status.textContent='Passwords do not match.';return;}try{const hash=await digest(form.elements.password.value);if(state.passwordHash&&state.passwordHash!==hash){status.textContent='Password not recognised.';return;}if(!state.passwordHash)state.passwordHash=hash;betaUnlocked=true;state.beta=true;form.reset();status.textContent='';save();sync();}catch{status.textContent='Could not open beta setup in this browser.';}});
 beta.addEventListener('change',event=>{const option=event.target.dataset.betaSetting;if(!option||!betaUnlocked)return;state=evoHomeSetOption(state,option,event.target.checked);save();sync();});
 beta.querySelector('[data-beta-lock]').onclick=()=>{betaUnlocked=false;betaView();};
 settings.addEventListener('close',()=>{betaUnlocked=false;betaView();});
 function sync(){const access=evoHomeAvailability(state),dilution=by('settingDilution');if(dilution&&dilution.checked!==access.dilution){dilution.checked=access.dilution;dilution.dispatchEvent(new Event('change',{bubbles:true}));}window.kodeDilutionEnabled=access.dilution;const plus=app.querySelector('[data-plus-enabled]');if(plus&&plus.checked!==access.plus){plus.checked=access.plus;plus.dispatchEvent(new Event('change',{bubbles:true}));}app.classList.toggle('ejh-plus-off',!access.plus);app.classList.toggle('ejh-dilution-off',!access.dilution);render();betaView();}
 // Choices is the deliberate activation point for EVO+, retaining its existing story and calculations.
 const originalChoices=window.openEvoChoices;window.openEvoChoices=(which=1)=>{if(evoHomeAvailability(state).choices)originalChoices?.(which);};
 const originalFinish=window.planEvoChoicesFinish;window.planEvoChoicesFinish=finish=>{if(!state.beta||(!state.choices&&!state.plus))return false;const result=originalFinish?.(finish);if(result){state.plusIntroduced=true;state.plus=true;state.dilution=true;save();sync();}return result;};
 window.openEvoJourneyOverview=()=>{if(settings.open)settings.close();homePage();};
 document.addEventListener('click',event=>{if(!event.target.closest('.petrol-header-mark'))return;event.preventDefault();event.stopImmediatePropagation();if(window.kodeBrewState?.running)by('simPlay').click();homePage();},true);
 by('methodHome').addEventListener('click',()=>{screen='home';render();});
 settings.querySelector('#settingsReset').addEventListener('click',()=>{state={beta:false,dilution:false,choices:false,plus:false,collapsed:false};betaUnlocked=false;save();sync();});
 window.getEvoHomeState=()=>({...state,passwordHash:undefined});
 sync();homeSettingsView();
});





