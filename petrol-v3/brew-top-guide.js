'use strict';
function evoTopGuide(state,segment,target,nextPour,seconds,waiting,brewTarget){
 const clock=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n))%60).padStart(2,'0');
 const view=window.evoBrewCueView(state,segment,target,nextPour,seconds,waiting);
 const remaining=Math.max(0,Math.ceil((segment.end||0)-state.time));
 let title,detail;
 if(state.complete){title='Your brew is ready';detail='Remove the FB45. Swirl and taste your cup.';}
 else if(!state.hasStarted){title='Pour to '+Math.round(target||100)+' g total';detail='Start bloom when you’re ready.';}
 else if(view.index===0||view.index===2){title='Pour to '+Math.round(target||nextPour?.total||0)+' g total';detail=waiting!==null?'Press Start pour when you’re ready.':remaining+' s left in this pour';}
 else if(view.index===1){title='Wait · '+Math.max(0,seconds)+' s';detail='Next: pour to '+Math.round(nextPour.total)+' g total';}
 else {title='Total elapsed · '+clock(state.time);detail='Brew-time target · '+brewTarget;}
 return {index:view.index,title,detail,key:view.key,complete:state.complete,drawdown:view.index===3&&state.hasStarted&&!state.complete};
}
window.evoTopGuide=evoTopGuide;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),prompt=by('foundationPrompt');if(!prompt)return;
 const guide=document.createElement('section');guide.className='etg-guide';guide.setAttribute('aria-label','Current brewing instruction');
 guide.innerHTML='<div class="etg-sequence" aria-label="EVO technique"><span>1 Bloom</span><span>2 Delay</span><span>3 Pour</span></div><div class="etg-draw-label" hidden>Drawdown · watch the last drips</div><strong class="etg-title"></strong><span class="etg-detail"></span>';
 const guideTitle=guide.querySelector('.etg-title'),guideDetail=guide.querySelector('.etg-detail');
 const instruction=document.createElement('section');instruction.className='etg-top-instruction';instruction.append(guideTitle,guideDetail);
 function mount(){const scale=by('brewScaleWeight')?.closest('.brew-scale');if(!scale)return false;if(guide.parentElement!==prompt)prompt.prepend(guide);if(instruction.parentElement!==guide)guide.append(instruction);return true;}
 const finish=document.createElement('button');finish.type='button';finish.className='etg-finish';finish.textContent='Last drips finished ✓';finish.hidden=true;
 // The toolbar moves into the footer only after entering a brew.
 const controls=by('simPlay')?.closest('.playback-controls');
 if(controls)controls.before(finish);
 let current=null,lastKey=null,lastArgs=null;
 const prior=window.updateEvoBrewCues;
 function render(state,segment,target,nextPour,seconds,waiting){
  lastArgs=[state,segment,target,nextPour,seconds,waiting];
  if(!mount())return;
  const enabled=app.classList.contains('brew-screen')&&!app.classList.contains('inplace-dilution')&&!window.kodeLearningRun;
  if(app.classList.contains('etg-enabled')!==enabled)app.classList.toggle('etg-enabled',enabled);if(!enabled)return;prompt.hidden=false;
  const illustrated=!app.classList.contains('petrol-compact');
  for(const element of app.querySelectorAll('#petrolBrewPlayback .focus-phase-labels,#petrolBrewPlayback #simTimeline')){
   if(element.style.getPropertyValue('display')==='none')element.style.removeProperty('display');
  }
  current={state,segment};if(!state.hasStarted)window.kodeRecordedBrewFinish=null;
  const targetText=app.querySelector('.focus-target strong')?.textContent.trim()||'your recipe time';
  const recipe=window.getKodeBrewRecipeSnapshot?.();
  const next=nextPour?{...nextPour,total:nextPour.total??recipe?.phases.find(p=>p.start===nextPour.start)?.total??recipe?.water}:null;
  const view=evoTopGuide(state,segment,target,next,seconds,waiting,targetText);
  const tsim=window.kodeMethodEnginePlan?.method==='TSIM';
  const lr=window.kodeMethodEnginePlan?.method==='EVO_LR';
  if(lr&&!state.complete){
   if(segment.type==='bloom')view.detail='Central bloom · 10 g/s · '+Math.max(0,Math.ceil(segment.end-state.time))+' s left';
   else if(segment.style==='lrpour')view.detail=window.kodeKettleType==='traditional'?'Central slow pour · 4–5 g/s':'Circular · 4 g/s · 3 cm · Ø3 cm · 1 s/circle';
   else if(segment.type==='draw')view.detail='Allow drawdown to finish. Confirm the last drips.';
  }
  if(tsim&&!state.complete){
   if(['bloom','pour'].includes(segment.type))view.detail=(segment.type==='bloom'?'Bloom · 7 g/s · 6 cm':segment.style==='passive'?'Passive central · 4 g/s':'Turbulent · 10 g/s · 6 cm')+' · '+Math.max(0,Math.ceil(segment.end-state.time))+' s left';
   else if(segment.type==='draw')view.detail='Allow drawdown to finish. Confirm the last drips.';
  }
  guideTitle.textContent=view.complete&&window.kodeActivePlannerRecipe?.route==='Direct'?'Your '+window.kodeActivePlannerRecipe.finish+' is ready.':view.title;
  guideDetail.textContent=view.detail;
  const draw=view.index===3,sequence=guide.querySelector('.etg-sequence');sequence.hidden=draw;
  const drawLabel=guide.querySelector('.etg-draw-label');drawLabel.hidden=!draw;drawLabel.textContent=view.complete?'Brew complete ✓':'Drawdown · watch the last drips';
  const stageNames=tsim?['1 Bloom','2 Delay','3 Turbulent','4 Passive']:lr?['1 Bloom','2 Delay','3 Circular']:['1 Bloom','2 Delay','3 Pour'],stageIndex=tsim&&segment.style==='passive'?3:view.index;
  if(sequence.children.length!==stageNames.length)sequence.innerHTML=stageNames.map(name=>'<span>'+name+'</span>').join('');
  [...sequence.children].forEach((span,i)=>{span.classList.toggle('etg-done',i<stageIndex);span.classList.toggle('etg-active',i===stageIndex);span.textContent=stageNames[i]+(i<stageIndex?' ✓':'');});
  finish.hidden=!view.drawdown||app.classList.contains('petrol-compact');
  guide.dataset.stage=String(view.index);
  if(lastKey!==view.key){lastKey=view.key;guide.classList.remove('etg-change');void guide.offsetWidth;guide.classList.add('etg-change');}
  if(view.complete)setFinished();
 }
 function setFinished(){const recipe=window.kodeActivePlannerRecipe;guideTitle.textContent=recipe?.finish?'Your '+recipe.finish+' is ready.':'Your brew is ready.';guideDetail.textContent='Remove the FB45. Swirl and enjoy.';const recorded=window.kodeRecordedBrewFinish,label=guide.querySelector('.etg-draw-label');if(recorded){const n=Math.floor(recorded.elapsed);label.textContent='Last drips: '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}else label.textContent='Brew complete ✓';}
 let renderErrorReported=false;
 window.updateEvoBrewCues=(...args)=>{prior?.(...args);try{render(...args);}catch(error){if(!renderErrorReported){console.error('EVO top guide:',error);renderErrorReported=true;}}};
 finish.onclick=()=>{
  if(!current||current.segment.type!=='draw'||current.state.complete)return;
  const elapsed=current.state.time;
  if(current.state.running)by('simPlay').click();
  // Complete the illustration while retaining the user's finish separately.
  const scrub=by('simScrub');scrub.value=String(scrub.max);scrub.dispatchEvent(new Event('input',{bubbles:true}));
  window.kodeRecordedBrewFinish={elapsed};
  setFinished();
 };
 mount();
 new MutationObserver(()=>{if(lastArgs)render(...lastArgs);}).observe(app,{attributes:true,attributeFilter:["class"]});
 const snapshot=window.getKodeBrewRecipeSnapshot?.();if(snapshot){const segment=snapshot.phases.find(p=>p.active)||snapshot.phases[0],next=snapshot.phases.find(p=>p.type==='pour'&&p.start>snapshot.time);render(window.kodeBrewState||{time:0,hasStarted:false,running:false,complete:false},segment,segment.mass?segment.total:null,next,next?Math.ceil(next.start-snapshot.time):null,null);}
});
