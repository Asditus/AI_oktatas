'use strict';
const Projection=(()=>{
 const {$,matrix,stroke,two}=VisionStage,M=VisionModel;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const teal='#096e60',orange='#c45323',ink='#153538',muted='#547271',milk='#fffefa';
 const number=n=>String(n).replace('-','−').replace('.',',');
 const svg=(content,w=1200,h=540,extra='')=>`<svg class="plate" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${extra}>${content}</svg>`;
 const g=(x,y,content,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
 const text=(x,y,value,size=26,color=ink,weight=600,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" dominant-baseline="central">${value}</text>`;
 const rect=(x,y,w,h,fill=milk,r=0,line='none',weight=1.5,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${line}" stroke-width="${weight}" ${extra}/>`;
 const line=(d,color=ink,w=3,attr='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}/>`;
 const circle=(x,y,r,fill=teal,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
 const arrow=(x,y,color=teal)=>line(`M${x-12} ${y-10}l12 10 -12 10`,color,4);
 const gray=v=>`rgb(${v} ${v} ${v})`;
 const clamp=x=>M.clamp(x,0,1);
 const smooth=t=>clamp(t)**2*(3-2*clamp(t));
 function tween(signal,duration,fn,delay=0){
   if(motion.matches){fn(1);return;}
   let req,start=performance.now()+delay;
   function draw(now){
     const t=clamp((now-start)/duration);
     fn(t);
     if(t<1&&!signal.aborted)req=requestAnimationFrame(draw);
   }
   draw(start);
   signal.addEventListener('abort',()=>cancelAnimationFrame(req),{once:true});
 }
 function raster(data=M.grey,side=12,cell=28,edge=false){
   return data.map((v,i)=>rect((i%side)*cell,Math.floor(i/side)*cell,cell,cell,
     edge?`rgb(${19+v*.78} ${48+v*.81} ${54+v*.55})`:gray(v),0,edge?'#406261':'#abb9b8',.72,`data-gray="${v}"`)).join('');
 }
 const postal=[
   'M5 4C-1 6 1 32 7 31C15 30 20 -1 8 3Q4 5 5 10',
   'M1 11L13 3 10 31',
   'M2 10C10 -5 26 5 10 19L1 30 17 29',
   'M1 7Q23 -5 9 14C24 10 16 35 1 29',
   'M13 1L0 19 18 18M12 9L11 31',
   'M18 3L6 4 3 16C25 3 15 36 0 29',
   'M16 3C6 3 -6 33 7 31C21 29 18 9 4 17',
   'M2 3L19 3 5 31M3 16L15 15',
   'M8 3C-4 9 26 24 11 30C-8 36 4 16 12 13C23 5 12 0 6 5',
   'M15 12C-6 28 1 3 12 3C23 1 10 27 5 31'
 ];
 const codes=['7621','6720','4024','1074','2600','2800','9021','3300','7400','3525','6000','8000'];
 function envelope(j){
   const code=codes[j],x=(j%3)*50,y=Math.floor(j/3)*100/3;
   const digits=[...code].map((n,i)=>{
     if(j===4&&!i)return g(0,0,stroke,3);
     return `<g transform="translate(${i*35+9} ${3+Math.sin(j*i)*1.6}) skewX(${2-((j*5+i)%12)})">${line(postal[n],'currentColor',j===4?4:2+(j%4)*.5)}</g>`;
   }).join('');
   return `<div class="envelope" style="background-position:${x}% ${y}%"><svg viewBox="0 0 512 256" aria-label="Irányítószám ${code}">${g(38,180,digits)}</svg></div>`;
 }
 function mail({stage,signal,frame,forward}){
   const lift=frame.id==='kettes';
   const order=[0,5,1,2,7,9,3,6,8,11,10,4];
   stage.innerHTML=`<div class="letter-stack ${lift?'leaving':''}">${(lift?[4]:order).map(envelope).join('')}</div>${lift?two:''}`;
   if(lift)return;
   const stack=[...stage.querySelectorAll('.envelope')];
   let current=0;
   function step(){
     stack.forEach((v,i)=>{v.classList.toggle('on',i===current);v.setAttribute('aria-hidden',String(i!==current));});
     if(current===stack.length-1||signal.aborted)return;
     current++;
     const next=setTimeout(step,2000);
     signal.addEventListener('abort',()=>clearTimeout(next),{once:true});
   }
   if(!forward||motion.matches)current=11;
   step();
 }
 function pixels({stage,frame,signal,forward}){
   const id=frame.id,zoom=id==='nagyitas',big=id==='javitas',mixed=id==='tinta',flat=id==='szurke';
   const cell=40,index=7*12+4;
   if(big){
     stage.innerHTML=`<div class="correct">${svg(raster(M.grey,12,cell),480,480)}
       <div><strong>12 × 12</strong><span>144 képpont</span><hr><b>3 pixelhiba a telefonon</b>
       <p>1 koppintás · mintavétel<br>2 koppintás · festés</p></div></div>`;
     return;
   }
   const area=[80,200,200,160],from=[-60,0,600,480];
   const nums=matrix(144,i=>i%12<2||i%12>6||i<60||i>=108?'':text((i%12+.5)*cell,(Math.floor(i/12)+.5)*cell,M.grey[i],11.6,M.grey[i]>130?ink:'white',600));
   const tint=`<defs><clipPath id="pixel-mask">${rect(160,280,40,40)}</clipPath></defs>
     <g clip-path="url(#pixel-mask)">${rect(160,280,40,40,'white')}${g(0,0,stroke,cell)}</g>`;
   stage.innerHTML=`<div class="magnified">${svg(
     '<g class="raw">'+rect(0,0,480,480,'white')+g(0,0,stroke,cell)+'</g>'+
     '<g class="tone">'+raster(M.grey,12,cell)+'</g>'+
     '<g class="numerals">'+nums+'</g>'+
     (mixed||flat?`<g class="partial">${tint}</g>${rect(160,280,40,40,'none',1,orange,1.7)}`:''),
     480,480,`aria-label="Nagyított tollvonás, a kijelölt képpont intenzitása ${M.grey[index]}"`)}
     <aside>${zoom?'<b>5 × 4</b>képpont a nagyításban':mixed?'<b>Fekete<br>+ fehér</b>egy mezőben':flat?'<b>84</b>a kijelölt mező intenzitása':'<b>0 – 255</b><div class="ramp"></div><div class="extremes"><span>fekete</span><span>fehér</span></div>'}</aside></div>`;
   const art=$('.magnified svg'),tone=$('.tone'),numerals=$('.numerals'),partial=$('.partial');
   function paint(t){
     const f=zoom?smooth(t):1;
     art.setAttribute('viewBox',from.map((v,i)=>v+(area[i]-v)*f).join(' '));
     tone.style.opacity=zoom?smooth(t*2.7-.35):1;
     numerals.style.opacity=zoom?0:id==='intenzitas'?smooth(t*2):1;
     if(partial)partial.style.opacity=mixed?smooth(t*2):1-smooth(t*2);
   }
   if(forward)tween(signal,zoom?1650:990,paint);else paint(1);
 }
 const fours=['M6 4Q5 28 4 55L65 52M48 22L48 91',
   'M52 93L52 7 6 63 77 63','M20 6Q10 45 4 56L75 53M61 17L55 103',
   'M12 12Q18 7 11 39T10 57Q41 58 64 42T68 57Q45 57 59 20Q51 56 48 94'];
 const twos=['M16 39Q22 4 59 13C102 24 39 64 11 86L84 86','M10 31C18 -3 80 -2 65 34C53 63 -2 106 9 71C21 40 56 105 85 72'];
 const ones=['M12 35L41 6 41 96','M7 36Q35 15 47 5L40 89M15 89L70 89','M12 25L47 10 48 98'];
 function variety({stage,frame,signal}){
   const i=frame.k;
   if(i<=4){
     const marks=[...fours,...ones,...twos];
     const places=[[61,43],[352,43],[644,43],[938,43],[82,206],[418,223],[835,220],[233,215],[627,204]];
     const digit=j=>j<4?4:j<7?1:2;
     const bins=matrix(10,j=>g(25+115*j,355,
       line('M0 6V100Q0 110 10 110H96Q106 110 106 100V6',teal,3)+text(53,142,j,34,teal)));
     const mark=(d,j)=>`<g class="writing-sample" data-number="${digit(j)}">${line(d,ink,j===3?6:j===1?10:7)}</g>`;
     stage.innerHTML=svg(bins+marks.slice(0,i===4?9:i+1).map(mark).join(''));
     const glyphs=[...stage.querySelectorAll('.writing-sample')];
     function layout(t){
       glyphs.forEach((el,j)=>{
         const k=digit(j),slot=k===4?j:k===1?j-4:j-7;
         const [x,y]=places[j],destX=25+115*k+10+slot*8,destY=371+slot*3;
         const start=j<4?1.86:1.13;
         const f=i===4?smooth((t-.18-j*.057)*3.2):0;
         el.setAttribute('transform',`translate(${x+55+(destX-x-55)*f} ${y+(destY-y)*f}) scale(${start+(.66-start)*f}) rotate(${(j%3-1)*7})`);
         el.style.opacity=1-f*.47;
       });
     }
     if(i===4)tween(signal,2900,layout);else layout(0);
     return;
   }
   // Sample the hand-drawn loop on precisely the same 12 × 12 lattice.
   stage.innerHTML=svg(line(twos[1]));
   const path=stage.querySelector('path'),length=path.getTotalLength();
   const loop=M.raster(Array.from({length:380},(_,k)=>{
     const p=path.getPointAtLength(length*k/379);
     return [p.x*.117+.6,p.y*.11+.64];
   }),.78);
   const diff=loop.map((v,i)=>v!==M.grey[i]);
   const reveal=frame.id==='elteres';
   const marks=diff.map((d,j)=>d?rect(j%12*34+1,Math.floor(j/12)*34+1,32,32,'#f68d3160',0,'#dc5920',2):'').join('');
   const board=(x,data)=>g(x,43,raster(data,12,34)+(reveal?`<g class="different">${marks}</g>`:''));
   stage.innerHTML=svg(board(74,M.grey)+board(718,loop)+text(600,241,reveal?'≠':'?',90,teal)+
     (reveal?text(600,505,diff.filter(Boolean).length+' eltérő képpont a 144-ből',31,orange):''));
 }
 const tools={svg,g,text,line,rect,circle,raster,arrow,gray,number,tween,smooth,matrix,teal,ink,muted,orange,milk};
 function play(args){
   const {stage,frame,qr}=args;
   if(frame.index===0){
     if(frame.id==='belepes')stage.innerHTML=`<div class="intro"><div class="specimen">${two}</div>${qr}</div>`;
     else if(['posta','kettes'].includes(frame.id))mail(args);
     else pixels(args);
   }else if(frame.index===1)variety(args);
   else Demonstrations.play(args,tools);
 }
 return {play};
})();
