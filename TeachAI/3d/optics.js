'use strict';
// A single optical bench, first sampling the stroke and then detecting an edge.
(()=>{
 const {T,stations,group,box,rod,wire,sphere,shadow,ring,badge,material,hit,tint,π}=Workshop;
 const M=VisionModel;
 const p=(j,z=.3)=>[(j%12-5.5)*.49,(5.5-Math.floor(j/12))*.49,z];
 function frame(parent,x,y,w,h,color,key){
   const f=hit(group(parent,[x,y,.46]),key);
   for(const k of [-1,1]){
     box(f,[0,k*h/2,0],[w+.065,.065,.09],color,.027);
     box(f,[k*w/2,0,0],[.065,h,.09],color,.027);
   }
   return f;
 }
 function optics({root,label,action,state},scan){
   const desk=group(root);
   box(desk,[0,0,-.17],[6.79,6.79,.61],'deep',.28);
   box(desk,[0,0,.03],[6.69,6.69,.32],'brass',.14,'metal');
   box(desk,[0,0,.1],[6.56,6.56,.31],'jade',.14);
   box(desk,[0,0,.21],[6.1,6.1,.17],'slate',.08);
   shadow(root,[0,-3.48,0],5.3,1.8);
   for(const x of [-3.16,3.16])for(const y of [-3.16,3.16]){
     rod(desk,[x,y,.24],[x,y,.29],.08,'brass','metal');
     box(desk,[x,y,.294],[.115,.019,.012],'dark').rotation.z=.62;
   }
   const ink=hit(group(desk),'grid');
   box(ink,[0,0,.305],[5.91,5.91,.1],'white',.055);
   const coords=M.stroke.map(([x,y])=>[(x-6)*.49,(6-y)*.49,.355]);
   const line=wire(ink,coords,M.radius*.49,'ink','rubber',120);
   line.scale.z=.16;line.position.z=.30;
   for(const point of [coords[0],coords.at(-1)])sphere(ink,point,[.49,.49,.078],'ink','rubber');
   const pixels=group(desk);
   const colors=M.grey.map(v=>new T.Color().setRGB(v/255,v/255,v/255,T.SRGBColorSpace));
   const tiles=M.grey.map((_,j)=>hit(box(pixels,p(j,.326),[.47,.47,.085],colors[j]),scan?'column:'+Math.min(10,j%12):'sample:'+j));
   const light=box(desk,[0,0,.5],[6.13,.052,.04],'sea',0,'glow');
   const pen=group(desk,[4.17,0,.6]);pen.rotation.z=-.23;
   if(!scan){
     rod(pen,[0,-1.7,0],[0,2.38,0],.22,'deep');
     rod(pen,[0,1.8,0],[0,1.9,0],.24,'gold','metal');
     rod(pen,[0,-1.91,0],[0,-1.55,0],.24,'brass','metal');
     rod(pen,[0,-2.16,0],[0,-1.87,0],.16,'dark');
     rod(pen,[0,-2.52,0],[0,-2.13,0],.08,'brass','metal');
     sphere(pen,[0,-2.54,0],.08,'ink');
     sphere(pen,[0,2.36,0],.22,'jade');
     box(pen,[0,1.52,.25],[.11,1.56,.1],'brass',.05,'metal');
     hit(pen,'grid');
   }
   const start=label(group(ink,[0,-2.52,.65]),'grid','Képpontokra bontás',{className:'call'});
   const y=p(M.row*12)[1];
   const cursor=frame(pixels,0,y,scan?1.01:.52,.54,'clay',scan?'shift':'copy');
   const mark=frame(pixels,0,0,.49,.49,'jade','sample');
   const target=label(cursor,scan?'shift':'copy',scan?'↔':'Rés',{drag:scan,className:'hot',offset:[0,34],name:scan?'Két képpont mozgatása':'Minta másolása a résbe'});
   if(scan){
     for(const side of [-1,1]){
       box(pixels,[0,y+side*.28,.39],[5.96,.028,.04],'brass');
       box(pixels,[side*3.1,y,.36],[.21,.56,.14],'gold',.07);
     }
     box(cursor,[0,0,0],[.045,.52,.085],'clay');
   }
   let grid,found=false,started=0,painted=-1;
   return {
     title:scan?'A kettes és a mozgatható képpontpár.':'Kézzel írt kettes és mintavételi rács.',
     yaw:-.20,pitch:.29,fill:.98,
     hit(key,d){
       if(key==='shift')action('shift',d||1);
       else if(key!=='sample')action(key);
     },
     drag(key,dx,dy,view,k){if(scan&&key==='shift')return Math.round(dx/(k*.49));},
     tick(s,t,dt,reduced){
       const show=scan||s.grid;
       if(show!==grid||s.found!==found){
         grid=show;found=s.found;started=t;painted=-1;
         tiles.forEach((tile,j)=>tile.material.color.copy(colors[j]));
       }
       ink.visible=start.shown=!show;pixels.visible=target.shown=show;
       light.visible=!show&&!reduced||found&&!reduced&&t-started<1.38;
       light.position.y=found?2.97-5.94*(t-started)/1.38:Math.sin(t*1.52)*2.65;
       if(!show)return !reduced;
       cursor.position.x=scan?(s.column-5)*.49:p(M.hole)[0];
       mark.visible=!scan&&s.pixel!==null;
       if(mark.visible)mark.position.set(...p(s.pixel,.44));
       if(!scan){
         const c=s.level/255;
         tiles[M.hole].material.color.setRGB(c,c,c,T.SRGBColorSpace);
         target.set(s.level===0?'✓':'Rés');target.shown=s.level!==0;
       }else{
         const last=found?Math.min(143,reduced?143:Math.floor((t-started)*144/1.38)):-1;
         for(let j=painted+1;j<=last;j++){
           const v=M.edge(j)/255;
           tiles[j].material.color.set(0x163746).lerp(new T.Color(0x5cfaca),v);
         }
         painted=last;
         target.set(found?'✓ 151':'↔');target.shown=!found;
         cursor.visible=!found;
       }
       return light.visible;
     }
   };
 }
 stations.kep=ctx=>optics(ctx,false);
 stations.el=ctx=>optics(ctx,true);
})();
