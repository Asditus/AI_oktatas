'use strict';

// The book and the classroom render the same textured cortex. The class
// zooms through it to a biological cell, without revealing the book's graph.
const Microscope=(()=>{
  function mount(root,signal,{projection=false,onStep,onField}={}){
    const canvas=document.createElement('canvas');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const {clamp,ease}=NeuronProjection;
    const options={signal};
    const view={...BrainRender.initialView,bounded:true,pan:[0,0],x:0,y:0,radius:0,scroll:0};
    const fieldView={yaw:.12,pitch:.10};
    let painter,depth=0,frame=0,lastPaint=0,lastTurn=0,drag=null,paused=false,elapsed=0;
    canvas.className='cortex';
    canvas.tabIndex=0;
    root.append(canvas);
    root.hidden=false;
    root.dataset.asset='agy';
    root.classList.add('microscope');
    function start(){
      painter=BrainRender.create(canvas,queue,{surfaceOnly:true,maxTextureSize:projection?4096:2048});
      root.dataset.renderer=painter?'webgl2':'cpu';
      painter??=SoftStage.brain(canvas,queue);
      queue();
    }
    function queue(){
      if(!frame&&!signal.aborted&&!document.hidden&&depth<1)frame=requestAnimationFrame(draw);
    }
    function draw(now){
      frame=0;
      if(!painter||depth>=1||signal.aborted||document.hidden)return;
      const spin=projection&&!reduced.matches&&!paused&&!drag;
      if(spin&&now-lastPaint<(root.dataset.renderer==='cpu'?75:32)){queue();return;}
      if(spin){
        const dt=lastTurn?Math.min(now-lastTurn,100):0;
        elapsed+=dt*.001;
        view.yaw=(view.yaw+dt*.000116)%(2*Math.PI);
        lastTurn=now;
      }else lastTurn=0;
      lastPaint=now;
      view.activityTime=projection&&!reduced.matches?elapsed:-1;
      canvas.dataset.motion=spin?'rotating':'paused';
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w&&h){
        const fill=Math.min(w/h,1.22);
        view.zoom=(w>=h?Math.max(1,fill*.94):1.02)*(1+1.85*ease(depth));
        canvas.dataset.zoom=view.zoom.toFixed(2);
        painter.draw(view);
      }
      if(spin)queue();
    }
    function pose(){return depth>=1?fieldView:view;}
    function redraw(){
      root.dataset.yaw=pose().yaw.toFixed(3);
      root.dataset.pitch=pose().pitch.toFixed(3);
      if(depth>0)onField?.(depth,fieldView);
      queue();
    }
    function focus(value){
      depth=value;
      root.hidden=value>=2;
      canvas.dataset.layer=value>=1?'tissue':'brain';
      canvas.setAttribute('aria-label',projection?
        'Emberi agy. Húzással vagy nyilakkal forgatható. Kattintással vagy Enterrel megállíthatod a forgást.':
        (value>=1?'Kapcsolódó idegsejtek. ':'Emberi agy. ')+'Húzással vagy nyilakkal forgatható. Két ujjal vagy Enterrel nagyítható.');
      const open=ease((value-.18)/.81);
      canvas.style.opacity=String(1-ease((open-.66)/.34));
      if(open>0&&open<1){
        const radius=open*Math.hypot(canvas.clientWidth,canvas.clientHeight)*.55;
        canvas.style.maskImage=`radial-gradient(circle,transparent ${Math.max(0,radius-72)}px,#000 ${radius+70}px)`;
      }else canvas.style.removeProperty('mask-image');
      redraw();
    }
    function turn(yaw,pitch){
      Object.assign(pose(),{yaw:yaw%(2*Math.PI),pitch:clamp(pitch,-1.30,1.30)});
      redraw();
    }
    function select(){
      if(projection){paused=!paused;queue();}
      else onStep(1);
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,handle:true,yaw:pose().yaw,pitch:pose().pitch};
      canvas.setPointerCapture(e.pointerId);
      lastTurn=0;queue();
    },options);
    canvas.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||!NeuronProjection.isModelDrag(drag,e,5))return;
      turn(drag.yaw+(e.clientX-drag.x)*.0095,drag.pitch+(e.clientY-drag.y)*.0095);
    },options);
    function release(e){
      if(drag?.id!==e.pointerId)return;
      const click=e.type==='pointerup'&&!drag.moved;
      drag=null;
      if(click)select();
      queue();
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release,options);
    canvas.addEventListener('keydown',e=>{
      const dx={ArrowLeft:-.16,ArrowRight:.16}[e.key],dy={ArrowUp:-.16,ArrowDown:.16}[e.key];
      if(dx||dy)turn(pose().yaw+(dx||0),pose().pitch+(dy||0));
      else if(e.key==='Home')turn(...(depth<1?[BrainRender.initialView.yaw,BrainRender.initialView.pitch]:[.12,.10]));
      else if(e.key==='Enter')select();
      else if(!projection&&['+','=','-'].includes(e.key))onStep(e.key==='-'?-1:1);
      else return;
      e.preventDefault();
    },options);
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();painter?.dispose();painter=null;delete canvas.dataset.textures;
    },options);
    canvas.addEventListener('webglcontextrestored',start,options);
    document.addEventListener('visibilitychange',()=>{lastTurn=0;queue();},options);
    reduced.addEventListener('change',queue,options);
    const resize=new ResizeObserver(queue);
    resize.observe(root);
    signal.addEventListener('abort',()=>{
      cancelAnimationFrame(frame);resize.disconnect();painter?.dispose();canvas.remove();
      root.classList.remove('microscope');
      delete root.dataset.asset;delete root.dataset.renderer;
    },{once:true});
    start();focus(0);
    return {focus};
  }
  return {mount};
})();
