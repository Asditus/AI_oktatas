'use strict';

// Geometry in world units. A station owns a hierarchy of real meshes and returns
// only its pose, state update and hit behaviour. The camera and renderer persist.
const Workshop=(()=>{
  const T=THREE;
  const π=Math.PI;
  const V=p=>new T.Vector3(...p);
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const colors={
    porcelain:0xf7f1df, mist:0xc2d7d4, slate:0x345268, deep:0x193945, ink:0x132d35,
    jade:0x209c81, sea:0x65d4b8, sky:0x69afdc, blue:0x346995, brass:0xd9a055,
    gold:0xffc96a, clay:0xdb6d45, coral:0xed805a, plum:0x85538a, lilac:0xc396d0,
    steel:0x8ca4a7, dark:0x244249, white:0xfffcf4, red:0xbb4742
  };
  const presets={
    metal:{metalness:.63,roughness:.36},
    glass:{transparent:true,opacity:.26,depthWrite:false,roughness:.28,side:T.DoubleSide},
    wax:{roughness:.39,metalness:.04},
    rubber:{roughness:.94}, glow:{roughness:.38,emissiveIntensity:.65}
  };
  function material(color,type='wax',overrides={}){
    if(color?.isMaterial)return color;
    const c=colors[color]??color;
    return new T.MeshStandardMaterial({color:c,...presets[type],...(type==='glow'?{emissive:c}:{}),...overrides});
  }
  function tint(m,color){
    m.material.color.set(colors[color]??color);
    if(m.material.emissiveIntensity<1)m.material.emissive?.copy(m.material.color);
  }
  function place(parent,object,at){
    parent.add(object);
    if(at)object.position.set(...at);
    return object;
  }
  function group(parent,at){return place(parent,new T.Group(),at);}
  function mesh(parent,geo,at,color,type){
    return place(parent,new T.Mesh(geo,material(color,type)),at);
  }
  function box(parent,at,size,color,r=0,type){
    const geometry=r?new T.RoundedBoxGeometry(...size,2,r):new T.BoxGeometry(...size);
    return mesh(parent,geometry,at,color,type);
  }
  function sphere(parent,at,size,color,type,segments=22){
    const obj=mesh(parent,new T.SphereGeometry(1,segments,Math.max(8,Math.round(segments*.72))),at,color,type);
    if(Array.isArray(size))obj.scale.set(...size);else obj.scale.setScalar(size);
    return obj;
  }
  function drum(parent,at,r,h,color,type,segments=36){
    return mesh(parent,new T.CylinderGeometry(r,r,h,segments),at,color,type);
  }
  function ring(parent,at,r,thickness,color,flat=true,type){
    const m=mesh(parent,new T.TorusGeometry(r,thickness,8,56),at,color,type);
    if(flat)m.rotation.x=π/2;
    return m;
  }
  const up=new T.Vector3(0,1,0);
  function align(obj,a,b){
    const start=V(a),end=V(b);
    obj.position.copy(start).lerp(end,.5);
    obj.scale.y=start.distanceTo(end);
    obj.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
    return obj;
  }
  function rod(parent,a,b,r,color,type,segments=12){
    return align(drum(parent,[0,0,0],r,1,color,type,segments),a,b);
  }
  function wire(parent,points,r,color,type,segments=36){
    const path=new T.CatmullRomCurve3(points.map(V));
    const obj=mesh(parent,new T.TubeGeometry(path,segments,r,8),[0,0,0],color,type);
    obj.path=path;
    return obj;
  }
  function lamp(parent,at,r,color){
    const ball=sphere(parent,at,r,color,'glow',14);
    sphere(ball,[0,0,0],1.7,material(color,'glass',{opacity:.15}),null,12);
    return ball;
  }
  function travel(ball,route,t){
    ball.visible=t>=0&&t<=1;
    if(ball.visible)route.path.getPointAt(t,ball.position);
  }
  // Silk-screen lettering moves with the face of the object.
  function badge(parent,at,size,text,bg='#193945',fg='#ffffff',flat=false){
    const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
    surface.width=Math.min(1024,Math.round(128*size[0]/size[1]));surface.height=128;
    const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
    const paint=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide});
    const label=mesh(parent,new T.PlaneGeometry(...size),at,paint);
    if(flat)label.rotation.x=-π/2;
    label.renderOrder=3;
    let previous;
    label.set=next=>{
      if(next===previous)return;
      previous=next;
      ctx.clearRect(0,0,surface.width,128);
      ctx.beginPath();ctx.roundRect(0,0,surface.width,128,22);
      ctx.fillStyle=bg;ctx.fill();
      ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 92px Segoe UI, sans-serif';
      ctx.fillText(next,surface.width/2,59,surface.width-32);
      map.needsUpdate=true;
    };
    label.set(text);
    return label;
  }
  function hit(object,id){
    object.userData.pick=id;
    return object;
  }
  // A soft contact shadow, carried by the workpiece even in offline mode.
  function shadow(parent,at,rx,rz,strength=.3){
    const surface=document.createElement('canvas');surface.width=surface.height=128;
    const ctx=surface.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#061e26');g.addColorStop(.52,'#061e2680');g.addColorStop(1,'#061e2600');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    const m=mesh(parent,new T.PlaneGeometry(rx*2,rz*2),at,new T.MeshBasicMaterial({
      map:new T.CanvasTexture(surface),transparent:true,opacity:strength,depthWrite:false
    }));
    m.rotation.x=-π/2;m.userData.ignoreFit=true;
    return m;
  }
  function apple(parent,at,inputs,scale=1){
    const obj=group(parent,at);
    obj.scale.setScalar(scale*(.78+inputs[0]*.105));
    const profile=[[0,-.31],[.13,-.39],[.26,-.37],[.36,-.28],[.44,-.13],[.49,.08],
      [.48,.2],[.44,.28],[.39,.35],[.30,.4],[.23,.41],[.12,.39],[.04,.32],[0,.31]];
    const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=Math.atan2(p.getX(i),p.getZ(i)),flute=Math.cos(5*a);
      const f=1+.026*flute;
      p.setXYZ(i,p.getX(i)*f,p.getY(i)*(1+.035*flute),p.getZ(i)*f);
    }
    geo.computeVertexNormals();
    mesh(obj,geo,[0,0,0],[0x9ebd54,0xd3c155,0xf3a047,0xe76740,0xb53539][inputs[1]]);
    wire(obj,[[0,.3,0],[.016,.46,.014],[.086,.576,.01]],.026,0x68462c,'rubber',9);
    const leaf=sphere(obj,[-.09,.515,.02],[.18,.034,.081],0x50854b,'wax',14);
    leaf.rotation.z=-.42;leaf.rotation.x=.52;
    return obj;
  }
  function brain(parent,at,scale){
    const {shell}=BrainRender.geometry();
    const geometry=new T.BufferGeometry();
    for(const [name,offset] of [['position',0],['normal',3]]){
      const arr=new Float32Array(shell.length/8*3);
      for(let j=0,k=0;j<shell.length;j+=8)for(let i=0;i<3;i++)arr[k++]=shell[j+offset+i];
      geometry.setAttribute(name,new T.BufferAttribute(arr,3));
    }
    const obj=mesh(parent,geometry,at,material(0xdd8d74,'wax',{side:T.DoubleSide}));
    obj.scale.set(...scale);
    return obj;
  }
  function dial(parent,at,title,id,scale=1){
    const g=hit(group(parent,at),id);
    g.scale.setScalar(scale);
    drum(g,[0,0,0],.49,.13,'deep','metal');
    ring(g,[0,.07,0],.42,.025,'brass');
    for(let i=-4;i<=4;i++){
      const angle=i*.56;
      const tick=box(g,[.37*Math.sin(angle),.077,-.37*Math.cos(angle)],[.016,.017,i? .067:.12],'porcelain');
      tick.rotation.y=-angle;
    }
    const knob=group(g);
    drum(knob,[0,.135,0],.28,.19,'steel','metal');
    drum(knob,[0,.235,0],.237,.03,'deep');
    box(knob,[0,.26,-.178],[.046,.028,.115],'gold',.008,'glow');
    const label=badge(g,[0,.268,.035],[.45,.245],title,'#193945','#fbfcf4',true);
    return n=>{knob.rotation.y=-Math.max(-2.51,Math.min(2.51,.56*n));label.set(String(n));};
  }
  const stations={};
  return {T,V,π,clamp,smooth,mix,colors,material,tint,group,mesh,place,box,sphere,drum,ring,rod,
    align,wire,lamp,travel,badge,hit,shadow,apple,brain,dial,stations};
})();
