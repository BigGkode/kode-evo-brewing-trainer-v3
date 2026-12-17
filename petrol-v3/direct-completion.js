'use strict';
function evoDirectNext(finish){return finish==='Delicate'?{next:'Intense',action:'Try Intense →',message:'Now try the stronger end. Classic is still your reference.'}:{next:null,action:'Choose my strength and size →',message:finish==='Intense'?'You’ve tried the stronger end. Choose where you want to be.':'Compare with your Classic. Choose the cup you enjoy.'};}
window.evoDirectNext=evoDirectNext;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),playback=by('petrolBrewPlayback');if(!playback)return;
 const panel=document.createElement('section');panel.className='edc-panel';panel.hidden=true;panel.setAttribute('aria-label','After your Direct brew');playback.prepend(panel);let stamp='';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function sync(){const recipe=window.kodeActivePlannerRecipe;const show=!!recipe&&recipe.route==='Direct'&&!window.kodeLearningRun&&!window.isKodeFirstClassicBrew?.()&&app.classList.contains('brew-screen')&&by('simPhase')?.textContent.trim()==='Brew complete';
 if(app.classList.contains('edc-complete')!==show)app.classList.toggle('edc-complete',show);if(panel.hidden===show)panel.hidden=!show;if(!show){stamp='';return;}
 const key=(recipe.method||'EVO')+'|'+recipe.finish+'|'+recipe.water;if(key===stamp)return;stamp=key;const guided=recipe.guidedComparison===true&&['Delicate','Intense'].includes(recipe.finish),next=evoDirectNext(recipe.finish);
 panel.innerHTML=(guided?'<p>'+esc(next.message)+'</p>':'')+'<button type="button" data-direct-done>Done →</button><div class="edc-secondary"><button type="button" data-direct-again>Brew '+esc(recipe.finish)+' again</button><button type="button" data-direct-next>'+(guided?esc(next.action):'Choose another brew')+'</button><button type="button" data-direct-save>Save recipe</button></div>';
 panel.querySelector('[data-direct-done]').onclick=()=>by('methodHome').click();
 panel.querySelector('[data-direct-next]').onclick=()=> (recipe.method==='EVO_LR'?window.openEvoLrDirectRecipes:window.openEvoDirectRecipes)(guided&&next.next?next.next:recipe.finish,Math.round(recipe.water),null,guided&&!!next.next);
 panel.querySelector('[data-direct-again]').onclick=()=>window.restoreEvoPlannerRecipe(recipe);
 panel.querySelector('[data-direct-save]').onclick=()=>by('saveCompletedRecipe')?.click();
 for(const note of by('brewerSim').querySelectorAll('p'))if(/^Remove the FB45/.test(note.textContent.trim()))note.classList.add('edc-legacy-finish');

 }
 if(by('simPhase'))new MutationObserver(sync).observe(by('simPhase'),{childList:true,subtree:true,characterData:true});new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['class']});sync();
});
