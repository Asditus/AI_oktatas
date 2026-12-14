'use strict';
// A solid CSS perspective board keeps every cell a real, accessible target.
// The same 144 bytes supply the projector, sampling tool and error counter.
const PixelBoard=(()=>{
 const {$,icon,matrix,pinch}=VisionStage,M=VisionModel;
 function mount(s,signal){
   const stage=$('#special'),options={signal};
   $('#prompt').textContent='Egy koppintás mintát vesz, kettő fest. A hibákat narancssárga keret jelöli.';
   stage.innerHTML=`<div class="tabletop">
     <div id="board" role="grid" aria-label="12 × 12 képpont. A nyilakkal lépj, Enterrel mintát vehetsz, szóközzel festhetsz.">
       ${matrix(12,y=>`<div role="row">${matrix(12,x=>`<button role="gridcell" tabindex="${x+y===0?0:-1}" data-cell="${12*y+x}"></button>`)}</div>`)}
     </div></div>`;
   $('#actions').innerHTML=`<div class="palette"><div><small>Pixelhiba</small><b id="errors"></b></div>
     <div><i id="swatch"></i><div><small>Intenzitás</small><b id="level"></b></div></div>
     <button id="undo" aria-label="Festés visszavonása" title="Visszavonás">${icon('left')}</button>
     <button id="straight" aria-label="Tábla alapnézete">${icon('home')}</button></div>`;
   const board=$('#board'),cells=[...board.querySelectorAll('button')];
   let yaw=0,pitch=0,zoom=1,drag,previous=null,skip=false;
   function view(){
     board.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${zoom})`;
     board.dataset.zoom=zoom.toFixed(2);
   }
   function render(){
     const count=M.errors(s);
     for(const [i,el] of cells.entries()){
       const v=s.pixels[i],wrong=v!==M.grey[i];
       el.style.backgroundColor=`rgb(${v} ${v} ${v})`;
       el.classList.toggle('fault',wrong);el.classList.toggle('picked',s.pixel===i);
       el.setAttribute('aria-label',`${Math.floor(i/12)+1}. sor, ${i%12+1}. oszlop, ${v}${wrong?', hibás':''}`);
     }
     $('#errors').textContent=count;
     $('#level').textContent=s.level??'–';
     $('#swatch').style.background=s.level===null?'':`rgb(${s.level} ${s.level} ${s.level})`;
     $('#undo').disabled=!s.history.length;
     $('#cue').textContent=count===0?'✓ Kész':s.level===null?'Válassz színt!':'Duplán koppintva festhetsz.';
     document.body.dataset.solved=String(count===0);
   }
   function tap(i){
     const now=performance.now();
     if(previous?.index===i&&now-previous.time<410&&previous.level!==null){
       // The first tap of a double tap was optimistic. Restore the brush.
       s.level=previous.level;s.pixel=previous.pixel;previous=null;
       M.paint(s,i);
     }else{
       previous={index:i,time:now,level:s.level,pixel:s.pixel};M.sample(s,i);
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
     }else if(e.key===' '){M.paint(s,i);render();}
     else if(e.key==='Enter'){M.sample(s,i);render();}
     else if(['+','=','-'].includes(e.key))zoomBy(e.key==='-'?.83:1.2);
     else return;
     e.preventDefault();
   },options);
   $('#straight').onclick=()=>{yaw=pitch=0;zoom=1;view();};
   $('#undo').onclick=()=>{
     const last=s.history.pop();if(last)s.pixels[last[0]]=last[1];
     previous=null;render();
   };
   view();render();
 }
 return {mount};
})();
