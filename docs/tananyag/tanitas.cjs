'use strict';
// node tanitas.cjs <directory containing optdigits.tra and optdigits.tes>
// The split and hyperparameters are fixed in advance. Evaluate the held-out set once.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(process.argv[2],file),'utf8').trim().split(/\r?\n/).map((line,i)=>{
  const a=line.split(',').map(Number),y=a.pop();
  assert(a.length===64&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=16)&&y>=0&&y<10);
  return {x:a.map(v=>v/16),y,id:i+1};
});
let seed=20261215;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const layer=(n,m)=>Array.from({length:m},()=>Array.from({length:n+1},(_,i)=>i===n?0:(rng()*2-1)*Math.sqrt(6/n)));
const a=layer(64,24),b=layer(24,10);
function dot(w,x){let s=w[x.length];for(let i=0;i<x.length;i++)s+=w[i]*x[i];return s;}
function run(x){
  const h=a.map(w=>Math.max(0,dot(w,x))),z=b.map(w=>dot(w,h));
  const top=Math.max(...z),p=z.map(s=>Math.exp(s-top)),sum=p.reduce((s,n)=>s+n,0);
  return {h,z,p:p.map(n=>n/sum),guess:z.indexOf(top)};
}
function accumulate(g,x,err){
  for(let i=0;i<x.length;i++)g[i]+=err*x[i];
  g[x.length]+=err;
}
const train=read('optdigits.tra');assert.equal(train.length,3823);
const zero=weights=>weights.map(row=>new Float64Array(row.length));
const ga=zero(a),gb=zero(b);
// Record three real batches without advancing the random number generator.
// The teaching replay contains no held-out examples or writable model.
const trace={batches:[]};
const rounded=n=>Number(n.toFixed(7));
function capture(batch){
  const samples=batch.map(({id,x,y})=>{
    const {h,z,p,guess}=run(x);
    const sample={id,x,y,p:rounded(p[y]),guess,confidence:rounded(p[guess])};
    if(!trace.inspect&&y===4&&p[y]>.01&&p[y]<.99&&h.includes(0)&&Math.max(...h)>.1){
      const indices=[h.indexOf(Math.max(...h)),h.indexOf(0)];
      trace.inspect={sample,indices,active:rounded(h[indices[0]]),silent:h[indices[1]],score:rounded(z[4])};
    }
    return sample;
  });
  assert(trace.inspect);
  const readWeights=()=>trace.inspect.indices.map(i=>rounded(b[4][i]));
  const record={samples,before:readWeights()};
  trace.batches.push(record);
  return ()=>{record.after=readWeights();};
}
for(let epoch=0;epoch<20;epoch++){
  for(let i=train.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));[train[i],train[j]]=[train[j],train[i]];
  }
  for(let start=0;start<train.length;start+=32){
    const batch=train.slice(start,start+32);
    const finish=epoch===0&&start>=320&&start<416?capture(batch):null;
    for(const {x,y} of batch){
      const {h,p}=run(x);
      p[y]-=1; // d(cross entropy) / d(logits)
      for(let j=0;j<10;j++)accumulate(gb[j],h,p[j]);
      for(let k=0;k<24;k++)if(h[k]>0){
        let e=0;
        for(let j=0;j<10;j++)e+=b[j][k]*p[j];
        accumulate(ga[k],x,e);
      }
    }
    for(const [w,g] of [[a,ga],[b,gb]])for(let j=0;j<w.length;j++){
      for(let k=0;k<w[j].length;k++)w[j][k]-=.15*g[j][k]/batch.length;
      g[j].fill(0);
    }
    finish?.();
  }
}
// Evaluate the same rounded parameters as those used by the classroom page.
for(const row of [...a,...b])for(let i=0;i<row.length;i++)row[i]=+row[i].toFixed(7);
const test=read('optdigits.tes');assert.equal(test.length,1797);
const cases=test.map(t=>({...t,...run(t.x)})),correct=cases.filter(t=>t.y===t.guess).length;
const chosen=[cases[0],cases.find(t=>t.y!==t.guess),...Array.from({length:10},(_,i)=>cases.find(t=>t.y===i&&t.guess===i&&t.id!==1))];
const samples=chosen.map(({id,x,y,guess})=>({id,x,y,guess}));
console.log({correct,total:test.length,rate:correct/test.length,train:train.filter(t=>run(t.x).guess===t.y).length,chosen:samples.map(t=>[t.id,t.y,t.guess])});
const file=path.join(__dirname,'../../TeachAI/digits.js');
const code=fs.readFileSync(file,'utf8');
const pattern=/const Digits=.*?;\n/;
assert(pattern.test(code));
fs.writeFileSync(file,code.replace(pattern,'const Digits='+JSON.stringify({a,b,correct,total:test.length,samples})+';\n'));

const header='// UCI Optical Recognition of Handwritten Digits, CC BY 4.0. See docs/sources.md.\n';
fs.writeFileSync(path.join(__dirname,'../../TeachAI/training-data.js'),
  header+'const TrainingData='+JSON.stringify(trace)+';\n'+
  "if(typeof module!=='undefined')module.exports=TrainingData;\n");
