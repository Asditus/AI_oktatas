'use strict';
(()=>{
 const {T,stations,group,mesh,hit,drum,ring,rod,sphere,shadow,π,wire}=Workshop;
 const M=VisionModel;
 const pos=([a,b],offset=0)=>[(a-1)*1.62,M.loss([a,b])*1.15-1.28+offset,(b-1)*1.62];
 stations.tanitas=({root,label,action})=>{
   const disk=group(root);
   const max=2.24,rad=max*1.62;
   for(let j=0;j<20;j++){
     const a=j*max/20,b=(j+1)*max/20,low=a*a*.575,high=b*b*.575;
     const color=new T.Color(0x157369).lerp(new T.Color(0xbde2cd),j/19);
     const band=mesh(disk,new T.CylinderGeometry(b*1.62,a*1.62,high-low,80,1,true),[0,(low+high)/2-1.28,0],
       new T.MeshStandardMaterial({color,side:T.DoubleSide}));
     hit(band,'surface');
     if(j%3===2)ring(disk,[0,high-1.28,0],b*1.62,.015,'porcelain');
   }
   for(let i=0;i<12;i++){
     const a=π*i/6;
     wire(disk,Array.from({length:12},(_,k)=>{
       const r=k*max/11;return pos([1+Math.cos(a)*r,1+Math.sin(a)*r],.012);
     }),.013,'mist');
   }
   ring(disk,[0,max*max*.575-1.28,0],rad,.074,'brass',true,'metal');
   ring(disk,[0,-1.25,0],.4,.064,'white');
   drum(root,[0,-1.58,0],1.7,.32,'deep');
   shadow(root,[0,-1.78,0],4.7,3.8);
   const ball=hit(sphere(disk,pos([0,0],.33),.33,'gold','wax',32),'ball');
   const handle=label(ball,'ball','↔',{name:'Golyó mozgatása a lejtőn',className:'handle',drag:true});
   const goal=label(group(disk,[0,-1.1,0]),null,'Cél',{offset:[0,26]});
   const arrows=M.directions.map((w,j)=>label(group(disk,pos(w,.47)),'direction:'+j,'ABC'[j],{className:'round'}));
   const trail=Array.from({length:3},()=>sphere(disk,[0,0,0],.094,'clay'));
   let prev=[0,0],from=[0,0],at=[0,0],f=1;
   return {title:'A két súly hibafelülete.',pitch:.91,yaw:.26,fill:.99,
     place(pt){action('move',[1+pt.x/1.62,1+pt.z/1.62]);},
     hit(key,step){if(key==='ball')action(step<0?'move':'lower',[-.2,-.2]);else action(key);},
     tick(s,t,dt,reduce){
       if(prev!==s.weights2){from=at;prev=s.weights2;f=0;}
       f=reduce||s.mode!=='auto'?1:Math.min(1,f+dt*2.35);
       at=from.map((w,j)=>w+(prev[j]-w)*(.5-.5*Math.cos(π*f)));
       ball.position.set(...pos(at,.33));
       arrows.forEach(a=>a.shown=s.mode==='choose');
       handle.shown=s.mode==='manual';goal.shown=s.mode==='manual'&&M.loss(at)>.2;
       trail.forEach((dot,j)=>{
         dot.visible=s.step>j;
         if(dot.visible)dot.position.set(...pos(s.path[j],.1));
       });
       return f<1;
     }
   };
 };
})();
