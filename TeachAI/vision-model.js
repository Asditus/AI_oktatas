'use strict';
const VisionModel=(()=>{
  const digits=typeof module==='undefined'?Digits:require('./digits.js');
  const sample=digits.samples[1];
  const grey=sample.x.map(x=>Math.round(255*(1-x)));
  const hole=43,repair=10,row=5;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const initial=()=>({level:255,network:false,focused:false,fired:false,
    weights:[1,1,-1,1,1],column:0,found:false,partner:'',relu:true,cancelled:false,joined:false,
    weights2:[0,0],direction:'',rate:1,step:0,answer:'',block:0,scale:0,
    image:sample.x.slice(),drawing:false,repaired:false,tried:false});
  const signal=tick=>[2,1,[1,5,2,6,3,7,2,4][tick%8],1,2];
  const noisy=weights=>weights.some((w,i)=>w!==[1,1,0,1,1][i]);
  function edge(i,branch='A',relu=true){
    if(i%8===7)return 0;
    const d=grey[i+1]-grey[i];
    if(branch==='C')return Math.min(grey[i],grey[i+1]);
    return relu?Math.max(0,branch==='B'?-d:d):branch==='B'?-d:d;
  }
  const scores=Array.from({length:7},(_,i)=>edge(8*row+i));
  const best=scores.indexOf(Math.max(...scores));
  function map(i,s){
    if(!s.partner)return edge(i,'A',s.relu);
    return edge(i,'A',s.relu)+edge(i,s.partner,s.relu);
  }
  // Two training pairs: the hidden units respond (1,0) and (0,1).
  // Both targets are 1. The derivative of half squared error is prediction - target.
  function loss([a,b]){return ((1-a)**2+(1-b)**2)/2;}
  const rates=[.08,.65,2.1],directions=[[0,0],[1,1],[-1,-1]];
  function learn(s){
    s.previous=loss(s.weights2);
    s.weights2=s.weights2.map(w=>w-rates[s.rate]*(w-1));
    s.step++;
  }
  function infer(x){
    const dot=(w,input)=>input.reduce((sum,n,i)=>sum+n*w[i],w[input.length]);
    const hidden=digits.a.map(w=>Math.max(0,dot(w,x)));
    const logits=digits.b.map(w=>dot(w,hidden));
    const max=Math.max(...logits),exp=logits.map(n=>Math.exp(n-max));
    const total=exp.reduce((a,b)=>a+b,0);
    return {hidden,ranked:exp.map((p,i)=>[i,p/total]).sort((a,b)=>b[1]-a[1])};
  }
  // Centre the stroke bounding box and average 4x4 subpixels like the UCI representation.
  function normalise(canvas){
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
    for(let j=0;j<1024;j++)empty[(j>>7)*8+((j%32)>>2)]+=pixels[4*j+3]/4080;
    return empty;
  }
  const solved=(i,s)=>[s.level===0,s.focused,s.fired,!noisy(s.weights),s.found,s.joined,
    s.direction==='B'&&s.step>0&&loss(s.weights2)<s.previous&&loss(s.weights2)<1,s.tried&&s.repaired&&s.answer==='B',s.scale===2&&!!s.block][i];
  return {clamp,grey,hole,repair,row,sample,initial,signal,noisy,edge,scores,best,map,loss,rates,directions,learn,infer,normalise,solved};
})();
if(typeof module!=='undefined')module.exports=VisionModel;
