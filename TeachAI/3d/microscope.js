'use strict';
(()=>{
 const {T,stations,group,mesh,rod,drum,ring,brain,sphere,shadow,wire,lamp,travel,hit,π}=Workshop;
 // Combine the measured branches in one mesh. A lower radius bound keeps
 // the finest dendrites visible even on small displays.
 function tree(){
   const data=[];
   for(const {from:a,to:b,r} of NeuronAnatomy.edges){
     const d=Math.max(.016,Math.min(.075,r*1.6));
     const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
     const side=new T.Vector3(0,0,1).cross(v).normalize().multiplyScalar(d);
     const normal=v.clone().cross(side);
     const at=(p,t)=>p.map((n,k)=>n+Math.cos(t)*side.toArray()[k]+Math.sin(t)*normal.toArray()[k]);
     for(let i=0;i<5;i++){
       const t=i*2*π/5,u=(i+1)*2*π/5;
       data.push(...at(a,t),...at(a,u),...at(b,u),...at(a,t),...at(b,u),...at(b,t));
     }
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(data,3));
   geometry.computeVertexNormals();
   return geometry;
 }
 stations.agy=({root,label,state})=>{
   const atlas=hit(group(root),'focus'),cells=group(root),geometry=tree();
   const organ=brain(atlas,[0,.25,0],[2.88,2.88,2.88]);
   organ.rotation.y=1.38;organ.material.color.set(0xa6c9bf);
   drum(atlas,[0,-2.36,0],2.42,.29,'deep');
   drum(atlas,[0,-2.18,0],2.25,.12,'brass','metal');
   ring(atlas,[0,-2.08,0],2.04,.055,'porcelain');
   shadow(atlas,[0,-2.58,0],4.6,3.8);
   const glass=group(atlas,[.84,.77,2.52]);
   ring(glass,[0,0,0],.78,.09,'brass',false,'metal');
   ring(glass,[0,0,0],.69,.035,'gold',false,'glow');
   sphere(glass,[0,0,0],[.68,.68,.13],'sea','glass');
   rod(glass,[.55,-.55,0],[1.68,-1.68,0],.13,'deep');
   const scope=label(glass,'focus','＋',{className:'call round',name:'Nagyítás az agyszövetbe'});
   // Pick real surface vertices, so even the projected activity follows
   // the relief as the specimen turns. These lights are illustrative only.
   const lights=[];
   if(state().projection){
     glass.visible=false;
     const a=organ.geometry.attributes.position.array;
     for(let i=0;i<8;i++){
       const angle=π*i/4,dy=i%2?.28:.82;
       let best=-Infinity,vertex;
       for(let j=0;j<a.length;j+=3){
         const score=a[j]*Math.sin(angle)+a[j+1]*dy+a[j+2]*Math.cos(angle);
         if(score>best){best=score;vertex=[a[j],a[j+1],a[j+2]];}
       }
       lights.push(lamp(organ,vertex,.047,'gold'));
     }
   }
   const neighbours=group(cells),flow=[];
   function neuron(parent,p,size,angle,main){
     const g=group(parent,p);
     g.scale.setScalar(size);g.rotation.z=angle;
     mesh(g,geometry,[0,0,0],main?'jade':'slate');
     sphere(g,[0,0,0],[.24,.22,.21],main?'sea':'sky');
     sphere(g,[0,0,.15],.125,main?'gold':'deep');
     const cable=wire(g,[[.13,0,0],[.53,.03,.08],[1.3,-.24,.08],[2.45,.07,.07]],.04,'brass');
     for(let k=0;k<4;k++){
       const a=.1+k*.205;
       rod(g,cable.path.getPointAt(a).toArray(),cable.path.getPointAt(a+.16).toArray(),.081,'porcelain');
     }
     for(const y of [-.3,.03,.32]){
       const end=[2.92,y,.07];rod(g,[2.45,.07,.07],end,.028,'jade');sphere(g,end,.065,'jade');
     }
     return g;
   }
   const center=hit(neuron(cells,[-.3,0,.4],1,0,true),'focus');
   for(const [x,y,a] of [[-2.5,1.53,.14],[-2.6,-1.15,.66],[2.15,1.48,-1.9],[2.55,-1.3,2.45]]){
     neuron(neighbours,[x,y,-.55],.53,a,false);
     const path=wire(neighbours,[[x,y,-.55],[x*.5,y*.83,-.25],[-.3,0,.4]],.032,'jade');
     flow.push([lamp(neighbours,[0,0,0],.09,'gold'),path]);
   }
   const choose=label(center,'focus','＋',{className:'call round',name:'A kiemelt idegsejt nagyítása'});
   const dend=label(group(center,[-1.3,1.07,0]),null,'Dendrit');
   const axon=label(group(center,[1.78,-.32,0]),null,'Axon');
   let last=-1,age=0;
   return {title:'Az agyból a sejtekig.',pitch:.19,yaw:-.15,defaultKey:'focus',
     envelope:[[-3.72,-2.85,0],[3.72,2.85,0],[3.72,-2.85,0],[-3.72,2.85,0],[0,0,3],[0,0,-3]],
     tick(s,t,dt,reduce){
       if(last!==s.micro){last=s.micro;age=0;}
       age+=dt;
       atlas.visible=!s.micro;scope.shown=!s.micro&&!s.projection;
       if(s.projection){
         organ.rotation.y=1.38+(reduce?0:t*.18);
         lights.forEach((point,i)=>{
           const pulse=reduce?.7:(.5+.5*Math.cos(t*2.7-i*1.14))**3;
           point.scale.setScalar(.046*(.15+pulse));
           point.children[0].scale.setScalar(2.1+pulse*1.2);
         });
       }
       cells.visible=!!s.micro;neighbours.visible=choose.shown=s.micro===1;
       axon.shown=dend.shown=s.micro===2;
       cells.scale.setScalar((s.micro===2?1.32:1)*(reduce?1:1-.37*Math.max(0,1-age*3)**2));
       glass.rotation.z=reduce?0:.026*Math.sin(2*t);
       flow.forEach(([ball,path],i)=>travel(ball,path,reduce?.56:(t*.61+i*.25)%1));
       return s.micro!==2||age<.4;
     }
   };
 };
})();
