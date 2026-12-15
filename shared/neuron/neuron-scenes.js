'use strict';

const NeuronScenes=(()=>{
 const letters=['A','B','C','D','E'];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const sampleDelta=(a,b)=>a.map((v,i)=>b[i]-v);
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const length=(a,b)=>Math.hypot(...sampleDelta(a,b));
 const orbit={yaw:.22,pitch:.16,zoom:1,panX:0,panY:0};
 let active;

 function curve(points){
  const samples=[];
  for(let i=0;i<points.length-1;i++){
   const p=points[Math.max(0,i-1)],q=points[i],r=points[i+1],s=points[Math.min(points.length-1,i+2)];
   for(let j=0;j<10;j++){
    const t=j/10;
    samples.push(q.map((v,k)=>(2*v+(r[k]-p[k])*t+(2*p[k]-5*v+4*r[k]-s[k])*t*t+
     (-p[k]+3*v-3*r[k]+s[k])*t*t*t)*.5));
   }
  }
  return samples.concat([points.at(-1)]);
 }
 // Arc length keeps a moving pulse at a regular speed through the bends.
 function measure(points){
  let total=0;
  const distances=points.map((p,i)=>i?(total+=length(p,points[i-1])):0);
  return {points,distances,total};
 }
 function at({points,distances,total},progress){
  const d=clamp(progress,0,1)*total;
  const i=distances.findIndex(x=>x>=d);
  if(i<=0)return i===0?points[0]:points.at(-1);
  return mix(points[i-1],points[i],(d-distances[i-1])/(distances[i]-distances[i-1])||0);
 }
 const route=points=>measure(curve(points));
 const {soma,edges,parts}=NeuronAnatomy;
 const contacts=NeuronAnatomy.tips.map(tip=>({...tip,path:measure(tip.path)}));
 const featured=letters.map((_,pin)=>contacts.find(tip=>tip.pin===pin));
 const nucleus=[soma[0]-.105,.042,.024];
 const pivot=1.94;
 const split=[3.26,.14,-.11];
 const trunk=route([[.29,-.06,.02],[.66,-.16,.035],[1.19,-.37,.095],[1.86,-.42,.045],
  [2.54,-.09,-.07],split]);
 const receivers=[1,-1].map((side,i)=>{
  const body=[4.75+i*.14,side*1.62,i*.3-.16];
  const size=.76,angle=side*.28,c=Math.cos(angle),s=Math.sin(angle);
  const rotate=([x,y,z])=>[x,y*c-z*s,y*s+z*c];
  const transform=point=>rotate(sampleDelta(soma,point)).map((value,k)=>body[k]+size*value);
  const dendrite=featured[i===0?3:0];
  const contact=transform(dendrite.point);
  const branch=route([split,[3.64,side*.32,-.16],[4.12,side*.64,body[2]],[contact[0]-.14,contact[1]-.03,contact[2]]]);
  const fork=at(branch,.78);
  const terminal=route([fork,[fork[0]+.16,fork[1]-side*.27,fork[2]+.12],
   [fork[0]+.48,fork[1]-side*.29,fork[2]+.29]]);
  return {body,contact,branch,terminal,transform,rotate,
   input:measure(dendrite.path.points.map(transform)),output:measure(trunk.points.map(transform))};
 });
 const segments=[[.16,.273],[.30,.424],[.452,.563],[.589,.70],[.73,.819]];
 const stretch=([start,end],steps)=>({
  points:Array.from({length:steps+1},(_,i)=>at(trunk,start+(end-start)*i/steps))
 });
 const sheaths=segments.map(segment=>stretch(segment,18));
 const gaps=segments.slice(1).map(([start],i)=>[segments[i][1],start]);
 const nodes=gaps.map(gap=>stretch(gap,5));
 const specimen={soma,nucleus,edges,pivot,trunk,sheaths,receivers,nodes};
 // Place each incoming axon just short of its own measured dendritic tip.
 // The geometry and the travelling light share this rigid transformation.
 function inputCells(){
  return [[-1.42,.34,1.08],[-.60,-.44,1.02],[.13,.37,.76],[1.24,-.26,1.12],[-2.24,.47,.86]].map(([angle,tilt,size],i)=>{
   const c=Math.cos(angle),s=Math.sin(angle),a=Math.cos(tilt),b=Math.sin(tilt);
   const matrix=[c*a,s*a,b,-s,c,0,-b*c,-b*s,a];
   const rotate=([x,y,z])=>[c*(x*a-z*b)-s*y,s*(x*a-z*b)+c*y,x*b+z*a];
   const target=featured[i];
   const offset=rotate(split).map((v,k)=>target.point[k]-v*size-.075*matrix[k]);
   const transform=point=>rotate(point).map((v,k)=>offset[k]+v*size);
   const path=measure([...trunk.points.map(transform),...target.path.points]);
   return {matrix,size,offset,transform,path};
  });
 }
 let inputs;
 const anatomyLabels={
  dendrite:{point:at(featured[1].path,.5),offset:[-70,-36]},
  soma:{point:[soma[0]+.24,-.26,.23],offset:[-48,65]},
  nucleus:{point:nucleus,offset:[50,-74]},
  axon:{point:at(trunk,.92),offset:[17,-54]},
  myelin:{point:at(trunk,.50),offset:[-22,53]},
  node:{point:at(trunk,(gaps[2][0]+gaps[2][1])/2),offset:[48,97]},
  synapse:{point:mix(receivers[0].branch.points.at(-1),receivers[0].contact,.5),offset:[-19,-50]}
 };
 const outline=[...edges.map(edge=>edge.to),...receivers.flatMap(({branch,terminal})=>[...branch.points,...terminal.points])];
 function markup(){
  return `<div class="neuron-viewer">
  <div class="neuron-viewport">
   <div class="neuron-frame" aria-hidden="true"></div>
   <canvas class="neuron-geometry" tabindex="0" aria-label="Forgatható emberi idegsejt. Az 1–5 gomb ingerli az A–E bemenetet. A Page Up és Page Down a sejtrészek között léptet. A nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít."></canvas>
   <canvas class="neuron-effects" aria-hidden="true"></canvas>
   <div class="bio-annotations" role="group" aria-label="Ingerelhető dendritvégek">
    ${letters.map((l,i)=>`<button class="bio-tip" type="button" data-contact="${i}" aria-label="${l} bemenet ingerlése" title="${l} dendritvég"><span>${l}</span></button>`).join('')}
    <div class="bio-leader" hidden aria-hidden="true"><svg width="100%" height="100%"><path></path><circle r="2.4"></circle></svg></div>
    <aside class="bio-label" aria-live="polite" hidden><h3></h3><p></p></aside>
   </div>
   <label class="neuron-charge">Ingerlés a küszöbhöz képest <progress max="1" value="0"></progress></label>
  </div>
  <div class="neuron-stage-controls">
  <div class="neuron-toolbar">
   <div class="neuron-camera">
    <button type="button" data-neuron-camera="-1" aria-label="Neuron kicsinyítése">−</button>
    <button type="button" data-neuron-camera="1" aria-label="Neuron nagyítása">+</button>
    <button type="button" data-neuron-camera="home" aria-label="Neuron alapnézete">↺</button>
   </div>
  </div>
  <p class="neuron-status" role="status">Érintsd meg többször egy dendrit végét!</p>
  </div>
  </div>`;
 }

 function mount(root,onFire,experiment,playbackRate=1,onStimulus){
  if(active?.root===root)return;
  active?.dispose();
  active=null;
  if(!root)return;
  const face=root.querySelector('.neuron-geometry');
  const overlay=root.querySelector('.neuron-effects');
  const volume=NeuronVolume.attach(face,specimen);
  const fx=overlay.getContext('2d');
  if(!volume||!fx)return;
  root.dataset.renderer=volume.kind;
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const viewport=root.querySelector('.neuron-viewport');
  const frameBounds=root.querySelector('.neuron-frame');
  const homeProject=NeuronProjection.cameraSpace(orbit,17);
  const homeOutline=volume.bounds(([x,y,z])=>homeProject([x-pivot,y,z]));
  const status=root.querySelector('.neuron-status');
  const meter=root.querySelector('progress');
  const view={...orbit};
  const flashMask=document.createElement('canvas');
  const flashPaint=flashMask.getContext('2d');
  const pins=[...root.querySelectorAll('.bio-tip')];
  const guides=experiment&&pins.map((pin,i)=>{
   const amount=experiment.gains[i],gain=(amount>0?'+':'−')+Math.abs(amount);
   pin.querySelector('span').textContent=letters[i]+' '+gain;
   pin.setAttribute('aria-label',letters[i]+' hatás, '+gain+' egység');
   pin.dataset.sign=amount<0?'minus':'plus';
   const line=document.createElement('i');
   line.className='contact-guide';
   line.setAttribute('aria-hidden','true');
   pin.before(line);
   return line;
  });
  const label=root.querySelector('.bio-label');
  const leader=root.querySelector('.bio-leader');
  let frame=0,project,targets=[],drag=null,selected=0,lastInput=0,level=0;
  let selectedPart='',selectedAnchor=null;
  let bioCamera=null,center=null,cachedFlash=-1,field=null;
  let pulses=[],spike=-Infinity,reported=false,spikeCount=0;
  const flashDuration=250;
  const branchStart=570;
  const synapseStart=branchStart+395;
  const receiverStart=synapseStart+230;
  const receiverTravel=530;
  const duration=receiverStart+receiverTravel;

  function line(ctx,points,color,width){
   ctx.beginPath();
   for(const [i,p] of points.entries()){
    if(i)ctx.lineTo(p.x,p.y);
    else ctx.moveTo(p.x,p.y);
   }
   ctx.strokeStyle=color;
   ctx.lineWidth=width;
   ctx.stroke();
  }
  function halo(ctx,p,size,color){
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,size);
   g.addColorStop(0,color);g.addColorStop(.33,color);g.addColorStop(1,'transparent');
   ctx.fillStyle=g;
   ctx.fillRect(p.x-size,p.y-size,size*2,size*2);
  }
  function geometry(){
   const w=viewport.clientWidth,h=viewport.clientHeight;
   if(!w||!h)return;
   const vw=frameBounds.clientWidth,vh=frameBounds.clientHeight;
   if(!vw||!vh)return;
   const fit=NeuronProjection.fitModel(homeOutline,w,h,{
    top:frameBounds.offsetTop,bottom:h-frameBounds.offsetTop-vh,inset:frameBounds.offsetLeft+12
   });
   center={x:fit.x,y:fit.y};
   const dpr=Math.min(devicePixelRatio,1.75);
   for(const canvas of [face,overlay]){
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   }
   fx.setTransform(dpr,0,0,dpr,0,0);fx.lineCap='round';fx.lineJoin='round';
   const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch);
   let scale=fit.scale*view.zoom;
   if(field){
    // Leave the selected soma in focus as the surrounding cells disappear.
    const step=field.focus;
    const wide=Math.min(w/10.8,h/11.8)*field.approach;
    const body=NeuronProjection.cameraSpace(view,17)([soma[0]-pivot,soma[1],soma[2]]);
    const left=w*.46-body.x*wide,top=h*.5-body.y*wide;
    center.x=left+(fit.x-left)*step;
    center.y=top+(fit.y-top)*step;
    scale=wide+(scale-wide)*step;
   }
   root.dataset.zoom=view.zoom.toFixed(2);
   root.dataset.fitArea=fit.area.toFixed(3);
   project=([x,y,z])=>{
    x-=pivot;
    const horizontal=x*cy+z*sy;
    const back=z*cy-x*sy;
    const vertical=y*cx-back*sx;
    const depth=y*sx+back*cx;
    const p=17/(17-depth);
    return {x:center.x+view.panX+horizontal*scale*p,y:center.y+view.panY-vertical*scale*p,z:depth,scale:scale*p};
   };
   bioCamera={w,h,view,center,scale,dpr,project,field};
   cachedFlash=-1;
   volume.render(bioCamera);
   targets=contacts.map(tip=>({tip,...project(tip.point)}));
   if(field){animate(performance.now()*playbackRate);return;}
   const lowest=outline.reduce((bottom,point)=>Math.max(bottom,project(point).y),center.y);
   const gauge=meter.parentElement;
   gauge.style.left=w/2+'px';
   gauge.style.top=clamp(lowest+14,center.y+35,h-90)+'px';
   placeAnnotations(w,h);
   animate(performance.now()*playbackRate);
  }
  function cacheFlash(){
   if(!flashPaint)return;
   if(flashMask.width!==face.width||flashMask.height!==face.height){
    flashMask.width=face.width;flashMask.height=face.height;
   }
   flashPaint.clearRect(0,0,face.width,face.height);
   flashPaint.globalCompositeOperation='source-over';
   flashPaint.drawImage(face,0,0);
   flashPaint.globalCompositeOperation='source-in';
   flashPaint.fillStyle='#fff0c8';
   flashPaint.fillRect(0,0,face.width,face.height);
  }
  function placeAnnotations(w,h){
   const occupied=[];
   for(const [i,pin] of pins.entries()){
    const hit=project(featured[i].point);
    if(!experiment){position(pin,hit.x,hit.y,w,h);continue;}
    // Keep the five larger touch targets separate, even at grazing angles.
    const padX=pin.offsetWidth/2+2,padY=pin.offsetHeight/2+2;
    const top=frameBounds.offsetTop+padY-10,bottom=frameBounds.offsetTop+frameBounds.clientHeight-padY+10;
    let best=Infinity,px,py;
    for(let row=-5;row<=5;row++)for(let col=-5;col<=5;col++){
     const x=clamp(hit.x+col*padX,padX,w-padX);
     const y=clamp(hit.y+row*padY,top,bottom);
     const overlaps=occupied.some(p=>Math.abs(p.x-x)<padX*2-3&&Math.abs(p.y-y)<padY*2-3);
     const score=(overlaps?1e5:0)+Math.hypot(x-hit.x,y-hit.y);
     if(score<best){best=score;px=x;py=y;}
    }
    occupied.push({x:px,y:py});
    pin.style.left=px+'px';pin.style.top=py+'px';
    const line=guides[i];
    line.style.left=px+'px';line.style.top=py+'px';
    line.style.width=Math.hypot(hit.x-px,hit.y-py)+'px';
    line.style.transform=`rotate(${Math.atan2(hit.y-py,hit.x-px)}rad)`;
   }
   if(!selectedPart){label.hidden=leader.hidden=true;return;}
   const hit=project(selectedAnchor||anatomyLabels[selectedPart].point);
   const artRight=frameBounds.offsetLeft+frameBounds.clientWidth;
   label.hidden=leader.hidden=hit.x<6||hit.x>artRight||hit.y<6||hit.y>h-6;
   if(label.hidden)return;
   const [dx,dy]=anatomyLabels[selectedPart].offset;
   const width=label.offsetWidth,height=label.offsetHeight;
   const gap=artRight>600?38:20;
   const choices=[hit.x-gap-width,hit.x+gap];
   if(dx>0)choices.reverse();
   const side=choices.find(x=>x>=8&&x+width<=artRight-8);
   const left=side??clamp(hit.x-width/2,8,Math.max(8,artRight-width-8));
   const bottom=Math.max(24,h-height-53);
   const vertical=[hit.y-height-gap,hit.y+gap];
   if(dy>0)vertical.reverse();
   const top=side!==undefined?clamp(hit.y+dy-height*.28,24,bottom):
    vertical.find(y=>y>=24&&y<=bottom)??clamp(vertical[0],24,bottom);
   label.style.left=left+'px';label.style.top=top+'px';
   const endX=Math.abs(hit.x-left)<Math.abs(hit.x-left-width)?left:left+width;
   const endY=side===undefined?(top>hit.y?top:top+height):top+17;
   const stroke=leader.querySelector('path');
   stroke.setAttribute('d',`M${hit.x} ${hit.y} L${(hit.x+endX)/2} ${endY} H${endX}`);
   const dot=leader.querySelector('circle');
   dot.setAttribute('cx',hit.x);dot.setAttribute('cy',hit.y);
  }
  function position(button,x,y,w,h){
   button.hidden=x<6||x>w-6||y<6||y>h-6;
   button.style.left=x+'px';
   button.style.top=y+'px';
  }
  function pulse(path,t,light){
   if(t<0||t>1)return;
   const pathlet=Array.from({length:7},(_,i)=>project(at(path,t-(6-i)*.014)));
   line(fx,pathlet,light+'54',8);
   line(fx,pathlet,light,2.1);
   halo(fx,pathlet.at(-1),12,light+'aa');
  }
  function axonWave(path,t){
   if(t<0||t>1.16)return;
   const trail=Array.from({length:16},(_,i)=>project(at(path,t-(15-i)*.012)));
   line(fx,trail,'#e0a75c62',24);
   line(fx,trail,'#eeb26f',7);
   line(fx,trail,'#fff0c8',3);
   halo(fx,trail.at(-1),17,'#ffe5a89e');
  }
  function wholeCellFlash(intensity,cell=0){
   if(!flashPaint||intensity<=0)return;
   if(cachedFlash!==cell){
    volume.render(bioCamera,cell);
    cacheFlash();
    volume.render(bioCamera);
    cachedFlash=cell;
   }
   fx.save();
   fx.globalAlpha=intensity;
   fx.shadowColor='#e1a66e';
   fx.shadowBlur=15;
   fx.drawImage(flashMask,0,0,viewport.clientWidth,viewport.clientHeight);
   fx.restore();
  }
  function release(now){
   const t=now-spike;
   if(t<0||reported)return false;
   if(t<flashDuration){
    root.dataset.phase='flash';
    wholeCellFlash(.93*(1-t/flashDuration));
   }else if(t<synapseStart){
    root.dataset.phase='axon';
   }
   if(t>=synapseStart){
    if(root.dataset.phase!=='synapses'){
     root.dataset.phase='synapses';
     status.textContent='Mindkét idegsejt kapott jelet a szinapszisán.';
    }
    if(t>=duration){
     reported=true;
     root.dataset.phase='complete';
     root.dataset.fired=String(++spikeCount);
     status.textContent='Mindkét sejt kapott jelet. A felső elérte a saját küszöbét, és továbbküldte a jelet.';
     onFire();
     return false;
    }
   }
   axonWave(trunk,t/branchStart);
   receivers.forEach(({branch,terminal,body,contact,input},i)=>{
    const progress=(t-branchStart)/(synapseStart-branchStart);
    axonWave(branch,progress);
    axonWave(terminal,(progress-.78)*branch.total/terminal.total);
    if(t>=synapseStart&&t<receiverStart)halo(fx,project(contact),14,'#f2c58389');
    pulse(input,(t-synapseStart)/(receiverStart-synapseStart),'#f4c685');
    if(t>=receiverStart-95&&t<receiverStart+195)halo(fx,project(body),25,i?'#f0ab6b39':'#fbda9eb6');
   });
   if(t>=receiverStart&&t<receiverStart+flashDuration){
    root.dataset.receiverFlash='1';
    wholeCellFlash(.93*(1-(t-receiverStart)/flashDuration),1);
   }else delete root.dataset.receiverFlash;
   axonWave(receivers[0].output,(t-receiverStart)/receiverTravel);
   return true;
  }
  function animate(now){
   cancelAnimationFrame(frame);
   frame=0;
   if(!project)return;
   fx.clearRect(0,0,viewport.clientWidth,viewport.clientHeight);
   if(field){
    fx.globalAlpha=field.opacity;
    for(const [i,input] of field.inputs.entries()){
     const phase=motion.matches?.58:((now/4600+i*.381)%1)*1.85;
     if(phase<=1)axonWave(input.path,phase);
    }
    fx.globalAlpha=1;
    if(!motion.matches&&field.opacity>0&&!document.hidden)frame=requestAnimationFrame(animate);
    return;
   }
   if(motion.matches){
    if(Number.isFinite(spike)){
     for(const {body,contact} of receivers){
      halo(fx,project(contact),13,'#f2c58398');halo(fx,project(body),14,'#f5c58d50');
     }
     halo(fx,project(receivers[0].output.points.at(-1)),15,'#fbe0adab');
     release(spike+duration+1);
    }else if(pulses.length){
     halo(fx,project(pulses.at(-1).tip.point),12,'#de9d63a2');
     if(!experiment){
      meter.value=Lab.synapticLevel(level,now-lastInput);
      if(meter.value>.004)frame=requestAnimationFrame(t=>animate(t*playbackRate));
     }
    }
    return;
   }
   const charge=experiment?0:Lab.synapticLevel(level,now-lastInput);
   if(!experiment)meter.value=charge;
   pulses=pulses.filter(p=>now-p.time<=225);
   for(const {tip,time} of pulses){
    const t=now-time;
    if(t<150)halo(fx,project(tip.point),15,'#de9d6390');
    pulse(tip.path,t/225,experiment?.gains[tip.pin]<0?'#ab5681':'#d79865');
   }
   const firing=Number.isFinite(spike)&&(release(now)||now<spike);
   if(firing||pulses.length>0||charge>.004)frame=requestAnimationFrame(t=>animate(t*playbackRate));
  }
  // The classroom compares independent simultaneous input sets. The book keeps
  // its time-dependent summation and original refractory animation.
  function trial(animateTrial=true){
   if(!experiment)return;
   const {active,sum,threshold,fired}=experiment.read();
   const now=performance.now()*playbackRate;
   spike=fired&&animateTrial?now+210:-Infinity;
   pulses=[];
   reported=false;
   delete root.dataset.receiverFlash;
   pins.forEach((pin,i)=>{
    pin.setAttribute('aria-pressed',String(active[i]));
    if(active[i]&&animateTrial)pulses.push({tip:featured[i],time:now});
   });
   meter.value=clamp(sum/threshold,0,1);
   root.dataset.phase=fired?'threshold':'input';
   status.textContent=`Összhatás ${sum}. Küszöb ${threshold}. ${fired?'Tüzel.':'Nincs tüzelés.'}`;
   animate(now);
  }
  function stimulate(tip){
   const now=performance.now()*playbackRate;
   if(experiment){
    if(tip.pin<0){showPart('dendrite',tip.point);return;}
    selected=tip.pin;
    root.dataset.lastInput=letters[selected];
    experiment.toggle(selected);
    trial();
    return;
   }
   if(now<spike+duration)return;
   if(tip.pin>=0)selected=tip.pin;
   const response=Lab.stimulate(level,now-lastInput,tip.gain);
   onStimulus?.(now,response);
   level=response.level;
   lastInput=now;
   pulses.push({tip,time:now});
   root.dataset.lastInput=tip.pin>=0?letters[tip.pin]:'dendrite';
   meter.value=level;
   if(response.fired){
    spike=now+210;reported=false;root.dataset.phase='threshold';
    meter.value=1;
    status.textContent='Elérte a küszöböt. Az akciós potenciál elindul az axonon.';
   }else{
    root.dataset.phase='input';
    status.textContent='Jel érkezett a dendrit végére. Próbáld meg gyorsan újra!';
   }
   animate(now);
  }
  function pointer(event){
   const rect=face.getBoundingClientRect();
   return {x:event.clientX-rect.left,y:event.clientY-rect.top};
  }
  function nearest(point,candidates,radius){
   let closest=null;
   for(const hit of candidates){
    const distance=Math.hypot(hit.x-point.x,hit.y-point.y);
    if(distance<radius){closest=hit;radius=distance;}
   }
   return closest;
  }
  function showPart(id,anchor=null){
   const part=parts.find(part=>part.id===id);
   if(!part)return;
   selectedPart=id;selectedAnchor=anchor;
   label.querySelector('h3').textContent=part.name;
   label.querySelector('p').textContent=part.description;
   placeAnnotations(viewport.clientWidth,viewport.clientHeight);
  }
  function zoomBy(factor,x=center.x,y=center.y){
   const next=clamp(view.zoom*factor,.72,4);
   const ratio=next/view.zoom;
   if(next<=1)view.panX=view.panY=0;
   else{
    const dx=x-center.x,dy=y-center.y;
    view.panX=dx+(view.panX-dx)*ratio;
    view.panY=dy+(view.panY-dy)*ratio;
   }
   view.zoom=next;
   geometry();
  }

  face.addEventListener('pointerdown',e=>{
   if(root.inert||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,moved:false};
   face.setPointerCapture(e.pointerId);
  },options);
  face.addEventListener('pointermove',e=>{
   if(root.inert)return;
   if(!drag){
    const point=pointer(e);
    const part=project&&nearest(point,Object.values(anatomyLabels).map(part=>project(part.point)),20);
    face.classList.toggle('has-target',Boolean(part||nearest(point,targets,18)));
    return;
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!NeuronProjection.isModelDrag(drag,e))return;
   const yaw=drag.yaw+dx*.009;
   view.yaw=yaw%(2*Math.PI);
   view.pitch=clamp(drag.pitch+dy*.009,-1.05,1.05);
   geometry();
  },options);
  face.addEventListener('pointerup',e=>{
   if(!drag)return;
   const moved=drag.moved;drag=null;
   if(root.inert||moved||!project)return;
   const point=pointer(e),hit=nearest(point,targets,13);
   const body=volume.pick(point,project);
   const tipVisible=hit&&body?.part!=='nucleus'&&
    (!body||body.part==='dendrite'||hit.z>project(body.anchor).z-.04);
   if(tipVisible)stimulate(hit.tip);
   else if(body)showPart(body.part,body.anchor);
  },options);
  face.addEventListener('pointercancel',()=>{drag=null},options);
  viewport.addEventListener('wheel',e=>{
   if(root.inert||!e.shiftKey)return;
   e.preventDefault();
   const {x,y}=pointer(e);
   const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*face.clientHeight:e.deltaY;
   zoomBy(Math.exp(clamp(-delta*.0045,-.9,.9)),x,y);
  },{...options,passive:false});
  face.addEventListener('keydown',e=>{
   const yaw={ArrowLeft:-.13,ArrowRight:.13}[e.key]||0;
   const pitch={ArrowDown:.13,ArrowUp:-.13}[e.key]||0;
   const zoom={'+':.17,'-':-.17}[e.key]||0;
   if(yaw||pitch||zoom||e.key==='Home'){
    e.preventDefault();
    if(e.key==='Home')Object.assign(view,orbit);
    view.yaw=(view.yaw+yaw)%(2*Math.PI);
    view.pitch=clamp(view.pitch+pitch,-1.05,1.05);
    if(zoom)zoomBy((view.zoom+zoom)/view.zoom);
    else geometry();
   }else if(e.key==='Enter'||/^([1-5])$/.test(e.key)){
    e.preventDefault();
    stimulate(featured[e.key==='Enter'?selected:Number(e.key)-1]);
   }else if(e.key==='PageUp'||e.key==='PageDown'){
    e.preventDefault();
    const current=parts.findIndex(part=>part.id===selectedPart);
    const forward=e.key==='PageDown';
    const next=current<0?(forward?0:parts.length-1):
     (current+(forward?1:-1)+parts.length)%parts.length;
    showPart(parts[next].id);
   }
  },options);
  root.addEventListener('click',e=>{
   const control=e.target.closest('button');
   if(!control)return;
   if(control.hasAttribute('data-contact'))stimulate(featured[Number(control.dataset.contact)]);
   if(control.hasAttribute('data-neuron-camera')){
    const action=control.dataset.neuronCamera;
    if(action==='home'){Object.assign(view,orbit);geometry();}
    else zoomBy((view.zoom+Number(action)*.17)/view.zoom);
   }
  },options);
  motion.addEventListener('change',geometry,options);
  const resize=new ResizeObserver(geometry);
  resize.observe(viewport);
  const pose=()=>({...view});
  const correspondence=()=>project?{
   inputs:featured.map(tip=>project(tip.point)),
   body:project(soma),
   parts:Object.fromEntries(Object.entries(anatomyLabels).map(([id,a])=>[id,project(a.point)])),
   output:project(trunk.points.at(-1))
  }:undefined;
  function restore(from=orbit,progress=1){
   drag=null;
   const yawDelta=Math.atan2(Math.sin(orbit.yaw-from.yaw),Math.cos(orbit.yaw-from.yaw));
   const next=progress===1?orbit:{
    yaw:from.yaw+yawDelta*progress,
    pitch:from.pitch+(orbit.pitch-from.pitch)*progress,
    zoom:from.zoom**(1-progress),
    panX:from.panX*(1-progress),panY:from.panY*(1-progress)
   };
   if(Object.keys(next).every(key=>Math.abs(view[key]-next[key])<.00001))return;
   Object.assign(view,next);
   geometry();
  }
  function setField(depth,rotation){
   if(depth>=2&&!field)return;
   if(depth>=2){
    field=null;Object.assign(view,orbit);
   }else{
    inputs??=inputCells();
    const focus=NeuronProjection.ease(depth-1);
    field={inputs,focus,opacity:1-NeuronProjection.ease((depth-1.06)/.83),approach:.56+.44*Math.min(depth,1)};
    const {yaw,pitch}=rotation;
    view.yaw=NeuronProjection.turn(orbit.yaw,yaw,focus);
    view.pitch=pitch+(orbit.pitch-pitch)*focus;
    view.zoom=1;view.panX=view.panY=0;
   }
   geometry();
  }
  document.addEventListener('visibilitychange',()=>{if(field&&!document.hidden)animate(performance.now());},options);
  active={root,pose,restore,correspondence,trial,setField,stimulate:i=>stimulate(featured[i]),dispose(){resize.disconnect();listeners.abort();cancelAnimationFrame(frame);volume.dispose();}};
  geometry();
  trial(false);
 }

 return {
  markup,mount,
  stimulate(i){active?.stimulate(i);},
  setField(depth,rotation){active?.setField(depth,rotation);},
  refreshTrial(){active?.trial(false);},
  bioPose(){return active?.pose();},
  correspondence(){return active?.correspondence();},
  restoreBio(from,progress){active?.restore(from,progress);}
 };
})();
