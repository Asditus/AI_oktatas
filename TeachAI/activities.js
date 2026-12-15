'use strict';
(()=>{
 const M=VisionModel,{$,pad,icon,gameMenu,two,pinch,prepare,modal}=VisionStage;
 const {games}=LessonData,sessions=games.map(()=>M.initial());
 const stage=$('#special'),actions=$('#actions'),cue=$('#cue'),prompt=$('#prompt');
 let current=0,controller;
 function navigate(i){
   if(games[i])location.hash='diak/'+games[i].id;
 }
 function route(){
   const key=location.hash.split('/')[1],dest=key==='sejt'?'agy':key;
   current=Math.max(0,games.findIndex(g=>g.id===dest));
   if(key==='sejt')sessions[current].micro=2;
   render();
 }
 function render(){
   controller?.abort();controller=new AbortController();
   prepare();
   const s=sessions[current],game=games[current],{signal}=controller;
   document.body.dataset.station=game.id;
   document.title=game.title+' · TeachAI';
   const welcome=game.id==='kep'&&!s.grid;
   document.body.classList.toggle('welcome',welcome);
   $('#current').textContent=game.title;$('#counter').textContent=pad(current+1)+' / 04';
   $('#caption').textContent=welcome?'Milyen számjegyet látsz?':game.title;
   $('#prev').disabled=!current;
   $('#next').hidden=current===games.length-1||welcome;
   $('#reset').hidden=welcome||game.id==='iras';
   $('#dock').hidden=welcome;
   if(welcome){
     stage.innerHTML='<div class="specimen">'+two+'</div>';
     actions.innerHTML='<p>Várd meg a tanárod jelzését!</p><button id="begin" class="primary">Bontsd képpontokra '+icon('right')+'</button>';
     $('#begin').onclick=()=>{s.grid=true;render();};
   }else if(game.id==='kep')PixelBoard.mount(s,signal);
   else if(game.id==='agy')brain(s,signal);
   else if(game.id==='suly')sensors(s,signal);
   else if(game.id==='iras')VisionStage.handwriting(stage,s,signal,false);
   window.scrollTo(0,0);
 }
 function brain(s,signal){
   const work=$('#workshop');
   let depth=s.micro,animation=0,cell=null;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const scope=Microscope.mount(work,signal,{
     onStep:delta=>travelTo(M.clamp(s.micro+delta,0,2)),
     onField:(value,rotation)=>{if(cell&&value>.14)NeuronScenes.setField(value,rotation);}
   });
   function focusCell(){
     if(cell)return;
     stage.innerHTML=VisionStage.bioMarkup();
     cell=$('#biological-neuron');
     NeuronScenes.mount(cell,()=>{
       s.fired=true;document.body.dataset.solved='true';cue.textContent='✓ Akciós potenciál';
     },undefined,1,VisionStage.chargeTrace(cell,signal));
   }
   function preview(value){
     depth=M.clamp(value,0,2);
     stage.hidden=depth<=.14;
     stage.inert=s.micro!==2;
     stage.style.opacity=String(NeuronProjection.ease((depth-.14)/.78));
     stage.style.pointerEvents=s.micro===2?'':'none';
     stage.classList.toggle('tissue',depth<2);
     if(!stage.hidden&&!cell)focusCell();
     if(stage.hidden&&cell)NeuronScenes.setField(2);
     scope.focus(depth);
   }
   function settle(value){
     s.micro=value;
     document.body.dataset.depth=value;
     cue.textContent=['1 / 3 · Agy','2 / 3 · Sejthálózat',s.fired?'✓ Akciós potenciál':'3 / 3 · Idegsejt'][value];
     document.body.dataset.solved=String(value===2&&s.fired);
     $('#caption').textContent=value===2?'Indíts el egy jelet!':games[current].title;
     prompt.textContent=['Forgasd az agyat, majd két ujjal nagyíts a felszín alá!',
       'Kövesd a fényjelet a középső sejtig. Nagyíts rá!',
       'Koppints a C-re egyszer. Várj, amíg a jelző visszaáll. Most koppints rá többször gyorsan!'][value];
     actions.innerHTML='<div class="scope-nav"></div>';
     const nav=actions.firstChild;
     if(value>0){
       nav.innerHTML=`<button id="${value===2?'tissue':'out'}">${icon('left')}${value===2?'Sejthálózat':'Agy'}</button>`;
       nav.firstChild.onclick=()=>travelTo(value-1);
     }
     if(value<2){
       nav.insertAdjacentHTML('beforeend',`<button id="closer">${icon('lens')}${value?'Egyetlen sejt':'Nagyítás'}</button>`);
       $('#closer').onclick=()=>travelTo(value+1);
     }
     preview(value);
   }
   function travelTo(target){
     cancelAnimationFrame(animation);
     if(Math.abs(target-depth)<.018){settle(target);return;}
     const start=depth,begin=performance.now();
     function frame(now){
       const t=reduced.matches?1:Math.min(1,(now-begin)/620);
       preview(start+(target-start)*t*t*(3-2*t));
       if(t<1)animation=requestAnimationFrame(frame);else settle(target);
     }
     frame(begin);
   }
   pinch(work,(factor,ratio,end)=>{
     cancelAnimationFrame(animation);
     if(end){travelTo(Math.round(depth));return;}
     preview(M.clamp(depth+Math.log(factor)/Math.log(1.55),Math.max(0,s.micro-1),Math.min(2,s.micro+1)));
   },signal);
   pinch(stage,factor=>{
     if(s.micro!==2)return;
     const pose=NeuronScenes.bioPose();pose.zoom=M.clamp(pose.zoom*factor,.65,2.4);
     NeuronScenes.restoreBio(pose,0);
   },signal);
   signal.addEventListener('abort',()=>{
     cancelAnimationFrame(animation);NeuronScenes.mount(null);
     stage.style.removeProperty('opacity');stage.style.removeProperty('pointer-events');stage.inert=false;
     stage.classList.remove('tissue');
   });
   settle(depth);
 }
 function sensors(s,signal){
   prompt.textContent='Melyik jel ingadozik? Csak annak a súlyát állítsd. A cél minden próbán 6.';
   stage.innerHTML=VisionStage.digitalMarkup();
   actions.innerHTML=`<div class="instrument">
     <div class="traces" role="group" aria-label="Az érzékelők utolsó nyolc mérése">
       ${[...'ABCDE'].map((name,i)=>`<button type="button" class="trace" data-trace="${i}" aria-label="${name} bemenet kiválasztása"><span>${name}</span><svg viewBox="0 0 80 25" preserveAspectRatio="none" aria-hidden="true"><path class="trace-grid" d="M0 5H80M0 13H80M0 21H80"/><path class="trace-line"/><circle r="2.1"/></svg></button>`).join('')}
     </div>
     <div class="readings"><strong>Kimenet <output id="outgoing"></output></strong>
       <div id="weight"><span id="chosen"></span><button id="less" aria-label="Súly csökkentése">−</button>
       <output id="value"></output><button id="more" aria-label="Súly növelése">+</button></div>
     </div>
     <div class="trial-row"><button id="test">Három zajpróba</button>
       <div id="results" role="status">${M.probes.map((_,k)=>`<div><small>${k+1}. próba</small><b>–</b></div>`).join('')}</div>
     </div></div>`;
   let probe=null,interval=0;
   // Show a full sweep of the same deterministic stream the instruments read.
   const bank=[...actions.querySelectorAll('.trace')];
   const history=Array.from({length:8},(_,i)=>M.signal((s.tick+i+1)%8));
   function record(inputs){history.shift();history.push([...inputs]);}
   bank.forEach((button,j)=>button.onclick=()=>edit(j));
   function traces(selected){
     bank.forEach((button,j)=>{
       const points=history.map((v,i)=>[2+i*10.8,23-v[j]*2.8]);
       const [x,y]=points.at(-1);
       button.querySelector('.trace-line').setAttribute('d','M'+points.map(p=>p.join(' ')).join('L'));
       const dot=button.querySelector('circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);
       button.setAttribute('aria-pressed',String(j===selected));
       button.setAttribute('aria-label',`${'ABCDE'[j]} bemenet, utolsó mérések: ${history.map(v=>v[j]).join(', ')}`);
       button.disabled=probe!==null;
     });
   }
   const diagram=NeuronDiagram.mount($('#digital-neuron'),(field,j,d)=>{
     if(field!=='unitWeights'||probe!==null)return false;
     edit(j,d);return true;
   },(_,j)=>['A jel útja',['A súly megszorozza a jelet.','Az öt szorzat összeadódik.','A kapu a pozitív összeget engedi tovább.','A kapu itt érvényesül.','Érintsd meg a változó jelet.','Ezt kapja a következő réteg.'][j]],()=>{},{signal});
   function edit(j,d=0){
     if(j===null||probe!==null)return;
     s.sensor=j;
     if(d){s.weights[j]=M.clamp(s.weights[j]+d,-2,2);s.results=[];}
     refresh();
   }
   function refresh(){
     const inputs=M.signal(s.tick),j=s.sensor;
     if(probe!==null)inputs[2]=M.probes[probe];
     diagram.values({directRelu:true,autoSignal:true,selectedSensor:j,unitInputs:inputs,unitWeights:s.weights,onInput:key=>{
       if(!key.startsWith('inputs-'))return false;
       edit(Number(key.split('-')[1]));return true;
     }});
     stage.querySelectorAll('.diagram-fixed-input').forEach((el,k)=>{
       el.setAttribute('aria-pressed',String(j===k));el.setAttribute('aria-label',`${'ABCDE'[k]} bemenet, ${inputs[k]}`);
     });
     traces(j);
     $('#chosen').textContent=j===null?'Súly':'ABCDE'[j]+' súlya';
     $('#value').textContent=j===null?'–':s.weights[j];
     $('#less').disabled=j===null||s.weights[j]===-2||probe!==null;
     $('#more').disabled=j===null||s.weights[j]===2||probe!==null;
     $('#outgoing').textContent=M.outgoing(s.weights,inputs[2]);
     $('#test').disabled=probe!==null;
     $('#results').querySelectorAll('b').forEach((el,k)=>{
       const present=s.results[k]!==undefined;
       el.textContent=s.results[k]??'–';
       el.previousElementSibling.textContent=present?'C = '+M.probes[k]:(k+1)+'. próba';
       el.parentNode.dataset.verdict=present?(s.results[k]===6?'pass':'miss'):'';
       el.parentNode.classList.toggle('live',k===probe);
     });
     const complete=s.results.length===3&&probe===null,ok=complete&&M.stable(s.weights);
     document.body.dataset.solved=String(ok);
     cue.textContent=ok?'✓ Mindhárom 6':complete?(s.results.every(v=>v===6)?'Csak az ingadozó ág súlyát változtasd.':'Vesd össze a három kimenetet a 6-tal.'):probe!==null?'Zajpróba…':j===null?'Keresd a változó jelet.':`${'ABCDE'[j]} · ${inputs[j]} × ${s.weights[j]} = ${inputs[j]*s.weights[j]}`;
   }
   $('#less').onclick=()=>edit(s.sensor,-1);$('#more').onclick=()=>edit(s.sensor,1);
   $('#test').onclick=()=>{
     s.results=[];let i=0;
     function run(){
       if(i===3){clearInterval(interval);probe=null;record(M.signal(s.tick));refresh();return;}
       probe=i;record([2,1,M.probes[i],1,2]);s.results.push(M.outgoing(s.weights,M.probes[i++]));refresh();
     }
     run();interval=setInterval(run,650);
   };
   refresh();diagram.activate('digital');diagram.paint(1,undefined,true);
   const noisy=setInterval(()=>{if(probe===null&&!document.hidden){s.tick++;record(M.signal(s.tick));refresh();}},1250);
   pinch(stage,factor=>{
     const pose=diagram.pose();pose.zoom=M.clamp(pose.zoom*factor,.64,2.45);diagram.restore(pose,0);
   },signal);
   signal.addEventListener('abort',()=>{clearInterval(noisy);clearInterval(interval);diagram.dispose();});
 }
 $('#cue').setAttribute('role','status');
 $('#menu').onclick=()=>gameMenu(current);
 $('#next').onclick=()=>navigate(current+1);$('#prev').onclick=()=>navigate(current-1);
 $('#reset').onclick=()=>{sessions[current]=M.initial();if(!current)sessions[0].grid=true;render();};
 window.addEventListener('hashchange',()=>{modal.close();route();});
 route();
})();
