'use strict';
// State and calculations for the entire lesson. No renderer or clock is needed
// to check the samples, success conditions or the two counterexamples.
const VisionModel=(()=>{
  const digits=typeof module==='undefined'?Digits:require('./digits.js');
  const lab=typeof module==='undefined'?Lab:require('../shared/model.js');
  const sample=digits.samples[1],repair=10;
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
  function raster(){
    // Area coverage from 16 × 16 subpixels, then quantize to 8 bits.
    const subs=16,n=side*subs,ink=new Uint8Array(n*n);
    for(const [x,y] of stroke){
      for(let j=Math.floor((y-radius)*subs);j<(y+radius)*subs;j++){
        for(let i=Math.floor((x-radius)*subs);i<(x+radius)*subs;i++){
          if(((i+.5)/subs-x)**2+((j+.5)/subs-y)**2<radius**2)ink[j*n+i]=1;
        }
      }
    }
    const a=Array(side*side).fill(0);
    ink.forEach((v,i)=>{if(v)a[Math.floor(i/(n*subs))*side+Math.floor(i%n/subs)]++;});
    return a.map(c=>Math.round(255*(1-c/(subs*subs))));
  }
  const grey=raster();
  const row=7,hole=side*row+5;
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
  const falling=scores.map((_,j)=>edge(side*row+j,'B'));
  // Test both sides of the actual stroke and a flat patch of paper.
  const examples=[falling.indexOf(Math.max(...falling)),best,0];
  function circuit(i,s){
    const a=edge(i,'A',s.relu),b=s.partner?edge(i,s.partner,s.relu):0;
    return {a,b,total:a+b};
  }
  function map(i,s){return circuit(i,s).total;}
  const atCircuit=s=>circuit(side*row+examples[s.test],s);
  const twoEdges=s=>s.partner==='B'&&s.relu&&examples.every(c=>{
    const [a,b]=pair(c);
    return map(side*row+c,s)===Math.abs(a-b);
  });

  // One training example per detector. In each example only one input is 1,
  // the other is 0, and the target output is 1.
  function loss([a,b]){return ((1-a)**2+(1-b)**2)/2;}
  const rates=[.08,.65,2.1],directions=[[0,0],[.5,.5],[-.5,-.5]];
  const start=()=>({weights2:[0,0],step:0,previous:null,path:[[0,0]],running:false});
  function learn(s){
    s.previous=loss(s.weights2);
    s.weights2=s.weights2.map(w=>w-rates[s.rate]*(w-1));
    s.path.push(s.weights2);
    s.step++;
  }
  // Raw top-four scores after the leading space in two recorded, greedy
  // Qwen2.5-0.5B-Instruct completions. No inference service is called.
  const sequences=[
    {input:[1,2,3,4],ranked:[[5,.919082759553432],[1,.04067084407928158],[2,.011459382446251623],[6,.009900712603193088]]},
    {input:[8,7,6,5,4],ranked:[[3,.8281901476008102],[7,.030004311978448647],[6,.027800839890324443],[5,.0269512547623037]]}
  ];
  function initial(){
    return {
      grid:false,level:255,pixel:null,copied:false,
      micro:0,part:'',fired:false,
      tick:0,weights:[1,1,-1,1,1],sensor:null,trial:0,
      column:0,checked:false,found:false,
      partner:'',relu:true,cancelled:false,test:0,observed:0,
      ...start(),mode:'manual',rate:1,direction:null,
      drawing:true,image:Array(64).fill(0),repaired:false,tried:false,answer:'',
      sequence:0,predictions:[null,null],block:0
    };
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
  function solved(id,s){
    switch(id){
      case 'kep':return s.grid&&s.level===grey[hole];
      case 'agy':return s.micro===2;
      case 'sejt':return s.fired;
      case 'suly':return s.sensor===2&&stable(s.weights)&&s.trial===probes.length;
      case 'el':return s.found&&s.column===best;
      case 'halok':return s.cancelled&&twoEdges(s)&&(s.observed&3)===3;
      case 'tanitas':return s.direction===1&&s.step>0&&loss(s.weights2)<s.previous&&loss(s.weights2)<.05;
      case 'iras':return s.tried&&s.repaired&&s.answer==='input'&&infer(s.image).ranked[0][0]===sample.y;
      case 'qwen':return s.predictions.every(n=>n!==null)&&s.answer==='context';
      default:return false;
    }
  }
  return {clamp,grey,hole,repair,row,sample,side,stroke,radius,initial,signal,probes,outgoing,trials,stable,
    pair,edge,scores,best,examples,circuit,atCircuit,twoEdges,map,loss,rates,directions,start,learn,
    sequences,infer,normalise,solved};
})();
if(typeof module!=='undefined')module.exports=VisionModel;
