'use strict';

const NeuronScenes=(()=>{
 const letters=['A','B','C','D','E'];
 const signals=[3,2,1,2,1];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const sampleDelta=(a,b)=>a.map((v,i)=>b[i]-v);
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const length=(a,b)=>Math.hypot(...sampleDelta(a,b));
 const orbit={yaw:.22,pitch:.16,zoom:1,panX:0,panY:0};
 const active=new Map();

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
  const body=[5.55,side*1.45,i*.3-.16];
  const contact=[body[0]-.61,body[1]-.14,body[2]+.09];
  const branch=route([split,[3.64,side*.37,-.16],[4.12,side*1.02,body[2]],[contact[0]-.14,contact[1]-.03,contact[2]]]);
  const fork=at(branch,.78);
  const terminal=route([fork,[fork[0]+.16,fork[1]-side*.27,fork[2]+.12],
   [fork[0]+.48,fork[1]-side*.29,fork[2]+.29]]);
  const dendrites=[[.72,-.44],[.50,.5],[-.60,.31],[-.52,-.30]].flatMap(([dy,dz])=>{
   const root=[body[0]-.1,body[1]+dy*.25,body[2]+dz*.25];
   const bend=[body[0]-.33,body[1]+dy*.67,body[2]+dz*.57];
   const tip=[body[0]-.54,body[1]+dy,body[2]+dz];
   return [route([body,root,bend,tip]),route([bend,[tip[0]-.22,tip[1]-dy*.28,tip[2]-.15]])];
  });
  return {body,contact,
   dendrites:[route([contact,[body[0]-.25,body[1]-.08,body[2]],body]),...dendrites],
   branch,terminal,
   output:route([body,[5.86,body[1]-.1,body[2]],[6.23,body[1]+.18,body[2]-.08],[6.5,body[1]+.1,body[2]-.15]])};
 });
 const segments=[[.16,.273],[.30,.424],[.452,.563],[.589,.70],[.73,.819]];
 const stretch=([start,end],steps)=>({
  points:Array.from({length:steps+1},(_,i)=>at(trunk,start+(end-start)*i/steps))
 });
 const sheaths=segments.map(segment=>stretch(segment,18));
 const gaps=segments.slice(1).map(([start],i)=>[segments[i][1],start]);
 const nodes=gaps.map(gap=>stretch(gap,5));
 const anatomyLabels={
  dendrite:{point:at(featured[1].path,.5),offset:[-70,-36]},
  soma:{point:[soma[0]+.24,-.26,.23],offset:[-48,65]},
  nucleus:{point:nucleus,offset:[50,-74]},
  axon:{point:at(trunk,.92),offset:[17,-54]},
  myelin:{point:at(trunk,.50),offset:[-22,53]},
  node:{point:at(trunk,(gaps[2][0]+gaps[2][1])/2),offset:[48,97]},
  synapse:{point:mix(receivers[0].branch.points.at(-1),receivers[0].contact,.5),offset:[-19,-50]}
 };
 const weightsAt=letters.map((_,i)=>[-2.86,(2-i)*1.02,(2-i)*.08]);
 const sum=[-.34,0,0],activation=[1.93,0,0],outPoint=[4.08,0,0];
 const digitalInputs=weightsAt.map(([x,y,z])=>route([
  [-4.47,y,z],[x-.38,y,z],[x+.34,y,z],[-1.77,y*.91,z*.42],[-.75,y*.28,0],sum
 ]));
 const transfer=route([sum,[.66,0,0],activation]);
 const digitalOutput=route([activation,[3.13,0,0],outPoint]);
 const digitalGeometry={inputs:digitalInputs,weightsAt,sum,activation,transfer,output:digitalOutput,outPoint};

 function mount(root,kind,config){
  const old=active.get(kind);
  if(old?.root===root)return;
  old?.dispose();
  active.delete(kind);
  if(!root)return;
  const bio=kind==='bio';
  const face=root.querySelector('.neuron-geometry');
  const overlay=root.querySelector('.neuron-effects');
  const volume=NeuronVolume.attach(face,bio?{soma,nucleus,edges,pivot,trunk,sheaths,receivers,nodes}:{digital:digitalGeometry});
  const fx=overlay.getContext('2d');
  if(!volume||!fx)return;
  root.dataset.renderer=volume.kind;
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const viewport=root.querySelector('.neuron-viewport');
  const frameBounds=root.querySelector('.neuron-frame');
  const status=root.querySelector('.neuron-status');
  const meter=root.querySelector('progress');
  const view={...orbit};
  const flashMask=bio?document.createElement('canvas'):null;
  const flashPaint=flashMask?.getContext('2d');
  const pins=[...root.querySelectorAll('.bio-tip')];
  const label=root.querySelector('.bio-label');
  const leader=root.querySelector('.bio-leader');
  const partInfo=root.querySelector('.neuron-part-info');
  let frame=0,project,targets=[],drag=null,selected=0,lastInput=0,level=0,begin=-Infinity;
  let selectedPart='',selectedAnchor=null;
  let bioCamera=null,center=null,flashReady=false;
  let pulses=[],spike=-Infinity,reported=false,spikeCount=0;
  const flashDuration=250;
  const branchStart=570;
  const synapseStart=branchStart+395;
  const receiverStart=synapseStart+160;
  const receiverTravel=385;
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
  function geometry(startSignal=false){
   const w=viewport.clientWidth,h=viewport.clientHeight;
   if(!w||!h)return;
   const vw=frameBounds.clientWidth,vh=frameBounds.clientHeight;
   if(!vw||!vh)return;
   center={x:frameBounds.offsetLeft+vw/2,y:frameBounds.offsetTop+vh/2};
   const dpr=Math.min(devicePixelRatio,1.75);
   for(const canvas of [face,overlay]){
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   }
   fx.setTransform(dpr,0,0,dpr,0,0);fx.lineCap='round';fx.lineJoin='round';
   const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch);
   const scale=Math.min(vw/(bio?10.35:10.1),vh/(bio?4.7:5.52))*view.zoom;
   root.dataset.zoom=view.zoom.toFixed(2);
   project=([x,y,z])=>{
    if(bio)x-=pivot;
    const horizontal=x*cy+z*sy;
    const back=z*cy-x*sy;
    const vertical=y*cx-back*sx;
    const depth=y*sx+back*cx;
    const p=17/(17-depth);
    return {x:center.x+view.panX+horizontal*scale*p,y:center.y+view.panY-vertical*scale*p,z:depth,scale:scale*p};
   };
   if(bio){
    bioCamera={w,h,view,center,scale,dpr,project};
    flashReady=false;
    volume.render(bioCamera,false);
    targets=contacts.map(tip=>({tip,...project(tip.point)}));
    placeAnnotations(w,h);
   }else{
    volume.render({w,h,view,center,scale,dpr,project,weights:config.weights()},false);
    targets=digitalInputs.map(path=>project(path.points[0]));
   }
   const now=performance.now();
   if(startSignal===true)begin=now;
   animate(now);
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
   for(const [i,pin] of pins.entries()){
    const hit=project(featured[i].point);
    position(pin,hit.x,hit.y,w,h);
   }
   label.hidden=leader.hidden=!selectedPart;
   if(label.hidden)return;
   const hit=project(selectedAnchor||anatomyLabels[selectedPart].point);
   const [dx,dy]=anatomyLabels[selectedPart].offset;
   const rx=label.offsetWidth/2+6;
   const x=clamp(hit.x+dx,rx,w-rx),y=clamp(hit.y+dy,17,h-17);
   position(label,x,y,w,h,hit);
   leader.hidden=label.hidden;
   const endX=x+Math.sign(hit.x-x)*Math.min(rx*.62,Math.abs(hit.x-x));
   const endY=y+Math.sign(hit.y-y)*12;
   const stroke=leader.querySelector('path');
   stroke.setAttribute('d',`M${hit.x} ${hit.y} L${(hit.x+endX)/2} ${endY} H${endX}`);
   const dot=leader.querySelector('circle');
   dot.setAttribute('cx',hit.x);dot.setAttribute('cy',hit.y);
  }
  function position(button,x,y,w,h,hit={x,y}){
   button.hidden=hit.x<6||hit.x>w-6||hit.y<6||hit.y>h-6;
   button.style.left=x+'px';
   button.style.top=y+'px';
  }
  function color(weight){
   return weight===0?'#687a72':weight<0?'#e49573':'#a9efcf';
  }
  function digitalLabels(){
   const weights=config.weights();
   const facing=Math.cos(view.yaw)*Math.cos(view.pitch);
   const visible=Math.min(1,Math.abs(facing)*2.5);
   function glyph([x,y,z],offset,label,size,serif=false){
    const p=project([x,y,z+Math.sign(facing)*offset]);
    fx.font=(serif?'400 ':'600 ')+clamp(p.scale*size,9,90)+'px '+(serif?'Georgia':'system-ui');
    fx.fillText(label,p.x,p.y+.5);
   }
   fx.save();
   fx.globalAlpha=visible;
   fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle='#f7f9ff';
   weightsAt.forEach((point,i)=>{
    glyph(digitalInputs[i].points[0],.075,letters[i],.22);
    glyph(point,.14,'×'+weights[i],.29);
   });
   glyph(sum,.19,'Σ',.72,true);
   glyph(activation,.23,'φ',.73,true);
   glyph(outPoint,.15,String(Lab.neuron(weights,signals)),.34);
   fx.restore();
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
  function wholeCellFlash(intensity){
   if(!flashPaint||intensity<=0)return;
   if(!flashReady){
    volume.render(bioCamera,true);
    cacheFlash();
    volume.render(bioCamera,false);
    flashReady=true;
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
     config.onFire();
     return false;
    }
   }
   axonWave(trunk,t/branchStart);
   receivers.forEach(({branch,terminal,body,contact},i)=>{
    const progress=(t-branchStart)/(synapseStart-branchStart);
    axonWave(branch,progress);
    axonWave(terminal,(progress-.78)*branch.total/terminal.total);
    if(t>=synapseStart&&t<receiverStart)halo(fx,project(contact),14,'#f2c58389');
    if(t>=receiverStart-95&&t<receiverStart+195)halo(fx,project(body),25,i?'#f0ab6b39':'#fbda9eb6');
   });
   axonWave(receivers[0].output,(t-receiverStart)/receiverTravel);
   return true;
  }
  function animate(now){
   cancelAnimationFrame(frame);
   frame=0;
   if(!project)return;
   fx.clearRect(0,0,viewport.clientWidth,viewport.clientHeight);
   if(!bio)digitalLabels();
   if(motion.matches){
    if(bio&&Number.isFinite(spike)){
     for(const {body,contact} of receivers){
      halo(fx,project(contact),13,'#f2c58398');halo(fx,project(body),14,'#f5c58d50');
     }
     halo(fx,project(receivers[0].output.points.at(-1)),15,'#fbe0adab');
     release(spike+duration+1);
    }else if(bio&&pulses.length){
     halo(fx,project(pulses.at(-1).tip.point),12,'#de9d63a2');
    }else if(!bio&&Number.isFinite(begin)){
     halo(fx,project(digitalOutput.points.at(-1)),14,'#a9efcfa8');
     root.dataset.flow='output';
    }
    return;
   }
   let keep=false;
   if(bio){
    const charge=Lab.synapticLevel(level,now-lastInput);
    meter.value=charge;
    pulses=pulses.filter(p=>now-p.time<=225);
    for(const {tip,time} of pulses){
     const t=now-time;
     if(t<150)halo(fx,project(tip.point),15,'#de9d6390');
     pulse(tip.path,t/225,'#d79865');
    }
    if(Number.isFinite(spike))keep=release(now)||now<spike;
    keep=keep||pulses.length>0||charge>.004;
   }else if(now-begin<1260){
    const t=now-begin, weights=config.weights();
    const phase=t>=820?'output':t>=580?'activation':t>=450?'sum':'inputs';
    if(root.dataset.flow!==phase)root.dataset.flow=phase;
    digitalInputs.forEach((path,i)=>{
     if(weights[i]!==0)pulse(path,(t-i*35)/415,color(weights[i]));
    });
    if(t>=450&&t<=680)halo(fx,project(sum),34,'#dbc3ffaa');
    pulse(transfer,(t-565)/255,'#e1ccff');
    if(t>=765&&t<=980)halo(fx,project(activation),32,'#dbc3ffaa');
    pulse(digitalOutput,(t-820)/410,'#c1ffde');
    keep=true;
   }else if(Number.isFinite(begin)){
    root.dataset.flow='complete';
   }
   if(keep)frame=requestAnimationFrame(animate);
  }
  function stimulate(tip){
   const now=performance.now();
   if(now<spike+duration)return;
   if(tip.pin>=0)selected=tip.pin;
   const response=Lab.stimulate(level,now-lastInput,tip.gain);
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
  function send(){
   status.textContent='Kimenet · '+Lab.neuron(config.weights(),signals);
   geometry(true);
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
   label.textContent=part.name;
   partInfo.hidden=false;
   partInfo.querySelector('h3').textContent=part.name;
   partInfo.querySelector('p').textContent=part.description;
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
   if(e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,move:false};
   face.setPointerCapture(e.pointerId);
  },options);
  face.addEventListener('pointermove',e=>{
   if(!drag){
    const point=pointer(e);
    const part=bio&&project&&nearest(point,Object.values(anatomyLabels).map(part=>project(part.point)),20);
    face.classList.toggle('has-target',Boolean(part||nearest(point,targets,18)));
    return;
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>5)drag.move=true;
   if(!drag.move)return;
   const yaw=drag.yaw+dx*.009;
   view.yaw=yaw%(2*Math.PI);
   view.pitch=clamp(drag.pitch+dy*.009,-1.05,1.05);
   geometry();
  },options);
  face.addEventListener('pointerup',e=>{
   if(!drag)return;
   const moved=drag.move;drag=null;
   if(moved||!project)return;
   const point=pointer(e),hit=nearest(point,targets,bio?13:24);
   if(bio){
    const body=volume.pick(point,project);
    const tipVisible=hit&&body?.part!=='nucleus'&&
     (!body||body.part==='dendrite'||hit.z>project(body.anchor).z-.04);
    if(tipVisible)stimulate(hit.tip);
    else if(body)showPart(body.part,body.anchor);
   }else if(hit)send();
  },options);
  face.addEventListener('pointercancel',()=>{drag=null},options);
  viewport.addEventListener('wheel',e=>{
   if(!e.shiftKey)return;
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
    if(bio)stimulate(featured[e.key==='Enter'?selected:Number(e.key)-1]);else send();
   }else if(bio&&(e.key==='PageUp'||e.key==='PageDown')){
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
   if(control.hasAttribute('data-send-neuron'))send();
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
  function restore(from,progress){
   if(!from)return;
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
  active.set(kind,{root,send,pose,restore,dispose(){resize.disconnect();listeners.abort();cancelAnimationFrame(frame);volume.dispose();}});
  geometry();
 }

 return {
  mount,signals,
  bioPose(){return active.get('bio')?.pose();},
  restoreBio(from,progress){active.get('bio')?.restore(from,progress);},
  refreshDigital(){active.get('digital')?.send();}
 };
})();
