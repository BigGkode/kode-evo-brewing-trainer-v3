'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const app=document.getElementById('kob-app'),home=app?.querySelector('.petrol-start-panel');if(!home)return;
 const journey=home.querySelector('.ej-home-settings'),links=home.querySelector('.petrol-home-intro-links'),purpose=home.querySelector('.petrol-home-purpose');
 const utilities=document.createElement('div');utilities.className='elf-home-utilities';if(journey){journey.textContent='Your EVO journey ↗';journey.onclick=()=>window.openEvoJourneyOverview?.();utilities.append(journey);}if(links)utilities.append(links);if(purpose)utilities.append(purpose);home.append(utilities);
});
