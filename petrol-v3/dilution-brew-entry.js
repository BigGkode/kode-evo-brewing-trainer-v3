'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app');
 const panel=document.createElement('div');panel.className='edl-brew-entry';panel.hidden=true;
 panel.innerHTML='<p data-status>Your recipe is ready. Watch first, or brew with the guide.</p><div><button type="button" data-watch>Watch the brew</button><button type="button" data-brew>Brew this recipe →</button></div><button type="button" data-return>‹ Back to Learn Dilution</button>';
 by('foundationSummary').prepend(panel);
 let active=false;
 const previousBack=window.returnToKodePreviousBrewStep;
 function backToLesson(){if(window.kodeBrewState?.running)by('simPlay').click();window.kodeClassicDemonstration=false;panel.hidden=true;active=false;window.openEvoDilutionLesson?.(3);}
 window.returnToKodePreviousBrewStep=()=>{if(active){backToLesson();return;}previousBack?.();};
 window.addEventListener('click',event=>{const button=event.target.closest('button');if(active&&button&&(button.matches('.petrol-unified-back,.petrol-journey-back,#prepBack,#prepReturnToRecipe,[data-action="back"],[data-nav="back"],[data-header-action="back"]')||button.closest('#petrolAppHeader')&&/back/i.test(button.textContent))){event.preventDefault();event.stopImmediatePropagation();backToLesson();}},true);
 window.showEvoDilutionBrewEntry=()=>{active=true;panel.hidden=false;panel.querySelector('[data-status]').textContent='Your recipe is ready. Watch first, or brew with the guide.';panel.querySelector('[data-watch]').hidden=false;panel.querySelector('[data-brew]').hidden=false;};
 window.prepareEvoDilutionPlayback=mode=>{active=true;if(window.kodeBrewState?.running)by('simPlay').click();window.kodeClassicDemonstration=mode==='watch';panel.hidden=true;if(mode==='watch')app.querySelector('[data-view="illustrated"]')?.click();};
 panel.querySelector('[data-watch]').onclick=()=>{window.kodeClassicDemonstration=true;panel.querySelector('[data-status]').textContent='Demonstration · no brew is recorded.';panel.querySelector('[data-watch]').hidden=true;panel.querySelector('[data-brew]').hidden=true;app.querySelector('[data-view="illustrated"]')?.click();if(!window.kodeBrewState?.running)by('simPlay').click();};
 panel.querySelector('[data-brew]').onclick=()=>{if(window.kodeClassicDemonstration)by('simRestart').click();window.kodeClassicDemonstration=false;panel.hidden=true;if(!window.kodeBrewState?.running)by('simPlay').click();};
 panel.querySelector('[data-return]').onclick=backToLesson;
 // Keep the lesson return destination through brewing view/class changes.
 window.addEventListener('click',event=>{if(event.target.closest('#methodHome,#myRecipesButton,#startMaking')){active=false;panel.hidden=true;}},true);
 new MutationObserver(()=>{if(active&&window.kodeClassicDemonstration&&by('simPhase').textContent.trim()==='Brew complete'){panel.querySelector('[data-status]').textContent='Demonstration finished. Ready to brew your recipe?';panel.querySelector('[data-brew]').hidden=false;}}).observe(by('simPhase'),{childList:true,subtree:true,characterData:true});
});
