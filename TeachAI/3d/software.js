'use strict';

// Offline fallback for machines without WebGL2. Use the same mesh vertices,
// camera, picking and state as the GPU. Flat light, z-buffer and no textures.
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
  return {create};
})();
