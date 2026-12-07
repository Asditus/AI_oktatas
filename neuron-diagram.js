'use strict';

const NeuronDiagram=(()=>{
 const {clamp,ease,mix,mixPoint,turn}=NeuronProjection;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const letters=['A','B','C','D','E'];
 const inputX=-5.15,weightX=-3.25,sumX=-.85,gateX=1.28,gainX=3.12,outputX=5.21;
 const layerX=[-2.95,0,2.95];
 const home={yaw:-.22,pitch:.10,zoom:1};
 const center=[0,0,0];
 const material=(light,face,rim,shadow)=>({light,face,rim,shadow});
 const steel=material('#527d96','#193e57','#9bb9c8','#10293a');
 const brass=material('#6486a3','#305474','#c5a06a','#433a33');
 const plum=material('#98789f','#4b355d','#c9a677','#30233e');
 const mint=material('#4b9d92','#176064','#9cd1c8','#1f5256');
 const inactive=material('#8aa8b8','#4d697f','#aec2ca','#344d60');
 const dark=material('#355066','#111e2c','#7d9bac','#0c1826');
 const layersDark=[steel,plum,mint];

 const value=(field,index=0)=>`<output data-value="${field}-${index}" aria-live="off"></output>`;
 function stepper(field,index,name,prefix='',letter=''){
  const key=field+'-'+index;
  const step=(delta,action)=>`<button type="button" class="diagram-step" data-step="${field}"
    data-index="${index}" data-delta="${delta}" aria-label="${name} ${action}"
    aria-describedby="value-${key}"><span aria-hidden="true"></span></button>`;
  return `<div class="diagram-stepper" data-control="${key}">
   ${step(1,'növelése')}<div class="diagram-number" id="value-${key}">${letter?`<small>${letter}</small>`:''}
    ${prefix}${value(field,index)}</div>${step(-1,'csökkentése')}
   </div>`;
 }
 function markup(){
  return `<div class="diagram-viewport" tabindex="0" role="group"
   aria-label="Forgatható háromdimenziós ábra. A nyílbillentyűk forgatnak, a plusz és mínusz nagyít és kicsinyít. A Home visszaállítja a nézetet.">
   <canvas class="diagram-canvas" aria-hidden="true"></canvas>
   <div class="diagram-hud" aria-hidden="true">
    <span data-input-label>Bemenet</span><div data-layer-labels hidden>
     ${layerX.map((_,i)=>`<span><b>${i+1}. réteg</b><small></small></span>`).join('')}
    </div><span data-output-label>Kimenet</span>
   </div>
   <div class="diagram-detail">
    ${letters.map((letter,i)=>stepper('inputs',i,letter+' bemenet','',letter)).join('')}
    ${letters.map((letter,i)=>stepper('w',i,letter+' súly','×')).join('')}
    <div class="diagram-glyph" data-control="sum-0" aria-label="Súlyozott összeg"><span>+</span>${value('sum')}</div>
    ${stepper('threshold',0,'Küszöb','≥')}
    ${stepper('gain',0,'Kimeneti szorzó','×')}
    <div class="diagram-gate-value" data-control="gate-0" aria-label="A küszöbjel">${value('gate')}</div>
    <div class="diagram-glyph" data-control="output-0" id="neuron-output" role="status" aria-label="Kimenet"></div>
   </div>
   <div class="diagram-network-io" role="group" aria-label="A háló bemenetei és kimenetei" hidden>
    ${letters.map((letter,i)=>stepper('networkInputs',i,letter+' hálózati bemenet','',letter)).join('')}
    ${letters.map((_,i)=>`<div class="diagram-glyph" data-control="networkOutput-${i}"
     aria-label="${i+1}. kimenet">${value('networkOutput',i)}</div>`).join('')}
   </div>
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
  const renderer=NeuronProjection.mount(find('.diagram-canvas'));
  const detail=find('.diagram-detail'),io=find('.diagram-network-io');
  const hud=find('.diagram-hud'),headings=find('[data-layer-labels]');
  const toolbar=find('.diagram-toolbar'),send=find('[data-send-neuron]');
  const controls=new Map([...root.querySelectorAll('[data-control]')].map(el=>[el.dataset.control,el]));
  const readouts=new Map([...root.querySelectorAll('[data-value]')].map(el=>[el.dataset.value,el]));
  const view={...home};
  let state,result,narrowValues,wideValues,diagramMode='',timeline=0,mapping,drag;
  let frame=0,signalAt=-Infinity;

  function show(field,array){
   array.forEach((value,i)=>{readouts.get(field+'-'+i).value=value;});
  }
  function vectors(){
   const base=state.networkInputs??state.inputs;
   return [state.sideInputs[0],base,state.sideInputs[1]];
  }
  function refreshReadouts(){
   if(!state)return;
   const wide=diagramMode==='wide';
   const plane=wide?state.networkLane:1;
   show('networkInputs',vectors()[plane]);
   show('networkOutput',(wide?wideValues.at(-1).slice(plane*5,plane*5+5):narrowValues.at(-1)));
  }
  function values(next){
   state=next;
   result=Lab.thresholdNeuron(state.w,state.inputs,state.threshold,state.gain);
   narrowValues=Lab.denseNetwork(vectors()[1],state.configured);
   wideValues=Lab.denseNetwork(vectors().flat(),state.configured);
   show('inputs',state.inputs);
   show('w',state.w);
   show('threshold',[state.threshold]);
   show('gain',[state.gain]);
   show('sum',[result.sum]);
   show('gate',[result.gate]);
   find('#neuron-output').textContent=result.output;
   refreshReadouts();
   queue();
  }
  function queue(){
   if(!frame)frame=requestAnimationFrame(draw);
  }
  function locate(painter,key,point,radius,thickness=.27){
   const element=controls.get(key);
   const {x,y,size}=painter.facePoint(point,thickness);
   element.hidden=x<9||x>painter.w-9||y<16||y>painter.h-17;
   element.style.left=x+'px';element.style.top=y+'px';
   element.style.setProperty('--diameter',2*radius*size+'px');
  }
  function circuit(painter,stage,rows,colors,now){
   const enter=clamp(stage),collapse=clamp(stage-1);
   const fade=1-ease(collapse/.65);
   const data=[
    ...rows.map((y,i)=>({point:[inputX,y,0],r:.42,material:steel,key:'inputs-'+i,lines:[letters[i]+' '+state.inputs[i]],origin:mapping?.inputs[i]})),
    ...rows.map((y,i)=>({point:[weightX,y,0],r:.46,material:brass,key:'w-'+i,lines:['×'+state.w[i]],origin:mapping?.inputs[i]})),
    {point:[sumX,0,.03],r:.61,material:plum,key:'sum-0',lines:['+',result.sum],origin:mapping?.body},
    {point:[gateX,0,0],r:.49,material:plum,key:'threshold-0',lines:['≥'+state.threshold],origin:mapping?.body},
    {point:[gainX,0,0],r:.46,material:brass,key:'gain-0',lines:['×'+state.gain],origin:mapping?.output},
    {point:[outputX,0,0],r:.43,material:result.gate?mint:steel,key:'output-0',lines:[result.output],origin:mapping?.output}
   ];
   const points=data.map(({point,origin})=>{
    const unfold=ease((enter-(point[0]+5.55)/16)/.32);
    const start=origin&&enter<1?painter.unproject(origin):point;
    return mixPoint(mixPoint(start,point,unfold),center,collapse*.86);
   });
   for(let i=0;i<5;i++){
    const contribution=state.inputs[i]*state.w[i];
    const tone=contribution<0?colors.negative:contribution>0?colors.positive:colors.wire;
    const [input,weight,sum]=[points[i],points[i+5],points[10]];
    const alpha=fade*(contribution===0?.34:.91);
    painter.line([input,weight,sum],tone,alpha,1.55);
    pulse([input,weight,sum],i*32,410);
   }
   for(let i=10;i<13;i++){
    const weight=i===10||result.gate?1:.32;
    const path=[points[i],points[i+1]];
    painter.line(path,colors.wire,fade*weight,1.65);
    if(weight===1)pulse(path,420+(i-10)*180,230);
   }
   function pulse(path,delay,duration){
    const t=(now-signalAt-delay)/duration;
    if(t<0||t>1||fade<.99)return;
    const at=value=>{
     const n=clamp(value)*(path.length-1);
     const index=Math.min(path.length-2,Math.floor(n));
     return mixPoint(path[index],path[index+1],n-index);
    };
    painter.line([at(t-.12),at(t-.06),at(t)],'#71dcd6',.95,3.8);
   }
   const interactive=diagramMode==='digital'&&Math.abs(painter.facing)>.48;
   data.forEach((item,i)=>{
    const point=points[i],r=item.r*(1-.64*collapse);
    painter.slab(point,r,r,.28,item.material,fade);
    if(interactive)locate(painter,item.key,point,r,.28);
    else painter.text(point,.28,item.lines,item.lines.length>1?.21:.28,'#f8fbff',fade*ease((enter-.45)/.55));
   });
   const gate= mixPoint(points[11],points[12],.50);
   if(interactive)locate(painter,'gate-0',[gate[0],gate[1]-.66,gate[2]],.14,.02);
   detail.hidden=!interactive;
  }
  function shell(painter,t,rows,wire){
   const form=ease((t-.05)/.29),shrink=ease((t-.39)/.36);
   const radiusX=mix(.22,mix(1.63,.24,shrink),form);
   const radiusY=mix(.22,mix(1.25,.24,shrink),form);
   const height=mix(.25,.55,form)*(1-.57*shrink);
   const centerPoint=[0,0,0];
   const bright=ease((t-.12)/.17)*(1-ease((t-.58)/.21));
   const fan=ease((t-.19)/.25);
   const fanEnd=radiusX+mix(1.75,.65,shrink);
   const fork=[radiusX+mix(.68,.24,shrink),0,0];
   for(let i=0;i<5;i++){
    const y=rows[i]*.32*(1-.7*shrink);
    painter.line([[-fanEnd,y,0],[-radiusX,y,0]],wire,bright,1.4,true);
    painter.line([fork,[fanEnd,mix(0,y,fan),0]],wire,bright*fan,1.5,true);
   }
   painter.line([[radiusX,0,0],fork],wire,bright,2);
   const alpha=form*(1-ease((t-.80)/.17));
   painter.slab(centerPoint,radiusX,radiusY,height,dark,alpha,mix(13,2,shrink));
   painter.text(centerPoint,height,['Digitális','neuron'],.31,'#eef6fc',alpha*ease((radiusX-.68)/.65));
   root.dataset.fanout=String(bright*fan>.25?5:0);
  }
  function network(painter,assembly,widen,rows,colors,fade){
   const spread=ease(assembly);
   const selected=diagramMode==='wide'?state.networkLane:1;
   const wide=widen>0;
   const planeOrder=wide?[0,1,2]:[1];
   const planes=planeOrder.map(plane=>{
    const arrival=plane===1?1:ease(widen);
    const z=(plane-1)*(2.45+(1-arrival)*10.1);
    const positions=layerX.map((x,layer)=>rows.map((y,i)=>{
     const seed=layer===1&&i===2?center:
      [layer===0?-8:layer===2?8:0,layer===1?(i<2?5.8:-5.8):y,0];
     return mixPoint(seed,[x,y,z],spread);
    }));
    return {plane,arrival,positions,ins:rows.map(y=>[inputX,y,z]),outs:rows.map(y=>[outputX,y,z])};
   });
   const visibility=fade*ease(assembly/.42);
   const edgeVisibility=visibility*ease((assembly-.27)/.65);
   let links=0,inputLinks=0;
   for(const source of planes)for(const target of planes){
    const same=source.plane===target.plane;
    const touchesSelection=source.plane===selected||target.plane===selected;
    const emphasis=same?(touchesSelection?.63:.31):(touchesSelection?.16:.085);
    const strength=emphasis*edgeVisibility*Math.min(source.arrival,target.arrival)*(same?1:ease((widen-.40)/.55));
    for(let layer=0;layer<3;layer++){
     const from=layer===0?source.ins:source.positions[layer-1];
     from.forEach(a=>target.positions[layer].forEach(b=>{
      painter.line([mixPoint(a,b,.055),mixPoint(a,b,.92)],colors.wire,strength*(layer===0?.78:1),same?1.12:.84,true);
      if(layer===0)inputLinks++;
      else links++;
     }));
    }
   }
   const activeIO=(diagramMode==='network'||diagramMode==='wide')&&Math.abs(painter.facing)>.34;
   for(const plane of planes){
    const {arrival,positions,ins,outs}=plane;
    const active=plane.plane===selected;
    const totals=wide?wideValues:narrowValues;
    const from=wide?plane.plane*5:0;
    const alpha=visibility*arrival;
    const ports=alpha*ease((assembly-.54)/.43);
    positions.forEach((layer,i)=>layer.forEach((point,j)=>{
     const custom=plane.plane===1&&i===1&&j===2;
     const live=totals[i][from+j]!==0;
     const tone=custom?dark:live?layersDark[i]:inactive;
     painter.slab(point,custom?.27:.22,custom?.27:.22,.20,tone,alpha*(active?1:.80));
    }));
    for(let i=0;i<5;i++){
     const radius=active?.35:.18;
     painter.line([positions[2][i],outs[i]],colors.positive,ports*(active?.94:.48),1.25,true);
     painter.slab(ins[i],radius,radius,.18,steel,ports*(active?1:.62));
     painter.slab(outs[i],radius,radius,.18,mint,ports*(active?1:.62));
     if(active&&activeIO){
      locate(painter,'networkInputs-'+i,ins[i],radius,.18);
      locate(painter,'networkOutput-'+i,outs[i],radius,.18);
     }
    }
   }
   io.hidden=!activeIO;
   root.dataset.nodes=String(planes.length*15);
   root.dataset.denseLinks=String(links);
   root.dataset.inputLinks=String(inputLinks);
   root.dataset.depth=String(planes.length);
  }
  function draw(now){
   frame=0;
   if(!renderer||!state||timeline<=0||timeline>=4)return;
   const widen=clamp(timeline-2);
   const painter=renderer.frame({...view,yaw:view.yaw-.22*widen,pitch:view.pitch+.12*widen});
   if(!painter)return;
   const style=getComputedStyle(root);
   const tone=name=>style.getPropertyValue('--diagram-'+name).trim();
   const colors={wire:tone('wire'),positive:tone('positive'),negative:tone('negative')};
   const mobileInset=136+clamp((painter.h-350)*.9,0,36);
   const inset=painter.h<235?72:painter.h<401?mix(105,mobileInset,widen):
    mix(154,Math.min(272,painter.h*.52),widen);
   const available=painter.h-inset;
   const gap=clamp(available/(4*painter.unit),.85,2.91);
   const rows=letters.map((_,i)=>(2-i)*gap);
   const assembling=clamp(timeline-1);
   if(timeline<1.65)circuit(painter,timeline,rows,colors,now);
   if(assembling>0&&assembling<1)shell(painter,assembling,rows,colors.wire);
   else root.dataset.fanout='0';
   if(assembling>.56){
    network(painter,ease((assembling-.56)/.44),widen,rows,colors,1-clamp(timeline-3));
   }
   painter.finish();
   if(timeline<1&&mapping){
    const seam=mix(-35,painter.w+35,timeline);
    for(let i=0;i<24;i++){
     const drift=Math.sin(i*1.41+timeline*12)*24;
     const y=(i+.45)*painter.h/24+Math.cos(i*13.7+timeline*18)*9;
     painter.spark(seam+drift,y,1+(i%4)*.43,Math.sin(timeline*Math.PI)*(.27+(i%5)*.11));
    }
   }
   if(now-signalAt<1040&&diagramMode==='digital')queue();
  }
  function signal(){
   if(reduced.matches)return;
   signalAt=performance.now();
   queue();
  }
  function syncView(){
   root.dataset.zoom=view.zoom.toFixed(2);
   root.dataset.yaw=view.yaw.toFixed(3);
   root.dataset.pitch=view.pitch.toFixed(3);
   queue();
  }
  function restore(from=home,progress=1){
   drag=null;
   view.yaw=progress===1?home.yaw:turn(home.yaw,from.yaw,progress);
   view.pitch=progress===1?home.pitch:turn(home.pitch,from.pitch,progress);
   view.zoom=from.zoom**(1-progress);
   syncView();
  }
  function changeView(yaw,pitch,zoom){
   view.yaw=yaw%(2*Math.PI);
   view.pitch=pitch%(2*Math.PI);
   view.zoom=clamp(zoom,.64,2.45);
   syncView();
  }
  viewport.addEventListener('pointerdown',e=>{
   if(root.inert||e.button!==0||e.target.closest('button'))return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
   viewport.focus({preventScroll:true});
   viewport.setPointerCapture(e.pointerId);
  },options);
  viewport.addEventListener('pointermove',e=>{
   if(!drag||root.inert)return;
   changeView(drag.yaw+(e.clientX-drag.x)*.012,drag.pitch-(e.clientY-drag.y)*.012,view.zoom);
  },options);
  for(const end of ['pointerup','pointercancel','lostpointercapture']){
   viewport.addEventListener(end,()=>{drag=null},options);
  }
  viewport.addEventListener('wheel',e=>{
   if(root.inert||!e.shiftKey)return;
   e.preventDefault();
   const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*viewport.clientHeight:e.deltaY;
   changeView(view.yaw,view.pitch,view.zoom*Math.exp(clamp(-delta*.004,-.55,.55)));
  },{...options,passive:false});
  viewport.addEventListener('keydown',e=>{
   if(e.target!==viewport||root.inert)return;
   const yaw={ArrowLeft:-.17,ArrowRight:.17}[e.key]||0;
   const pitch={ArrowDown:.17,ArrowUp:-.17}[e.key]||0;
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
    if(onStep(step,Number(index),Number(delta),diagramMode)&&step!=='networkInputs')signal();
   }else if(diagramCamera==='home')restore();
   else if(diagramCamera)changeView(view.yaw,view.pitch,view.zoom+Number(diagramCamera)*.15);
   else if(button===send)signal();
  },options);
  const resize=new ResizeObserver(queue);
  resize.observe(viewport);
  syncView();
  return {values,redraw:queue,pose:()=>({...view}),restore,
   activate(phase){
    diagramMode=phase;
    const playing=phase==='network'||phase==='wide';
    root.inert=phase!=='digital'&&!playing;
    detail.hidden=phase!=='digital';
    io.hidden=!playing;
    hud.hidden=root.inert;
    headings.hidden=!playing;
    const dimension=phase==='wide'?'5 × 3':'5 × 1';
    headings.querySelectorAll('small').forEach(label=>{label.textContent=dimension;});
    toolbar.hidden=root.inert;
    send.hidden=phase!=='digital';
    if(phase!=='digital')signalAt=-Infinity;
    refreshReadouts();
   },
   paint(progress,source){
    timeline=progress;mapping=source;
    const qwen=clamp(progress-3);
    root.style.visibility=progress>0&&qwen<1?'visible':'hidden';
    root.style.opacity=String(1-ease((qwen-.17)/.83));
    queue();
   },
   dispose(){resize.disconnect();cancelAnimationFrame(frame);}
  };
 }
 return {markup,mount};
})();
