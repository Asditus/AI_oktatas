
'use strict';

const BrainHero = (() => {
 const INITIAL={yaw:1.04,pitch:.16,zoom:1};
 const HOLD_MS=40000;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 let mounted=null;
 let dispose=()=>{};
 let paint=()=>{};

 function mount(subject){
  if(subject===mounted)return;
  dispose();mounted=subject;
  if(!subject)return;
  const hero=subject.closest('.hero');
  const canvas=subject.querySelector('canvas');
  const reset=hero.querySelector('.hero-reset');
  const pause=hero.querySelector('.hero-pause');
  const zoomButtons=[...hero.querySelectorAll('.hero-zoom')];
  const info=hero.querySelector('.neuron-panel');
  const tools=new AbortController();
  const options={signal:tools.signal};
  const view={...INITIAL,pan:[0,0],x:0,y:0,radius:0,hover:false,scroll:0,network:false,selected:-1,pointed:-1};
  let graphics,drag,frame=0,wake=0,lastDraw=0,lastSpin=0;
  let visible=true,paused=false,holdUntil=0,anchor=-1;

  function setReady(ready){
   hero.classList.toggle('has-brain-3d',ready);
   canvas.tabIndex=ready?0:-1;
   [reset,pause,...zoomButtons].forEach(button=>{button.hidden=!ready});
   if(!ready){info.hidden=true;view.selected=-1;}
  }
  function startRenderer(){
   try{graphics=BrainRender.create(canvas,queue)}catch{graphics=null}
   setReady(Boolean(graphics));
  }
  function dimensions(){return [canvas.clientWidth,canvas.clientHeight]}
  function camera(){return BrainRender.camera(view,...dimensions())}
  function keepAnchor(rotate){
   if(anchor<0||view.zoom<=1){rotate();return}
   const node=BrainRender.geometry().neurons[anchor];
   const before=BrainRender.project(node,view,camera());
   rotate();
   const after=BrainRender.project(node,view,camera());
   view.pan[0]+=before.x-after.x;view.pan[1]+=before.y-after.y;
  }
  function active(){return Boolean(graphics&&visible&&!document.hidden&&!reduced.matches&&!paused)}
  function motionState(value){
   if(canvas.dataset.motion!==value)canvas.dataset.motion=value;
  }
  function render(now){
   frame=0;
   clearTimeout(wake);
   const maySpin=active()&&!drag;
   const spinning=maySpin&&now>=holdUntil;
   motionState(spinning?'rotating':maySpin?'holding':'paused');
   if(spinning){
    if(lastDraw&&now-lastDraw<28){queue();return}
    const elapsed=lastSpin?Math.min(now-lastSpin,55):0;
    keepAnchor(()=>{view.yaw=(view.yaw+elapsed*.000116)%(2*Math.PI)});
    lastSpin=now;
   }else lastSpin=0;
   lastDraw=now;
   const zoom=view.zoom.toFixed(2);
   if(canvas.dataset.zoom!==zoom)canvas.dataset.zoom=zoom;
   graphics?.draw(view);
   subject.style.setProperty('--spot-x',view.x+'px');
   subject.style.setProperty('--spot-y',view.y+'px');
   subject.style.setProperty('--spot-radius',(view.hover?view.radius:0)+'px');
   if(spinning)queue();
   else if(maySpin)wake=setTimeout(queue,Math.max(1,holdUntil-performance.now()));
  }
  function queue(){if(!frame)frame=requestAnimationFrame(render)}
  function hold(){holdUntil=performance.now()+HOLD_MS;lastSpin=0;queue()}
  function screen(x,y){
   const [w,h]=dimensions();
   return [2*x/w-1,1-2*y/h];
  }
  function closest(x,y,tolerance){
   const [w,h]=dimensions(),cam=camera();
   let best=-1,score=Infinity;
   BrainRender.geometry().neurons.forEach((p,i)=>{
    const projected=BrainRender.project(p,view,cam);
    const d=Math.hypot((projected.x+1)*w/2-x,(1-projected.y)*h/2-y);
    if(d>tolerance)return;
    const adjusted=d-projected.z*2.7;
    if(adjusted<score){score=adjusted;best=i}
   });
   return best;
  }
  function revealAt(x,y){
   return view.network||view.zoom>1.14||y>subject.clientHeight*(1-view.scroll/100)||
    (view.hover&&Math.hypot(x-view.x,y-view.y)<view.radius);
  }
  function locate(e){
   const rect=subject.getBoundingClientRect();
   view.x=e.clientX-rect.left;view.y=e.clientY-rect.top;
   view.radius=clamp(Math.min(rect.width*.19,rect.height*.25),48,178);
   view.hover=e.pointerType!=='touch';
  }
  function select(index){
   view.selected=index;
   info.hidden=index<0;
   if(index<0){queue();return}
   const links=BrainRender.geometry().adjacency[index];
   const signed=n=>new Intl.NumberFormat('hu-HU',{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:'always'}).format(n);
   info.querySelector('h2').textContent='Neuron '+(index+1);
   info.querySelector('.neuron-count').textContent=links.length+' közvetlen kapcsolat';
   info.querySelector('tbody').replaceChildren(...links.map(({id,weight})=>{
    const row=document.createElement('tr');
    row.insertCell().textContent='Neuron '+(id+1);
    row.insertCell().textContent=signed(weight);
    return row;
   }));
   if(view.zoom>1)anchor=index;
   hold();
  }
  function centerNeuron(){
   if(view.selected<0)return;
   view.zoom=Math.max(15,view.zoom);
   const p=BrainRender.project(BrainRender.geometry().neurons[view.selected],view,camera());
   const targetX=subject.clientWidth>760?-.19:0;
   const targetY=subject.clientWidth>760?0:.24;
   view.pan[0]+=targetX-p.x;view.pan[1]+=targetY-p.y;
   anchor=view.selected;
   hold();
  }
  function zoomBy(factor,x,y){
   if(!graphics)return;
   const next=clamp(view.zoom*factor,1,42);
   if(next===view.zoom)return;
   const [sx,sy]=screen(x,y),ratio=next/view.zoom;
   anchor=next===1?-1:closest(x,y,Math.max(24,view.radius));
   view.pan=next===1?[0,0]:[sx+(view.pan[0]-sx)*ratio,sy+(view.pan[1]-sy)*ratio];
   view.zoom=next;
   view.pointed=-1;
   hold();
  }
  function resetView(){
   Object.assign(view,INITIAL,{pan:[0,0],pointed:-1});
   anchor=-1;
   select(-1);hold();
  }

  subject.addEventListener('pointermove',e=>{
   locate(e);
   if(drag?.id===e.pointerId){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)>3)drag.moved=true;
    if(drag.moved){
     if(drag.pan){
      const [w,h]=dimensions();
      view.pan[0]+=2*dx/w;view.pan[1]-=2*dy/h;
     }else{
      keepAnchor(()=>{
       view.yaw+=dx*.0095;
       view.pitch=clamp(view.pitch+dy*.0095,-1.37,1.37);
      });
     }
     drag.x=e.clientX;drag.y=e.clientY;
     hold();
    }
   }else if(graphics){
    view.pointed=revealAt(view.x,view.y)?closest(view.x,view.y,view.zoom>1.3?11:7):-1;
    canvas.classList.toggle('pointing',view.pointed>=0);
   }
   queue();
  },options);
  subject.addEventListener('pointerleave',()=>{
   if(!drag){view.hover=false;view.pointed=-1;queue()}
  },options);
  canvas.addEventListener('pointerdown',e=>{
   if(!graphics||e.button!==0||drag)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,pan:e.shiftKey};
   canvas.setPointerCapture(e.pointerId);
   canvas.classList.add('rotating');
   locate(e);hold();
  },options);
  function release(e){
   if(drag?.id!==e.pointerId)return;
   const moved=drag.moved;
   drag=null;
   canvas.classList.remove('rotating');
   locate(e);
   const {clientWidth:w,clientHeight:h}=subject;
   if(e.type==='pointercancel'||view.x<0||view.y<0||view.x>w||view.y>h)view.hover=false;
   if(e.type==='pointerup'&&!moved&&revealAt(view.x,view.y)){
    const neuron=closest(view.x,view.y,view.zoom>1.3?16:11);
    if(neuron>=0)select(neuron);
   }
   hold();
  }
  canvas.addEventListener('pointerup',release,options);
  canvas.addEventListener('pointercancel',release,options);
  canvas.addEventListener('lostpointercapture',release,options);
  canvas.addEventListener('wheel',e=>{
   if(!e.shiftKey||!graphics)return;
   e.preventDefault();locate(e);
   const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*canvas.clientHeight:e.deltaY;
   zoomBy(Math.exp(clamp(-delta*.0045,-.9,.9)),view.x,view.y);
  },{...options,passive:false});
  canvas.addEventListener('keydown',e=>{
   const yaw={ArrowLeft:-.16,ArrowRight:.16}[e.key]||0;
   const pitch={ArrowUp:-.16,ArrowDown:.16}[e.key]||0;
   const [w,h]=dimensions();
   if(e.key==='Home'){e.preventDefault();resetView();return}
   if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoomBy(e.key==='-'?.74:1.36,w/2,h/2);return}
   if(e.key==='Enter'){
    e.preventDefault();zoomBy(view.zoom<1.2?1.4:1,w/2,h/2);
    select(closest(w/2,h/2,Infinity));return;
   }
   if(e.key==='Escape'){select(-1);return}
   if(!yaw&&!pitch)return;
   e.preventDefault();
   if(e.shiftKey){view.pan[0]+=yaw;view.pan[1]-=pitch}
   else keepAnchor(()=>{view.yaw+=yaw;view.pitch=clamp(view.pitch+pitch,-1.37,1.37)});
   hold();
  },options);
  reset.addEventListener('click',resetView,options);
  pause.addEventListener('click',()=>{
   paused=!paused;
   pause.setAttribute('aria-pressed',String(paused));
   pause.setAttribute('aria-label',paused?'Forgás folytatása':'Forgás szüneteltetése');
   pause.textContent=paused?'▶':'Ⅱ';
   lastSpin=0;
   if(!paused)holdUntil=0;
   queue();
  },options);
  zoomButtons.forEach(button=>button.addEventListener('click',()=>{
   const [w,h]=dimensions();
   zoomBy(button.dataset.zoom==='in'?1.5:1/1.5,w/2,h/2);
  },options));
  info.querySelector('.neuron-close').addEventListener('click',()=>{select(-1);canvas.focus({preventScroll:true})},options);
  info.querySelector('.neuron-focus').addEventListener('click',centerNeuron,options);
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();graphics=null;setReady(false);queue();
  },options);
  canvas.addEventListener('webglcontextrestored',()=>{startRenderer();queue()},options);
  document.addEventListener('visibilitychange',queue,options);
  reduced.addEventListener('change',queue,options);
  const resize=new ResizeObserver(queue);
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()});
  resize.observe(subject);visibility.observe(subject);
  paint=(scroll,network)=>{view.scroll=scroll;view.network=network;queue()};
  dispose=()=>{
   tools.abort();resize.disconnect();visibility.disconnect();
   cancelAnimationFrame(frame);clearTimeout(wake);graphics?.dispose();
   paint=()=>{};
  };
  startRenderer();
  queue();
 }
 return {mount,update:(scroll,network)=>paint(scroll,network)};
})();
