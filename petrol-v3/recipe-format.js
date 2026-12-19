'use strict';
// One presentation of existing recipe data for viewing, saving and printing.
(() => {
 const by=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const names=['Tea-like','Delicate','Bright','Classic','Rich','Intense'];
 function current(){
  const text=id=>by(id)?.textContent.trim()||'';
  const plan=window.kodeDilutionEnabled?(window.kodeSavedDilution||(window.kodePlannedDilution?{water:window.kodePlannedDilution.water,target:window.kodePlannedDilution.targetName||names[window.kodePlannedDilution.target]}:null)):null;
  const snapshot=window.getKodeBrewRecipeSnapshot?.();
  return {method:window.kodeMethodEnginePlan?.method||'EVO',name:names[Number(by('trainerStrength').value)]||'Recipe',strength:Number(by('trainerStrength').value),dose:Number(by('brew_dose').value),size:Number(by('brew_water').value),dilution:plan,phases:snapshot?.phases,details:{temperature:text('focusTemp'),firstPour:text('focusBloom'),delay:text('focusBloomRest'),followingPour:text('focusFollowing'),pattern:text('focusPattern'),rate:text('focusRate'),diameter:text('focusDiameter'),rotation:text('focusRotation'),spoutHeight:text('focusHeight'),timing:document.querySelector('.focus-target')?.textContent.trim(),kettle:window.kodeKettleType},vacuum:window.kodeBrewAdditions?.vacuum,vacuumScope:window.kodeStageConfig?.vacuumScope};
 }
 function render(recipe,{print=false}={}){
  if(recipe.planner?.method==='TSIM')recipe={...recipe,method:'TSIM',phases:window.tsimMethod.phases(recipe.planner).map(p=>({...p,seconds:Math.round(p.end-p.start)}))};
  if(recipe.planner?.method==='EVO_LR')recipe={...recipe,method:'EVO_LR',phases:window.evoLrMethod.phases(recipe.planner).map(p=>({...p,seconds:Math.round(p.end-p.start)}))};
  const d=recipe.details||{},water=Number(recipe.size||d.water||250),dose=recipe.dose??d.dose??'—';
  const numbers=value=>(String(value||'').match(/\d+(?:\.\d+)?/g)||[]);
  const first=numbers(d.firstPour),next=numbers(d.followingPour),rest=numbers(d.delay);
  let rows=recipe.phases?.filter(p=>['bloom','pour','pause','rest'].includes(p.type)).map((p,i)=>[p.type==='bloom'?'First pour':p.type==='pour'?'Second pour':'Rest',p.type==='bloom'||p.type==='pour'?Math.round(p.mass)+' g':'—',p.seconds+' s']);
  if(!rows?.length)rows=[['First pour',first[0]?first[0]+' g':'—',first[1]?first[1]+' s':'—'],['Rest','—',rest[0]?rest[0]+' s':'—'],['Second pour',next[0]?next[0]+' g':'—',next[1]?next[1]+' s':'—']];
  let pours=0;const count=rows.filter(r=>r[0]!=='Rest').length;rows=rows.map(row=>row[0]==='Rest'?row:[++pours===1?'First pour':count===2?'Second pour':'Pour '+pours,row[1],row[2]]);
  if(recipe.method==='TSIM'&&recipe.phases)rows=recipe.phases.filter(p=>p.type!=='draw').map(p=>[p.type==='bloom'?'Bloom · 7 g/s':p.type==='pause'?'Delay':p.style==='passive'?'Passive · 4 g/s':'Turbulent · 10 g/s',p.mass?p.mass+' g':'—',p.seconds+' s']);
  if(recipe.method==='EVO_LR'&&recipe.phases)rows=recipe.phases.filter(p=>p.type!=='draw').map(p=>[p.type==='bloom'?'Central · 10 g/s':p.type==='pause'?'Delay':'Circular · 4 g/s',p.mass?p.mass+' g':'—',p.seconds+' s']);
  const technique=[d.kettle==='traditional'?'Standard kettle · trial':d.kettle==='gooseneck'?'Gooseneck':'',d.pattern,d.rate,d.pattern?.toLowerCase().includes('circ')?[d.diameter,d.rotation].filter(Boolean).join(' · '):'',d.spoutHeight?'Spout above rim · '+d.spoutHeight:'',d.timing,recipe.vacuum?'Receiving setup · '+(recipe.vacuumScope==='whole'?'Whole brew over flask':'Bloom over flask, then cup'):''].filter(Boolean);
  return '<article class="evo-recipe-card" data-route="'+(recipe.dilution?'Dilution':'Direct')+'"><div class="evo-recipe-band"><strong>'+(recipe.method==='TSIM'?'TSIM · ':recipe.method==='EVO_LR'?'EVO LR · ':'')+esc(recipe.dilution?recipe.dilution.target+' via '+(recipe.name||names[recipe.strength]||'Recipe'):(recipe.name||names[recipe.strength]||'Recipe'))+'</strong><span>'+(recipe.dilution?'Dilution':'Direct')+'</span></div><div class="evo-recipe-values">'+[['Coffee',dose+' g'],['Brew water',water+' g'],['Temperature',d.temperature||'—']].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div><ol class="evo-recipe-rows">'+rows.map(([label,mass,time],i)=>'<li><small>'+String(i+1).padStart(2,'0')+'</small><b>'+esc(label)+'</b><strong>'+esc(mass)+'</strong><span>'+esc(time)+'</span></li>').join('')+'</ol><p class="evo-recipe-total">Finish at <b>'+water+' g total</b></p><p class="evo-recipe-drain">Let the brew drain. Watch the last drips.</p>'+(recipe.dilution?'<p class="evo-recipe-water">After drawdown · Add <strong>'+esc(recipe.dilution.water)+' g water</strong> · Finish '+esc(recipe.dilution.target)+'</p>':'')+(print?'<div class="evo-recipe-tech"><b>Pouring guidance</b><p>'+technique.map(esc).join(' · ')+'</p></div>':'<details class="evo-recipe-tech"><summary>Pouring guidance</summary><p>'+technique.map(esc).join('<br>')+'</p></details>')+(print&&recipe.notes?'<p class="evo-recipe-drain">'+esc(recipe.notes)+'</p>':'')+'</article>';
 }
 const css=`.evo-recipe-card{box-sizing:border-box;padding:10px;border-radius:7px;background:#FFF1E1;color:#1C343F;font:14px/1.35 Arial,system-ui,sans-serif}.evo-recipe-card *{box-sizing:border-box}.evo-recipe-band{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px;background:#CC1A25;color:#FFFFFF;border-radius:4px}.evo-recipe-band strong{font-size:18px;line-height:1.2}.evo-recipe-band span{font-size:12px;color:#FFFFFF}.evo-recipe-card[data-route="Dilution"] .evo-recipe-band{background:#99C4E0;color:#1C343F}.evo-recipe-card[data-route="Dilution"] .evo-recipe-band strong,.evo-recipe-card[data-route="Dilution"] .evo-recipe-band span{color:#1C343F!important}.evo-recipe-values{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:8px;padding:15px 0}.evo-recipe-values>div{display:grid;gap:5px}.evo-recipe-values>div+div{border-left:1px solid #c9bea6;padding-left:8px}.evo-recipe-values small{font-size:11px}.evo-recipe-values strong{font-size:25px;line-height:1.1;white-space:nowrap}.evo-recipe-rows{list-style:none;margin:0;padding:0}.evo-recipe-rows li{display:grid;grid-template-columns:20px minmax(0,1fr) 58px 44px;gap:6px;align-items:center;padding:12px 0;border-top:1px solid #c9bea6}.evo-recipe-rows small{font-size:11px}.evo-recipe-rows b{font-size:14px}.evo-recipe-rows strong{font-size:17px;text-align:right;white-space:nowrap}.evo-recipe-rows span{font-size:12px;padding-left:8px;border-left:1px solid #c9bea6;text-align:right;white-space:nowrap}.evo-recipe-card .evo-recipe-total{border-top:1px solid #c9bea6;padding-top:10px;text-align:right;font-size:13px;margin:0}.evo-recipe-card .evo-recipe-drain{font-size:12px;margin:8px 0 0}.evo-recipe-tech{border-top:1px solid #c9bea6;margin-top:12px;padding-top:10px;font-size:12px}.evo-recipe-tech p{font-size:12px;line-height:1.4;margin:8px 0 0}.evo-recipe-tech summary{min-height:30px}.evo-recipe-water{padding:9px;background:#99C4E0;color:#1C343F;border-radius:4px;font-size:13px;margin:12px 0 0}`;
 window.evoRecipeFormat={current,render,css};
})();
document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{
 const by=id=>document.getElementById(id),app=by('kob-app');
 const style=document.createElement('style');style.textContent=window.evoRecipeFormat.css+`
 #kob-app :is(#brewRecipeOverlay,#saveRecipeDialog,#recipePrintPreview){box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:16px max(16px,calc((100% - 408px)/2));border:0;border-radius:0;background:var(--petrol-preview);color:#FFFFFF;overflow:auto;font-family:Arial,system-ui,sans-serif;}
 #kob-app :is(#brewRecipeOverlay,#saveRecipeDialog,#recipePrintPreview) h2{font:700 27px/1.15 Arial;color:#FFFFFF;margin:12px 0 16px;}
 #kob-app :is(#brewRecipeOverlayContent,#saveRecipeSummary){padding:0;background:transparent;border:0;}
 #kob-app #brewRecipeOverlayContent>:not(.evo-recipe-card){display:none!important;}
 #kob-app .evo-recipe-card h2,#kob-app .evo-recipe-card p,#kob-app .evo-recipe-card strong,#kob-app .evo-recipe-card small{color:inherit;}
 #kob-app .evo-recipe-card .evo-recipe-band strong{color:#FFFFFF;}
 #kob-app #brewRecipeOverlay .recipe-selectors{margin:0 0 12px;}
 #kob-app #brewRecipeOverlay .petrol-recipe-back{display:none!important;}
 #kob-app #saveRecipeDialog form{margin:0;width:100%;}
 #kob-app #saveRecipeDialog label{display:grid;gap:7px;font-size:13px;margin:12px 0;color:var(--petrol-blue);}
 #kob-app #saveRecipeDialog input,#kob-app #saveRecipeDialog textarea{width:100%;box-sizing:border-box;padding:10px;font:16px Arial;background:var(--petrol-paper);color:#1C343F;border:1px solid #789da3;border-radius:6px;}
 #kob-app #saveRecipeDialog #confirmSaveRecipe{width:100%;min-height:44px;border:2px solid #CC1A25;background:var(--petrol-panel);color:#FFFFFF;margin-top:10px;}
 #kob-app #saveRecipeDialog details{color:var(--petrol-blue);margin:12px 0;font-size:13px;}
 #kob-app #saveRecipeDialog form>button[value=cancel]{float:right;margin:8px 0;}
 #kob-app #recipePrintPreview #printRecipeFrame{width:100%;height:440px;border:0;background:var(--petrol-paper);}
 #kob-app #recipePrintPreview #printRecipeNow{width:100%;min-height:44px;margin:12px 0;}
 #kob-app #recipePrintPreview .dialog-end{display:none;}
 #kob-app #brewRecipeOverlay .recipe-overlay-actions{padding:10px 0;background:transparent;}
 #kob-app .strength-journey-return{display:block;padding:0;border:0;background:transparent;}
 #kob-app .strength-journey-return button{display:block;width:100%;}
 #kob-app .strength-journey-context{display:none;}
 #kob-app #petrolLearnWithEvo [data-strength-recipe]>.sc-detail{display:none!important;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe]{margin-top:10px;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-card{padding:10px;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-band{padding:7px 9px;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-values{padding:12px 0;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-rows li{padding:10px 0;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-total{padding-top:8px;margin:0;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-drain{margin:6px 0 0;font-size:12px;line-height:1.35;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-tech{margin-top:10px;padding-top:8px;}
 #kob-app #petrolLearnWithEvo [data-shared-journey-recipe] .evo-recipe-tech summary{min-height:30px;}
 #kob-app #petrolLearnWithEvo [data-strength-recipe]>button.sc-primary{margin-top:14px!important;min-height:44px;}
 #kob-app #petrolLearnWithEvo [data-strength-recipe]>button.sc-return{margin:8px 0 0!important;min-height:44px;}
 #kob-app #petrolLearnWithEvo:has([data-strength-recipe]:not([hidden])) #petrolLearnWithTitle{margin:10px 0!important;}
 #kob-app #petrolLearnWithEvo [data-strength-recipe]>.sc-sub{margin:0!important;}


 #kob-app #brewRecipeOverlay#brewRecipeOverlay,#kob-app #saveRecipeDialog#saveRecipeDialog,#kob-app #recipePrintPreview#recipePrintPreview{background:#1C343F!important;color:#FFFFFF!important;inset:0!important;margin:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;padding:12px max(16px,calc((100% - 408px)/2))!important;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay>h2,#kob-app #recipePrintPreview#recipePrintPreview>h2{font-size:25px!important;margin:6px 0 12px!important;color:#FFFFFF!important;padding:0;background:transparent;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay>h2:before{display:none!important;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay #brewRecipeOverlayContent{display:block!important;visibility:visible!important;height:auto!important;min-height:0;margin:10px 0!important;padding:0!important;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay #brewRecipeOverlayContent>.petrol-reference-recipe{display:block!important;visibility:visible!important;margin:0;padding:0;background:transparent;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .evo-recipe-card{display:block!important;visibility:visible!important;margin:0;padding:10px;background:#FFF1E1!important;color:#1C343F!important;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay #brewRecipeOverlayContent:has(>.petrol-reference-recipe)>.evo-recipe-card{display:none!important;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .evo-recipe-values{padding:10px 0;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .evo-recipe-rows li{padding:9px 0;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .evo-recipe-tech{margin-top:8px;padding-top:8px;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .evo-recipe-tech summary{min-height:24px;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay>form:first-child{position:static;margin:0 0 6px;text-align:right;padding:0;background:transparent;}
 #kob-app #brewRecipeOverlay#brewRecipeOverlay .dialog-end{display:none!important;}
 #kob-app #recipePrintPreview#recipePrintPreview>form:first-child{position:static;margin:0 0 6px;text-align:right;padding:0;}
 #kob-app #recipePrintPreview#recipePrintPreview #printRecipeFrame{display:block;width:100%;height:calc(100dvh - 236px);min-height:300px;max-height:510px;margin:10px 0;border:0;}
 #kob-app #recipePrintPreview#recipePrintPreview>label{display:flex;align-items:center;gap:10px;color:#99C4E0;font-size:13px;}
 #kob-app #recipePrintPreview#recipePrintPreview>p{font-size:12px;color:#99C4E0;margin:8px 0;}
 #kob-app #recipePrintPreview#recipePrintPreview select{min-height:38px;background:#FFF1E1;color:#1C343F;font-size:13px;border-radius:6px;}
  `;document.head.append(style);
 const name=by('savedRecipeName');if(name)name.closest('label').firstChild.textContent='Recipe name';
 const notes=by('savedRecipeNotes');if(notes){const label=notes.closest('label'),details=document.createElement('details');details.innerHTML='<summary>Add tasting notes · Optional</summary>';label.before(details);details.append(label);notes.rows=2;}
 const content=by('brewRecipeOverlayContent');
 function restoreRecipeCard(){if(!by('brewRecipeOverlay').open)return;const reference=content.querySelector('.petrol-reference-recipe');if(reference){const data=window.evoRecipeFormat.current(),stamp=JSON.stringify([data.name,data.dose,data.size,data.details,data.dilution]);if(reference.dataset.formatRepair!==stamp||!reference.querySelector('.evo-recipe-card')){reference.dataset.formatRepair=stamp;reference.innerHTML=window.evoRecipeFormat.render(data);}}else if(!content.querySelector('.evo-recipe-card')){content.innerHTML=window.evoRecipeFormat.render(window.evoRecipeFormat.current());}}
 new MutationObserver(restoreRecipeCard).observe(content,{childList:true});
 new MutationObserver(restoreRecipeCard).observe(by('brewRecipeOverlay'),{attributes:true,attributeFilter:['open']});
 const recipeView=by('brewRecipeOverlay');
 const changeRecipe=document.createElement('button');changeRecipe.type='button';changeRecipe.id='evoChangeRecipe';changeRecipe.textContent='Change recipe';
 const changeNote=document.createElement('p');changeNote.id='evoChangeRecipeNote';
 recipeView.append(changeRecipe,changeNote);
 const lessonNote=document.createElement('p');lessonNote.id='evoFixedRecipeNote';lessonNote.textContent='Strength comparison · Fixed recipe · 250 g brew water';by('brewRecipeOverlayContent').before(lessonNote);
 function syncRecipeChoiceMode(){const guided=window.kodeRecipeContext==='strength';const planning=!by('foundationChoice').hidden;lessonNote.hidden=!guided;changeRecipe.hidden=guided||planning;changeNote.hidden=guided||planning;changeNote.textContent='Applying a changed recipe restarts the brew.';if(guided||!planning)recipeView.querySelectorAll('.recipe-selectors').forEach(el=>el.hidden=true);}
 changeRecipe.onclick=()=>{if(['TSIM','EVO_LR'].includes(window.kodeActivePlannerRecipe?.method)){recipeView.close();window.restoreEvoPlannerRecipe(window.kodeActivePlannerRecipe);return;}window.kodeRecipeContext='explore';window.kodeRecipeRestartPending=true;recipeView.close();const current=window.evoRecipeFormat.current();by('methodFoundation').click();by('foundationChoice').querySelector('[data-foundation-strength="'+current.strength+'"]').click();window.setFoundationBrewSize(current.size);};
 new MutationObserver(syncRecipeChoiceMode).observe(recipeView,{attributes:true,attributeFilter:['open']});
 document.addEventListener('click',event=>{if(event.target.closest('[data-load]'))window.kodeRecipeContext='explore';},true);
 const choiceStyle=document.createElement('style');choiceStyle.textContent='#kob-app #evoFixedRecipeNote,#kob-app #evoChangeRecipeNote{font:12px/1.35 Arial;color:var(--petrol-blue);margin:8px 0;}#kob-app #evoChangeRecipe{display:block;width:100%;min-height:44px;border:1px solid #789da3;border-radius:7px;background:transparent;color:var(--petrol-blue);margin:8px 0;}#kob-app #evoChangeRecipe[hidden],#kob-app #evoFixedRecipeNote[hidden],#kob-app #evoChangeRecipeNote[hidden]{display:none!important;}';document.head.append(choiceStyle);
 const recipe=by('brewRecipeOverlay');if(recipe){recipe.querySelector('h2').textContent='Your recipe';const sync=()=>{if(recipe.open){recipe.querySelector('h2').textContent='Your recipe';}};new MutationObserver(sync).observe(recipe,{attributes:true,attributeFilter:['open']});}
 // Preserve shared in-app navigation, without a second return caption.
 const returnButton=app.querySelector('.strength-journey-return button');if(returnButton){const sync=()=>{if(returnButton.textContent==='‹ Strength guide')returnButton.textContent='‹ Back to Explore strength';};new MutationObserver(sync).observe(returnButton,{childList:true});sync();}
},0));
