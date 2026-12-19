'use strict';
const usePetrolDilutionFlow = document.currentScript?.hasAttribute('data-petrol-dilution');
const usePetrolIntroduction = document.currentScript?.hasAttribute('data-petrol-intro');
document.addEventListener('DOMContentLoaded',()=>{
 const app=document.getElementById('kob-app'),$=id=>document.getElementById(id);
 const names=['Tea-like','Delicate','Bright','Classic','Rich','Intense','Mellow','Light','Ultra light'];
 // Recipe targets are assumptions, not refractometer measurements.
 const targets=[1.18,...[13,13.5,14,14.5,15].map(dose=>22*dose/(250-2*dose)*.963),1.12,1.06,1.00];
 let dilutionLanding=false;let inPlaceDilution=false,zeroed=false,liftProgress=0,liftRaf=null;let selectingFinish=false,finishChosen=false,passingChoice=false,directDilution=false;let level=1,target=3,selected=false,amount=0,started=false,done=false,raf=null,last=null;
 const nav=document.createElement('nav');nav.className='evo-levels';nav.setAttribute('aria-label','EVO brewing stage');
 nav.innerHTML='<button id="fb45IntroTab" aria-pressed="true">Discover <span>FB45 × EVO</span></button><button data-evo="1" aria-pressed="true">EVO 1 <span>Foundation</span></button><button data-evo="2" aria-pressed="false">EVO 2 <span>Dilution</span></button>';
 nav.insertAdjacentHTML('beforeend','<button data-evo="3" aria-pressed="false">EVO 3 <span>Temperature</span></button><button data-evo="4" aria-pressed="false">EVO 4 <span>Vacuum</span></button>');
 const stageNames={1:'Foundation',2:'Dilution',3:'Foundation + two temperatures',4:'Foundation + vacuum'};
 const stageMenu=document.createElement('details');stageMenu.className='evo-stage-menu';stageMenu.innerHTML='<summary><span>Choose your technique</span><strong id="currentEvoStage">EVO 1 · Foundation</strong></summary><div class="evo-stage-options"></div>';nav.prepend(stageMenu);nav.querySelectorAll('[data-evo]').forEach(b=>stageMenu.lastElementChild.append(b));
 app.querySelector('.intro h1').textContent='Brew with KODE';const subtitle=document.createElement('p');subtitle.className='evo-app-subtitle';subtitle.textContent='FB45 engineering. EVO technique. Unlock more from your coffee.';app.querySelector('.intro h1').after(subtitle);
 const bannerTitle=app.querySelector('.intro h1');bannerTitle.className='banner-app-title';app.querySelector('header').insertBefore(bannerTitle,app.querySelector('header>.switch'));

 document.addEventListener('keydown',e=>{if(e.key==='Escape')stageMenu.open=false;});document.addEventListener('click',e=>{if(!stageMenu.contains(e.target))stageMenu.open=false;});
 app.querySelector('.foundation-mode').before(nav);
 nav.append($('foundationStartOver'));
 const introActions=document.createElement('div');introActions.className='choice-intro-actions';$('foundationChoice').querySelector('.choice-heading').append(introActions);introActions.append($('learnMode'));
 introActions.prepend($('fb45IntroTab'));
 const review=document.createElement('button');review.className='text-action';review.id='reviewFoundation';review.textContent='Foundation preparation';review.hidden=true;nav.append(review);
 const pageHeading=document.createElement('div');pageHeading.className='evo-page-heading';const pageTitle=app.querySelector('main>.intro');pageTitle.before(pageHeading);pageHeading.append(pageTitle,nav);

 review.onclick=()=>{stageMenu.open=false;selectLevel(1);$('learnMode').click();};
 let introStep=0,introDismissed=true;
 const intro=document.createElement('section');intro.id='fb45Introduction';intro.setAttribute('aria-label','Discover FB45 and EVO');
 const introSlides=[
 {title:'Unlock more from your coffee.',lead:'Respect the coffee. Realise its potential.',body:'FB45 brings purposeful brewing design. EVO helps you find the flavour and strength you enjoy, repeat it, and make every gram of coffee count.',note:'KODE → FB45 → EVO → YOUR CUP',art:'overview'},
 {title:'A small ridge. A purposeful fit.',lead:'Space above. A precise seat at the ridge.',body:'The ridge seats the wave filter. Above it, paper stays clear of the brewer wall; at the ridge, it makes contact. This helps limit bypass and guide water through the coffee.',note:'RIDGE TECHNOLOGY™',art:'ridge'},
 {title:'Give the water a clear path.',lead:'Support the paper. Guide the flow.',body:'Side and base receptors support the filter and let brewed coffee exit. With EVO’s circular pouring, watch the grounds move, settle and form an even bed.',note:'RECEPTOR TECHNOLOGY™',art:'receptors'},
 {title:'One technique. Two paths.',lead:'Brew to strength. Or brew strong and dilute.',body:'Foundation chooses the dose for your preferred strength. Dilution brews stronger, then adds measured water. Both use a generous first pour, circular movement and a 60-second pause.',note:'EVO 1 · FOUNDATION / EVO 2 · DILUTION',art:'process'},
 {title:'Change the world. One brew at a time.',lead:'Respect the coffee. Make every gram count.',body:'Every dose represents growers’ work and precious resources. Find a cup you love, then explore using less coffee without losing enjoyment. Small choices add up.',note:'RESPECT THE COFFEE · REALISE ITS POTENTIAL',art:'value'}
 ];
 function introArtwork(kind){
 // Keep the Foundation vessel geometry; build reference-led compositions around it.
 const source=document.createElement('div');source.innerHTML=window.kodePreparationIllustration('filter');
 const original=source.querySelector('svg');const brewerOnly=original.querySelector(':scope > g');original.replaceChildren(brewerOnly.cloneNode(true));original.querySelectorAll('.prep-paper-lower').forEach(el=>el.removeAttribute('class'));
 function vessel(x,y,w,h,highlight,overlay=''){
  const drawing=original.cloneNode(true);drawing.setAttribute('viewBox','70 48 260 215');drawing.setAttribute('x',x);drawing.setAttribute('y',y);drawing.setAttribute('width',w);drawing.setAttribute('height',h);drawing.setAttribute('style','width:'+w+'px;height:'+h+'px;max-width:none;max-height:none;overflow:hidden');
  drawing.querySelectorAll('text').forEach(el=>el.remove());
  if(highlight==='ridge')drawing.insertAdjacentHTML('beforeend','<path d="M87 64L114 126L125 142M313 64L286 126L275 142" stroke="#89ac50" stroke-width="6" fill="none" opacity=".75"/><path d="M110 126L125 142V164H119Q120 146 110 126ZM290 126L275 142V164H281Q280 146 290 126Z" fill="#9bc85b" stroke="#648d30" stroke-width="2"/>');
  if(highlight==='receptors')drawing.insertAdjacentHTML('beforeend','<g fill="none" stroke="#d69a26" stroke-width="3">'+Array.from({length:9},(_,i)=>'<path d="M'+(132+i*17)+' 159Q'+(135+i*17)+' 148 '+(138+i*17)+' 159L'+(156+i*11.75)+' 220"/>').join('')+'<path d="M151 225H249M170 226v12h6v-12m21 0v12h6v-12m21 0v12h6v-12"/></g>');
  drawing.insertAdjacentHTML('beforeend',overlay);return drawing.outerHTML;
 }
 const arrow=(x,y,color='#418694')=>'<path d="M'+x+' '+y+'v23m-4-5 4 5 4-5" fill="none" stroke="'+color+'" stroke-width="2"/>';
 const label=(x,y,txt,color='#173f46',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-family="Arial" font-size="'+size+'">'+txt+'</text>';
 let art='';
 if(kind==='overview'){
  art='<circle cx="220" cy="177" r="153" fill="#dfe8df"/>'+vessel(55,45,330,280,'receptors')+'<path d="M103 138Q220 118 337 138" fill="none" stroke="#8fb64e" stroke-width="4" opacity=".7"/>'+label(220,28,'ONE BREWER. CONNECTED TECHNOLOGIES.','#607f85',11)+'<path d="M100 135H45V116M319 229H391V248" fill="none" stroke="#82998a"/>'+label(61,104,'RIDGE','#648d30',11)+label(363,269,'RECEPTORS','#a06f1a',11)+label(220,365,'FB45 × EVO','#173f46',22);
 }else if(kind==='ridge'){
  art=vessel(12,60,245,255,'ridge')+'<circle cx="319" cy="160" r="80" fill="#edf2e6" stroke="#a4bb86" stroke-width="1.5"/><g transform="translate(260 100)"><path d="M5 8L40 66Q49 84 45 119H61V65L12 3Z" fill="#dce2d8" stroke="#657e76" stroke-width="2"/><path d="M40 17L61 65V117" fill="none" stroke="#c7d1bd" stroke-width="3"/><path d="M39 63L61 82V103H52Q51 82 39 63Z" fill="#9bc85b" stroke="#648d30" stroke-width="2"/><path d="M75 45H110M75 57H110" stroke="#b8cc9a" stroke-width="1"/><text x="86" y="35" font-family="Arial" fill="#648d30" font-size="10">Air gap</text></g><path d="M117 179L239 158" stroke="#8ab33c" stroke-dasharray="4 4" fill="none"/>'+label(320,67,'RIDGE CONTACT','#648d30',12)+label(222,349,'Space above. A precise seat at the ridge.','#173f46',14)+label(222,374,'Paper shape guides the brewing water.','#607f85',12);
 }else if(kind==='receptors'){
  const flow='<path d="M129 160L150 220H250L271 160" stroke="#69a3b1" stroke-width="8" opacity=".14" fill="none"/>'+[159,180,200,220,241].map(x=>arrow(x,177)).join('')+arrow(180,230)+arrow(220,230);
  art='<ellipse cx="220" cy="252" rx="164" ry="62" fill="#d69a26" opacity=".09"/>'+vessel(35,32,370,312,'receptors',flow)+label(220,25,'SIDE + BASE RECEPTORS','#a06f1a',12)+label(220,368,'Across the extraction area. Towards the outlet.','#173f46',13);
 }else if(kind==='process'){
  const water='<path d="M123 151Q200 144 277 151L250 220H150Z" fill="#80b1bb" fill-opacity=".23"/>';
  const swirl='<ellipse cx="200" cy="125" rx="39" ry="12" fill="none" stroke="#ba382f" stroke-width="2" stroke-dasharray="4 4"/><path d="M237 124l5 5-8 2" fill="none" stroke="#ba382f" stroke-width="2"/>';
  const bed='<path d="M126 164Q139 178 153 205Q200 218 247 205Q261 178 274 164L250 222H150Z" fill="#71472f"/>';
  art=label(220,44,'THE EVO RHYTHM','#607f85',12)+vessel(5,86,140,172,null,water+arrow(200,92,'#ba382f'))+vessel(150,86,140,172,null,water+swirl)+vessel(295,86,140,172,'receptors',bed+arrow(200,160))+label(75,278,'01 · BLOOM')+label(220,278,'02 · CIRCULATE')+label(365,278,'03 · DRAWDOWN')+'<path d="M131 300H165m-5-4 5 4-5 4M276 300H310m-5-4 5 4-5 4" fill="none" stroke="#ba382f" stroke-width="2"/>'+label(220,350,'Generous water. Purposeful movement.','#173f46',14)+label(220,375,'Let the technology and technique work together.','#607f85',12);
 }else{
  art=vessel(85,0,270,220,'receptors')+'<path d="M192 231H248L254 286Q220 298 186 286Z" fill="#d7b996" stroke="#8a735c" stroke-width="1.5"/><path d="M192 231L199 219H241L248 231M196 241H244" fill="none" stroke="#8a735c" stroke-width="1.5"/><ellipse cx="220" cy="262" rx="7" ry="11" fill="#71472f" transform="rotate(25 220 262)"/><path d="M220 254Q215 261 220 269" fill="none" stroke="#d7b996" stroke-width="1.5"/><g fill="none" stroke="#9ab0a0" stroke-width="1.5"><path d="M188 271Q151 279 108 313M220 297V313M252 271Q289 279 332 313"/></g><g fill="#fffdf8" stroke="#b5c8ba"><circle cx="100" cy="341" r="24"/><circle cx="220" cy="341" r="24"/><circle cx="340" cy="341" r="24"/></g><g fill="none" stroke="#173f46" stroke-width="1.8" stroke-linecap="round"><path d="M87 343Q100 328 113 343Q100 357 87 343ZM100 334V352"/><circle cx="220" cy="341" r="12"/><path d="M224 335Q216 330 216 338Q216 344 224 344Q226 351 216 348M220 330V352"/><path d="M330 349Q327 332 350 329Q351 350 330 349ZM331 348L343 337"/></g>'+label(100,387,'FLAVOUR','#173f46',11)+label(220,387,'VALUE','#173f46',11)+label(340,387,'RESOURCES','#173f46',11);

 }
 const holder=document.createElement('div');holder.innerHTML='<svg viewBox="0 0 440 425" role="img" aria-label="'+({overview:'FB45 ridge and receptor technologies',ridge:'Ridge contact magnified alongside the FB45',receptors:'Gold receptors and blue water exit paths',process:'Three stages of the EVO brewing process',value:'FB45 above a coffee bag connecting flavour, value and resources'}[kind])+'">'+art+'</svg>';
 // Scope IDs per drawing, including repeated vessel views.
 holder.querySelectorAll('svg svg').forEach((drawing,i)=>{let markup=drawing.innerHTML;Array.from(drawing.querySelectorAll('[id]'),el=>el.id).forEach(id=>{const unique='discover-'+kind+'-'+i+'-'+id;markup=markup.split('id="'+id+'"').join('id="'+unique+'"').split('url(#'+id+')').join('url(#'+unique+')');});drawing.innerHTML=markup;drawing.removeAttribute('aria-hidden');});
 return holder.innerHTML;
 }
 intro.innerHTML='<div class="fb45-intro-art" id="introSlideArt"></div><div class="fb45-intro-copy"><span class="foundation-kicker" id="introSlideCount"></span><div id="introSlideWords" tabindex="0" aria-live="polite"><h2 id="introSlideTitle"></h2><p class="fb45-intro-lead" id="introSlideLead"></p><p id="introSlideBody"></p><strong id="introSlideNote"></strong></div><div id="introSlideDots" aria-label="Introduction progress"></div><div class="intro-slide-actions"><button id="introSlideBack">Back</button><button id="fb45IntroContinue">Next →</button><button id="introSlideSkip">Skip introduction</button></div></div>';
 $('foundationChoice').before(intro);
 const petrolIntroSlides = [
  {title:'Discover the FB45',lead:'Brew smarter',subheading:'A better cup by design',body:'The FB45 is engineered for control, consistency, and clarity. It helps water flow evenly through the coffee bed for a cleaner cup that brings out the coffee’s character.',image:'28aa239b77e9cba5.png',alt:'Black FB45 against a dark petrol background'},
  {title:'Three zones in the FB45',lead:'From the filter wall to the outlet.',showZones:true},
  {title:'The ridge seats the filter',lead:'Ridge Technology™',image:'fb45-ridge.webp',alt:'FB45 cutaway with the ridge highlighted in green',body:'The ridge gives the filter a consistent shape. Minimal contact above the ridge helps reduce bypass and directs water through the coffee.'},
  {title:'Give coffee a clear path',lead:'Receptor Technology™',image:'fb45-exit-zone.webp',alt:'FB45 cutaway highlighting the exit zone in amber',body:'The receptors promote even extraction across the coffee bed and guide brewed coffee through multiple exit points.'},
 ];
 let introVideo, introWatch, introTechnique, introSubheading;
 if(usePetrolIntroduction){
  intro.classList.add('petrol-introduction');
  introSubheading=document.createElement('h3');
  introSubheading.className='petrol-intro-explanation-heading';
  $('introSlideBody').before(introSubheading);
  $('introSlideLead').after($('introSlideArt'));
  introTechnique=document.createElement('div');
  introTechnique.className='petrol-intro-technique';
  introTechnique.innerHTML=`
   <ol aria-label="FB45 engineering zones">
    <li><strong>Bypass zone</strong><span>Minimal contact with the filter helps reduce bypass.</span></li>
    <li><strong>Extraction zone</strong><span>A stable coffee bed helps distribute water evenly.</span></li>
    <li><strong>Exit zone</strong><span>Brewed coffee flows through multiple exit points.</span></li>
   </ol>`;
  $('introSlideArt').after(introTechnique);
  introWatch=document.createElement('button');
  introWatch.type='button';
  introWatch.className='petrol-intro-watch';
  introWatch.innerHTML='<span>Watch the FB45 overview</span><span class="petrol-intro-play" aria-hidden="true"></span>';
  $('introSlideWords').append(introWatch);
  introVideo=document.createElement('dialog');
  introVideo.className='petrol-intro-video';
  introVideo.setAttribute('aria-labelledby','petrolIntroVideoTitle');
  introVideo.innerHTML='<form method="dialog"><button type="submit" autofocus>‹ Back to slide 1</button></form><h2 id="petrolIntroVideoTitle">FB45 overview</h2><video controls playsinline preload="none" aria-label="FB45 engineering overview"></video><p hidden>Video unavailable. <a href="https://kode-brewing.ch/wp-content/uploads/2026/06/kode_fb45_overview.mp4#t=98" target="_blank" rel="noopener">Watch on KODE</a></p>';
  app.append(introVideo);
  const video=introVideo.querySelector('video');
  video.addEventListener('error',()=>{introVideo.querySelector('p').hidden=false;});
  introWatch.onclick=()=>{
   if(!video.getAttribute('src'))video.src='petrol-v3/art/fb45-overview-42s.mp4';
   introVideo.showModal();
   video.play().catch(()=>{});
  };
  introVideo.addEventListener('close',()=>{
   video.pause();
   if(video.readyState>=1)video.currentTime=0;
   if(!intro.hidden&&!introWatch.hidden)introWatch.focus();
  });
 }
 const mobileIntro = window.matchMedia('(max-width: 700px)');
 const mobileArtBounds = {
  overview: '32 18 372 355',
  ridge: '10 52 394 232',
  receptors: '30 16 380 323',
  process: '0 30 440 292',
  value: '76 14 288 384'
 };
 function fitIntroArtwork(){
  if(usePetrolIntroduction)return;
  const artwork = $('introSlideArt').firstElementChild;
  if (artwork) artwork.setAttribute('viewBox', mobileIntro.matches ? mobileArtBounds[introSlides[introStep].art] : '0 0 440 425');
 }
 mobileIntro.addEventListener('change', fitIntroArtwork);
 window.closeKodeDiscover = () => {
  if(introVideo?.open)introVideo.close();
  if (introDismissed) return;
  introDismissed = true;
  introStep = 0;
  render();
 };
 function showIntro(){
  const slides=usePetrolIntroduction?petrolIntroSlides:introSlides;
  const slide=slides[introStep];
  $('introSlideCount').textContent='DISCOVER / '+String(introStep+1).padStart(2,'0')+' OF '+slides.length;
  $('introSlideTitle').textContent=slide.title;
  $('introSlideLead').textContent=slide.lead;
  $('introSlideBody').textContent=slide.body||'';
  $('introSlideNote').textContent=slide.note||'';
  const artwork=$('introSlideArt');
  if(usePetrolIntroduction){
   introSubheading.textContent=slide.subheading||'';
   introSubheading.hidden=!slide.subheading;
   const lead=$('introSlideLead');
   lead.classList.toggle('petrol-intro-brand-lead',introStep===0);
   if(introStep===0){
    const symbol=document.createElement('img');
    symbol.className='petrol-intro-kode-symbol';
    symbol.src='petrol-v3/art/kode-symbol-petrol-blue.png';
    symbol.alt='';
    lead.prepend(symbol);
    $('introSlideBody').after(artwork);
   }else{
    lead.after(artwork);
   }
   $('introSlideSkip').hidden=introStep===slides.length-1;
   artwork.replaceChildren();
   artwork.hidden=!slide.image;
   artwork.dataset.introArt=introStep===0?'studio':'engineering';
   intro.classList.toggle('petrol-intro-finish',introStep===slides.length-1);
   if(slide.image){
    const img=document.createElement('img');
    img.src='petrol-v3/art/'+slide.image;
    img.alt=slide.alt;
    artwork.append(img);
   }
   introTechnique.hidden=!slide.showZones;
   introWatch.hidden=introStep!==0;
  }else{
   artwork.innerHTML=introArtwork(slide.art);
   fitIntroArtwork();
  }
  $('introSlideDots').innerHTML=slides.map((_,i)=>'<span class="'+(i===introStep?'active':'')+'"></span>').join('');
  $('introSlideWords').scrollTop=0;
  const next=$('fb45IntroContinue');
  next.toggleAttribute('data-petrol-intro-finish',usePetrolIntroduction&&introStep===slides.length-1);
  next.textContent=introStep===slides.length-1
   ?usePetrolIntroduction?(window.kodeDilutionEnabled?'Explore brew routes →':'Explore Foundation brews →'):'Explore EVO →'
   :'Next →';
 }
 function leaveIntro(){introDismissed=true;render();$('foundationChoice').scrollIntoView({behavior:'smooth',block:'start'});}
 $('introSlideBack').onclick=()=>{if(introStep>0){introStep--;showIntro();}else{$('methodHome').click();}};
 $('fb45IntroContinue').onclick=()=>{
  const slideCount=(usePetrolIntroduction?petrolIntroSlides:introSlides).length;
  if(introStep<slideCount-1){introStep++;showIntro();}
  else if(usePetrolIntroduction)$('methodFoundation').click();
  else leaveIntro();
 };
 $('introSlideSkip').onclick=leaveIntro;
 showIntro();
 $('fb45IntroTab').onclick=()=>{if($('simPlay').textContent.includes('Pause'))$('simPlay').click();selectLevel(1);$('foundationStartOver').click();introStep=0;introDismissed=false;render();showIntro();};
 const panel=document.createElement('section');panel.id='dilutionPlan';panel.hidden=true;
 panel.innerHTML='<div class="dilution-intro"><span class="foundation-kicker">EVO 2 · DILUTION</span><h2>One brew. Adjust the strength.</h2><p>Use your Foundation brewing technique, then learn the new dilution step: add measured water after drawdown for a lighter cup.</p></div><div id="dilutionChoices"><b>1 · Choose your starting brew above</b><p>How would you like it?</p><div id="dilutionStrengths" role="group" aria-label="Finished strength"></div></div><div id="dilutionResult" aria-live="polite"></div><details class="dilution-assumptions"><summary>How this is estimated</summary><p>Each strength uses an assumed recipe TDS. Estimated brewed coffee = brewing water − twice the coffee dose. Dilution water is additional to brewing water. Matching concentration does not guarantee identical flavour. Tea-like uses an estimated 1.18% target. Recipe strengths apply the SCA-chart 0.963 correction once.</p></details><button id="openDilutionCalculator" class="text-action">Use your own measurements</button>';
 $('foundationChoice').after(panel);
 const calculatorOption=document.createElement('section');calculatorOption.id='dilutionCalculatorOption';calculatorOption.hidden=true;calculatorOption.innerHTML='<div><strong>Already have your own figures?</strong><p>Use your brewed coffee weight and measured TDS to calculate the water to add.</p></div>';
 $('foundationChoice').before(calculatorOption);calculatorOption.append($('openDilutionCalculator'));$('openDilutionCalculator').textContent='Use your own measurements →';

 const finishNext=document.createElement('button');finishNext.id='dilutionChoiceNext';finishNext.className='primary';finishNext.textContent='Choose a finished strength';finishNext.disabled=true;panel.append(finishNext);
 $('choiceNext').addEventListener('click',event=>{if(level!==2||passingChoice||!selected)return;event.stopImmediatePropagation();selectingFinish=true;finishChosen=false;$('foundationChoice').hidden=true;render();panel.scrollIntoView({behavior:'smooth',block:'start'});},true);
 finishNext.onclick=()=>{if(!finishChosen)return;directDilution=false;$('brewerSim').append(finish);selectingFinish=false;passingChoice=true;$('choiceNext').click();passingChoice=false;render();};
 const finish=document.createElement('section');finish.id='dilutionFinish';finish.hidden=true;
 finish.innerHTML='<div class="dilution-vessel"><svg viewBox="0 0 360 310" role="img" aria-label="Receiving vessel and dilution scale"><path d="M110 25H250L238 58L263 228Q267 247 244 250H116Q93 247 97 228L122 58Z" fill="#edf3ed" stroke="#657e76" stroke-width="2"/><clipPath id="dilutionGlass"><path d="M124 65H236L255 231Q256 241 242 242H118Q104 241 105 231Z"/></clipPath><g clip-path="url(#dilutionGlass)"><rect id="dilutionLiquid" x="100" y="147" width="160" height="100" fill="#71472f"/><path id="dilutionStream" d="M180 0V190" stroke="#7ab7c4" stroke-width="5" fill="none" opacity="0"/></g><path d="M120 78L108 216" stroke="#fffdf8" stroke-width="4"/><rect x="80" y="259" width="200" height="44" rx="8" fill="#173f46"/><text id="dilutionScale" x="180" y="289" text-anchor="middle" fill="#fffdf8" font-family="Arial" font-size="24">0.0 g</text></svg></div><div><span class="foundation-kicker">AFTER THE BREW · DILUTION</span><h2 id="dilutionFinishTitle">Make it your strength</h2><p id="dilutionInstruction"></p><p class="dilution-large" id="dilutionLive"></p><button id="dilutionPlay" class="primary">Start dilution illustration</button><button id="dilutionActualDone">I’ve added the water</button><p id="dilutionFinishNote">Illustration only · follow your own scale.</p></div>';
 $('brewerSim').append(finish);
 const directNext=document.createElement('button');directNext.id='dilutionDirectNext';directNext.className='primary';directNext.textContent='Add my dilution water →';finishNext.before(directNext);directNext.onclick=()=>{if(!finishChosen)return;if(inPlaceDilution){zeroed=true;updateInPlace();return;}reset();directDilution=true;selectingFinish=false;panel.append(finish);render();finish.hidden=false;updateFinish();};
 const dilutionAfterBrew=document.createElement('button');dilutionAfterBrew.id='dilutionAfterBrew';dilutionAfterBrew.hidden=true;dilutionAfterBrew.type='button';dilutionAfterBrew.textContent='Optional · dilute this brew →';$('brewScaleTarget').parentElement.append(dilutionAfterBrew);
 dilutionAfterBrew.onclick=()=>{if($('simPhase').textContent!=='Brew complete')return;reset();inPlaceDilution=true;introDismissed=true;level=2;window.kodeEvoLevel=2;selected=true;selectingFinish=true;finishChosen=false;app.classList.add('evo2','inplace-dilution');review.hidden=false;app.querySelector('.foundation-mode .foundation-kicker').textContent='OPTIONAL · DILUTION';$('foundationPrompt').hidden=true;const stage=$('brewerCanvas').parentElement;stage.insertBefore(panel,$('brewerCanvas'));render();const began=performance.now();function lift(now){if(!inPlaceDilution)return;const t=Math.min(1,(now-began)/1400);liftProgress=t*t*(3-2*t);updateInPlace();if(t<1)liftRaf=requestAnimationFrame(lift);}liftRaf=requestAnimationFrame(lift);};
 const inlineActions=document.createElement('div');inlineActions.className='inline-dilution-actions';inlineActions.innerHTML='<button type="button" id="inlineDilutionPlay" class="primary">Start dilution illustration</button><button type="button" id="inlineDilutionDone">I’ve added the water</button><p id="inlineDilutionLive"></p>';panel.append(inlineActions);
 $('inlineDilutionPlay').onclick=toggleDilutionPlayback;$('inlineDilutionDone').onclick=finishDilution;
 const guided = document.createElement('section');
 const strengthColours = ['#f0ddb9','#dfc7a5','#c29c72','#96643f','#70472f','#4e301f'];
 if(usePetrolDilutionFlow){
  guided.id='petrolDilutionFlow';
  guided.hidden=true;
  guided.setAttribute('aria-labelledby','petrolDilutionTitle');
  guided.innerHTML=`
   <div class="petrol-dilution-nav"><button type="button" data-dilution-back>‹ Back</button><button type="button" data-dilution-recipe>View recipe</button></div>
   <div class="petrol-dilution-ticket">
    <div class="petrol-dilution-route"><span data-dilution-from></span><span aria-hidden="true">→</span><span data-dilution-to></span></div>
    <h2 id="petrolDilutionTitle" tabindex="-1">Add <strong data-dilution-target></strong> water</h2>
    <ol class="dilution-instructions">
     <li><strong>Tare the scale</strong> with the server and brewed coffee on it.</li>
     <li><strong>Pour water</strong> into the server until the scale reads <span data-dilution-stop-weight></span>.</li>
     <li><strong>Swirl gently, then taste.</strong></li>
    </ol>
   </div>
   <details data-dilution-calculation><summary>Calculation details</summary><div></div></details>
   <button type="button" data-dilution-demo>Pouring illustration →</button>
   <button type="button" data-dilution-advance>Done →</button>
   <p data-dilution-complete role="status"></p>`;
  $('brewerSim').before(guided);
  const field=key=>guided.querySelector('[data-dilution-'+key+']');
  field('recipe').onclick=()=>$('foundationEdit').click();
  function focusStage(){
   $('petrolDilutionTitle').focus({preventScroll:true});
   guided.scrollIntoView({block:'start'});
  }
  const returnToCurrentPlanner=()=>{
   if(window.kodeActivePlannerRecipe&&window.restoreEvoPlannerRecipe){window.restoreEvoPlannerRecipe(window.kodeActivePlannerRecipe);return;}
   window.openEvoDilutionRecipes?.(names[target],Math.round(recipe().mass+addition()));
  };
  field('back').onclick=returnToCurrentPlanner;
  field('recipe').onclick=returnToCurrentPlanner;
  field('advance').onclick=()=>{
   zeroed=true;
   finishDilution();
   focusStage();
  };
  field('demo').onclick=()=>window.openPetrolDilutionIllustration(addition(),recipe().mass);
  installPetrolDilutionIllustration();
 }
 function installPetrolDilutionIllustration(){
  const illustration=document.createElement('dialog');
  illustration.id='petrolDilutionIllustration';
  illustration.setAttribute('aria-labelledby','petrolIllustrationTitle');
  illustration.innerHTML=`
   <form method="dialog"><button type="submit" autofocus>‹ Back</button></form>
   <h2 id="petrolIllustrationTitle">Pouring illustration</h2>
   <p data-target></p>
   <div class="petrol-pour-visual">
    <canvas width="1120" height="1200" role="img" aria-label="Gooseneck kettle pouring into the glass coffee server"></canvas>
    <div class="petrol-pour-scale"><span>Scale · water added</span><strong data-weight>0 g</strong></div>
   </div>
   <button type="button" data-play>Play illustration</button>
   <p data-status role="status"></p>`;
  const art=illustration.querySelector('canvas');
  const weight=illustration.querySelector('[data-weight]');
  app.append(illustration);
  const play=illustration.querySelector('[data-play]');
  const status=illustration.querySelector('[data-status]');
  let water=0,sourceMass=0,poured=0,frame=null,previous=null;
  function render(){
   window.drawPetrolDilutionIllustration(art,{
    sourceMass,amount:poured,pouring:frame!==null,lift:1,rate:dilutionRate(water,poured)
   });
   weight.textContent=Math.round(poured)+' g';
   play.textContent=frame!==null?'Pause illustration':poured>=water&&water>0?'Replay illustration':poured>0?'Continue illustration':'Play illustration';
   play.disabled=water===0;
  }
  function pause(){
   if(frame!==null)cancelAnimationFrame(frame);
   frame=null;
   previous=null;
  }
  function animate(now){
   if(previous!==null)poured=Math.min(water,poured+Math.min(.1,(now-previous)/1000)*dilutionRate(water,poured));
   previous=now;
   if(poured>=water){
    pause();
    status.textContent='Water target reached. Swirl gently, then taste.';
   }else frame=requestAnimationFrame(animate);
   render();
  }
  play.onclick=()=>{
   if(frame!==null)pause();
   else{
    if(poured>=water)poured=0;
    status.textContent='';
    frame=requestAnimationFrame(animate);
   }
   render();
  };
  illustration.addEventListener('close',pause);
  window.openPetrolDilutionIllustration=(targetWeight,brewedCoffeeWeight)=>{
   if(illustration.open||!Number.isFinite(targetWeight)||targetWeight<0)return;
   water=targetWeight;
   sourceMass=brewedCoffeeWeight;
   poured=0;
   illustration.querySelector('[data-target]').textContent=water?'Tare the scale, then pour until it reads '+water+' g.':'No additional water is needed.';
   status.textContent='';
   render();
   illustration.showModal();
  };
 }
 function syncGuidedDilution(r,add){
  if(!usePetrolDilutionFlow)return;
  const active=inPlaceDilution&&finishChosen;
  const entering=active&&guided.hidden;
  guided.hidden=!active;
  app.classList.toggle('petrol-dilution-active',active);
  if(!active)return;
  const field=key=>guided.querySelector('[data-dilution-'+key+']');
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  let brewTicket=guided.querySelector('.petrol-finish-recipe');
  if(!brewTicket){brewTicket=document.createElement('article');brewTicket.className='petrol-finish-recipe';brewTicket.style.cssText='background:#FFF1E1;color:#1C343F;padding:10px;margin:0 0 14px';guided.querySelector('.petrol-dilution-ticket').before(brewTicket);}
  const ticketContent='<div style="display:flex;justify-content:space-between;align-items:center;background:#99C4E0;padding:7px;font:700 14px Arial,sans-serif"><span>Dilution · '+names[target]+' <small style="border:1px solid #CC1A25;padding:2px 4px;margin-left:5px">via '+names[r.index]+'</small></span><span>EVO.</span></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:16px 0">'+[['COFFEE',Number(r.dose.toFixed(1))+' g'],['BREW WATER',r.water+' g'],['ADD WATER',add+' g'],['FINISHED CUP','≈'+Math.round(r.mass+add)+' g']].map(([label,value])=>'<div><small style="display:block;font:9px Arial,sans-serif;white-space:nowrap">'+label+'</small><strong style="display:block;margin-top:8px;font:700 21px Arial,sans-serif;white-space:nowrap">'+value+'</strong></div>').join('')+'</div>';
  if(brewTicket.innerHTML!==ticketContent)brewTicket.innerHTML=ticketContent;
  const title=$('petrolDilutionTitle');
  write(field('from'),names[r.index]);
  field('from').style.setProperty('--bean',strengthColours[r.index]);
  write(field('to'),names[target]);
  field('to').style.setProperty('--bean',strengthColours[target]||'#a9dbe5');
  write(field('target'),add+' g');
  write(field('stop-weight'),add+' g');
  field('advance').hidden=done;
  field('advance').disabled=liftProgress<1;
  write(field('complete'),done?'Dilution complete.':'');
  const calculation=field('calculation').lastElementChild;
  const content=calculationMarkup(r,add);
  if(calculation.dataset.content!==content){
   calculation.innerHTML=content;
   calculation.dataset.content=content;
  }
  if(entering)queueMicrotask(()=>{
   if(!guided.hidden){
    title.focus({preventScroll:true});
    guided.scrollIntoView({block:'start'});
   }
  });
 }
 function updateInPlace(){if(!inPlaceDilution)return;if(finishChosen)window.kodeSavedDilution={water:addition(),target:names[target]};const r=recipe();window.setKodeDilutionScene({lift:liftProgress,sourceMass:r.mass,amount,pouring:started,rate:dilutionRate(addition(),amount)});directNext.hidden=!finishChosen||zeroed;directNext.disabled=liftProgress<1;directNext.textContent='Zero scale →';inlineActions.hidden=!zeroed;$('inlineDilutionPlay').textContent=started?'Pause dilution':done?'Replay dilution':'Start dilution';$('inlineDilutionDone').hidden=done;$('inlineDilutionLive').textContent=done?'Swirl gently, taste and enjoy.':Math.round(amount)+' / '+addition()+' g added · '+(addition()<15?'Pour gently; finish with drops.':amount<addition()*.7?'Pour steadily; watch your scale.':'Slow to a trickle; stop at the target.');const label=$('brewScaleWeight').parentElement.querySelector('span');if(label)label.textContent=zeroed?'Scale · dilution water':'Scale · brewed coffee';$('brewScaleWeight').textContent=Math.round(zeroed?amount:r.mass)+' g';$('brewScaleTarget').textContent=done?'Dilution complete · swirl and enjoy':!finishChosen?'Choose your finished strength':!zeroed?'Zero your scale with the coffee on it':'Add '+addition()+' g water directly to the vessel';const summary=finishChosen?'Dilution / '+names[r.index]+' → '+names[target]+' · Add '+addition()+' g water':'EVO 2 / '+names[r.index]+' · Choose your finished strength';if($('foundationSummaryText').textContent!==summary)$('foundationSummaryText').textContent=summary;syncGuidedDilution(r,addition());const phase=done?'Dilution complete':'Dilution · adjust your strength';if($('simPhase').textContent!==phase)$('simPhase').textContent=phase;}

 const dialog=document.createElement('dialog');dialog.id='dilutionCalculator';dialog.innerHTML='<form method="dialog"><button class="calculator-close" aria-label="Close calculator">×</button></form><h2>Dilution calculator</h2><p>Use your actual beverage weight and measured TDS.</p><label>Calculation<select id="calcMode"><option value="target">Water needed for a target TDS</option><option value="water">Final TDS after adding water</option></select></label><label>Brewed coffee (g)<input id="calcMass" type="number" min="0.1" step="0.1" value="220"></label><label>Starting TDS (%)<input id="calcTds" type="number" min="0.01" step="0.01" value="1.45"></label><label><span id="calcOtherLabel">Target TDS (%)</span><input id="calcOther" type="number" min="0" step="0.01" value="1.30"></label><p id="calcOutput" aria-live="polite"></p><form method="dialog" class="dialog-end"><button type="submit">Done</button></form>';
 if(usePetrolDilutionFlow){
  dialog.classList.add('petrol-calculator');
  dialog.querySelector('h2').id='petrolCalculatorTitle';
  dialog.setAttribute('aria-labelledby','petrolCalculatorTitle');
  const mode=dialog.querySelector('#calcMode');
  mode.closest('label').hidden=true;
  const fields=document.createElement('div');
  fields.className='petrol-calculator-fields';
  mode.closest('label').after(fields);
  for(const id of ['calcMass','calcTds','calcOther']){
   fields.append(dialog.querySelector('#'+id).closest('label'));
  }
  const switchMode=document.createElement('button');
  switchMode.type='button';
  switchMode.id='petrolCalculatorMode';
  switchMode.onclick=()=>{
   const next=mode.value==='target'?'water':'target';
   mode.value=next;
   const other=$('calcOther');
   other.value=next==='target'?targets[target].toFixed(2):'';
   calculate();
  };
  dialog.querySelector('#calcOutput').after(switchMode);
 }
 app.append(dialog);
 const calculationDialog=document.createElement('dialog');calculationDialog.id='dilutionCalculationDetails';calculationDialog.innerHTML='<form method="dialog"><button aria-label="Close calculation details">Close ×</button></form><h2>Dilution calculation</h2><div id="dilutionCalculationBody"></div><form method="dialog" class="dialog-end"><button type="submit">Close</button></form>';app.append(calculationDialog);
 panel.addEventListener('click',event=>{if(!event.target.closest('.dilution-calculation-button'))return;if(started){stop();updateFinish();}$('dilutionCalculationBody').innerHTML=calculationMarkup(recipe(),addition());calculationDialog.showModal();});
 function calculationMarkup(r,add){return '<dl><div><dt>Estimated brewed coffee</dt><dd>'+Math.round(r.mass)+' g</dd></div><div><dt>Assumed starting strength</dt><dd>'+r.tds.toFixed(2)+'% TDS</dd></div><div><dt>Target strength</dt><dd>'+(window.kodePlannedDilution?.targetTds||targets[target]).toFixed(2)+'% TDS</dd></div><div><dt>Water to add</dt><dd>'+add+' g</dd></div></dl><p>Water to add = brewed coffee weight × (starting TDS ÷ target TDS − 1). Water is rounded to the nearest gram.</p><p>Estimated finished cup: '+Math.round(r.mass+add)+' g. These are recipe estimates; measured results may differ.</p>';}

 function recipe(){const dose=+$('brew_dose').value||15,water=+$('brew_water').value||250,index=+$('trainerStrength').value;return {dose,water,index,mass:Math.max(0,water-2*dose),tds:22*dose/Math.max(1,water-2*dose)*.963};}
 function exactAddition(){const r=recipe();return r.mass*(r.tds/(window.kodePlannedDilution?.targetTds||targets[target])-1);}
 window.selectKodePlannerDilution=plan=>{if(!plan?.planner)return false;const i=names.indexOf(plan.targetName);if(i<0)return false;target=i;finishChosen=true;selectingFinish=false;render();return true;};
 function savedDilutionWater(){
  const plan=window.kodePlannedDilution;
  const r=recipe();
  return inPlaceDilution && plan?.restored && plan.source===r.index && plan.size===r.water && (plan.planner || plan.target===target) ? plan.water : null;
 }
 function addition(){return savedDilutionWater() ?? Math.round(Math.max(0,exactAddition()));}
 function stop(){cancelAnimationFrame(raf);raf=null;last=null;started=false;}
 window.resetKodeDilutionJourney=()=>reset();
 function reset(preserve=false){window.kodeSavedDilution=null;if(calculationDialog?.open)calculationDialog.close();if(recipeDialog?.open)recipeDialog.close();if(!preserve){dilutionLanding=false;app.classList.remove('dilution-entry');if(typeof dilutionEntry!=='undefined')dilutionEntry.hidden=true;}directDilution=false;stop();amount=0;done=false;zeroed=false;finish.hidden=true;app.classList.remove('diluting');if(inPlaceDilution&&!preserve){cancelAnimationFrame(liftRaf);inPlaceDilution=false;liftProgress=0;app.classList.remove('inplace-dilution','petrol-dilution-active');guided.hidden=true;$('foundationChoice').after(panel);window.clearKodeDilutionScene?.();const label=$('brewScaleWeight').parentElement.querySelector('span');if(label)label.textContent='Scale · total water';}}
 function selectLevel(next){window.kodeBrewAdditions={temperature:next===3,vacuum:next===4};introDismissed=true;selectingFinish=false;finishChosen=false;reset();level=next;window.kodeEvoLevel=level;selected=false;$('brewMode').click();$('foundationStartOver').click();app.classList.toggle('evo2',level===2);review.hidden=level<2;nav.querySelectorAll('[data-evo]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.evo===level)));app.querySelector('.foundation-mode .foundation-kicker').textContent=stageNames[level].toUpperCase();render();}
 nav.querySelectorAll('[data-evo]').forEach(b=>b.onclick=()=>{const next=+b.dataset.evo;stageMenu.open=false;selectLevel(next);if(next===1){$('brewMode').click();$('foundationStartOver').click();introStep=0;introDismissed=true;render();window.scrollTo({top:0,behavior:'auto'});}});
 const dilutionEntry=document.createElement('section');dilutionEntry.id='dilutionEntry';dilutionEntry.hidden=true;dilutionEntry.innerHTML='<span class="foundation-kicker">EVO 2 · DILUTION</span><h2>Make it your strength.</h2><p>Add a little water after brewing to find the cup you enjoy.</p><div class="dilution-routes"><article><h3>Just finished brewing?</h3><p id="dilutionContinueNote">Continue with your current brew and receiving vessel.</p><button type="button" id="continueCurrentDilution" class="primary">Continue with this brew →</button></article><article><h3>Already have coffee?</h3><p>Choose the KODE recipe you used, or calculate with your own measurements.</p><button type="button" id="chooseExistingDilution">Choose my brewed recipe →</button><button type="button" id="measureExistingDilution">Use my own measurements →</button></article></div>';$('foundationChoice').before(dilutionEntry);
 function showDilutionEntry(){if($('simPlay').textContent.includes('Pause'))$('simPlay').click();stageMenu.open=false;nav.querySelectorAll('[data-evo]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.evo===2))); $('currentEvoStage').textContent='Dilution · EVO 2';dilutionLanding=true;app.classList.add('dilution-entry');dilutionEntry.hidden=false;const available=$('simPhase').textContent==='Brew complete'||inPlaceDilution;$('continueCurrentDilution').disabled=!available;$('dilutionContinueNote').textContent=available?'Continue with your current brew and receiving vessel.':'Finish a Foundation brew to continue directly here.';window.scrollTo({top:0,behavior:'auto'});}
 $('continueCurrentDilution').onclick=()=>{dilutionLanding=false;app.classList.remove('dilution-entry');dilutionEntry.hidden=true;if(inPlaceDilution){render();return;}dilutionAfterBrew.click();};
 $('chooseExistingDilution').onclick=()=>{dilutionLanding=false;app.classList.remove('dilution-entry');dilutionEntry.hidden=true;selectLevel(2);$('foundationStartOver').click();render();};
 $('measureExistingDilution').onclick=()=>$('openDilutionCalculator').click();
 nav.querySelector('[data-evo="2"]').onclick=showDilutionEntry;
 const recipeDialog=document.createElement('dialog');recipeDialog.id='brewRecipeOverlay';recipeDialog.innerHTML='<form method="dialog"><button aria-label="Close recipe">Close ×</button></form><h2>Your brewing recipe</h2><div id="brewRecipeOverlayContent"></div>';app.append(recipeDialog);
 let recipeConfirmed=false;
 const recipeActions=document.createElement('div');recipeActions.className='recipe-overlay-actions';recipeActions.innerHTML='<button type="button" id="recipeBackToChoices">Back to choices</button><button type="button" id="recipeContinue" class="primary">Ready to brew →</button>';recipeDialog.append(recipeActions);
 const selectors=window.createKodeRecipeSelectors(
  ()=>openRecipeReview(!recipeActions.hidden),
  ()=>window.canReviseFoundationBrew()||
   (!recipeActions.hidden&&!$('foundationChoice').hidden&&level===1&&!window.kodeBrewState?.hasStarted&&!window.kodeLearningRun)
 );
 recipeDialog.insertBefore(selectors.controls,$('brewRecipeOverlayContent'));
 const readyActions=document.createElement('div');
 readyActions.className='recipe-overlay-actions';
 readyActions.hidden=true;
 const backToPrep=document.createElement('button');
 backToPrep.type='button';
 backToPrep.textContent='Preparation help';
 backToPrep.onclick=()=>{
  window.openPetrolPreparationHelp(true);
 };
 readyActions.append(backToPrep);
 recipeDialog.append(readyActions);
 const reviewClose = document.createElement('form');
 reviewClose.method = 'dialog';
 reviewClose.className = 'dialog-end';
 reviewClose.innerHTML = '<button type="submit">Close</button>';
 recipeDialog.append(reviewClose);
 const preparationHelp=document.createElement('div');preparationHelp.id='recipePreparationHelp';preparationHelp.innerHTML='<p>Start the first pour when you’re ready.</p><button type="button" id="recipeShowPreparation">First brew? Show preparation steps →</button>';recipeDialog.insertBefore(preparationHelp,recipeActions);$('recipeShowPreparation').onclick=()=>continueFromRecipe(true);
 function continueFromRecipe(showHelp=false){
  if (showHelp && window.openPetrolPreparationHelp) { window.openPetrolPreparationHelp(true); return; }
  window.kodeConfirmedRecipe=window.evoRecipeFormat?.current();
  window.kodeRecipeRestartPending=false;
  const wasLearning = $('learnMode').getAttribute('aria-pressed') === 'true';
  recipeDialog.close();
  if (!window.kodeLearningRun && wasLearning) $('brewMode').click();
  recipeConfirmed=true;
  try { $('choiceNext').click(); } finally { recipeConfirmed=false; }
  if (!$('foundationPrep').hidden) {
   window.setKodePreparationReturn(() => {
    if (!wasLearning) $('brewMode').click();
    openRecipeReview(true);
    $(showHelp ? 'recipeShowPreparation' : 'recipeContinue').focus();
   });
  }
  requestAnimationFrame(() => $($('foundationPrep').hidden ? 'simPlay' : 'prepNext').focus());
 }
 function openRecipeReview(beforeBrew){const content=$('brewRecipeOverlayContent');content.innerHTML='<div class="recipe-essential"><b>'+$('focusRecipeMass').textContent+'</b> · '+$('focusTemp').textContent+'</div><ol class="recipe-three-steps"><li><strong>First pour</strong><span>'+$('focusBloom').textContent+'</span></li><li><strong>Wait</strong><span>'+$('focusBloomRest').textContent+'</span></li><li><strong>Following pour</strong><span>'+$('focusFollowing').textContent+'</span></li></ol><details class="recipe-technique"><summary>Pouring technique &amp; recipe details</summary>'+$('focusTemp').closest('dl').outerHTML+'<p>Brew ratio: '+$('focusRatio').textContent+'</p><p>'+app.querySelector('.focus-target').textContent.replace(/time(?=\d)/,'time: ')+'</p></details>';content.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 const essentials=content.querySelector('.recipe-essential');if(essentials){essentials.innerHTML='<div><span>COFFEE</span><strong>'+recipe().dose+'<small> g</small></strong></div><div><span>BREW WATER</span><strong>'+recipe().water+'<small> g</small></strong></div><div><span>TEMPERATURE</span><strong>'+$('focusTemp').textContent+'</strong></div>';}
 content.querySelector('.recipe-technique')?.removeAttribute('open');
 if(level===4){const setup=document.createElement('p');setup.textContent='Receiving setup: '+(window.kodeStageConfig?.vacuumScope==='whole'?'both pours over the vacuum-trap flask.':'bloom over the flask, then following pour over your cup.');content.append(setup);}recipeActions.hidden=!beforeBrew;reviewClose.hidden=beforeBrew;recipeDialog.append(reviewClose);readyActions.hidden=beforeBrew||!window.canReviseFoundationBrew();selectors.sync();$('recipePreparationHelp').hidden=!beforeBrew;const learning=$('learnMode').getAttribute('aria-pressed')==='true';$('recipeContinue').textContent=window.kodeRecipeContext==='strength'?'Brew this recipe →':window.kodeRecipeRestartPending?'Confirm recipe & restart →':'Confirm recipe →';recipeDialog.querySelector('h2').textContent='Your recipe';if(window.evoRecipeFormat)content.innerHTML=window.evoRecipeFormat.render(window.evoRecipeFormat.current());if(!recipeDialog.open)recipeDialog.showModal();}
 window.refreshKodeRecipeReview=()=>{if(recipeDialog.open)openRecipeReview(!recipeActions.hidden);};
 $('foundationEdit').addEventListener('click',event=>{if($('foundationChoice').hidden&&$('foundationPrep').hidden){event.stopImmediatePropagation();if(window.canReviseFoundationBrew()||innerWidth<=600||app.classList.contains('inplace-dilution'))openRecipeReview(false);else window.toggleKodeRecipeCard?.();return;}event.stopImmediatePropagation();openRecipeReview(false);},true);
 $('choiceNext').addEventListener('click',event=>{if(level===2||recipeConfirmed||!selected)return;event.stopImmediatePropagation();openRecipeReview(true);},true);
 $('recipeBackToChoices').onclick=()=>recipeDialog.close();
 $('recipeContinue').onclick=()=>continueFromRecipe();

 recipeDialog.addEventListener('click',event=>{if(event.target===recipeDialog){const r=recipeDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)recipeDialog.close();}});
 const sizePicker=document.createElement('section');sizePicker.id='brewSizePicker';sizePicker.setAttribute('aria-label','Brew size');sizePicker.innerHTML='<div class="brew-size-heading"><strong id="brewSizeHeading">1 · Choose your brew size</strong><span>Brewing water · single serve</span></div><div class="brew-size-options" role="group" aria-label="Brewing water amount">'+[250,275,300,325,350].map(w=>'<button type="button" data-brew-size="'+w+'" aria-pressed="'+(w===250)+'">'+w+' <span>g</span></button>').join('')+'</div><p id="brewSizeNote">Finished drink is smaller because the grounds retain water.</p>';
 $('foundationChoice').querySelector('.foundation-cups').before(sizePicker);
 const strengthStep=document.createElement('h3');strengthStep.id='brewStrengthHeading';strengthStep.textContent='2 · Choose your strength';sizePicker.after(strengthStep);
 sizePicker.querySelectorAll('[data-brew-size]').forEach(button=>button.onclick=()=>{if(window.setFoundationBrewSize(+button.dataset.brewSize)){finishChosen=false;reset();render();}});
 const calculationNotes=[];
 for(const location of [$('foundationChoice'),app.querySelector('.focus-selection')]){const notes=document.createElement('details');notes.className='recipe-calculation-notes';notes.innerHTML='<summary>How amounts are calculated</summary><div></div>';location.append(notes);calculationNotes.push(notes);}
 function updateCalculationNotes(){const r=recipe(),water=r.water,bloom=+$('brew_bloomMass').value,exact=exactAddition();const content='<p><b>Easy-to-follow amounts</b> · Coffee: nearest 0.1 g. Water and estimated drink weight: nearest 1 g. Times: nearest second. Temperature: nearest degree. We use normal rounding and retain full precision in the calculations.</p><p>Recipe scaling: base dose × '+water+' ÷ 250 = <b>'+r.dose.toFixed(2)+' g</b> before display rounding. Bloom: <b>'+Math.round(bloom)+' g</b>; the remaining <b>'+Math.round(water-bloom)+' g</b> brings the total to '+water+' g.</p><p>Estimated drink: '+water+' − (2 × '+r.dose+') ≈ <b>'+Math.round(r.mass)+' g</b>. This assumes the grounds retain twice their dry weight in water.</p>'+(level===2&&finishChosen&&savedDilutionWater()!==null?'<p>Saved dilution: add <b>'+addition()+' g</b> of water to this brew.</p>':level===2&&finishChosen?'<p>Dilution: drink weight × (starting TDS ÷ target TDS − 1). Calculated addition: '+exact.toFixed(2)+' g → <b>'+addition()+' g to add</b>. Rounded additions may change the estimated final strength slightly.</p>':'')+'<p>Larger-size flow and timing are illustrative estimates for review, not measured brew results. The bloom delay stays at 60 seconds.</p>';calculationNotes.forEach(notes=>{if(notes.lastElementChild.innerHTML!==content)notes.lastElementChild.innerHTML=content;});}
 function render(){
  const displayedLevel=dilutionLanding?2:level;$('currentEvoStage').textContent=stageNames[displayedLevel];stageMenu.querySelectorAll('[data-evo]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.evo===displayedLevel))); 

  app.classList.toggle('choice-screen',!$('foundationChoice').hidden&&introDismissed);
  updateCalculationNotes();
  dilutionAfterBrew.hidden=![1,3,4].includes(level)||$('simPhase').textContent!=='Brew complete';
  const brewSize=window.getFoundationBrewSize();strengthStep.textContent=level===2?'2 · Which strength did you brew?':'2 · Choose your strength';sizePicker.querySelectorAll('[data-brew-size]').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.brewSize===brewSize)));$('brewSizeHeading').textContent=level===2?'1 · How much brewing water did you use?':'1 · Choose your brew size';$('brewSizeNote').textContent=brewSize===250?'Finished drink is smaller because the grounds retain water.':'Finished drink is smaller because the grounds retain water. Larger-size timings and movement are modelled for review.';
  document.querySelectorAll('[data-foundation-strength] .cup-dose').forEach(label=>label.remove());
  const heading=$('foundationChoice').querySelector('.choice-heading');const title=level===2?'How have you brewed your coffee?':'Brew to your strength.';if(heading.querySelector('h2').textContent!==title)heading.querySelector('h2').textContent=title;const description=level===2?'Choose the KODE recipe you used. We’ll calculate the water to add.':'Same EVO technique. Your coffee, your way.\nChoose your size, then the strength you enjoy.';if(heading.querySelector('p').textContent!==description)heading.querySelector('p').textContent=description;
  intro.hidden=introDismissed||level!==1;$('fb45IntroTab').innerHTML='Discover <span>the FB45</span>';$('fb45IntroTab').setAttribute('aria-pressed',String(!intro.hidden));nav.querySelectorAll('[data-evo]').forEach(b=>b.setAttribute('aria-pressed',String(intro.hidden&&+b.dataset.evo===(dilutionLanding?2:level))));app.classList.toggle('intro-active',!intro.hidden);calculatorOption.hidden=level!==2||inPlaceDilution;panel.hidden=level!==2||!selected;const r=recipe(),choosing=selectingFinish;finishNext.hidden=inPlaceDilution||!selectingFinish||$('simPhase').textContent==='Brew complete';finishNext.disabled=!finishChosen;
  $('dilutionChoices').hidden=!choosing||!!window.kodePlannedDilution?.planner;
  if(!window.kodePlannedDilution?.planner&&target>=r.index)target=Math.max(0,r.index-1);
  $('dilutionStrengths').innerHTML=names.slice(0,r.index).map((n,i)=>({n,i})).reverse().map(({n,i})=>'<button data-finish="'+i+'" aria-pressed="'+(finishChosen&&i===target)+'">'+n+'</button>').join('');
  $('dilutionStrengths').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(started)return;target=+b.dataset.finish;finishChosen=true;reset(inPlaceDilution);render();});
  const add=Math.max(0,addition());
  $('dilutionResult').innerHTML=finishChosen?'<div class="dilution-result-heading"><strong>'+names[r.index]+' → '+names[target]+'</strong><span>AFTER BREWING</span></div><p class="dilution-dose">Add <b>'+String(Math.round(add))+' g</b> of water</p><p class="dilution-estimate">Estimated finished cup: '+(r.mass+add).toFixed(0)+' g</p><button type="button" class="dilution-calculation-button">Calculation details</button>':'<p class="dilution-pending">Choose your finished strength to calculate the water to add.</p>';
  panel.classList.toggle('plan-compact',!choosing);$('dilutionChoices').querySelector('b').textContent='Starting brew: '+names[r.index];finishNext.textContent=finishChosen?'I still need to brew →':'Choose a finished strength';finishNext.classList.add('optional-brew');directNext.hidden=!choosing;directNext.disabled=!finishChosen;inlineActions.hidden=true;if(inPlaceDilution){finishNext.hidden=true;review.hidden=true;updateInPlace();}else directNext.textContent='Add my dilution water →';
  if(window.updateKodeStageSettings)window.updateKodeStageSettings(level);
  if(directDilution){finish.hidden=false;updateFinish();}
  if(!inPlaceDilution&&!directDilution&&!selectingFinish&&finishChosen&&level===2&&$('simPhase').textContent==='Brew complete'&&!done){finish.hidden=false;app.classList.add('diluting');updateFinish();}
 }
 function updateFinish(){if(finishChosen)window.kodeSavedDilution={water:addition(),target:names[target]};if(inPlaceDilution){updateInPlace();return;}const r=recipe(),add=Math.max(0,addition());$('dilutionFinishTitle').textContent=done?'Swirl and enjoy':'Add '+String(Math.round(add))+' g of water';$('dilutionInstruction').textContent=done?'Your lighter cup is ready. Taste how adding water changes the concentration.':'Remove the FB45. Zero the scale with your brewed coffee on it, then add '+String(Math.round(add))+' g water directly to the receiving vessel. '+(add<15?'Pour gently throughout, slowing to drops near the target.':'Pour steadily at first, then slow to a trickle as you approach the target.');$('dilutionLive').textContent=String(Math.round(amount))+' / '+String(Math.round(add))+' g added';$('dilutionScale').textContent=String(Math.round(amount))+' g';$('dilutionLiquid').setAttribute('y',147-35*Math.min(1,amount/Math.max(.1,add)));$('dilutionLiquid').setAttribute('height',100+35*Math.min(1,amount/Math.max(.1,add)));$('dilutionStream').setAttribute('opacity',started?'1':'0');$('dilutionStream').setAttribute('stroke-width',String(1.5+dilutionRate(add,amount)*.3));$('dilutionPlay').textContent=started?'Pause dilution':done?'Replay dilution':amount>0?'Continue dilution':'Start dilution';$('dilutionActualDone').hidden=done;$('dilutionFinishNote').textContent=done?'Estimated final strength: '+(r.tds*r.mass/(r.mass+add)).toFixed(2)+'% TDS · based on recipe assumptions.':'Illustration only · follow your own scale.';}
 function dilutionRate(total,poured){const peak=Math.min(12,Math.max(2,total/5));const remaining=Math.max(0,total-poured);return Math.min(peak,Math.max(.8,peak*Math.min(1,remaining/Math.max(4,total*.3))));}
 function tick(now){if(!started)return;if(last!==null)amount=Math.min(addition(),amount+Math.min(.1,(now-last)/1000)*dilutionRate(addition(),amount));last=now;if(amount>=addition()){stop();done=true;}updateFinish();if(started)raf=requestAnimationFrame(tick);}
 function toggleDilutionPlayback(){if(!finishChosen||(inPlaceDilution&&(!zeroed||liftProgress<1)))return;if(started){stop();updateFinish();return;}if(done||amount>=addition())amount=0;done=false;started=true;last=null;updateFinish();raf=requestAnimationFrame(tick);}
 function finishDilution(){if(!finishChosen||(inPlaceDilution&&!zeroed))return;stop();amount=Math.max(0,addition());done=true;updateFinish();}
 $('dilutionPlay').onclick=toggleDilutionPlayback;
 $('dilutionActualDone').onclick=finishDilution;
 document.querySelectorAll('[data-foundation-strength]').forEach(b=>b.addEventListener('click',()=>{selected=true;selectingFinish=false;finishChosen=false;reset();render();}));
 $('foundationStartOver').addEventListener('click',()=>{selected=false;selectingFinish=false;finishChosen=false;reset();render();});
 for(const id of ['learnMode','brewMode','simRestart'])$(id).addEventListener('click',()=>{reset();render();});
 $('simPlay').addEventListener('click',()=>{if(done){reset();render();}});
 new MutationObserver(()=>{render();}).observe($('foundationChoice'),{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(()=>{if(!inPlaceDilution&&!dilutionLanding)render();}).observe($('simPhase'),{childList:true});
 function calculate(){
  const mass=$('calcMass').valueAsNumber;
  const starting=$('calcTds').valueAsNumber;
  const other=$('calcOther').valueAsNumber;
  const targetMode=$('calcMode').value==='target';
  $('calcOtherLabel').textContent=targetMode?'Target TDS (%)':'Water to add (g)';
  $('calcOther').min=targetMode?'0.01':'0';
  let result='Enter your brewed coffee weight and measured TDS.';
  let estimate='';
  if(mass>0&&starting>0){
   if(targetMode&&other>0&&other<=starting){
    const water=Math.round(mass*(starting/other-1));
    result='Add '+water+' g water';
    estimate='Estimated final weight · '+Math.round(mass+water)+' g';
   }else if(!targetMode&&other>=0){
    result='Final TDS · '+(starting*mass/(mass+other)).toFixed(2)+'%';
    estimate='Estimated final weight · '+Math.round(mass+other)+' g';
   }else{
    result=targetMode?'Enter a target TDS above zero and no higher than the starting TDS.':'Enter the grams of water you plan to add.';
   }
  }
  const output=$('calcOutput');
  if(usePetrolDilutionFlow)output.classList.toggle('dilution-water-result',targetMode&&Boolean(estimate));
  output.textContent=result+(!usePetrolDilutionFlow&&estimate?' · '+estimate:'');
  if(estimate){
   if(usePetrolDilutionFlow){
    const weight=document.createElement('span');
    weight.textContent=estimate;
    output.append(weight);
   }
  }
  if(usePetrolDilutionFlow){
   $('petrolCalculatorMode').textContent=targetMode?'Calculate final TDS':'Calculate water to add';
  }
 }
 $('openDilutionCalculator').onclick=()=>{
  const r=recipe();
  $('calcMode').value='target';
  $('calcMass').value=usePetrolDilutionFlow?'':r.mass.toFixed(1);
  $('calcTds').value=usePetrolDilutionFlow?'':r.tds.toFixed(2);
  $('calcOther').value=targets[target].toFixed(2);
  calculate();
  dialog.showModal();
 };
 dialog.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',calculate));
 $('simple').addEventListener('click',()=>{selectLevel(1);$('brewMode').click();$('foundationStartOver').click();introStep=0;introDismissed=true;render();showIntro();window.scrollTo({top:0,behavior:'auto'});});
 app.querySelector('.foundation-mode .foundation-kicker').textContent='FOUNDATION';
 window.setKodeBrewAdditions=options=>{if($('foundationChoice').hidden)return false;window.kodeBrewAdditions={temperature:!!options.temperature,vacuum:!!options.vacuum};level=options.vacuum?4:options.temperature?3:1;window.kodeEvoLevel=level;app.classList.remove('evo2');render();return true;};

 window.startExistingKodeDilution=({size,strength,finish:desired})=>{
  if(![250,275,300,325,350].includes(+size)||+strength<1||+strength>5||+desired<0||+desired>=+strength)return false;
  window.kodeJourney.make();window.kodeBrewPath='dilution';window.setFoundationBrewSize(+size);app.querySelector('[data-foundation-strength="'+strength+'"]').click();
  reset();window.prepareKodeExistingCoffee();level=2;window.kodeEvoLevel=2;selected=true;selectingFinish=true;finishChosen=true;target=+desired;inPlaceDilution=true;liftProgress=1;introDismissed=true;window.kodeLearningRun=false;window.kodePlannedDilution=null;
  app.classList.remove('welcome-screen','learning-run','phone-lesson-active','dilution-entry');app.classList.add('making-run','brew-screen','evo2','inplace-dilution','dilution-route-selected');
  $('brewWelcome').hidden=true;$('foundationChoice').hidden=true;$('foundationPrep').hidden=true;$('dilutionEntry').hidden=true;intro.hidden=true;$('foundationSummary').hidden=false;$('brewerSim').hidden=false;$('foundationPrompt').hidden=true;
  $('brewerCanvas').parentElement.insertBefore(panel,$('brewerCanvas'));render();window.scrollTo({top:0,behavior:'auto'});return true;
 };
 render();
});
