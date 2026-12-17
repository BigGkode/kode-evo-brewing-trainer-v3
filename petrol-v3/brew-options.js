'use strict';
function evoSoundIcon(on){return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>'+(on?'<path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>':'<path d="m3 3 18 18"/>')+'</svg>';}
window.evoSoundIcon=evoSoundIcon;
document.addEventListener('DOMContentLoaded',()=>{
 const app=document.getElementById('kob-app');if(!app)return;
 const voice=document.querySelector('[data-voice]');
 const audioBar=document.createElement('div');audioBar.className='ebo-audio';
 audioBar.innerHTML='<button type="button" data-audio-toggle></button><button type="button" data-audio-test>Test sound</button>';
 document.getElementById('petrolBrewPlayback')?.prepend(audioBar);
 const sync=()=>{const button=audioBar.querySelector('[data-audio-toggle]');button.innerHTML=evoSoundIcon(!!voice?.checked);button.setAttribute('aria-label',voice?.disabled?'Sound unavailable':voice?.checked?'Mute sound':'Turn sound on');button.title=voice?.checked?'Sound on':'Sound muted';button.disabled=!voice||voice.disabled;button.setAttribute('aria-pressed',String(!!voice?.checked));audioBar.querySelector('[data-audio-test]').disabled=!voice||voice.disabled;};
 audioBar.querySelector('[data-audio-toggle]').onclick=()=>{voice.checked=!voice.checked;voice.dispatchEvent(new Event('change',{bubbles:true}));sync();};
 audioBar.querySelector('[data-audio-test]').onclick=()=>{if(!window.speechSynthesis)return;const utterance=new SpeechSynthesisUtterance('EVO sound is working.');utterance.lang='en-GB';window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);};
 voice?.addEventListener('change',()=>{window.kodeSoundEnabled=!!voice.checked;window.setKodeSoundEnabled?.(voice.checked);sync();});
 document.addEventListener('kode-sound-change',event=>{if(voice&&voice.checked!==event.detail){voice.checked=event.detail;voice.dispatchEvent(new Event('change',{bubbles:true}));}sync();});
 window.kodeSoundEnabled=!!voice?.checked;if(document.getElementById('settingSound')?.checked!==!!voice?.checked)window.setKodeSoundEnabled?.(!!voice?.checked);sync();
 for(const details of app.querySelectorAll('.petrol-playback-options,.elp-footer details')){
  const summary=details.querySelector('summary'),body=details.querySelector(':scope > div');if(!summary||!body)continue;
  const learning=!!details.closest('.elp-panel'),sheet=document.createElement('dialog');sheet.className='ebo-sheet'+(learning?' ebo-sheet--learning':'');sheet.setAttribute('aria-label','Brew options');
  sheet.innerHTML='<div class="ebo-heading"><h2>Brew options</h2><button type="button" data-options-close>Done</button></div>';
  app.append(sheet);sheet.append(body);summary.textContent='Brew options';details.open=false;
  summary.onclick=event=>{event.preventDefault();if(!sheet.open)sheet.showModal();};
  sheet.querySelector('[data-options-close]').onclick=()=>sheet.close();
  sheet.addEventListener('click',event=>{if(event.target.closest('[data-replay],#simRestart'))sheet.close();});
  if(!learning){const label=document.createElement('label');label.className='ebo-speed';label.textContent='Playback speed';const speed=body.querySelector('#simSpeed');if(speed){speed.before(label);label.append(speed);}}
 }
});
