'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),intro=by('approvedLearnSlide'),grind=by('learnGrindSlide');
 if(intro){
  intro.classList.add('et-opening');
  intro.querySelector('h2').innerHTML='Brewing smarter.<br>Together.';
  intro.querySelector('.practice-subtitle').textContent='The heart of the system.';
  const forces=document.createElement('section');forces.className='et-forces';forces.setAttribute('aria-label','FB45 and EVO working together');
  forces.innerHTML='<div><strong>FB45</strong><b>The brewer</b><p>Engineered for efficiency.</p></div><span class="et-plus" aria-hidden="true">+</span><div><strong>EVO | POUR</strong><b>The technique</b><p>Designed to deliver it.</p></div><svg viewBox="0 0 360 45" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M75 2Q75 20 95 20H145Q180 20 180 37M285 2Q285 20 265 20H215Q180 20 180 37"/><circle cx="180" cy="39" r="4" fill="#CC1A25" stroke="none"/></svg>';
  intro.querySelector('.petrol-meet-points').replaceWith(forces);
  const outcome=document.createElement('div');outcome.className='et-outcome';outcome.innerHTML='<h3>More from every bean.</h3><p>Purposeful design. Repeatable technique.<br>Efficient extraction.</p><div class="et-technique-label">Start with EVO | POUR</div><ol class="et-opening-stages" aria-label="EVO pour technique"><li><b>1</b><span>Bloom</span></li><li><b>2</b><span>Delay</span></li><li><b>3</b><span>Pour</span></li></ol>';
  intro.querySelector('.petrol-kode-photo').after(outcome);
 }
 if(grind){
  grind.classList.add('et-grind');
  grind.querySelector('h2').textContent='Understanding the grind';
  grind.querySelector('.practice-subtitle').textContent='Start with a fine filter grind.';
  const scale=grind.querySelector('.ec-scale');
  scale.classList.add('et-grind-window');scale.setAttribute('aria-label','Classic drawdown target and grind adjustment');
  scale.innerHTML='<h3>Classic drawdown target</h3><p class="et-target"><strong data-evo-drawdown>2:30–3:00</strong><span>First pour to the last drips</span></p><div class="et-grind-stations"><div><b>Too fast</b><span>Grind finer</span></div><div><b>On target</b><span>Taste your cup</span></div><div><b>Too slow</b><span>Check, then coarser</span></div></div>';
  grind.querySelector('.ec-explain').textContent='Find a steady pouring rhythm. Keep it consistent, then adjust grind to meet the drawdown target.';
  grind.querySelector('.ec-reference').textContent='Let the FB45 and EVO technique work together.';
  const prepare=grind.querySelector('[data-prepare-classic]');if(prepare)prepare.hidden=true;
  const target=document.querySelector('.focus-target strong');
  const syncTarget=()=>{const value=target?.textContent.trim();if(value&&/^\d+:\d+\s*[–-]\s*\d+:\d+$/.test(value))grind.querySelector('[data-evo-drawdown]').textContent=value;};
  if(target)new MutationObserver(syncTarget).observe(target,{childList:true,characterData:true,subtree:true});
  // Read the current recipe only when Learn EVO has selected its locked Classic.
  new MutationObserver(()=>{if(!grind.hidden)syncTarget();}).observe(grind,{attributes:true,attributeFilter:['hidden']});
 }
 const seat=by('learnSeatSlide'),grounds=by('learnGroundsSlide');
 if(seat&&grounds){
  const scoop=grounds.querySelector('.review-scoop svg')?.outerHTML||'';
  const level=[...grounds.querySelectorAll('.review-level svg')].map(svg=>svg.outerHTML).join('');
  const setup=seat.querySelector('.li-setup')?.outerHTML||'';
  grounds.classList.add('et-preparation');grounds.setAttribute('aria-label','Learn EVO · Prepare your Classic · 07 of 08');
  grounds.querySelector('.practice-copy').innerHTML='<h2>Prepare your Classic</h2><p class="practice-subtitle">Freshly ground coffee. Fine filter setting.</p><ol class="et-prepare-stages">'+[[scoop,'Add 14 g','Seat the dry Wave 185 paper fully in the FB45, then add all 14 g.'],['<div class="et-level">'+level+'</div>','Gently level','Lift the FB45 clear. Gently shake until level.'],[setup,'Seat and zero','FB45 on your server, full setup on the scales. Tare to 0 g.']].map(([art,title,copy],i)=>`<li><span class="et-prep-number">${i+1}</span><div class="et-prepare-art">${art}</div><div><h3>${title}</h3><p>${copy}</p></div></li>`).join('')+'</ol><p class="rc-note">An even bed. A zeroed scale. Ready for EVO.</p>';
  seat.setAttribute('aria-label','Learn EVO · Your first Classic · 08 of 08');
  seat.querySelector('h2').textContent='Your first Classic';
  seat.querySelector('.practice-subtitle').textContent='Start when you’re ready.';
  const steps=seat.querySelectorAll('.rc-setup-steps section');
  const copy=[['Paper seated','Dry Wave 185 paper fully seated in the FB45.'],['Coffee level','14 g of freshly ground coffee. Gently levelled.'],['Scale zeroed','Full setup on the scales. Display at 0 g.']];
  steps.forEach((step,i)=>{step.querySelector('h3').textContent=copy[i][0];step.querySelector('p').textContent=copy[i][1];});
  steps.forEach((step,i)=>step.querySelector('.rc-number').textContent=String(i+1));
  const start=seat.querySelector('[data-start-approved-classic]');if(start)start.hidden=true;
  const note=seat.querySelector('.rc-note');
  const sync=()=>{const value=document.querySelector('.focus-target strong')?.textContent.trim();note.textContent='Recipe target · '+(value&&/^\d+:\d+\s*[–-]\s*\d+:\d+$/.test(value)?value:'2:30–3:00')+' · first pour to last drips.';};
  sync();new MutationObserver(()=>{if(!seat.hidden)sync();}).observe(seat,{attributes:true,attributeFilter:['hidden']});
 }
 const equipment=by('learnEquipmentSlide')?.querySelector('.equipment-guidance-note');
 if(equipment){equipment.classList.add('et-equipment-message');equipment.innerHTML='<strong>Your equipment. Your EVO.</strong><span>Guidance shaped around what you use.</span>';}
});
