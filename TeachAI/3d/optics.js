'use strict';
// A solid CSS perspective board keeps every cell a real, accessible target.
// The same 144 bytes supply the projector, sampling tool and error counter.
const PixelBoard=(()=>{
 const {$,icon,matrix,pinch}=VisionStage,M=VisionModel;
 function mount(s,signal){
   const stage=$('#special'),options={signal};
   $('#prompt').textContent='Vegyél színt egy ép képpontról. Koppints duplán oda, ahol javítani szeretnél!';
   stage.innerHTML=`<div class="tabletop">
     <button id="compare" aria-pressed="false">Eredeti kép</button>
     <div id="board" role="grid" aria-label="12 × 12 képpont. A nyilakkal lépj, Enterrel mintát vehetsz, szóközzel festhetsz.">
       ${matrix(12,y=>`<div role="row">${matrix(12,x=>`<button role="gridcell" tabindex="${x+y===0?0:-1}" data-cell="${12*y+x}"></button>`)}</div>`)}
     </div></div>`;
   $('#actions').innerHTML=`<div class="palette"><div><small>Pixelhiba</small><b id="errors"></b></div>
     <div><svg id="sample-ink" role="img" aria-label="Az eredeti tollvonás a kiválasztott képpontban">${VisionStage.stroke}</svg><i id="swatch"></i><div><small>Intenzitás</small><b id="level"></b></div></div>
     <button id="undo" aria-label="Festés visszavonása" title="Visszavonás">${icon('left')}</button>
     <button id="straight" aria-label="Tábla alapnézete">${icon('home')}</button></div>`;
   const board=$('#board'),cells=[...board.querySelectorAll('button')];
   let reference=false,feedback="";
   let yaw=0,pitch=0,zoom=1,drag,previous=null,skip=false;
   function view(){
     board.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${zoom})`;
     board.dataset.zoom=zoom.toFixed(2);
   }
   function render(){
     const count=M.errors(s);
     for(const [i,el] of cells.entries()){
       const v=reference?M.grey[i]:s.pixels[i],wrong=!reference&&v!==M.grey[i];
       el.style.backgroundColor=`rgb(${v} ${v} ${v})`;
       el.classList.toggle('fault',wrong);el.classList.toggle('picked',!reference&&s.pixel===i);
       el.setAttribute('aria-label',`${Math.floor(i/12)+1}. sor, ${i%12+1}. oszlop, ${v}${wrong?', hibás':''}`);
     }
     board.inert=reference;
     $('#compare').setAttribute('aria-pressed',String(reference));
     $('#compare').textContent=reference?'Vissza a javításhoz':'Eredeti kép';
     $('#errors').textContent=count;
     $('#level').textContent=s.level??'–';
     $('#swatch').style.background=s.level===null?'':`rgb(${s.level} ${s.level} ${s.level})`;
     const patch=$('#sample-ink');
     const showInk=s.pixel!==null&&s.level===M.grey[s.pixel]&&s.level>0&&s.level<255;
     patch.style.display=showInk?'block':'none';
     if(showInk)patch.setAttribute('viewBox',`${s.pixel%12} ${Math.floor(s.pixel/12)} 1 1`);
     $('#undo').disabled=!s.history.length;
     $('#cue').textContent=reference?'A hibátlan kettes.':count===0?'✓ Kész · mind a 144 képpont egyezik.':feedback||'A három keret mutatja a pixelhibákat.';
     document.body.dataset.solved=String(count===0);
   }
   function sample(i){
     M.sample(s,i);
     feedback=`Minta · ${s.level} (${s.level===0?'fekete':s.level===255?'fehér':'szürke'})`;
   }
   function paint(i){
     const before=M.errors(s);
     M.paint(s,i);
     const after=M.errors(s);
     feedback=s.level===null?'Előbb koppints egy ép képpontra.':after<before?'Javítva. Eltűnt a keret.':
       after>before?'Új pixelhiba. A nyíllal visszavonhatod.':s.pixels[i]!==M.grey[i]?'Másik árnyalat kell ide.':'Ez a képpont már egyezik.';
     if(s.level!==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
       cells[i].animate([{boxShadow:'inset 0 0 0 4px '+(s.pixels[i]===M.grey[i]?'#22b88a':'#fe8739')},{boxShadow:'inset 0 0 0 1px #8da49e'}],{duration:420});
   }
   function tap(i){
     const now=performance.now();
     if(previous?.index===i&&now-previous.time<410&&previous.level!==null){
       // The first tap of a double tap was optimistic. Restore the brush.
       s.level=previous.level;s.pixel=previous.pixel;previous=null;
       paint(i);
     }else{
       previous={index:i,time:now,level:s.level,pixel:s.pixel};sample(i);
     }
     render();
   }
   function zoomBy(factor){
     zoom=M.clamp(zoom*factor,.8,2.4);view();
   }
   pinch(stage,(factor,ratio,end)=>{
     drag=null;previous=null;skip=!end;
     zoomBy(factor);
   },signal);
   board.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||!e.target.matches('button'))return;
     drag={x:e.clientX,y:e.clientY,yaw,pitch,i:Number(e.target.dataset.cell),id:e.pointerId};
     board.setPointerCapture(e.pointerId);
   },options);
   board.addEventListener('pointermove',e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!drag.moved&&Math.hypot(dx,dy)<7)return;
     drag.moved=true;
     yaw=M.clamp(drag.yaw+dx*.32,-54,54);
     pitch=M.clamp(drag.pitch-dy*.32,-54,54);
     view();
   },options);
   board.addEventListener('pointerup',e=>{
     if(!drag||drag.id!==e.pointerId)return;
     if(!drag.moved&&!skip)tap(drag.i);else previous=null;
     drag=null;
   },options);
   board.addEventListener('pointercancel',()=>{drag=null;previous=null;},options);
   board.addEventListener('click',e=>{
     if(e.detail===0&&e.target.matches('button'))tap(Number(e.target.dataset.cell));
   },options);
   board.addEventListener('keydown',e=>{
     const i=Number(e.target.dataset.cell);
     const dir={ArrowUp:-12,ArrowDown:12,ArrowRight:1,ArrowLeft:-1}[e.key];
     if(dir){
       const el=cells[M.clamp(i+dir,0,143)];
       e.target.tabIndex=-1;el.tabIndex=0;el.focus({preventScroll:true});
     }else if(e.key===' '){paint(i);render();}
     else if(e.key==='Enter'){sample(i);render();}
     else if(['+','=','-'].includes(e.key))zoomBy(e.key==='-'?.83:1.2);
     else return;
     e.preventDefault();
   },options);
   $('#compare').onclick=()=>{reference=!reference;previous=null;render();};
   $('#straight').onclick=()=>{yaw=pitch=0;zoom=1;view();};
   $('#undo').onclick=()=>{
     const last=s.history.pop();if(last)s.pixels[last[0]]=last[1];
     previous=null;reference=false;feedback="Utolsó festés visszavonva.";render();
   };
   view();render();
 }
 return {mount};
})();
