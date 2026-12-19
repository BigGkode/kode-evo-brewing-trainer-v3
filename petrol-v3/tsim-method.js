'use strict';
(() => {
 const names=['Delicate','Bright','Classic','Rich','Intense'];
 function calculate({size=250,finish='Delicate',route='Direct',precision=.1}={}){
  const index=names.indexOf(finish);
  if(route!=='Direct'||index<0||![225,250,275,300,325,350].includes(size)||![.1,1].includes(precision))throw Error('Choose a TSIM Direct recipe: 225–350 g brew water.');
  if(precision===1&&![0,2,4].includes(index))throw Error('Choose Delicate, Classic or Intense for your 1 g scale.');
  const dose=Number((Math.round((15+index*.5)*size/250/precision)*precision).toFixed(1));
  return {method:'TSIM',mode:'water',size,route:'Direct',finish,source:index+1,water:size,dose,added:0,finished:Number((size-2*dose).toFixed(1)),temp:94,bloomMass:size*.2,delay:30+(size-225)/25*3,turbulentMass:size*.4,passiveMass:size*.4,bloomRate:7,turbulentRate:10,passiveRate:4,height:6,precision,planner:true};
 }
 function phases(plan,drawdown=85.5){
  let time=0;const result=[];
  const add=(label,seconds,mass,type,style)=>{result.push({label,start:time,end:time+seconds,mass,type,style});time+=seconds;};
  add('Bloom · '+plan.bloomMass+' g',plan.bloomMass/7,plan.bloomMass,'bloom','bloom');
  add('Bloom rest',plan.delay,0,'pause','delay');
  add('Turbulent pour · '+plan.turbulentMass+' g',plan.turbulentMass/10,plan.turbulentMass,'pour','turbulent');
  add('Passive central finish · '+plan.passiveMass+' g',plan.passiveMass/4,plan.passiveMass,'pour','passive');
  add('Drawdown · watch the last drips',drawdown,0,'draw','drawdown');
  return result;
 }
 window.tsimMethod={calculate,phases,names};
 window.kodeSelectedBrewMethod='EVO';
 window.tsimWordmark='<span class="tsim-wordmark"><i aria-hidden="true"></i>TSIM<span aria-hidden="true">/</span></span>';
 if(typeof document==='undefined')return;
 document.addEventListener('DOMContentLoaded',()=>{
  const by=id=>document.getElementById(id),app=by('kob-app');
  for(const id of ['startMaking','startLearning','foundationStartOver'])by(id)?.addEventListener('click',()=>{window.kodeMethodEnginePlan=null;by('brew_bloom').min='35';by('brew_bloom').step='5';},true);
  window.renderTsimBrewLabels=()=>{
   const plan=window.kodeMethodEnginePlan;if(plan?.method!=='TSIM')return;
   const snapshot=window.getKodeBrewRecipeSnapshot?.(),phase=snapshot?.phases.find(s=>s.active),passive=phase?.style==='passive';
   const values={focusBloom:plan.bloomMass+' g · '+(plan.bloomMass/7).toFixed(1)+' s',focusBloomRest:plan.delay+' s',focusFollowing:plan.turbulentMass+' g turbulent + '+plan.passiveMass+' g passive',focusRate:passive?'4 g/s':'7 g/s bloom · 10 g/s turbulent · 4 g/s passive',focusPattern:'Central finish',focusHeight:'6 cm',focusTemp:'94°C'};
   for(const [id,text]of Object.entries(values)){const el=by(id);if(el&&el.textContent!==text)el.textContent=text;}
   const target=app.querySelector('.focus-target strong');if(target&&target.textContent!=='Watch the last drips')target.textContent='Watch the last drips';
   const targetLabel=app.querySelector('.focus-target span');if(targetLabel)targetLabel.textContent='Drawdown';
   const summary=by('foundationSummaryText'),summaryText='TSIM / '+plan.finish+' · '+plan.dose+' g coffee · '+plan.water+' g water · 94°C';if(summary&&summary.textContent!==summaryText)summary.textContent=summaryText;
   const title=by('guidePhase');if(title&&phase?.style==='passive')title.textContent='PASSIVE CENTRAL FINISH';
   const copy=by('guideText');if(copy&&phase?.type==='bloom')copy.textContent='TSIM bloom · '+plan.bloomMass+' g at 7 g/s, 6 cm above the brewer.';
   else if(copy&&phase?.style==='turbulent')copy.textContent='TSIM turbulent pour · '+plan.turbulentMass+' g at 10 g/s and 6 cm. Reach '+(plan.bloomMass+plan.turbulentMass)+' g total.';
   else if(copy&&phase?.style==='passive')copy.textContent='TSIM passive finish · pour centrally at 4 g/s to '+plan.water+' g total.';
  };
  // Remove the extra TSIM sequence label again when returning to EVO.
  document.addEventListener('kode-method-change',()=>{if(window.kodeSelectedBrewMethod==='EVO'){const sequence=app.querySelector('.etg-sequence');if(sequence)sequence.innerHTML='<span>1 Bloom</span><span>2 Delay</span><span>3 Pour</span>';}});
 });
})();
