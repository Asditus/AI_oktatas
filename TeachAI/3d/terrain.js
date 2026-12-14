'use strict';
// On the same (w1,w2) plane, every height is the mean squared error for
// [1,0] -> 1 and [0,1] -> 1. Both the ball and surface use that exact loss.
(()=>{
 const {T,stations,group,mesh,ring,rod,sphere,shadow,π,wire}=Workshop;
 const M=VisionModel;
 const pos=([a,b],offset=0)=>[(a-1)*1.8,M.loss([a,b])*1.72-1.10+offset,(b-1)*1.8];
 stations.tanitas=({root,label})=>{
   const disk=group(root),surface=group(disk),dots=group(disk),bands=[];
   const max=1.62,rad=max*1.8;
   for(let j=0;j<20;j++){
     const a=j*max/20,b=(j+1)*max/20,low=M.loss([1+a,1])*1.72,high=M.loss([1+b,1])*1.72;
     const color=new T.Color(0x136b66).lerp(new T.Color(0xbde2cd),j/19);
     const band=mesh(surface,new T.CylinderGeometry(b*1.8,a*1.8,high-low,80,1,true),[0,(low+high)/2-1.10,0],
       new T.MeshStandardMaterial({color,side:T.DoubleSide}));
     bands.push({band,color});
     if(j%4===2)ring(surface,[0,high-1.10,0],b*1.8,.015,'porcelain');
   }
   for(let i=0;i<16;i++){
     const angle=π*i/8;
     const points=Array.from({length:15},(_,k)=>{
       const r=k*max/14;return pos([1+Math.cos(angle)*r,1+Math.sin(angle)*r],.012);
     });
     wire(surface,points,.011,'mist');
     for(let j=1;j<15;j+=2)sphere(dots,points[j],.046,'jade','wax',8);
   }
   ring(surface,[0,max*max*.86-1.10,0],rad,.043,'brass',true,'metal');
   ring(surface,[0,-1.08,0],.22,.034,'white');
   shadow(root,[0,-1.55,0],3.7,3.8);
   const ball=sphere(disk,pos([0,0],.19),.19,'gold','wax',32);
   const trail=Array.from({length:2},()=>sphere(disk,[0,0,0],.067,'clay'));
   const origin=[0,-1.1,0],axes=group(root);
   for(const [p,title] of [[[3.23,-1.1,0],'1. súly'],[[0,-1.10,3.23],'2. súly'],[[0,2.1,0],'Hiba']]){
     rod(axes,origin,p,.023,'deep');
     label(group(axes,p),null,title);
   }
   return {title:'A két súly hibafelülete. A pont magassága a hibát mutatja.',pitch:.93,yaw:.61,fill:.9,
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
