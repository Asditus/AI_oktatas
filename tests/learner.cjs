'use strict';

// A known solution, without reading, reasoning or group discussion. Separate
// time spent loading/navigating from actual gestures. Never infer pupil speed.
const {driver,launch}=require('./lesson-driver.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

async function run(){
  const browser=await launch();
  try{
    const d=await driver(browser,{width:390,height:844,student:true});
    const p=d.page,measurements=[];
    const weight=i=>p.locator('#digital-neuron [data-control="unitWeights-'+i+'"] .diagram-number');
    const dial=(key,dy=-22)=>()=>d.drag(d.pick(key),0,dy);
    const cmd=(key,v)=>()=>d.cmd(key,v);
    async function solve(id,steps){
      await d.go(id);
      const begin=performance.now();
      for(const perform of steps)await perform();
      await d.check(/Megoldva/);
      const elapsedMs=Math.round(performance.now()-begin);
      measurements.push({id,gestures:steps.length,elapsedMs});
      await p.reload();await d.wait(id);await d.check(/Megoldva/);
    }
    await solve('idegsejt',[...[0,1,2,4].map(i=>()=>d.contact(i)),cmd('answer',1)]);
    await solve('neuron',[
      ()=>d.drag(weight(1),0,-59),()=>d.drag(weight(2),0,-22),
      ()=>d.press(p.locator('#digital-neuron [data-control=inputs-2]')),
      cmd('predict',1),cmd('gate'),()=>d.drag(weight(1),0,-22),cmd('answer',2)
    ]);
    await solve('valogato',[dial('dial1'),dial('dial2'),cmd('capture'),cmd('blind',1)]);
    await solve('zaro',[cmd('answer',1),cmd('next'),cmd('answer',2),cmd('next'),cmd('answer',0)]);
    await d.check(/3\/3 elsőre/);
    await d.done();
    const results={kind:'known-answer replay, not human time',viewport:[390,844],measurements,
      gestures:measurements.reduce((v,row)=>v+row.gestures,0),elapsedMs:measurements.reduce((v,row)=>v+row.elapsedMs,0)};
    assert.equal(results.gestures,21);
    console.log(JSON.stringify(results));
    if(process.env.TEACHAI_LEARNER)await fs.writeFile(process.env.TEACHAI_LEARNER,JSON.stringify(results,null,2)+'\n');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
