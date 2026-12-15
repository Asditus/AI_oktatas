'use strict';
// A single stencil scans the original raster. The response is stored at the
// left pixel, and the last column has no right neighbour. The vertical example
// samples the same stroke downwards, with no row wrap or invented features.
const Edges=(()=>{
 const M=VisionModel;
 function play({stage,frame,signal,forward},art){
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,raster,number,tween,matrix,gray}=art;
   const k=frame.k;
   const a=M.grey.map((_,i)=>M.edge(i)),b=M.grey.map((_,i)=>M.edge(i,'B'));
   const both=a.map((v,i)=>v+b[i]);
   const pair=(x,y,n,w=75)=>rect(x-w/2,y-w/2,w,w,gray(n),7,muted,2)+text(x,y,n,28,n<130?milk:ink);
   const tag=(x,y,n,c=ink,w=90)=>rect(x-w/2,y-27,w,54,c,13)+text(x,y,n,27,milk,650);
   const pick=(j,size)=>rect((j%12)*size,Math.floor(j/12)*size,2*size,size,'none',3,orange,5);
   const mark=(j,size)=>rect((j%12)*size,Math.floor(j/12)*size,size,size,'none',3,'#ffb134',4);
   const label=(x,s)=>text(x,45,s,28,muted);

   // Work in the raster's own coordinates, also when the projector letterboxes the SVG.
   function scanControl(x,y,size){
     const top=y+M.row*size,w=12*size;
     return g(x,top,rect(0,0,w,size,'#66cdb71c',0,teal,1.3)+
       text(w/2,(12-M.row)*size+27,'←  Húzd a keretet  →',20,teal)+
       `<rect id="scan-input" width="${w}" y="${-M.row*size}" height="${w}" fill="transparent"
        tabindex="0" role="slider" aria-label="Képpontpár a nyolcadik sorban" aria-valuemin="1" aria-valuemax="11"/>`);
   }
   function enableScan(size,column,draw){
     const control=stage.querySelector('#scan-input');
     let active=false,manual=false,current=column;
     function set(c){
       current=M.clamp(c,0,10);draw(current);
       const [p,q]=M.pair(current);
       control.setAttribute('aria-valuenow',current+1);
       control.setAttribute('aria-valuetext',`${current+1}. pár, bal ${p}, jobb ${q}`);
     }
     function point(e){
       const local=new DOMPoint(e.clientX,e.clientY).matrixTransform(control.getScreenCTM().inverse());
       set(Math.floor(local.x/size));
     }
     control.addEventListener('pointerdown',e=>{
       if(e.button!==0||!e.isPrimary)return;
       active=manual=true;control.setPointerCapture(e.pointerId);point(e);
     },{signal});
     control.addEventListener('pointermove',e=>{if(active&&control.hasPointerCapture(e.pointerId))point(e);},{signal});
     control.addEventListener('lostpointercapture',()=>{active=false;},{signal});
     control.addEventListener('keydown',e=>{
       const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:10}[e.key];
       if(next===undefined)return;
       manual=true;e.preventDefault();set(next);
     },{signal});
     set(column);
     return c=>{if(!manual)set(c);};
   }

   if(k<=3||k===5){
     const column=[0,0,3,7,0,3][k];
     const intro=k===0;
     const drawn=label(239,'A kettes 8. sora')+g(35,81,raster(M.grey,12,34))+
       line('M32 319H443M32 353H443','#c0782e',2.4)+
       label(615,'Bemenet')+label(775,'Súly')+label(940,'Összeg')+label(1112,'Kimenet')+
       line('M650 172H775L938 269M650 366H775L938 269M938 269H1111',teal,4)+
       arrow(1053,269)+circle(773,172,46,orange)+text(773,172,'−1',37,milk)+
       circle(773,366,46,teal)+text(773,366,'+1',37,milk)+
       circle(938,269,58,ink)+
       text(1031,224,'ReLU',23,muted)+'<g id="pairing"></g>';
     stage.innerHTML=svg(drawn+scanControl(35,81,34));
     let lastColumn;
     const pairing=$('#pairing');
     function place(c){
       if(c===lastColumn)return;
       lastColumn=c;
       const left=35+34*c,mid=left+34,top=81+34*M.row;
       const [p,q]=M.pair(c),sum=q-p;
       pairing.dataset.column=c;
       pairing.dataset.difference=sum;
       pairing.dataset.response=a[M.row*12+c];
       pairing.innerHTML=text(938,269,intro?'+':number(sum),34,milk)+
         tag(1111,269,intro?'?':a[M.row*12+c],teal,104)+
         (intro?text(826,474,'Jobb képpont − bal képpont',36,ink):
          text(842,474,`${q} − ${p} = ${number(sum)}`,44,sum<0?orange:teal))+
         '<g class="pixel-leads">'+line(`M${mid-17} ${top}V${top-26}C${mid-17} 172 446 172 580 172`,orange,4)+
         line(`M${mid+17} ${top+34}V${top+62}C${mid+17} 439 445 366 580 366`,teal,4)+
         '</g>'+pair(615,172,p)+pair(615,366,q)+g(35,81,pick(M.row*12+c,34))+
         text(left+17,top+17,p,15,p<130?milk:ink,700)+text(left+51,top+17,q,15,q<130?milk:ink,700);
     }
     const scan=enableScan(34,column,place);
     if(intro&&forward&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
       const rack=document.createElementNS('http://www.w3.org/2000/svg','g');
       rack.innerHTML=[2,1,4,1,2].map((n,j)=>{
         const y=114+j*78;
         return line(`M482 ${y}Q537 ${y} 575 ${j<2?172:366}`,muted,2.5)+
           tag(454,y,'ABCDE'[j]+' '+n,ink,77);
       }).join('');
       stage.querySelector('svg').append(rack);
       tween(signal,1250,t=>{
         rack.style.opacity=1-art.smooth(t*2.15);
         rack.setAttribute('transform',`translate(${-44*art.smooth(t*2)} 0)`);
         const alpha=art.smooth(t*2-.55);
         pairing.querySelector('.pixel-leads').style.opacity=alpha;
         if(t===1)rack.remove();
       });
     }
     if(forward&&(k===2||k===3)){
       const start=k===2?0:3;
       tween(signal,610,t=>scan(Math.round(start+(column-start)*t)));
     }
     return;
   }
   if(k===4){
     stage.innerHTML=svg(label(268,'A kép')+label(930,'Az első neuron válaszai')+
       g(64,85,raster(M.grey,12,34)+'<g id="scanner"></g>')+
       line('M510 283H692',teal,5)+arrow(692,283)+text(601,227,'−1    +1',32,ink)+
       text(601,340,'ReLU',30,muted)+g(726,85,raster(a,12,34,true)+'<g id="curtain"></g>'));
     tween(signal,3350,t=>{
       const n=Math.min(131,Math.floor(132*t)),row=Math.floor(n/11),col=n%11;
       $('#scanner').innerHTML=t===1?'':pick(row*12+col,34);
       $('#curtain').innerHTML=t===1?'':rect(0,(row+1)*34,408,(11-row)*34,ink)+rect((col+1)*34,row*34,(11-col)*34,34,ink);
     });
     return;
   }
   if(k<=10){
     const connect=k>=8,column=k===6||k===8?3:k===10?0:7;
     stage.innerHTML=svg(label(135,'Ugyanaz a pár')+label(351,'Képpontok')+label(520,'Súlyok')+label(692,'Első réteg')+
       label(973,connect?'Második réteg':'Egy-egy él')+g(12,138,raster(M.grey,12,21))+
       '<g id="detectors"></g>'+scanControl(12,138,21));
     let previous;
     enableScan(21,column,c=>{
       if(c===previous)return;
       previous=c;
       const j=M.row*12+c;
       const [l,r]=M.pair(c);
       const detector=(y,first)=>{
         const col=first?teal:orange,n=first?a[j]:b[j];
         return g(0,y,
           line('M516 -40H558L675 0M516 40H558L675 0',col,3.8)+
           tag(520,-40,first?'−1':'+1',first?orange:teal,72)+tag(520,40,first?'+1':'−1',first?teal:orange,72)+
           text(681,-76,first?'Kilépés':'Belépés',25,col)+
           circle(681,0,49,col)+text(681,-10,n,35,milk)+text(681,20,'ReLU',17,milk)+
           (connect?line('M730 0L870 '+(270-y),col,n?5:2)+tag(797,(270-y)*.51,'× 1',col,65):
             line('M730 0H866',col,n?5:2)+arrow(866,0,col)+g(905,-83,raster(first?a:b,12,14,true)+mark(j,14))));
       };
       const cellX=12+(c+.5)*21,cellY=138+(M.row+.5)*21;
       const feed=(x,y,target)=>line(`M${x} ${cellY} Q${x} ${target} 306 ${y}`,ink,2.7);
       const split=(y,upper,lower)=>line(`M383 ${y}H403C448 ${y} 444 ${upper} 486 ${upper} M403 ${y}C448 ${y} 444 ${lower} 486 ${lower}`,muted,3)+circle(403,y,4,ink);
       const output=stage.querySelector('#detectors');
       output.dataset.combined=both[j];
       output.innerHTML=feed(cellX,193,183)+feed(cellX+21,343,374)+g(12,138,pick(j,21))+
         split(193,118,342)+split(343,198,422)+pair(350,193,l,67)+pair(350,343,r,67)+
         text(350,137,'Bal',22,muted)+text(350,405,'Jobb',22,muted)+
         detector(158,true)+detector(382,false)+
         (connect?circle(875,270,43,ink)+text(875,270,both[j],34,milk)+line('M918 270H940',teal,4)+
            g(945,156,raster(both,12,19,true)+mark(j,19))+
            text(838,494,`${a[j]} + ${b[j]} = ${both[j]}`,36,ink):
            text(505,500,'Két különböző válasz ugyanarra a képpontpárra',25,muted));
     });
     return;
   }
   if(k===11||k===12){
     const top='M2.55 3.95C3.1 1.55 9 1.5 9 4.0C9 4.7 8.6 5.2 7.65 5.9';
     const digits=['C6.5 6.95 4.6 8.6 2.25 10.05Q6.3 9.91 9.85 9.82','C11 6.42 10.7 11 5.39 10.1Q3.56 9.94 2.46 9.1'];
     const digit=i=>g(105+i*548,35,line(top,ink,1.56)+
       (k===12?line('M7.65 5.9'+digits[i],i?orange:teal,1.56):''),38);
     stage.innerHTML=svg(digit(0)+digit(1)+
       (k===11?rect(45,253,1110,274,'#f3f4ed',10)+line('M45 254H1155',muted,2,'stroke-dasharray="10 10"')+
       text(331,379,'?',86,muted)+text(878,379,'?',86,muted):''));
     return;
   }
   if(k===13||k===14){
     // The first/last rows of the foot can have antialiasing. Find the
     // strongest entry and exit across its actual cells in each column.
     const samples=[4,5,6,7,8,9].map(x=>{
       const rows=[7,8,9,10];
       const delta=rows.map(y=>M.grey[(y+1)*12+x]-M.grey[y*12+x]);
       return {x,entry:rows[delta.indexOf(Math.min(...delta))],exit:rows[delta.indexOf(Math.max(...delta))],
         strength:Math.max(0,Math.min(...[Math.max(...delta),-Math.min(...delta)]))};
     }).filter(s=>s.entry===8&&s.exit===10);
     const block=38;
     stage.innerHTML=svg(g(46,45,raster(M.grey,12,block))+
       label(822,k===13?'Egy oszlop':'Szomszédos oszlopok')+'<g id="vertical"></g>');
     const view=$('#vertical');
     tween(signal,k===13?2100:2200,t=>{
       const shown=k===13?1:Math.min(samples.length,Math.floor(t*samples.length)+1);
       const y=k===13?Math.floor(4.99*t)+6:10;
       const {x}=samples[Math.floor(samples.length/2)],px=46+x*block;
       let content=k===13?rect(px,45+y*block,block,2*block,'none',3,orange,5):'';
       for(const col of samples.slice(0,shown)){
         const left=46+block*col.x;
         for(const [row,colr] of [[col.entry,orange],[col.exit,teal]]){
           if(row>y)continue;
           const top=45+(row+1)*block;
           if(k===14)content+=line(`M${left+block/2} ${top}C600 ${top} 670 290 870 290`,colr,2.4);
           content+=line(`M${left+2} ${top}h${block-4}`,colr,8);
         }
       }
       if(k===13){
         const u=M.grey[y*12+x],v=M.grey[(y+1)*12+x];
         content+=pair(673,202,u,96)+pair(673,299,v,96)+line('M582 154V345',teal,4)+line('M573 333L582 345L591 333',teal,4)+
           text(940,202,'Belépés  '+Math.max(0,u-v),34,orange)+text(940,299,'Kilépés  '+Math.max(0,v-u),34,teal)+
           text(842,451,'Ugyanaz a két súly, más irány',28,muted);
       }else{
         const total=samples.slice(0,shown).reduce((s,c)=>s+c.strength,0);
         const activation=total/(255*samples.length);
         content+=circle(886,290,74,ink)+circle(886,290,60*activation,teal)+text(886,290,'+',58,milk)+
           line('M960 290H1100',teal,4+12*activation)+arrow(1100,290)+
           text(865,145,'Együtt erősebb a jel',34,teal)+
           text(864,450,'Vízszintes vonás',40,ink);
       }
       view.innerHTML=content;
     });
     return;
   }
   // Explicitly illustrative class scores. The live MLP has no hard-coded
   // edge detector and never reads this example.
   const base=[2,2,5,6,1,3,2,3,4,2];
   stage.innerHTML=svg(g(44,119,raster(M.grey,12,23)+rect(29,205,220,46,'none',9,teal,5))+
     label(183,'A kettes talpa')+label(764,'Kézzel beállított pontszámok')+
     text(181,455,'Vízszintes vonás',25,muted)+
     line('M326 260H413',teal,5)+arrow(413,260)+
     '<g id="bins"></g>');
   const draw=t=>{
     $('#bins').innerHTML=base.map((v,i)=>{
       const sign=i===2?1:i===3?-1:0,c=sign===1?teal:sign===-1?orange:'#a7c3bb';
       const n=Math.round(v+sign*3*art.smooth(t)),h=n*33;
       return g(458+i*73,431,rect(-24,-h,48,h,c,8)+text(0,-h-28,n,30,sign?c:muted)+
         line('M-31 -5V14H31V-5',ink,3)+text(0,50,i,34,ink,650));
     }).join('');
   };
   if(k===16)tween(signal,1180,draw);else draw(0);
 }
 const $=VisionStage.$;
 return {play};
})();
