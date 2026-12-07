'use strict';

const NeuronProjection=(()=>{
 const mix=(a,b,t)=>a+(b-a)*t;
 const mixPoint=(a,b,t)=>a.map((value,i)=>mix(value,b[i],t));
 const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
 const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
 const turn=(next,current,t)=>current+Math.atan2(Math.sin(next-current),Math.cos(next-current))*t;
 const circle=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)]);

 function mount(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;

  function frame({yaw,pitch,zoom}){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return null;
   const dpr=Math.min(devicePixelRatio,1.75);
   const width=Math.round(w*dpr),height=Math.round(h*dpr);
   if(width!==canvas.width||height!==canvas.height){
    canvas.width=width;canvas.height=height;
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.clearRect(0,0,w,h);
   const unit=Math.min(w/12.8,h/7.6);
   const scale=unit*zoom;
   const focus=24;
   const cx=Math.cos(yaw),sx=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch);
   const origin=[w/2,h/2+2];
   const facing=cx*cy;
   const labels=[],surfaces=[];
   function project([x,y,z]){
    const horizontal=x*cx+z*sx,back=z*cx-x*sx;
    const vertical=y*cy-back*sy,depth=y*sy+back*cy;
    const size=scale*focus/(focus-depth);
    return {x:origin[0]+horizontal*size,y:origin[1]-vertical*size,depth,size};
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
   function slab(center,rx,ry,depth,material,alpha=1,exponent=2){
    if(alpha<=0||rx<=0||ry<=0)return;
    const [x,y,z]=center;
    const axis=t=>Math.sign(t)*Math.abs(t)**(2/exponent);
    const ring=sign=>circle.map(([u,v])=>project([x+rx*axis(u),y+ry*axis(v),z+sign*depth/2]));
    const front=ring(1),back=ring(-1);
    function push(points,fill,edge=null){
     const distance=points.reduce((sum,p)=>sum+p.depth,0)/points.length;
     surfaces.push({points,fill,edge,alpha,distance});
    }
    for(let i=0;i<circle.length;i++){
     const j=(i+1)%circle.length;
     push([front[i],front[j],back[j],back[i]],i<12?material.rim:material.shadow);
    }
    for(const points of [front,back]){
     const spot=facePoint(center,depth);
     const radius=Math.max(2,Math.max(rx,ry)*spot.size);
     const gradient=ctx.createRadialGradient(spot.x-radius*.27,spot.y-radius*.33,0,spot.x,spot.y,radius);
     gradient.addColorStop(0,material.light);gradient.addColorStop(1,material.face);
     push(points,gradient,material.rim);
    }
   }
   function text(center,thickness,lines,size,color,alpha=1){
    if(alpha<=0)return;
    labels.push({spot:facePoint(center,thickness),lines,size,color,alpha});
   }
   function finish(){
    surfaces.sort((a,b)=>a.distance-b.distance);
    for(const {points,fill,edge,alpha} of surfaces){
     ctx.globalAlpha=alpha;ctx.fillStyle=fill;
     path(points);ctx.closePath();ctx.fill();
     if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.8;ctx.stroke();}
    }
    for(const {spot,lines,size,color,alpha} of labels){
     const font=clamp(size*spot.size,8,35);
     ctx.globalAlpha=alpha;ctx.fillStyle=color;
     ctx.font='650 '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     lines.forEach((value,i)=>ctx.fillText(value,spot.x,spot.y+(i-(lines.length-1)/2)*font*1.13));
    }
    ctx.globalAlpha=1;
   }
   function spark(x,y,r,alpha){
    ctx.globalAlpha=alpha;ctx.fillStyle='#92e8f7';
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    ctx.globalAlpha=1;
   }
   return {w,h,unit,facing,project,unproject,facePoint,line,slab,text,finish,spark};
  }
  return {frame};
 }
 return {mount,clamp,ease,mix,mixPoint,turn};
})();
