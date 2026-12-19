'use strict';
window.renderEvoDrawdownHelp = body => {
 body.innerHTML = '<h2 id="evoHelpTitle" class="edh-sr">Drawdown issues</h2>';
 const article = document.createElement('article');
 article.className = 'edh-content';
 article.setAttribute('aria-label','Drawdown issues');
 article.innerHTML = "<div class=\"edh-hero\"><img draggable=\"false\" width=\"1024\" height=\"473\" alt=\"KODE FB45 Brewing Help. Drawdown issues. Understand your flow. Classic reference 2:30–3:00. Total brew time, first pour to last drips.\" src=\"petrol-v3/art/drawdown/reference-00.png\"></div><details name=\"drawdown\"><summary aria-label=\"My brew is too fast. Try a slightly finer grind.\"><img draggable=\"false\" width=\"1024\" height=\"96\" alt=\"My brew is too fast. Try a slightly finer grind.\" src=\"petrol-v3/art/drawdown/reference-01.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>Water may be passing through the coffee bed too easily.</p><h2>What to do</h2><ul><li>Confirm the prescribed coffee dose and water amount.</li><li>Check paper seating and your kettle-specific EVO pour.</li><li>If consistently fast, grind slightly finer.</li></ul><h2>Learn more with Barista Hustle</h2><a href=\"https://www.baristahustle.com/lesson/p-3-01-flow/\" target=\"_blank\" rel=\"noopener\">Flow · BH course lesson ↗</a></div></details><details name=\"drawdown\"><summary aria-label=\"My brew is too slow. Try a slightly coarser grind.\"><img draggable=\"false\" width=\"1024\" height=\"88\" alt=\"My brew is too slow. Try a slightly coarser grind.\" src=\"petrol-v3/art/drawdown/reference-02.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>The coffee bed or filter paper may be restricting the flow.</p><h2>What to do</h2><ul><li>Check paper seating, bloom, delay and your kettle-specific EVO pour.</li><li>Keep the recipe unchanged.</li><li>If consistently slow, grind slightly coarser.</li></ul><h2>Learn more with Barista Hustle</h2><a href=\"https://www.baristahustle.com/lesson/p-3-01-flow/\" target=\"_blank\" rel=\"noopener\">Flow · BH course lesson ↗</a><a href=\"https://www.baristahustle.com/blooming-and-clogging/\" target=\"_blank\" rel=\"noopener\">Blooming and Clogging · BH article ↗</a><div class=\"related\">Related in EVO: Filter papers (available when integrated)</div></div></details><details name=\"drawdown\"><summary aria-label=\"My brew starts well but stalls. Investigate fines and filter clogging.\"><img draggable=\"false\" width=\"1024\" height=\"89\" alt=\"My brew starts well but stalls. Investigate fines and filter clogging.\" src=\"petrol-v3/art/drawdown/reference-03.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>Small coffee particles (fines) may accumulate against the filter and restrict flow.</p><h2>What to do</h2><ul><li>Check paper seating and avoid extra stirring or swirling.</li><li>Try a slightly coarser grind.</li><li>If stalling continues, investigate your grinder and coffee.</li></ul><h2>Learn more with Barista Hustle</h2><a href=\"https://www.baristahustle.com/blooming-and-clogging/\" target=\"_blank\" rel=\"noopener\">Blooming and Clogging · BH article ↗</a><a href=\"https://www.baristahustle.com/research-papers/the-physics-of-fines-migration/\" target=\"_blank\" rel=\"noopener\">The Physics of Fines Migration · BH research ↗</a><div class=\"related\">Related in EVO: Your grinder (available when integrated)</div></div></details><details name=\"drawdown\"><summary aria-label=\"My brew times are inconsistent. Check technique, preparation and grind consistency.\"><img draggable=\"false\" width=\"1024\" height=\"90\" alt=\"My brew times are inconsistent. Check technique, preparation and grind consistency.\" src=\"petrol-v3/art/drawdown/reference-04.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>Small changes in preparation or pouring may change the resistance to flow.</p><h2>What to do</h2><ul><li>Use the same selected recipe and weigh the prescribed coffee and water consistently. Check your scales are on a stable surface and zeroed before pouring.</li><li>Repeat the same paper seating, gentle coffee settling and kettle-specific EVO pour.</li><li>Keep your recipe’s bloom and delay consistent before adjusting grind.</li></ul><h2>Learn more with Barista Hustle</h2><a href=\"https://www.baristahustle.com/lesson/p-3-01-flow/\" target=\"_blank\" rel=\"noopener\">Flow · BH course lesson ↗</a><div class=\"related\">Related in EVO: EVO | POUR (available when integrated)</div></div></details><details name=\"drawdown\"><summary aria-label=\"I’ve changed my coffee. Re-establish your grind setting.\"><img draggable=\"false\" width=\"1024\" height=\"92\" alt=\"I’ve changed my coffee. Re-establish your grind setting.\" src=\"petrol-v3/art/drawdown/reference-05.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>Roast, density and bean structure can affect the way coffee grinds and drains.</p><h2>What to do</h2><ul><li>Return to your familiar EVO Classic reference.</li><li>Keep preparation and technique consistent.</li><li>Re-establish the grind using brew time and taste.</li></ul><div class=\"related\">Related in EVO: Your coffee (available when integrated)</div></div></details><details name=\"drawdown\"><summary aria-label=\"Grinding coarser isn’t helping. Investigate particle distribution and grinder quality.\"><img draggable=\"false\" width=\"1024\" height=\"112\" alt=\"Grinding coarser isn’t helping. Investigate particle distribution and grinder quality.\" src=\"petrol-v3/art/drawdown/reference-06.png\"></summary><div class=\"answer\"><h2>Possible cause</h2><p>Grind size may not be the only cause. Fines or filter blockage can still restrict flow.</p><h2>What to do</h2><ul><li>Confirm the recommended paper is seated correctly and your EVO technique is consistent.</li><li>Check grinder cleanliness, burr condition and fines.</li><li>Compare another grinder if available.</li></ul><h2>Learn more with Barista Hustle</h2><a href=\"https://www.baristahustle.com/lesson/ae-1-02-grinding-methods/\" target=\"_blank\" rel=\"noopener\">Grinding methods · BH course lesson ↗</a><a href=\"https://www.baristahustle.com/research-papers/cupping-with-old-burrs/\" target=\"_blank\" rel=\"noopener\">Cupping with old burrs · BH research ↗</a><div class=\"related\">Related in EVO: Your grinder (available when integrated)</div></div></details><img draggable=\"false\" width=\"1024\" height=\"268\" alt=\"Why flow matters. With reduced bypass, resistance within the coffee bed and filter paper becomes more important. Technique comes first. Keep it consistent.\" src=\"petrol-v3/art/drawdown/reference-07.png\"><div class=\"bh\"><img draggable=\"false\" width=\"1024\" height=\"137\" alt=\"Learn more with Barista Hustle.\" src=\"petrol-v3/art/drawdown/reference-08.png\"><a href=\"https://www.baristahustle.com/lesson/p-3-01-flow/\" target=\"_blank\" rel=\"noopener\" aria-label=\"Flow · BH course lesson\"><span class=\"sr\">Flow · BH course lesson</span></a><a href=\"https://www.baristahustle.com/blooming-and-clogging/\" target=\"_blank\" rel=\"noopener\" aria-label=\"Blooming and Clogging · BH article\"><span class=\"sr\">Blooming and Clogging · BH article</span></a><a href=\"https://www.baristahustle.com/research-papers/the-physics-of-fines-migration/\" target=\"_blank\" rel=\"noopener\" aria-label=\"The Physics of Fines Migration · BH research\"><span class=\"sr\">The Physics of Fines Migration · BH research</span></a></div>";

 article.querySelector('.edh-hero').outerHTML = '<div class="edh-native-intro"><h2>Drawdown issues</h2><p>Understand your flow.</p><div class="edh-reference"><img class="edh-clock" src="petrol-v3/art/drawdown/reference-clock.svg" alt=""><div><strong>Classic reference</strong><b>2:30–3:00</b><span>Total brew time —<br>first pour to last drips.</span></div><img class="edh-brewer" src="petrol-v3/art/drawdown/reference-brewer.svg?v=2" alt="FB45 reference brew"></div></div>';
 article.querySelectorAll('summary').forEach((summary,i)=>{
  const label=summary.getAttribute('aria-label');const stop=label.indexOf('.');
  const title=label.slice(0,stop);const description=label.slice(stop+1).trim();
  summary.replaceChildren();const image=document.createElement('img');image.src='petrol-v3/art/drawdown/icon-'+String(i+1).padStart(2,'0')+'.svg';image.alt='';image.className='edh-question-icon';
  const text=document.createElement('span');text.className='edh-question-copy';const heading=document.createElement('strong');heading.textContent=title;const copy=document.createElement('span');copy.textContent=description;text.append(heading,copy);summary.append(image,text);
 });
 const combined=document.createElement('details');
 combined.setAttribute('name','drawdown');
 combined.innerHTML="<summary aria-label=\"Why do problems sometimes combine? Several factors can restrict the filter paper.\"><img class=\"edh-question-icon\" src=\"petrol-v3/art/drawdown/flow-icon.svg\" alt=\"\"><span class=\"edh-question-copy\"><strong>Why do problems sometimes combine?</strong><span>Several factors can restrict the filter paper.</span></span></summary><div class=\"answer\"><img class=\"edh-combined-factors\" src=\"petrol-v3/art/drawdown/understand-the-factors-detail.svg\" alt=\"Coffee, fines from grinding, slow-flowing or poorly seated paper, extra agitation and preparation can combine to restrict filter paper. A magnified detail shows fines covering paper pores, while the FB45 outlet remains open.\"></div>";
 combined.className='edh-combined-entry';
 const combinedSummary=combined.querySelector('summary');
 combinedSummary.querySelector('strong').textContent='Understand the factors';
 combinedSummary.querySelector('.edh-question-copy>span').textContent='Why flow changes—and what happens when factors combine.';
 combinedSummary.querySelector('img').remove();
 article.querySelector('.edh-native-intro').after(combined);
 const flow=article.querySelector('img[src$="reference-07.png"]');
 flow.outerHTML='<div class="edh-guidance"><img src="petrol-v3/art/drawdown/flow-icon.svg" alt=""><div><strong>Why flow matters.</strong><p>With reduced bypass, resistance within the coffee bed and filter paper becomes more important.</p></div></div><div class="edh-guidance"><img src="petrol-v3/art/drawdown/technique-icon.svg" alt=""><div><strong>Technique comes first.</strong><p>Keep it consistent.</p></div></div>';
 const bh=article.querySelector('.bh');const links=[...bh.querySelectorAll('a')];bh.replaceChildren();const book=document.createElement('img');book.src='petrol-v3/art/drawdown/book-icon.svg';book.alt='';const bhCopy=document.createElement('div');const bhTitle=document.createElement('strong');bhTitle.textContent='Learn more with Barista Hustle';const bhLinks=document.createElement('div');bhLinks.className='edh-bh-links';links.forEach((link,i)=>{link.replaceChildren(document.createTextNode(['Flow','Blooming and Clogging','Fines Migration'][i]));bhLinks.append(link);});bhCopy.append(bhTitle,bhLinks);bh.append(book,bhCopy);

 article.querySelectorAll(':scope>.edh-guidance,:scope>.bh').forEach(block=>block.remove());
 const reference=article.querySelector('.edh-reference');reference.classList.add('edh-reference-compact');reference.innerHTML='<span>Use your favourite EVO recipe—or Classic to establish your starting grind.</span>';
 body.append(article);
 const dialog = body.closest('dialog');
 const footer = dialog.querySelector('footer');
 const entries = [...article.querySelectorAll('details')];
 const slide = document.createElement('section');
 slide.className = 'edh-answer-slide';
 slide.hidden = true;
 body.append(slide);
 const previous = document.createElement('button');
 previous.type = 'button'; previous.className = 'edh-slide-previous'; previous.textContent = '‹ Previous';
 const next = document.createElement('button');
 next.type = 'button'; next.className = 'edh-slide-next'; next.textContent = 'Next →';
 previous.hidden = next.hidden = true;
 footer.append(previous,next);
 let current = -1;
 function show(index) {
  body.classList.remove('ebh-overview');
  current = index;
  const entry = entries[index];
  const summary = entry.querySelector('summary');
  slide.replaceChildren();
  const count = document.createElement('p'); count.className = 'edh-slide-count'; count.textContent = 'Drawdown issues · '+(index+1)+' of '+entries.length;
  const title = document.createElement('h2'); title.id = 'evoHelpTitle'; title.textContent = entry === combined ? 'Understand the factors' : summary.querySelector('strong').textContent;
  const subtitle = document.createElement('p'); subtitle.className = 'edh-slide-subtitle'; subtitle.textContent = summary.querySelector('.edh-question-copy>span').textContent;
  const answer = entry.querySelector('.answer').cloneNode(true);
  answer.querySelectorAll('h2').forEach(h=>{const heading=document.createElement('h3');heading.textContent=h.textContent;h.replaceWith(heading);});
  slide.append(count,title,subtitle,answer);
  article.hidden = true; body.firstElementChild.removeAttribute('id'); slide.hidden = false;
  footer.classList.add('edh-slide-footer'); previous.hidden = next.hidden = false;
  previous.disabled = index === 0; next.disabled = index === entries.length-1;
  body.scrollTop = 0;
 }
 entries.forEach((entry,index)=>entry.querySelector('summary').addEventListener('click',event=>{event.preventDefault();show(index);}));
 previous.onclick=()=>{if(current>0)show(current-1);};
 next.onclick=()=>{if(current<entries.length-1)show(current+1);};
 body.edhBack=()=>{
  if(current<0)return false;
  current=-1;body.classList.add('ebh-overview');slide.hidden=true;slide.replaceChildren();article.hidden=false;body.firstElementChild.id='evoHelpTitle';
  footer.classList.remove('edh-slide-footer');previous.hidden=next.hidden=true;body.scrollTop=0;return true;
 };
};
