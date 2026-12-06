'use strict';

const NeuronScenes=(()=>{
 const letters=['A','B','C','D','E'];
 const signals=[3,2,1,2,1];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const sampleDelta=(a,b)=>a.map((v,i)=>b[i]-v);
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const length=(a,b)=>Math.hypot(...sampleDelta(a,b));
 const orbit={yaw:.22,pitch:.16,zoom:1};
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
 const soma=NEURON_MORPHOLOGY[0].slice(0,3);
 const contacts=[1776,1025,724,128,1137].map((id,i)=>{
  const dendrite=[];
  for(let j=id;j>=0;j=NEURON_MORPHOLOGY[j][4])dendrite.push(NEURON_MORPHOLOGY[j].slice(0,3));
  const contact=dendrite[0];
  const from=[-5.8,1.98-i*.95,.7+i*.045];
  const terminal=[contact[0]-.13,contact[1]+.045,contact[2]+.025];
  return {from,contact,input:route([from,[-4.7,from[1]*.92,from[2]],[terminal[0]-.48,terminal[1]+.12,terminal[2]+.42],terminal]),
   dendrite:measure(dendrite)};
 });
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
  let frame=0,project,targets=[],drag=null,selected=0,lastInput=0,level=0,begin=-Infinity;
  let pulses=[],spike=-Infinity,reported=false,spikeCount=0;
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
  function sphere(p,size){
   const r=size*p.scale;
   const glow=draw.createRadialGradient(p.x-r*.34,p.y-r*.45,r*.04,p.x,p.y,r*1.09);
   glow.addColorStop(0,'#ffdeae');glow.addColorStop(.39,'#dea982');
   glow.addColorStop(.78,'#965e55');glow.addColorStop(1,'#56363a');
   draw.beginPath();
   draw.ellipse(p.x,p.y,r*1.07,r*.86,.28,0,Math.PI*2);
   draw.fillStyle=glow;draw.fill();
   draw.strokeStyle='#e6b79285';draw.lineWidth=1;draw.stroke();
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
   const scale=Math.min(w/(bio?13.9:10.1),h/(bio?5.25:4.7))*view.zoom;
   project=([x,y,z])=>{
    const horizontal=x*cy+z*sy;
    const back=z*cy-x*sy;
    const vertical=y*cx-back*sx;
    const depth=y*sx+back*cx;
    const p=17/(17-depth);
    return {x:w/2+horizontal*scale*p,y:h/2-vertical*scale*p,z:depth,scale:scale*p};
   };
   draw.clearRect(0,0,w,h);
   if(bio)biological(scale);
   else digital(scale);
   animate(performance.now());
  }
  function biological(scale){
   const projected=NEURON_MORPHOLOGY.map(p=>project(p));
   const tree=NEURON_MORPHOLOGY.map((p,i)=>({i,prev:p[4],r:p[3],type:p[5],depth:projected[i].z}));
   tree.sort((a,b)=>a.depth-b.depth);
   for(const {i,prev,r,type} of tree){
    if(prev<0||type===1)continue;
    const to=projected[i],from=projected[prev];
    line(draw,[from,to],type===4?'#d8a48bd0':'#b98479cc',Math.max(.67,r*to.scale*1.75));
   }
   contacts.forEach(({input,contact})=>{
    wire(input,'#a8cbb15c',Math.max(1.25,scale*.042));
    const p=project(contact);halo(draw,p,5,'#edd19a58');
   });
   for(const path of [trunk,...receivers.map(r=>r.branch)]){
    wire(path,'#704f42',Math.max(2.2,scale*.12));
    wire(path,'#d7aa83',Math.max(1.1,scale*.057));
   }
   sphere(project(soma),.37);
   receivers.forEach(({body,dendrites,output},i)=>{
    for(const dendrite of dendrites)wire(dendrite,'#ba8e779f',Math.max(.8,scale*.037));
    wire(output,'#b995759a',Math.max(1.2,scale*.035));
    sphere(project(body),i?.23:.27);
   });
   targets=contacts.map(({from},i)=>terminal(from,letters[i],'#d2dec4'));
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
  function release(now){
   const t=now-spike;
   if(t<0||reported)return false;
   if(t>=synapseStart){
    if(root.dataset.phase==='axon'){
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
   pulse(trunk,t/branchStart,'#f9e4ac');
   receivers.forEach(({branch,body,contact},i)=>{
    pulse(branch,(t-branchStart)/(synapseStart-branchStart),'#f9e4ac');
    if(t>=synapseStart&&t<receiverStart)halo(fx,project(contact),14,'#f2c58389');
    if(t>=receiverStart-95&&t<receiverStart+195)halo(fx,project(body),25,i?'#f0ab6b39':'#fbda9eb6');
   });
   pulse(receivers[0].output,(t-receiverStart)/receiverTravel,'#f9e4ac');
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
     release(spike+duration);
    }else if(bio&&pulses.length){
     halo(fx,project(contacts[selected].contact),12,'#f2c583a2');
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
    pulses=pulses.filter(p=>now-p.time<=510);
    for(const {i,time} of pulses){
     const t=now-time,contact=contacts[i];
     pulse(contact.input,t/228,'#def6d1');
     if(t>=228&&t<=315)halo(fx,project(contact.contact),12,'#ffdf9a97');
     pulse(contact.dendrite,(t-310)/200,'#eed3a5');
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
  function stimulate(i){
   const now=performance.now();
   if(now<spike+duration)return;
   selected=i;
   const response=Lab.stimulate(level,now-lastInput,i);
   level=response.level;
   lastInput=now;
   pulses.push({i,time:now});
   root.dataset.lastInput=letters[i];
   meter.value=level;
   if(response.fired){
    spike=now+480;reported=false;root.dataset.phase='axon';
    meter.value=1;
    status.textContent='Elérte a küszöböt. Az akciós potenciál elindul az axonon.';
   }else{
    root.dataset.phase='input';
    status.textContent=letters[i]+' jel érkezett. Próbálj rövid időn belül több jelet adni!';
   }
   animate(now);
  }
  function send(){
   begin=performance.now();
   status.textContent='Kimenet · '+Lab.neuron(config.weights(),signals);
   geometry();
  }
  function closest(event){
   const rect=face.getBoundingClientRect();
   const x=event.clientX-rect.left,y=event.clientY-rect.top;
   let best=24,result=-1;
   targets.forEach((p,i)=>{
    const d=Math.hypot(p.x-x,p.y-y);
    if(d<best){best=d;result=i;}
   });
   if(result<0&&bio&&project){
    const p=project(soma);
    if(Math.hypot(p.x-x,p.y-y)<Math.max(24,p.scale*.38))result=selected;
   }
   return result;
  }

  face.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,move:false};
   face.setPointerCapture(e.pointerId);
  },options);
  face.addEventListener('pointermove',e=>{
   if(!drag){face.classList.toggle('has-target',closest(e)>=0);return;}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>5)drag.move=true;
   if(!drag.move)return;
   view.yaw=clamp(drag.yaw+dx*.009,-2,2);
   view.pitch=clamp(drag.pitch+dy*.009,-1.05,1.05);
   geometry();
  },options);
  face.addEventListener('pointerup',e=>{
   if(!drag)return;
   const i=drag.move?-1:closest(e);drag=null;
   if(i<0)return;
   if(bio)stimulate(i);else send();
  },options);
  face.addEventListener('pointercancel',()=>{drag=null},options);
  face.addEventListener('keydown',e=>{
   const yaw={ArrowLeft:-.13,ArrowRight:.13}[e.key]||0;
   const pitch={ArrowDown:.13,ArrowUp:-.13}[e.key]||0;
   const zoom={'+':.17,'-':-.17}[e.key]||0;
   if(yaw||pitch||zoom||e.key==='Home'){
    e.preventDefault();
    if(e.key==='Home')Object.assign(view,orbit);
    view.yaw=clamp(view.yaw+yaw,-2,2);view.pitch=clamp(view.pitch+pitch,-1.05,1.05);
    view.zoom=clamp(view.zoom+zoom,.72,2.25);geometry();
   }else if(e.key==='Enter'||/^([1-5])$/.test(e.key)){
    e.preventDefault();
    if(bio)stimulate(e.key==='Enter'?selected:Number(e.key)-1);else send();
   }
  },options);
  root.addEventListener('click',e=>{
   const control=e.target.closest('button');
   if(!control)return;
   if(control.hasAttribute('data-contact'))stimulate(Number(control.dataset.contact));
   if(control.hasAttribute('data-send-neuron'))send();
   if(control.hasAttribute('data-neuron-camera')){
    const action=control.dataset.neuronCamera;
    if(action==='home')Object.assign(view,orbit);
    else view.zoom=clamp(view.zoom+Number(action)*.17,.72,2.25);
    geometry();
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
