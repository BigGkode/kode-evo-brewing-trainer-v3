'use strict';
(() => {
 function profile(plan,base={}){return {...plan,method:'EVO_LR',bloomMass:plan.bloomMass??Math.round(plan.water*.4),delay:base.bloom??60,bloomHeight:base.height??6,temp:base.temp??94};}
 function phases(plan,drawdown=85.5){
  const p=profile(plan),bloom=p.bloomMass,remaining=p.water-bloom;let time=0;const result=[];
  const add=(label,seconds,mass,type,style)=>{result.push({label,start:time,end:time+seconds,mass,type,style});time+=seconds;};
  add('Central bloom · '+bloom+' g',bloom/10,bloom,'bloom','bloom');
  add('Bloom rest',p.delay,0,'pause','delay');
  add('Pour 1 of 1 · '+(window.kodeKettleType==='traditional'?'central slow finish':'circular finish'),remaining/4,remaining,'pour','lrpour');
  add('Drawdown · watch the last drips',drawdown,0,'draw','drawdown');
  return result;
 }
 window.evoLrMethod={profile,phases};
 window.evoLrWordmark='<span class="elr-wordmark" aria-label="EVO LR"><svg viewBox="0 0 150 82" aria-hidden="true"><path d="M30 4h17L24 50h49l13 13H4z" fill="#99C4E0"/><path d="M72 4h48q26 0 21 19-3 12-20 17l27 25h-23L96 36h17q10 0 12-8 2-7-9-7H82L66 36H49z" fill="#FFFFFF"/><path d="M7 67h114l13 8H3z" fill="#FFFFFF"/><path d="M2 78h145l-5 4H0z" fill="#CC1A25"/></svg></span>';
 if(typeof document==='undefined')return;
 document.addEventListener('DOMContentLoaded',()=>{
  const by=id=>document.getElementById(id),app=by('kob-app');
  window.renderEvoLrBrewLabels=()=>{
   const p=window.kodeMethodEnginePlan;if(p?.method!=='EVO_LR')return;
   const snapshot=window.getKodeBrewRecipeSnapshot?.(),phase=snapshot?.phases.find(s=>s.active),following=phase?.style==='lrpour',traditional=window.kodeKettleType==='traditional';
   const values={focusBloom:p.bloomMass+' g · '+(p.bloomMass/10).toFixed(1)+' s',focusBloomRest:p.delay+' s',focusFollowing:(p.water-p.bloomMass)+' g · '+((p.water-p.bloomMass)/4).toFixed(1)+' s',focusRate:following?(traditional?'4–5 g/s':'4 g/s'):(traditional?'10 g/s bloom · 4–5 g/s following pour':'10 g/s bloom · 4 g/s following pour'),focusPattern:traditional?'Central':following?'Circular':'Central bloom · circular finish',focusHeight:following?'3 cm':p.bloomHeight+' cm',focusDiameter:traditional?'Central':'30 mm',focusRotation:traditional?'Central · no rotation':'1 circle / s',focusTemp:p.temp+'°C'};
   for(const [id,text]of Object.entries(values)){const el=by(id);if(el&&el.textContent!==text)el.textContent=text;}
   const summary=by('foundationSummaryText'),text='EVO LR / '+p.finish+' · '+p.dose+' g coffee · '+p.water+' g water · '+p.temp+'°C';if(summary&&summary.textContent!==text)summary.textContent=text;
   const target=app.querySelector('.focus-target strong');if(target&&target.textContent!=='Watch the last drips')target.textContent='Watch the last drips';
   const label=app.querySelector('.focus-target span');if(label&&label.textContent!=='Drawdown')label.textContent='Drawdown';
   const copy=by('guideText');if(copy&&phase?.type==='bloom')copy.textContent='EVO LR bloom · pour centrally at 10 g/s to '+p.bloomMass+' g total.';
   else if(copy&&following)copy.textContent=traditional?'Pour centrally at a slow 4–5 g/s. Finish at '+p.water+' g total.':'Pour in 3 cm diameter circles at 4 g/s, 3 cm above the vessel. One circle every second. Finish at '+p.water+' g total.';
  };
 });
})();
