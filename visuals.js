
'use strict';

// Perspective projection of 24 selectable plates. The spacing is illustrative.
const Architecture = (() => {
 const home = {yaw:-.51, pitch:.32, zoom:1};
 const {cameraSpace,fitModel,annotate}=NeuronProjection;
 const homeProject=cameraSpace(home,16);
 const homeOutline=[-5.06,5.06].flatMap(x=>[-1.15,1.15].flatMap(y=>
  [-1.22,1.22].map(z=>homeProject([x,y,z]))));
 let active;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const plateCount=24;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');

 function mount(canvas,selected,onSelect){
  if(active?.canvas===canvas)return;
  active?.dispose();
  active=null;
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const frame=canvas.closest('.neuron-experiment');
  const annotation=annotate(canvas.parentElement);
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const view={...home};
  let polygons=[],drag,expansion=0,signalAt=-Infinity,frameId=0;
  const resize=new ResizeObserver(draw);
  resize.observe(canvas);

  function path(points){
   ctx.beginPath();
   points.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  }

  function draw(){
   cancelAnimationFrame(frameId);
   frameId=0;
   const {clientWidth:width,clientHeight:height}=canvas;
   if(!width||!height)return;
   const dpr=Math.min(devicePixelRatio,2);
   canvas.width=Math.round(width*dpr);
   canvas.height=Math.round(height*dpr);
   ctx.scale(dpr,dpr);
   canvas.dataset.zoom=view.zoom.toFixed(2);
   if(!expansion){annotation.place(null);return;}
   const style=getComputedStyle(canvas);
   const color=name=>style.getPropertyValue('--qwen-'+name).trim();
   const camera=cameraSpace(view,16);
   const fit=fitModel(homeOutline,width,height,{top:width<580?12:40,bottom:13});
   const scale=fit.scale*view.zoom;
   canvas.dataset.fitArea=fit.area.toFixed(3);
   function project(x,y,z){
    const point=camera([x,y,z]);
    return {x:fit.x+point.x*scale,y:fit.y+point.y*scale,depth:point.depth};
   }
   const widthFactor=.12+.88*expansion;
   const sizeFactor=.53+.47*expansion;
   const travel=(performance.now()-signalAt)/890;
   const a=project(-5.65*widthFactor,0,0),b=project(5.65*widthFactor,0,0);
   ctx.strokeStyle=color('axis');
   ctx.setLineDash([4,5]);
   path([a,b]);
   ctx.stroke();
   ctx.setLineDash([]);

   const plates=Array.from({length:plateCount},(_,i)=>{
    const x=(i-(plateCount-1)/2)*.44*widthFactor;
    const y=1.15*sizeFactor,z=1.22*sizeFactor;
    const points=[project(x,-y,-z),project(x,y,-z),project(x,y,z),project(x,-y,z)];
    return {points,x,depth:project(x,0,0).depth,index:i+1};
   }).sort((a,b)=>a.depth-b.depth);
   polygons=[];
   for(const {points,x,index} of plates){
    const active=index===selected;
    const glow=travel>=0&&travel<=1&&Math.abs(index/plateCount-travel)<.09;
    const gradient=ctx.createLinearGradient(points[1].x,points[1].y,points[3].x,points[3].y);
    gradient.addColorStop(0,glow?'#e7fff5':active?'#a7f1e4':color('light'));
    gradient.addColorStop(1,active?'#25817ddb':color('shade'));
    path(points);
    ctx.closePath();
    ctx.fillStyle=gradient;
    ctx.fill();
    ctx.lineWidth=active?2:1;
    ctx.strokeStyle=active?color('selected'):color('edge');
    ctx.stroke();
    if(active){
     for(const y of [-.38,.38]){
      ctx.lineWidth=1;
      path([project(x,y,-1.11*sizeFactor),project(x,y,1.11*sizeFactor)]);
      ctx.strokeStyle='#d5fff3be';
      ctx.stroke();
     }
    }
    polygons.push({points,index});
   }
   if(expansion>.8){
    const x=5.06*widthFactor;
    const start=project(-x,-1.43*sizeFactor,.9),end=project(x,-1.43*sizeFactor,.9);
    ctx.strokeStyle=color('edge');
    ctx.fillStyle=style.getPropertyValue('--ink');
    ctx.lineWidth=1;
    path([{x:start.x,y:start.y-5},start,end,{x:end.x,y:end.y-5}]);
    ctx.stroke();
    ctx.font='650 12px system-ui';ctx.textAlign='center';ctx.textBaseline='top';
    ctx.fillText('24 blokk',(start.x+end.x)/2,(start.y+end.y)/2+7);
   }
   if(!frame.inert&&selected){
    annotation.describe(selected+'. blokk',selected===plateCount?
     'Az utolsó blokk 896 értékéből számolja ki a modell a következő szövegrész esélyeit.':
     'A neurális rész 896 értéket kap, 4864-re bővíti, majd ismét 896-ra alakítja őket. Az értékeket a következő blokkhoz továbbítja.');
    annotation.place(project((selected-1-(plateCount-1)/2)*.44*widthFactor,0,0));
   }else annotation.place(null);
   if(travel>=0&&travel<1&&!frame.inert)frameId=requestAnimationFrame(draw);
  }

  canvas.addEventListener('pointerdown',e=>{
   if(frame.inert||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,moved:false};
   canvas.setPointerCapture(e.pointerId);
  },options);
  canvas.addEventListener('pointermove',e=>{
   if(frame.inert||!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>5)drag.moved=true;
   if(!drag.moved)return;
   view.yaw=clamp(drag.yaw+dx*.008,-1.16,1.16);
   view.pitch=clamp(drag.pitch-dy*.008,-.8,.85);
   draw();
  },options);
  canvas.addEventListener('pointerup',e=>{
   if(!drag)return;
   const click=!drag.moved;
   drag=null;
   if(frame.inert||!click)return;
   const bounds=canvas.getBoundingClientRect();
   const x=(e.clientX-bounds.left)*canvas.width/bounds.width;
   const y=(e.clientY-bounds.top)*canvas.height/bounds.height;
   for(const {points,index} of [...polygons].reverse()){
    path(points);
    ctx.closePath();
    if(ctx.isPointInPath(x,y)){onSelect(index);return}
   }
   selected=0;
   draw();
  },options);
  canvas.addEventListener('pointercancel',()=>{drag=null},options);
  canvas.addEventListener('wheel',e=>{
   if(frame.inert||!e.shiftKey)return;
   e.preventDefault();
   const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*canvas.clientHeight:e.deltaY;
   view.zoom=clamp(view.zoom*Math.exp(clamp(-delta*.004,-.55,.55)),.62,2.4);
   draw();
  },{...options,passive:false});
  canvas.addEventListener('keydown',e=>{
   const dx={ArrowLeft:-.12,ArrowRight:.12}[e.key]||0;
   const dy={ArrowDown:-.12,ArrowUp:.12}[e.key]||0;
   if(e.key==='Home')Object.assign(view,home);
   else if(e.key==='Escape')selected=0;
   else if(e.key==='+'||e.key==='-')view.zoom=clamp(view.zoom+(e.key==='+'?.15:-.15),.62,2.4);
   else if(!dx&&!dy)return;
   e.preventDefault();
   view.yaw=clamp(view.yaw+dx,-1.16,1.16);
   view.pitch=clamp(view.pitch+dy,-.8,.85);
   draw();
  },options);
  frame.querySelectorAll('[data-camera]').forEach(control=>{
   control.addEventListener('click',()=>{
    const action=control.dataset.camera;
    if(action==='home')Object.assign(view,home);
    else view.zoom=clamp(view.zoom+Number(action)*.15,.62,2.4);
    draw();
   },options);
  });
  active={canvas,draw,propagate(){
   if(!frame.inert&&!motion.matches){signalAt=performance.now();draw();}
  },dispose(){resize.disconnect();listeners.abort();cancelAnimationFrame(frameId);},
   pose:()=>({...view}),
   restore(from=home,progress=1){
    drag=null;
    view.yaw=from.yaw+(home.yaw-from.yaw)*progress;
    view.pitch=from.pitch+(home.pitch-from.pitch)*progress;
    view.zoom=from.zoom**(1-progress);
    draw();
   },
   select(block){selected=block;draw();},
   reveal(progress){
    if(expansion===progress)return;
    expansion=progress;
    draw();
   }
  };
  draw();
 }
 return {mount,
  pose(){return active?.pose();},
  restore(from,progress){active?.restore(from,progress);},
  select(block){active?.select(block);},
  propagate(){active?.propagate();},
  reveal(progress){active?.reveal(progress);},
  refresh(){active?.draw();}
 };
})();

