'use strict';
// A single local drawing instrument. The phone shows the leaders, while the
// projector also exposes the hidden layer and keeps all ten outputs in order.
VisionStage.handwriting=(stage,s,signal,projector)=>{
 const {$,matrix,icon}=VisionStage,M=VisionModel;
 const options={signal},size=384;
 const bars=matrix(projector?10:3,i=>`<div data-score><b>${projector?i:'–'}</b><i><em></em></i><span>–</span></div>`);
 const grid=matrix(64,()=>'<i data-ink="0"></i>'),cells=matrix(24,()=>'<i data-activation="0"></i>');
 const tool=`<div class="sheet"><span id="hint">Írj ide egy számjegyet!</span>
    <canvas id="ink" width="${size}" height="${size}" tabindex="0" aria-label="Rajzlap. Írj egy számjegyet ujjal, tollal vagy egérrel! A nyilak mozgatják a tollat, Enter lenyomja vagy felemeli, Delete töröl."></canvas>
    <i id="pen" hidden></i></div>`;
 const vision=`<div class="vision"><figure><figcaption>${projector?'64 bemenet':'8 × 8'}</figcaption><div class="ink-grid">${grid}</div></figure>
   ${projector?`<span class="flow">${icon('right')}</span><figure><figcaption>24 neuron</figcaption><div class="hidden-layer">${cells}</div></figure><span class="flow">${icon('right')}</span>`:''}
   <figure class="leaders"><figcaption>${projector?'10 kimenet':'A háló tippjei'}</figcaption>${bars}</figure></div>`;
 stage.innerHTML=`<div class="writing">${tool}${vision}</div>`;
 const buttons=`<div class="pen-tools"><button id="undo" aria-label="Utolsó vonás visszavonása">${icon('left')} Visszavonás</button><button id="clear" class="primary">${icon('home')} Új rajz</button></div>`;
 $('#actions').innerHTML=buttons;
 if(!projector)$('#cue').textContent='Írás közben figyeld, mikor változik a tipp!';
 const canvas=$('#ink'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const inputs=[...stage.querySelectorAll('[data-ink]')],activations=[...stage.querySelectorAll('[data-activation]')],scores=[...stage.querySelectorAll('[data-score]')];
 const {strokes}=s;
 let frame=0,pointer=null,current=null,cursor=[size/2,size/2];
 ctx.lineWidth=36;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#14343b';
 function update(){
   frame=0;
   const blank=!strokes.length,image=blank?Array(64).fill(0):M.normalise(canvas);
   $('#hint').hidden=!blank;$('#undo').disabled=$('#clear').disabled=blank;
   inputs.forEach((v,i)=>{
     v.dataset.ink=image[i];v.style.setProperty('--ink-value',image[i]);v.title=image[i].toFixed(2).replace('.',',');
   });
   const prediction=blank?null:M.infer(image);
   const max=prediction?Math.max(.00001,...prediction.hidden):1;
   activations.forEach((el,i)=>{
     const n=prediction?.hidden[i]??0;el.dataset.activation=n;
     el.style.setProperty('--activation',n/max);el.title='Neuron '+(i+1)+' · '+n.toFixed(2).replace('.',',');
   });
   const ranking=prediction?.ranked??[];
   for(const [i,row] of scores.entries()){
     const [d,p]=(projector?ranking.find(pair=>pair[0]===i):ranking[i])??[projector?i:'–',0];
     if(blank){delete row.dataset.prob;delete row.dataset.digit;}
     else{row.dataset.prob=p;row.dataset.digit=d;}
     row.querySelector('b').textContent=d;row.querySelector('em').style.width=p*100+'%';
     row.querySelector('span').textContent=blank?'–':(p*100).toFixed(1).replace('.',',')+'%';
     row.classList.toggle('winner',!blank&&d===ranking[0][0]);
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 function point(e){
   const b=canvas.getBoundingClientRect();
   return [M.clamp((e.clientX-b.left)*size/b.width,0,size),M.clamp((e.clientY-b.top)*size/b.height,0,size)];
 }
 function segment(a,b){
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
 }
 function begin(p){current=[];strokes.push(current);append(p);}
 function append(p){
   if(!current)return;
   segment(current.at(-1)??p,p);current.push(p);schedule();
 }
 function stop(){current=null;pointer=null;}
 canvas.addEventListener('pointerdown',e=>{
   if(pointer!==null||e.button!==0||!e.isPrimary)return;
   pointer=e.pointerId;canvas.setPointerCapture(pointer);$('#pen').hidden=true;
   begin(point(e));
 },options);
 canvas.addEventListener('pointermove',e=>{
   if(pointer!==e.pointerId)return;
   const batch=e.getCoalescedEvents?.();
   for(const sample of batch?.length?batch:[e])append(point(sample));
 },options);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
   if(e.pointerId===pointer)stop();
 },options);
 function repaint(){
   stop();ctx.clearRect(0,0,size,size);
   for(const stroke of strokes)stroke.forEach((p,i)=>segment(stroke[i-1]??p,p));
   cancelAnimationFrame(frame);update();
 }
 $('#undo').onclick=()=>{strokes.pop();repaint();};
 $('#clear').onclick=()=>{strokes.length=0;$('#pen').hidden=true;repaint();};
 canvas.addEventListener('keydown',e=>{
   if(pointer!==null)return;
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(delta){
     cursor=cursor.map((n,i)=>M.clamp(n+delta[i]*12,0,size));append(cursor);
   }else if(e.key==='Enter'){if(current)stop();else begin(cursor);}
   else if(e.key==='Delete')$('#clear').click();
   else if(e.key==='Backspace')$('#undo').click();
   else return;
   e.preventDefault();e.stopPropagation();
   const pen=$('#pen');pen.hidden=false;pen.style.left=cursor[0]/size*100+'%';pen.style.top=cursor[1]/size*100+'%';
 },options);
 canvas.addEventListener('blur',()=>{if(pointer===null){stop();$('#pen').hidden=true;}},options);
 signal.addEventListener('abort',()=>cancelAnimationFrame(frame));
 repaint();
};
