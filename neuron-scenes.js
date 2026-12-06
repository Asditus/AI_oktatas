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
 const nucleus=[soma[0]-.07,.05,.33];
 const split=[3.05,.05,-.13];
 const trunk=route([[.21,-.08,.04],[.76,-.22,.06],[1.37,-.3,-.08],[2.25,.04,.05],split]);
 const receivers=[1,-1].map((side,i)=>{
  const body=[5.55,side*1.41,i*.3-.16];
  const contact=[body[0]-.61,body[1]-.14,body[2]+.09];
  const dendrites=[[.72,-.44],[.50,.5],[-.60,.31],[-.52,-.30]].flatMap(([dy,dz])=>{
   const root=[body[0]-.1,body[1]+dy*.25,body[2]+dz*.25];
   const tip=[body[0]-.48,body[1]+dy,body[2]+dz];
   return [route([body,root,tip]),route([root,[tip[0]-.3,tip[1]-dy*.28,tip[2]-.15]])];
  });
  return {body,contact,
   dendrites:[route([contact,[body[0]-.25,body[1]-.08,body[2]],body]),...dendrites],
   branch:route([split,[3.57,side*.4,-.17],[4.12,side*.97,body[2]],[contact[0]-.14,contact[1]-.03,contact[2]]]),
   output:route([body,[5.86,body[1]-.1,body[2]],[6.23,body[1]+.18,body[2]-.08],[6.5,body[1]+.1,body[2]-.15]])};
 });
 const sheaths=[[.17,.30],[.34,.47],[.51,.64],[.68,.81]].map(([start,end])=>({
  points:Array.from({length:13},(_,i)=>at(trunk,start+(end-start)*i/12))
 }));
 const anatomyLabels={
  dendrite:{point:at(featured[1].path,.5),offset:[-70,-36]},
  soma:{point:[soma[0]+.13,-.25,.25],offset:[-48,65]},
  nucleus:{point:nucleus,offset:[40,-106]},
  axon:{point:at(trunk,.92),offset:[17,-54]},
  myelin:{point:at(trunk,.57),offset:[-22,53]},
  node:{point:at(trunk,.66),offset:[48,97]},
  synapse:{point:mix(receivers[0].branch.points.at(-1),receivers[0].contact,.5),offset:[-19,-50]}
 };
 const digitalInputs=letters.map((_,i)=>route([[-3.9,1.68-i*.84,.48-i*.18],[-2.65,1.68-i*.84,.28-i*.14],
  [-1.25,1.35-i*.675,.08-i*.08],[-.47,1.1-i*.55,0],[0,0,.03]]));
 const digitalOutput=route([[.49,0,.07],[1.31,0,.07],[2.4,.08,.19],[3.91,.08,.19]]);

 function mount(root,kind,config){
  const old=active.get(kind);
  if(old?.root===root)return;
  old?.dispose();
  active.delete(kind);
  if(!root)return;
  const bio=kind==='bio';
  const face=root.querySelector('.neuron-geometry');
  const overlay=root.querySelector('.neuron-effects');
  const draw=face.getContext('2d'),fx=overlay.getContext('2d');
  if(!draw||!fx)return;
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const viewport=root.querySelector('.neuron-viewport');
  const status=root.querySelector('.neuron-status');
  const meter=root.querySelector('progress');
  const view={...orbit};
  const flashMask=bio?document.createElement('canvas'):null;
  const flashPaint=flashMask?.getContext('2d');
  const pins=[...root.querySelectorAll('.bio-tip')];
  const labels=[...root.querySelectorAll('.bio-callout')];
  const partInfo=root.querySelector('.neuron-part-info');
  let frame=0,project,targets=[],drag=null,selected=0,lastInput=0,level=0,begin=-Infinity;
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
  function sphere(p,size,lobes=false){
   const r=size*p.scale;
   const glow=draw.createRadialGradient(p.x-r*.34,p.y-r*.45,r*.04,p.x,p.y,r*1.09);
   glow.addColorStop(0,'#ffdeae');glow.addColorStop(.39,'#dea982');
   glow.addColorStop(.78,'#965e55');glow.addColorStop(1,'#56363a');
   draw.beginPath();
   if(lobes){
    for(let i=0;i<=96;i++){
     const a=i/96*2*Math.PI;
     const shell=1+.09*Math.sin(3*a+.3)+.045*Math.cos(5*a-.7)+.035*Math.sin(7*a+.2);
     const x=p.x+Math.cos(a)*r*1.13*shell,y=p.y+Math.sin(a)*r*.9*shell;
     if(i)draw.lineTo(x,y);
     else draw.moveTo(x,y);
    }
    draw.closePath();
   }else draw.ellipse(p.x,p.y,r*1.07,r*.86,.28,0,Math.PI*2);
   draw.fillStyle=glow;draw.fill();
   draw.strokeStyle='#e6b79285';draw.lineWidth=1;draw.stroke();
   if(lobes){
    draw.save();
    draw.clip();
    halo(draw,{x:p.x+r*.43,y:p.y-r*.15},r*.85,'#d099b142');
    halo(draw,{x:p.x-r*.3,y:p.y-r*.39},r*.63,'#ffe4b693');
    draw.restore();
   }
  }
  function wire(path,color,width){
   line(draw,path.points.map(project),color,width);
  }
  function terminal(point,label,color){
   const p=project(point);
   halo(draw,p,20,color+'29');
   draw.beginPath();draw.arc(p.x,p.y,10.5,0,2*Math.PI);
   draw.fillStyle='#122520';draw.fill();
   draw.strokeStyle=color;draw.lineWidth=1.2;draw.stroke();
   draw.fillStyle='#f6f7ed';draw.font='600 10px system-ui';draw.textAlign='center';draw.textBaseline='middle';
   draw.fillText(label,p.x,p.y+.5);
   return p;
  }
  function geometry(){
   const w=viewport.clientWidth,h=viewport.clientHeight;
   if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio,1.75);
   for(const canvas of [face,overlay]){
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   }
   for(const ctx of [draw,fx]){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';
   }
   const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch);
   const scale=Math.min(w/(bio?10.35:10.1),h/(bio?5.25:4.7))*view.zoom;
   root.dataset.zoom=view.zoom.toFixed(2);
   project=([x,y,z])=>{
    if(bio)x-=2.2;
    const horizontal=x*cy+z*sy;
    const back=z*cy-x*sy;
    const vertical=y*cx-back*sx;
    const depth=y*sx+back*cx;
    const p=17/(17-depth);
    return {x:w/2+view.panX+horizontal*scale*p,y:h/2+view.panY-vertical*scale*p,z:depth,scale:scale*p};
   };
   draw.clearRect(0,0,w,h);
   if(bio)biological(scale,w,h);
   else digital(scale);
   animate(performance.now());
  }
  function biological(scale,w,h){
   const tree=edges.map(edge=>({...edge,from:project(edge.from),to:project(edge.to)}))
    .sort((a,b)=>a.to.z-b.to.z);
   for(const {from,to,r,type,root} of tree){
    const width=Math.max(.56,(root?Math.max(r,.115):r)*to.scale*1.95);
    line(draw,[from,to],'#804755',width+Math.min(width*.52,1.2));
    line(draw,[from,to],type===4?'#ce907f':'#bd7f78',width);
    if(width>1.45){
     const reflected=p=>({x:p.x-width*.15,y:p.y-width*.22});
     line(draw,[reflected(from),reflected(to)],'#fed9b479',width*.31);
    }
   }
   for(const [i,path] of [trunk,...receivers.map(r=>r.branch)].entries()){
    const width=Math.max(2.1,scale*(i?.075:.097));
    wire(path,'#865765',width+1.6);
    wire(path,'#cf8979',width);
    wire(path,'#f2cdb390',Math.max(.65,width*.37));
   }
   for(const sheath of sheaths){
    const width=Math.max(3,scale*.175);
    wire(sheath,'#875567',width+1.5);
    wire(sheath,'#c28798',width);
    const reflected=sheath.points.map(p=>{const dot=project(p);return {x:dot.x,y:dot.y-width*.19};});
    line(draw,reflected,'#fbd4c799',width*.30);
   }
   sphere(project(soma),.47,true);
   const core=project(nucleus);
   const r=.155*core.scale;
   const gradient=draw.createRadialGradient(core.x-r*.23,core.y-r*.35,0,core.x,core.y,r);
   gradient.addColorStop(0,'#eabdbe');gradient.addColorStop(.64,'#ac666f');gradient.addColorStop(1,'#79465b');
   draw.beginPath();draw.arc(core.x,core.y,r,0,Math.PI*2);
   draw.fillStyle=gradient;draw.fill();draw.strokeStyle='#f9c8b07e';draw.lineWidth=1;draw.stroke();
   draw.beginPath();draw.arc(core.x+r*.16,core.y+r*.08,r*.24,0,Math.PI*2);
   draw.fillStyle='#653958';draw.fill();
   for(const {branch} of receivers){
    const endpoint=project(branch.points.at(-1));
    draw.beginPath();draw.arc(endpoint.x,endpoint.y,Math.max(1.6,scale*.043),0,Math.PI*2);
    draw.fillStyle='#edbc9e';draw.fill();
   }
   cacheFlash();
   draw.save();draw.globalAlpha=.42;
   receivers.forEach(({body,dendrites,output},i)=>{
    for(const dendrite of dendrites)wire(dendrite,'#ba8e779f',Math.max(.8,scale*.037));
    wire(output,'#b995759a',Math.max(1.2,scale*.035));
    sphere(project(body),i?.23:.27);
   });
   draw.restore();
   targets=contacts.map(tip=>({tip,...project(tip.point)}));
   placeAnnotations(w,h);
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
   const ink=getComputedStyle(root).getPropertyValue('--neuron-line');
   const occupied=[];
   for(const [i,pin] of pins.entries()){
    const hit=project(featured[i].point);
    position(pin,hit.x,hit.y,w,h);
    if(!pin.hidden)occupied.push({x:hit.x,y:hit.y,rx:14,ry:14});
   }
   if(w<555)return;
   for(const button of labels){
    const {point,offset}=anatomyLabels[button.dataset.neuronPart];
    const hit=project(point);
    const rx=button.offsetWidth/2||36,ry=15;
    const [dx,dy]=offset;
    const shifts=[[0,0],[0,30*Math.sign(dy)],[44,0],[-44,0],[0,58*Math.sign(dy)],[44,-27],[-44,27]];
    const placements=shifts.map(([x,y])=>({
     x:clamp(hit.x+dx+x,rx+3,w-rx-3),y:clamp(hit.y+dy+y,19,h-19),rx,ry
    }));
    const label=placements.find(p=>occupied.every(q=>
     Math.abs(p.x-q.x)>p.rx+q.rx+6||Math.abs(p.y-q.y)>p.ry+q.ry+6
    ))||placements[0];
    position(button,label.x,label.y,w,h,hit);
    if(button.hidden)continue;
    occupied.push(label);
    const dyToHit=hit.y-label.y,dxToHit=hit.x-label.x;
    const edge=1/Math.max(1,Math.abs(dxToHit)/rx,Math.abs(dyToHit)/ry);
    line(draw,[hit,{x:label.x+dxToHit*edge,y:label.y+dyToHit*edge}],ink,1);
   }
  }
  function position(button,x,y,w,h,hit={x,y}){
   button.hidden=hit.x<6||hit.x>w-6||hit.y<6||hit.y>h-6;
   button.style.left=x+'px';
   button.style.top=y+'px';
  }
  function color(weight){
   return weight===0?'#687a72':weight<0?'#e49573':'#a9efcf';
  }
  function digital(scale){
   const weights=config.weights();
   digitalInputs.forEach((path,i)=>{
    const weight=weights[i];
    wire(path,'#294a3e',Math.max(2.2,scale*.095));
    wire(path,color(weight),Math.max(1,Math.abs(weight)*1.25));
   });
   wire(digitalOutput,'#3b7260',Math.max(3,scale*.11));
   wire(digitalOutput,'#a8e9c9',Math.max(1,scale*.03));
   const center=project([0,0,0]);
   halo(draw,center,70,'#61c4a528');
   function ring(r,z,color,width){
    const pts=Array.from({length:45},(_,i)=>{
     const a=i/44*Math.PI*2;
     return project([Math.cos(a)*r,Math.sin(a)*r,z]);
    });
    line(draw,pts,color,width);
   }
   for(const z of [-.26,0,.26])ring(.69,z,'#518676',1.8);
   ring(.54,.24,'#c7fae3',1.5);
   ring(.38,.28,'#5baf92',1.2);
   const label=project([0,0,.32]);
   draw.font='400 '+Math.max(17,scale*.48)+'px Georgia';
   draw.textAlign='center';draw.textBaseline='middle';draw.fillStyle='#e3f5e9';
   draw.fillText('Σ',label.x,label.y);
   targets=digitalInputs.map((path,i)=>terminal(path.points[0],letters[i],color(weights[i])));
   terminal(digitalOutput.points.at(-1),String(Lab.neuron(weights,signals)),'#afe8d0');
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
   receivers.forEach(({branch,body,contact},i)=>{
    axonWave(branch,(t-branchStart)/(synapseStart-branchStart));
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
   }else if(now-begin<1120){
    const t=now-begin, weights=config.weights();
    root.dataset.flow=t>=575?'output':t>=450?'sum':'inputs';
    digitalInputs.forEach((path,i)=>{
     if(weights[i]!==0)pulse(path,(t-i*35)/415,color(weights[i]));
    });
    if(t>=450&&t<=730)halo(fx,project([0,0,.31]),32,'#d1ffeca2');
    pulse(digitalOutput,(t-575)/500,'#c1ffde');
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
   begin=performance.now();
   status.textContent='Kimenet · '+Lab.neuron(config.weights(),signals);
   geometry();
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
  function inspect(point){
   const hits=Object.entries(anatomyLabels).map(([id,{point}])=>({id,...project(point)}));
   const named=nearest(point,hits,20);
   if(named)return named.id;
   if(nearest(point,trunk.points.map(project),10))return 'axon';
   if(nearest(point,edges.map(edge=>project(edge.to)),9))return 'dendrite';
   return '';
  }
  function showPart(id){
   const part=parts.find(part=>part.id===id);
   if(!part)return;
   partInfo.hidden=false;
   partInfo.querySelector('h3').textContent=part.name;
   partInfo.querySelector('p').textContent=part.description;
   for(const item of root.querySelectorAll('[data-neuron-part]')){
    item.setAttribute('aria-pressed',String(item.dataset.neuronPart===id));
   }
  }
  function zoomBy(factor,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
   const next=clamp(view.zoom*factor,.72,bio?4:2.25);
   const ratio=next/view.zoom;
   if(next<=1)view.panX=view.panY=0;
   else{
    const dx=x-viewport.clientWidth/2,dy=y-viewport.clientHeight/2;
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
   view.yaw=clamp(drag.yaw+dx*.009,-2,2);
   view.pitch=clamp(drag.pitch+dy*.009,-1.05,1.05);
   geometry();
  },options);
  face.addEventListener('pointerup',e=>{
   if(!drag)return;
   const moved=drag.move;drag=null;
   if(moved||!project)return;
   const point=pointer(e),hit=nearest(point,targets,bio?13:24);
   if(bio){
    if(hit)stimulate(hit.tip);
    else showPart(inspect(point));
   }else if(hit)send();
  },options);
  face.addEventListener('pointercancel',()=>{drag=null},options);
  if(bio)viewport.addEventListener('wheel',e=>{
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
    view.yaw=clamp(view.yaw+yaw,-2,2);view.pitch=clamp(view.pitch+pitch,-1.05,1.05);
    if(zoom)zoomBy((view.zoom+zoom)/view.zoom);
    else geometry();
   }else if(e.key==='Enter'||/^([1-5])$/.test(e.key)){
    e.preventDefault();
    if(bio)stimulate(featured[e.key==='Enter'?selected:Number(e.key)-1]);else send();
   }
  },options);
  root.addEventListener('click',e=>{
   const control=e.target.closest('button');
   if(!control)return;
   if(control.hasAttribute('data-contact'))stimulate(featured[Number(control.dataset.contact)]);
   if(control.hasAttribute('data-neuron-part'))showPart(control.dataset.neuronPart);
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
  active.set(kind,{root,send,dispose(){resize.disconnect();listeners.abort();cancelAnimationFrame(frame);}});
  geometry();
 }

 return {mount,signals,refreshDigital(){active.get('digital')?.send();}};
})();
