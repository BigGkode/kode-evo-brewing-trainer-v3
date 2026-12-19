'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const dialog=document.getElementById('userSettings'),defaults=dialog?.querySelector('[data-settings-group="Brew preferences"]');if(!defaults)return;
 defaults.classList.add('esr-defaults');defaults.querySelector('summary strong').textContent='Brew defaults';
 function group(name,icon){const section=document.createElement('details');section.className='esa-group esr-group';section.dataset.settingsGroup=name;section.innerHTML='<summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+icon+'</svg><span><strong>'+name+'</strong><small></small></span><span class="esa-chevron" aria-hidden="true">⌄</span></summary><div class="esa-group-body"><fieldset class="petrol-settings-group"></fieldset></div>';return section;}
 const cards=group('Recipe cards','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>');defaults.after(cards);const print=document.getElementById('settingPrintSize');if(print)cards.querySelector('fieldset').append(print.closest('label'));
 const controls=defaults.querySelector('.ebp-preferences');
 if(controls){const costs=group('Coffee cost','<circle cx="12" cy="12" r="9"/><path d="M15 7h-3q-3 0-3 3v7h7M6 12h8"/>');cards.after(costs);costs.querySelector('fieldset').append(controls);const detail=controls.querySelector('details');if(detail){detail.open=true;detail.classList.add('esr-cost-fields');detail.querySelector('summary').hidden=true;}
 const note=[...controls.children].find(n=>n.tagName==='P'&&n.textContent.startsWith('Direct:'));if(note){const help=document.createElement('details');help.className='esr-help';help.innerHTML='<summary>About recipe sizes</summary>';defaults.querySelector('fieldset').append(help);help.append(note);}
 costs.querySelector('summary small').textContent='Bag price and weight';}
 const remember=document.getElementById('settingRemember');if(remember){remember.setAttribute('role','switch');remember.closest('label').classList.add('esr-switch');}
 for(const section of dialog.querySelectorAll('.esa-group'))section.addEventListener('toggle',()=>{if(section.open)for(const other of dialog.querySelectorAll('.esa-group'))if(other!==section)other.open=false;});
 document.getElementById('userSettingsButton').addEventListener('click',()=>{for(const section of dialog.querySelectorAll('.esr-group'))section.open=false;});
 const refresh=()=>{cards.querySelector('summary small').textContent=print?.selectedOptions[0]?.textContent||'';};dialog.addEventListener('change',refresh);refresh();
});
