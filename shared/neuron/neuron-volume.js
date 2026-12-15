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
  soma:[.23,.56,.71],dendrite:[.23,.54,.72],nucleus:[.29,.35,.64],
  axon:[.24,.51,.66],myelin:[.88,.70,.41],node:[.21,.46,.63],
  synapse:[.27,.53,.68],receiver:[.46,.63,.70]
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
 function cell(center,radii,contour=()=>1){
  const rings=[];
  const latitude=28,longitude=44;
  function step(direction){
   const size=contour(direction);
   return add(center,direction.map((v,i)=>v*radii[i]*size));
  }
  for(let i=0;i<=latitude;i++){
   const h=Math.PI*(i/latitude-.5);
   rings.push(Array.from({length:longitude},(_,j)=>{
    const yaw=phi*j/longitude;
    const direction=[Math.cos(yaw)*Math.cos(h),Math.sin(yaw)*Math.cos(h),Math.sin(h)];
    const tangent=[-Math.sin(yaw),Math.cos(yaw),0];
    const up=cross(direction,tangent);
    const p=step(direction);
    const n=unit(cross(sub(step(unit(add(direction,mul(tangent,.005)))),p),
     sub(step(unit(add(direction,mul(up,.005)))),p)));
    return {p,n};
   }));
  }
  return surface(rings,false);
 }

 const somaRadii=[.54,.455,.37];
 function somaDistance(x,y,z){
  const magnitude=Math.hypot(x,y,z);
  if(magnitude<.00001)return -.37;
  const u=x/magnitude,v=y/magnitude,w=z/magnitude;
  const contour=1+.086*Math.sin(u*4.8-w*2.7)*Math.sin(v*4+w)+.07*v-.09*u*v;
  return (magnitude-contour)*somaRadii[2];
 }

 // Trace the joined boundary of the soma and the widening bases of its processes.
 function membraneMesh(center,clearance,stems){
  const capsules=stems.flatMap(({points,radii})=>points.slice(1).flatMap((b,i)=>{
   const a=points[i],delta=sub(b,a),square=dot(delta,delta);
   if(square<.0000001)return [];
   return [{a,delta,denominator:1/square,start:radii[i],change:radii[i+1]-radii[i]}];
  }));
  function field(x,y,z){
   const body=clearance(x,y,z);
   if(body<-.13)return body;
   let closest=.24;
   for(const {a,delta,denominator,start,change} of capsules){
    const dx=x-a[0],dy=y-a[1],dz=z-a[2];
    const t=Math.max(0,Math.min(1,(dx*delta[0]+dy*delta[1]+dz*delta[2])*denominator));
    const radius=start+change*t;
    const reach=closest+radius;
    if(reach<=0)continue;
    const ux=dx-delta[0]*t,uy=dy-delta[1]*t,uz=dz-delta[2]*t;
    const squared=ux*ux+uy*uy+uz*uz;
    if(squared<reach*reach)closest=Math.sqrt(squared)-radius;
   }
   const blend=Math.max(0,1-Math.abs(body-closest)/.14);
   return Math.min(body,closest)-.035*blend*blend;
  }
  const dimensions=[54,46,38];
  const step=.042;
  const [nx,ny,nz]=dimensions;
  const origin=center.map((v,i)=>v-dimensions[i]*step/2);
  const stride=nx+1,plane=stride*(ny+1);
  const values=new Float32Array(plane*(nz+1));
  for(let k=0;k<=nz;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   values[k*plane+j*stride+i]=field(origin[0]+i*step,origin[1]+j*step,origin[2]+k*step);
  }
  const corners=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
  const offsets=corners.map(([x,y,z])=>x+y*stride+z*plane);
  const tetrahedra=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
  const vertices=[];
  const crossings=new Map();
  function crossing(a,b,base,samples){
   const ai=base+offsets[a],bi=base+offsets[b];
   const key=Math.min(ai,bi)*values.length+Math.max(ai,bi);
   if(crossings.has(key))return crossings.get(key);
   const p=lerp(samples[a],samples[b],values[ai]/(values[ai]-values[bi]));
   const [x,y,z]=p,d=.004;
   const n=unit([field(x+d,y,z)-field(x-d,y,z),field(x,y+d,z)-field(x,y-d,z),field(x,y,z+d)-field(x,y,z-d)]);
   const vertex={p,n};
   crossings.set(key,vertex);
   return vertex;
  }
  function triangle(a,b,c,outward){
   if(dot(cross(sub(b.p,a.p),sub(c.p,a.p)),outward)<0)[b,c]=[c,b];
   for(const {p,n} of [a,b,c])vertices.push(...p,...n);
  }
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const base=k*plane+j*stride+i;
   const inside=offsets.map(offset=>values[base+offset]<0);
   if(inside.every(v=>v===inside[0]))continue;
   const samples=corners.map(([x,y,z])=>[origin[0]+(i+x)*step,origin[1]+(j+y)*step,origin[2]+(k+z)*step]);
   const edge=(a,b)=>crossing(a,b,base,samples);
   for(const tetrahedron of tetrahedra){
    const inner=tetrahedron.filter(v=>inside[v]),outer=tetrahedron.filter(v=>!inside[v]);
    if(!inner.length||!outer.length)continue;
    const centroid=indices=>mul(indices.reduce((p,i)=>add(p,samples[i]),[0,0,0]),1/indices.length);
    const outward=sub(centroid(outer),centroid(inner));
    if(inner.length===1)triangle(...outer.map(v=>edge(inner[0],v)),outward);
    else if(outer.length===1)triangle(...inner.map(v=>edge(v,outer[0])),outward);
    else{
     const [a,b]=outer.map(v=>edge(inner[0],v));
     const [c,d]=outer.map(v=>edge(inner[1],v));
     triangle(a,b,c,outward);triangle(b,d,c,outward);
    }
   }
  }
  return vertices;
 }

 function splitProcess(points,radii,distance,stems){
  const start=points.findIndex(point=>distance(point)>.075);
  if(start!==0){
   const join=points.findIndex(point=>distance(point)>.18);
   const end=join<0?points.length:join+1;
   stems.push({points:points.slice(0,end),radii:radii.slice(0,end)});
  }
  return start<0?[]:tube(points.slice(start),(_,j)=>radii[start+j],10);
 }
 function dendrites(edges,distance,stems){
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
    if(Math.hypot(...sub(path[i],path[retained.at(-1)]))>.028)retained.push(i);
   }
   retained.push(path.length-1);
   const points=retained.map((i,j)=>{
    if(!j||j===retained.length-1)return path[i];
    return lerp(path[i],lerp(path[retained[j-1]],path[retained[j+1]],.5),.26);
   });
   const terminal=!children.has(series.at(-1).to);
   const radii=retained.map((i,j)=>{
    const previous=series[Math.max(0,i-1)],next=series[Math.min(i,series.length-1)];
    const width=.43*(.5*(previous.r+next.r))**.81;
    const flare=.047*Math.exp(-Math.max(0,distance(points[j]))*12);
    const t=j/(points.length-1);
    return terminal?(width+flare)*(.32+.68*Math.min(1,(1-t)*6)) : width+flare;
   });
   for(const n of splitProcess(points,radii,distance,stems))geo.push(n);
  }
  return geo;
 }

 function build({soma,nucleus,edges,trunk,sheaths,receivers,nodes}){
  const scene=[];
  function mesh(part,vertices,{alpha=1}={}){
   if(vertices.length)scene.push({part,vertices,color:pigment[part],alpha,cell:0});
  }
  const clearance=(x,y,z)=>somaDistance((x-soma[0])/somaRadii[0],(y-soma[1])/somaRadii[1],(z-soma[2])/somaRadii[2]);
  const distance=point=>clearance(...point);
  const stems=[];
  mesh('dendrite',dendrites(edges,distance,stems));
  mesh('nucleus',cell(nucleus,[.214,.172,.165],([x,y,z])=>1+.035*Math.sin(x*4+y*3-z*3)));
  mesh('axon',splitProcess(trunk.points,trunk.points.map(p=>.048+.094*Math.exp(-Math.max(0,distance(p))*15)),distance,stems));
  for(const sheath of sheaths){
   mesh('myelin',tube(sheath.points,t=>.052+.073*Math.sin(Math.PI*t)**.21,18));
  }
  for(const node of nodes)mesh('node',tube(node.points,t=>.053+.003*Math.sin(Math.PI*t),14));
  mesh('soma',membraneMesh(soma,clearance,stems),{alpha:.31});
  const primary=scene.slice();
  for(const entry of primary)entry.primary=true;
  for(const [index,receiver] of receivers.entries()){
   const {branch,terminal,body,transform,rotate}=receiver;
   mesh('axon',tube(branch.points,t=>.046-.026*t,12));
   mesh('axon',tube(terminal.points,t=>.026-.014*t,10));
   mesh('synapse',cell(branch.points.at(-1),[.065,.044,.049]));
   mesh('synapse',cell(terminal.points.at(-1),[.044,.034,.033]));
   for(const entry of primary){
    const source=entry.vertices,vertices=new Float32Array(source.length);
    for(let i=0;i<source.length;i+=6){
     vertices.set(transform(source.slice(i,i+3)),i);
     vertices.set(rotate(source.slice(i+3,i+6)),i+3);
    }
    scene.push({...entry,vertices,alpha:entry.part==='soma'?.27:.49,cell:index+1,fadeFrom:body[0]});
   }
  }
  return scene;
 }

 const vert=`#version 300 es
 in vec3 aPoint;
 in vec3 aNormal;
 uniform vec2 angle;
 uniform mat3 orientation;
 uniform vec3 offset;
 uniform float cellScale;
 uniform vec2 screenScale;
 uniform vec2 shift;
 uniform float pivot;
 out vec3 normalView;
 out vec3 point;
 vec3 turn(vec3 p){
  float c=cos(angle.x),s=sin(angle.x),b=cos(angle.y),a=sin(angle.y);
  float x=p.x*c+p.z*s,z=p.z*c-p.x*s;
  return vec3(x,p.y*b-z*a,p.y*a+z*b);
 }
 void main(){
  point=aPoint;
  normalView=turn(orientation*aNormal);
  vec3 q=turn(orientation*aPoint*cellScale+offset-vec3(pivot,0.,0.));
  float w=1.-q.z/17.;
  gl_Position=vec4(q.xy*screenScale+shift*w,-q.z*.05,w);
 }`;
 const frag=`#version 300 es
 precision highp float;
 in vec3 normalView;
 in vec3 point;
 uniform vec4 tone;
 uniform float visibility;
 uniform bool membrane;
 uniform float fadeFrom;
 uniform vec3 somaCenter;
 out vec4 outColor;
 float hash(vec3 p){
  p=fract(p*.3183099+vec3(.11,.27,.39));
  p*=17.;
  return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
 }
 float stain(vec3 p){
  vec3 base=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
   mix(mix(hash(base),hash(base+vec3(1,0,0)),f.x),
       mix(hash(base+vec3(0,1,0)),hash(base+vec3(1,1,0)),f.x),f.y),
   mix(mix(hash(base+vec3(0,0,1)),hash(base+vec3(1,0,1)),f.x),
       mix(hash(base+vec3(0,1,1)),hash(base+vec3(1,1,1)),f.x),f.y),f.z);
 }
 void main(){
  vec3 n=normalize(normalView);
  vec3 sun=normalize(vec3(-.42,.65,.63));
  float light=max(0.,dot(n,sun));
  float rim=pow(1.-clamp(n.z,0.,1.),2.3);
  float grain=(stain(point*21.)-.5)*.11+(stain(point*74.)-.5)*.08;
  vec3 tint=tone.rgb*(.74+.28*light+grain)+(.046+.075*light)*vec3(.83,.94,1.);
  tint=mix(tint,vec3(.88,.95,.97),.17*pow(light,7.));
  tint-=.12*rim;
  float radius=length((point-somaCenter)/vec3(.54,.455,.37));
  float opacity=membrane?mix(tone.a+.41*rim+max(0.,grain)*.4,1.,smoothstep(1.09,1.42,radius)):tone.a;
  outColor=vec4(clamp(tint,0.,1.),visibility*opacity*(1.-smoothstep(fadeFrom,fadeFrom+2.55,point.x)));
 }`;
 function gpu(gl,scene,{pivot,soma}){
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
  const uniforms=['angle','screenScale','shift','pivot','tone','membrane','somaCenter','fadeFrom','orientation','offset','cellScale','visibility'];
  const locations=Object.fromEntries(uniforms.map(name=>[name,gl.getUniformLocation(program,name)]));
  const objects=scene.map(entry=>{
   const buffer=gl.createBuffer(),vao=gl.createVertexArray();
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(entry.vertices),gl.STATIC_DRAW);
   gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(xyz);
   gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(normal);
   return {...entry,buffer,vao};
  });
  const identity=[1,0,0,0,1,0,0,0,1];
  function render({w,h,scale,view,center,field},flash){
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
   gl.clearColor(0,0,0,0);gl.depthMask(true);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   gl.disable(gl.CULL_FACE);
   gl.useProgram(program);
   gl.uniform1f(locations.pivot,pivot);
   gl.uniform3f(locations.somaCenter,...soma);
   gl.uniform2f(locations.angle,view.yaw,view.pitch);
   gl.uniform2f(locations.screenScale,2*scale/w,2*scale/h);
   gl.uniform2f(locations.shift,2*(center.x+view.panX)/w-1,1-2*(center.y+view.panY)/h);
   function group(translucent){
    gl.depthMask(!translucent);
    if(translucent){
     gl.enable(gl.CULL_FACE);
     gl.enable(gl.BLEND);
     gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    }
    else gl.disable(gl.BLEND);
    function drawCell(instance){
     gl.uniformMatrix3fv(locations.orientation,false,instance?.matrix??identity);
     gl.uniform3fv(locations.offset,instance?.offset??[0,0,0]);
     gl.uniform1f(locations.cellScale,instance?.size??1);
     gl.uniform1f(locations.visibility,instance?field.opacity:1);
     for(const entry of objects){
      if(instance&&(!entry.primary||entry.cell))continue;
      if(flash!==undefined&&entry.cell!==flash)continue;
      const alpha=flash!==undefined?1:entry.alpha;
      if((alpha<1||Boolean(instance&&field.opacity<1))!==translucent)continue;
      gl.bindVertexArray(entry.vao);
      gl.uniform4f(locations.tone,...entry.color,alpha);
      gl.uniform1i(locations.membrane,Number(flash===undefined&&!entry.cell&&entry.part==='soma'));
      gl.uniform1f(locations.fadeFrom,entry.fadeFrom??100);
      gl.drawArrays(gl.TRIANGLES,0,entry.vertices.length/6);
     }
    }
    if(field&&flash===undefined)for(const instance of field.inputs)drawCell(instance);
    drawCell();
   }
   group(false);
   if(flash===undefined)group(true);
   gl.bindVertexArray(null);gl.depthMask(true);
  }
  return {render,dispose(){
   for(const entry of objects){gl.deleteBuffer(entry.buffer);gl.deleteVertexArray(entry.vao);}
   gl.deleteProgram(program);
  }};
 }

 function software(canvas,scene,soma){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  function render({w,h,project,dpr,field},flash){
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const faces=[];
   function drawCell(instance){
    const place=instance?point=>project(instance.transform(point)):project;
    for(const entry of scene){
     if(instance&&(!entry.primary||entry.cell))continue;
     if(flash!==undefined&&entry.cell!==flash)continue;
     const color=entry.color;
     for(let i=0;i<entry.vertices.length;i+=18){
      const a=place(entry.vertices.slice(i,i+3)),b=place(entry.vertices.slice(i+6,i+9)),c=place(entry.vertices.slice(i+12,i+15));
      if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>=0)continue;
      const n=unit(cross([b.x-a.x,a.y-b.y,(b.z-a.z)*65],[c.x-a.x,a.y-c.y,(c.z-a.z)*65]));
      const light=Math.max(0,dot(n,[-.44,.68,.59]));
      const rim=(1-Math.max(0,n[2]))**2.3;
      const membrane=!entry.cell&&entry.part==='soma';
      let alpha=flash!==undefined?1:entry.alpha;
      if(entry.fadeFrom)alpha*=1-Math.max(0,Math.min(1,(entry.vertices[i]-entry.fadeFrom)/2.55));
      if(flash===undefined&&membrane){
       const radius=Math.hypot(...soma.map((value,j)=>(entry.vertices[i+j]-value)/somaRadii[j]));
       const transition=Math.max(0,Math.min(1,(radius-1.09)/.33));
       const rimAlpha=alpha+.41*rim;
       alpha=rimAlpha+(1-rimAlpha)*transition;
      }
      if(instance)alpha*=field.opacity;
      const tone=color.map(v=>Math.round(255*Math.max(0,Math.min(1,v*(.74+.28*light)+.07-.12*rim))));
      faces.push({a,b,c,depth:(a.z+b.z+c.z)/3,tone,alpha});
     }
    }
   }
   if(field&&flash===undefined)for(const instance of field.inputs)drawCell(instance);
   drawCell();
   faces.sort((a,b)=>a.depth-b.depth);
   for(const {a,b,c,tone,alpha} of faces){
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();
    ctx.fillStyle='rgba('+tone.join(',')+','+alpha+')';ctx.fill();
   }
  }
  return {render,dispose(){}};
 }

 // One immutable reconstruction serves all the successive classroom views.
 const reconstructions=new WeakMap();
 function attach(canvas,spec){
  if(!reconstructions.has(spec))reconstructions.set(spec,build(spec));
  const scene=reconstructions.get(spec);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
  const painter=gl?gpu(gl,scene,spec):software(canvas,scene,spec.soma);
  if(!painter)return null;
  function bounds(project){
   let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
   for(const {vertices} of scene){
    for(let i=0;i<vertices.length;i+=6){
     const {x,y}=project([vertices[i],vertices[i+1],vertices[i+2]]);
     left=Math.min(left,x);right=Math.max(right,x);
     top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
   }
   return [{x:left,y:top},{x:right,y:bottom}];
  }
  function pick(point,project){
   let hit=null,depth=-Infinity,membrane=null,membraneDepth=-Infinity;
   for(const entry of scene){
    if(entry.cell)continue;
    const shell=entry.part==='soma';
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
     if(z<=(shell?membraneDepth:depth))continue;
     const selected={part:entry.part,anchor:[0,1,2].map(j=>
      (weights[0]*v[i+j]+weights[1]*v[i+6+j]+weights[2]*v[i+12+j])/weight)};
     if(shell){membrane=selected;membraneDepth=z;}
     else{hit=selected;depth=z;}
    }
   }
   // The translucent membrane may cover the nucleus visually without blocking access to it.
   return hit?.part==='nucleus'||depth>membraneDepth?hit:membrane;
  }
  return {...painter,bounds,pick,kind:gl?'webgl':'software'};
 }
 return {attach};
})();
