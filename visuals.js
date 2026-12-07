
'use strict';

// Perspective projection of 24 selectable plates. The spacing is illustrative.
const Architecture = (() => {
 const home = {yaw:-.51, pitch:.32, zoom:1};
 let active;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const plateCount=24;

 function mount(canvas,selected,onSelect){
  if(active?.canvas===canvas)return;
  active?.dispose();
  active=null;
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const frame=canvas.parentElement;
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const view={...home};
  let polygons=[],drag,expansion=0;
  const resize=new ResizeObserver(draw);
  resize.observe(canvas);

  function draw(){
   const {clientWidth:width,clientHeight:height}=canvas;
   if(!width||!height)return;
   const dpr=Math.min(devicePixelRatio,2);
   canvas.width=Math.round(width*dpr);
   canvas.height=Math.round(height*dpr);
   ctx.scale(dpr,dpr);
   canvas.dataset.zoom=view.zoom.toFixed(2);
   if(!expansion)return;
   const style=getComputedStyle(canvas);
   const color=name=>style.getPropertyValue('--qwen-'+name).trim();
   const cx=Math.cos(view.yaw), sx=Math.sin(view.yaw);
   const cy=Math.cos(view.pitch), sy=Math.sin(view.pitch);
   const scale=Math.min(width/11.9,height/5.6,80)*view.zoom;
   function project(x,y,z){
    const rx=cx*x+sx*z;
    const rz=cx*z-sx*x;
    const ry=cy*y-sy*rz;
    const depth=sy*y+cy*rz;
    const perspective=16/(16-depth);
    return {x:width/2+rx*scale*perspective,y:height/2-ry*scale*perspective,depth};
   }
   function path(points){
    ctx.beginPath();
    points.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   }

   const widthFactor=.12+.88*expansion;
   const sizeFactor=.53+.47*expansion;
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
    const gradient=ctx.createLinearGradient(points[1].x,points[1].y,points[3].x,points[3].y);
    gradient.addColorStop(0,active?'#a7f1e4':color('light'));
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
   ctx.font='600 11px system-ui';
   ctx.fillStyle=color('text');
   ctx.textAlign='center';
   if(expansion>.75){
    ctx.globalAlpha=(expansion-.75)*4;
    for(const [x,label] of [[-5.67,'BEMENET'],[5.67,'KIMENET']]){
     const p=project(x,-1.64,0);
     ctx.fillText(label,clamp(p.x,38,width-38),clamp(p.y,14,height-12));
    }
   }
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
  },options);
  canvas.addEventListener('pointercancel',()=>{drag=null},options);
  canvas.addEventListener('keydown',e=>{
   const dx={ArrowLeft:-.12,ArrowRight:.12}[e.key]||0;
   const dy={ArrowDown:-.12,ArrowUp:.12}[e.key]||0;
   if(e.key==='Home')Object.assign(view,home);
   else if(e.key==='+'||e.key==='-')view.zoom=clamp(view.zoom+(e.key==='+'?.15:-.15),.62,1.6);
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
    else view.zoom=clamp(view.zoom+Number(action)*.15,.62,1.6);
    draw();
   },options);
  });
  active={canvas,draw,dispose(){resize.disconnect();listeners.abort();},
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
  reveal(progress){active?.reveal(progress);},
  refresh(){active?.draw();}
 };
})();
