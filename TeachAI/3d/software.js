'use strict';

// Offline fallback for machines without WebGL2. Use the same mesh vertices,
// camera, picking and state as the GPU. The brain also samples the book’s colour map.
const SoftStage=(()=>{
  function create(canvas){
    const ctx=canvas.getContext('2d',{alpha:true});
    const projected=new WeakMap();
    let width,height,depth,image,k;
    function setSize(w,h){
      k=Math.min(1,920/w,660/h);
      width=canvas.width=Math.max(1,Math.round(w*k));
      height=canvas.height=Math.max(1,Math.round(h*k));
      depth=new Float32Array(width*height);
      image=ctx.createImageData(width,height);
    }
    function draw(obj){
      const g=obj.geometry,mat=obj.material;
      if(mat.map||mat.opacity<.05)return;
      const a=g.attributes.position.array,m=obj.matrixWorld.elements,idx=g.index?.array;
      let p=projected.get(g);
      if(!p||p.length!==a.length){
        p=new Float32Array(a.length);projected.set(g,p);
      }
      for(let i=0;i<a.length;i+=3){
        const x=a[i],y=a[i+1],z=a[i+2];
        p[i]=width/2+k*(x*m[0]+y*m[4]+z*m[8]+m[12]);
        p[i+1]=height/2-k*(x*m[1]+y*m[5]+z*m[9]+m[13]);
        p[i+2]=k*(x*m[2]+y*m[6]+z*m[10]+m[14]);
      }
      const color=mat.color.clone().convertLinearToSRGB(),data=image.data;
      const alpha=mat.opacity,ia=1-alpha,n=idx?idx.length:p.length/3;
      for(let i=0;i<n;i+=3){
        const u=(idx?idx[i]:i)*3,v=(idx?idx[i+1]:i+1)*3,f=(idx?idx[i+2]:i+2)*3;
        const x=p[u],y=p[u+1],z=p[u+2],x2=p[v],y2=p[v+1],x3=p[f],y3=p[f+1];
        const ax=x2-x,ay=y2-y,az=p[v+2]-z,bx=x3-x,by=y3-y,bz=p[f+2]-z;
        const nz=ax*by-ay*bx;
        if(Math.abs(nz)<.012 || (nz>0 && mat.side!==THREE.DoubleSide))continue;
        const left=Math.max(0,Math.ceil(Math.min(x,x2,x3))),right=Math.min(width-1,Math.floor(Math.max(x,x2,x3)));
        const top=Math.max(0,Math.ceil(Math.min(y,y2,y3))),bottom=Math.min(height-1,Math.floor(Math.max(y,y2,y3)));
        if(left>right||top>bottom)continue;
        const nx=ay*bz-az*by,ny=az*bx-ax*bz;
        const light=.6+.49*Math.max(0,(nx*.4+ny*.7-nz*.6)/Math.sqrt(nx*nx+ny*ny+nz*nz));
        const R=255*light*color.r,G=255*light*color.g,B=255*light*color.b;
        const du=by/nz,dv=-ay/nz;
        for(let j=top;j<=bottom;j++){
          let b=((left-x)*by-(j-y)*bx)/nz,c=((j-y)*ax-(left-x)*ay)/nz;
          for(let l=j*width+left,end=j*width+right;l<=end;l++,b+=du,c+=dv){
            if(b<0||c<0||b+c>1)continue;
            const d=z+b*az+c*bz;
            if(d<=depth[l])continue;
            depth[l]=d;
            const o=l*4;
            if(alpha>=1||!data[o+3]){
              data[o]=R;data[o+1]=G;data[o+2]=B;data[o+3]=255*alpha;
            }else{
              data[o]=R*alpha+data[o]*ia;data[o+1]=G*alpha+data[o+1]*ia;data[o+2]=B*alpha+data[o+2]*ia;
            }
          }
        }
      }
    }
    function render(scene){
      scene.updateMatrixWorld();
      depth.fill(-Infinity);image.data.fill(0);
      const transparent=[];
      scene.traverseVisible(obj=>{
        if(!obj.isMesh)return;
        if(obj.material.transparent)transparent.push(obj);else draw(obj);
      });
      transparent.forEach(draw);
      ctx.putImageData(image,0,0);
    }
    return {software:true,setSize,render,setPixelRatio(){}};
  }
  // Keep the anatomy rotatable without WebGL. Use the same positions, UVs and
  // perspective as the book, with interpolated vertex lighting on the CPU.
  function brain(canvas,refresh){
    const ctx=canvas.getContext('2d'),shell=BrainRender.geometry().shell;
    const projected=new Float32Array(shell.length),map=new Image(),size=1024;
    let texture,depth,frame;
    map.onload=()=>{
      const raster=document.createElement('canvas');
      raster.width=raster.height=size;
      const paint=raster.getContext('2d');
      paint.drawImage(map,0,0,size,size);
      texture=paint.getImageData(0,0,size,size).data;
      canvas.dataset.textures='ready';canvas.dataset.textureSize=String(size);refresh();
    };
    map.src='data:image/webp;base64,'+BRAIN_TEXTURES[0];

    function draw(view){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(1.35,940/w,820/h);
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(!frame||width!==canvas.width||height!==canvas.height){
        canvas.width=width;canvas.height=height;
        frame=ctx.createImageData(width,height);depth=new Float32Array(width*height);
      }
      const data=frame.data,m=BrainRender.camera(view,w,h),r=m.rotation;
      depth.fill(-Infinity);data.fill(0);
      const p=projected;
      for(let i=0;i<shell.length;i+=8){
        const x=shell[i],y=shell[i+1],z=shell[i+2];
        const nz=x*r[2]+y*r[5]+z*r[8],scale=view.zoom/(3.8-nz);
        p[i]=width*.5*(1+(x*r[0]+y*r[3]+z*r[6])*m.projection[0]*scale+view.pan[0]);
        p[i+1]=height*.5*(1-(x*r[1]+y*r[4]+z*r[7])*m.projection[1]*scale-view.pan[1]);
        p[i+2]=nz;
        const a=shell[i+3],b=shell[i+4],c=shell[i+5];
        const key=-(a*r[0]+b*r[3]+c*r[6])*.45+(a*r[1]+b*r[4]+c*r[7])*.57+(a*r[2]+b*r[5]+c*r[8])*.69;
        p[i+3]=Math.max(0,key);
        p[i+4]=shell[i+6]*(size-1);p[i+5]=shell[i+7]*(size-1);
        p[i+6]=view.activityTime>=0?Math.max(0,Math.cos((z+.3*y+.15*Math.sin(3*x+1.6*y))*3.6-view.activityTime*.84))*Math.min(1,Math.max(0,(y+.32)*2)):0;
      }
      for(let a=0;a<shell.length;a+=24){
        const b=a+8,c=a+16,x=p[a],y=p[a+1];
        const dx=p[b]-x,dy=p[b+1]-y,ex=p[c]-x,ey=p[c+1]-y;
        const det=dx*ey-dy*ex;
        if(det>=-.001)continue;
        const left=Math.max(0,Math.ceil(Math.min(x,p[b],p[c]))),right=Math.min(width-1,Math.floor(Math.max(x,p[b],p[c])));
        const top=Math.max(0,Math.ceil(Math.min(y,p[b+1],p[c+1]))),bottom=Math.min(height-1,Math.floor(Math.max(y,p[b+1],p[c+1])));
        const du=ey/det,dv=-dy/det;
        for(let row=top;row<=bottom;row++){
          let u=((left-x)*ey-(row-y)*ex)/det,v=((row-y)*dx-(left-x)*dy)/det;
          for(let index=row*width+left,end=row*width+right;index<=end;index++,u+=du,v+=dv){
            const t=1-u-v;
            if(t<0||u<0||v<0)continue;
            const z=t*p[a+2]+u*p[b+2]+v*p[c+2];
            if(z<=depth[index])continue;
            depth[index]=z;
            const key=t*p[a+3]+u*p[b+3]+v*p[c+3],glow=t*p[a+6]+u*p[b+6]+v*p[c+6];
            let brightness=.94,vessels=0;
            if(texture){
              const tx=Math.round(t*p[a+4]+u*p[b+4]+v*p[c+4]),ty=Math.round(t*p[a+5]+u*p[b+5]+v*p[c+5]);
              const at=4*(ty*size+tx);
              brightness=Math.min(1.13,.53+.0028*texture[at+1]);
              vessels=Math.max(0,texture[at+3]-128)/127;
            }
            const out=index*4;
            data[out]=(152+105*key+22*glow)*brightness*(1-.15*vessels);
            data[out+1]=(93+101*key+20*glow)*brightness*(1-.42*vessels);
            data[out+2]=(68+85*key+10*glow)*brightness*(1-.30*vessels);
            data[out+3]=255;
          }
        }
      }
      ctx.putImageData(frame,0,0);
    }
    return {draw,dispose(){map.onload=null;}};
  }
  return {create,brain};
})();
