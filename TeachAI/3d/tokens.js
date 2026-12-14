'use strict';
(()=>{
 const {stations,group,box,rod,hit,shadow,ring,badge,tint,lamp}=Workshop;
 stations.qwen=({root,label})=>{
   const base=group(root,[0,-.8,0]);
   box(base,[0,0,0],[9.2,.56,4.7],'deep',.24);
   box(base,[0,.25,0],[9,.13,4.46],'brass',.06,'metal');
   box(base,[0,.32,0],[8.95,.14,4.38],'jade',.065);
   shadow(base,[0,-.37,0],6.6,4.2);
   const blocks=Array.from({length:24},(_,j)=>{
     const x=(j-11.5)*.216;
     const plate=hit(box(base,[x,1.53,-.42],[.136,2.1,2.27],j%4?'sea':'white',.063),'block:'+(j+1));
     return plate;
   });
   for(const z of [-1.34,.49])rod(base,[-3.4,1.07,z],[3.4,1.07,z],.085,'brass','metal');
   const keys=[3,5].map((n,j)=>{
     const key=hit(group(base,[3.53,.61,j*1.95-1]),'predict:'+n);
     box(key,[0,0,0],[1.39,.46,1.52],'ink',.2);
     const tile=box(key,[0,.23,0],[1.17,.54,1.35],'gold',.17);
     const tag=label(key,'predict:'+n,String(n),{className:'round',name:'Tippem '+n});
     return {tag,tile,n};
   });
   const tape=hit(group(base,[-.65,.53,1.48]),'sequence');
   box(tape,[0,0,0],[6.02,.27,.92],'porcelain',.12);
   const row=label(tape,null,'');
   const change=label(group(base,[-3.45,1.3,-.4]),'sequence','⇄',{className:'call round',name:'Másik számsor'});
   const beam=lamp(base,[0,2.73,-.42],.105,'gold');
   return {title:'Két felvett folytatás és 24 feldolgozóblokk.',pitch:.62,yaw:-.31,
     tick(s,t,dt,reduce){
       const seq=VisionModel.sequences[s.sequence],seen=s.predictions[s.sequence]!==null;
       row.set(seq.input.join(', ')+', '+(seen?seq.ranked[0][0]:'?'));
       change.shown=seen;
       const active=reduce?-1:Math.floor(t*9)%30;
       blocks.forEach((b,j)=>{
         tint(b,j+1===s.block?'gold':j===active?'clay':j%4?'sea':'white');
         b.position.y=j+1===s.block?1.99:1.53;
       });
       beam.visible=active>=0&&active<24;beam.position.x=(active-11.5)*.216;
       keys.forEach(({tile,n,tag})=>{
         const win=seen&&seq.ranked[0][0]===n;
         tint(tile,win?'sea':seen?'steel':'gold');
         tag.set(n+(win?' ✓':''));
       });
       return true;
     }
   };
 };
})();
