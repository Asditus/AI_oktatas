'use strict';
// The projection and the phone use exactly the same raster and trained weights.
const VisionModel=(()=>{
  const digits=typeof module==='undefined'?Digits:require('./digits.js');
  const lab=typeof module==='undefined'?Lab:require('../shared/model.js');
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  // A single, continuous pen stroke. Coordinates are in pixel units.
  const side=12, radius=1.00;
  const curves=[
    [[2.55,3.95],[3.1,1.55],[9,1.5],[9,4.0]],
    [[9,4.0],[9,5.8],[5.65,7.7],[2.25,10.05]],
    [[2.25,10.05],[5.2,9.78],[7.8,10.25],[9.85,9.82]]
  ];
  const stroke=curves.flatMap((points,i)=>Array.from({length:48+(i===2?1:0)},(_,k)=>{
    const t=k/48,v=1-t;
    return [0,1].map(j=>points[0][j]*v**3+3*points[1][j]*v*v*t+3*points[2][j]*v*t*t+points[3][j]*t**3);
  }));
  function raster(points=stroke,width=radius){
    // Area coverage from 16 × 16 subpixels, then quantize to 8 bits.
    const subs=16,n=side*subs,ink=new Uint8Array(n*n);
    for(const [x,y] of points){
      for(let j=Math.floor((y-width)*subs);j<(y+width)*subs;j++){
        for(let i=Math.floor((x-width)*subs);i<(x+width)*subs;i++){
          if(((i+.5)/subs-x)**2+((j+.5)/subs-y)**2<width**2&&j>=0&&j<n&&i>=0&&i<n)ink[j*n+i]=1;
        }
      }
    }
    const a=Array(side*side).fill(0);
    ink.forEach((v,i)=>{if(v)a[Math.floor(i/(n*subs))*side+Math.floor(i%n/subs)]++;});
    return a.map(c=>Math.round(255*(1-c/(subs*subs))));
  }
  const grey=raster();
  const row=7;
  function initial(){
    const pixels=grey.slice();
    pixels[32]=pixels[89]=255;
    pixels[62]=0;
    return {pixels,level:null,pixel:null,history:[],grid:false,micro:0,fired:false,
      tick:0,weights:[1,1,-1,1,1],sensor:null,results:[],strokes:[]};
  }
  const errors=s=>s.pixels.reduce((n,v,i)=>n+(v!==grey[i]),0);
  function sample(s,i){s.pixel=i;s.level=s.pixels[i];}
  function paint(s,i){
    if(s.level===null||s.level===s.pixels[i])return;
    s.history.push([i,s.pixels[i]]);
    s.pixels[i]=s.level;
  }
  const signal=tick=>[2,1,[1,5,2,6,3,7,2,4][tick%8],1,2];
  const probes=[1,4,7];
  const outgoing=(weights,c)=>lab.reluNeuron(weights,[2,1,c,1,2]).output;
  const trials=weights=>probes.map(c=>outgoing(weights,c));
  const stable=weights=>weights.every((w,j)=>w===(j===2?0:1))&&trials(weights).every(v=>v===6);

  // The same pair of shared weights is applied at every horizontal position.
  // The unpaired last column cannot contribute an edge.
  const pair=(column,r=row)=>grey.slice(r*side+column,r*side+column+2);
  function edge(i,branch='A',relu=true){
    if(i%side===side-1)return 0;
    const d=(grey[i+1]-grey[i])*(branch==='B'?-1:1);
    return relu?Math.max(0,d):d;
  }
  const scores=Array.from({length:side-1},(_,i)=>edge(side*row+i));
  const best=scores.indexOf(Math.max(...scores));
  // One training example per detector. In each example only one input is 1,
  // the other is 0, and the target output is 1.
  function loss([a,b]){return ((1-a)**2+(1-b)**2)/2;}
  function descent(weights,rate=.5){return weights.map(w=>w-rate*(w-1));}
  const steps=[[.5,.5]];
  while(steps.length<3)steps.push(descent(steps.at(-1)));

  function infer(x){
    const dot=(w,input)=>input.reduce((sum,n,i)=>sum+n*w[i],w[input.length]);
    const hidden=digits.a.map(w=>Math.max(0,dot(w,x)));
    const logits=digits.b.map(w=>dot(w,hidden));
    const max=Math.max(...logits),exp=logits.map(n=>Math.exp(n-max));
    const total=exp.reduce((a,b)=>a+b,0);
    return {hidden,logits,ranked:exp.map((p,i)=>[i,p/total]).sort((a,b)=>b[1]-a[1])};
  }
  // Centre the stroke bounding box and average 4x4 subpixels like the UCI representation.
  function normalise(canvas,coverage){
    const n=canvas.width,ctx=canvas.getContext('2d');
    const data=ctx.getImageData(0,0,n,n).data;
    let l=n,t=n,r=-1,b=-1;
    for(let i=3;i<data.length;i+=4)if(data[i]>32){
      const x=(i>>2)%n,y=Math.floor((i>>2)/n);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }
    const empty=Array(64).fill(0);
    if(r<0)return empty;
    const small=document.createElement('canvas');small.width=small.height=32;
    const g=small.getContext('2d'),width=r-l+1,height=b-t+1,k=Math.min(31/height,26/width);
    g.drawImage(canvas,l,t,width,height,16-width*k/2,16-height*k/2,width*k,height*k);
    const pixels=g.getImageData(0,0,32,32).data;
    for(let j=0;j<1024;j++){
      const v=pixels[4*j+3]/255;
      empty[(j>>7)*8+((j%32)>>2)]+=v/16;
      if(coverage)coverage[j]=v;
    }
    return empty;
  }
  return {clamp,grey,raster,row,side,stroke,radius,initial,errors,sample,paint,signal,probes,outgoing,trials,stable,
    pair,edge,scores,best,loss,descent,steps,infer,normalise};
})();
if(typeof module!=='undefined')module.exports=VisionModel;
