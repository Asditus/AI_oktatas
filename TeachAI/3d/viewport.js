'use strict';

const ModelViewport=(()=>{
  const {T,V,clamp,smooth,stations}=Workshop;

  function mount(root,state,action){
    const canvas=root.querySelector('canvas'),notes=root.querySelector('.model-notes');
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10000);
    camera.position.z=5000;
    const ray=new T.Raycaster(),pointer=new T.Vector2(),world=new T.Vector3();
    const cache=new Map(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    let renderer,frame=0,last=0,dirty=true,live=[],main=null,drag=null,w=1,h=1,time=0;
    function setup(){
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):SoftStage.create(canvas);
      root.dataset.renderer=gl?'webgl2':'cpu';
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
      renderer.setSize(w,h,false);
    }
    setup();
    scene.add(new T.HemisphereLight(0xfffaf1,0x9cadbd,1.95));
    for(const [color,power,position] of [[0xfff0d7,2.4,[-5,7,5]],[0xd5ecff,1.35,[5,3,-4]],[0xb7ddf4,.5,[2,0,6]]]){
      const light=new T.DirectionalLight(color,power);
      light.position.set(...position);scene.add(light);
    }
    function queue(){
      dirty=true;
      if(!frame&&live.length&&!document.hidden)frame=requestAnimationFrame(paint);
    }
    function resize(){
      w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
      Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      renderer.setSize(w,h,false);
      queue();
    }
    function create(id,variant){
      const orbit=new T.Group(),model=new T.Group(),labels=[];
      scene.add(orbit);orbit.add(model);
      const labelRoot=document.createElement('div');
      notes.append(labelRoot);
      function label(target,key,text,settings={}){
        const node=document.createElement(key?'button':'span');
        node.className='model-label '+(settings.className||'');
        if(key){
          node.type='button';node.dataset.pick=key;
          if(settings.name)node.setAttribute('aria-label',settings.name);
          if(settings.drag)node.classList.add('draggable');
        }
        node.textContent=text;
        labelRoot.append(node);
        const item={target,node,offset:settings.offset||[0,0],auto:settings.auto!==false,shown:true};
        item.set=value=>{if(node.textContent!==value)node.textContent=value;};
        labels.push(item);
        return item;
      }
      const spec=stations[variant]({root:model,label,action:(key,value)=>action(id,key,value),state:()=>state()[id]});
      spec.tick?.(state()[id],0,0,true,true);
      const home={yaw:spec.yaw??-.55,pitch:spec.pitch??.45,zoom:1};
      const entry={id,variant,orbit,model,spec,home,view:{...home},labels,labelRoot};
      // Freeze the fit envelope at rest. Moving parts
      // must not cause the camera to "breathe". Include explicit end stops.
      model.updateWorldMatrix(true,true);
      const box=new T.Box3(),corner=new T.Vector3(),points=[];
      model.traverse(o=>{
        if(!o.isMesh||o.userData.ignoreFit)return;
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
        box.copy(o.geometry.boundingBox);
        for(let mask=0;mask<8;mask++){
          corner.set(mask&1?box.min.x:box.max.x,mask&2?box.min.y:box.max.y,mask&4?box.min.z:box.max.z);
          points.push(corner.clone().applyMatrix4(o.matrixWorld));
        }
      });
      entry.points=spec.envelope?.map(V)??points.concat((spec.extra||[]).map(V));
      cache.set(variant,entry);
      return entry;
    }
    function fit(entry){
      const {view,orbit,points,spec}=entry;
      const key=[view.yaw,view.pitch,w,h].join(':');
      orbit.rotation.set(view.pitch,-view.yaw,0,'XYZ');
      if(entry.fitKey!==key){
        const bounds=new T.Box3();
        for(const p of points)bounds.expandByPoint(world.copy(p).applyQuaternion(orbit.quaternion));
        const size=bounds.getSize(new T.Vector3());
        const margin=w<500?15:32;
        const maxWidth=w-2*margin,maxHeight=h-2*(w<500?10:24);
        entry.fit={center:bounds.getCenter(new T.Vector3()),
          k:Math.max(.01,Math.min(maxWidth/size.x,maxHeight/size.y))*(spec.fill??.97)};
        entry.fitKey=key;
      }
      const {center,k}=entry.fit;
      // Share the stage between outgoing and incoming instruments without
      // cutting a model at either edge. A transition temporarily fits a zoom.
      const fraction=1-Math.abs(entry.travel);
      const s=k*(1+(view.zoom-1)*smooth((fraction-.72)/.28))*fraction;
      orbit.scale.setScalar(s);
      orbit.position.copy(center).multiplyScalar(-s);
      orbit.position.x+=entry.travel*w*.5;
      orbit.updateWorldMatrix(true,true);
    }
    function layoutLabels({labels,labelRoot}){
      if(labelRoot.hidden)return;
      const placed=[];
      for(const pin of labels){
        const {target,node,offset}=pin;
        const pt=target.getWorldPosition(world);
        let x=w/2+pt.x+offset[0],y=h/2-pt.y+offset[1];
        const hidden=!pin.shown||x<0||x>w||y<0||y>h;
        if(node.hidden!==hidden)node.hidden=hidden;
        if(hidden)continue;
        const a=node.offsetWidth/2+2,b=node.offsetHeight/2+2;
        x=clamp(x,a,w-a);y=clamp(y,b,h-b);
        if(pin.auto){
          let best={cost:Infinity};
          for(const [dx,dy] of [[0,0],[0,-2],[0,2],[2,0],[-2,0],[1,-3],[-1,-3],[1,3],[-1,3],[-3,0],[3,0]]){
            const px=clamp(x+dx*a,a,w-a),py=clamp(y+dy*b,b,h-b);
            const blocked=placed.some(p=>Math.abs(p.x-px)<a+p.a&&Math.abs(p.y-py)<b+p.b);
            const cost=(blocked?10000:0)+Math.hypot(px-x,py-y);
            if(cost<best.cost)best={x:px,y:py,cost};
            if(cost===0)break;
          }
          x=best.x;y=best.y;
        }
        placed.push({x,y,a,b});
        node.style.left=Math.round(x)+'px';node.style.top=Math.round(y)+'px';
      }
    }
    function paint(now){
      frame=0;
      if(!live.length||document.hidden)return;
      const reduced=motion.matches;
      const elapsed=Math.max(0,now-last);
      const interval=renderer.software?70:1000/40;
      if(!dirty&&elapsed<interval){frame=requestAnimationFrame(paint);return;}
      const dt=Math.min(.09,elapsed/1000);time+=dt;last=now;
      let animate=false;
      for(const entry of live){
        const moving=entry.spec.tick?.(state()[entry.id],time,dt,reduced,dirty);
        animate=animate||moving;
        fit(entry);
        layoutLabels(entry);
      }
      renderer.render(scene,camera);
      dirty=false;
      if(!reduced&&animate)frame=requestAnimationFrame(paint);
    }
    function show(parts,id){
      for(const entry of live){entry.orbit.visible=false;entry.labelRoot.hidden=true;}
      live=parts.map(part=>{
        const key=part.variant??part.id;
        const entry=cache.get(key)??create(part.id,key);
        entry.orbit.visible=true;
        entry.travel=part.travel||0;
        entry.labelRoot.hidden=entry.id!==id;
        return entry;
      });
      const next=live.find(e=>e.id===id);
      if(next!==main)drag=null;
      main=next;
      root.hidden=!live.length;
      root.inert=!main;
      root.dataset.asset=main?.variant||'';
      if(main)describeView();
      if(live.length)queue();
      else{cancelAnimationFrame(frame);frame=0;last=0;}
    }
    function describeView(){
      for(const key of ['yaw','pitch','zoom'])root.dataset[key]=main.view[key].toFixed(3);
      canvas.setAttribute('aria-label',main.spec.title+' Húzással vagy nyilakkal forgatható. A plusz és mínusz nagyít és kicsinyít. A Home visszaállítja a nézetet.');
    }
    function move(yaw,pitch,zoom){
      if(!main)return;
      main.view={yaw:yaw%(Math.PI*2),pitch:clamp(pitch,-1.25,1.56),zoom:clamp(zoom,.65,2.5)};
      describeView();queue();
    }
    function cameraControl(key){
      if(!main)return;
      const {yaw,pitch,zoom}=main.view;
      if(key==='home')move(...Object.values(main.home));
      else if(key==='top')move(0,1.56,1);
      else move(yaw,pitch,zoom*Number(key));
    }
    function pick(e,surfaceOnly=false){
      if(!main)return;
      if(!surfaceOnly&&e.target.dataset.pick)return e.target.dataset.pick;
      const b=canvas.getBoundingClientRect();
      pointer.set((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2);
      ray.setFromCamera(pointer,camera);
      for(const {object,point} of ray.intersectObject(main.model,true)){
        let id,visible=true;
        for(let o=object;o&&o!==main.orbit;o=o.parent){
          if(!o.visible){visible=false;break;}
          if(!id&&o.userData.pick)id=o.userData.pick;
        }
        if(surfaceOnly){
          if(visible&&id==='surface')return main.model.worldToLocal(point);
        }else if(visible&&id)return id;
      }
    }
    function invoke(key,delta){
      if(!main||!key)return;
      root.dataset.lastPick=key;
      if(main.spec.hit)main.spec.hit(key,delta);
      else action(main.id,key,delta);
      queue();
    }
    root.addEventListener('pointerdown',e=>{
      if(!main||e.button!==0||!e.isPrimary)return;
      const key=pick(e);
      drag={x:e.clientX,y:e.clientY,key,...main.view,steps:0,id:e.pointerId,
        handle:e.target.classList.contains('draggable')};
      e.target.setPointerCapture(e.pointerId);
      if(e.target===canvas)canvas.focus({preventScroll:true});
    });
    root.addEventListener('pointermove',e=>{
      if(!main)return;
      if(!drag){
        if(e.target===canvas&&e.pointerType==='mouse')canvas.style.cursor=pick(e)?'pointer':'grab';
        return;
      }
      if(e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!NeuronProjection.isModelDrag(drag,e,6))return;
      if(main.spec.place&&state()[main.id].place&&['ball','surface'].includes(drag.key)){
        const point=pick(e,true);
        if(point)main.spec.place(point);
        return;
      }
      const steps=main.spec.drag?.(drag.key,dx,dy,main.view,main.fit.k*main.view.zoom);
      if(Number.isFinite(steps)){
        if(steps!==drag.steps){invoke(drag.key,steps-drag.steps);drag.steps=steps;}
      }else move(drag.yaw-dx*.009,drag.pitch+dy*.009,drag.zoom);
    });
    root.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      if(!drag.moved&&drag.key==='surface'&&main?.spec.place){
        const point=pick(e,true);
        if(point)main.spec.place(point);
      }else if(!drag.moved&&drag.key)invoke(drag.key);
      drag=null;
    });
    for(const event of ['pointercancel','lostpointercapture'])root.addEventListener(event,e=>{
      if(drag?.id===e.pointerId)drag=null;
    });
    // Keyboard and assistive-technology clicks do not emit pointerup.
    notes.addEventListener('click',e=>{if(e.detail===0)invoke(e.target.dataset.pick);});
    notes.addEventListener('keydown',e=>{
      if(e.target.classList.contains('draggable')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();invoke(e.target.dataset.pick,['ArrowUp','ArrowRight'].includes(e.key)?1:-1);
      }
    });
    canvas.addEventListener('keydown',e=>{
      if(!main)return;
      const {yaw,pitch,zoom}=main.view;
      const dx={ArrowLeft:.14,ArrowRight:-.14}[e.key],dy={ArrowUp:-.14,ArrowDown:.14}[e.key];
      if(dx||dy)move(yaw+(dx||0),pitch+(dy||0),zoom);
      else if(['Home','+','-','='].includes(e.key))cameraControl(e.key==='Home'?'home':e.key==='-'?.83:1.2);
      else if(e.key==='Enter')invoke(main.spec.defaultKey);
      else return;
      e.preventDefault();
    });
    canvas.addEventListener('wheel',e=>{
      if(!e.shiftKey)return;
      e.preventDefault();cameraControl(Math.exp(clamp(-e.deltaY*.004,-.6,.6)));
    },{passive:false});
    canvas.addEventListener('webglcontextrestored',queue);
    motion.addEventListener('change',queue);
    document.addEventListener('visibilitychange',queue);
    new ResizeObserver(resize).observe(canvas);
    resize();
    return {show,refresh:queue,cameraControl,software:!!renderer.software};
  }
  return {mount};
})();
