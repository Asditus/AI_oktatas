'use strict';

const NeuronProjection=(()=>{
 const mix=(a,b,t)=>a+(b-a)*t;
 const mixPoint=(a,b,t)=>a.map((value,i)=>mix(value,b[i],t));
 const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
 const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
 const turn=(next,current,t)=>current+Math.atan2(Math.sin(next-current),Math.cos(next-current))*t;
 const circle=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)]);

 // A pan-y surface receives touch moves before the browser sends pointercancel.
 // Lock direction on the first deliberate move so scrolling cannot nudge the
 // camera. Only dedicated handles with touch-action:none own vertical drags.
 function isModelDrag(drag,event,slop=5){
  if(!drag.moved){
   const dx=Math.abs(event.clientX-drag.x),dy=Math.abs(event.clientY-drag.y);
   if(Math.hypot(dx,dy)<=slop)return false;
   drag.moved=true;
   drag.scrolling=event.pointerType==='touch'&&!drag.handle&&dy>dx;
  }
  return !drag.scrolling;
 }

 function cameraSpace({yaw,pitch},focus=24){
  const cx=Math.cos(yaw),sx=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch);
  return ([x,y,z])=>{
   const horizontal=x*cx+z*sx,back=z*cx-x*sx;
   const depth=y*sy+back*cy;
   const perspective=focus/(focus-depth);
   return {x:horizontal*perspective,y:(back*sy-y*cy)*perspective,depth,perspective};
  };
 }
 function fitModel(points,w,h,{top=0,bottom=0,inset=10}={}){
  const xs=points.map(point=>point.x),ys=points.map(point=>point.y);
  const left=Math.min(...xs),right=Math.max(...xs),up=Math.min(...ys),down=Math.max(...ys);
  const width=right-left,height=down-up;
  const scale=Math.min(Math.sqrt(.63*w*h/(width*height)),
   Math.max(1,w-2*inset)/width,Math.max(1,h-top-bottom)/height);
  return {scale,x:w/2-(left+right)*scale/2,
   y:(h+top-bottom)/2-(up+down)*scale/2,area:width*height*scale**2/(w*h)};
 }
 function annotationMarkup(){
  return `<div class="scene-annotation" hidden>
   <div class="bio-leader" aria-hidden="true"><svg width="100%" height="100%"><path></path><circle r="2.4"></circle></svg></div>
   <aside class="bio-label" aria-live="polite"><h3></h3><p></p></aside>
  </div>`;
 }
 function annotate(viewport){
  const wrapper=viewport.querySelector('.scene-annotation');
  const sceneTitle=viewport.closest('.neuron-stage-content').querySelector('.neuron-scene-title');
  const label=wrapper.querySelector('.bio-label'),heading=label.querySelector('h3'),description=label.querySelector('p');
  const line=wrapper.querySelector('path'),dot=wrapper.querySelector('circle');
  return {
   describe(name,text){
    if(heading.textContent!==name)heading.textContent=name;
    if(description.textContent!==text)description.textContent=text;
   },
   place(point,{extraTop=0,bottom=6}={}){
    const w=viewport.clientWidth,h=viewport.clientHeight;
    wrapper.hidden=!point||point.x<0||point.x>w||point.y<0||point.y>h;
    if(wrapper.hidden)return;
    const {x,y}=point;
    const width=label.offsetWidth,height=label.offsetHeight,gap=w<480?16:34;
    const side=[x+gap,x-gap-width].find(left=>left>=6&&left+width<=w-6);
    const left=side??clamp(x-width/2,6,Math.max(6,w-width-6));
    const endY=Math.max(6,h-height-bottom);
    const minY=clamp(sceneTitle.getBoundingClientRect().bottom-viewport.getBoundingClientRect().top+5+extraTop,6,endY);
    const top=side===undefined?clamp(y<h/2?y+gap:y-gap-height,minY,endY):
     clamp(y-height*.6,minY,endY);
    label.style.left=left+'px';
    label.style.top=top+'px';
    const edgeX=x<left+width/2?left:left+width;
    const edgeY=side===undefined?(top>y?top:top+height):top+17;
    line.setAttribute('d',`M${x} ${y} L${(x+edgeX)/2} ${edgeY} H${edgeX}`);
    dot.setAttribute('cx',x);
    dot.setAttribute('cy',y);
   }
  };
 }

 function mount(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;

  function frame({yaw,pitch,zoom,layout}){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return null;
   const dpr=Math.min(devicePixelRatio,1.75);
   const width=Math.round(w*dpr),height=Math.round(h*dpr);
   if(width!==canvas.width||height!==canvas.height){
    canvas.width=width;canvas.height=height;
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.clearRect(0,0,w,h);
   const unit=layout.scale;
   const scale=unit*zoom;
   const relative=cameraSpace({yaw,pitch});
   const cx=Math.cos(yaw),sx=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch);
   const origin=[layout.x,layout.y];
   const facing=cx*cy;
   const labels=[],surfaces=[],dimensions=[];
   function project(point){
    const {x,y,depth,perspective}=relative(point);
    return {x:origin[0]+x*scale,y:origin[1]+y*scale,depth,size:scale*perspective};
   }
   function unproject({x,y}){
    const px=(x-origin[0])/scale,py=(origin[1]-y)/scale;
    return [px*cx+py*sy*sx,py*cy,px*sx-py*sy*cx];
   }
   function facePoint([x,y,z],thickness){
    return project([x,y,z+Math.sign(facing)*thickness/2]);
   }
   function path(points){
    ctx.beginPath();
    points.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   }
   function line(points,color,alpha,width=1,arrow=false){
    if(alpha<=0)return;
    const projected=points.map(project);
    ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha;
    ctx.lineJoin='round';ctx.lineCap='round';
    path(projected);ctx.stroke();
    if(!arrow)return;
    const a=projected.at(-2),b=projected.at(-1),length=Math.hypot(b.x-a.x,b.y-a.y);
    if(length<5)return;
    const size=Math.min(length*.30,3.8+width*1.35);
    const ux=(b.x-a.x)/length,uy=(b.y-a.y)/length;
    const x=mix(a.x,b.x,.77),y=mix(a.y,b.y,.77);
    path([{x,y},{x:x-ux*size-uy*size*.48,y:y-uy*size+ux*size*.48},
     {x:x-ux*size+uy*size*.48,y:y-uy*size-ux*size*.48}]);
    ctx.closePath();ctx.fill();
   }
   function surface(points,fill,edge,alpha,edgeAlpha=alpha){
    const distance=points.reduce((sum,p)=>sum+p.depth,0)/points.length;
    surfaces.push({points,fill,edge,alpha,edgeAlpha,distance});
   }
   function plane(vertices,fill,edge,alpha,edgeAlpha){
    const points=vertices.map(project);
    surface(points,fill,edge,alpha,edgeAlpha);
    return points;
   }
   function fog(x,y,z,tone,alpha,offset=0){
    const vertices=[[x,-y,offset-z],[x,y,offset-z],[x,y,offset+z],[x,-y,offset+z]];
    const points=vertices.map(project);
    if(alpha<=0)return points;
    const [a,b]=[project([x,y,offset]),project([x,-y,offset])];
    const sheet=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
    sheet.addColorStop(0,'transparent');
    sheet.addColorStop(.21,tone);
    sheet.addColorStop(.77,tone);
    sheet.addColorStop(1,'transparent');
    surface(points,sheet,null,alpha*.22);
    // Broad overlapping gradients soften the sheet without marking individual neurons.
    const columns=z>1?3:1;
    for(let i=0;i<columns*13;i++){
     const row=i%13,column=Math.floor(i/13)-(columns-1)/2;
     const point=project([x+.05*Math.sin(i*2.35),y*(row/6-1)*.92,offset+z*(column*.64+.07*Math.cos(i*3.1))]);
     const r=(.78+.17*Math.sin(i*3.71)+z*.16)*point.size;
     const fill=ctx.createRadialGradient(point.x,point.y,0,point.x,point.y,r);
     fill.addColorStop(0,tone);fill.addColorStop(1,'transparent');
     surfaces.push({point,r,fill,alpha:alpha*.30,distance:point.depth});
    }
    return points;
   }
   function ball(center,radius,material,alpha){
    if(alpha<=0)return;
    const point=project(center);
    const r=radius*point.size;
    const fill=ctx.createRadialGradient(point.x-r*.34,point.y-r*.38,r*.08,point.x,point.y,r);
    fill.addColorStop(0,material.light);fill.addColorStop(.68,material.face);fill.addColorStop(1,material.shadow);
    surfaces.push({point,r,fill,alpha,distance:point.depth});
   }
   function measure(ends,tips,label,{color,background,alpha=1,side=1,offset=11}){
    const [a,b]=ends.map(project);
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    dimensions.push({a,b,feet:tips.map(project),label,color,background,alpha,offset,length,
     dx:length>1?side*(a.y-b.y)/length:side,dy:length>1?side*(b.x-a.x)/length:0});
   }
   function slab(center,rx,ry,depth,material,alpha=1,exponent=2){
    if(alpha<=0||rx<=0||ry<=0)return;
    const [x,y,z]=center;
    const axis=t=>Math.sign(t)*Math.abs(t)**(2/exponent);
    const ring=sign=>circle.map(([u,v])=>project([x+rx*axis(u),y+ry*axis(v),z+sign*depth/2]));
    const front=ring(1),back=ring(-1);
    for(let i=0;i<circle.length;i++){
     const j=(i+1)%circle.length;
     surface([front[i],front[j],back[j],back[i]],i<12?material.rim:material.shadow,null,alpha);
    }
    for(const points of [front,back]){
     const spot=facePoint(center,depth);
     const radius=Math.max(2,Math.max(rx,ry)*spot.size);
     const gradient=ctx.createRadialGradient(spot.x-radius*.27,spot.y-radius*.33,0,spot.x,spot.y,radius);
     gradient.addColorStop(0,material.light);gradient.addColorStop(1,material.face);
     surface(points,gradient,material.rim,alpha);
    }
    return {faces:[front,back,...front.map((p,i)=>{
     const j=(i+1)%front.length;
     return [p,front[j],back[j],back[i]];
    })],depth:project(center).depth};
   }
   function text(center,thickness,lines,size,color,alpha=1){
    if(alpha<=0)return;
    labels.push({spot:facePoint(center,thickness),lines,size,color,alpha});
   }
   function finish(){
    surfaces.sort((a,b)=>a.distance-b.distance);
    for(const {points,point,r,fill,edge,alpha,edgeAlpha} of surfaces){
     ctx.globalAlpha=alpha;ctx.fillStyle=fill;
     if(point){ctx.beginPath();ctx.arc(point.x,point.y,r,0,Math.PI*2);}
     else{path(points);ctx.closePath();}
     if(fill)ctx.fill();
     if(edge){ctx.globalAlpha=edgeAlpha;ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke();}
    }
    for(const {spot,lines,size,color,alpha} of labels){
     const font=clamp(size*spot.size,8,35);
     ctx.globalAlpha=alpha;ctx.fillStyle=color;
     ctx.font='650 '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     lines.forEach((value,i)=>ctx.fillText(value,spot.x,spot.y+(i-(lines.length-1)/2)*font*1.13));
    }
    for(const {a,b,feet,label,color,background,alpha,offset,dx,dy,length} of dimensions){
     ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=1;
     path([feet[0],a,b,feet[1]]);ctx.stroke();
     if(length>8)for(const p of [a,b]){
      path([{x:p.x-4*dx,y:p.y-4*dy},{x:p.x+4*dx,y:p.y+4*dy}]);ctx.stroke();
     }
     ctx.font='650 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     const half=ctx.measureText(label).width/2+3;
     const x=clamp((a.x+b.x)/2+offset*dx,half,w-half),y=clamp((a.y+b.y)/2+offset*dy,9,h-9);
     ctx.strokeStyle=background;ctx.lineWidth=3.5;ctx.strokeText(label,x,y);
     ctx.fillText(label,x,y);
    }
    ctx.globalAlpha=1;
   }
   function spark(x,y,r,alpha){
    ctx.globalAlpha=alpha;ctx.fillStyle='#92e8f7';
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    ctx.globalAlpha=1;
   }
   return {w,h,unit,facing,project,unproject,facePoint,line,plane,ball,slab,fog,text,measure,finish,spark};
  }
  return {frame};
 }
 return {mount,clamp,ease,mix,mixPoint,turn,cameraSpace,fitModel,annotationMarkup,annotate,isModelDrag};
})();
