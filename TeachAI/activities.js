'use strict';
(()=>{
 const M=VisionModel,{$,pad,icon,gameMenu,two,pinch,prepare,modal}=VisionStage;
 const {games}=LessonData,sessions=games.map(()=>M.initial());
 const stage=$('#special'),actions=$('#actions'),cue=$('#cue'),prompt=$('#prompt');
 let current=0,controller,viewport;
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
   viewport?.show([],null);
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
     stage.innerHTML=two;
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
   document.body.dataset.depth=s.micro;
   cue.textContent=['1 / 3 · Agy','2 / 3 · Sejthálózat','3 / 3 · Idegsejt'][s.micro];
   if(s.micro===2){
     $('#caption').textContent='Indíts el egy jelet!';
     prompt.textContent='Érintsd meg a C-t egyszer. Várj egy kicsit, majd koppints rá többször gyorsan!';
     stage.innerHTML=VisionStage.bioMarkup();
     const done=()=>{s.fired=true;document.body.dataset.solved='true';cue.textContent='✓ Akciós potenciál';};
     NeuronScenes.mount($('#biological-neuron'),done);
     if(s.fired)done();
     pinch(stage,factor=>{
       const pose=NeuronScenes.bioPose();pose.zoom=M.clamp(pose.zoom*factor,.65,2.4);
       NeuronScenes.restoreBio(pose,0);
     },signal);
     signal.addEventListener('abort',()=>NeuronScenes.mount(null));
     actions.innerHTML='<button id="tissue">Vissza a sejtekhez</button>';
     $('#tissue').onclick=()=>{s.micro=1;render();};
     return;
   }
   stage.hidden=true;work.hidden=false;
   prompt.textContent=s.micro?'Nagyíts tovább a középső sejtre!':'Forgasd egy ujjal, két ujjal nagyíts bele az agyba!';
   function deepen(){
     if(signal.aborted||s.micro>1)return;
     s.micro++;render();
   }
   if(!viewport)viewport=ModelViewport.mount(work,()=>({agy:sessions[1]}),(_,key)=>{
     if(key==='focus'&&current===1){sessions[1].micro++;render();}
   });
   viewport.show([{id:'agy'}],'agy');viewport.cameraControl('home');
   let zoom=1;
   pinch(work,(factor,ratio,end)=>{
     zoom=M.clamp(zoom*factor,.65,2.5);
     viewport.cameraControl(factor);
     if(zoom>1.3)deepen();
     else if(end&&zoom<.78&&s.micro){s.micro--;render();}
   },signal);
   actions.innerHTML=`<div class="row">${s.micro?'<button id="out">Vissza</button>':''}<button id="closer">${icon('lens')}${s.micro?'Egyetlen sejt':'Nagyítás'}</button></div>`;
   $('#closer').onclick=deepen;
   if(s.micro)$('#out').onclick=()=>{s.micro--;render();};
 }
 function sensors(s,signal){
   prompt.textContent='Érintsd meg a változó bemenetet! Csak ennek a súlyát állítsd úgy, hogy a kimenet mindig 6 legyen.';
   stage.innerHTML=VisionStage.digitalMarkup();
   actions.innerHTML=`<div class="instrument">
     <div class="readings"><strong>Kimenet <output id="outgoing"></output></strong>
       <div id="weight"><span id="chosen"></span><button id="less" aria-label="Súly csökkentése">−</button>
       <output id="value"></output><button id="more" aria-label="Súly növelése">+</button></div>
     </div>
     <div class="trial-row"><button id="test">Három zajpróba</button>
       <div id="results" role="status">${M.probes.map(c=>`<div><small>C = ${c}</small><b>–</b></div>`).join('')}</div>
     </div></div>`;
   let probe=null,interval=0;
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
     diagram.values({directRelu:true,autoSignal:true,unitInputs:inputs,unitWeights:s.weights,onInput:key=>{
       if(!key.startsWith('inputs-'))return false;
       edit(Number(key.split('-')[1]));return true;
     }});
     stage.querySelectorAll('.diagram-fixed-input').forEach((el,k)=>{
       el.setAttribute('aria-pressed',String(j===k));el.setAttribute('aria-label',`${'ABCDE'[k]} bemenet, ${inputs[k]}`);
     });
     $('#chosen').textContent=j===null?'Súly':'ABCDE'[j]+' súlya';
     $('#value').textContent=j===null?'–':s.weights[j];
     $('#less').disabled=j===null||s.weights[j]===-2||probe!==null;
     $('#more').disabled=j===null||s.weights[j]===2||probe!==null;
     $('#outgoing').textContent=M.outgoing(s.weights,inputs[2]);
     $('#test').disabled=probe!==null;
     $('#results').querySelectorAll('b').forEach((el,k)=>{
       el.textContent=s.results[k]??'–';el.parentNode.classList.toggle('live',k===probe);
     });
     const complete=s.results.length===3&&probe===null,ok=complete&&M.stable(s.weights);
     document.body.dataset.solved=String(ok);
     cue.textContent=ok?'✓ Mindhárom 6':complete?'Próbáld másik súllyal!':probe!==null?'Zajpróba…':j===null?'Keresd a változó jelet.':'Ellenőrizd a kimenetet!';
   }
   $('#less').onclick=()=>edit(s.sensor,-1);$('#more').onclick=()=>edit(s.sensor,1);
   $('#test').onclick=()=>{
     s.results=[];let i=0;
     function run(){
       if(i===3){clearInterval(interval);probe=null;refresh();return;}
       probe=i;s.results.push(M.outgoing(s.weights,M.probes[i++]));refresh();
     }
     run();interval=setInterval(run,650);
   };
   refresh();diagram.activate('digital');diagram.paint(1,undefined,true);
   const noisy=setInterval(()=>{if(probe===null&&!document.hidden){s.tick++;refresh();}},1250);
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
