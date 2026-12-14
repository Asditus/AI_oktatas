'use strict';
// The three layers of the live handwriting model, projected into the drawing view.
const VisionStage=(()=>{
  const M=VisionModel,{clamp}=M;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function mount(canvas,s){
    const c=canvas.getContext('2d');
    let w,h,unit,pointer=null,frame=0,last=0,zoom=1,yaw,tilt;
    function home(){yaw=.28;tilt=.19;zoom=1;}
    home();
    function project(x,y,z=0){
      const dx=x*Math.cos(yaw)-y*Math.sin(yaw),dy=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [w/2+unit*dx,h/2+unit*(dy*Math.sin(tilt)-z*Math.cos(tilt)),dy*Math.cos(tilt)+z*Math.sin(tilt)];
    }
    function stroke(a,b,color,size=1){
      c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(...a.slice(0,2));c.lineTo(...b.slice(0,2));c.stroke();
    }
    function dot([x,y],r,fill){
      c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function text(p,t,px=13,color='#e7faf6'){
      c.fillStyle=color;c.font='600 '+px+'px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,p[0],p[1]);
    }
    function tag(p,title,active=false){
      c.font='600 13px Segoe UI';const size=c.measureText(title).width+18;
      const x=clamp(p[0],size/2+1,w-size/2-1),y=clamp(p[1],15,h-15);
      c.fillStyle=active?'#ffcd79':'#204644';c.beginPath();c.roundRect(x-size/2,y-14,size,28,8);c.fill();
      text([x,y],title,13,active?'#112d2b':'#efffff');
      return [x,y,size];
    }
    function globe(p,r,color){
      const grad=c.createRadialGradient(p[0]-r*.4,p[1]-r*.45,0,p[0],p[1],r);
      grad.addColorStop(0,'#fff');grad.addColorStop(.3,color);grad.addColorStop(1,'#143335');
      dot(p,r,grad);
    }
    function classifier(now){
      const {hidden,ranked}=M.infer(s.image),max=Math.max(.01,...hidden);
      const input=s.image.map((v,j)=>project(-4.3,(j%8-3.5)*.49,(3.5-(j>>3))*.67));
      const layer=hidden.map((v,j)=>project(.05,(j%4-1.5)*.83,(2.5-(j>>2))*.93));
      const out=ranked.map(([id,p])=>project(4.6,0,(4.5-id)*.6));
      const pulse=reduced.matches?0:(now%2400)/2400;
      for(let j=0;j<24;j++)if(hidden[j]>0){
        const p=layer[j],g=hidden[j]/max;
        for(let k=0;k<64;k+=3)if(s.image[k]>.15){
          stroke(input[k],p,'rgba(101,219,179,'+(.03+g*.16)+')',.85);
        }
        for(let k=0;k<3;k++)stroke(p,out[k],k?'#81d8c03d':'#f1bc72a6',k?.7:1.6);
        if(g>.55)dot(p.map((q,n)=>q+(out[0][n]-q)*pulse),2,'#ffdf95');
      }
      for(const [j,p] of input.entries())dot(p,unit*.127,'hsl(163 21% '+(95-76*s.image[j])+'%)');
      for(const [j,p] of layer.entries())globe(p,unit*(.12+.14*hidden[j]/max),hidden[j]>0?'#6debc6':'#345957');
      out.forEach((p,k)=>{globe(p,unit*.21,k?'#7db8be':'#ffb44c');text([p[0]+unit*.57,p[1]],String(ranked[k][0]),k?12:16,k?'#b8d6cf':'#ffcb76');});
      tag([w*.17,h-17],'64 mező');tag([w*.5,h-17],'24 neuron');tag([w*.84,h-17],'10 tipp');
    }
    function draw(now=performance.now()){
      const ratio=Math.min(2,devicePixelRatio||1);
      w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      }
      c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
      unit=Math.min(w/13,(h-40)/7.1)*zoom;
      classifier(now);
    }
    function tick(now){
      if(!canvas.isConnected||document.hidden||reduced.matches)return;
      if(now-last>48){last=now;draw(now);}
      frame=requestAnimationFrame(tick);
    }
    function redraw(){draw();}
    function restart(){cancelAnimationFrame(frame);redraw();tick(performance.now());}
    document.addEventListener('visibilitychange',restart);
    reduced.addEventListener('change',restart);
    function coords(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
    const fingers=new Map();
    let pinch;
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      const at=coords(e);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,at);
      if(fingers.size===2){
        const [p,q]=[...fingers.values()];pinch={size:Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1])),zoom};pointer=null;return;
      }
      pointer={x:at[0],y:at[1],yaw,tilt};
    };
    canvas.onpointermove=e=>{
      const at=coords(e);
      if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,at);
      if(pinch&&fingers.size===2){
        const [p,q]=[...fingers.values()];zoom=clamp(pinch.zoom*Math.hypot(p[0]-q[0],p[1]-q[1])/pinch.size,.7,2.1);draw();return;
      }
      if(!pointer)return;
      const p=pointer,dx=at[0]-p.x,dy=at[1]-p.y;
      if(!NeuronProjection.isModelDrag(p,e,4))return;
      yaw=clamp(p.yaw+dx*.006,-.95,.95);tilt=clamp(p.tilt-dy*.006,-.6,.65);draw();
    };
    canvas.onpointerup=e=>{fingers.delete(e.pointerId);pinch=null;pointer=null;};
    canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=null;pointer=null;draw();};
    function camera(id){
      if(id==='home')home();
      else if(id==='left'||id==='right')yaw=clamp(yaw+(id==='left'?-.14:.14),-.95,.95);
      else zoom=clamp(zoom*(id==='in'?1.2:1/1.2),.7,2.1);
      draw();
    }
    canvas.onkeydown=e=>{
      const id={ArrowLeft:'left',ArrowRight:'right',Home:'home','+':'in','-':'out'}[e.key];if(id){e.preventDefault();camera(id);}
    };
    const resize=new ResizeObserver(redraw);resize.observe(canvas);
    if(!reduced.matches)frame=requestAnimationFrame(tick);
    redraw();
    return {redraw,camera,dispose(){document.removeEventListener('visibilitychange',restart);reduced.removeEventListener('change',restart);resize.disconnect();cancelAnimationFrame(frame);}};
  }
