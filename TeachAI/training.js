'use strict';
const Training=(()=>{
 const M=VisionModel,$=VisionStage.$;
 const fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',',').replace('-','−');
 const percent=p=>fmt(p*100,1)+'%';
 function examples({stage,frame,signal,showModel},art){
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,raster,number,tween,matrix,gray}=art;
   const k=frame.k,bowl=k>=4;
   if(!bowl){
     const right=M.grey.map((_,i)=>M.edge(i));
     const initial=k===0;
     function draw(a,b){
       const weights=[a,b];
       const rows=weights.map((v,i)=>{
         const y=170+i*192;
         const x=i===0?'1  |  0':'0  |  1';
         const chip=(x,shade)=>rect(x,-33,66,66,shade,2,muted,1);
         const slider=line('M396 0H636','#ccdad4',9)+line(`M396 0H${396+v*240}`,teal,9)+
           circle(396+v*240,0,15,teal)+text(516,-40,(i+1)+'. súly  '+fmt(v),26,teal);
         return g(0,y,chip(30,i?'white':'black')+chip(96,i?'black':'white')+
           text(96,65,i?'Bal szél':'Jobb szél',23,muted)+
           text(270,0,x,34,ink)+slider+text(762,0,'1',44,muted)+text(928,0,fmt(v),44,teal)+
           rect(1040,-10,132,20,'#e1e9e4',10)+rect(1040,-10,132*(1-v),20,orange,10));
       }).join('');
       const title=(x,n)=>text(x,43,n,24,muted,600);
       stage.innerHTML=svg(title(96,'Képpontok')+title(270,'Két jel')+title(518,'A harmadik neuron')+
         title(762,'Elvárt')+title(928,'Kapott')+title(1106,'Eltérés')+rows+
         (k===3?text(600,501,'Hiba   '+fmt(M.loss(weights)),38,orange):
          k>=2?text(600,501,'Melyik példa maradt hibás?',30,muted):''));
     }
     if(initial){
       const example=(y,first)=>g(0,y,
         rect(36,-66,124,124,first?'black':'white',3,muted)+rect(160,-66,124,124,first?'white':'black',3,muted)+
         line('M312 0H443M550 0H700M834 0H961',teal,5)+arrow(443,0)+arrow(700,0)+arrow(961,0)+
         text(498,0,first?'1  |  0':'0  |  1',39,ink)+circle(768,0,60,ink)+text(768,-2,'+',52,milk)+
         circle(1040,0,61,teal)+text(1040,0,1,55,milk));
       stage.innerHTML=svg(text(163,55,'Két képpont',29,muted)+text(498,55,'A két élérzékelő',29,muted)+
         text(768,55,'Közös neuron',29,muted)+text(1040,55,'Elvárt válasz',29,muted)+example(196,true)+example(400,false));
     }else if(k===2){
       // Reveal the edge itself as well as the two numerical answers.
       stage.innerHTML=svg('<g id="examples"></g>'+
          text(995,472,'A jobb szél',28,muted));
       const target=$('#examples');
       const drawEdge=t=>{
         const v=art.smooth(t);
         target.innerHTML=gold(154,0,v)+gold(362,1,0)+
           g(829,98,raster(right.map(n=>Math.round(n*v)),12,27,true));
       };
       function gold(y,i,v){
         return g(0,y,rect(36,-40,78,78,i?'white':'black',0,muted)+rect(114,-40,78,78,i?'black':'white',0,muted)+
           text(376,-52,(i+1)+'. súly  '+fmt(v),26,teal)+line('M258 0H494','#c8d8d1',9)+line(`M258 0H${258+v*236}`,teal,9)+
           circle(258+v*236,0,15,teal)+text(654,-43,'Elvárt   1',25,muted)+text(654,1,'Kapott   '+fmt(v),28,teal)+
           rect(570,39,169,16,'#e3e7df',8)+rect(570,39,169*(1-v),16,orange,8));
       }
       tween(signal,1650,drawEdge);
     }else draw(k===1?0:1,0);
     return;
   }
   const step=Math.max(0,k-5),goal=k===4?[1,0]:M.steps[step],start=step?M.steps[step-1]:goal;
   const work=$('#workshop');
   work.classList.add('terrain');
   signal.addEventListener('abort',()=>work.classList.remove('terrain'));
   stage.classList.add('terrain-data');
   signal.addEventListener('abort',()=>stage.classList.remove('terrain-data'));
   stage.innerHTML='<div class="terrain-readout"></div>';
   const panel=stage.firstElementChild;
   let manual=false;
   if(k===4){
     const controls=document.createElement('div');
     controls.className='weight-pair';
     controls.innerHTML=[1,2].map((n,i)=>`<label>${n}. súly <output></output>
       <input type="range" min="0" max="2" step="0.01" value="${goal[i]}"></label>`).join('');
     stage.append(controls);
     for(const input of controls.querySelectorAll('input')){
       input.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))e.stopPropagation();},{signal});
       input.addEventListener('input',()=>place([...controls.querySelectorAll('input')].map(e=>+e.value)),{signal});
     }
     $('#prompt').textContent='Húzd a pontot a felületen! Hol lesz mindkét válasz pontosan egy?';
   }
   function place(pair){manual=true;display(pair,1);}
   function display(pair,t){
     showModel('tanitas',{weights2:pair,step,path:M.steps,reveal:k===4?t:1,fog:k===5,reset:t===0&&k===4,place:k===4?place:null});
     const row=(n,i)=>g(0,148+i*147,
       rect(22,-30,56,56,i?'white':'black',2,muted)+rect(78,-30,56,56,i?'black':'white',2,muted)+
       text(221,0,fmt(n,3),34,teal)+text(343,0,'1',34,muted)+
       rect(412,-9,127,18,'#cfded5',9)+rect(412,-9,127*Math.abs(1-n),18,orange,9));
     panel.innerHTML=svg(text(77,54,'Példa',24,muted)+text(221,54,'Válasz',24,muted)+text(343,54,'Cél',24,muted)+text(477,54,'Eltérés',24,muted)+
       row(pair[0],0)+row(pair[1],1)+line('M18 380H543','#bdd2c9',2)+
       text(281,438,'Hiba   '+fmt(M.loss(pair),4),42,M.loss(pair)===0?teal:orange),565,490);
     panel.dataset.loss=M.loss(pair);
     stage.querySelectorAll('.weight-pair label').forEach((el,i)=>{
       el.querySelector('input').value=pair[i];el.querySelector('output').textContent=fmt(pair[i]);
     });
   }
   function update(t){
     if(!manual)display(goal.map((w,j)=>start[j]+(w-start[j])*art.smooth(t)),t);
   }
   tween(signal,k===4?2100:880,update);
 }
 function connection({stage,frame,signal},art){
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,raster,tween}=art;
   const {sample,active,score}=TrainingData.inspect;
   const weights=TrainingData.batches[0].before,k=frame.k;
   const index=k-9;
   const portrait=g(42,128,raster(sample.x.map(v=>255*(1-v)),8,34))+
     text(178,72,'Tanítókép',30,muted)+text(178,456,'Helyes válasz · 4',28,teal);
   const draw=t=>{
     const delta=art.smooth(t)*.5;
     const change=index===0?delta*active:0;
     const ratio=sample.p*Math.exp(change)/(1-sample.p+sample.p*Math.exp(change));
     const wires=[active,0].map((n,i)=>{
       const y=158+211*i,c=index===i?orange:teal;
       return line(`M400 ${y}H631L854 265`,c,5)+
         circle(431,y,58,ink)+text(431,y,fmt(n),29,milk)+
         rect(550,y-36,162,72,c,18)+text(631,y,'× '+fmt(weights[i]+(i===index?delta:0)),28,milk)+
         (index===i?text(633,y-59,'+ '+fmt(delta),26,c):'');
     }).join('');
     stage.innerHTML=svg(portrait+text(430,55,'Jel',25,muted)+text(631,55,'Súly',25,muted)+wires+
       circle(844,265,54,ink)+text(844,265,'4',50,milk)+line('M903 265H974',teal,4)+arrow(974,265)+
       text(1071,180,'Pontszám',27,muted)+text(1071,247,fmt(score+change),49,ink)+
       text(1071,322,percent(ratio),39,teal)+text(687,483,'A többi kapcsolat változatlan.',23,muted));
   };
   if(index<0)draw(0);else tween(signal,1200,draw);
 }
 function replay({stage,frame,signal},art){
   const {svg,g,line,rect,circle,text,teal,muted,orange,ink,milk,arrow,raster,tween}=art;
   const k=frame.k;
   const fast=k===14;
   const {batches,inspect}=TrainingData;
   function draw(sample,progress=0,weights){
     const compare=k>=12,back=k>=13;
     const correct=sample.guess===sample.y;
     const links=[0,1,2,3,4].map(i=>{
       const y=105+i*75;
       return line(`M272 259L532 ${y}L800 259`,back?orange:teal,3.8)+circle(532,y,24,ink);
     }).join('');
     const label=(x,s)=>text(x,39,s,27,muted);
     const wave=fast?[0,1,2,3,4].map(i=>{
       const y=105+i*75,t=(progress*2)%1;
       return circle(progress<.5?800-268*t:532-260*t,progress<.5?259+(y-259)*t:y+(259-y)*t,9,'#ffb434');
     }).join(''):'';
     const sentence=!compare?'A háló válasza a tíz számjegy között oszlik meg.':
       back?'A hiba hatását a kapcsolatok mentén követjük vissza.':'Mekkora részt kapott a helyes válasz?';
     stage.innerHTML=svg(label(161,'Tanítókép')+label(532,back?'Visszaterjesztés':'A háló részlete')+label(815,'Tipp')+
       g(39,138,raster(sample.x.map(v=>255*(1-v)),8,30))+links+wave+
       circle(815,259,76,ink)+text(815,259,sample.guess,68,milk)+text(815,386,percent(sample.confidence),29,muted)+
       (compare?label(1050,'Helyes válasz')+circle(1050,259,76,correct?teal:orange)+text(1050,259,sample.y,68,milk)+text(1050,386,percent(sample.p),29,teal):'')+
       (weights?text(600,499,weights,27,ink):text(600,500,sentence,27,ink)));
   }
   if(!fast){
     draw(inspect.sample);
     if(k===13){
       const layer=stage.querySelector('svg');
       layer.insertAdjacentHTML('beforeend','<g id="reverse"></g>');
       tween(signal,2450,t=>{
         const f=art.smooth(t),p=f*2%1;
         $('#reverse').innerHTML=[0,1,2,3,4].map(i=>{
           const y=105+75*i;
           return circle(f<.5?800-268*p:532-260*p,f<.5?259+(y-259)*p:y+(259-y)*p,11,'#ffb434');
         }).join('');
       });
     }
     return;
   }
   let j=0;
   function play(){
     const batch=batches[Math.floor(j/32)],i=j%32,weight=(i===31?batch.after:batch.before)[0];
     draw(batch.samples[i],i/32,`${j+1} / 96 példa   ·   32 kép egy csoportban   ·   Az első kiemelt súly   ${fmt(weight,4)}`);
     if(++j<96&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
       const timer=setTimeout(play,i===31?1050:Math.max(96,420-j*19));
       signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
     }
   }
   play();
 }
 function play(args,art){
   const k=args.frame.k;
   if(k<=7)examples(args,art);
   else if(k<=10)connection(args,art);
   else replay(args,art);
 }
 return {play};
})();
