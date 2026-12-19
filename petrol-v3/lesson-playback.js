'use strict';
function evoLessonPlaybackView(state){
 const stages=state.stages||[],index=state.complete?3:Math.max(0,stages.findIndex(s=>state.time>=s.start&&state.time<s.end));
 const starts=['Start bloom →','Watch delay →','Start pour →','Watch the drawdown →'];
 const continues=['Continue bloom →','Continue delay →','Continue pour →','Continue drawdown →'];
 return {index,action:state.complete?'Now prepare your Classic →':state.running?'Pause':state.time>(stages[index]?.start||0)+.01?continues[index]:starts[index],status:state.complete?'Demonstration complete':state.checkpoint?['','First pour complete · 100 g added','Delay complete · ready to pour','Pouring complete · 250 g added'][index]:'Demonstration · '+(index===3?'Drawdown':'Step '+(index+1)+' of 3')};
}
window.evoLessonPlaybackView=evoLessonPlaybackView;
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),play=by('simPlay'),app=by('kob-app');if(!play)return;
 const panel=document.createElement('section');panel.className='elp-panel';panel.hidden=true;panel.setAttribute('aria-label','Classic demonstration controls');
 panel.innerHTML='<nav class="elp-stages" aria-label="Demonstration stages">'+[['1','Bloom','100 g'],['2','Delay','60 seconds'],['3','Pour','+150 g'],['','Watch','Drawdown']].map(([n,label,value],i)=>`<button type="button" data-stage="${i}"><span>${n?n+' · ':''}${label}</span><strong>${value}</strong></button>`).join('')+'</nav><p class="elp-status" role="status"></p><p class="elp-grind-tip" hidden></p><div class="elp-controls"><button type="button" data-prev>‹ Previous</button><button type="button" data-play></button><button type="button" data-next>Next ›</button></div><div class="elp-footer"><button type="button" data-lesson>‹ Back to lesson</button><details><summary>More</summary><div><button type="button" data-replay>Replay demonstration</button><label>Playback speed<select data-speed></select></label></div></details></div>';
 for(const old of document.querySelectorAll('.elp-back'))old.remove();
 play.parentElement.before(panel);
 const q=s=>panel.querySelector(s)||document.querySelector('.ebo-sheet--learning '+s),text=(selector,value)=>{if(q(selector).textContent!==value)q(selector).textContent=value;};
 q('details>div').prepend(q('.elp-grind-tip'));
 let snapshot=null,index=0;
 const select=i=>window.selectKodeLearningStage?.(i);
 for(const button of panel.querySelectorAll('[data-stage]'))button.onclick=()=>select(Number(button.dataset.stage));
 q('[data-prev]').onclick=()=>select(Math.max(0,index-1));q('[data-next]').onclick=()=>select(Math.min(3,index+1));
 q('[data-play]').onclick=()=>{if(snapshot?.complete){window.returnToKodePreviousBrewStep?.();by('prepNext').click();}else play.click();};
 q('[data-lesson]').onclick=()=>window.returnToKodePreviousBrewStep?.();
 q('[data-replay]').onclick=()=>{by('simRestart').click();q('details').open=false;};
 const speed=by('simSpeed');q('[data-speed]').innerHTML=speed.innerHTML;q('[data-speed]').setAttribute('aria-label','Demonstration playback speed');
 q('[data-speed]').onchange=()=>{speed.value=q('[data-speed]').value;speed.dispatchEvent(new Event('change',{bubbles:true}));};
 window.syncEvoLessonPlayback=state=>{
  snapshot=state;const learning=!!window.kodeLearningRun;
  if(app.classList.contains('elp-learning')!==learning)app.classList.toggle('elp-learning',learning);
  panel.hidden=!learning;if(!learning)return;
  const view=evoLessonPlaybackView(state);index=view.index;
  text('[data-play]',view.action);text('.elp-status',view.status);
  q('.elp-grind-tip').hidden=index!==3&&!state.complete;
  const target=document.querySelector('.focus-target strong')?.textContent.trim()||'your recipe target';
  text('.elp-grind-tip','For your brew: last drips at '+target+'. Too fast? Finer grind. Too slow? Check the pour and filter, then coarser.');
  q('[data-prev]').disabled=index===0;q('[data-next]').disabled=index===3||state.complete;
  for(const button of panel.querySelectorAll('[data-stage]')){const active=Number(button.dataset.stage)===index;if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
  if(document.activeElement!==q('[data-speed]'))q('[data-speed]').value=speed.value;
  const cue=document.querySelector('.petrol-reference-technique');if(cue)cue.hidden=state.hasStarted||!app.classList.contains('brew-screen')||window.getKodeLearningSlides?.()?.index!==4;
 };
});
