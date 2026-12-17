'use strict';
// Illustration follows the existing practice clock; it owns no timer or controls.
function evoPracticeCue(elapsed,rate,traditional){
 const angle=elapsed*2*Math.PI;
 return {x:80+(traditional?0:20*Math.cos(angle)),y:148+(traditional?0:3*Math.sin(angle)),orbitX:44+26*Math.cos(angle),orbitY:44+26*Math.sin(angle),mass:Math.min(100,Math.floor(elapsed*rate)),duration:100/rate};
}
window.evoPracticeCue=evoPracticeCue;
window.updateEvoPracticeIllustration=({elapsed,rate,running,traditional})=>{
 const dialog=document.getElementById('learnPourDemo');if(!dialog?.open)return;
 const host=dialog.querySelector('[data-pour-art]');let art=host.querySelector('.epi-composition');
 if(!art){art=document.createElement('div');art.className='epi-composition';art.innerHTML=`<div class="epi-teaching"><svg class="epi-equipment" viewBox="0 0 185 320" fill="none" stroke="currentColor" stroke-width="1.6" aria-label="FB45 on server and scale, with pouring height guide" role="img">
 <path d="M-12 46Q22 43 43 27Q61 13 80 38M-12 53Q24 50 48 34Q63 22 80 38"/><path data-stream d="M80 38L80 148"/><image href="petrol-v3/art/fb45-line.svg" x="8" y="90" width="160" height="125"/>
 <path d="M48 148H128" stroke-dasharray="2 4"/><g data-height><path d="M149 38V148M144 38H154M144 148H154"/><text x="144" y="83" text-anchor="end" fill="currentColor" stroke="none" font-family="Arial" font-size="13">≈8 cm</text></g>
 <g transform="translate(8 181)"><path d="M59 8h42l-3 17c0 21 21 52 24 65q2 12-12 12H50q-14 0-12-12c3-13 24-44 24-65zM104 28q34-4 24 24l-13 13M44 92q36 8 72 0"/><rect x="26" y="106" width="108" height="23" rx="5"/><rect x="59" y="110" width="42" height="15" rx="2"/><text data-scale x="80" y="121" text-anchor="middle" stroke="none" fill="currentColor" font-family="Arial" font-size="11">0 g</text></g></svg>
 <div class="epi-cues"><section><small>01</small><h3 data-first-title>Height</h3><p data-height-copy>≈8 cm above the coffee bed.</p></section><section><small>02</small><h3 data-second-title>Circle</h3><p data-circle-copy>5–6 cm across.</p><svg class="epi-orbit" viewBox="0 0 88 88" fill="none" stroke="currentColor" stroke-width="1.4" aria-label="Top view: one circle per second" role="img"><circle cx="44" cy="44" r="36"/><circle cx="44" cy="44" r="26"/><path d="m56 19 8 2-5 6"/><circle data-marker cx="70" cy="44" r="4" fill="#CC1A25" stroke="none"/></svg></section><section><small>03</small><h3 data-third-title>Pace</h3><p data-pace-copy>1 circle per second.</p></section></div></div><p class="epi-target"><strong>100 g water</strong> · <span data-rate>10 g/s</span> · <span data-duration>about 10 s</span></p>`;host.append(art);}
 const q=s=>art.querySelector(s),set=(selector,value)=>{const node=q(selector);if(node.textContent!==value)node.textContent=value;};
 const cue=evoPracticeCue(elapsed,rate,traditional);
 q('[data-stream]').setAttribute('d',`M80 38L${cue.x} ${cue.y}`);q('[data-stream]').style.opacity=running?'1':'.25';
 q('[data-marker]').setAttribute('cx',cue.orbitX);q('[data-marker]').setAttribute('cy',cue.orbitY);
 q('[data-height]').style.display=traditional?'none':'';q('.epi-orbit').style.display=traditional?'none':'';
 set('[data-scale]',cue.mass+' g');set('[data-rate]',rate+' g/s');set('[data-duration]','about '+Math.round(cue.duration)+' s');
 set('[data-first-title]',traditional?'Position':'Height');set('[data-height-copy]',traditional?'Low, central pour.':'≈8 cm above the coffee bed.');
 set('[data-second-title]',traditional?'Flow':'Circle');set('[data-circle-copy]',traditional?rate+' g/s · steady flow.':'5–6 cm across.');
 set('[data-third-title]',traditional?'Finish':'Pace');set('[data-pace-copy]',traditional?'Ease off near the target.':'1 circle per second.');
};
