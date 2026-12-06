'use strict';

const NeuronDiagram=(()=>{
 const letters=['A','B','C','D','E'];
 const rows=[7,28.5,50,71.5,93];
 const columns=[29,50,72];
 const center=rows.length+2;
 const inputX=9,weightX=27,sumX=45,gateX=62,gainX=78,outputX=93;
 const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 const clamp=v=>limit(v,0,1);
 const ease=t=>t*t*(3-2*t);
 const mix=(a,b,t)=>a+(b-a)*t;
 const position=(x,y)=>`--x:${x}%;--y:${y}%`;
 const path=(d,attrs='')=>`<path d="${d}" ${attrs}/>`;
 const line=([x,y],[a,b])=>`M${x} ${y}L${a} ${b}`;
 const svg=body=>`<svg class="diagram-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
 const value=(field,index=0)=>`<output data-value="${field}-${index}" aria-live="off"></output>`;
 const label=(title,x)=>`<span class="diagram-label" style="${position(x,0)}">${title}</span>`;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');

 function stepper(field,index,x,y,name,prefix='',letter=''){
  const key=field+'-'+index;
  const step=(delta,action)=>`<button type="button" class="diagram-step" data-step="${field}"
    data-index="${index}" data-delta="${delta}" aria-label="${name} ${action}"
    aria-describedby="value-${key}"><span aria-hidden="true"></span></button>`;
  return `<div class="diagram-stepper ${field==='inputs'||field==='networkInputs'?'input-stepper':''}"
    style="${position(x,y)}">
    ${step(1,'növelése')}<div class="diagram-number" id="value-${key}">${letter?`<small>${letter}</small>`:''}
     ${prefix}${value(field,index)}</div>${step(-1,'csökkentése')}
   </div>`;
 }
 function markup(){
  const inputWires=rows.map((y,i)=>path(
   `M${inputX} ${y}H${weightX}C${weightX+7} ${y} ${sumX-6} 50 ${sumX} 50`,
   `data-term="${i}" pathLength="100"`)).join('');
  const middleWires=[[sumX,gateX],[gateX,gainX],[gainX,outputX]]
   .map(([from,to],i)=>path(line([from,50],[to,50]),`data-stage-wire="${i}" pathLength="100"`)).join('');
  const port=(x,y)=>path(line([x-8,y],[x,y])+`m-1.6 -1.5L${x} ${y}l-1.6 1.5`);
  const ports=rows.map((_,i)=>port(27,33+i*8.5)).join('')+port(81,50);
  const networkPorts=rows.map(y=>path(line([inputX,y],[23,y]))+path(line([79,y],[outputX,y]))).join('');
  const nodes=columns.flatMap(x=>rows.map(y=>[x,y]));
  const connections=rows.flatMap((_,i)=>rows.map((__,j)=>['input',i,j]));
  for(let layer=0;layer<2;layer++){
   for(let i=0;i<5;i++)for(let j=0;j<5;j++)connections.push(['dense',layer*5+i,(layer+1)*5+j]);
  }
  const wires=connections.map(([kind,from,to])=>path('',`data-wire="${kind}" data-from="${from}" data-to="${to}"`))
   .concat(rows.map((_,i)=>path('',`data-wire="result" data-from="${10+i}" data-to="${i}"`))).join('');
  return `<div class="diagram-viewport" tabindex="0" role="group"
   aria-label="Forgatható számítási ábra. A nyílbillentyűk forgatnak, a plusz és mínusz nagyít és kicsinyít. A Home visszaállítja a nézetet.">
   <div class="diagram-frame"><div class="diagram-model">
    <div class="diagram-detail">
     ${svg(inputWires+middleWires)}
     ${label('Bemenet',inputX)}${label('Súly',weightX)}${label('Kimenet',outputX)}
     ${rows.map((y,i)=>stepper('inputs',i,inputX,y,letters[i]+' bemenet','',letters[i])).join('')}
     ${rows.map((y,i)=>stepper('w',i,weightX,y,letters[i]+' súly','×')).join('')}
     <div class="diagram-sum" style="${position(sumX,50)}" aria-label="Súlyozott összeg">
      <span aria-hidden="true">+</span>${value('sum')}</div>
     ${stepper('threshold',0,gateX,50,'Küszöb','≥')}
     ${stepper('gain',0,gainX,50,'Kimeneti szorzó','×')}
     <div class="diagram-gate-value" style="${position((gateX+gainX)/2,57)}" aria-label="A küszöbjel">${value('gate')}</div>
     <div class="diagram-result" id="neuron-output" style="${position(outputX,50)}" role="status" aria-label="Kimenet"></div>
    </div>
    <div class="diagram-ports" aria-hidden="true">${svg(ports)}</div>
    <div class="diagram-network" aria-hidden="true">
     ${svg(wires)}${nodes.map((_,i)=>i===center?'':`<span class="network-disc" data-disc="${i}"></span>`).join('')}
     ${columns.map((x,i)=>label((i+1)+'. réteg',x)).join('')}
    </div>
    <div class="diagram-core" aria-hidden="true"><span>Digitális<br>neuron</span></div>
    <div class="diagram-network-box" aria-hidden="true">
     ${svg(networkPorts)}<div class="diagram-box-face">3 teljesen<br>összekapcsolt réteg</div>
    </div>
    <div class="diagram-network-io" role="group" aria-label="A háló bemenetei és kimenetei">
     ${label('Bemenet',inputX)}${label('Kimenet',outputX)}
     ${rows.map((y,i)=>stepper('networkInputs',i,inputX,y,letters[i]+' hálózati bemenet','',letters[i])).join('')}
     ${rows.map((y,i)=>`<div class="diagram-result" style="${position(outputX,y)}"
      aria-label="${i+1}. kimenet">${value('networkOutput',i)}</div>`).join('')}
    </div>
   </div></div>
  </div>
  <div class="diagram-toolbar">
   <button type="button" data-send-neuron>Jel indítása</button>
   <div class="neuron-camera">
    <button type="button" data-diagram-camera="-1" aria-label="Ábra kicsinyítése">−</button>
    <button type="button" data-diagram-camera="1" aria-label="Ábra nagyítása">+</button>
    <button type="button" data-diagram-camera="home" aria-label="Ábra alapnézete">↺</button>
   </div>
  </div>`;
 }

 function mount(root,onStep,options){
  const find=s=>root.querySelector(s);
  const viewport=find('.diagram-viewport');
  const model=find('.diagram-model');
  const detail=find('.diagram-detail');
  const ports=find('.diagram-ports');
  const network=find('.diagram-network');
  const core=find('.diagram-core');
  const box=find('.diagram-network-box');
  const io=find('.diagram-network-io');
  const toolbar=find('.diagram-toolbar');
  const send=find('[data-send-neuron]');
  const discs=[...root.querySelectorAll('[data-disc]')];
  const wires=[...root.querySelectorAll('[data-wire]')];
  const terms=[...root.querySelectorAll('[data-term]')];
  const circuitWires=[...root.querySelectorAll('[data-stage-wire]')];
  const home={yaw:0,pitch:0,zoom:1};
  const view={...home};
  let drag=null,gate=0;

  function drawView(){
   model.style.transform=`perspective(1050px) rotateY(${view.yaw}deg) rotateX(${view.pitch}deg) scale(${view.zoom})`;
   root.dataset.zoom=view.zoom.toFixed(2);
  }
  function restore(from=home,progress=1){
   drag=null;
   view.yaw=mix(from.yaw,home.yaw,progress);
   view.pitch=mix(from.pitch,home.pitch,progress);
   view.zoom=from.zoom**(1-progress);
   drawView();
  }
  function changeView(yaw,pitch,zoom){
   view.yaw=limit(yaw,-54,54);
   view.pitch=limit(pitch,-44,44);
   view.zoom=limit(zoom,.65,1.9);
   drawView();
  }
  viewport.addEventListener('pointerdown',e=>{
   if(root.inert||e.button!==0||e.target.closest('button'))return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
   viewport.focus({preventScroll:true});
   viewport.setPointerCapture(e.pointerId);
  },options);
  viewport.addEventListener('pointermove',e=>{
   if(!drag||root.inert)return;
   changeView(drag.yaw+(e.clientX-drag.x)*.27,drag.pitch-(e.clientY-drag.y)*.27,view.zoom);
  },options);
  for(const end of ['pointerup','pointercancel','lostpointercapture']){
   viewport.addEventListener(end,()=>{drag=null},options);
  }
  viewport.addEventListener('wheel',e=>{
   if(root.inert||!e.shiftKey)return;
   e.preventDefault();
   const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*viewport.clientHeight:e.deltaY;
   changeView(view.yaw,view.pitch,view.zoom*Math.exp(limit(-delta*.004,-.5,.5)));
  },{...options,passive:false});
  viewport.addEventListener('keydown',e=>{
   if(e.target!==viewport||root.inert)return;
   const yaw={ArrowLeft:-7,ArrowRight:7}[e.key]||0;
   const pitch={ArrowDown:7,ArrowUp:-7}[e.key]||0;
   const zoom={'+':.15,'-':-.15}[e.key]||0;
   if(e.key==='Home')restore();
   else if(yaw||pitch||zoom)changeView(view.yaw+yaw,view.pitch+pitch,view.zoom+zoom);
   else if(e.key==='Enter'&&!send.hidden)signal();
   else return;
   e.preventDefault();
  },options);
  root.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button||root.inert)return;
   const {step,index,delta,diagramCamera}=button.dataset;
   if(step){
    if(onStep(step,Number(index),Number(delta))&&step!=='networkInputs')signal();
   }else if(diagramCamera==='home')restore();
   else if(diagramCamera)changeView(view.yaw,view.pitch,view.zoom+Number(diagramCamera)*.15);
   else if(button===send)signal();
  },options);

  function signal(){
   if(reduced.matches)return;
   [...terms,...circuitWires].forEach(wire=>wire.getAnimations().forEach(animation=>animation.cancel()));
   function pulse(wire,delay){
    wire.animate([{strokeDasharray:'12 100',strokeDashoffset:12,strokeWidth:3,opacity:1},
      {strokeDasharray:'12 100',strokeDashoffset:-100,strokeWidth:3,opacity:1}],{duration:370,delay});
   }
   terms.forEach((wire,i)=>{if(wire.dataset.sign!=='zero')pulse(wire,i*24);});
   circuitWires.forEach((wire,i)=>{if(gate||i===0)pulse(wire,395+i*180);});
  }

  function values(state){
   function show(field,array){
    array.forEach((number,i)=>{find(`[data-value="${field}-${i}"]`).value=number;});
   }
   const result=Lab.thresholdNeuron(state.w,state.inputs,state.threshold,state.gain);
   const networkInputs=state.networkInputs??state.inputs;
   const netValues=Lab.denseNetwork(networkInputs,state.configured).flat();
   gate=result.gate;
   show('inputs',state.inputs);
   show('w',state.w);
   show('threshold',[state.threshold]);
   show('gain',[state.gain]);
   show('sum',[result.sum]);
   show('gate',[gate]);
   show('networkInputs',networkInputs);
   show('networkOutput',netValues.slice(-5));
   find('#neuron-output').textContent=result.output;
   detail.dataset.firing=String(gate);
   terms.forEach((wire,i)=>{
    const product=state.inputs[i]*state.w[i];
    wire.dataset.sign=product===0?'zero':product<0?'negative':'positive';
   });
   for(const disc of discs)disc.dataset.active=String(netValues[Number(disc.dataset.disc)]!==0);
   core.dataset.active=String(netValues[center]!==0);
  }

  function paint(progress){
   const enter=clamp(progress);
   const collapse=clamp(progress-1);
   const assemble=clamp(progress-2);
   const disc=ease(clamp(assemble/.40));
   const spread=ease(clamp((assemble-.50)/.50));
   const fold=clamp(progress-3);
   const real=clamp(progress-4);
   root.style.opacity=enter*(1-ease(clamp((real-.32)/.68)));
   root.style.visibility=progress>0&&real<1?'visible':'hidden';
   detail.style.opacity=1-ease(clamp(collapse/.78));
   detail.style.scale=String(mix(1,.34,collapse));
   const coreFade=ease(clamp((collapse-.16)/.64))*(1-fold);
   core.style.opacity=coreFade;
   core.style.width=`calc(${mix(46,0,disc)}% + ${disc} * var(--disc-size))`;
   core.style.height=`calc(${mix(51,0,disc)}% + ${disc} * var(--disc-size))`;
   core.style.borderRadius=`${mix(5,50,disc)}%`;
   core.style.scale=String(mix(.68,1,collapse));
   core.firstElementChild.style.opacity=1-ease(clamp(disc/.56));
   ports.style.opacity=coreFade*(1-disc);
   ports.style.scale=String(mix(1,.30,disc));
   network.style.opacity=spread*(1-fold);
   io.style.opacity=spread*(1-real);
   box.style.opacity=fold*(1-ease(clamp((real-.18)/.68)));
   box.style.scale=String(mix(.80,1,fold)*(1-.55*real));

   if(spread===0||fold===1)return;
   const moving=columns.flatMap((x,layer)=>rows.map((y,index)=>{
    const startX=layer===0?-12:layer===2?112:50;
    const startY=layer===1?(index<2?-14:114):y;
    const delay=(index%3)*.10;
    const travel=ease(clamp((spread-delay)/(1-delay)));
    if(layer===1&&index===2)return [50,50];
    return [mix(mix(startX,x,travel),50,fold),mix(mix(startY,y,travel),50,fold)];
   }));
   discs.forEach(node=>{
    const [x,y]=moving[Number(node.dataset.disc)];
    node.style.left=x+'%';node.style.top=y+'%';
   });
   wires.forEach(wire=>{
    const {wire:kind,from,to}=wire.dataset;
    const start=kind==='input'?[inputX,rows[Number(from)]]:moving[Number(from)];
    const end=kind==='result'?[outputX,rows[Number(to)]]:moving[Number(to)];
    wire.setAttribute('d',line(start,end));
   });
  }
  function activate(phase){
   const digital=phase==='digital';
   const playing=phase==='network'||phase==='compact';
   root.inert=!digital&&!playing;
   detail.inert=!digital;
   io.inert=!playing;
   toolbar.hidden=root.inert;
   send.hidden=!digital;
  }
  drawView();
  return {values,paint,activate,pose:()=>({...view}),restore};
 }

 return {markup,mount};
})();
