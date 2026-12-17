'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const equipment=document.getElementById('learnEquipmentSlide');
 if(equipment){
  equipment.classList.add('eps-equipment');
  equipment.querySelector('h2').textContent='Match your equipment';
  for(const button of equipment.querySelectorAll('[data-choice]')){
   const scale=button.dataset.choice==='scale',fine=button.dataset.value==='0.1',goose=button.dataset.value==='0';
   const drawing=scale?`<path d="M8 24h84L83 9H17zM8 24v42h84V24M22 34h56v23H22z"/><text x="50" y="51" text-anchor="middle" stroke="none" fill="#FFFFFF" font-family="Arial" font-weight="700" font-size="20">${fine?'0.0 g':'0 g'}</text>`:`<path d="M32 26Q49 22 66 26L77 63Q79 70 51 71Q25 70 27 63ZM32 21Q49 17 66 21M41 17Q42 11 49 11Q56 11 57 17M69 29Q93 22 93 43Q94 57 77 60M72 34Q86 29 87 42Q88 50 77 54"/>${goose?'<path d="M30 51Q18 52 14 35Q10 18 2 20M30 57Q12 57 9 37Q6 26 2 26"/>':'<path d="M31 36 13 27 27 53M14 28l13 8"/>'}`;
   button.innerHTML=`<svg viewBox="0 0 100 78" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${drawing}</svg><strong>${scale?(fine?'0.1 g':'1 g'):(goose?'Gooseneck':'Traditional')}</strong><small>${scale?'increments':goose?'Circular pour':'Centre pour'}</small>`;
   if(scale){
    const platform=fine?'<path d="M12 31 20 17h60l8 14v25H12zM12 31h76M23 38h45v13H23M73 40h7m-7 7h7"/>':'<path d="M18 18h64q7 0 7 7v5H11v-5q0-7 7-7zM13 30v27h74V30M28 37h44v14H28M18 57v5h9v-5m46 0v5h9v-5"/>';
    button.querySelector('svg').innerHTML=platform+`<text x="${fine?45:50}" y="48" text-anchor="middle" stroke="none" style="fill:#FFFFFF!important;font:700 13px Arial">${fine?'0.0 g':'0 g'}</text>`;
   }
  }
  for(const fieldset of equipment.querySelectorAll('fieldset')){
   const legend=fieldset.querySelector('legend'),pair=fieldset.querySelector('.petrol-equipment-pair');
   const row=document.createElement('div');row.className='eps-equipment-row';
   const label=document.createElement('span');label.className='eps-equipment-label';label.textContent=legend.textContent.includes('kettle')?'Kettle':'Scales';
   legend.classList.add('eps-sr-only');fieldset.append(row);row.append(label,pair);
  }
 }
 const slide=document.getElementById('learnPracticeSlide'),copy=slide?.querySelector('.practice-copy');if(!copy)return;
 slide.classList.add('eps-journey');
 const filter='<svg viewBox="0 0 80 65" fill="none" stroke="currentColor" stroke-width="1.6" role="img" aria-label="Dry Wave 185 filter"><path d="m7 16 5-5 6 4 6-5 7 4 7-4 7 4 7-4 7 5 6-4 6 5-12 38q-20 7-40 0zM7 16q31 12 64 0M16 23l8 30m2-28 5 29m8-28v29m9-29-4 29m15-31-8 30"/></svg>';
 const setup='<svg viewBox="0 0 160 235" fill="none" stroke="currentColor" stroke-width="1.6" role="img" aria-label="FB45 and server on scales"><image href="petrol-v3/art/fb45-line.svg" x="0" y="0" width="160" height="125"/><g transform="translate(0 101)"><path d="M59 8h42l-3 17c0 21 21 52 24 65q2 12-12 12H50q-14 0-12-12c3-13 24-44 24-65zM104 28q34-4 24 24l-13 13M44 92q36 8 72 0"/><rect x="26" y="106" width="108" height="23" rx="5"/><rect x="59" y="110" width="42" height="15" rx="2"/><text x="80" y="121" text-anchor="middle" stroke="none" fill="currentColor" font-family="Arial" font-size="11">0 g</text></g></svg>';
 const kettle='<svg viewBox="0 0 100 85" fill="none" stroke="currentColor" stroke-width="1.6" role="img" aria-label="Kettle filled with cold water"><path d="M28 24h36l9 43q-24 9-49 0zM35 24v-9h22v9M65 28q30-4 20 27l-13 7M28 37Q17 40 8 20M8 20H2M32 50h34"/><path d="M15 58c-4 7-8 11-8 15a8 8 0 0 0 16 0c0-4-4-8-8-15z"/></svg>';
 copy.innerHTML='<h2>Your practice setup</h2><p class="practice-subtitle">Three steps. Water only.</p><ol class="eps-stations">'+[[filter,'Fit','A dry Wave 185 filter into your FB45.'],[setup,'Place','The FB45 and server on your scales.'],[kettle,'Fill','Cold tap water in your kettle.']].map(([art,title,text],i)=>`<li><span class="eps-number">0${i+1}</span><div class="eps-art">${art}</div><div><h3>${title}</h3><p>${text}</p></div></li>`).join('')+'</ol><p class="eps-note">No coffee. No heating. Just practise the pour.</p>';
});
