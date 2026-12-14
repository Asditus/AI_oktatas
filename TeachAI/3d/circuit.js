'use strict';
(()=>{
 const {stations,box,group,rod,ring,wire,hit,sphere,shadow,lamp,travel,tint,badge}=Workshop;
 const M=VisionModel;
 stations.halok=({root,label,action})=>{
   box(root,[0,0,-.35],[9.6,5.48,.67],'deep',.33);
   box(root,[0,0,0],[9.46,5.33,.16],'brass',.08,'metal');
   box(root,[0,0,.06],[9.36,5.25,.18],0x275557,.09);
   shadow(root,[0,-2.91,0],7,2.4);
   const dial=(x,y,r,key)=>{
     const g=hit(group(root,[x,y,.17]),key);
     rod(g,[0,0,0],[0,0,.25],r,'dark');
     ring(g,[0,0,.25],r-.07,.055,'brass',false,'metal');
     return g;
   };
   const input=hit(group(root,[-3.72,0,.27]),'cycle');
   const tiles=[-.37,.37].map(x=>box(input,[x,0,0],[.67,1.02,.29],'white',.07));
   const pair=label(input,'cycle','Pár',{offset:[0,34],name:'Másik képpontpár'});
   const channels=[1,-1].map((sign,k)=>{
     const y=sign*1.35;
     const key=k?'plug:B':'plug:A';
     const d=dial(-1.51,y,.87,key);
     const left=wire(root,[[-3.02,0,.3],[-2.8,y*.7,.32],[-2.26,y,.3]],.066,'mist');
     const right=hit(wire(root,[[-.7,y,.31],[.92,y,.31],[2.31,y*.32,.3],[2.85,0,.35]],.085,'sea'),key);
     const gate=hit(group(root,[.72,y,.36]),'relu');
     box(gate,[0,0,0],[1.33,.88,.34],'deep',.15);
     const lever=box(gate,[0,0,.28],[.48,.71,.3],'gold',.12);
     const value=label(d,key,k?'B +':'A',{name:k?'Sötétedés bekötése':'Világosodás bekötése'});
     const note=label(gate,'relu','ReLU',{offset:[0,24],name:'Mindkét ReLU átkapcsolása'});
     return {value,lever,note,left,right,pulse:lamp(root,[0,0,0],.115,'gold')};
   });
   const sum=dial(3.21,0,1.06,'cycle');
   const glow=ring(sum,[0,0,.32],.83,.12,'sea',false,'glow');
   const result=label(sum,null,'0',{className:'call'});
   badge(root,[3.2,1.59,.18],[2.06,.54],'ÖSSZEG');
   return {title:'Két érzékelő és egy összeadó.',pitch:.34,yaw:-.15,
     hit(key){if(key==='cycle')action('cycle');else action(key);},
     tick(s,t,dt,reduce){
       const [a,b]=M.pair(M.examples[s.test]),r=M.atCircuit(s);
       [a,b].forEach((v,j)=>tiles[j].material.color.setRGB(v/255,v/255,v/255,THREE.SRGBColorSpace));
       pair.set(['Bal szél','Jobb szél','Háttér'][s.test]);
       channels.forEach((c,j)=>{
         const val=j?r.b:r.a,live=!!val;
         c.value.set(j?s.partner?s.partner+'  '+val:'B ＋':'A  '+val);
         c.note.set(s.relu?'ReLU':'Ki');c.note.node.disabled=s.partner!=='B';
         c.lever.position.x=s.relu?.33:-.33;
         tint(c.lever,s.relu?'gold':'steel');
         tint(c.right,live?val>0?'sea':'coral':'slate');
         c.right.visible=!j||!!s.partner;
         const k=reduce?.7:(t*.6+j*.11)%1;
         travel(c.pulse,k<.4?c.left:c.right,k<.4?k/.4:(k-.4)/.6);
         c.pulse.visible=live;
       });
       tint(glow,r.total?'sea':'slate');result.set(String(r.total));
       return !!(r.a||r.b);
     }
   };
 };
})();
