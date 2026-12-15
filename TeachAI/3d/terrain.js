'use strict';
// On the same (w1,w2) plane, every height is the mean squared error for
// [1,0] -> 1 and [0,1] -> 1. Both the ball and surface use that exact loss.
(()=>{
 const {T,stations,group,mesh,ring,rod,sphere,shadow,wire,hit}=Workshop;
 const M=VisionModel;
 const pos=([a,b],offset=0)=>[(a-1)*2.1,M.loss([a,b])*2.4-1.10+offset,(b-1)*2.1];
 stations.tanitas=({root,label,state})=>{
   const disk=group(root),surface=hit(group(disk),'surface'),dots=group(disk),bands=[];
   // Nonnegative weights keep both example responses equal to the selected weights after ReLU.
   const triangles=Array.from({length:18},()=>[]),divisions=32;
   for(let i=0;i<divisions;i++)for(let j=0;j<divisions;j++){
     const a=2*i/divisions,b=2*j/divisions,d=2/divisions;
     const bucket=Math.min(17,Math.floor(M.loss([a+d/2,b+d/2])*18));
     const p=pos([a,b]),q=pos([a+d,b]),r=pos([a+d,b+d]),s=pos([a,b+d]);
     triangles[bucket].push(...p,...r,...q,...p,...s,...r);
   }
   triangles.forEach((v,i)=>{
     if(!v.length)return;
     const geometry=new T.BufferGeometry();
     geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
     geometry.computeVertexNormals();
     const color=new T.Color(0x075952).lerp(new T.Color(0xbde2cd),i/17);
     const band=mesh(surface,geometry,[0,0,0],new T.MeshStandardMaterial({color,side:T.DoubleSide}));
     bands.push({band,color});
   });
   for(let i=0;i<=10;i++)for(const transpose of [false,true]){
     const points=Array.from({length:25},(_,j)=>pos(transpose?[j/12,i/5]:[i/5,j/12],.013));
     const rim=i===0||i===10;
     wire(surface,points,rim?.026:.012,rim?'brass':'mist');
     if(!transpose)for(let j=0;j<25;j+=3)sphere(dots,points[j],.041,'jade','wax',8);
   }
   ring(surface,[0,-1.08,0],.18,.023,'white');
   shadow(root,[0,-1.55,0],3.7,3.8);
   const ball=hit(sphere(disk,pos([0,0],.19),.19,'gold','wax',32),'ball');
   const trail=Array.from({length:2},()=>sphere(disk,[0,0,0],.067,'clay'));
   const origin=[0,-1.1,0],axes=group(root);
   for(const [p,title] of [[[3.23,-1.1,0],'1. súly'],[[0,-1.10,3.23],'2. súly'],[[0,2.1,0],'Hiba']]){
     rod(axes,origin,p,.023,'deep');
     label(group(axes,p),null,title);
   }
   return {title:'A két súly hibafelülete. A pont magassága a hibát mutatja.',pitch:.89,yaw:.58,fill:.93,
     place(point){
       const weights=[point.x,point.z].map(v=>Math.round(M.clamp(1+v/2.1,0,2)*100)/100);
       state().place?.(weights);
     },
     envelope:[[-3.4,0,0],[3.4,0,0],[0,2.2,0],[0,-1.3,3.5],[0,1.3,-3.3],[0,-1.3,-3.3]],
     tick(s,t,dt,reduce){
       const f=reduce?1:s.reveal??1;
       surface.visible=f>.62;
       dots.visible=f>.14&&f<.71;
       surface.scale.y=.02+.98*Workshop.smooth((f-.62)/.35);
       surface.position.y=-1.10*(1-surface.scale.y);
       dots.children.forEach((p,i)=>{p.visible=i<dots.children.length*(f-.14)/.49;});
       const [x,y,z]=pos(s.weights2,.19);
       ball.position.set(x,-.91+(y+.91)*Workshop.smooth(f/.4),z);
       bands.forEach(({band,color},i)=>{
         const level=s.fog?1-.69*Workshop.smooth((i-6)/11):1;
         band.material.color.copy(color).multiplyScalar(level);
       });
       trail.forEach((dot,j)=>{
         dot.visible=s.step>j;
         if(dot.visible)dot.position.set(...pos(s.path[j],.062));
       });
       return false;
     }
   };
 };
})();
