'use strict';
const Recognition=(()=>{
 const M=VisionModel;
 const pct=p=>(p*100).toFixed(1).replace('.',',')+'%';
 // Feed the same pen path through the same centering + 4-by-4 averaging that
 // the class uses later. No prediction is supplied by the illustration.
 function example(){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
   const ctx=canvas.getContext('2d');
   ctx.scale(32,32);ctx.lineWidth=2;ctx.lineJoin=ctx.lineCap='round';
   ctx.beginPath();for(const p of M.stroke)ctx.lineTo(...p);ctx.stroke();
   const sub=[],image=M.normalise(canvas,sub);
   const target=image.reduce((best,n,j)=>Math.abs(n-.5)<Math.abs(image[best]-.5)?j:best,0);
   const result=M.infer(image);
   return {image,sub,target,...result};
 }
 function play({stage,frame,signal},art){
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,raster,number,tween,matrix,gray}=art;
   const k=frame.k;
   if(k===0){stage.innerHTML=VisionStage.two;return;}
   if(k>=6){
     const training=TrainingData.batches[0].samples.slice(0,10),test=Digits.samples.slice(-10);
     const stack=(data,x,label,n,accent)=>g(x,0,text(0,60,label,30,muted)+
       data.map((sample,i)=>g(i%5*96-234,118+Math.floor(i/5)*96,raster(sample.x.map(v=>255*(1-v)),8,10.5))).join('')+
       text(0,375,n,58,accent));
     stage.innerHTML=svg(stack(training,k===6?600:294,'Tanításhoz','3 823 kép',teal)+
       (k>=7?line('M600 68V414','#a8bdb4',2,'stroke-dasharray="10 10"')+stack(test,899,'Teszt · 13 másik ember','1 797 kép',ink):'')+
       (k===8?rect(140,442,920,82,teal,19)+text(600,482,`1 706 helyes felismerés   ·   ${pct(Digits.correct/Digits.total)}`,42,milk):
          k===7?text(900,477,'Ezekből nem tanult.',29,muted):''));
     return;
   }
   const {image,sub,target,hidden,ranked}=example();
   const x=target%8,y=Math.floor(target/8);
   const density=(input,cell)=>raster(input.map(v=>Math.round(255*(1-v))),8,cell);
   if(k===1){
     const data=Array.from({length:16},(_,i)=>sub[(4*y+Math.floor(i/4))*32+4*x+i%4]);
     const left=64+x*52,top=61+y*52;
     stage.innerHTML=svg(g(64,61,density(image,52))+
       rect(left,top,52,52,'none',3,orange,6)+
       line(`M${left+52} ${top}L660 129M${left+52} ${top+52}L660 409`,orange,2.4)+
       g(660,129,raster(data.map(v=>Math.round(255*(1-v))),4,70))+
       text(800,70,'Egy mező 16 részlete',28,muted)+
       text(1060,242,number(+image[target].toFixed(2)),56,teal)+text(1060,310,'tintaarány',25,ink)+
       text(270,508,'8 × 8 = 64 érték',30,ink)+text(808,504,'0 · üres               1 · tele',30,muted));
     return;
   }
   const chosen=Digits.a.map((row,i)=>({i,w:row[target]})).sort((a,b)=>a.w-b.w);
   const strongest=hidden.indexOf(Math.max(...hidden));
   const single=k===2,highlight=k===4,all=k===5;
   const focus=[chosen.at(-1),chosen[0]];
   const pixels=i=>[41+(i%8+.5)*42,113+(Math.floor(i/8)+.5)*42];
   const center=i=>single?[812,280]:[636+Math.floor(i/8)*66,101+(i%8)*51];
   const port=i=>[984,82+i*45];
   const inputLinks=matrix(single?1:24,j=>{
     const h=single?strongest:j,[u,v]=center(h);
     const paths=matrix(64,i=>{
       const [x,y]=pixels(i);
       return `M${x} ${y}L${u} ${v}`;
     });
     return line(paths,teal,single?1.7:1,`opacity="${single?.37:.041}"`);
   });
   const outputLinks=all?matrix(10,j=>line(matrix(24,i=>`M${center(i).join(' ')}L${port(j).join(' ')}`),teal,1.3,'opacity=".13"')):'';
   const unit=(i,n)=>{
     const [a,b]=center(i),level=n/Math.max(...hidden),scale=single?70:18;
     return circle(a,b,scale,'#e1ede7','stroke="#679b90" stroke-width="1.5"')+
       (level>.01?circle(a,b,scale*Math.sqrt(level),teal):'')+
       (single?text(a,b,number(+n.toFixed(2)),38,milk):'');
   };
   const head=text(209,54,'64 bemenet',32,muted)+text(single?812:704,44,single?'1 neuron':'24 neuron',32,muted);
   let content=head+g(41,113,density(image,42))+inputLinks+outputLinks+
     (single?unit(strongest,hidden[strongest]):hidden.map((v,i)=>unit(i,v)).join(''));
   if(highlight){
     const [sx,sy]=pixels(target);
     content+=rect(sx-21,sy-21,42,42,'none',2,orange,5);
     focus.forEach(({i,w},j)=>{
       const [a,b]=center(i),c=j?orange:teal;
       content+=line(`M${sx} ${sy}L${a} ${b}`,c,4)+circle(a,b,24,'none',`stroke="${c}" stroke-width="4"`)+
         text(984,185+152*j,'× '+number(+w.toFixed(2)),44,c)+text(984,231+152*j,(i+1)+'. neuron',25,muted);
     });
     content+=text(207,502,'Bemenet   '+number(+image[target].toFixed(2)),30,ink);
   }else if(all){
     content+=text(1043,32,'10 kimenet',30,muted);
     const values=ranked.slice().sort((a,b)=>a[0]-b[0]);
     for(const [i,p] of values){
       const [a,b]=port(i),c=i===ranked[0][0]?teal:muted;
       content+=circle(a,b,19,c)+text(a,b,i,24,milk)+rect(a+34,b-8,161,16,'#e4e9e2',8)+rect(a+34,b-8,161*p,16,teal,8);
     }
     content+=text(195,507,'A háló tippje · '+ranked[0][0],31,teal);
   }else if(!single){
     content+=text(1000,224,'Eltérő súlyok',32,ink)+text(1000,283,'Eltérő válaszok',32,teal);
   }else content+=text(810,411,'A neuron válasza',27,teal);
   stage.innerHTML=svg(content);
 }
 return {play};
})();
