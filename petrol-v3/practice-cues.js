'use strict';
window.linkEvoPourCue=(geometry,{elapsed,waiting,central=false,followSurface=false,period=1,diameterMm=50})=>{
 if(central)return;
 const angle=(waiting?0:elapsed)*2*Math.PI/period,cx=425,cy=followSurface?geometry.surfaceY:300,rx=Math.min(100*diameterMm/50,followSurface?425-(215+(cy-167)*112/257)-12:100),ry=rx*.2325;
 const x=cx+rx*Math.cos(angle),y=cy+ry*Math.sin(angle),dx=x-geometry.landingX;
 geometry.tipX+=dx;geometry.controlX+=dx;if(followSurface)geometry.controlY+=(y-geometry.surfaceY)*.5;geometry.landingX=x;geometry.surfaceY=y;
 geometry.cueOrbit={cx,cy,rx,ry,x,y,followSurface};
};
// Add teaching cues to the original canvas, without replacing its brewing artwork.
window.drawEvoPracticeCues=(ctx,{geometry,elapsed,rate,traditional,drawScale=true,restRemaining=null,drawdown=false,showCounter=true,rotationTarget=null,heightCm=8,central=false,period=1,diameterMm=50})=>{
 ctx.save();ctx.strokeStyle='#527d85';ctx.fillStyle='#0A4954';ctx.lineWidth=2;ctx.font='22px Arial';ctx.textBaseline='middle';
 if(central){ctx.textAlign='center';ctx.font='28px Arial';ctx.fillText('Central · '+Number(rate.toFixed(1))+' g/s',660,65);ctx.restore();return;}
 if(!traditional){
  const x=170,top=geometry.tipY,bottom=150; // Brewer rim; keep the existing spout and stream artwork.
  ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.moveTo(x-9,top);ctx.lineTo(x+9,top);ctx.moveTo(x-9,bottom);ctx.lineTo(x+9,bottom);ctx.stroke();
  ctx.textAlign='center';ctx.font='bold 34px Arial';ctx.fillText(heightCm===8?'≈8 cm':heightCm+' cm',x-52,(top+bottom)/2);
  ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(327,bottom);ctx.lineTo(523,bottom);ctx.stroke();ctx.setLineDash([]);
  // Perspective circle sits inside the filter, rather than in a separate diagram.
  const waiting=restRemaining!==null||drawdown;
  const {cx=425,cy=300,rx=100,ry=23.25,x:markerX,y:markerY}=geometry.cueOrbit||{};
  const angle=(waiting?0:elapsed)*2*Math.PI/period;
  ctx.strokeStyle='#0A4954';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);ctx.stroke();
  const arrowScale=diameterMm/50;ctx.beginPath();ctx.moveTo(cx+53*arrowScale,cy-18.75*arrowScale);ctx.lineTo(cx+72*arrowScale,cy-15.75*arrowScale);ctx.lineTo(cx+60*arrowScale,cy-7.5*arrowScale);ctx.stroke();
  ctx.beginPath();ctx.arc(markerX??cx+rx*Math.cos(angle),markerY??cy+ry*Math.sin(angle),11,0,2*Math.PI);ctx.fillStyle='#CC1A25';ctx.fill();ctx.strokeStyle='#FFFFFF';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#0A4954';ctx.textAlign='center';ctx.font='bold 34px Arial';ctx.fillText(diameterMm===50?'5–6 cm':diameterMm/10+' cm',425,geometry.cueOrbit?.followSurface?cy-55:237);
  const count=restRemaining!==null?Math.ceil(Math.max(0,restRemaining)):Math.floor(elapsed+1e-8);
  if(!drawScale&&showCounter){ctx.fillStyle='#0A4954';ctx.font='bold 46px Arial';ctx.fillText(drawdown?'Rest':String(count),698,357);ctx.font='27px Arial';ctx.fillText(restRemaining!==null?'seconds left':drawdown?'drawdown':'circles',698,388);}
  if(drawScale||!showCounter){ctx.font='28px Arial';ctx.fillStyle='#0A4954';ctx.textAlign='center';ctx.fillText(waiting?'Let it drain':period===1?'1 rotation / sec':'1 rotation / '+period+' sec',660,65);if(!waiting){const total=rotationTarget??Math.ceil(100/rate),rotations=Math.min(total,Math.floor(elapsed/period+1e-8));ctx.fillStyle='#CC1A25';ctx.textAlign='center';ctx.font='bold 38px Arial';ctx.fillText(rotations+' / '+total,330,-65);ctx.font='25px Arial';ctx.fillText('rotations',330,-32);}}
 }else{const x=170,top=geometry.tipY,bottom=150;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.moveTo(x-9,top);ctx.lineTo(x+9,top);ctx.moveTo(x-9,bottom);ctx.lineTo(x+9,bottom);ctx.stroke();ctx.textAlign='center';ctx.font='bold 34px Arial';ctx.fillText('≈8 cm',x-52,(top+bottom)/2);}
 if(drawScale){ctx.textAlign='center';ctx.font='bold 28px Arial';ctx.fillText(rate+' g/s',704,traditional?445:485);}
 // Server base meets a visible scale platform; reading is the same simulated mass as the controls.
 if(drawScale){ctx.fillStyle='#1C343F';ctx.fillRect(237,807,376,78);ctx.strokeStyle='#82b4be';ctx.strokeRect(237,807,376,78);ctx.fillStyle='#1C343F';ctx.fillRect(355,819,140,52);ctx.strokeRect(355,819,140,52);ctx.fillStyle='#FFFFFF';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(Math.min(100,Math.floor(elapsed*rate))+' g',425,846);}
 if(typeof document!=='undefined'&&document.getElementById('learnPourDemo')?.open){
  let row=document.getElementById('evoPracticeCircles');const progress=document.getElementById('practiceProgress');
  if(!row&&progress){row=document.createElement('div');row.id='evoPracticeCircles';row.innerHTML='<span>Rotations</span><strong></strong>';const readout=document.getElementById('practiceWeight')?.closest('.practice-readout');if(readout){for(const [id,label]of [['practiceWeight','Water'],['practiceClock','Time']]){const value=document.getElementById(id),cell=document.createElement('div'),title=document.createElement('span');title.textContent=label;cell.append(title,value);readout.append(cell);}readout.append(row);}else progress.before(row);}
  if(row){row.hidden=traditional;const target=Math.ceil(100/rate),count=Math.min(target,Math.floor(elapsed+1e-8));const value=String(count);if(row.lastElementChild.textContent!==value)row.lastElementChild.textContent=value;}
 }
 ctx.restore();
};