const ActivationCurves=(()=>{
 const curves=[
  {id:'relu',name:'ReLU',apply:x=>Math.max(0,x),range:[-.6,4.4],ticks:[0,2,4],
   alt:'A ReLU görbéje nulláig vízszintes, majd egyenes vonalban emelkedik.',
   description:'A negatív bemenetet nullára állítja, a pozitív bemenetet változatlanul továbbadja.'},
  {id:'sigmoid',name:'Szigmoid',apply:x=>1/(1+Math.exp(-x)),range:[-.15,1.15],ticks:[0,.5,1],
   alt:'A szigmoid S alakban nő 0 és 1 között. Nullánál a kimenet 0,5.',
   description:'Előnye, hogy 0 és 1 közötti értéket ad, ami bináris döntésnél valószínűségként is értelmezhető. Hátránya, hogy nagy pozitív vagy negatív bemenetnél alig változik, így gyenge lehet a tanulási jel.'},
  {id:'tanh',name:'Hiperbolikus tangens (tanh)',apply:Math.tanh,range:[-1.15,1.15],ticks:[-1,0,1],
   alt:'A tanh S alakban nő −1 és 1 között. Nullánál a kimenet 0.',
   description:'Előnye, hogy a kimenete nulla körül szimmetrikus, így negatív és pozitív értékeket is továbbad. Hátránya, hogy −1 és 1 közelében ellaposodik, ezért ott gyenge lehet a tanulási jel.'}
 ];
 function reading(){
  return `<details class="activation-reading" id="neuron-activations">
   <summary>További olvasnivaló</summary>
   <p>Az ábra utolsó két műveleti blokkja együtt az <strong>egyenirányított lineáris egység</strong> (angolul <em>Rectified Linear Unit</em>, röviden ReLU). Ez egy aktivációs függvény. Azt szabja meg, hogy a neuron milyen kimenetet ad a súlyozott összegből.</p>
   <p class="caption">A vízszintes tengely a súlyozott összeg, a függőleges a kimenet.</p>
   ${curves.map(curve=>`<figure>
    <figcaption><h3>${curve.name}</h3></figcaption>
    <canvas width="560" height="210" data-activation-curve="${curve.id}" role="img" aria-label="${curve.alt}"></canvas>
    <p>${curve.description}</p>
   </figure>`).join('')}
  </details>`;
 }
 function paint(){
  const canvases=document.querySelectorAll('[data-activation-curve]');
  if(!canvases.length)return;
  const style=getComputedStyle(document.documentElement);
  const ink=style.getPropertyValue('--muted').trim();
  const grid=style.getPropertyValue('--line').trim();
  const accent=style.getPropertyValue('--accent').trim();
  const number=new Intl.NumberFormat('hu-HU',{maximumFractionDigits:1});
  for(const canvas of canvases){
   const ctx=canvas.getContext('2d');
   if(!ctx)continue;
   const {apply,range,ticks}=curves.find(curve=>curve.id===canvas.dataset.activationCurve);
   const left=64,right=canvas.width-20,top=16,bottom=canvas.height-36;
   const x=value=>left+(value+4)/8*(right-left);
   const y=value=>bottom-(value-range[0])/(range[1]-range[0])*(bottom-top);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.font='23px system-ui';
   ctx.fillStyle=ink;
   ctx.strokeStyle=grid;
   ctx.lineWidth=2;
   ctx.beginPath();
   ctx.moveTo(x(0),top);
   ctx.lineTo(x(0),bottom);
   ctx.textAlign='right';
   ctx.textBaseline='middle';
   for(const tick of ticks){
    ctx.moveTo(left,y(tick));
    ctx.lineTo(right,y(tick));
    ctx.fillText(number.format(tick),left-10,y(tick));
   }
   ctx.stroke();
   ctx.textAlign='center';
   for(const tick of [-4,0,4])ctx.fillText(String(tick),x(tick),bottom+18);
   ctx.beginPath();
   ctx.moveTo(x(-4),y(apply(-4)));
   for(let i=1;i<=128;i++){
    const input=i/16-4;
    ctx.lineTo(x(input),y(apply(input)));
   }
   ctx.strokeStyle=accent;
   ctx.lineWidth=5;
   ctx.lineJoin='round';
   ctx.stroke();
  }
 }
 return {reading,paint};
})();
