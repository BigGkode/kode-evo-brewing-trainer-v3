(function(root){
 'use strict';
 const modes=['Sequence','Chronometer'];
 let mode='Sequence';
 try { const saved=localStorage.getItem('kode-compact-face-v2'); if(modes.includes(saved)) mode=saved; } catch(_){}
 const clock=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let sweepHost=null,sweepFrame=0;
 function sweep(){
  sweepFrame=0;
  if(!sweepHost||sweepHost.hidden||!sweepHost.isConnected||mode!=='Chronometer'||!sweepHost.closest('#kob-app')?.classList.contains('petrol-compact'))return;
  const recipe=root.getKodeBrewRecipeSnapshot?.();
  const hand=sweepHost.querySelector('.ecf-hand');
  if(recipe&&hand)hand.setAttribute('transform','rotate('+state(recipe).angle+' 140 140)');
  sweepFrame=requestAnimationFrame(sweep);
 }
 function startSweep(host){
  sweepHost=host;
  if(mode==='Chronometer'&&!sweepFrame&&typeof requestAnimationFrame==='function')sweepFrame=requestAnimationFrame(sweep);
 }
 function state(recipe){
  const phases=recipe.phases||[],index=Math.max(0,phases.findIndex(p=>p.active));
  const phase=phases[index]||{label:'Ready',type:'pause',total:0,seconds:0,remaining:0};
  const complete=!!recipe.complete;
  const pouring=phase.type==='bloom'||phase.type==='pour';
  const remaining=complete?0:recipe.started?phase.remaining:phase.seconds;
  const next=phases[index+1];
  const phaseStart=Number.isFinite(phase.start)?phase.start:phases.slice(0,index).reduce((n,p)=>n+p.seconds,0);
  const elapsed=recipe.started?Math.max(0,(recipe.time||0)-phaseStart):0;
  return {phases,index,phase,complete,pouring,remaining,next,elapsed,angle:elapsed*6,totalElapsed:recipe.started?Math.max(0,recipe.time||0):0,totalAngle:(recipe.started?Math.max(0,recipe.time||0):0)*6,
   label:complete?'Brew complete':phase.label==='Bloom rest'?'Delay':phase.label,
   target:Math.round(phase.total||0),
   instruction:complete?'Your brew is ready.':pouring?'Pour to '+Math.round(phase.total)+' g total':phase.type==='draw'?'Watch the last drips.':'Let the coffee rest.',
   nextText:complete?'Enjoy your coffee.':next?'Next · '+(next.label==='Bloom rest'?'Delay':next.label)+((next.type==='pour'||next.type==='bloom')?' · to '+Math.round(next.total)+' g total':''):'Then · brew complete'};
 }
 function dial(s){
  let marks='';
  for(let i=0;i<60;i++) {const a=i*6*Math.PI/180,r=i%5===0?112:118;marks+='<line x1="'+(140+Math.sin(a)*r)+'" y1="'+(140-Math.cos(a)*r)+'" x2="'+(140+Math.sin(a)*124)+'" y2="'+(140-Math.cos(a)*124)+'" stroke-width="'+(i%5===0?4:1)+'"/>';}
  for(let i=10;i<60;i+=10){const a=i*6*Math.PI/180;marks+='<text x="'+(140+Math.sin(a)*99)+'" y="'+(145-Math.cos(a)*99)+'">'+i+'</text>';}
  return '<svg class="ecf-dial" viewBox="0 0 280 280" role="img" aria-label="Clockwise total brew timer, '+Math.floor(s.totalElapsed)+' seconds"><circle class="ecf-rim" cx="140" cy="140" r="136"/><circle cx="140" cy="140" r="129" fill="#1C343F" stroke="#99C4E0"/><circle cx="140" cy="140" r="108" fill="none" stroke="#345860"/>'+marks+'<path d="M133 30 L147 30 L140 42Z" fill="#99C4E0"/><text x="140" y="87" class="ecf-brand">KODE</text><text x="140" y="187" class="ecf-dial-label">EVO</text><text x="140" y="204" class="ecf-dial-label">BREW TIMER</text><text x="140" y="242" class="ecf-swiss">SWISS MADE</text><g transform="rotate('+s.totalAngle+' 140 140)" class="ecf-hand"><path d="M136 162 L137 83 L143 83 L144 162Z"/><path d="M137 66 L140 43 L143 66Z"/><circle cx="140" cy="75" r="13"/><path d="M140 62V75L129 82M140 75L151 82" fill="none" stroke="#1C343F" stroke-width="3"/><circle cx="140" cy="140" r="6"/></g></svg>';
 }
 function render(host,recipe){
  host.classList.add('ecf-host');
  const app=host.closest('#kob-app');
  if(app&&!app.classList.contains('ecf-enabled')) app.classList.add('ecf-enabled');
  host._ecfRecipe=recipe;
  startSweep(host);
  const s=state(recipe),drawdownTarget=typeof document!=='undefined'?document.querySelector('.focus-target strong')?.textContent.trim()||'Recipe target':'Recipe target',stamp=JSON.stringify([mode,recipe.dose,recipe.water,recipe.temp,Math.floor(recipe.time),recipe.running,recipe.started,recipe.complete,s.index,s.remaining]);
  if(host.dataset.faceStamp===stamp)return;
  host.dataset.faceStamp=stamp;
  let face='';
  const shortName=p=>p.type==='bloom'?'Bloom':p.type==='pour'?'Pour':p.type==='draw'?'Drawdown':'Delay';
  if(mode==='Chronometer'){
   const laps=s.phases.map((p,i)=>{const active=i===s.index&&!s.complete,done=s.complete||i<s.index;const duration=done?p.seconds:active?s.elapsed:p.seconds;return '<li '+(active?'aria-current="step"':'')+'><span>'+esc(shortName(p))+'<small>'+(done?'Complete':active?'Elapsed':'Planned')+'</small></span><strong>'+clock(duration)+'</strong></li>';}).join('');
   face='<div class="ecf-lap-layout"><ol class="ecf-laps" aria-label="Brew stage laps">'+laps+'</ol><div class="ecf-watch"><small>Total elapsed</small><strong>'+clock(s.totalElapsed)+'</strong>'+dial(s)+'</div></div><div class="ecf-lap-target"><p>'+esc(s.complete?'Brew guide complete':s.pouring?'Pour to '+s.target+' g total':s.phase.type==='draw'?'Watch the last drips.':'Let the bloom develop.')+'</p><span>Brew-time target <strong>'+esc(drawdownTarget)+'</strong></span></div>';
  }
  if(mode==='Sequence')face='<ol class="ecf-sequence ecf-clean-rows" aria-label="Brew sequence">'+s.phases.map((p,i)=>{const pouring=p.type==='bloom'||p.type==='pour',draw=p.type==='draw',active=i===s.index&&!s.complete,done=s.complete||i<s.index;const name=shortName(p),detail=pouring?'To '+Math.round(p.total)+' g'+(p.type==='pour'?' total':''):draw?'Watch last drips':p.seconds+' s after bloom';const value=draw?(done?'✓':'—'):active&&recipe.started?clock(s.remaining):p.seconds+' s';const caption=done&&!draw?'Complete':active&&recipe.started&&!draw?'Remaining':'';return '<li class="'+(done?'ecf-completed':'')+'" '+(active?'aria-current="step"':'')+'><b>'+(done?'✓':String(i+1))+'</b><div><strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small></div><span class="ecf-seq-time">'+esc(value)+(caption?'<small>'+caption+'</small>':'')+'</span></li>';}).join('')+'</ol>';

  host.dataset.compactFace=mode;
  host.innerHTML='<nav class="ecf-tabs" aria-label="Compact brew face">'+modes.map(m=>'<button type="button" data-face="'+m+'" aria-pressed="'+(mode===m)+'">'+m+'</button>').join('')+'</nav><p class="ecf-recipe"><span><b>'+esc(recipe.dose)+' g</b> coffee</span><span><b>'+esc(recipe.water)+' g</b> water</span><span>'+esc(recipe.temp)+'°C</span></p>'+(mode==='Sequence'?'<div class="ecf-total"><span>Total elapsed</span><strong>'+clock(recipe.time||0)+'</strong></div>':'')+'<div class="ecf-face">'+face+'</div>'+(mode==='Sequence'?'<div class="ecf-sequence-target"><span>Total brew-time target</span><strong>'+esc(drawdownTarget)+'</strong></div>':'')+'<div class="ecf-status"><span>'+(s.complete?'Complete':recipe.running?'Running':recipe.started?'Paused':'Ready')+' · '+clock(recipe.time||0)+' elapsed</span><span>'+esc(s.nextText)+'</span></div><p class="ecf-note">Timing guide · follow your own scale.</p>';
  host.onclick=e=>{const button=e.target.closest('[data-face]');if(!button)return;mode=button.dataset.face;try{localStorage.setItem('kode-compact-face-v2',mode);}catch(_){}render(host,host._ecfRecipe);host.querySelector('[data-face="'+mode+'"]').focus();};
 }
 root.evoCompactFaces={render,state,clock};
 if(typeof module!=='undefined')module.exports={state,clock};
})(typeof window!=='undefined'?window:globalThis);
