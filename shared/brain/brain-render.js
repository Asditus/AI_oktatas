
'use strict';

const BrainRender = (() => {
 const initialView={yaw:1.04,pitch:.16,zoom:1};
 const header = `#version 300 es
 precision highp float;`;
 const projection = `
 uniform mat3 rotation;
 uniform vec2 projection;
 uniform vec2 pan;
 uniform float zoom;
 vec4 projectPoint(vec3 p){
   float w=3.8-p.z;
   return vec4(p.xy*projection*zoom+pan*w,-p.z,w);
 }`;
 const reveal = `
 uniform vec2 pointer;
 uniform vec2 size;
 uniform float radius;
 uniform float pixels;
 uniform float scrollProgress;
 uniform float inspect;
 uniform bool hovering;
 uniform bool network;
 float opened(){
   float d=distance(gl_FragCoord.xy,pointer);
   float feather=min(radius*.48,84.*pixels);
   float lens=hovering?1.-smoothstep(radius-feather,radius+feather*.5,d):0.;
   float y=gl_FragCoord.y/size.y;
   float sweep=scrollProgress>=1.?1.:scrollProgress<=0.?0.:
    1.-smoothstep(scrollProgress-.05,scrollProgress+.045,y);
   return network?1.:max(max(lens,sweep),inspect);
 }`;
 const shellVertex = `${header}
 in vec3 position;
 in vec3 normal;
 in vec2 texcoord;
 ${projection}
 out vec3 surfaceNormal;
 out vec3 surfacePoint;
 out vec3 localPoint;
 out vec2 uv;
 void main(){
   surfacePoint=rotation*position;
   localPoint=position;
   surfaceNormal=rotation*normal;
   uv=texcoord;
   gl_Position=projectPoint(surfacePoint);
 }`;
 const shellFragment = `${header}
 in vec3 surfaceNormal;
 in vec3 surfacePoint;
 in vec3 localPoint;
 in vec2 uv;
 uniform sampler2D colorMap;
 uniform sampler2D normalMap;
 uniform bool textured;
 uniform bool depthOnly;
 uniform float activityTime;
 ${reveal}
 out vec4 color;
 float grain(vec3 p){
   vec3 cell=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   vec3 q=fract(cell*.3183099+vec3(.11,.51,.73));
   vec3 r=fract((cell+1.)*.3183099+vec3(.11,.51,.73));
   vec3 k=mix(q,r,f);
   return fract((k.x*k.y+k.y*k.z+k.z*k.x)*17.3);
 }
 void main(){
   float solidity=1.-opened();
   if(solidity<=.001)discard;
   if(depthOnly){color=vec4(0.);return;}
   vec3 n=normalize(surfaceNormal);
   float pattern=.64;
   vec3 albedo=vec3(.64);
   float vessels=0.;
   if(textured){
     vec3 dx=dFdx(surfacePoint),dy=dFdy(surfacePoint);
     vec2 u=dFdx(uv),v=dFdy(uv);
     vec3 t=cross(dy,n)*u.x+cross(n,dx)*v.x;
     vec3 b=cross(dy,n)*u.y+cross(n,dx)*v.y;
     float inv=inversesqrt(max(max(dot(t,t),dot(b,b)),1e-10));
     vec3 bump=texture(normalMap,uv).rgb*2.-1.;
     n=normalize(n*max(.35,bump.z)+.87*inv*(t*bump.x+b*bump.y));
     vec4 painted=texture(colorMap,uv);
     albedo=painted.rgb;
     vessels=clamp((painted.a*255.-128.)/127.,0.,1.);
     pattern=dot(albedo,vec3(.299,.587,.114));
   }
   vec3 light=normalize(vec3(-.69,.88,1.04));
   float key=max(0.,dot(n,light));
   float bounce=max(0.,dot(n,normalize(vec3(.8,-.4,.6))));
   float rim=pow(1.-clamp(n.z,0.,1.),2.)*max(n.y,0.);
   float gloss=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),28.);
   vec3 clay=mix(vec3(.43,.234,.165),vec3(.99,.756,.593),.18+.75*key);
   clay+=vec3(.15,.077,.045)*bounce+vec3(.065,.055,.039)*rim+vec3(.052,.031,.024)*gloss;
   clay*=mix(.60,1.13,smoothstep(.24,.81,pattern));
   clay+=(albedo-vec3(pattern))*.22;
   clay=mix(clay,clay*vec3(.78,.54,.64)+vec3(.068,.022,.035),vessels);
   float micro=grain(localPoint*225.);
   float detail=1.-smoothstep(.72,1.5,length(fwidth(localPoint*225.)));
   clay*=1.+(micro-.5)*.064*detail;
   // A slow wash across connected folds, fixed to the specimen as it turns.
   if(activityTime>=0.){
     float sweep=localPoint.z+.30*localPoint.y+.15*sin(3.*localPoint.x+1.6*localPoint.y);
     float phase=3.6*sweep-activityTime*.84;
     float band=smoothstep(-.4,.94,cos(phase));
     float upper=smoothstep(-.32,.19,localPoint.y);
     float warmth=band*upper*(.62+.38*key);
     clay+=vec3(.092,.083,.037)*warmth;
   }
   color=vec4(clay,solidity);
 }`;
 const volumeVertex = `${header}
 in vec3 position;
 in vec2 ends;
 ${projection}
 uniform float pixels;
 uniform float selected;
 uniform float pointed;
 out float depth;
 out float emphasis;
 out float variant;
 void main(){
   vec3 p=rotation*position;
   gl_Position=projectPoint(p);
   depth=p.z;
   emphasis=ends.x==selected||ends.y==selected?1.:ends.x==pointed||ends.y==pointed?.7:0.;
   variant=fract(sin(ends.x*13.131)*43758.5453);
   gl_PointSize=clamp((3.1+variant*1.1+emphasis*4.)*pow(zoom,.34)*(1.+.18*p.z),2.,34.)*pixels;
 }`;
 const volumeFragment = `${header}
 in float depth;
 in float emphasis;
 in float variant;
 ${reveal}
 uniform bool points;
 out vec4 color;
 void main(){
   float opening=opened();
   if(opening<.003)discard;
   float fog=clamp((depth+1.)*.47,0.,1.);
   vec3 mint=mix(vec3(.20,.60,.49),vec3(.63,1.,.84),fog);
   vec3 tint=mix(mint,vec3(1.,.82,.54),emphasis);
   if(points){
     float d=length(gl_PointCoord-.5);
     float body=1.-smoothstep(.24,.47,d);
     float glow=(1.-smoothstep(.02,.5,d))*.61;
     float opacity=(body*.87+glow*.2)*(.54+fog*.43)+emphasis*.12*body;
     color=vec4(mix(tint,vec3(.95,1.,.91),.22+.24*variant),opacity*opening);
   }else{
     color=vec4(tint,opening*(.064+fog*.21+emphasis*.61));
   }
 }`;

 function decode(encoded,Type){
  return new Type(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
 }
 let cachedMesh;
 function geometry(){
  if(cachedMesh)return cachedMesh;
  const points=Float32Array.from(decode(BRAIN_MESH.positions,Int16Array),n=>n/32767);
  const faces=decode(BRAIN_MESH.indices,Uint16Array);
  const uv=decode(BRAIN_MESH.uvs,Uint16Array),uvFaces=decode(BRAIN_MESH.uvFaces,Uint16Array);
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
  const shell=new Float32Array(faces.length*8);
  faces.forEach((v,i)=>{
   shell.set(points.subarray(v*3,v*3+3),i*8);
   shell.set(normals.subarray(v*3,v*3+3),i*8+3);
   shell.set([uv[uvFaces[i]*2]/65535,uv[uvFaces[i]*2+1]/65535],i*8+6);
  });
  const volume=Float32Array.from(decode(BRAIN_MESH.neurons,Int16Array),n=>n/32767);
  const neurons=Array.from({length:volume.length/3},(_,i)=>volume.subarray(i*3,i*3+3));
  const links=decode(BRAIN_MESH.links,Uint16Array),weights=decode(BRAIN_MESH.weights,Int8Array);
  const adjacency=neurons.map(()=>[]);
  const nodes=Float32Array.from(neurons.flatMap((p,i)=>[...p,i,-2]));
  const edges=new Float32Array(links.length*5);
  for(let i=0;i<links.length;i+=2){
   const a=links[i],b=links[i+1],weight=weights[i/2]/100;
   edges.set([...neurons[a],a,b],i*5);
   edges.set([...neurons[b],b,a],(i+1)*5);
   adjacency[a].push({id:b,weight});
   adjacency[b].push({id:a,weight});
  }
  cachedMesh={shell,neurons,adjacency,nodes,edges};
  return cachedMesh;
 }
 function camera(view,width,height){
  const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch);
  // The hero can bleed at its edges. For a fitted teaching stage enclose the
  // whole unit sphere through any rotation at camera distance 3.8.
  const scale=view.bounded?Math.min(width,height)*3.54:Math.min(width*3.85,height*5.6);
  return {rotation:[cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy],projection:[scale/width,scale/height]};
 }
 function project(p,view,cam){
  const m=cam.rotation;
  const x=m[0]*p[0]+m[3]*p[1]+m[6]*p[2];
  const y=m[1]*p[0]+m[4]*p[1]+m[7]*p[2];
  const z=m[2]*p[0]+m[5]*p[1]+m[8]*p[2];
  return {x:x*cam.projection[0]*view.zoom/(3.8-z)+view.pan[0],
          y:y*cam.projection[1]*view.zoom/(3.8-z)+view.pan[1],z};
 }
 function create(canvas,refresh,{surfaceOnly=false,maxTextureSize=4096}={}){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return null;
  let active=true;
  const resources=[];
  function pipeline(vertex,fragment,data,attrs,extra){
   function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    return shader;
   }
   const program=gl.createProgram();
   resources.push(()=>gl.deleteProgram(program));
   const shaders=[compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,fragment)];
   shaders.forEach(s=>gl.attachShader(program,s));
   gl.linkProgram(program);
   shaders.forEach(s=>gl.deleteShader(s));
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   const buffer=gl.createBuffer();
   resources.push(()=>gl.deleteBuffer(buffer));
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   const names=['rotation','projection','pan','zoom','pointer','size','radius','pixels','scrollProgress','inspect','hovering','network',...extra];
   const u=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
   const stride=attrs.reduce((n,[,size])=>n+size,0);
   const vao=gl.createVertexArray();
   resources.push(()=>gl.deleteVertexArray(vao));
   gl.bindVertexArray(vao);
   let offset=0;
   for(const [name,size] of attrs){
    const slot=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,gl.FLOAT,false,stride*4,offset*4);
    offset+=size;
   }
   gl.bindVertexArray(null);
   return {program,u,buffer,stride,vao,count:data.length/stride};
  }
  const {shell,nodes,edges}=geometry();
  const surface=pipeline(shellVertex,shellFragment,shell,[['position',3],['normal',3],['texcoord',2]],['depthOnly','textured','colorMap','normalMap','activityTime']);
  let volume,edgesVao;
  if(!surfaceOnly){
   volume=pipeline(volumeVertex,volumeFragment,nodes,[['position',3],['ends',2]],['points','selected','pointed']);
   const edgeBuffer=gl.createBuffer();
   resources.push(()=>gl.deleteBuffer(edgeBuffer));
   gl.bindBuffer(gl.ARRAY_BUFFER,edgeBuffer);gl.bufferData(gl.ARRAY_BUFFER,edges,gl.STATIC_DRAW);
   edgesVao=gl.createVertexArray();
   resources.push(()=>gl.deleteVertexArray(edgesVao));
   gl.bindVertexArray(edgesVao);
   for(const [name,size,offset] of [['position',3,0],['ends',2,12]]){
    const slot=gl.getAttribLocation(volume.program,name);
    gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,gl.FLOAT,false,20,offset);
   }
   gl.bindVertexArray(null);
  }
  const maps=BRAIN_TEXTURES.map((data,i)=>{
   const tex=gl.createTexture(),image=new Image();
   const slot=gl.TEXTURE0+i;
   const format=i?gl.RGB:gl.RGBA;
   resources.push(()=>gl.deleteTexture(tex));
   gl.activeTexture(slot);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texImage2D(gl.TEXTURE_2D,0,format,1,1,0,format,gl.UNSIGNED_BYTE,new Uint8Array(i?[128,128,255]:[192,160,140,128]));
   const entry={width:0,tex};
   image.onload=()=>{
    if(!active||gl.isContextLost())return;
    const limit=Math.min(maxTextureSize,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    let source=image;
    if(image.width>limit){
     source=document.createElement('canvas');
     source.width=source.height=limit;
     source.getContext('2d').drawImage(image,0,0,limit,limit);
    }
    gl.activeTexture(slot);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,format,format,gl.UNSIGNED_BYTE,source);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    entry.width=source.width;refresh();
   };
   image.src='data:image/webp;base64,'+data;
   return entry;
  });
  gl.useProgram(surface.program);gl.uniform1i(surface.u.colorMap,0);gl.uniform1i(surface.u.normalMap,1);
  gl.clearColor(0,0,0,0);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);

  function draw(view){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h||gl.isContextLost())return;
   const dpr=Math.min(devicePixelRatio,1.65,2280/w);
   const width=Math.round(w*dpr),height=Math.round(h*dpr);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   const cam=camera(view,w,h);
   gl.viewport(0,0,width,height);
   gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);

   function common(p){
    const {u}=p;
    gl.useProgram(p.program);
    gl.uniformMatrix3fv(u.rotation,false,cam.rotation);
    gl.uniform2fv(u.projection,cam.projection);
    gl.uniform2fv(u.pan,view.pan);gl.uniform1f(u.zoom,view.zoom);
    gl.uniform2f(u.pointer,view.x*dpr,height-view.y*dpr);gl.uniform2f(u.size,width,height);
    gl.uniform1f(u.radius,view.radius*dpr);gl.uniform1f(u.pixels,dpr);
    gl.uniform1f(u.scrollProgress,view.scroll/100);
    gl.uniform1f(u.inspect,surfaceOnly?0:Math.min(1,Math.max(0,(view.zoom-1.08)/.95)));
    gl.uniform1i(u.hovering,view.hover);gl.uniform1i(u.network,view.network);
   }

   if(!surfaceOnly&&(view.hover||view.network||view.scroll>0||view.zoom>1.08)){
    common(volume);
    gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.uniform1f(volume.u.selected,view.selected);gl.uniform1f(volume.u.pointed,view.pointed);
    gl.uniform1i(volume.u.points,false);gl.bindVertexArray(edgesVao);
    gl.drawArrays(gl.LINES,0,edges.length/5);
    gl.uniform1i(volume.u.points,true);gl.bindVertexArray(volume.vao);
    gl.drawArrays(gl.POINTS,0,volume.count);
   }
   if(surfaceOnly||(!view.network&&view.scroll<100&&view.zoom<2.03)){
    common(surface);
    gl.uniform1f(surface.u.activityTime,view.activityTime??-1);
    const textured=maps.every(m=>m.width);
    if(textured&&canvas.dataset.textures!=='ready'){
     canvas.dataset.textureSize=String(maps[0].width);
     canvas.dataset.textures='ready';
    }
    gl.uniform1i(surface.u.textured,textured);
    gl.bindVertexArray(surface.vao);
    gl.enable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    // Keep only the nearest portion of the clay surface at each pixel.
    gl.colorMask(false,false,false,false);gl.uniform1i(surface.u.depthOnly,true);
    gl.drawArrays(gl.TRIANGLES,0,surface.count);
    gl.colorMask(true,true,true,true);gl.depthMask(false);gl.uniform1i(surface.u.depthOnly,false);
    gl.enable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,surface.count);
   }
   gl.bindVertexArray(null);
  }
  return {draw,dispose(){active=false;resources.reverse().forEach(fn=>fn())}};
 }
 return {initialView,geometry,camera,project,create};
})();
