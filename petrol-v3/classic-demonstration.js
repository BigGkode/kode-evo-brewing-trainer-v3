'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),seat=by('learnSeatSlide');if(!app||!seat)return;
 const watch=document.createElement('button');watch.type='button';watch.className='e5-watch-brew';watch.innerHTML='<strong>First, watch the brew →</strong><span>See the EVO sequence. Then brew your Classic.</span>';
 seat.querySelector('.e5-time-note').after(watch);
 const result=document.createElement('p');result.className='e5-demo-result';result.hidden=true;result.setAttribute('role','status');watch.after(result);
 const banner=document.createElement('div');banner.className='e5-demo-banner';banner.hidden=true;banner.innerHTML='<span><strong>Demonstration</strong><small>Watch the sequence. No brew is recorded.</small></span><button type="button">Back to preparation</button>';
 by('foundationSummary').prepend(banner);
 let previousSpeed=null,active=false;
 function clear(){active=false;window.kodeClassicDemonstration=false;app.classList.remove('e5-demo-active');banner.hidden=true;if(previousSpeed!==null){by('simSpeed').value=previousSpeed;by('simSpeed').dispatchEvent(new Event('change',{bubbles:true}));previousSpeed=null;}}
 function returnToPreparation(completed){if(!active)return;if(window.kodeBrewState?.running)by('simPlay').click();window.returnToKodePreviousBrewStep();clear();result.textContent=completed?'Demonstration finished. Ready to brew your Classic?':'Start your Classic when you’re ready.';result.hidden=false;}
 watch.onclick=()=>{result.hidden=true;window.kodeClassicDemonstration=true;active=true;previousSpeed=by('simSpeed').value;window.startKodeFirstClassicBrew();app.querySelector('[data-view="illustrated"]')?.click();app.classList.add('e5-demo-active');banner.hidden=false;by('simPlay').textContent='Start demo →';};
 banner.querySelector('button').onclick=()=>returnToPreparation(false);
 new MutationObserver(()=>{if(active&&by('simPhase').textContent.trim()==='Brew complete')returnToPreparation(true);}).observe(by('simPhase'),{childList:true,subtree:true,characterData:true});
 new MutationObserver(()=>{if(active&&!app.classList.contains('brew-screen'))clear();}).observe(app,{attributes:true,attributeFilter:['class']});
});
