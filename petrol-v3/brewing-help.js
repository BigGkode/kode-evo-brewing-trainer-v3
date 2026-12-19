'use strict';
document.addEventListener('DOMContentLoaded', () => {
 const app = document.getElementById('kob-app');
 if (!app) return;
 const by = id => document.getElementById(id);
 const icon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
 const helpIcon = icon('<circle style="stroke:#CC1A25!important" cx="12" cy="12" r="9"/><path style="stroke:#CC1A25!important;stroke-width:2.2!important" transform="translate(-1.2 -1.2) scale(1.1)" d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.7-2.5 2-2.5 3.5M12 17h.01"/>');
 const categories = [
  { id: 'low-bypass', title: 'Low-bypass brewing', description: 'Why your FB45 behaves differently', paths: '<path d="M5 4h14l-3 12H8L5 4ZM8 20h8M12 7v6M10 11l2 2 2-2"/>' },
  { id: 'drawdown', title: 'Drawdown issues', description: 'Too fast, too slow or clogging?', paths: '<circle cx="12" cy="13" r="8"/><path d="M9 2h6M12 2v3M12 9v5l3 2"/>' },
  { id: 'grinder', title: 'Your grinder', description: 'Grind quality, burrs and fines', paths: '<path d="M6 3h12l-2 7H8L6 3ZM8 10v9h8v-9M6 21h12M12 3V1M12 1h7"/>' },
  { id: 'coffee', title: 'Your coffee', description: 'Roast, density and bean characteristics', paths: '<ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(35 12 12)"/><path d="M16 5c-8 2 0 11-8 14"/>' },
  { id: 'papers', title: 'Filter papers', description: 'Paper quality, positioning and flow', paths: '<path d="M3 4h18l-7 12v5h-4v-5L3 4ZM7 7h10"/>' },
  { id: 'technique', title: 'Technique and preparation', description: 'Consistency in application', paths: '<path d="m5 6 10-3 4 10-10 3L5 6ZM6 8H3v4l5 3M17 5h3v6h-2M12 18v3M16 17v3"/>' },
  { id: 'water', title: 'Water and temperature', description: 'Water quality and brewing temperature', paths: '<path d="M8 3C8 3 3 9 3 12a5 5 0 0 0 10 0c0-3-5-9-5-9ZM18 4v10a4 4 0 1 0 4 0V4a2 2 0 0 0-4 0ZM20 9v8"/>' },
  { id: 'taste', title: 'Taste and optimisation', description: 'Finding your preferred cup', paths: '<path d="M4 7h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7ZM17 8h2a3 3 0 1 1 0 6h-2M3 22h16M8 2v2M13 2v2"/>' },
  { id: 'further', title: 'Explore further ↗', description: 'Learn with Barista Hustle', paths: '<path d="M12 5C9 2 5 2 2 3v16c4-1 7 0 10 2 3-2 6-3 10-2V3c-3-1-7-1-10 2ZM12 5v16"/>' }
 ];
 // Approved questions and links can be added to each category as they are supplied.
 const content = Object.fromEntries(categories.map(category => [category.id, { questions: [] }]));
 let section = null;
 let opener = null;
 const dialog = document.createElement('dialog');
 dialog.id = 'evoBrewingHelp';
 dialog.setAttribute('aria-labelledby', 'evoHelpTitle');
 dialog.innerHTML = '<div class="ebh-shell"><div class="ebh-header"></div><section class="ebh-body"></section><footer><button type="button" data-help-back>‹ Back</button><div class="ebh-partners"></div></footer></div>';
 app.append(dialog);

 function close() { dialog.close(); }
 function back() {
  if (dialog.querySelector('.ebh-body').edhBack?.()) return;
  if (section) { section = null; render(); }
  else close();
 }
 function render() {
  const body = dialog.querySelector('.ebh-body');
  body.edhBack = null;
  body.classList.add('ebh-overview');
  dialog.querySelectorAll('.edh-slide-previous,.edh-slide-next').forEach(button=>button.remove());
  dialog.querySelector('footer').classList.remove('edh-slide-footer');
  body.classList.toggle('ebh-taste-page', section?.id === 'taste');
  body.classList.toggle('ebh-water-page', section?.id === 'water');
  body.classList.toggle('ebh-technique-page', section?.id === 'technique');
  body.classList.toggle('ebh-papers-page', section?.id === 'papers');
  body.classList.toggle('ebh-coffee-page', section?.id === 'coffee');
  body.classList.toggle('ebh-grinder-page', section?.id === 'grinder');
  if (section?.id === 'taste') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoTasteHelp(body);
   return;
  }
  if (section?.id === 'water') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoWaterHelp(body);
   return;
  }
  if (section?.id === 'technique') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoTechniqueHelp(body);
   return;
  }
  if (section?.id === 'papers') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoPapersHelp(body);
   return;
  }
  if (section?.id === 'coffee') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoCoffeeHelp(body);
   return;
  }
  if (section?.id === 'grinder') {
   body.classList.remove('ebh-bypass-page','ebh-drawdown-page');
   window.renderEvoGrinderHelp(body);
   return;
  }
  body.classList.toggle('ebh-bypass-page', section?.id === 'low-bypass');
  body.classList.toggle('ebh-drawdown-page', section?.id === 'drawdown');
  if (section?.id === 'drawdown') {
   window.renderEvoDrawdownHelp(body);
   return;
  }
  if (section?.id === 'low-bypass') {
   body.innerHTML = `<h2 id="evoHelpTitle">Low-bypass brewing</h2><p class="ebh-subtitle">Why your FB45 behaves differently.</p>
<div class="ebh-brewer-labels"><div><strong>V60 02</strong></div><div><strong>FB45</strong></div></div>
<div class="ebh-closeup-diagram"><img class="ebh-brewers" src="petrol-v3/art/low-bypass-closeups-refined.svg" alt="Close-ups: V60 slurry passes sideways through the paper above the coffee bed, then bypass water runs down the wall side. FB45 paper is positioned by the Ridge with a gap above."></div>
<div class="ebh-bed-labels"><span>Paper against the wall</span><span>Paper at the Ridge<small>White hatching: air gap</small></span></div>
<div class="ebh-bypass-row"><svg class="ebh-help-line-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4C16 11 11 16 11 22a9 9 0 0 0 18 0C29 16 24 11 20 4Z" fill="none" stroke="#99C4E0" stroke-width="1.8"/><path d="M15 23c0 3 2 5 5 5" fill="none" stroke="#99C4E0" stroke-width="1.8" stroke-linecap="round"/><path d="M10 21H4v10m0 0-3-4m3 4 3-4M30 21h6v10m0 0-3-4m3 4 3-4" fill="none" stroke="#CC1A25" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><div><h3>What is bypass?</h3><p>Water passing through the paper without passing through the coffee bed.</p></div></div>
<div class="ebh-bypass-row"><svg class="ebh-ridge-detail" viewBox="1050 280 300 400" aria-hidden="true"><image href="petrol-v3/art/low-bypass-closeups-refined.svg" width="1774" height="887"/></svg><div><h3>Why the FB45 is different</h3><p>The Ridge positions the paper consistently, maintaining a gap above the coffee bed to help control bypass.</p></div></div>
<div class="ebh-bypass-row"><svg class="ebh-help-line-icon" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="#99C4E0" stroke-width="1.8"/><path d="m12 20 5 5 11-11" fill="none" stroke="#99C4E0" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg><div><h3>What this means in EVO</h3><p>Seat the recommended paper dry, gently settle the coffee and follow your recipe and kettle-specific EVO technique.</p></div></div>
<a class="ebh-bypass-link" href="https://www.baristahustle.com/research-papers/the-four-rules-of-optimal-coffee-percolation/" target="_blank" rel="noopener noreferrer"><strong>Learn more with Barista Hustle ↗</strong><span>The Four Rules of Optimal Coffee Percolation</span></a>
<p class="ebh-bypass-note">Bed depth varies with dose, grind and roast.</p>`;
   return;
  }
  if (!section) {
   body.innerHTML = '<h2 id="evoHelpTitle">Brewing help</h2><p class="ebh-subtitle">Understand. Adjust. Optimise.</p><nav class="ebh-categories" aria-label="Brewing help topics">' + categories.map(category => `<button type="button" data-help-category="${category.id}">${icon(category.paths)}<span><strong>${category.title}</strong><small>${category.description}</small></span><span class="ebh-chevron" aria-hidden="true">›</span></button>`).join('') + '</nav>';
   body.querySelectorAll('[data-help-category]').forEach(button => {
    button.onclick = () => { if (button.dataset.helpCategory === 'further') { window.open('https://www.baristahustle.com/', '_blank', 'noopener,noreferrer'); return; } section = categories.find(category => category.id === button.dataset.helpCategory); render(); };
   });
  } else {
   const entries = content[section.id].questions;
   body.innerHTML = `<h2 id="evoHelpTitle">${section.title}</h2><p class="ebh-subtitle">${section.description}</p>`;
   if (!entries.length) {
    const notice = document.createElement('p');
    notice.className = 'ebh-pending';
    notice.textContent = 'Questions and guidance will be added here.';
    body.append(notice);
   }
  }
 }
 function makeHeader() {
  const source = app.querySelector('#learnEquipmentSlide .practice-top');
  const container = dialog.querySelector('.ebh-header');
  container.replaceChildren();
  if (!source) {
   container.innerHTML = '<button type="button" data-header-back>‹ Back</button><span>EVO</span>';
   container.querySelector('button').onclick = back;
   return;
  }
  const header = source.cloneNode(true);
  header.removeAttribute('id');
  header.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  const buttons = [...header.children];
  buttons.forEach((element, index) => {
   element.removeAttribute('data-action');
   element.removeAttribute('data-lesson-nav');
   if (index === 0) element.onclick = back;
   if (index === 1) element.onclick = () => { close(); by('methodHome')?.click(); };
   if (index === 3) {
    element.innerHTML = helpIcon;
    element.setAttribute('aria-label', 'Help');
    element.setAttribute('aria-current', 'page');
    element.onclick = () => { section = null; render(); };
   }
   if (index === 4) element.onclick = () => { close(); by('userSettingsButton')?.click(); };
  });
  container.append(header);
 }
 function open(trigger) {
  if (dialog.open) return;
  opener = trigger || document.activeElement;
  section = null;
  makeHeader();
  const partnerSource = app.querySelector('.petrol-home-partners .brandLogos');
  const partners = dialog.querySelector('.ebh-partners');
  partners.replaceChildren();
  if (partnerSource) partners.append(partnerSource.cloneNode(true));
  render();
  dialog.showModal();
 }
 dialog.querySelector('[data-help-back]').onclick = back;
 dialog.addEventListener('close', () => {
  if (opener?.isConnected) opener.focus({ preventScroll: true });
 });
 window.openEvoBrewingHelp = () => open(document.activeElement);

 function updateNavigation() {
  const shared = '.practice-top,.bwm-shared-header,.fbd-shared-header,.ebp-header,.e5-result-header,#kode-dilution-five .header';
  document.querySelectorAll('header button,.practice-top button,.header button').forEach(button => {
   if (button.closest('#evoBrewingHelp') || button.dataset.brewingHelp) return;
   const label = button.getAttribute('aria-label') || button.getAttribute('title') || '';
   const fourthSharedControl = button.parentElement.matches(shared) && [...button.parentElement.children].indexOf(button) === 3;
   if (button.id !== 'myRecipesButton' && !/^(my recipes|recipes|saved recipes)$/i.test(label) && !fourthSharedControl) return;
   button.dataset.brewingHelp = 'true';
   button.setAttribute('aria-label', 'Help');
   button.setAttribute('title', 'Brewing help');
   button.innerHTML = helpIcon;
  });
 }
 // Intercept direct user navigation before existing header handlers close a lesson.
 // Programmatic clicks remain available to existing saved-recipe entry points.
 document.addEventListener('click', event => {
  const button = event.target.closest('button[data-brewing-help]');
  if (!button || !event.isTrusted) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  open(button);
 }, true);
 updateNavigation();
 new MutationObserver(updateNavigation).observe(document.body, { childList: true, subtree: true });
});
