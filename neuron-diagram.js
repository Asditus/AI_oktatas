'use strict';

const NeuronDiagram=(()=>{
 const {clamp,ease,mix,mixPoint,turn}=NeuronProjection;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const compact=matchMedia('(max-width: 820px)');
 const letters=['A','B','C','D','E'];
 const inputX=-5.35,weightX=-3.22,sumX=-.99,gateX=1.16,multiplierX=3.21,outputX=5.38;
 const layerX=[-2.95,0,2.95];
 const layerNames=['1. réteg','Rejtett réteg','3. réteg'];
 const columnSpacing=2.45;
 const waveDuration=1100,wavePeriod=2600;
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
 const formatOutput=new Intl.NumberFormat('hu-HU',{maximumFractionDigits:2,useGrouping:false});
 const formatValue=number=>formatOutput.format(number);

 const value=(field,index=0)=>`<output data-value="${field}-${index}" aria-live="off"></output>`;
 function stepper(field,index,name,prefix='',letter=''){
  const key=field+'-'+index;
  const step=(delta,action)=>`<button type="button" class="diagram-step" data-step="${field}"
    data-index="${index}" data-delta="${delta}" aria-label="${name} ${action}"
    aria-describedby="value-${key}"><span aria-hidden="true"></span></button>`;
  const number=`${letter?`<small>${letter}</small>`:''}${prefix}${value(field,index)}`;
  const middle=field==='unitWeights'?
   `<button type="button" class="diagram-number" id="value-${key}" data-diagram-part="0" aria-label="${name} magyarázata">${number}</button>`:
   `<div class="diagram-number" id="value-${key}">${number}</div>`;
  return `<div class="diagram-stepper" data-control="${key}">${step(1,'növelése')}${middle}${step(-1,'csökkentése')}</div>`;
 }
 function markup(planes){
  return `<div class="diagram-viewport" tabindex="0" role="group"
   aria-label="Forgatható háromdimenziós ábra. A nyílbillentyűk forgatnak, a plusz és mínusz nagyít és kicsinyít. A Home visszaállítja a nézetet.">
   <canvas class="diagram-canvas" aria-hidden="true"></canvas>
   <div class="diagram-hud">
    <span class="diagram-terminal-label" data-input-label>Bemenetek</span>
    <div data-layer-labels role="group" aria-label="A háló rétegei" hidden>
     ${layerNames.map((name,i)=>`<button type="button" data-diagram-layer="${i}" aria-pressed="${i===1}" disabled><b>${name}</b><small></small></button>`).join('')}
    </div><span class="diagram-terminal-label" data-output-label>Kimenet</span>
   </div>
   <div class="diagram-detail">
    ${letters.map((letter,i)=>`<div class="diagram-glyph diagram-fixed-input" data-control="inputs-${i}">
     <small>${letter}</small><output data-value="inputs-${i}" aria-label="${letter} rögzített bemenet">${Lab.unitInputs[i]}</output>
    </div>`).join('')}
    ${letters.map((letter,i)=>stepper('unitWeights',i,letter+' súly','×')).join('')}
    <button type="button" class="diagram-glyph" data-control="sum-0" data-diagram-part="1" aria-label="Súlyozott összeg magyarázata"><span>+</span>${value('sum')}</button>
    <button type="button" class="diagram-glyph" data-control="gateOperator-0" data-diagram-part="2" aria-label="A ReLU kapu magyarázata">≥ 0</button>
    <button type="button" class="diagram-glyph" data-control="multiplier-0" data-diagram-part="3" aria-label="A kimeneti szorzó magyarázata">×</button>
    <div class="diagram-wire-value" data-control="gate-0" aria-label="A kapu értéke">${value('gate')}</div>
    <div class="diagram-wire-value" data-control="direct-0" aria-label="Az összeg a szorzó bemenetén">${value('direct')}</div>
    <div class="diagram-glyph" data-control="output-0" id="neuron-output" role="status" aria-label="Kimenet"></div>
   </div>
   <div class="diagram-network-io" role="group" aria-label="A háló bemenetei és kimenetei" hidden>
    ${letters.map((letter,i)=>stepper('networkInputs',i,letter+' hálózati bemenet','',letter)).join('')}
    ${letters.map((_,i)=>`<div class="diagram-glyph" data-control="networkOutput-${i}"
     aria-label="${i+1}. kimenet">${value('networkOutput',i)}</div>`).join('')}
   </div>
  </div>
  <div class="diagram-editor" hidden>
   <select aria-label="Módosítandó érték">
    <optgroup data-edit-field="unitWeights" label="Súlyok">${letters.map((letter,i)=>`<option value="unitWeights-${i}">${letter} súly</option>`).join('')}</optgroup>
    <optgroup data-edit-field="networkInputs" label="Hálózati bemenetek">${letters.map((letter,i)=>`<option value="networkInputs-${i}">${letter} bemenet</option>`).join('')}</optgroup>
   </select>
   <button type="button" data-edit-step="-1" aria-label="Kiválasztott érték csökkentése">−</button>
   <output aria-live="polite"></output>
   <button type="button" data-edit-step="1" aria-label="Kiválasztott érték növelése">+</button>
  </div>
  <div class="diagram-toolbar">
   <button type="button" data-send-neuron hidden>Jel szüneteltetése</button>
   ${planes}
   <div class="neuron-camera">
    <button type="button" data-diagram-camera="-1" aria-label="Ábra kicsinyítése">−</button>
    <button type="button" data-diagram-camera="1" aria-label="Ábra nagyítása">+</button>
    <button type="button" data-diagram-camera="home" aria-label="Ábra alapnézete">↺</button>
   </div>
  </div>`;
 }

 function mount(root,onStep,onInspect,options){
  const find=s=>root.querySelector(s);
  const viewport=find('.diagram-viewport');
  const renderer=NeuronProjection.mount(find('.diagram-canvas'));
  const detail=find('.diagram-detail'),io=find('.diagram-network-io');
  const hud=find('.diagram-hud'),headings=find('[data-layer-labels]');
  const layerButtons=[...headings.querySelectorAll('button')];
  const toolbar=find('.diagram-toolbar'),send=find('[data-send-neuron]');
  const planes=find('.neuron-planes');
  const editor=find('.diagram-editor'),selection=editor.querySelector('select');
  const editFields=[...selection.querySelectorAll('optgroup')];
  const editValue=editor.querySelector('output');
  const controls=new Map([...root.querySelectorAll('[data-control]')].map(el=>[el.dataset.control,el]));
  const readouts=new Map([...root.querySelectorAll('[data-value]')].map(el=>[el.dataset.value,el]));
  const view={...home};
  let state,result,narrowValues,wideValues,diagramMode='',timeline=0,mapping,drag;
  let frame=0,signalAt=-Infinity,waveTimer=0,paused=false;
  let selectedLayer=1,layerTargets=[],nodeTargets=[];
  let editedControl;

  function show(field,array){
   array.forEach((value,i)=>{readouts.get(field+'-'+i).value=value;});
  }
  function refreshReadouts(){
   if(!state)return;
   const wide=diagramMode==='wide';
   const plane=wide?state.networkLane:1;
   show('networkInputs',Lab.inputPlanes(state)[plane]);
   const outputs=wide?wideValues.at(-1).slice(plane*5,plane*5+5):narrowValues.at(-1);
   show('networkOutput',outputs.map(formatValue));
   refreshEditor();
  }
  function refreshEditor(){
   const key=selection.value;
   editedControl?.removeAttribute('data-editing');
   editedControl=controls.get(key);
   editedControl?.setAttribute('data-editing','');
   editValue.value=readouts.get(key)?.value??'';
  }
  function values(next){
   state=next;
   result=Lab.reluNeuron(state.unitWeights,Lab.unitInputs);
   const planes=Lab.inputPlanes(state);
   narrowValues=Lab.denseNetwork(planes[1],state.configured);
   wideValues=Lab.denseNetwork(planes.flat(),state.configured);
   show('unitWeights',state.unitWeights);
   show('sum',[result.sum]);
   show('gate',[result.gate]);
   show('direct',[result.sum]);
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
    ...rows.map((y,i)=>({point:[inputX,y,0],r:.43,port:true,material:steel,key:'inputs-'+i,lines:[letters[i]+' '+Lab.unitInputs[i]],origin:mapping?.inputs[i]})),
    ...rows.map((y,i)=>({point:[weightX,y,0],r:.46,material:brass,key:'unitWeights-'+i,lines:['×'+state.unitWeights[i]],origin:mapping?.inputs[i]})),
    {point:[sumX,0,.03],r:.61,material:plum,key:'sum-0',lines:['+',result.sum],origin:mapping?.body},
    {point:[gateX,0,0],r:.49,material:plum,key:'gateOperator-0',lines:['≥ 0'],origin:mapping?.body},
    {point:[multiplierX,0,0],r:.48,material:brass,key:'multiplier-0',lines:['×'],origin:mapping?.output},
    {point:[outputX,0,0],r:.43,port:true,material:mint,key:'output-0',lines:[result.output],origin:mapping?.output}
   ];
   const points=data.map(({point,origin})=>{
    const unfold=ease((enter-(point[0]+5.55)/16)/.32);
    const start=origin&&enter<1?painter.unproject(origin):point;
    return mixPoint(mixPoint(start,point,unfold),center,collapse*.86);
   });
   for(let i=0;i<5;i++){
    const contribution=Lab.unitInputs[i]*state.unitWeights[i];
    const tone=contribution<0?colors.negative:contribution>0?colors.positive:colors.wire;
    const [input,weight,sum]=[points[i],points[i+5],points[10]];
    const alpha=fade*(contribution===0?.34:.91);
    painter.line([input,weight,sum],tone,alpha,1.55);
    pulse([input,weight,sum],i*18,295);
   }
   const [sum,gate,multiplier,output]=points.slice(10);
   const fork=mixPoint(sum,gate,.49);
   const lift=1.02*(1-.82*collapse);
   const elbow=[fork[0],fork[1]+lift,fork[2]];
   const returnElbow=[multiplier[0],multiplier[1]+lift,multiplier[2]];
   const bypass=[fork,elbow,returnElbow,multiplier];
   const gateRoute=[sum,fork,gate];
   const gateOutput=[gate,multiplier];
   const resultRoute=[multiplier,output];
   const sumTone=result.sum<0?colors.negative:colors.positive;
   painter.line(gateRoute,colors.wire,fade,1.65);
   painter.line(bypass,sumTone,fade*.88,1.7);
   painter.line(gateOutput,colors.wire,fade*(result.gate?1:.54),1.65);
   painter.line(resultRoute,colors.positive,fade*(result.output?1:.40),1.7,true);
   pulse(gateRoute,370,190);
   pulse(bypass,402,409);
   pulse(gateOutput,560,250);
   if(result.output)pulse(resultRoute,820,245);
   function pulse(path,delay,duration){
    const t=(now-signalAt-delay)/duration;
    if(t<0||t>1||fade<.99)return;
    const at=value=>{
     const n=clamp(value)*(path.length-1);
     const index=Math.min(path.length-2,Math.floor(n));
     return mixPoint(path[index],path[index+1],n-index);
    };
    const trail=[at(t-.18),at(t-.09),at(t)];
    painter.line(trail,'#6be8d5',.34,8);
    painter.line(trail,'#b3fff0',.98,3.4);
   }
   const interactive=diagramMode==='digital'&&Math.abs(painter.facing)>.48;
   const boundary=ease((enter-.57)/.43)*fade;
   const edge=rows[0]+.76;
   const x0=-4.17*(1-collapse*.86),x1=4.18*(1-collapse*.86);
   const top=edge*(1-collapse*.86);
   if(boundary>0){
    painter.plane([[x0,-top,-.39],[x1,-top,-.39],[x1,top,-.39],[x0,top,-.39]],
     colors.panel,colors.wire,boundary*.05,boundary*.34);
   }
   data.forEach((item,i)=>{
    const point=points[i],r=item.r*(1-.64*collapse);
    const depth=item.port?.105:.28;
    painter.slab(point,item.port?r*1.22:r,item.port?r*.85:r,depth,item.material,fade,item.port?8:2);
    if(interactive)locate(painter,item.key,point,r,depth);
    else painter.text(point,depth,item.lines,item.lines.length>1?.21:.28,'#f8fbff',fade*ease((enter-.45)/.55));
   });
   const gateLabel=mixPoint(gate,multiplier,.52);
   const directLabel=mixPoint(elbow,returnElbow,.55);
   if(interactive){
    locate(painter,'gate-0',[gateLabel[0],gateLabel[1]-.37,gateLabel[2]],.14,.02);
    locate(painter,'direct-0',directLabel,.14,.02);
   }
   detail.hidden=!interactive;
  }
  function shell(painter,t,rows,wire){
   const form=ease((t-.05)/.29),shrink=ease((t-.39)/.36);
   const radiusX=mix(.22,mix(1.63,.24,shrink),form);
   const radiusY=mix(.22,mix(1.25,.24,shrink),form);
   const height=mix(.25,.55,form)*(1-.57*shrink);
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
   painter.slab(center,radiusX,radiusY,height,dark,alpha,mix(13,2,shrink));
   painter.text(center,height,['Digitális','neuron'],.31,'#eef6fc',alpha*ease((radiusX-.68)/.65));
   root.dataset.fanout=String(bright*fan>.25?5:0);
  }
  function layerPlates(painter,rows,colors,visibility){
   const y=rows[0]+.37,z=columnSpacing+.37;
   const labelStyle={color:colors.dimension,background:colors.background};
   layerTargets=layerX.map((x,index)=>{
    const selected=index===selectedLayer;
    const corners=[[x,-y,-z],[x,y,-z],[x,y,z],[x,-y,z]];
    const points=painter.plane(corners,colors.panel,colors.dimension,
     visibility*(selected?.14:.067),visibility*(selected?.88:.51));
    if(selected||painter.w>620){
     const alpha=visibility*(selected?1:.66);
     painter.measure([[x,y+.24,-z],[x,y+.24,z]],[corners[1],corners[2]],
      '3',{...labelStyle,alpha,offset:painter.w<340?0:11});
     painter.measure([[x,-y,z+.29],[x,y,z+.29]],[corners[3],corners[2]],
      '5',{...labelStyle,alpha,side:-1});
    }
    return {points,index,depth:painter.project([x,0,0]).depth};
   }).sort((a,b)=>b.depth-a.depth);
   const from=layerX[0],to=layerX.at(-1),front=z*.45;
   painter.measure([[from,-y-.56,front],[to,-y-.56,front]],[[from,-y,front],[to,-y,front]],
    '3 réteg',{...labelStyle,alpha:visibility});
  }
  function network(painter,assembly,widen,rows,colors,fade){
   const spread=ease(assembly);
   const selected=diagramMode==='wide'?state.networkLane:1;
   const wide=widen>0;
   const planeOrder=wide?[0,1,2]:[1];
   const planes=planeOrder.map(plane=>{
    const arrival=plane===1?1:ease(widen);
    const z=(plane-1)*(columnSpacing+(1-arrival)*10.1);
    const positions=layerX.map((x,layer)=>rows.map((y,i)=>{
     const seed=layer===1&&i===2?center:
      [layer===0?-8:layer===2?8:0,layer===1?(i<2?5.8:-5.8):y,0];
     return mixPoint(seed,[x,y,z],spread);
    }));
    return {plane,arrival,positions,ins:rows.map(y=>[inputX,y,z]),outs:rows.map(y=>[outputX,y,z])};
   });
   const visibility=fade*ease(assembly/.42);
   const edgeVisibility=visibility*ease((assembly-.27)/.65);
   const inputs=Lab.inputPlanes(state);
   let links=0,inputLinks=0;
   for(const source of planes)for(const target of planes){
    const same=source.plane===target.plane;
    const touchesSelection=source.plane===selected||target.plane===selected;
    const emphasis=same?(touchesSelection?.66:.23):(touchesSelection?.095:.043);
    const strength=emphasis*edgeVisibility*Math.min(source.arrival,target.arrival)*(same?1:ease((widen-.40)/.55));
    for(let layer=0;layer<3;layer++){
     const from=layer===0?source.ins:source.positions[layer-1];
     from.forEach(a=>target.positions[layer].forEach(b=>{
      const layerVisibility=wide?(layer===selectedLayer?.72:.43):(layer===selectedLayer?1:.78);
      painter.line([mixPoint(a,b,.055),mixPoint(a,b,.92)],colors.wire,strength*layerVisibility*(layer===0?.78:1),same?1.08:.72,same||touchesSelection);
      if(layer===0)inputLinks++;
      else links++;
     }));
    }
   }
   if(widen>.60)layerPlates(painter,rows,colors,visibility*ease((widen-.60)/.40));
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
     const radius=custom?.26:.21;
     painter.ball(point,radius,tone,alpha*(active?1:.70));
     if(diagramMode==='network'){
      const spot=painter.project(point);
      nodeTargets.push({...spot,index:i,radius:(radius+.10)*spot.size});
     }
    }));
    for(let i=0;i<5;i++){
     const radius=active?.38:.15;
     const portOpacity=ports*(active?1:.36);
     painter.line([positions[2][i],outs[i]],colors.positive,ports*(active?.94:.28),1.2,true);
     painter.slab(ins[i],radius*1.35,radius*.80,.10,steel,portOpacity,8);
     painter.slab(outs[i],radius*(active?1.66:1.26),radius*.80,.10,mint,portOpacity,8);
     if(active&&activeIO){
      locate(painter,'networkInputs-'+i,ins[i],radius,.10);
      locate(painter,'networkOutput-'+i,outs[i],radius,.10);
     }else if(active){
      painter.text(ins[i],.10,[letters[i]+' '+inputs[plane.plane][i]],.19,'#f8fbff',ports);
      painter.text(outs[i],.10,[formatValue(totals.at(-1)[from+i])],.19,'#f8fbff',ports);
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
   const assembling=clamp(timeline-1);
   const fit=mix(mix(.88,.84,ease(assembling)),.69,ease(widen));
   const offsetY=compact.matches?mix(mix(13,18,assembling),3,widen):0;
   const painter=renderer.frame({...view,yaw:view.yaw-.22*widen,pitch:view.pitch+.12*widen,fit,offsetY});
   if(!painter)return;
   const style=getComputedStyle(root);
   const tone=name=>style.getPropertyValue('--diagram-'+name).trim();
   const colors={wire:tone('wire'),positive:tone('positive'),negative:tone('negative'),
    panel:tone('panel'),dimension:tone('dimension'),background:style.getPropertyValue('--paper').trim()};
   const inset=compact.matches?mix(mix(73,84,assembling),110,widen):mix(152,213,widen);
   const maxGap=mix(mix(1.63,2.03,assembling),1.91,widen);
   const gap=clamp((painter.h-inset)/(4*painter.unit),.78,maxGap);
   const rows=letters.map((_,i)=>(2-i)*gap);
   viewport.style.setProperty('--diagram-row',gap*painter.unit+'px');
   layerTargets=[];
   nodeTargets=[];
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
   if(now-signalAt<waveDuration&&diagramMode==='digital')queue();
  }
  function signal(){
   if(paused||reduced.matches||diagramMode!=='digital')return;
   signalAt=performance.now();
   queue();
  }
  function updateWaves(){
   clearInterval(waveTimer);
   signalAt=-Infinity;
   send.hidden=diagramMode!=='digital'||reduced.matches;
   send.textContent=paused?'Jel folytatása':'Jel szüneteltetése';
   if(!send.hidden&&!paused){
    signal();
    waveTimer=setInterval(signal,wavePeriod);
   }else queue();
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
  function hitLayer(event){
   const bounds=viewport.getBoundingClientRect();
   const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
   if(diagramMode==='network'){
    return nodeTargets.find(node=>Math.hypot(node.x-x,node.y-y)<=node.radius);
   }
   if(diagramMode!=='wide')return;
   return layerTargets.find(({points})=>{
    const areas=points.map(({x:a,y:b},i)=>{
     const c=points[(i+1)%points.length];
     return (c.x-a)*(y-b)-(c.y-b)*(x-a);
    });
    return areas.every(area=>area>=0)||areas.every(area=>area<=0);
   });
  }
  function selectLayer(index,inspect=false){
   selectedLayer=index;
   root.dataset.selectedLayer=String(index+1);
   layerButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
   if(inspect)onInspect(diagramMode,index);
   queue();
  }
  viewport.addEventListener('pointerdown',e=>{
   if(root.inert||e.button!==0||e.target.closest('button'))return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
   viewport.focus({preventScroll:true});
   viewport.setPointerCapture(e.pointerId);
  },options);
  viewport.addEventListener('pointermove',e=>{
   if(root.inert)return;
   if(!drag){
    viewport.style.cursor=hitLayer(e)?'pointer':'';
    return;
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>4)drag.moved=true;
   if(drag.moved)changeView(drag.yaw+dx*.012,drag.pitch-dy*.012,view.zoom);
  },options);
  viewport.addEventListener('pointerup',e=>{
   const hit=drag&&!drag.moved&&hitLayer(e);
   if(hit)selectLayer(hit.index,true);
   drag=null;
  },options);
  for(const end of ['pointercancel','lostpointercapture']){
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
   const {step,index,delta,diagramCamera,diagramLayer,diagramPart,editStep}=button.dataset;
   if(editStep){
    const [field,i]=selection.value.split('-');
    if(onStep(field,Number(i),Number(editStep),diagramMode)&&field!=='networkInputs')signal();
   }else if(step){
    if(onStep(step,Number(index),Number(delta),diagramMode)&&step!=='networkInputs')signal();
   }else if(diagramLayer!==undefined)selectLayer(Number(diagramLayer),true);
   else if(diagramPart!==undefined)onInspect('digital',Number(diagramPart));
   else if(diagramCamera==='home')restore();
   else if(diagramCamera)changeView(view.yaw,view.pitch,view.zoom+Number(diagramCamera)*.15);
   else if(button===send){
    paused=!paused;
    updateWaves();
   }
  },options);
  selection.addEventListener('change',refreshEditor,options);
  reduced.addEventListener('change',updateWaves,options);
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
    find('[data-input-label]').textContent=playing?'Bemenet':'Rögzített bemenetek';
    find('[data-output-label]').textContent=playing?'Kimenetek':'Kimenet';
    headings.hidden=!playing;
    const dimension=phase==='wide'?'5 × 3':'5 × 1';
    layerButtons.forEach(button=>{
     button.querySelector('small').textContent=dimension;
     button.disabled=!playing;
    });
    viewport.style.cursor='';
    if(playing)selectLayer(selectedLayer);
    toolbar.hidden=root.inert;
    editor.hidden=root.inert;
    planes.hidden=phase!=='wide';
    const field=phase==='digital'?'unitWeights':'networkInputs';
    editFields.forEach(group=>{group.hidden=group.disabled=group.dataset.editField!==field;});
    if(!selection.value.startsWith(field+'-'))selection.value=field+'-0';
    updateWaves();
    refreshReadouts();
   },
   paint(progress,source,immediate){
    timeline=progress;mapping=source;
    const qwen=clamp(progress-3);
    root.style.visibility=progress>0&&qwen<1?'visible':'hidden';
    root.style.opacity=String(1-ease((qwen-.17)/.83));
    if(immediate){
     cancelAnimationFrame(frame);
     draw(performance.now());
    }else queue();
   },
   dispose(){resize.disconnect();cancelAnimationFrame(frame);clearInterval(waveTimer);}
  };
 }
 return {markup,mount,formatValue};
})();
