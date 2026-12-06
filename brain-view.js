'use strict';

// Both materials share one depth-tested 3D surface.
const BrainHero = (() => {
 const initial = {yaw:1.04,pitch:.16};
 const vertex = `#version 300 es
 in vec3 position;
 in vec3 normal;
 uniform mat3 rotation;
 uniform vec2 projection;
 uniform float pixels;
 uniform bool points;
 out vec3 surfaceNormal;
 out vec3 bary;
 void main(){
   vec3 p=rotation*position;
   surfaceNormal=rotation*normal;
   int corner=gl_VertexID%3;
   bary=vec3(corner==0?1.:0.,corner==1?1.:0.,corner==2?1.:0.);
   gl_Position=vec4(p.xy*projection,-p.z-(points?.004:0.),3.8-p.z);
   gl_PointSize=3.0*pixels;
 }`;
 const fragment = `#version 300 es
 precision highp float;
 in vec3 surfaceNormal;
 in vec3 bary;
 uniform vec2 pointer;
 uniform vec2 size;
 uniform float pixels;
 uniform float radius;
 uniform float scrollProgress;
 uniform bool enabled;
 uniform bool points;
 uniform bool network;
 out vec4 color;
 void main(){
   float pointerDistance=distance(gl_FragCoord.xy,pointer);
   float spot=enabled?1.-smoothstep(radius-7.*pixels,radius+2.*pixels,pointerDistance):0.;
   float climb=scrollProgress<=0.?0.:1.-smoothstep(scrollProgress-.028,scrollProgress+.018,gl_FragCoord.y/size.y);
   float digital=network?1.:max(spot,climb);
   if(points){
     if(digital<.55 || distance(gl_PointCoord,vec2(.5))>.48)discard;
     color=vec4(.76,1.,.89,.94);
     return;
   }
   vec3 n=normalize(surfaceNormal);
   float key=max(0.,dot(n,normalize(vec3(-.64,.8,1.))));
   float bounce=max(0.,dot(n,normalize(vec3(.8,-.4,.6))));
   float rim=pow(1.-clamp(n.z,0.,1.),3.)*max(n.y,0.);
   vec3 clay=mix(vec3(.47,.23,.15),vec3(.99,.74,.56),.23+.72*key);
   clay+=vec3(.125,.056,.03)*bounce+vec3(.04,.044,.032)*rim;
   vec3 edges=smoothstep(vec3(0.),fwidth(bary)*.92,bary);
   float edge=1.-min(min(edges.x,edges.y),edges.z);
   vec3 grid=mix(vec3(.045,.15,.115),vec3(.17,.43,.33),key*.83+rim*.09);
   grid=mix(grid,vec3(.54,.91,.77),edge*(.47+.28*key));
   color=vec4(mix(clay,grid,digital),1.);
 }`;
 let mounted = null;
 let dispose = ()=>{};
 let paint = ()=>{};
 let geometry;

 function decode(data,Type){
  return new Type(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
 }
 function mesh(){
  if(geometry)return geometry;
  const points=Float32Array.from(decode(BRAIN_MESH.positions,Int16Array),n=>n/32767);
  const faces=decode(BRAIN_MESH.indices,Uint16Array);
  const normals=new Float32Array(points.length);
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3;
   const ux=points[b]-points[a],uy=points[b+1]-points[a+1],uz=points[b+2]-points[a+2];
   const vx=points[c]-points[a],vy=points[c+1]-points[a+1],vz=points[c+2]-points[a+2];
   const dx=uy*vz-uz*vy,dy=uz*vx-ux*vz,dz=ux*vy-uy*vx;
   for(const at of [a,b,c]){normals[at]+=dx;normals[at+1]+=dy;normals[at+2]+=dz}
  }
  for(let i=0;i<normals.length;i+=3){
   const length=Math.hypot(normals[i],normals[i+1],normals[i+2])||1;
   normals[i]/=length;normals[i+1]/=length;normals[i+2]/=length;
  }
  const triangles=new Float32Array(faces.length*6);
  faces.forEach((v,i)=>{
   triangles.set(points.subarray(v*3,v*3+3),i*6);
   triangles.set(normals.subarray(v*3,v*3+3),i*6+3);
  });
  const lights=[];
  for(let v=0;v<points.length/3;v+=19){
   const i=v*3;
   lights.push(points[i]+normals[i]*.001,points[i+1]+normals[i+1]*.001,points[i+2]+normals[i+2]*.001,0,0,1);
  }
  geometry={triangles,lights:new Float32Array(lights)};
  return geometry;
 }
 function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return null;
  function compile(type,source){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,source);
   gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   return shader;
  }
  const program=gl.createProgram();
  const shaders=[compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,fragment)];
  shaders.forEach(shader=>gl.attachShader(program,shader));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  shaders.forEach(shader=>gl.deleteShader(shader));
  const attributes=['position','normal'].map(name=>gl.getAttribLocation(program,name));
  const uniforms=Object.fromEntries(['rotation','projection','pixels','pointer','size','radius','scrollProgress','enabled','points','network']
    .map(name=>[name,gl.getUniformLocation(program,name)]));
  function buffer(data){
   const result=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,result);
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   return result;
  }
  const {triangles,lights}=mesh();
  const shell=buffer(triangles),nodes=buffer(lights);
  function draw(data,type,count,points){
   gl.uniform1i(uniforms.points,points);
   gl.bindBuffer(gl.ARRAY_BUFFER,data);
   attributes.forEach((idx,i)=>{
    gl.enableVertexAttribArray(idx);
    gl.vertexAttribPointer(idx,3,gl.FLOAT,false,24,i*12);
   });
   gl.drawArrays(type,0,count);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,0);
  return {
   draw(view){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h||gl.isContextLost())return;
    const dpr=Math.min(devicePixelRatio,2);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch);
    const scale=Math.min(w/1.05,h)*3.56;
    gl.uniformMatrix3fv(uniforms.rotation,false,[cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]);
    gl.uniform2f(uniforms.projection,scale/w,scale/h);
    gl.uniform2f(uniforms.size,width,height);
    gl.uniform2f(uniforms.pointer,view.x*dpr,height-view.y*dpr);
    gl.uniform1f(uniforms.radius,view.radius*dpr);
    gl.uniform1f(uniforms.pixels,dpr);
    gl.uniform1f(uniforms.scrollProgress,view.scroll/100);
    gl.uniform1i(uniforms.enabled,view.hover);
    gl.uniform1i(uniforms.network,view.network);
    draw(shell,gl.TRIANGLES,triangles.length/6,false);
    if(view.hover||view.network||view.scroll>0)draw(nodes,gl.POINTS,lights.length/6,true);
   },
   dispose(){gl.deleteBuffer(shell);gl.deleteBuffer(nodes);gl.deleteProgram(program)}
  };
 }
 function mount(subject){
  if(subject===mounted)return;
  dispose();mounted=subject;
  if(!subject)return;
  const hero=subject.closest('.hero');
  const canvas=subject.querySelector('canvas');
  const reset=hero.querySelector('.hero-reset');
  const controls=new AbortController();
  const options={signal:controls.signal};
  const view={...initial,x:0,y:0,radius:0,hover:false,scroll:0,network:false};
  let graphics,drag,frame=0;
  try{graphics=renderer(canvas)}catch{/* Keep the 2D interaction available. */}
  function setReady(ready){
   hero.classList.toggle('has-brain-3d',ready);
   canvas.tabIndex=ready?0:-1;
   reset.hidden=!ready;
  }
  setReady(Boolean(graphics));
  function update(){
   frame=0;
   graphics?.draw(view);
   subject.style.setProperty('--spot-x',view.x+'px');
   subject.style.setProperty('--spot-y',view.y+'px');
   subject.style.setProperty('--spot-radius',(view.hover?view.radius:0)+'px');
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function pointer(e){
   const rect=subject.getBoundingClientRect();
   view.x=e.clientX-rect.left;view.y=e.clientY-rect.top;
   view.radius=Math.max(42,Math.min(96,rect.width*.19));
   view.hover=e.pointerType!=='touch'||!!drag;
  }
  subject.addEventListener('pointermove',e=>{
   pointer(e);
   if(drag?.id===e.pointerId){
    view.yaw=drag.yaw+(e.clientX-drag.x)*.012;
    view.pitch=Math.max(-1.25,Math.min(1.25,drag.pitch+(e.clientY-drag.y)*.012));
   }
   queue();
  },options);
  subject.addEventListener('pointerleave',()=>{if(!drag){view.hover=false;queue()}},options);
  canvas.addEventListener('pointerdown',e=>{
   if(!graphics||e.button!==0||drag)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
   canvas.setPointerCapture(e.pointerId);
   canvas.classList.add('rotating');
   pointer(e);
   queue();
  },options);
  function release(e){
   if(drag?.id!==e.pointerId)return;
   drag=null;
   canvas.classList.remove('rotating');
   pointer(e);
   const {clientWidth:w,clientHeight:h}=subject;
   if(e.type==='pointercancel'||view.x<0||view.y<0||view.x>w||view.y>h)view.hover=false;
   queue();
  }
  canvas.addEventListener('pointerup',release,options);
  canvas.addEventListener('pointercancel',release,options);
  canvas.addEventListener('lostpointercapture',release,options);
  function resetView(){Object.assign(view,initial);queue()}
  reset.addEventListener('click',resetView,options);
  canvas.addEventListener('keydown',e=>{
   const yaw={ArrowLeft:-.16,ArrowRight:.16}[e.key]||0;
   const pitch={ArrowUp:-.16,ArrowDown:.16}[e.key]||0;
   if(e.key==='Home'){e.preventDefault();resetView();return}
   if(!yaw&&!pitch)return;
   e.preventDefault();
   view.yaw+=yaw;view.pitch=Math.max(-1.25,Math.min(1.25,view.pitch+pitch));
   queue();
  },options);
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();setReady(false);
  },options);
  canvas.addEventListener('webglcontextrestored',()=>{
   try{graphics=renderer(canvas)}catch{graphics=null}
   setReady(Boolean(graphics));queue();
  },options);
  const resize=new ResizeObserver(queue);
  resize.observe(subject);
  paint=(scroll,network)=>{
   view.scroll=scroll;view.network=network;queue();
  };
  dispose=()=>{
   controls.abort();resize.disconnect();cancelAnimationFrame(frame);graphics?.dispose();
   paint=()=>{};
  };
  queue();
 }
 return {mount,update:(scroll,network)=>paint(scroll,network)};
})();
