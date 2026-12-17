'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const by=id=>document.getElementById(id),dialog=by('userSettings');
 if(!dialog)return;
 const form=dialog.querySelector('form');
 dialog.classList.add('evo-settings-accordion');
 const title=form.querySelector('h2');title.textContent='Your settings.';
 const subtitle=document.createElement('p');subtitle.className='esa-subtitle';subtitle.textContent='Make EVO work for you.';title.after(subtitle);
 const intro=[...form.children].find(el=>el.tagName==='P'&&el.textContent.startsWith('Saved in this browser'));
 if(intro){intro.textContent='Saved on this device.';intro.className='esa-device-note';}
 const selected=selector=>{const el=form.querySelector(selector);return el?.selectedOptions?.[0]?.textContent||'';};
 const summaryText={
  'Start screen':()=>`${selected('[data-start-screen]')} · ${form.querySelector('[data-usual-recipe]')?.value?selected('[data-usual-recipe]'):'No usual recipe selected'}`,
  'Equipment & setup':()=>`${by('settingKettle').value==='1'?'Traditional':'Gooseneck'} · ${selected('#petrolScalePrecision')}`,
  'Brew preferences':()=>`${by('settingSize').value} g brew water · ${selected('#settingStrength')}`,
  'Brew routes':()=>`Foundation${by('settingDilution').checked?' · Dilution':''}`,
  'Guidance & display':()=>`Guidance ${by('settingGuidance').checked?'on':'off'} · ${selected('#settingSpeed')}`
 };
 const paths={
  'Start screen':'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',
  'Equipment & setup':'<path d="M7 8h10l2 12H5zM9 8V5h6v3M17 9h2c5 0 4 6-1 6M6 10 2 8l4 8"/>',
  'Brew preferences':'<path d="M2 6h20M2 12h20M2 18h20"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  'Brew routes':'<path d="M6 21V7a3 3 0 0 1 6 0v10a3 3 0 0 0 6 0V3M3 18l3 3 3-3m6-12 3-3 3 3"/>',
  'Guidance & display':'<path d="M3 3h18v14H3zM8 21h8m-4-4v4"/>'
 };
 const groups=new Map();
 for(const fieldset of [...form.querySelectorAll(':scope > .petrol-settings-group')]){
  const legend=fieldset.querySelector('legend'),name=legend.textContent;
  const details=document.createElement('details');details.className='esa-group';details.dataset.settingsGroup=name;
  const summary=document.createElement('summary');
  summary.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${paths[name]||''}</svg><span><strong></strong><small></small></span><span class="esa-chevron" aria-hidden="true">⌄</span>`;
  summary.querySelector('strong').textContent=name;
  const body=document.createElement('div');body.className='esa-group-body';
  fieldset.before(details);legend.remove();body.append(fieldset);details.append(summary,body);groups.set(name,details);
 }
 // Reorder by moving the existing nodes, preserving every listener and setting.
 const order=['Start screen','Equipment & setup','Brew preferences','Brew routes','Guidance & display'];
 for(const name of order)form.insertBefore(groups.get(name),by('settingsStatus'));
 const start=form.querySelector('[data-start-screen]');
 const home=start?.querySelector('option[value="learn"]');if(home)home.textContent='Home';
 const routes=groups.get('Brew routes').querySelector('fieldset');
 for(const node of by('settingDilution').closest('label').childNodes)if(node.nodeType===3)node.textContent=' Dilution';
 routes.insertAdjacentHTML('afterbegin','<p class="esa-foundation"><strong>Foundation</strong><span>Always available</span></p>');
 routes.insertAdjacentHTML('beforeend','<div class="esa-pending"><label><input type="checkbox" disabled> EVO+ <span>Coming next</span></label><p>Lighter destinations using existing EVO brew ratios.</p><label>Plan by<select disabled><option>Brew water</option><option>Finished cup · coming next</option></select></label></div>');
 const sections=[...groups.values()];
 const volumeKey='kode-v3-volume-correction-v1';
 const advanced=document.createElement('details');advanced.className='esa-volume-advanced';
 advanced.innerHTML='<summary>Advanced</summary><label><input id="settingVolumeCorrectionEnabled" type="checkbox"> Volume correction</label><label for="settingVolumeCorrectionPercent">Volume reduction<select id="settingVolumeCorrectionPercent"></select></label><p>Actual collected beverage volume may be below the brew-chart estimate. Your observed average is 3.5%.</p><p role="note">Preference saved for now. Not yet applied to volume, strength or extraction calculations.</p>';
 groups.get('Brew preferences').querySelector('fieldset').append(advanced);
 const volumeEnabled=by('settingVolumeCorrectionEnabled'),volumePercent=by('settingVolumeCorrectionPercent');
 for(let step=0;step<=10;step++){const option=document.createElement('option');option.value=String(step/2);option.textContent=`${step/2}%`;volumePercent.append(option);}
 let volumePreference={enabled:false,percent:0};
 try{const saved=JSON.parse(localStorage.getItem(volumeKey));if(saved){volumePreference.enabled=saved.enabled===true;const n=Number(saved.percent);if(Number.isFinite(n)&&n>=0&&n<=5&&Number.isInteger(n*2))volumePreference.percent=n;}}catch{}
 function syncVolume(){volumeEnabled.checked=volumePreference.enabled;volumePercent.value=String(volumePreference.percent);volumePercent.disabled=!volumePreference.enabled;}
 function saveVolume(){volumePreference={enabled:volumeEnabled.checked,percent:Number(volumePercent.value)};try{localStorage.setItem(volumeKey,JSON.stringify(volumePreference));}catch{}syncVolume();}
 volumeEnabled.addEventListener('change',saveVolume);volumePercent.addEventListener('change',saveVolume);syncVolume();
 by('settingsReset').addEventListener('click',()=>{volumePreference={enabled:false,percent:0};try{localStorage.removeItem(volumeKey);}catch{}syncVolume();});
 function refresh(){
  for(const [name,section]of groups)section.querySelector('summary small').textContent=summaryText[name]();
  const traditional=by('settingKettle').value==='1';
  by('settingTraditionalRate').closest('label').hidden=!traditional;
  for(const note of groups.get('Equipment & setup').querySelectorAll('p')){
   if(note.textContent.startsWith('Standard kettle:'))note.hidden=!traditional;
  }
  const usualLabel=form.querySelector('[data-usual-recipe]')?.closest('label');
  if(usualLabel)usualLabel.hidden=start.value!=='usual';
  const saveUsual=form.querySelector('[data-save-usual]');if(saveUsual)saveUsual.hidden=start.value!=='usual';
  const pending=routes.querySelector('.esa-pending');if(pending)pending.hidden=!by('settingDilution').checked;
 }
 for(const section of sections)section.addEventListener('toggle',()=>{
  if(section.open)for(const other of sections)if(other!==section)other.open=false;
 });
 form.addEventListener('change',()=>requestAnimationFrame(refresh));
 by('userSettingsButton').addEventListener('click',()=>requestAnimationFrame(()=>{for(const section of sections)section.open=false;refresh();dialog.scrollTop=0;}));
 by('settingsReset').addEventListener('click',()=>requestAnimationFrame(refresh));
 const close=form.querySelector('.settings-close');if(close)close.hidden=true;
 const header=document.createElement('div');header.className='esa-header';
 const back=document.createElement('button');back.type='button';back.textContent='‹ Back';back.onclick=()=>dialog.close();
 const homeButton=document.createElement('button');homeButton.type='button';homeButton.setAttribute('aria-label','Home');homeButton.innerHTML=by('kob-app').querySelector('.petrol-quick-home svg')?.outerHTML||'Home';homeButton.onclick=()=>{dialog.close();by('methodHome').click();};
 const logo=document.createElement('span');logo.className='esa-logo';logo.setAttribute('aria-label','EVO');logo.innerHTML=by('kob-app').querySelector('.petrol-header-mark svg')?.outerHTML||'EVO';
 const recipes=document.createElement('button');recipes.type='button';recipes.setAttribute('aria-label','My recipes');recipes.innerHTML=by('myRecipesButton').querySelector('svg')?.outerHTML||'My recipes';recipes.onclick=()=>{dialog.close();by('myRecipesButton').click();};
 const currentSettings=document.createElement('span');currentSettings.className='esa-current-settings';currentSettings.setAttribute('aria-label','Settings');currentSettings.setAttribute('aria-current','page');currentSettings.setAttribute('role','img');currentSettings.innerHTML=by('userSettingsButton').querySelector('svg')?.outerHTML||'Settings';
 header.append(back,homeButton,logo,recipes,currentSettings);form.prepend(header);
 const learn=by('settingsLearn');learn.textContent='Learn the EVO technique →';
 const actions=document.createElement('div');actions.className='esa-actions';
 actions.append(learn,by('settingsReset'),form.querySelector('.dialog-end'));form.append(actions);
 const leftoverNote=form.querySelector(':scope > #proModeNote');if(leftoverNote)leftoverNote.hidden=true;
 refresh();
});
