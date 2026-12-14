'use strict';
// Orthographic camera shared by the pixel table, the two filters and the loss surface.
// Hits use the projected faces from the last frame, including after camera changes.
const VisionStage=(()=>{
  const M=VisionModel,{clamp}=M;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function mount(canvas,i,s,act){
    const c=canvas.getContext('2d'),loss=i===6,net=i===7,links=i===5;
    let w,h,unit,hits=[],pointer=null,frame=0,last=0,zoom=1,selected=M.hole;
    let yaw=0,tilt=0,flat=false,scan=0,scanning=false,stamp=0;
    function home(){
      yaw=loss?-.36:net?.28:links?.04:-.28;
      tilt=loss?.57:net?.19:links?1.18:1.13;
      zoom=1;flat=false;
    }
    home();
    function project(x,y,z=0){
      const dx=x*Math.cos(yaw)-y*Math.sin(yaw),dy=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [w/2+unit*dx,h/2+unit*(dy*Math.sin(tilt)-z*Math.cos(tilt)),dy*Math.cos(tilt)+z*Math.sin(tilt)];
    }
    function poly(points,fill,line='',size=1){
      c.beginPath();for(const p of points)c.lineTo(p[0],p[1]);c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke();}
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
    const hit=(p,key,n,r)=>hits.push({p,key,n,r});
    function globe(p,r,color){
      const grad=c.createRadialGradient(p[0]-r*.4,p[1]-r*.45,0,p[0],p[1],r);
      grad.addColorStop(0,'#fff');grad.addColorStop(.3,color);grad.addColorStop(1,'#143335');
      dot(p,r,grad);
    }
    function grid(cx,scale,values,kind){
      const cells=[];
      for(let j=0;j<64;j++){
        const x=cx+(j%8-3.5)*scale,y=((j>>3)-3.5)*scale;
        const val=values[j],depth=(flat?0:kind==='height'?val/255*1.72:.19)*scale;
        const pt=project(x,y,depth-.8*scale);
        const corner=(dx,dy,z)=>project(x+dx*.472*scale,y+dy*.472*scale,z-.8*scale);
        const face=z=>[corner(-1,-1,z),corner(1,-1,z),corner(1,1,z),corner(-1,1,z)];
        cells.push({x,y,pt,val,j,top:face(depth),base:face(0)});
      }
      cells.sort((a,b)=>project(a.x,a.y)[2]-project(b.x,b.y)[2]);
      for(const {pt,val,j,top,base} of cells){
        const edge=kind==='response';
        const chosen=kind==='height'&&j===M.hole;
        const pair=!links&&kind==='image'&&(j===M.row*8+s.column||j===M.row*8+s.column+1);
        const color=edge?'hsl(160 66% '+(13+clamp(val,0,255)*.26)+'%)':'rgb('+[val,val,val].join(',')+')';
        if(!flat){
          for(let k=0;k<4;k++){
            const l=(k+1)%4;
            if((top[k][2]+top[l][2])/2>=pt[2]-.001)
              poly([base[k],base[l],top[l],top[k]],k%2?'#497373':'#79a098','#203f41',.6);
          }
        }
        const outline=chosen||pair?'#ffb545':j===selected&&i===0?'#64e9c2':'#456461';
        poly(top,color,outline,chosen||pair?2.7:1);
        if(kind==='height'&&(unit>=39||zoom>1.3||chosen))
          text(pt,String(val),clamp(unit*.25,10,16),val>125?'#12232b':'#f6fcf9');
        if(!edge)hits.push({p:pt,key:kind,n:j,top});
      }
    }
    function boards(now){
      if(i===0){
        const values=M.grey.slice();values[M.hole]=s.level;
        grid(0,1,values,'height');
        return;
      }
      const two=links||s.found;
      const scale=two?.75:1,offset=two?3.92:0;
      grid(-offset,scale,M.grey,'image');
      if(two){
        grid(offset,scale,M.grey.map((_,j)=>!links&&j>=scan?0:M.map(j,s)),'response');
        const x=w/2;
        text([x,h*.5],'→',21,'#ffd583');
        tag([w*.24,links?42:18],'Kép');
        tag([w*.76,links?42:18],links?'Közös válasz':'Éltérkép');
      }
      if(links){
        const py=h-14,slot=[w*.78,py];
        const pts=['A','B','C'].map((l,k)=>[w*(.13+.16*k),py]);
        stroke([w*.03,py-36],[w*.97,py-36],'#439784');
        for(const [k,p] of pts.entries()){
          const ch='ABC'[k];globe(p,19,s.partner===ch?'#ffc271':'#72dab9');
          text(p,ch,15,'#091f22');hit(p,'plug',ch,24);
        }
        if(pointer?.key==='plug'){
          stroke([pointer.x,pointer.y],pointer.at,'#ffcb71',3);globe(pointer.at,15,'#ffcb71');
        }
        const target=tag(slot,s.partner?'Bekötve · '+s.partner:'Húzd ide',true);
        hit(target,'socket',0,target[2]/2);
      }
    }
    function terrain(){
      const pos=([a,b])=>project((a-1)*2.1,(b-1)*2.1,M.loss([a,b])*1.15-1.6);
      const tiles=[],n=26;
      for(let x=0;x<n;x++)for(let y=0;y<n;y++){
        const a=-1.1+x*4.2/n,b=-1.1+y*4.2/n,d=4.2/n;
        const ps=[[a,b],[a+d,b],[a+d,b+d],[a,b+d]].map(pos);
        const val=M.loss([a,b]);
        tiles.push({ps,val,z:project(a-1,b-1)[2],a,b});
      }
      tiles.sort((a,b)=>a.z-b.z);
      for(const t of tiles){
        const f=t.val/4.41;
        poly(t.ps,'hsl('+(172-141*f)+' 57% '+(30+28*f)+'%)','#d6fff451',.65);
        hit(t.ps[0],'surface',[t.a,t.b],unit*.18);
      }
      const ball=pos(s.weights2),goal=pos([1,1]);
      dot(goal,9,'#def7e6');dot(goal,5,'#225447');
      if(s.mode==='choose'){
        [['A',[0,0]],['B',[.5,.5]],['C',[-.5,-.5]]].forEach(([key,p],k)=>{
          const at=pos(p);
          const target=k===0?[ball[0]+unit*.12,ball[1]-unit*1.5]:[at[0]+(k===1?1:-1)*unit,at[1]+unit*.3];
          stroke(ball,target,'#f8fbe7',2);
          const button=tag(target,key,s.direction===key);hit(button,'direction',key,21);
        });
      }
      globe(ball,clamp(unit*.32,9,23),'#ffc15a');
      hit(ball,'ball',null,25);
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
      c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);hits=[];
      const two=links||i===4&&s.found;
      unit=Math.min(w/(net?13:two?15.7:loss?12:10.8),(h-(links?85:net?42:0))/(net?7.1:two?8:loss?9.6:10.6))*zoom;
      if(links)c.translate(0,-24);
      if(loss){c.translate(0,h*.09);terrain();for(const obj of hits)obj.p[1]+=h*.09;}
      else if(net)classifier(now);
      else boards(now);
      if(links){for(const x of hits){x.p[1]-=24;for(const p of x.top||[])p[1]-=24;}}
    }
    function tick(now){
      if(!canvas.isConnected)return;
      if(now-last>48){
        last=now;
        if(scanning){scan=Math.min(64,Math.floor((now-stamp)/22));if(scan===64)scanning=false;}
        draw(now);
      }
      if(scanning||net&&!reduced.matches)frame=requestAnimationFrame(tick);
    }
    function redraw(){
      if(i===4&&!s.found){scan=0;scanning=false;cancelAnimationFrame(frame);}
      if(i===4&&s.found&&!scanning&&scan===0){
        if(reduced.matches)scan=64;
        else{stamp=performance.now();scanning=true;frame=requestAnimationFrame(tick);}
      }
      draw();
    }
    function coords(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
    function closest([x,y],type){
      let best,dist=Infinity;
      for(const obj of hits){
        if(type&&obj.key!==type)continue;
        const d=Math.hypot(x-obj.p[0],y-obj.p[1]);
        if(obj.top){
          const inside=obj.top.every(([a,b],k)=>{
            const [u,v]=obj.top[(k+1)%4];return (u-a)*(y-b)-(v-b)*(x-a)>=0;
          });
          if(inside)best=obj;
        }else if(d<=obj.r&&d<dist){best=obj;dist=d;}
      }
      return best;
    }
    const fingers=new Map();
    let pinch;
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      const at=coords(e);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,at);
      if(fingers.size===2){
        const [p,q]=[...fingers.values()];pinch={size:Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1])),zoom};pointer=null;return;
      }
      const target=closest(at);
      pointer={...target,at,x:at[0],y:at[1],level:s.level,yaw,tilt};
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
      p.moved=true;p.at=at;
      if(p.key==='height'&&p.n===M.hole){act('level',clamp(Math.round(p.level-dy*3),0,255));}
      else if(p.key==='image'&&i===4){const cell=closest(at,'image');if(cell)act('column',Math.min(6,cell.n%8));}
      else if(p.key==='ball'&&s.mode==='manual'){const t=closest(at,'surface');if(t)act('move',t.n);}
      else if(p.key!=='plug'){yaw=clamp(p.yaw+dx*.006,-.95,.95);tilt=clamp(p.tilt-dy*.006,net?-.6:.34,net?.65:Math.PI/2);}
      draw();
    };
    canvas.onpointerup=e=>{
      const at=coords(e);fingers.delete(e.pointerId);pinch=null;
      const p=pointer;pointer=null;if(!p)return;
      if(p.key==='plug'&&(!p.moved||closest(at,'socket')))act('plug',p.n);
      else if(!p.moved&&p.key==='direction')act('direction',p.n);
      else if(!p.moved&&p.key==='height'){selected=p.n;act('inspect',p.n);}
      else if(!p.moved&&p.key==='image'&&i===4)act('column',Math.min(6,p.n%8));
      else if(!p.moved&&p.key==='surface'&&s.mode==='manual')act('move',p.n);
      draw();
    };
    canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=null;pointer=null;draw();};
    function camera(id){
      if(id==='home')home();
      else if(id==='flat'){flat=!flat;if(flat){yaw=0;tilt=Math.PI/2;zoom=1;}else home();}
      else if(id==='left'||id==='right')yaw=clamp(yaw+(id==='left'?-.14:.14),-.95,.95);
      else zoom=clamp(zoom*(id==='in'?1.2:1/1.2),.7,2.1);
      draw();
    }
    canvas.onkeydown=e=>{
      const id={ArrowLeft:'left',ArrowRight:'right',Home:'home','+':'in','-':'out'}[e.key];if(id){e.preventDefault();camera(id);}
    };
    const resize=new ResizeObserver(redraw);resize.observe(canvas);
    if(net&&!reduced.matches)frame=requestAnimationFrame(tick);
    redraw();
    return {redraw,camera,dispose(){resize.disconnect();cancelAnimationFrame(frame);}};
  }
  return {mount};
})();
