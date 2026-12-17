'use strict';
const showDilutionOnTicket = document.currentScript?.hasAttribute('data-dilution-ticket');
document.addEventListener('DOMContentLoaded',()=>{
 const $=id=>document.getElementById(id),app=$('kob-app'),names=['Tea-like','Delicate','Bright','Classic','Rich','Intense'],targets=[1.18,...[13,13.5,14,14.5,15].map(dose=>22*dose/(250-2*dose)*.963)];
 const picker = document.createElement('dialog');
 picker.id = 'existingCoffeePicker';
 picker.setAttribute('aria-labelledby', 'existingCoffeeTitle');
 const colours = ['#f0ddb9', '#dfc7a5', '#c29c72', '#96643f', '#70472f', '#4e301f'];
 picker.innerHTML = `
  <form method="dialog"><button type="submit">‹ Back</button></form>
  <span class="foundation-kicker">Already brewed</span>
  <h2 id="existingCoffeeTitle">Choose your brewed recipe</h2>
  <div class="existing-coffee-fields">
   <label>Starting strength<span class="existing-coffee-source"><select id="existingCoffeeSource">${names.slice(1).map((name, index) => `<option value="${index + 1}">${name}</option>`).reverse().join('')}</select></span></label>
   <label>Brew volume used<select id="existingCoffeeWater">${[250, 275, 300, 325, 350].map(water => `<option value="${water}">${water} g</option>`).join('')}</select></label>
  </div>
  <fieldset class="existing-coffee-strengths">
   <legend>Choose finished strength</legend>
   <div>${names.slice(0, 5).map((name, index) => `
    <label><input type="radio" name="existingCoffeeTarget" value="${index}"><span style="--swatch:${colours[index]}">${name}</span></label>`).join('')}</div>
  </fieldset>
  <div id="existingCoffeeResult" role="status">
   <span>Finished strength</span>
   <strong id="existingCoffeeFinish"></strong>
   <span id="existingCoffeeRoute"></span>
   <strong id="existingCoffeeAddition"></strong>
   ${showDilutionOnTicket ? `<ol class="dilution-instructions">
    <li><strong>Tare the scale</strong> with the server and brewed coffee on it.</li>
    <li><strong>Pour water</strong> into the server until the scale reads <span id="existingCoffeeTargetWeight"></span>.</li>
    <li><strong>Swirl gently, then taste.</strong></li>
   </ol>` : ''}
  </div>
  ${showDilutionOnTicket ? `<div class="existing-coffee-help">
   <details><summary>Calculation details</summary><p id="existingCoffeeCalculation"></p></details>
   <button type="button" id="existingCoffeeIllustration">Pouring illustration →</button>
  </div>` : ''}
  <div class="existing-coffee-actions">
   ${showDilutionOnTicket ? '' : '<button type="button" id="existingCoffeeContinue">Continue to dilution →</button>'}
   <button type="button" id="existingCoffeeMeasured">Use my own measurements</button>
  </div>`;
 app.append(picker);

 const finishOptions = [...picker.querySelectorAll('input[name="existingCoffeeTarget"]')];
 const selectedFinish = () => +picker.querySelector('input[name="existingCoffeeTarget"]:checked').value;

 function update() {
  const source = +$('existingCoffeeSource').value;
  const water = +$('existingCoffeeWater').value;
  finishOptions[Math.min(selectedFinish(), source - 1)].checked = true;
  finishOptions.forEach(option => { option.disabled = +option.value >= source; });
  const target = selectedFinish();
  const dose = window.getKodeFoundationCoffeeDose?.(water, source)
   ?? Math.round((12.5 + .5 * source) * water / 250 * 10) / 10;
  const mass = water - 2 * dose;
  const add = Math.round(mass * (targets[source] / targets[target] - 1));
  $('existingCoffeeSource').parentElement.style.setProperty('--swatch', colours[source]);
  $('existingCoffeeFinish').textContent = names[target];
  $('existingCoffeeFinish').style.setProperty('--swatch', colours[target]);
  $('existingCoffeeRoute').textContent = names[source] + ' → ' + names[target];
  $('existingCoffeeAddition').textContent = 'Add ' + add + ' g water';
  if (showDilutionOnTicket) {
   $('existingCoffeeTargetWeight').textContent = add + ' g';
   $('existingCoffeeCalculation').textContent = 'Recipe dose: ' + dose + ' g. Estimated brewed coffee: ' + Number(mass.toFixed(1)) + ' g. Water to add = brewed coffee weight × (' + targets[source].toFixed(2) + '% starting TDS ÷ ' + targets[target].toFixed(2) + '% finished TDS − 1) ≈ ' + add + ' g.';
   $('existingCoffeeIllustration').onclick = () => window.openPetrolDilutionIllustration(add, mass);
  }
 }

 function open() {
  let target = 3;
  try {
   const saved = localStorage.getItem('kode-v3-finished-strength');
   if (saved !== null && Number.isInteger(Number(saved))) target = Number(saved);
  } catch {}
  $('existingCoffeeWater').value = String(window.getFoundationBrewSize?.() || 250);
  $('existingCoffeeSource').value = String(names.length - 1);
  finishOptions[Math.max(0, Math.min(4, target))].checked = true;
  update();
  picker.showModal();
 }

 picker.addEventListener('change', update);
 $('existingCoffeeContinue')?.addEventListener('click', () => {
  const data = {size: +$('existingCoffeeWater').value, strength: +$('existingCoffeeSource').value, finish: selectedFinish()};
  if (!window.startExistingKodeDilution(data)) return;
  picker.close();
  $('methodFoundation').setAttribute('aria-pressed', 'false');
  $('methodDilution').setAttribute('aria-pressed', 'true');
 });
 $('existingCoffeeMeasured').onclick=()=>{picker.close();$('openDilutionCalculator').click();};
 $('chooseExistingDilution').onclick=()=>open();
 const entry=$('dilutionEntry'),articles=entry.querySelectorAll('article');entry.querySelector('h2').textContent='Dilute the coffee you have.';entry.querySelector('h2').nextElementSibling.textContent='Choose your brewed KODE recipe or enter your own measurements. Go straight to adding water.';
 articles[0].classList.add('current-brew-option');articles[0].querySelector('h3').textContent='Your current brew';articles[1].querySelector('h3').textContent='Coffee already brewed';
 const oldOpen=$('openExistingDilution').onclick;$('openExistingDilution').onclick=()=>{oldOpen();const available=!$('continueCurrentDilution').disabled;articles[0].hidden=!available;$('methodFoundation').setAttribute('aria-pressed','false');$('methodDilution').setAttribute('aria-pressed','true');};
 const utility=$('foundationUtilities');utility.querySelector('strong').textContent='Already brewed?';$('openExistingDilution').textContent='Dilute my coffee →';
});
