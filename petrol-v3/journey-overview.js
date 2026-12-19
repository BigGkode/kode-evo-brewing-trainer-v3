'use strict';
function evoJourneyOverviewState(progress,brewing){const learned=!!(progress?.classicComplete||progress?.everydayReady||progress?.strength);return {learned,action:brewing?'return':learned?'brew':'learn',label:brewing?'Back to my brew →':learned?'Brew with EVO →':'Meet & learn EVO →'};}
window.evoJourneyOverviewState=evoJourneyOverviewState;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),settings=by('userSettings');if(!app)return;
 const dialog=document.createElement('dialog');dialog.id='evoJourneyOverview';dialog.setAttribute('aria-labelledby','ejo-title');
 dialog.innerHTML='<div class="ejo-shell"><header class="ejo-header"><button type="button" data-journey-back>‹ Back</button><span class="ejo-logo">EVO<span>.</span></span><button type="button" data-journey-settings>Settings</button></header><div class="ejo-body"><h2 id="ejo-title">Your EVO journey</h2><p class="ejo-intro">Learn it. Make it repeatable. Make it yours.</p><ol class="ejo-stations">'+[['Meet & learn EVO','Equipment. Technique. Optional practice.'],['Put EVO into practice','Brew with me. Record. Compare. Repeat.'],['Brew Direct','Choose your strength and cup size.']].map(([title,copy],i)=>'<li><span class="ejo-number">'+(i+1)+'</span><button type="button" class="ejo-step" data-ejo-step="'+i+'"><h3>'+title+'</h3><p>'+copy+'</p></button></li>').join('')+'</ol><p class="ejo-note">Your pace. Your journey.</p></div><footer><button type="button" data-journey-learn>Learn EVO →</button></footer></div>';
 app.append(dialog);let opener=null,returnSettings=false;
 function open(fromSettings=false){if(dialog.open)return;syncProgress();if(app.classList.contains('brew-screen')&&window.kodeBrewState?.running)by('simPlay').click();returnSettings=fromSettings;opener=document.activeElement;if(settings?.open)settings.close();dialog.showModal();}
 function close(){dialog.close();if(returnSettings){settings.showModal();returnSettings=false;}else opener?.focus?.({preventScroll:true});}
 dialog.querySelector('[data-journey-back]').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 const mainAction=dialog.querySelector('[data-journey-learn]'),revisit=document.createElement('button');revisit.type='button';revisit.className='ejo-revisit';revisit.textContent='Revisit Learn EVO';mainAction.after(revisit);
 function syncProgress(){const view=evoJourneyOverviewState(window.getEvoJourneyProgress?.(),app.classList.contains('brew-screen'));mainAction.textContent=view.label;mainAction.dataset.action=view.action;revisit.hidden=!view.learned;const first=dialog.querySelector('.ejo-stations li:first-child');first.querySelector('.ejo-number').textContent=view.learned?'✓':'1';first.querySelector('h3').textContent='Meet & learn EVO';}
 mainAction.onclick=()=>{const action=mainAction.dataset.action;returnSettings=false;dialog.close();if(action==='return'){by('simPlay').focus({preventScroll:true});return;}if(action==='brew'){window.enterEvoDirect?.();return;}by('startLearning').click();};
 for(const button of dialog.querySelectorAll('[data-ejo-step]'))button.onclick=()=>{returnSettings=false;dialog.close();const step=Number(button.dataset.ejoStep);if(step===2){window.enterEvoDirect?.();return;}if(step===1){window.openEvoBrewWithMe?.();return;}by('startLearning').click();};
 revisit.onclick=()=>{returnSettings=false;dialog.close();by('startLearning').click();};
 dialog.querySelector('[data-journey-settings]').onclick=()=>{returnSettings=false;dialog.close();by('userSettingsButton').click();requestAnimationFrame(()=>{const group=settings.querySelector('.esa-journey');if(group)group.open=true;settings.scrollTop=0;});};
 const hero=app.querySelector('.petrol-start-panel .petrol-hero-mark');
 if(hero){const button=document.createElement('button');button.type='button';button.className=hero.className+' ejo-home-entry';button.innerHTML=hero.innerHTML;button.setAttribute('aria-label','EVO · Your journey');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',dialog.id);button.onclick=()=>open();hero.replaceWith(button);}
 const headerMark=app.querySelector('.petrol-header-mark');headerMark?.setAttribute('aria-controls',dialog.id);headerMark?.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();open();},true);
 const group=settings?.querySelector('.esa-journey');
 if(group){const first=settings.querySelector('.esa-group');if(first&&first!==group)first.before(group);group.classList.add('ejo-settings-first');const intro=group.querySelector('.ej-intro');if(intro)intro.textContent='Choose what to explore. Shape your Home.';const button=document.createElement('button');button.type='button';button.className='ejo-settings-map';button.textContent='View your EVO journey ↗';button.onclick=()=>open(true);intro?.after(button);}
 window.openEvoJourneyOverview=()=>open();
});
