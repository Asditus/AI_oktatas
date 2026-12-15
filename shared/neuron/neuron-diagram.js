'use strict';

const NeuronDiagram=(()=>{
 const {clamp,ease,mix,mixPoint,turn,cameraSpace,fitModel}=NeuronProjection;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const compact=matchMedia('(max-width: 820px)');
 const letters=['A','B','C','D','E'];
 const inputX=-5.35,weightX=-3.22,sumX=-.99,gateX=1.16,multiplierX=3.21,outputX=5.38;
 const layerX=[-2.95,0,2.95];
 const layerNames=['1. réteg','2. réteg','3. réteg'];
 const fogColors=['#6ba9ce','#ae8ccd','#50bcaa'];
 const columnSpacing=2.45;
 const wavePeriod=2600,layerPeriod=2000,layerStep=385;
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
  const number=`${letter?`<small>${letter}</small>`:''}${prefix}${value(field,index)}`;
  const middle=`<button type="button" class="diagram-number" data-diagram-part="${field==='unitWeights'?0:3}"
   id="value-${key}" aria-label="${name} magyarázata">${number}</button>`;
  return `<div class="diagram-stepper" data-control="${key}">${step(1,'növelése')}${middle}${step(-1,'csökkentése')}</div>`;
 }
 function markup(){
  return `<div class="diagram-viewport" tabindex="0" role="group"
   aria-label="Forgatható háromdimenziós ábra. A nyílbillentyűk forgatnak, a plusz és mínusz nagyít és kicsinyít. A Home visszaállítja a nézetet.">
   <canvas class="diagram-canvas" aria-hidden="true"></canvas>
   ${layerNames.map((name,i)=>`<button type="button" class="diagram-layer-target" data-diagram-layer="${i}"
    data-control="layer-${i}" aria-label="${name} magyarázata" hidden></button>`).join('')}
   ${letters.map((_,i)=>`<button type="button" class="diagram-layer-target" data-diagram-node="${i}"
    data-control="node-${i}" aria-label="${i+1}. neuron súlyai" hidden></button>`).join('')}
   <div class="diagram-detail">
    ${letters.map((letter,i)=>`<button type="button" class="diagram-glyph diagram-fixed-input" data-control="inputs-${i}"
     data-diagram-part="4" aria-label="${letter} rögzített bemenet magyarázata">
     <small>${letter}</small><output data-value="inputs-${i}" aria-label="${letter} rögzített bemenet">${Lab.unitInputs[i]}</output>
    </button>`).join('')}
    ${letters.map((letter,i)=>stepper('unitWeights',i,letter+' súly','×')).join('')}
    <button type="button" class="diagram-glyph" data-control="adder-0" data-diagram-part="1" aria-label="Súlyozott összeg magyarázata">+</button>
    <button type="button" class="diagram-glyph" data-control="gateOperator-0" data-diagram-part="2" aria-label="A ReLU kapu magyarázata">≥ 0</button>
    <button type="button" class="diagram-glyph" data-control="multiplier-0" data-diagram-part="3" aria-label="A kimeneti szorzó magyarázata">×</button>
    <div class="diagram-wire-value" data-control="gate-0" aria-label="A kapu értéke">${value('gate')}</div>
    <div class="diagram-wire-value" data-control="direct-0" aria-label="Az összeg a szorzó bemenetén">${value('direct')}</div>
    <div class="diagram-wire-value" data-control="sum-0" aria-label="Súlyozott összeg">${value('sum')}</div>
    ${letters.map((letter,i)=>`<div class="diagram-wire-value" data-control="product-${i}" aria-label="${letter} súlyozott értéke">${value('product',i)}</div>`).join('')}
    <div class="diagram-wire-value" data-control="result-0" aria-label="A szorzó eredménye">${value('result')}</div>
    <button type="button" class="diagram-glyph" data-control="output-0" data-diagram-part="5" aria-label="Kimenet magyarázata">
     <output id="neuron-output" aria-label="Kimenet"></output>
    </button>
   </div>
   <div class="diagram-layered-io" hidden>
    ${['layeredInput','layeredOutput'].map((field,index)=>letters.map((letter,i)=>`
     <span class="diagram-glyph" data-control="${field}-${i}" aria-label="${letter} ${index?'kimenet':'bemenet'}">${value(field,i)}</span>`).join('')).join('')}
   </div>
   <div class="diagram-network-io" role="group" aria-label="A háló bemenetei és kimenetei" hidden>
    ${letters.map((letter,i)=>stepper('networkInputs',i,letter+' hálózati bemenet','',letter)).join('')}
    ${letters.map((_,i)=>`<button type="button" class="diagram-glyph" data-control="networkOutput-${i}"
     data-diagram-part="4" aria-label="${i+1}. kimenet magyarázata">${value('networkOutput',i)}</button>`).join('')}
   </div>
   ${NeuronProjection.annotationMarkup()}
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
   <div class="neuron-camera">
    <button type="button" data-diagram-camera="-1" aria-label="Ábra kicsinyítése">−</button>
    <button type="button" data-diagram-camera="1" aria-label="Ábra nagyítása">+</button>
    <button type="button" data-diagram-camera="home" aria-label="Ábra alapnézete">↺</button>
   </div>
  </div>`;
 }

 function mount(root,onStep,onInspect,onSample,options){
  const find=s=>root.querySelector(s);
  const viewport=find('.diagram-viewport');
  const renderer=NeuronProjection.mount(find('.diagram-canvas'));
  const detail=find('.diagram-detail'),io=find('.diagram-network-io'),layeredIO=find('.diagram-layered-io');
  const modelButtons=[...root.querySelectorAll('[data-diagram-layer],[data-diagram-node]')];
  const toolbar=find('.diagram-toolbar'),send=find('[data-send-neuron]');
  const annotation=NeuronProjection.annotate(viewport);
  const editor=find('.diagram-editor'),selection=editor.querySelector('select');
  const editFields=[...selection.querySelectorAll('optgroup')];
  const editValue=editor.querySelector('output');
  const controls=new Map([...root.querySelectorAll('[data-control]')].map(el=>[el.dataset.control,el]));
  const readouts=new Map([...root.querySelectorAll('[data-value]')].map(el=>[el.dataset.value,el]));
  const view={...home};
  let state,result,narrowValues,diagramMode='',timeline=0,mapping,drag;
  let frame=0,signalAt=-Infinity,waveTimer=0,sampleIndex=0,wideOutputs;
  let liveInputs,liveOutputs,pendingOutputs;
  const paused=new Set(),edited=new Set();
  let mark='',layerTargets=[],nodeTargets=[],partTargets=[];
  const anchors=new Map();
  let editedControl;

  function show(field,array){
   array.forEach((value,i)=>{readouts.get(field+'-'+i).value=value;});
  }
  function refreshReadouts(){
   if(!state)return;
   show('networkInputs',state.networkInputs??Lab.unitInputs);
   show('networkOutput',narrowValues[diagramMode==='network'?0:2]);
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
   const inputs=state.unitInputs??Lab.unitInputs;
   result=Lab.reluNeuron(state.unitWeights,inputs);
   const binary=Number.isFinite(state.threshold);
   root.toggleAttribute('data-binary',binary);
   if(binary)result.output=result.gate=Number(result.sum>=state.threshold);
   const gate=controls.get('gateOperator-0');
   gate.textContent=binary?'≥ '+state.threshold:state.directRelu?'ReLU':'≥ 0';
   gate.setAttribute('aria-label',binary?'A küszöb magyarázata':'A ReLU kapu magyarázata');
   for(const name of ['direct-0','multiplier-0','gate-0','result-0'])controls.get(name).hidden=binary||!!state.directRelu;
   for(let i=2;i<5;i++){
    for(const field of ['inputs','product','unitWeights'])controls.get(field+'-'+i).hidden=binary;
   }
   editFields[0].querySelectorAll('option').forEach((option,i)=>{option.hidden=option.disabled=binary&&i!==1;});
   if(binary)selection.value='unitWeights-1';
   show('inputs',inputs);
   narrowValues=Lab.denseNetwork(state.networkInputs??Lab.unitInputs,state.configured);
   show('unitWeights',state.unitWeights);
   show('sum',[result.sum]);
   show('gate',[result.gate]);
   show('direct',[result.sum]);
   show('product',state.unitWeights.map((weight,i)=>weight*inputs[i]));
   show('result',[result.output]);
   find('#neuron-output').textContent=result.output;
   if(state.autoSignal)signal();
   refreshReadouts();
   queue();
  }
  function queue(){
   if(!frame)frame=requestAnimationFrame(draw);
  }
  function locate(painter,key,point,radius,thickness=.27){
   const element=controls.get(key);
   const {x,y,size}=painter.facePoint(point,thickness);
   anchors.set(key,{x,y});
   element.hidden=x<9||x>painter.w-9||y<16||y>painter.h-17;
   element.style.left=x+'px';element.style.top=y+'px';
   element.style.setProperty('--diameter',2*radius*size+'px');
  }
  function wireValue(painter,key,point,color){
   if(Math.abs(painter.facing)>.48)locate(painter,key,point,.14,.02);
   else painter.text(point,.02,[readouts.get(key).value],.19,color);
  }
  function pulse(painter,path,now,delay,duration,strength=1){
   const t=(now-signalAt-delay)/duration;
   if(t<0||t>1)return;
   const at=value=>{
    const n=clamp(value)*(path.length-1);
    const index=Math.min(path.length-2,Math.floor(n));
    return mixPoint(path[index],path[index+1],n-index);
   };
   const trail=[at(t-.18),at(t-.09),at(t)];
   painter.line(trail,'#6be8d5',.34*strength,5+3*strength);
   painter.line(trail,'#b3fff0',.98*strength,1.9+1.5*strength);
  }
  function circuit(painter,stage,rows,colors,now){
   const enter=clamp(stage),collapse=clamp(stage-1);
   const binary=Number.isFinite(state.threshold);
   // The short classroom explanation represents ReLU with a single gate.
   // The book can still open that gate and show the multiplier inside.
   const direct=binary||state.directRelu;
   if(binary)rows=[1.23,-1.23,0,0,0];
   const fade=1-ease(collapse/.65);
   const data=[
    ...rows.map((y,i)=>({point:[inputX,y,0],r:state.directRelu?.56:.43,port:true,material:steel,key:'inputs-'+i,lines:[letters[i]+' '+(state.unitInputs??Lab.unitInputs)[i]],origin:mapping?.inputs[i]})),
    ...rows.map((y,i)=>({point:[weightX,y,0],r:state.directRelu?.54:.46,material:brass,key:'unitWeights-'+i,lines:['×'+state.unitWeights[i]],origin:mapping?.inputs[i]})),
    {point:[sumX,0,.03],r:.61,material:plum,key:'adder-0',lines:['+'],origin:mapping?.body},
    {point:[direct?2.16:gateX,0,0],r:direct?.77:.49,material:plum,key:'gateOperator-0',lines:[state.directRelu?'ReLU':'≥ '+(state.threshold??0)],origin:mapping?.body},
    {point:[multiplierX,0,0],r:.48,material:brass,key:'multiplier-0',lines:['×'],origin:mapping?.output},
    {point:[outputX,0,0],r:state.directRelu?.56:.43,port:true,material:mint,key:'output-0',lines:[result.output],origin:mapping?.output}
   ];
   const points=data.map(({point,origin})=>{
    const unfold=ease((enter-(point[0]+5.55)/16)/.32);
    const start=origin&&enter<1?painter.unproject(origin):point;
    return mixPoint(mixPoint(start,point,unfold),center,collapse*.86);
   });
   for(let i=0;i<5;i++){
    if(binary&&i>1)continue;
    const contribution=(state.unitInputs??Lab.unitInputs)[i]*state.unitWeights[i];
    const tone=contribution<0?colors.negative:contribution>0?colors.positive:colors.wire;
    const [input,weight,sum]=[points[i],points[i+5],points[10]];
    const alpha=fade*(contribution===0?.34:.91);
    if(state.selectedSensor===i)painter.line([input,weight,sum],colors.positive,.31*fade,7);
    painter.line([input,weight,sum],tone,alpha,state.selectedSensor===i?2.5:1.55);
    if(diagramMode==='digital')pulse(painter,[input,weight,sum],now,i*18,295);
    if(diagramMode==='digital'){
     const [x,y,z]=mixPoint(weight,sum,state.directRelu?.49:.41);
     wireValue(painter,'product-'+i,[x,y+.28,z],colors.dimension);
    }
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
   if(!direct){
    painter.line(bypass,sumTone,fade*.88,1.7);
    painter.line(gateOutput,colors.wire,fade*(result.gate?1:.54),1.65);
   }
   painter.line(direct?[gate,output]:resultRoute,colors.positive,fade*(result.output?1:.40),1.7,true);
   if(diagramMode==='digital'){
    pulse(painter,gateRoute,now,370,190);
    if(direct){
     if(result.output)pulse(painter,[gate,output],now,560,390);
    }else{
     pulse(painter,bypass,now,402,409);
     pulse(painter,gateOutput,now,560,250);
     if(result.output)pulse(painter,resultRoute,now,820,245);
    }
   }
   const interactive=diagramMode==='digital'&&Math.abs(painter.facing)>.48;
   data.forEach((item,i)=>{
    if(direct&&i===12||binary&&[2,3,4,7,8,9].includes(i))return;
    const point=points[i],r=item.r*(1-.64*collapse);
    const depth=item.port?.105:.28;
    const shape=painter.slab(point,item.port?r*1.22:r,item.port?r*.85:r,depth,item.material,fade,item.port?8:2);
    if(diagramMode==='digital'&&shape){
     const part=i<5?4:i<10?0:[1,2,3,5][i-10];
     partTargets.push({...shape,key:item.key,index:part});
     anchors.set(item.key,painter.facePoint(point,depth));
    }
    if(interactive)locate(painter,item.key,point,r,depth);
    else painter.text(point,depth,item.lines,item.lines.length>1?.21:.28,'#f8fbff',fade*ease((enter-.45)/.55));
   });
   const gateLabel=mixPoint(gate,multiplier,.52);
   const directLabel=mixPoint(elbow,returnElbow,.55);
   if(diagramMode==='digital'){
    if(!direct){
     wireValue(painter,'gate-0',[gateLabel[0],gateLabel[1]+.32,gateLabel[2]],colors.dimension);
     wireValue(painter,'direct-0',[directLabel[0],directLabel[1]+.25,directLabel[2]],colors.dimension);
    }
    const raw=mixPoint(sum,fork,.8),answer=mixPoint(multiplier,output,.58);
    wireValue(painter,'sum-0',[raw[0],raw[1]+.31,raw[2]],colors.dimension);
    if(!direct)wireValue(painter,'result-0',[answer[0],answer[1]+.32,answer[2]],colors.dimension);
   }
   detail.hidden=!interactive;
  }
  function casing(painter,enter,t,rows,colors){
   const fold=ease(t/.37),shrink=ease((t-.40)/.36);
   const radiusX=mix(mix(4.18,1.52,fold),.24,shrink);
   const radiusY=mix(mix(rows[0]+.76,1.29,fold),.24,shrink);
   const depth=.94*fold*(1-.59*shrink);
   const back=-.39*(1-shrink),front=back+depth;
   const rectangle=z=>[[-radiusX,-radiusY,z],[radiusX,-radiusY,z],[radiusX,radiusY,z],[-radiusX,radiusY,z]];
   const far=rectangle(back),near=rectangle(front);
   const round=ease((t-.60)/.29);
   const visible=ease((enter-.57)/.43)*(1-round);
   painter.plane(far,colors.panel,colors.wire,visible*.05,visible*.34);
   if(depth>0){
    for(let i=0;i<4;i++){
     const next=(i+1)%4;
     painter.plane([far[i],far[next],near[next],near[i]],dark.shadow,colors.wire,fold*visible*.75,visible*.44);
    }
    painter.plane(near,dark.face,colors.wire,fold*visible*.92,fold*visible*.62);
   }
   painter.ball(center,.27,dark,round*(1-ease((t-.80)/.20)));
   const bright=ease((t-.15)/.17)*(1-ease((t-.59)/.20));
   const fan=ease((t-.19)/.20);
   const fanEnd=radiusX+mix(1.75,.65,shrink);
   const fork=[radiusX+mix(.68,.24,shrink),0,0];
   for(let i=0;i<5;i++){
    const y=rows[i]*.32*(1-.7*shrink);
    painter.line([[-fanEnd,y,0],[-radiusX,y,0]],colors.wire,bright,1.4,true);
    painter.line([fork,[fanEnd,mix(0,y,fan),0]],colors.wire,bright*fan,1.5,true);
   }
   painter.line([[radiusX,0,0],fork],colors.wire,bright,2);
   root.dataset.fanout=String(bright*fan>.25?5:0);
   root.dataset.caseWidth=(radiusX*2).toFixed(3);
   root.dataset.caseDepth=depth.toFixed(3);
  }
  function expandedNetwork(painter,rows,colors,widen,fade,now){
   const y=rows[0]+.37,z=columnSpacing+.37;
   const back=ease(widen/.28),middle=ease((widen-.26)/.34),front=ease((widen-.60)/.36);
   const merge=ease((widen-.71)/.29);
   const visibility=fade*ease((widen-.72)/.28);
   const labelStyle={color:colors.dimension,background:colors.background,alpha:visibility};
   layerTargets=layerX.map((x,index)=>{
    const fill=diagramMode==='wide'?layerFlash(now,index):0;
    for(const [offset,alpha] of [
     [-back*columnSpacing,1],[(middle-1)*columnSpacing,middle],[front*columnSpacing,front]
    ])painter.fog(x,y,.30,fogColors[index],fade*(1-merge)*alpha,offset);
    const points=painter.fog(x,y,z,fill?'#adffe9':fogColors[index],visibility*(.83+fill*.17));
    if(diagramMode==='wide')locate(painter,'layer-'+index,[x,0,0],.22,0);
    return {points,index,depth:painter.project([x,0,0]).depth};
   }).sort((a,b)=>b.depth-a.depth);
   const first=layerX[0],last=layerX.at(-1);
   for(const [stage,[from,to]] of [[-4.45,first],[first,0],[0,last],[last,4.45]].entries()){
    for(const row of [-1,0,1]){
     const path=[[from,row*y*.48,0],[to,row*y*.48,0]];
     if(diagramMode==='wide')pulse(painter,path,now,stage*layerStep+(row+1)*25,layerStep);
    }
   }
   const near=z*.70,top=y+.38,bottom=-y-.57;
   painter.measure([[first,top,-z],[first,top,z]],[[first,y,-z],[first,y,z]],
    '3 oszlop',{...labelStyle,offset:painter.w<540?-10:11});
   painter.measure([[first-.36,-y,z+.26],[first-.36,y,z+.26]],[[first,-y,z],[first,y,z]],
    '5 sor',{...labelStyle,side:-1});
   painter.measure([[first,bottom,near],[last,bottom,near]],[[first,-y,near],[last,-y,near]],'3 réteg',labelStyle);
  }
  function layerFlash(now,layer){
   return Math.max(0,1-Math.abs(now-signalAt-(layer+1)*layerStep)/210);
  }
  function narrowNetwork(painter,assembly,growth,rows,colors,fade,now,widen){
   const spread=ease(assembly);
   const shift=ease((growth-.09)/.22),second=ease((growth-.29)/.24),third=ease((growth-.57)/.25);
   const fog=ease((growth-.86)/.14);
   const positions=layerX.map((x,layer)=>rows.map((y,i)=>{
    if(layer===1)return [mix(layerX[0],x,second),y,0];
    if(layer===2)return [mix(0,x,third),y,0];
    const seed=i===2?center:[0,i<2?5.8:-5.8,0];
    return mixPoint(seed,[x*shift,y,0],spread);
   }));
   const ins=rows.map(y=>[inputX,y,0]),outs=rows.map(y=>[outputX,y,0]);
   const visibility=fade*ease(assembly/.42);
   const edgeVisibility=visibility*ease((assembly-.27)/.65)*mix(.54,.18,fog);
   const links=[1,ease((growth-.43)/.16),ease((growth-.72)/.17)];
   const layered=diagramMode==='layered';
   for(let layer=0;layer<3;layer++){
    if(!links[layer])continue;
    const from=layer===0?ins:positions[layer-1];
    from.forEach((a,i)=>positions[layer].forEach(b=>{
     painter.line([a,b],colors.wire,edgeVisibility*links[layer],1.08,true);
     if(layered||diagramMode==='network'){
      const duration=layered?layerStep:470;
      const offset=layered?i*14:0;
      pulse(painter,[a,b],now,layer*duration+offset,duration-offset,.64);
     }
    }));
   }
   const ports=visibility*ease((assembly-.54)/.43);
   const active=diagramMode==='network';
   const activeIO=active&&Math.abs(painter.facing)>.34;
   const liveIO=layered&&Math.abs(painter.facing)>.34;
   const automatic=layered||(widen>0&&liveInputs);
   const inputs=automatic?liveInputs:state.networkInputs??Lab.unitInputs;
   const outputs=automatic?liveOutputs:narrowValues[growth<.5?0:2];
   const nodes=[1,ease((growth-.29)/.10),ease((growth-.57)/.10)];
   positions.forEach((layer,i)=>{
    if(!nodes[i])return;
    if(fog&&widen===0){
     const [x]=layer[2],y=rows[0]+.46;
     const glow=layered?layerFlash(now,i):active?Math.max(0,1-Math.abs(now-signalAt-470)/170):0;
     const points=painter.fog(x,y,.42,glow?'#b8f9ea':fogColors[i],fog*(.69+.31*glow));
     if(layered){
      locate(painter,'layer-'+i,layer[2],.24,0);
      layerTargets.push({points,index:i,depth:painter.project(layer[2]).depth});
      layer.forEach(point=>{
       const spot=painter.project(point);
       nodeTargets.push({...spot,key:'layer-'+i,index:i,radius:spot.size*.43});
      });
     }
    }
    layer.forEach((point,j)=>{
     const custom=i===0&&j===2,radius=custom?.26:.21;
     const tone=custom?dark:narrowValues[i][j]!==0?layersDark[i]:inactive;
     const glow=layered?layerFlash(now,i):0;
     painter.ball(point,radius,tone,visibility*nodes[i]*(1-fog*.89));
     if(glow)painter.ball(point,radius,mint,glow*.62);
     if(active){
      const spot=painter.project(point);
      locate(painter,'node-'+j,point,radius,0);
      nodeTargets.push({...spot,key:'node-'+j,index:j,radius:(radius+.12)*spot.size});
     }
    });
   });
   for(let i=0;i<5;i++){
    const radius=.38;
    const before=ports*(1-ease(growth/.13)),after=ports*ease((growth-.84)/.14);
    const outAlpha=before+after;
    painter.line([positions[0][i],outs[i]],colors.positive,before*.94,1.2,true);
    painter.line([positions[2][i],outs[i]],colors.positive,after*.94,1.2,true);
    if(active)pulse(painter,[positions[0][i],outs[i]],now,470,470);
    if(layered)pulse(painter,[positions[2][i],outs[i]],now,3*layerStep,layerStep);
    painter.slab(ins[i],radius*1.35,radius*.80,.10,steel,ports,8);
    painter.slab(outs[i],radius*1.66,radius*.80,.10,mint,outAlpha,8);
    if(activeIO){
     locate(painter,'networkInputs-'+i,ins[i],radius,.10);
     locate(painter,'networkOutput-'+i,outs[i],radius,.10);
    }else if(liveIO){
     locate(painter,'layeredInput-'+i,ins[i],radius,.10);
     locate(painter,'layeredOutput-'+i,outs[i],radius,.10);
    }else{
     painter.text(ins[i],.10,[letters[i]+' '+inputs[i]],.19,'#f8fbff',ports);
     painter.text(outs[i],.10,[outputs[i]],.19,'#f8fbff',outAlpha);
    }
   }
   io.hidden=!activeIO;
   layeredIO.hidden=!liveIO;
  }
  function diagramLayout(w,h,rows,assembling,widen){
   const space=cameraSpace({yaw:home.yaw-.52*widen,pitch:home.pitch+.16*widen});
   const bounds=(x0,x1,y0,y1,z0,z1)=>[x0,x1].flatMap(x=>[y0,y1].flatMap(y=>[z0,z1].map(z=>[x,y,z])));
   const row=rows[0];
   const circuit=[
    ...bounds(-5.90,-4.82,-row-.36,row+.36,-.06,.06),
    ...bounds(-4.18,4.18,-row-.76,row+.76,-.39,.14),
    ...bounds(4.85,5.92,-.38,.38,-.06,.06)
   ];
   const network=bounds(-5.87,6.03,-row-.4,row+.4,-.14,.14);
   const wide=[
    ...bounds(-3.31,2.95,-row-.94,row+.76,-2.82,3.08),
    [-4.45,0,0],[4.45,0,0]
   ];
   const top=compact.matches?36:68,bottom=compact.matches?10:21;
   const fitted=points=>fitModel(points.map(space),w,h,{top,bottom});
   const from=assembling<1?fitted(circuit):fitted(network);
   const to=fitted(assembling<1?network:wide);
   const t=assembling<1?ease(assembling):ease(widen);
   return Object.fromEntries(Object.keys(from).map(key=>[key,mix(from[key],to[key],t)]));
  }
  function draw(now){
   frame=0;
   if(!renderer||!state||timeline<=0||timeline>=5)return;
   if(pendingOutputs&&diagramMode==='layered'&&now-signalAt>=4*layerStep)publishLayered();
   const widen=clamp(timeline-3);
   const growth=ease(clamp(timeline-2));
   const assembling=clamp(timeline-1);
   const w=viewport.clientWidth,h=viewport.clientHeight;
   if(!w||!h)return;
   const baseGap=clamp((11.65*h/w*.88-1.10)/4,state.directRelu?1.26:.83,2.21);
   const gap=compact.matches?mix(baseGap,.72,ease(widen)):baseGap;
   const rows=letters.map((_,i)=>(2-i)*gap);
   const layout=diagramLayout(w,h,rows,assembling,widen);
   const painter=renderer.frame({...view,yaw:view.yaw-.52*widen,pitch:view.pitch+.16*widen,layout});
   if(!painter)return;
   const style=getComputedStyle(root);
   const tone=name=>style.getPropertyValue('--diagram-'+name).trim();
   const colors={wire:tone('wire'),positive:tone('positive'),negative:tone('negative'),
    panel:tone('panel'),dimension:tone('dimension'),background:style.getPropertyValue('--paper').trim()};
   root.dataset.fitArea=layout.area.toFixed(3);
   viewport.style.setProperty('--diagram-row',gap*painter.unit+'px');
   layerTargets=[];
   nodeTargets=[];
   partTargets=[];
   anchors.clear();
   if(timeline<1.93)casing(painter,clamp(timeline),assembling,rows,colors);
   else root.dataset.fanout='0';
   if(timeline<1.65)circuit(painter,timeline,rows,colors,now);
   if(assembling>.56){
    const fade=1-clamp(timeline-4),width=widen>0?15:5;
    const depth=growth>0?3:1;
    if(widen<.4)narrowNetwork(painter,ease((assembling-.56)/.44),growth,rows,colors,fade*(1-ease(widen/.4)),now,widen);
    if(widen>0)expandedNetwork(painter,rows,colors,widen,fade,now);
    root.dataset.nodes=String(width*depth);
    root.dataset.denseLinks=String((depth-1)*width**2);
    root.dataset.inputLinks=String(width**2);
    root.dataset.depth=String(depth);
   }
   painter.finish();
   annotation.place(anchors.get(mark),compact.matches&&diagramMode==='wide'?{extraTop:25,bottom:40}:undefined);
   if(timeline<1&&mapping){
    const seam=mix(-35,painter.w+35,timeline);
    for(let i=0;i<24;i++){
     const drift=Math.sin(i*1.41+timeline*12)*24;
     const y=(i+.45)*painter.h/24+Math.cos(i*13.7+timeline*18)*9;
     painter.spark(seam+drift,y,1+(i%4)*.43,Math.sin(timeline*Math.PI)*(.27+(i%5)*.11));
    }
   }
   const duration=diagramMode==='digital'||diagramMode==='network'?1100:4*layerStep+58;
   if(now-signalAt<duration)queue();
  }
  function signal(){
   if(reduced.matches)return;
   signalAt=performance.now();
   queue();
  }
  function sample(manual=false){
   const previous=wideOutputs;
   let inputs;
   do{
    inputs=Lab.wideSample(sampleIndex++);
    wideOutputs=Lab.denseNetwork(inputs,state.configured).at(-1);
   }while(manual&&previous&&wideOutputs.every((number,i)=>number===previous[i]));
   onSample(inputs,wideOutputs,manual?previous:null);
  }
  function nextSample(){
   if(diagramMode!=='wide'||!state)return;
   paused.add('wide');
   updateWaves();
   sample(true);
   signal();
  }
  function publishLayered(){
   if(!pendingOutputs)return;
   liveOutputs=pendingOutputs;
   pendingOutputs=null;
   show('layeredOutput',liveOutputs);
  }
  function sampleLayered(){
   publishLayered();
   const next=letters.map(()=>Math.floor(Math.random()*9)-4);
   if(next.every((value,i)=>value===liveInputs[i]))next[0]=next[0]===4?3:next[0]+1;
   liveInputs=next;
   pendingOutputs=Lab.denseNetwork(next,state.configured).at(-1);
   show('layeredInput',next);
   if(reduced.matches)publishLayered();
  }
  function updateWaves(){
   clearInterval(waveTimer);
   const wide=diagramMode==='wide';
   const layered=diagramMode==='layered';
   const handEdited=edited.has(diagramMode);
   const running=!paused.has(diagramMode);
   send.hidden=!(wide||layered||handEdited&&!reduced.matches);
   send.textContent=wide||layered?(running?'Minták szüneteltetése':'Minták folytatása'):
    (running?'Jel szüneteltetése':'Jel folytatása');
   if(layered&&!running&&pendingOutputs&&!reduced.matches){queue();return;}
   signalAt=-Infinity;
   const advance=()=>{
    if(wide&&state)sample();
    if(layered&&state)sampleLayered();
    signal();
   };
   if(layered&&!running)publishLayered();
   if(!send.hidden&&running){
    advance();
    if(diagramMode!=='network')waveTimer=setInterval(advance,layered?layerPeriod:wavePeriod);
   }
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
  function hitPart(event){
   const bounds=viewport.getBoundingClientRect();
   const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
   const inside=points=>{
    const areas=points.map(({x:a,y:b},i)=>{
     const c=points[(i+1)%points.length];
     return (c.x-a)*(y-b)-(c.y-b)*(x-a);
    });
    return areas.some(area=>Math.abs(area)>.01)&&
     (areas.every(area=>area>=-.01)||areas.every(area=>area<=.01));
   };
   if(diagramMode==='digital'){
    return partTargets.filter(part=>part.faces.some(inside)).sort((a,b)=>b.depth-a.depth)[0];
   }
   const node=nodeTargets.filter(node=>Math.hypot(node.x-x,node.y-y)<=node.radius).sort((a,b)=>b.depth-a.depth)[0];
   if(node)return node;
   const layer=layerTargets.filter(({points})=>inside(points)).sort((a,b)=>b.depth-a.depth)[0];
   if(layer)return {...layer,key:'layer-'+layer.index};
  }
  function inspect(index,key){
   mark=key;
   const mode=diagramMode==='network'&&!key.startsWith('node-')?'networkIO':diagramMode;
   annotation.describe(...onInspect(mode,index));
   if(key.startsWith('layer-'))root.dataset.selectedLayer=String(index+1);
   if(key.startsWith('node-'))root.dataset.selectedNode=String(index+1);
   queue();
  }
  viewport.addEventListener('pointerdown',e=>{
   if(root.inert||e.button!==0)return;
   const face=state.onInput&&!e.target.closest('button')&&hitPart(e);
   const rim=face?.key?.startsWith('unitWeights-')&&
     !(state.threshold!==undefined&&face.key==='unitWeights-0');
   const dial=e.target.closest('.diagram-number')||
     (rim&&controls.get(face.key).querySelector('.diagram-number'));
   if(dial){
    const [field,i]=dial.closest('[data-control]').dataset.control.split('-');
    drag={dial,field,index:Number(i),x:e.clientX,y:e.clientY,steps:0,rim};
    (rim?viewport:dial).setPointerCapture(e.pointerId);
    return;
   }
   if(e.target.closest('button'))return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
   viewport.focus({preventScroll:true});
   viewport.setPointerCapture(e.pointerId);
  },options);
  viewport.addEventListener('pointermove',e=>{
   if(root.inert)return;
   if(!drag){
    const hit=hitPart(e);
    viewport.style.cursor=state.onInput&&hit?.key.startsWith('unitWeights-')&&
     !(state.threshold!==undefined&&hit.key==='unitWeights-0')?'ns-resize':hit?'pointer':'';
    return;
   }
   if(drag.dial){
    if(drag.rim&&e.pointerType==='touch'&&!NeuronProjection.isModelDrag(drag,e))return;
    const next=Math.trunc((drag.y-e.clientY)/18);
    if(next!==drag.steps){
     drag.moved=true;
     const direction=Math.sign(next-drag.steps);
     while(drag.steps!==next){
      stepValue(drag.field,drag.index,direction);
      drag.steps+=direction;
     }
    }
    return;
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(NeuronProjection.isModelDrag(drag,e,4))changeView(drag.yaw+dx*.012,drag.pitch-dy*.012,view.zoom);
  },options);
  viewport.addEventListener('pointerup',e=>{
   if(drag?.dial){
    if(drag.rim){
     if(!drag.moved)inspect(0,'unitWeights-'+drag.index);
    }else if(drag.moved){
     const prevent=event=>{event.stopPropagation();event.preventDefault();};
     drag.dial.addEventListener('click',prevent,{once:true});
     const dial=drag.dial;
     setTimeout(()=>dial.removeEventListener('click',prevent),400);
    }
    drag=null;
    return;
   }
   const hit=drag&&!drag.moved&&hitPart(e);
   if(hit){if(!state.onInput?.(hit.key))inspect(hit.index,hit.key);}
   else if(drag&&!drag.moved){
    mark='';
    queue();
   }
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
   if(e.key==='Escape'){
    mark='';
    queue();
   }
   if(e.target!==viewport||root.inert)return;
   const yaw={ArrowLeft:-.17,ArrowRight:.17}[e.key]||0;
   const pitch={ArrowDown:.17,ArrowUp:-.17}[e.key]||0;
   const zoom={'+':.15,'-':-.15}[e.key]||0;
   if(e.key==='Home')restore();
   else if(yaw||pitch||zoom)changeView(view.yaw+yaw,view.pitch+pitch,view.zoom+zoom);
   else if(e.key==='Enter'&&!send.hidden&&!paused.has(diagramMode))signal();
   else return;
   e.preventDefault();
  },options);
  function stepValue(field,index,delta){
   if(!onStep(field,index,delta,diagramMode))return;
   if(!edited.has(diagramMode)){
    edited.add(diagramMode);
    delete root.dataset.hint;
    updateWaves();
   }else if(!paused.has(diagramMode))signal();
  }
  root.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button||root.inert)return;
   const {step,index,delta,diagramCamera,diagramLayer,diagramNode,diagramPart,editStep}=button.dataset;
   if(editStep){
    const [field,i]=selection.value.split('-');
    stepValue(field,Number(i),Number(editStep));
   }else if(step){
    stepValue(step,Number(index),Number(delta));
   }else if(diagramLayer!==undefined)inspect(Number(diagramLayer),button.dataset.control);
   else if(diagramNode!==undefined)inspect(Number(diagramNode),button.dataset.control);
   else if(diagramPart!==undefined){
    const key=button.closest('[data-control]').dataset.control;
    if(!state.onInput?.(key))inspect(Number(diagramPart),key);
   }
   else if(diagramCamera==='home')restore();
   else if(diagramCamera)changeView(view.yaw,view.pitch,view.zoom+Number(diagramCamera)*.15);
   else if(button===send){
    if(!paused.delete(diagramMode))paused.add(diagramMode);
    updateWaves();
   }
  },options);
  selection.addEventListener('change',refreshEditor,options);
  reduced.addEventListener('change',updateWaves,options);
  const resize=new ResizeObserver(queue);
  resize.observe(viewport);
  syncView();
  return {values,nextSample,redraw:queue,pose:()=>({...view}),restore,
   activate(phase){
    diagramMode=phase;
    mark='';
    annotation.place(null);
    delete root.dataset.selectedLayer;
    delete root.dataset.selectedNode;
    delete root.dataset.hint;
    if((phase==='digital'||phase==='network')&&!edited.has(phase))root.dataset.hint=phase;
    const playing=phase==='network'||phase==='layered'||phase==='wide';
    root.inert=phase!=='digital'&&!playing;
    detail.hidden=phase!=='digital';
    io.hidden=phase!=='network';
    layeredIO.hidden=phase!=='layered';
    modelButtons.forEach(button=>{button.hidden=true;});
    viewport.style.cursor='';
    toolbar.hidden=root.inert;
    editor.hidden=phase!=='digital'&&phase!=='network';
    const field=phase==='digital'?'unitWeights':'networkInputs';
    editFields.forEach(group=>{group.hidden=group.disabled=group.dataset.editField!==field;});
    if(!selection.value.startsWith(field+'-'))selection.value=field+'-0';
    if(phase==='layered'){
     liveInputs=state.networkInputs??Lab.unitInputs;
     liveOutputs=Lab.denseNetwork(liveInputs,state.configured).at(-1);
     show('layeredInput',liveInputs);
     show('layeredOutput',liveOutputs);
    }
    pendingOutputs=null;
    updateWaves();
    refreshReadouts();
   },
   paint(progress,source,immediate){
    timeline=progress;mapping=source;
    const qwen=clamp(progress-4);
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
 return {markup,mount};
})();
