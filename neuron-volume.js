'use strict';

const NeuronVolume=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]);
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const mul=(a,k)=>a.map(v=>v*k);
 const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
 const dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0);
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
 const unit=a=>mul(a,1/(Math.hypot(...a)||1));
 const phi=2*Math.PI;
 const pigment={
  soma:[.86,.51,.37],dendrite:[.83,.48,.34],nucleus:[.71,.56,.67],
  axon:[.8,.46,.32],myelin:[.79,.65,.55],node:[.73,.46,.36],
  synapse:[.85,.56,.42],section:[.92,.66,.54],receiver:[.78,.53,.42]
 };

 function surface(rings,closed){
  const vertices=[];
  const sides=rings[0].length;
  function triangle(a,b,c){
   for(const v of [a,b,c])vertices.push(...v.p,...v.n);
  }
  for(let i=0;i<rings.length-1;i++){
   for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    const a=rings[i][j],b=rings[i][k],c=rings[i+1][j],d=rings[i+1][k];
    triangle(a,b,c);triangle(b,d,c);
   }
  }
  if(closed){
   for(const [index,sign] of [[0,-1],[rings.length-1,1]]){
    const ring=rings[index];
    const center=mul(ring.reduce((p,v)=>add(p,v.p),[0,0,0]),1/sides);
    const normal=mul(unit(cross(sub(ring[0].p,center),sub(ring[1].p,center))),sign);
    const end={p:center,n:normal};
    const edge=ring.map(({p})=>({p,n:normal}));
    for(let i=0;i<sides;i++){
     if(sign<0)triangle(end,edge[(i+1)%sides],edge[i]);
     else triangle(end,edge[i],edge[(i+1)%sides]);
    }
   }
  }
  return vertices;
 }
 function tube(samples,radius,sides=10){
  const path=samples.filter((p,i)=>!i||Math.hypot(...sub(p,samples[i-1]))>.00008);
  if(path.length<2)return [];
  let side;
  const rings=path.map((point,i)=>{
   const direction=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
   const hint=side||[0,Math.abs(direction[1])<.85?1:0,Math.abs(direction[1])<.85?0:1];
   side=unit(sub(hint,mul(direction,dot(hint,direction))));
   const up=cross(direction,side);
   const r=radius(i/(path.length-1),i);
   return Array.from({length:sides},(_,j)=>{
    const a=phi*j/sides,n=add(mul(side,Math.cos(a)),mul(up,Math.sin(a)));
    return {p:add(point,mul(n,r)),n};
   });
  });
  return surface(rings,true);
 }
 function cell(center,radii,deformed=false,section=false){
  const rings=[];
  const latitude=24, longitude=36;
  const step=p=>{
   const [x,y,z]=p;
   const lobes=deformed?1+.075*Math.cos(3*Math.atan2(y,x)+.4)*(1-z*z)+.045*Math.sin(x*5+y*3+z*2):1;
   return add(center,p.map((v,i)=>v*radii[i]*lobes));
  };
  for(let i=0;i<=(section?latitude/2:latitude);i++){
   const h=Math.PI*(i/latitude-.5);
   rings.push(Array.from({length:longitude},(_,j)=>{
    const yaw=phi*j/longitude;
    const p=[Math.cos(yaw)*Math.cos(h),Math.sin(yaw)*Math.cos(h),Math.sin(h)];
    return {p:step(p),n:unit(p.map((v,k)=>v/radii[k]))};
   }));
  }
  return rings;
 }
 function sectionDisk(rim,soma){
  const rings=[1,.82,.59,.28,0].map(t=>rim.map(({p})=>({
   p:[soma[0]+(p[0]-soma[0])*t,soma[1]+(p[1]-soma[1])*t,soma[2]-.10*(1-t*t)],
   n:unit([-(p[0]-soma[0])*t,-(p[1]-soma[1])*t,.9])
  })));
  return surface(rings,false);
 }

 function dendrites(edges){
  const children=new Map();
  const parents=new Map();
  for(const edge of edges){
   if(!children.has(edge.from))children.set(edge.from,[]);
   children.get(edge.from).push(edge);
   parents.set(edge.to,edge);
  }
  const geo=[];
  for(const edge of edges){
   if(parents.has(edge.from)&&children.get(edge.from).length===1)continue;
   const series=[edge];
   while(children.get(series.at(-1).to)?.length===1)series.push(children.get(series.at(-1).to)[0]);
   const path=[edge.from,...series.map(part=>part.to)];
   const retained=[0];
   for(let i=1;i<path.length-1;i++){
    if(Math.hypot(...sub(path[i],path[retained.at(-1)]))>.036)retained.push(i);
   }
   retained.push(path.length-1);
   const points=retained.map((i,j)=>{
    if(!j||j===retained.length-1)return path[i];
    return lerp(path[i],lerp(path[retained[j-1]],path[retained[j+1]],.5),.30);
   });
   const radii=retained.map((i,j)=>{
    const junction=j===0?parents.get(edge.from):series[i-1];
    if(!junction)return Math.max(.105,edge.r);
    const step=series[Math.min(i,series.length-1)];
    return Math.max(.012,(junction.r+step.r)*.42);
   });
   for(const n of tube(points,(t)=>radii[Math.round(t*(radii.length-1))],8))geo.push(n);
  }
  return geo;
 }

 function build({soma,nucleus,edges,trunk,sheaths,receivers,nodes}){
  const scene=[];
  function mesh(part,vertices,which='always',material=part,alpha=1){
   if(vertices.length)scene.push({part,vertices,which,color:pigment[material],alpha});
  }
  const radii=[.57,.428,.431];
  const sliced=cell(soma,radii,true,true);
  mesh('dendrite',dendrites(edges));
  mesh('soma',surface(cell(soma,radii,true),false),'whole');
  mesh('soma',surface(sliced,false),'slice');
  mesh('soma',sectionDisk(sliced.at(-1),soma),'slice','section');
  mesh('nucleus',surface(cell(nucleus,[.193,.148,.156],true),false),'slice');
  mesh('axon',tube(trunk.points,t=>.065+.066*(1-t)**5,12));
  for(const sheath of sheaths){
   mesh('myelin',tube(sheath.points,t=>.073+.064*Math.sin(Math.PI*t)**.40,16));
  }
  for(const node of nodes)mesh('node',tube(node.points,t=>.068+.006*Math.sin(Math.PI*t),12));
  for(const receiver of receivers){
   const {branch,body,contact,output,dendrites}=receiver;
   mesh('axon',tube(branch.points,t=>.065-.035*t,12));
   mesh('synapse',surface(cell(branch.points.at(-1),[.068,.060,.062]),false));
   mesh('synapse',surface(cell(contact,[.043,.044,.043]),false),'always','receiver',.42);
   mesh('soma',surface(cell(body,[.31,.24,.22],true),false),'always','receiver',.37);
   mesh('dendrite',dendrites.flatMap(path=>tube(path.points,t=>.064*(1-t)+.014,8)),'always','receiver',.30);
   mesh('axon',tube(output.points,t=>.051-.03*t,8),'always','receiver',.30);
  }
  return scene;
 }
 const visibility=(entry,sliced,primary)=>!(primary&&entry.alpha<1)&&(entry.which==='always'||entry.which===(sliced?'slice':'whole'));

 const vert=`#version 300 es
 in vec3 aPoint;
 in vec3 aNormal;
 uniform vec2 angle;
 uniform vec2 screenScale;
 uniform vec2 shift;
 out vec3 normalView;
 out vec3 point;
 vec3 turn(vec3 p){
  float c=cos(angle.x),s=sin(angle.x),b=cos(angle.y),a=sin(angle.y);
  float x=p.x*c+p.z*s,z=p.z*c-p.x*s;
  return vec3(x,p.y*b-z*a,p.y*a+z*b);
 }
 void main(){
  point=aPoint;
  normalView=turn(aNormal);
  vec3 q=turn(aPoint-vec3(2.2,0.,0.));
  float w=1.-q.z/17.;
  gl_Position=vec4(q.xy*screenScale+shift*w,-q.z*.05,w);
 }`;
 const frag=`#version 300 es
 precision mediump float;
 in vec3 normalView;
 in vec3 point;
 uniform vec4 tone;
 out vec4 outColor;
 void main(){
  vec3 n=normalize(normalView);
  vec3 sun=normalize(vec3(-.44,.68,.59));
  float light=max(0.,dot(n,sun));
  float rim=.11*pow(1.-clamp(n.z,0.,1.),2.);
  float grain=sin(dot(point,vec3(44.,31.,15.)))*sin(dot(point,vec3(29.,-57.,35.)))*.014;
  vec3 tint=tone.rgb*(.70+.30*light+grain)+(.09+.09*light)*vec3(1.,.79,.62);
  tint=mix(tint,vec3(.99,.88,.75),rim+.08*pow(light,4.));
  outColor=vec4(clamp(tint,0.,1.),tone.a);
 }`;
 function gpu(gl,scene){
  function shader(type,source){
   const s=gl.createShader(type);
   gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
    const info=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(info);
   }
   return s;
  }
  const v=shader(gl.VERTEX_SHADER,vert),f=shader(gl.FRAGMENT_SHADER,frag),program=gl.createProgram();
  gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
  gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
   const info=gl.getProgramInfoLog(program);gl.deleteProgram(program);throw Error(info);
  }
  const xyz=gl.getAttribLocation(program,'aPoint'),normal=gl.getAttribLocation(program,'aNormal');
  const locations=Object.fromEntries(['angle','screenScale','shift','tone'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const objects=scene.map(entry=>{
   const buffer=gl.createBuffer(),vao=gl.createVertexArray();
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(entry.vertices),gl.STATIC_DRAW);
   gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(xyz);
   gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(normal);
   return {...entry,buffer,vao};
  });
  function render({w,h,scale,view,sliced},primary){
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
   gl.clearColor(0,0,0,0);gl.depthMask(true);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   gl.disable(gl.CULL_FACE);
   gl.useProgram(program);
   gl.uniform2f(locations.angle,view.yaw,view.pitch);
   gl.uniform2f(locations.screenScale,2*scale/w,2*scale/h);
   gl.uniform2f(locations.shift,2*view.panX/w,-2*view.panY/h);
   function group(translucent){
    gl.depthMask(!translucent);
    if(translucent){
     gl.enable(gl.CULL_FACE);
     gl.enable(gl.BLEND);
     gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    }
    else gl.disable(gl.BLEND);
    for(const entry of objects){
     if((entry.alpha<1)!==translucent||!visibility(entry,sliced,primary))continue;
     gl.bindVertexArray(entry.vao);gl.uniform4f(locations.tone,...entry.color,entry.alpha);
     gl.drawArrays(gl.TRIANGLES,0,entry.vertices.length/6);
    }
   }
   group(false);
   if(!primary)group(true);
   gl.bindVertexArray(null);gl.depthMask(true);
  }
  return {render,dispose(){
   for(const entry of objects){gl.deleteBuffer(entry.buffer);gl.deleteVertexArray(entry.vao);}
   gl.deleteProgram(program);
  }};
 }

 function software(canvas,scene){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  function render({w,h,project,sliced,dpr},primary){
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const faces=[];
   for(const entry of scene){
    if(!visibility(entry,sliced,primary))continue;
    for(let i=0;i<entry.vertices.length;i+=18){
     const a=project(entry.vertices.slice(i,i+3)),b=project(entry.vertices.slice(i+6,i+9)),c=project(entry.vertices.slice(i+12,i+15));
     if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>=0)continue;
     const n=unit(cross([b.x-a.x,a.y-b.y,(b.z-a.z)*65],[c.x-a.x,a.y-c.y,(c.z-a.z)*65]));
     const light=Math.max(0,dot(n,[-.44,.68,.59]));
     faces.push({a,b,c,depth:(a.z+b.z+c.z)/3,tone:entry.color.map(v=>Math.round(255*Math.min(1,v*(.72+.29*light)+.08))),alpha:entry.alpha});
    }
   }
   faces.sort((a,b)=>a.depth-b.depth);
   for(const {a,b,c,tone,alpha} of faces){
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();
    ctx.fillStyle='rgba('+tone.join(',')+','+alpha+')';ctx.fill();
   }
  }
  return {render,dispose(){}};
 }

 function attach(canvas,spec){
  const scene=build(spec);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
  const painter=gl?gpu(gl,scene):software(canvas,scene);
  if(!painter)return null;
  function pick(point,project,sliced){
   let hit=null,depth=-Infinity;
   for(const entry of scene){
    if(!visibility(entry,sliced,true))continue;
    const v=entry.vertices;
    for(let i=0;i<v.length;i+=18){
     const a=project(v.slice(i,i+3)),b=project(v.slice(i+6,i+9)),c=project(v.slice(i+12,i+15));
     const det=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
     if(Math.abs(det)<.001)continue;
     const u=((b.y-c.y)*(point.x-c.x)+(c.x-b.x)*(point.y-c.y))/det;
     const t=((c.y-a.y)*(point.x-c.x)+(a.x-c.x)*(point.y-c.y))/det;
     if(u<0||t<0||u+t>1)continue;
     // Undo the perspective projection before interpolating the point on the mesh.
     const weights=[u*a.scale,t*b.scale,(1-u-t)*c.scale];
     const weight=weights[0]+weights[1]+weights[2];
     const z=(weights[0]*a.z+weights[1]*b.z+weights[2]*c.z)/weight;
     if(z>depth){
      depth=z;
      hit={part:entry.part,anchor:[0,1,2].map(j=>
       (weights[0]*v[i+j]+weights[1]*v[i+6+j]+weights[2]*v[i+12+j])/weight)};
     }
    }
   }
   return hit;
  }
  return {...painter,pick,kind:gl?'webgl':'software'};
 }
 return {attach};
})();
