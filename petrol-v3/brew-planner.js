'use strict';
// SCA-chart strength convention: 0.963, applied once. Finished cup remains a mass estimate.
(() => {
 const names=['Delicate','Bright','Classic','Rich','Intense'];
 const light={'Tea-like':1.18,Mellow:1.12,Light:1.06,'Ultra light':1};
 const ratio=source=>(13+(source-1)*.5)/250;
 const chartFactor=.963;
 const tds=source=>22*ratio(source)/(1-2*ratio(source))*chartFactor;
 function calculate({method='EVO',mode='water',size=250,route='Direct',finish='Classic',source=5,precision=.1}){
  if(method==='TSIM')return window.tsimMethod.calculate({size,finish,route,precision});
  if(!['water','cup'].includes(mode)||!['Direct','Dilution'].includes(route)||!Number.isFinite(size)||size<100||size>500||![.1,1].includes(precision))throw Error('Choose a supported cup size.');
  const index=names.indexOf(finish)+1;
  if(route==='Direct'&&!index)throw Error('Choose an EVO station for Direct.');
  source=route==='Direct'?index:source;
  if(!Number.isInteger(source)||source<1||source>5)throw Error('Choose a starting strength.');
  if(precision===1&&![1,3,5].includes(source))throw Error('A 1 g scale supports Delicate, Classic and Intense starting recipes.');
  const target=index?tds(index):light[finish];
  if(!target||route==='Dilution'&&target>=tds(source)-1e-9)throw Error('Choose a starting strength above your finished strength.');
  const k=ratio(source);
  let water=mode==='water'?size:route==='Direct'?size/(1-2*k):size*target/(22*chartFactor*k);
  const dose=Math.round(water*k/precision)*precision;
  water=Math.round(mode==='cup'&&route==='Dilution'?dose/k:water);
  const mass=water-2*dose;
  if(route==='Dilution'&&22*chartFactor*dose/mass<=target)throw Error('Choose a stronger starting strength for this rounded coffee dose.');
  const added=route==='Direct'?0:Math.round(mode==='cup'?size-mass:22*chartFactor*dose/target-mass);
  if(water<180||water>350||dose<11||dose>21||added<0||route==='Direct'&&(water<225||water%25!==0))throw Error('Choose an available size: Direct uses 225–350 g brew water; all recipes use 11–21 g coffee and at most 350 g brew water.');
  return {...(method==='EVO_LR'?{method:'EVO_LR'}:{}),mode,size,route,finish,source,water,dose:Number(dose.toFixed(1)),added,finished:Number((mass+added).toFixed(1)),target,bloomMass:Math.round(water*.4),planner:true};
 }
 function availableSizes({method='EVO',route='Direct',finish='Classic',source=5,precision=.1}){
  const mode=route==='Direct'?'water':'cup',result=[];
  for(let size=200;size<=450;size+=25){try{result.push(calculate({method,mode,size,route,finish,source,precision}));}catch{}}
  return result;
 }
 function savingsFor(plan,price,weight){
  if(!plan||!Number.isFinite(plan.dose)||!Number.isFinite(plan.finished)||plan.dose<=0||plan.finished<=0)return null;
  const reference=tds(3);
  const traditional=reference*plan.finished/(19*chartFactor),competition=reference*plan.finished/(16*chartFactor);
  const unit=Number.isFinite(price)&&price>=0&&Number.isFinite(weight)&&weight>0?price/weight:null;
  return {reference,traditional,competition,traditionalGrams:traditional-plan.dose,competitionGrams:competition-plan.dose,traditionalSaving:unit===null?null:(traditional-plan.dose)*unit,competitionSaving:unit===null?null:(competition-plan.dose)*unit};
 }
 window.evoPlannerModel={calculate,availableSizes,savingsFor,names,light,tds};
 window.normalizeEvoPlannerRecipe=value=>{
  if(value?.method==='TSIM'){try{const p=window.tsimMethod.calculate({size:value.water,finish:value.finish,route:value.route,precision:value.precision||.1});if(p.dose!==value.dose)return null;return {...p,kettle:value.kettle==='traditional'?'traditional':'gooseneck',traditionalRate:value.traditionalRate||15};}catch{return null;}}
  if(!value||!['water','cup'].includes(value.mode)||!['Direct','Dilution'].includes(value.route)||!Number.isInteger(value.source)||value.source<1||value.source>5||!Number.isFinite(value.water)||value.water<180||value.water>400||!Number.isFinite(value.dose)||value.dose<11||value.dose>25||!Number.isFinite(value.added)||value.added<0||value.added>1000||![...names,...Object.keys(light)].includes(value.finish))return null;
  if(value.route==='Direct'&&(!names.includes(value.finish)||value.added!==0))return null;
  const target=light[value.finish]||tds(names.indexOf(value.finish)+1);
  return {...(value.method==='EVO_LR'?{method:'EVO_LR'}:{}),mode:value.mode,size:Number(value.size)||value.water,route:value.route,finish:value.finish,source:value.source,water:value.water,dose:value.dose,added:value.added,finished:value.water-2*value.dose+value.added,target,bloomMass:Math.round(.4*value.water),planner:true,kettle:value.kettle==='traditional'?'traditional':'gooseneck',traditionalRate:[12,15,18].includes(value.traditionalRate)?value.traditionalRate:15};
 };
 if(typeof document==='undefined')return;
 document.addEventListener('DOMContentLoaded',()=>{
  const by=id=>document.getElementById(id),app=by('kob-app'),key='kode-v3-planner-preferences-v1',costKey='kode-v3-coffee-cost-v1';
  const read=(k,f)=>{try{return {...f,...JSON.parse(localStorage.getItem(k)||'{}')};}catch{return f;}};
  let prefs=read(key,{mode:'water',plus:true});
  if(!['water','cup'].includes(prefs.mode))prefs.mode='water';
  let costs=read(costKey,{price:12,weight:250});
  if(!Number.isFinite(costs.price)||costs.price<0||!Number.isFinite(costs.weight)||costs.weight<=0)costs={price:12,weight:250};
  const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  let state={mode:'water',size:250,route:'Direct',finish:'Classic',source:5},plan=null,exactRestore=null,returnToEntry=null;
  const dialog=document.createElement('dialog');dialog.id='evoBrewPlanner';dialog.setAttribute('aria-labelledby','ebpTitle');
  dialog.innerHTML=`<div class="ebp-shell"><header><button type="button" data-close>‹ Back</button><span class="ebp-logo">EVO<span>.</span></span><button type="button" data-settings aria-label="Settings">⚙</button></header><div class="ebp-heading"><h2 id="ebpTitle">Plan your cup.</h2><button type="button" data-mode>Change</button></div><p data-basis></p><label class="ebp-size"><span data-size-label></span><select aria-label="Size" data-size>${[150,175,180,185,200,225,250,275,300,325,350,375,400,450,500].map(n=>`<option value="${n}">${n} g</option>`).join('')}</select></label><div class="ebp-routes" role="group" aria-label="Brew route"><button type="button" data-route="Direct">Direct</button><button type="button" data-route="Dilution">Dilution</button></div><p data-route-note></p><section class="ebp-stations"><h3>Choose your <span data-finished-word></span>strength</h3><div class="ebp-rail" data-original role="group" aria-label="EVO stations"></div><div data-plus><h3>EVO+ · lighter finishes</h3><div class="ebp-rail" data-light role="group" aria-label="EVO+ stations"></div></div></section><label class="ebp-source">Starting strength<select data-source>${names.map((n,i)=>`<option value="${i+1}">${n}</option>`).reverse().join('')}</select></label><article class="ebp-ticket"><div class="ebp-band">Your brew ticket</div><div class="ebp-ticket-title"><strong data-finish></strong><span data-path></span></div><div class="ebp-values"><div><small>COFFEE</small><b data-dose></b></div><div><small>BREW WATER</small><b data-water></b></div><div data-add-field><small>ADD WATER</small><b data-add></b></div></div><p data-cup></p><div class="ebp-cost"><strong>Coffee cost for this cup</strong><b data-cost></b></div><p class="ebp-cost-basis"><span data-cost-basis></span> · <button type="button" data-cost-change>Change</button></p><small>Coffee only</small></article><p class="ebp-message" data-message role="status"></p><button type="button" class="ebp-confirm">Confirm this brew →</button></div>`;
  app.append(dialog);
  const q=s=>dialog.querySelector(s),all=s=>dialog.querySelectorAll(s);
  q('[data-basis]').remove();
  const ticketHeading=document.createElement('h3');ticketHeading.className='ebp-ticket-heading';ticketHeading.id='ebpTicketHeading';ticketHeading.textContent='Your brew ticket';q('.ebp-ticket').before(ticketHeading);q('.ebp-ticket').setAttribute('aria-labelledby',ticketHeading.id);
  q('.ebp-band').innerHTML='<span data-route-label></span><span class="ebp-brand-badge" data-brand-badge></span>';
  q('[data-path]').hidden=true;
  const afterDrawdown=document.createElement('section');afterDrawdown.className='ebp-after-drawdown';afterDrawdown.setAttribute('aria-label','After drawdown');
  afterDrawdown.innerHTML='<div class="ebp-dilution-equation"><span class="ebp-plus-sign" aria-hidden="true">→</span></div>';
  afterDrawdown.querySelector('.ebp-dilution-equation').prepend(q('[data-add-field]'));
  const brewedField=document.createElement('div');brewedField.className='ebp-brewed';brewedField.dataset.brewedField='';brewedField.innerHTML='<small>BREWED COFFEE</small><span data-brewed></span>';q('.ebp-values').append(brewedField);
  q('.ebp-values').after(afterDrawdown);
  q('[data-cup]').className='ebp-finished-cup';q('[data-cup]').innerHTML='<span>FINISHED CUP</span><strong data-finished-value></strong>';
  q('.ebp-cost strong').textContent='Coffee cost';
  const costChange=q('[data-cost-change]');costChange.textContent='Edit';costChange.setAttribute('aria-label','Change coffee cost assumptions');q('.ebp-cost').append(costChange);
  q('.ebp-cost-basis').remove();q('.ebp-ticket>small').remove();
  const compactValues=document.createElement('div');compactValues.className='ebp-compact-values';q('.ebp-values').before(compactValues);compactValues.append(q('.ebp-values'));const via=document.createElement('span');via.className='ebp-via';q('[data-brand-badge]').before(via);const ticketWordmark="<svg viewBox=\"0 0 248 86\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M6 14h52v10H17v16h35v10H17v16h41v10H6zM73 14h13l27 48 27-48h13l-35 62h-10z\"/><ellipse cx=\"192\" cy=\"45\" rx=\"31\" ry=\"29\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"10\"/><path d=\"m204 38 24-25\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\"/><circle cx=\"240\" cy=\"71\" r=\"5\" fill=\"#CC1A25\"/></svg>";
  const savingRow=document.createElement('div');savingRow.className='ebp-saving-row';savingRow.innerHTML='<span data-saving-text></span><button type="button" data-saving-details>Compare →</button>';q('.ebp-ticket').append(savingRow);
  const comparisonDialog=document.createElement('dialog');comparisonDialog.id='evoBrewComparison';comparisonDialog.setAttribute('aria-labelledby','ebpComparisonTitle');
  comparisonDialog.innerHTML='<div class="ebp-comparison-body"><form method="dialog"><button>‹ Back</button></form><h2 id="ebpComparisonTitle">Your cup comparison</h2><p data-comparison-size></p><dl data-comparison-values></dl><p data-comparison-price></p><p data-comparison-reference></p><p>Estimated coffee use only. Excludes filters, water, energy and equipment. The comparison includes strength preference and extraction assumptions; it is not a measured extraction result.</p></div>';app.append(comparisonDialog);
  function knownPrice(){try{const saved=JSON.parse(localStorage.getItem(costKey));return saved?.priceSet!==false&&Number.isFinite(saved?.price)&&saved.price>=0&&Number.isFinite(saved?.weight)&&saved.weight>0;}catch{return false;}}
  q('[data-saving-details]').onclick=()=>{const r=savingsFor(plan,costs.price,costs.weight);if(!r)return;
   comparisonDialog.querySelector('[data-comparison-size]').textContent='Same approximate finished serving: '+Math.round(plan.finished)+' g.';
   const values=comparisonDialog.querySelector('[data-comparison-values]');values.replaceChildren();
   for(const [label,value]of [['Your recipe',plan.dose],['Traditional example',r.traditional],['Competition-style example',r.competition]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value.toFixed(1)+' g coffee';values.append(dt,dd);}
   comparisonDialog.querySelector('[data-comparison-price]').textContent=knownPrice()?`Coffee price: ${money(costs.price)} / ${costs.weight} g. Estimated saving per cup: ${money(r.traditionalSaving)} vs traditional; ${money(r.competitionSaving)} vs competition-style.`:'Set your coffee price in Settings to see money saved per cup.';
   comparisonDialog.querySelector('[data-comparison-reference]').textContent=`Same reference basis as Choices: ${r.reference.toFixed(2)}% strength; traditional 19% and competition-style 16% extraction examples; EVO 22% development target. Rich and Intense reference strengths follow the chosen stronger cup; other finishes use the fixed Classic reference.`;
   comparisonDialog.showModal();
  };
  q('.ebp-stations').before(q('.ebp-source'));
  const plusHeading=q('[data-plus] h3');plusHeading.className='ebp-plus-heading';
  const plusSwitch=document.createElement('button');plusSwitch.type='button';plusSwitch.className='ebp-plus-switch';plusSwitch.setAttribute('role','switch');plusSwitch.setAttribute('aria-label','EVO+ lighter finishes');plusSwitch.setAttribute('aria-controls','ebpLightStations');
  plusSwitch.innerHTML='<span></span><i aria-hidden="true"></i>';plusHeading.append(plusSwitch);q('[data-light]').id='ebpLightStations';
  const sizeValue=document.createElement('span');sizeValue.className='ebp-size-value';sizeValue.setAttribute('aria-hidden','true');q('[data-size]').before(sizeValue);
  const plannerHeader=q('header');plannerHeader.className='ebp-header';
  const headerIcon=(selector,fallback)=>app.querySelector(selector)?.outerHTML||fallback;
  const homeButton=document.createElement('button');homeButton.type='button';homeButton.setAttribute('aria-label','Home');homeButton.innerHTML=headerIcon('.petrol-quick-home svg','Home');
  homeButton.onclick=()=>{dialog.close();by('methodHome').click();};
  plannerHeader.insertBefore(homeButton,q('.ebp-logo'));
  q('.ebp-logo').innerHTML=headerIcon('.petrol-header-mark svg','EVO<span>.</span>');q('.ebp-logo').setAttribute('aria-label','EVO');
  const recipesButton=document.createElement('button');recipesButton.type='button';recipesButton.setAttribute('aria-label','My recipes');recipesButton.innerHTML=headerIcon('#myRecipesButton svg','Recipes');
  recipesButton.onclick=()=>{dialog.close();by('myRecipesButton').click();};plannerHeader.insertBefore(recipesButton,q('[data-settings]'));
  q('[data-settings]').innerHTML=headerIcon('#userSettingsButton svg','Settings');
  const modeSwitch=q('[data-mode]');
  modeSwitch.className='ebp-mode-switch';modeSwitch.setAttribute('role','switch');modeSwitch.setAttribute('aria-label','Plan by finished cup');
  modeSwitch.innerHTML='<span>Brew water</span><i aria-hidden="true"></i><span>Finished cup</span>';
  modeSwitch.remove();
  q('.ebp-routes').after(q('.ebp-size'));
  const routeMapLink=document.createElement('button');routeMapLink.type='button';routeMapLink.className='ebp-route-map-link';routeMapLink.textContent='See your route ↗';
  q('.ebp-confirm').before(routeMapLink);
  routeMapLink.onclick=()=>window.openEvoRouteMap?.({route:state.route,source:state.source,finish:state.finish,returnLabel:'Back to Plan your cup',ticket:plan?{label:q('[data-route-label]').textContent,dose:q('[data-dose]').textContent,water:q('[data-water]').textContent,added:q('[data-add]').textContent,finished:q('[data-finished-value]').textContent}:null});
  const colors=['#decb9e','#b7986c','#95643f','#71472f','#4d3225'];
  for(const [rail,labels]of [[q('[data-original]'),names.slice().reverse()],[q('[data-light]'),Object.keys(light)]])for(const name of labels){
   const b=document.createElement('button');b.type='button';b.dataset.finish=name;b.style.setProperty('--station',colors[names.indexOf(name)]||'#99C4E0');b.innerHTML='<i aria-hidden="true"></i><span></span>';b.lastChild.textContent=name;b.onclick=()=>{exactRestore=null;state.finish=name;render();};rail.append(b);
  }
  const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
  function render(){
   const tsim=state.method==='TSIM',lr=state.method==='EVO_LR';dialog.dataset.method=tsim?'TSIM':lr?'EVO_LR':'EVO';if(tsim)state.route='Direct';
   if(!window.kodeDilutionEnabled&&state.route!=='Direct'){exactRestore=null;state.route='Direct';}
   if(state.route==='Direct'&&!names.includes(state.finish))state.finish='Classic';
   state.mode=state.route==='Direct'?'water':'cup';
   const precision=window.kodeScalePrecision==='1'?1:.1;
   const choices=availableSizes({...state,precision});
   let sizeNotice='';
   if(!exactRestore&&choices.length&&!choices.some(p=>p.size===state.size)){const nearest=choices.reduce((a,b)=>Math.abs(b.size-state.size)<Math.abs(a.size-state.size)?b:a);state.size=nearest.size;sizeNotice='Size adjusted to the nearest available recipe: '+nearest.size+' g. ';}
   const sizeSelect=q('[data-size]');sizeSelect.replaceChildren();
   for(const p of choices){const o=document.createElement('option');o.value=String(p.size);o.textContent=p.size+' g';sizeSelect.append(o);}
   if(exactRestore&&!choices.some(p=>p.size===state.size)){const o=document.createElement('option');o.value=String(state.size);o.textContent=state.size+' g · saved recipe';sizeSelect.append(o);}
   sizeSelect.disabled=!choices.length&&!exactRestore;
   q('[data-size-label]').textContent=state.mode==='water'?'Brew water':'Finished cup · approx.';
   q('[data-size]').value=String(state.size);
   sizeValue.textContent=state.size+' g ⌄';
   all('[data-route]').forEach(b=>{b.setAttribute('aria-pressed',String(state.route===b.dataset.route));b.disabled=b.dataset.route==='Dilution'&&(tsim||!window.kodeDilutionEnabled);});
   const dilute=state.route==='Dilution';
   q('#ebpTitle').textContent=tsim?'Brew with TSIM':lr?'Brew with EVO LR':'Brew with EVO';
   q('.ebp-shell').dataset.route=state.route;
   q('[data-route-label]').textContent=(dilute?'Dilution':'Direct')+' · '+state.finish;
   q('[data-brand-badge]').innerHTML=(tsim?window.tsimWordmark:lr?window.evoLrWordmark:ticketWordmark)+(dilute&&Object.hasOwn(light,state.finish)?'<span>+</span>':'');via.hidden=!dilute;via.textContent='via '+names[state.source-1];
   q('[data-route-note]').textContent=dilute?'Brewed coffee plus added water.':'Water poured through the coffee.';
   q('[data-finished-word]').textContent=dilute?'finished ':'';
   q('[data-plus]').hidden=!dilute;q('[data-light]').hidden=!prefs.plus;q('.ebp-source').hidden=!dilute;
   plusSwitch.setAttribute('aria-checked',String(!!prefs.plus));plusSwitch.querySelector('span').textContent=prefs.plus?'On':'Off';
   q('[data-source]').value=String(state.source);
   all('[data-source] option').forEach(o=>{o.disabled=precision===1&&![1,3,5].includes(Number(o.value));});
   all('[data-finish]').forEach(b=>{if(b.tagName!=='BUTTON')return;b.setAttribute('aria-pressed',String(state.finish===b.dataset.finish));b.disabled=!availableSizes({...state,finish:b.dataset.finish,precision}).length;});
   q('.ebp-ticket-title').hidden=!dilute;
   q('.ebp-ticket-title strong').textContent='Starting strength: '+names[state.source-1];
   q('[data-path]').textContent=dilute?names[state.source-1]+' → '+state.finish:'Direct';
   q('[data-add-field]').hidden=!dilute;
   brewedField.hidden=!dilute;
   afterDrawdown.hidden=!dilute;
   compactValues.append(q('[data-add-field]'),q('[data-cup]'));
   try{if(dilute&&!prefs.plus&&light[state.finish])throw Error('EVO+ is off. Choose a standard finished strength, or turn EVO+ back on.');
    if(exactRestore&&(exactRestore.dose<11||exactRestore.dose>(tsim?25:21)||exactRestore.water>350||!dilute&&(exactRestore.water<225||exactRestore.water%25!==0)))throw Error('This saved recipe is outside the current standard recipe limits. Choose an available size to make a new recipe.');
    if(exactRestore&&precision===1&&!Number.isInteger(exactRestore.dose))throw Error('This saved dose needs a 0.1 g scale. Change your scale setting or choose an available size.');
    if(precision===1&&![1,3,5].includes(dilute?state.source:names.indexOf(state.finish)+1))throw Error('Choose Delicate, Classic or Intense for your 1 g scale.');
    const target=light[state.finish]||tds(names.indexOf(state.finish)+1);
    if(dilute&&target>=tds(state.source)-1e-9)throw Error('Choose a lighter finished strength for your new starting strength.');
    plan=exactRestore?{...exactRestore}:{...calculate({...state,precision:window.kodeScalePrecision==='1'?1:.1}),kettle:window.kodeKettleType,traditionalRate:window.kodeTraditionalRate};
    for(const [selector,value]of [['[data-dose]',plan.dose],['[data-water]',plan.water],['[data-add]',plan.added]])q(selector).textContent=value+' g';
    q('[data-brewed]').textContent='≈'+Math.round(plan.water-2*plan.dose)+' g';
    q('[data-cup]>span').textContent=tsim?'TEMPERATURE':'FINISHED CUP';
    q('[data-finished-value]').textContent=tsim?'94°C':'≈'+Math.round(plan.finished)+' g';
    q('[data-cost]').textContent=money(plan.dose*costs.price/costs.weight);
    q('[data-message]').textContent=sizeNotice+(window.kodeScalePrecision==='1'?'Dose rounded for a 1 g scale; finished strength is approximate.':'');
   }catch(e){plan=null;all('[data-dose],[data-water],[data-add],[data-cost],[data-brewed],[data-finished-value]').forEach(el=>el.textContent='—');q('[data-message]').textContent=e.message;}
   q('[data-message]').hidden=!q('[data-message]').textContent;
   const savings=tsim?null:savingsFor(plan,costs.price,costs.weight);savingRow.hidden=!savings;
   if(savings){const grams=savings.traditionalGrams,amount=knownPrice()?money(Math.abs(savings.traditionalSaving)):Math.abs(grams).toFixed(1)+' g coffee';q('[data-saving-text]').textContent=(grams>=0?'Save ':'Uses ')+amount+(grams>=0?' per cup':' more per cup');}
   const tsimKettleBlocked=state.method==='TSIM'&&window.kodeKettleType==='traditional';
   q('.ebp-confirm').disabled=!plan||tsimKettleBlocked;
   q('.ebp-confirm').textContent=tsimKettleBlocked?'Gooseneck kettle required':'Confirm this brew →';
   if(tsimKettleBlocked)q('[data-message]').textContent='Gooseneck kettle required';
   requestAnimationFrame(fit);
  }
  function fit(){if(!dialog.open)return;const shell=q('.ebp-shell');shell.style.removeProperty('zoom');shell.classList.remove('ebp-tight');if(shell.scrollHeight>dialog.clientHeight+1)shell.classList.add('ebp-tight');}
  window.addEventListener('resize',fit);
  q('[data-size]').onchange=e=>{exactRestore=null;state.size=Number(e.target.value);render();};
  all('[data-route]').forEach(b=>b.onclick=()=>{const previous=plan;exactRestore=null;const next=b.dataset.route;if(next!==state.route)state.size=previous?Math.round(next==='Direct'?previous.water:previous.finished):250;state.route=next;if(state.route==='Dilution'&&(light[state.finish]||tds(names.indexOf(state.finish)+1))>=tds(state.source))state.source=5;if(state.route==='Dilution'&&state.finish==='Intense')state.finish='Classic';render();});
  q('[data-source]').onchange=e=>{exactRestore=null;state.source=Number(e.target.value);render();};
  plusSwitch.onclick=()=>{prefs.plus=!prefs.plus;exactRestore=null;persist(key,prefs);syncPrefs();render();};
  q('[data-close]').onclick=()=>{const back=returnToEntry;returnToEntry=null;dialog.close();if(back)back();};
  dialog.addEventListener('cancel',event=>{if(returnToEntry){event.preventDefault();q('[data-close]').click();}});
  const openSettings=group=>{by('userSettingsButton').click();requestAnimationFrame(()=>{const section=document.querySelector(`[data-settings-group="${group}"]`);if(section)section.open=true;});};
  q('[data-settings]').onclick=()=>openSettings('Brew preferences');q('[data-cost-change]').onclick=()=>openSettings('Brew preferences');
  window.openEvoDirectRecipes=(finish='Delicate',size=250,onBack=null,guidedComparison=false)=>{exactRestore=null;state={mode:'water',size:[225,250,275,300,325,350].includes(size)?size:250,route:'Direct',finish:names.includes(finish)?finish:'Delicate',source:5};window.kodeRecipeContext='explore';window.openEvoBrewPlanner({guided:guidedComparison});if(typeof onBack==='function'){const back=()=>onBack(resume);const resume=()=>{window.openEvoBrewPlanner({guided:guidedComparison});returnToEntry=back;};returnToEntry=back;}};
  window.openEvoLrDirectRecipes=(finish='Classic',size=250,onBack=null)=>{exactRestore=null;state={method:'EVO_LR',mode:'water',size,route:'Direct',finish,source:names.indexOf(finish)+1};window.kodeRecipeContext='explore';window.openEvoBrewPlanner();returnToEntry=onBack;};
  window.openTsimDirectRecipes=(finish='Delicate',size=250,onBack=null)=>{exactRestore=null;state={method:'TSIM',mode:'water',size,route:'Direct',finish,source:names.indexOf(finish)+1};window.kodeRecipeContext='explore';window.openEvoBrewPlanner();returnToEntry=onBack;};
  window.openEvoBrewPlanner=({guided=false}={})=>{state.guidedComparison=guided;returnToEntry=null;prefs=read(key,prefs);costs=read(costKey,costs);if(window.kodeBrewState?.running)by('simPlay').click();render();if(!dialog.open)dialog.showModal();requestAnimationFrame(fit);};
  window.openEvoDilutionRecipes=(finish='Classic',size=250,onBack=null)=>{
   if(!window.kodeDilutionEnabled)return false;
   exactRestore=null;state={mode:'cup',size:Number.isFinite(size)?size:250,route:'Dilution',finish:names.includes(finish)&&finish!=='Intense'?finish:'Classic',source:5};
   window.kodeRecipeContext='explore';window.openEvoBrewPlanner();if(typeof onBack==='function')returnToEntry=onBack;return true;
  };
  window.startEvoDilutionLessonRecipe=(finish='Classic',size=225)=>{
   if(!window.kodeDilutionEnabled)return false;
   const confirmed={...calculate({mode:'cup',size,route:'Dilution',finish,source:5,precision:window.kodeScalePrecision==='1'?1:.1}),kettle:window.kodeKettleType,traditionalRate:window.kodeTraditionalRate};
   if(dialog.open)dialog.close();
   window.kodeActivePlannerRecipe=null;window.kodePlannedDilution=null;
   window.setKodeKettle?.(confirmed.kettle||'gooseneck');by('startMaking').click();window.kodeRecipeContext='planner';window.kodeBrewPath='foundation';
   if(!window.applyKodePlannerRecipe(confirmed))return false;
   window.kodeActivePlannerRecipe=confirmed;
   window.kodePlannedDilution={planner:true,restored:true,source:5,size:confirmed.water,targetName:confirmed.finish,target:0,water:confirmed.added,targetTds:confirmed.target};
   window.kodeConfirmedRecipe=window.evoRecipeFormat.current();
   if(dialog.open)dialog.close();window.showEvoDilutionBrewEntry?.();window.scrollTo(0,0);return true;
  };
  window.planEvoChoicesFinish=finish=>{
   if(!Object.prototype.hasOwnProperty.call(light,finish))return false;
   const dilution=by('settingDilution');
   if(!window.kodeDilutionEnabled&&dilution){dilution.checked=true;dilution.dispatchEvent(new Event('change',{bubbles:true}));}
   if(!window.kodeDilutionEnabled)return false;
   prefs={...read(key,prefs),plus:true};persist(key,prefs);syncPrefs();
   exactRestore=null;state={mode:'cup',size:250,route:'Dilution',finish,source:5};
   window.openEvoBrewPlanner();return true;
  };
  q('.ebp-confirm').onclick=()=>{if(!plan||(state.method==='TSIM'&&window.kodeKettleType==='traditional'))return;const confirmed={...plan,guidedComparison:state.guidedComparison===true&&['Delicate','Intense'].includes(plan.finish)};dialog.close();window.kodeActivePlannerRecipe=null;if(confirmed.traditionalRate)window.kodeTraditionalRate=confirmed.traditionalRate;window.setKodeKettle?.(confirmed.kettle||'gooseneck');by('startMaking').click();window.kodeRecipeContext='planner';window.kodeBrewPath='foundation';
   if(!window.applyKodePlannerRecipe(confirmed)){window.openEvoBrewPlanner();q('[data-message]').textContent='Could not load this recipe. Your selection has been kept.';return;}
   window.kodeActivePlannerRecipe=confirmed;
   window.kodePlannedDilution=confirmed.route==='Dilution'?{planner:true,restored:true,source:confirmed.source,size:confirmed.water,targetName:confirmed.finish,target:0,water:confirmed.added,targetTds:confirmed.target}:null;
   window.kodeConfirmedRecipe=window.evoRecipeFormat.current();window.scrollTo(0,0);
  };
  // Remember planner quantities when returning to choices, rather than exposing preset controls.
  by('foundationEdit').addEventListener('click',()=>{if(window.kodeActivePlannerRecipe)window.kodeConfirmedRecipe=window.evoRecipeFormat.current();});
  const settingsGroup=document.querySelector('[data-settings-group="Brew preferences"] fieldset');
  document.querySelector('.esa-pending')?.remove();
  const controls=document.createElement('div');controls.className='ebp-preferences';
  controls.innerHTML='<label>Plan by<select data-plan-default><option value="water">Brew water</option><option value="cup">Finished cup</option></select></label><label><input type="checkbox" data-plus-enabled> EVO+ lighter destinations</label><details open><summary>Coffee cost & assumptions</summary><label>Bag price (£)<input type="number" min="0" max="10000" step="0.01" data-bag-price></label><label>Bag weight (g)<input type="number" min="1" max="100000" step="1" data-bag-weight></label><p data-gram-cost></p><p>Cup cost = coffee dose × price per gram. Coffee only; excludes filters, water, energy and equipment. Shared with Choices.</p></details>';
  settingsGroup.append(controls);
  controls.querySelector('[data-plan-default]').closest('label').remove();
  const sizingNote=document.createElement('p');sizingNote.textContent='Direct: 225–350 g brew water in 25 g steps. Dilution: approximate finished cup (200–450 g), with at most 350 g brew water. Recipes use 11–21 g coffee and follow your scale precision.';controls.prepend(sizingNote);
  const c=s=>controls.querySelector(s);
  function syncPrefs(){c('[data-plus-enabled]').checked=prefs.plus;c('[data-bag-price]').value=costs.price;c('[data-bag-weight]').value=costs.weight;c('[data-gram-cost]').textContent='Cost per gram · '+(100*costs.price/costs.weight).toFixed(1)+'p';}
  controls.addEventListener('change',event=>{const price=Number(c('[data-bag-price]').value),weight=Number(c('[data-bag-weight]').value);if(!Number.isFinite(price)||price<0||!Number.isFinite(weight)||weight<=0){syncPrefs();return;}costs={price,weight,priceSet:knownPrice()||event.target.matches('[data-bag-price],[data-bag-weight]')};const next={plus:c('[data-plus-enabled]').checked};if(next.plus!==prefs.plus)exactRestore=null;prefs=next;persist(key,prefs);persist(costKey,costs);syncPrefs();document.dispatchEvent(new Event('kode-coffee-cost-change'));if(dialog.open)render();});
  by('settingsReset').addEventListener('click',()=>{prefs={mode:'water',plus:true};costs={price:12,weight:250,priceSet:false};persist(key,prefs);persist(costKey,costs);state.mode='water';syncPrefs();document.dispatchEvent(new Event('kode-coffee-cost-change'));});
  by('userSettings').addEventListener('close',()=>{if(dialog.open)render();});syncPrefs();
  for(const id of ['methodHome','startLearning','startMaking','foundationStartOver'])by(id)?.addEventListener('click',()=>{window.kodeActivePlannerRecipe=null;window.kodePlannedDilution=null;},true);
  document.addEventListener('kode-path-change',()=>{window.kodeActivePlannerRecipe=null;window.kodePlannedDilution=null;});
  by('backToWelcome')?.addEventListener('click',()=>{window.kodeActivePlannerRecipe=null;},true);
  document.addEventListener('kode-coffee-cost-change',()=>{costs=read(costKey,costs);syncPrefs();if(dialog.open)render();});
  by('prepBack')?.addEventListener('click',()=>{if(window.kodeRecipeContext==='planner')window.openEvoBrewPlanner();});
  const previousBrewStep=window.returnToKodePreviousBrewStep;
  window.returnToKodePreviousBrewStep=()=>{if(window.kodeActivePlannerRecipe){window.restoreEvoPlannerRecipe(window.kodeActivePlannerRecipe);return;}previousBrewStep();};
  // Expose restoration for saved planner recipes without invoking legacy preset sizing.
  window.restoreEvoPlannerRecipe=recipe=>{const normalized=window.normalizeEvoPlannerRecipe(recipe);if(!normalized)return false;const mode=normalized.route==='Direct'?'water':'cup',size=Math.round(mode==='water'?normalized.water:normalized.finished);exactRestore={...normalized,mode,size};state={method:normalized.method||'EVO',mode,size,route:normalized.route,finish:normalized.finish,source:normalized.source};window.openEvoBrewPlanner();return true;};
 });
})();