function handwriting({s,render,actions,stage,btn,$,pct}){
 const meter=$('#meterline'),update=render;
 stage.innerHTML='<canvas class="view" tabindex="0" aria-label="A számjegyolvasó háló. Nyilakkal forgatható."></canvas>';
 const view=mount($('.view'),s);
 let cleanup;
 actions.innerHTML=`<div class="write"><canvas id="ink" width="224" height="224" aria-label="Rajzolj ide egy számjegyet"></canvas><div id="ranking"></div></div>
 ${btn('clear','Új rajz')+btn('example','Téves kettes')+btn('repair','Mező besötétítése')}
 <div id="answers">Mit módosítottál? ${btn('answer','A súlyokat','weights')+btn('answer','A bemenetet','input')}</div>`;
 const pad=$('#ink'),ctx=pad.getContext('2d');
 if(!s.tried&&!s.drawing){s.drawing=true;s.image=Array(64).fill(0);}
 pad.tabIndex=0;
 let px=3,py=3;
 pad.onkeydown=e=>{
   if(!s.drawing){if(e.key==='Enter')act('repair');return;}
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
   e.preventDefault();
   px=M.clamp(px+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,7);
   py=M.clamp(py+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,7);
   if(e.key===' '||e.key==='Enter'){
     ctx.fillStyle='#102d29';ctx.fillRect(px*28,py*28,28,28);s.image=M.normalise(pad);s.tried=true;update();
   }
   meter.textContent=(py+1)+'. sor · '+(px+1)+'. oszlop · Szóköz a rajzoláshoz';
 };
 let pen=null;
 function point(e){
   const b=pad.getBoundingClientRect();
   return [(e.clientX-b.left)*224/b.width,(e.clientY-b.top)*224/b.height];
 }
 function stroke(e){
   if(pen!==e.pointerId)return;
   ctx.lineTo(...point(e));ctx.stroke();
   s.image=M.normalise(pad);s.tried=true;update();
 }
 pad.onpointerdown=e=>{
   if(e.button!==0||pen!==null)return;
   if(!s.drawing){
     const [x,y]=point(e);
     if(Math.floor(x/28)+8*Math.floor(y/28)===M.repair&&s.tried)act('repair');
     return;
   }
   pen=e.pointerId;pad.setPointerCapture(pen);
   ctx.beginPath();ctx.lineWidth=26;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#102d29';
   ctx.moveTo(...point(e));stroke(e);
 };
 pad.onpointermove=stroke;
 pad.onpointercancel=pad.onpointerup=e=>{if(pen===e.pointerId)pen=null;};
 if(s.drawing&&s.strokes)ctx.putImageData(s.strokes,0,0);
 cleanup=()=>{if(s.drawing)s.strokes=ctx.getImageData(0,0,224,224);};
function drawImage(){
 const pen=$('#ink').getContext('2d');
 if(!s.drawing){
   s.image.forEach((v,j)=>{
     pen.fillStyle='hsl(165 12% '+(100-95*v)+'%)';pen.fillRect(j%8*28,(j>>3)*28,28,28);
   });
   pen.strokeStyle='#ef8400';pen.lineWidth=4;pen.strokeRect(56,28,28,28);
 }
 const blank=!s.image.some(Boolean),top=M.infer(s.image).ranked.slice(0,3);
 $('#ranking').innerHTML=blank?'Rajzolj a négyzetbe!':'Modellpontszám'+top.map(([d,p])=>`<div><b>${d}</b> ${pct(p)}<i style="width:${p*100}%"></i></div>`).join('');
 meter.textContent=blank?'Üres rajz':(s.drawing?'Saját rajz':'Címke 2')+'   ·   Első tipp '+top[0][0];
 $('#answers').hidden=!s.repaired;
 $('[data-do=example]').hidden=!s.drawing;
 $('[data-do=example]').disabled=!s.tried;
 $('[data-do=repair]').hidden=s.drawing||s.repaired;
}
function act(a,n){
 if(a==='clear'||a==='example'){
   s.drawing=a==='clear';s.repaired=false;s.answer='';
   $('#ink').getContext('2d').clearRect(0,0,224,224);
   s.image=s.drawing?Array(64).fill(0):M.sample.x.slice();
 }
 if(a==='repair'&&!s.drawing){s.image[M.repair]=1;s.repaired=true;}
 if(a==='answer')s.answer=n;

 update();
}
 return {act,camera:view.camera,dispose(){cleanup();view.dispose();},read(){
   drawImage();view.redraw();
   return {phase:s.drawing?'1 / 3 · Saját minta':s.repaired?'3 / 3 · Magyarázat':'2 / 3 · Másik kézírás',
    task:s.drawing?'Rajzolj egy számjegyet, majd töltsd be a Téves kettest!':s.repaired?'Mitől változott meg a tipp?':'Sötétítsd be a narancssárga keretben lévő mezőt!',
    meter:meter.textContent,warn:s.answer==='weights',
    tip:s.answer==='input'?'Egyetlen képpont megváltoztatta a döntést. A háló súlyai ugyanazok maradtak.':s.answer?'Tanításkor a súlyokat igazítjuk. Most hol rajzoltál?':s.repaired?'Az első tipp 1-ről 2-re váltott.':s.drawing?'A rajz a készülékeden marad. Billentyűzettel a nyilak és a szóköz rajzolnak.':'A valódi címke 2. A háló mégis 1-re tippel.'};
 }};
}
  return {handwriting};
})();
