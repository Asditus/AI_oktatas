'use strict';

// Schematic withdrawal reflex. Geometry is a CC0 mesh subset, not a medical atlas.
// A single joint rotates the forearm and its sensory fibre in the same frame.
Workshop.stations.reflex=({root,label,action})=>{
  const {T,V,π,smooth,clamp,group,material,mesh,sphere,box,rod,drum,ring,wire,brain,hit,lamp,travel,tint,shadow}=Workshop;
  const decode=(encoded,Type)=>new Type(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
  const position=Float32Array.from(decode(ReflexMesh.positions,Int16Array),n=>n/3000);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.BufferAttribute(position.slice(),3));
  geom.setIndex(new T.BufferAttribute(decode(ReflexMesh.indices,Uint16Array),1));
  geom.computeVertexNormals();
  const skin=mesh(root,geom,[0,0,0],material(0x5f93af,'wax',{transparent:true,opacity:.36,depthWrite:false,roughness:.5}));
  skin.frustumCulled=false;
  const elbow=V([3.13,3.49,.13]);
  const forearm=V([4.31,2.45,1.76]).sub(elbow).normalize();
  const axis=forearm.clone().cross(V([1.68,5.25,.15]).sub(elbow)).normalize();
  const q=new T.Quaternion(),vec=new T.Vector3(),blend=[];
  for(let i=0;i<position.length;i+=3){
    vec.fromArray(position,i);
    if(vec.x<2.48)continue;
    const gain=smooth((vec.sub(elbow).dot(forearm)+.36)/.72);
    if(gain>0)blend.push([i,gain]);
  }
  const lower=group(root,elbow.toArray()),limb=group(lower,elbow.clone().negate().toArray());
  let bend=-1;
  function flex(angle){
    if(angle===bend)return;
    bend=angle;
    lower.quaternion.setFromAxisAngle(axis,angle);
    const attr=geom.attributes.position;
    for(const [i,gain] of blend){
      q.setFromAxisAngle(axis,angle*gain);
      vec.fromArray(position,i).sub(elbow).applyQuaternion(q).add(elbow).toArray(attr.array,i);
    }
    attr.needsUpdate=true;
    geom.computeVertexNormals();
    geom.computeBoundingSphere();
  }
  const cortex=hit(brain(root,[0,7.74,.365],[.718,.55,.92]),'up');
  cortex.rotation.y=.08;
  const cord=hit(wire(root,[[0,7.45,.19],[0,6.65,.084],[0,6.11,.01],[0,5.45,-.08],[0,4.84,-.12]],.133,0xffdb9c),'hand');
  for(let j=0;j<7;j++){
    const y=5.02+j*.209,z=-.11+j*.023;
    ring(root,[0,y,z],.155,.023,'mist');
    for(const k of [-1,1]){
      const x=k*(.43+.263*Math.sin(π*j/7));
      wire(root,[[0,y,z],[.26*k,y-.08,z+.021],[x,y-.14,z+.04]],.016,'brass','wax',10);
    }
  }
  const contact=[4.784,1.303,3.015];
  const touch=hit(group(limb,contact),'hand');
  const heatLamp=lamp(touch,[0,0,0],.109,'coral');
  const plate=hit(group(root,[4.403,1.02,2.857]),'hand');
  drum(plate,[0,-.08,0],1.085,.285,'deep','metal');
  drum(plate,[0,.104,0],1.026,.117,'steel','metal');
  for(const r of [.22,.42,.62,.82])ring(plate,[0,.17,0],r,.042,'coral',true,'glow');
  shadow(root,[4.4,.758,2.9],1.65,1.5);
  const lowerSense=hit(wire(limb,[contact,[4.712,1.672,2.691],[4.608,1.886,2.479],[4.32,2.46,1.72],[3.83,2.93,1.04],elbow.toArray()],.043,'brass'),'hand');
  for(const branch of [[[4.2,2.31,2.13],[3.917,2,2.876]],[[4.496,2.03,2.644],[4.53,1.589,3.194]],
      [[4.696,1.825,2.309],[4.915,1.223,2.717]],[[4.745,1.764,2.124],[4.857,1.289,2.353]]]){
    wire(limb,[[4.34,2.46,1.76],...branch],.016,'brass','wax',12);
  }
  const upperSense=hit(wire(root,[elbow.toArray(),[2.62,4.18,.143],[1.84,5.18,.23],[.98,5.37,.13],[0,5.63,-.044]],.059,'brass'),'hand');
  const ascending=hit(wire(root,[[0,5.63,-.044],[.108,6.09,.098],[.087,6.57,.14],[.05,7.08,.226],[0,7.71,.41]],.059,'sky'),'up');
  const motor=hit(wire(root,[[0,5.63,-.044],[.39,5.202,.22],[1.31,5.03,.31],[1.8,4.95,.369],[2.43,4.35,.432]],.057,'jade'),'motor');
  const muscle=hit(sphere(root,[2.45,4.346,.412],[.195,.657,.15],'clay'),'motor');
  muscle.rotation.z=.726;
  const relay=hit(lamp(root,[0,5.63,-.044],.142,'gold'),'hand');
  const sensoryFlash=lamp(root,[0,0,0],.112,'gold');
  const flexFlash=lamp(root,[0,0,0],.142,'sea');
  const brainFlash=lamp(root,[0,0,0],.136,'sky');
  const upLabel=label(cortex,'up','Agy',{offset:[-56,-15],name:'Felszálló ág ki- vagy bekapcsolása'});
  const armLabel=label(muscle,'motor','Izom',{offset:[38,-25],name:'Mozgató ág ki- vagy bekapcsolása'});
  label(relay,'','Gerincvelő',{offset:[-44,10]});
  label(touch,'hand','Inger',{offset:[19,-17],className:'stimulus',name:'Hőinger a kéz bőrén'});
  let trial=-1,start=0;
  return {title:'A kéz elrántása és a gerincvelői reflexív.',yaw:-.875,pitch:.115,defaultKey:'hand',
    hit(key){action(key);},
    extra:[[2,1.2,3.36],[5,1.36,3.75]],
    tick(s,time,dt,reduced){
      if(trial!==s.trial){trial=s.trial;start=time;}
      const t=!s.last?-1:reduced?3.5:Math.min(3.5,time-start);
      const up=s.last?s.last!=='up':s.block!=='up';
      const moves=s.last?s.last!=='motor':s.block!=='motor';
      const flexion=moves?smooth((t-1.86)/.62):0;
      flex(.903*flexion);
      muscle.scale.set(.195+.053*flexion,.657-.098*flexion,.15+.04*flexion);
      tint(muscle,flexion?'coral':'clay');
      tint(motor,moves?'jade':'slate');tint(ascending,up?'sky':'slate');
      upLabel.set(s.block==='up'?'Agyi ág ×':'Agyi ág');
      armLabel.set(s.block==='motor'?'Izomág ×':'Izomág');
      // Start both branches at the spinal relay. The conscious response is
      // not a condition for withdrawal. Durations are illustrative.
      const brainArrival=2.41;
      upLabel.node.dataset.tone=s.block==='up'?'error':t>brainArrival&&up?'good':'';
      armLabel.node.dataset.tone=s.block==='motor'?'error':flexion?'good':'';
      heatLamp.scale.setScalar(t>=0&&t<.42?.175:reduced?.098:.1+.016*Math.sin(time*4));
      relay.scale.setScalar(t>1.05&&t<1.6?.23:.134);
      if(t<.599)travel(sensoryFlash,lowerSense,t/.6);
      else travel(sensoryFlash,upperSense,(t-.6)/.605);
      travel(flexFlash,motor,moves?(t-1.217)/.67:-1);
      travel(brainFlash,ascending,up?(t-1.218)/(brainArrival-1.218):-1);
      cortex.material.emissive.set(up&&t>brainArrival?0x663124:0x000000);
      cord.material.emissive.set(t>1.19&&t<1.9?0xa64e18:0x000000);
      return !reduced;
    }};
};
