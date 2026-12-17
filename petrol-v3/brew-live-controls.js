'use strict';
function evoBrewCueView(state,segment,target,nextPour,seconds,waiting){
 const total=target===null?null:Math.round(target);
 if(state.complete)return {index:3,key:'complete',label:'Complete',text:'Your brew guide is complete. Check the last drips.'};
 if(!state.hasStarted)return {index:0,key:'ready',label:'Ready to bloom',text:'Ready to bloom. Start when you are ready.'};
 if(waiting!==null)return {index:2,key:'waiting-'+waiting,label:'Ready to pour',text:'Ready for the next pour. Press Start when ready.'};
 if(window.kodeMethodEnginePlan?.method==='EVO_LR'){
  if(segment.type==='bloom')return {index:0,key:'lr-bloom-'+segment.start,label:'Central bloom',text:'EVO LR bloom. Pour centrally to '+total+' grams total at 10 grams per second.'};
  if(segment.style==='lrpour')return {index:2,key:'lr-pour-'+segment.start,label:window.kodeKettleType==='traditional'?'Central slow pour':'Circular pour',text:window.kodeKettleType==='traditional'?'Pour centrally to '+total+' grams total at a slow 4 to 5 grams per second.':'Pour to '+total+' grams total at 4 grams per second. Keep the spout 3 centimetres above the vessel. Use 3 centimetre diameter circles, one every second.'};
 }
 if(window.kodeMethodEnginePlan?.method==='TSIM'){
  if(segment.type==='bloom')return {index:0,key:'bloom-'+segment.start,label:'Bloom',text:'TSIM bloom. Pour to '+total+' grams at 7 grams per second, 6 centimetres above the brewer.'};
  if(segment.style==='turbulent')return {index:2,key:'turbulent-'+segment.start,label:'Turbulent pour',text:'Turbulent pour. Pour to '+total+' grams total at 10 grams per second, 6 centimetres above the brewer.'};
  if(segment.style==='passive')return {index:2,key:'passive-'+segment.start,label:'Passive central finish',text:'Passive central finish. Pour to '+total+' grams total at 4 grams per second.'};
 }
 if(segment.type==='bloom')return {index:0,key:'bloom-'+segment.start,label:'Bloom',text:'Bloom. Pour to '+total+' grams total.'};
 if(segment.type==='pour')return {index:2,key:'pour-'+segment.start,label:'Pour',text:'Pour to '+total+' grams total.'};
 if(nextPour)return {index:1,key:'delay-'+segment.start,label:'Delay',text:'Stop pouring. Delay. Next pour in '+Math.max(0,seconds)+' seconds.'};
 return {index:3,key:'draw-'+segment.start,label:'Drawdown',text:'Stop pouring. Let it drain. Watch the last drips.'};
}
window.evoBrewCueView=evoBrewCueView;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),app=by('kob-app'),playback=by('petrolBrewPlayback'),voice=app?.querySelector('[data-voice]');if(!playback)return;
 const stages=document.createElement('div');stages.className='ebl-stages';stages.setAttribute('aria-label','Brew sequence');stages.innerHTML=['Bloom','Delay','Pour','Drawdown'].map((name,i)=>'<span data-stage="'+i+'">'+(i<3?(i+1)+' · ':'')+name+'</span>').join('');
 const controls=playback.querySelector('.playback-controls');controls?.before(stages);
 const speed=document.createElement('label');speed.className='ebl-speed';speed.innerHTML='<span>Speed</span><select aria-label="Playback speed"></select>';const actualSpeed=by('simSpeed'),speedSelect=speed.querySelector('select');speedSelect.innerHTML=actualSpeed.innerHTML;speedSelect.value=actualSpeed.value;playback.querySelector('.ebo-audio')?.append(speed);speedSelect.onchange=()=>{actualSpeed.value=speedSelect.value;actualSpeed.dispatchEvent(new Event('change',{bubbles:true}));};actualSpeed.addEventListener('change',()=>{speedSelect.value=actualSpeed.value;});
 const status=document.createElement('p');status.className='ebl-cue';status.setAttribute('role','status');status.setAttribute('aria-live','polite');stages.after(status);
 let current=null,lastKey=null,lastWarning=null,lastTime=-1;
 const speak=text=>{if(!voice?.checked||voice.disabled||!window.speechSynthesis||document.hidden)return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-GB';window.speechSynthesis.speak(utterance);};
 function update(state,segment,target,nextPour,seconds,waiting,force=false){
  current=[state,segment,target,nextPour,seconds,waiting];const test=playback.querySelector('[data-audio-test]');if(test)test.hidden=state.hasStarted&&!state.complete;if(document.activeElement!==speedSelect)speedSelect.value=actualSpeed.value;if(state.time<lastTime||!state.hasStarted){lastKey=null;lastWarning=null;}lastTime=state.time;
  const view=evoBrewCueView(state,segment,target,nextPour,seconds,waiting),paused=state.hasStarted&&!state.running&&!state.complete&&waiting===null;
  const tsim=window.kodeMethodEnginePlan?.method==='TSIM',lr=window.kodeMethodEnginePlan?.method==='EVO_LR',names=tsim?['Bloom','Delay','Turbulent','Passive','Drawdown']:lr?['Bloom','Delay',window.kodeKettleType==='traditional'?'Central':'Circular','Drawdown']:['Bloom','Delay','Pour','Drawdown'],index=tsim?(segment.type==='draw'?4:segment.style==='passive'?3:view.index):view.index;
  const labels=playback.querySelector('.focus-phase-labels');if(labels){labels.dataset.method=tsim?'TSIM':'EVO';if(labels.children.length!==names.length)labels.innerHTML=names.map(name=>'<span>'+name+'</span>').join('');[...labels.children].forEach((label,i)=>{if(label.textContent!==names[i])label.textContent=names[i];if(i===index)label.setAttribute('aria-current','step');else label.removeAttribute('aria-current');});}
  if(stages.children.length!==names.length)stages.innerHTML=names.map((name,i)=>'<span data-stage="'+i+'">'+name+'</span>').join('');
  for(const span of stages.children){const active=Number(span.dataset.stage)===index;if(active)span.setAttribute('aria-current','step');else span.removeAttribute('aria-current');}
  const text=paused?'Paused · '+view.label:view.text;if(status.textContent!==text)status.textContent=text;
  if(!window.kodeLearningRun&&!state.complete){const action=!state.hasStarted?(window.kodeClassicDemonstration?'Start demo →':'Start bloom →'):waiting!==null?'Start pour →':state.running?'Pause':'Continue →';if(by('simPlay').textContent!==action)by('simPlay').textContent=action;}
  const key=view.key+(paused?'-paused':'');
  if(paused)window.speechSynthesis?.cancel();
  if(force||(key!==lastKey&&state.hasStarted)){lastKey=key;if(!paused)speak(view.text);}
  const warning=nextPour&&seconds>0&&seconds<=5&&state.running&&segment.type!=='bloom'&&segment.type!=='pour'?nextPour.start:null;
  if(warning!==null&&warning!==lastWarning){lastWarning=warning;speak('Get ready. Next pour in '+seconds+' seconds.');}
 }
 window.updateEvoBrewCues=update;
 new MutationObserver(()=>{if(!current||window.kodeLearningRun||current[0].complete)return;const [state,,,,,waiting]=current;const label=!state.hasStarted?(window.kodeClassicDemonstration?'Start demo →':'Start bloom →'):waiting!==null?'Start pour →':state.running?'Pause':'Continue →';if(by('simPlay').textContent!==label)by('simPlay').textContent=label;}).observe(by('simPlay'),{childList:true});
 voice?.addEventListener('change',()=>{lastKey=null;lastWarning=null;if(!voice.checked){window.speechSynthesis?.cancel();return;}if(current)update(...current,true);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)window.speechSynthesis?.cancel();});
 // The gear retains the secondary settings without a live-screen options panel.
 const settings=by('userSettings'),display=settings?.querySelector('[data-settings-group="Guidance & display"] fieldset');
 const sheet=app.querySelector('.ebo-sheet:not(.ebo-sheet--learning)');if(display&&sheet){const button=document.createElement('button');button.type='button';button.className='ebl-options-link';button.textContent='Brew display options';button.onclick=()=>{settings.close();sheet.showModal();};display.append(button);}
 const snapshot=window.getKodeBrewRecipeSnapshot?.();if(snapshot){const segment=snapshot.phases.find(p=>p.active)||snapshot.phases[0],next=snapshot.phases.find(p=>p.type==='pour'&&p.start>snapshot.time);update(window.kodeBrewState||{time:0,hasStarted:false,running:false,complete:false},segment,segment.mass?segment.total:null,next,next?Math.ceil(next.start-snapshot.time):null,null);}
});
