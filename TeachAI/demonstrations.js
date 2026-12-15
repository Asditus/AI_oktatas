'use strict';
const Demonstrations=(()=>{
 const {$,bioMarkup,digitalMarkup}=VisionStage,M=VisionModel;
 function biology({stage,frame,signal},art){
   const {k,id}=frame;
   if(k===0){Microscope.mount(stage,signal,{projection:true});return;}
   const {g,text,line,circle,teal,ink,orange}=art;
   stage.innerHTML=bioMarkup()+'<svg class="callouts" aria-hidden="true"></svg>';
   const cell=$('#biological-neuron'),labels=$('.callouts');
   const firing=k>=6;
   cell.classList.toggle('anatomy',!firing);
   const names=[['soma','Sejttest'],['nucleus','Sejtmag'],['dendrite','Dendrit'],['axon','Axon']];
   function annotate(){
     const p=NeuronScenes.correspondence()?.parts;
     if(!p||firing)return;
     const w=stage.clientWidth,h=stage.clientHeight;
     const landings=[[.17,.82],[.43,.14],[.13,.14],[.59,.78]];
     const size=Math.max(14,Math.min(w/36,h/15));
     labels.innerHTML=names.slice(0,k-1).map(([key,title],i)=>{
       const x=landings[i][0]*w,y=landings[i][1]*h;
       const strong=i===k-2,col=strong?orange:teal;
       const dy=y<h/2?1:-1,start=y+dy*size*.7;
       return line(`M${x} ${start}v${dy*size*.55}L${p[key].x} ${p[key].y}`,col,2.4)+
         circle(p[key].x,p[key].y,strong?5:3.4,col)+
         g(x,y,text(0,0,title,size,strong?col:ink,650));
     }).join('');
   }
   function notice(title){$('#prompt').textContent=title;}
   NeuronScenes.mount(cell,()=>notice('Az axonon futó jel elérte a következő sejteket.'),undefined,firing?.43:1,
     firing?VisionStage.chargeTrace(cell,signal,.43):undefined);
   const resize=new ResizeObserver(annotate);
   resize.observe(stage);annotate();
   // Follow the same space points after the teacher rotates the model.
   for(const event of ['pointermove','pointerup','wheel','keydown'])stage.addEventListener(event,annotate,{signal});
   if(firing){
     notice(k===6?'Figyeljétek, hogyan cseng le egyetlen inger hatása!':'Lassított felvétel · az ingerek hatása összeadódik.');
     const count=id==='egyszer'?1:5;
     const pulses=Array.from({length:count},(_,i)=>setTimeout(()=>NeuronScenes.stimulate(2),520+i*295));
     signal.addEventListener('abort',()=>pulses.forEach(clearTimeout));
   }
   signal.addEventListener('abort',()=>{resize.disconnect();NeuronScenes.mount(null);});
 }
 function morph({stage,signal},art){
   const studio=$('#studio');
   stage.innerHTML=bioMarkup()+digitalMarkup()+'<div class="neuron-scan"></div>';
   const bio=$('#biological-neuron'),digital=$('#digital-neuron');
   NeuronScenes.mount(bio,()=>{});
   const diagram=NeuronDiagram.mount(digital,()=>false,()=>['',''],()=>{},{signal});
   diagram.values({directRelu:true,unitInputs:[2,1,2,1,2],unitWeights:[1,1,1,1,1]});
   diagram.activate('transition');
   studio.dataset.scene='transition';studio.dataset.transition='digital';
   art.tween(signal,3100,t=>{
     const x=art.smooth(t);
     studio.style.setProperty('--scan',`calc(${x} * (100% + 70px) - 35px)`);
     studio.style.setProperty('--scan-light',Math.sin(x*Math.PI));
     const done=x===1;
     if(done){
       bio.hidden=true;
       diagram.activate('digital');
       digital.inert=true;
     }
     diagram.paint(x,done?undefined:NeuronScenes.correspondence(),true);
   },300);
   signal.addEventListener('abort',()=>{
     NeuronScenes.mount(null);diagram.dispose();delete studio.dataset.scene;delete studio.dataset.transition;
   });
 }
 function digital(args,art){
   const {stage,signal,frame}=args,{k}=frame;
   if(k===0)return morph(args,art);
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,number,tween}=art;
   const single=k<=4,noise=k===7;
   const weights=single?[1,1,k===1?2:k===2?-2:0,1,1]:[1,1,k===6?-3:noise?-1:1,1,1];
   const blank=k===3;
   function draw(tick){
     const data=noise?M.signal(tick):[2,1,single||k===6?3:2,1,2];
     const total=Lab.reluNeuron(weights,data);
     const port=(x,y,n,col,w=104,h=62)=>rect(x-w/2,y-h/2,w,h,col,12)+text(x,y,n,h===43?28:35,milk,650);
     const caption=(x,t)=>text(x,36,t,25,muted,550);
     const rows=data.map((n,j)=>{
       const y=114+j*89,c=weights[j]<0?orange:teal;
       const active=!single||j===2;
       const wire=`M112 ${y}H307L600 292`;
       return `<g opacity="${active?1:.14}">${line(wire,c,4)}
         ${port(113,y,'ABCDE'[j]+'  '+n,ink,123)}
         ${circle(303,y,38,c)}${text(303,y,'× '+number(weights[j]),29,milk)}
         ${single&&active||!single?port(422,y+(292-y)*.40,blank?'?':number(n*weights[j]),active?c:ink,76,43):''}</g>`;
     }).join('');
     const circuit=line('M600 292H1104',teal,5)+arrow(1031,292)+circle(600,292,52,ink)+text(600,289,'+',57,milk)+
        port(727,292,number(total.sum),total.sum<0?orange:teal,86)+rect(822,242,142,100,ink,22)+text(893,292,'ReLU',36,milk)+
        port(1104,292,total.output,teal,117);
     stage.innerHTML=svg(caption(113,'Bemenet')+caption(303,'Súly')+caption(422,'Szorzat')+
       rows+(single?`<g opacity=".12">${line('M600 292H1104',teal,5)}${circle(600,292,52,ink)}</g>`+
       text(886,249,`3 × ${weights[2]<0?'(−2)':weights[2]} = ${blank?'?':number(3*weights[2])}`,67,ink)+
       (blank?'':text(886,344,k===1?'Erősíti a jelet':k===2?'Megfordítja az előjelet':'A szorzat mindig nulla',30,teal)):
       caption(600,'Összeg')+caption(893,'Kapu')+caption(1104,'Kimenet')+circuit+
       (noise?text(885,436,'Melyik bemenet változik?',32,orange):''))+
       `<g id="travellers"></g>`);
   }
   function pulse(){
     const dots=$('#travellers');
     tween(signal,1120,t=>{
       const a=Math.min(1,t*1.72),f=Math.max(0,Math.min(1,(a-.44)/.56));
       dots.innerHTML=(t<.58?[0,1,2,3,4].filter(i=>!single||i===2).map(i=>{
         const x=172+a*(single?222:403),y=114+i*89;
         return circle(x,single?292:y+(292-y)*f,8,'#ffb432');
       }).join(''):single||t===1?'':circle(650+392*(t-.58)/.42,292,9,'#ffb432'));
     });
   }
   draw(0);pulse();
   if(noise){
     let tick=0;
     const timer=setInterval(()=>{draw(++tick);pulse();},1550);
     signal.addEventListener('abort',()=>clearInterval(timer));
   }
 }
 function play(args,art){
   const i=args.frame.index;
   if(i===2)biology(args,art);
   else if(i===3)digital(args,art);
   else if(i===4)Edges.play(args,art);
   else if(i===5)Training.play(args,art);
   else Recognition.play(args,art);
 }
 return {play};
})();
