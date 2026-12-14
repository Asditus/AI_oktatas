'use strict';

const assert = require('node:assert/strict');
const model = require('../TeachAI/pilot-model.js');

function modelChecks() {
  const Session=require('../TeachAI/session.js');
  for (let mask=0; mask<32; mask++) {
    const active = [1,2,4,8,16].map(bit=>Boolean(mask & bit));
    const [a,b,c,d,e]=active.map(Number);
    assert.equal(model.synapses(active).fired,3*a+2*b-2*c+d+2*e>=5);
  }
  for(const [a,b] of [[1,4],[4,1]]){
    const s=model.initial().idegsejt;
    for(const i of [0,a,2,b])model.stimulate(s,i);
    assert.equal(s.phase,3);
    assert.equal(model.synapses(s.active).sum,5);
  }
  const missing=model.initial().idegsejt;
  for(const i of [0,1,1,2,4])model.stimulate(missing,i);
  assert.equal(missing.phase,1,'inhibition must preserve both original contacts');
  let history={};
  const store={getItem:k=>history[k],setItem:(k,v)=>history[k]=v};
  const a=Session.open('diak',store);
  const exit=a.data.zaro;
  for(const [cmd,expected] of [['input0',1],['input1',3],['inspect0',2],['inspect1',0]]){
    a.run('zaro','probe',cmd);
    assert.equal(exit.inspected,expected,'The first experiment controls zero-weight x₁ independently');
  }
  a.run('zaro','answer',1);a.run('zaro','next');
  for(const [id,output] of [['Ú1',0],['Ú2',1],['Ú1',0]]){
    const sample=model.newFruits[exit.inspected];
    assert.equal(sample?.id,id,'The frozen classifier must use the two unseen samples');
    assert.equal(model.unit(model.training.at(-1).parameters,sample.inputs).output,output);
    a.run('zaro','probe','probe');
  }
  a.run('zaro','answer',2);a.run('zaro','next');
  for(const [cmd,expected] of [['input0',[1,0]],['input1',[1,1]],['inspect0',[0,1]],['inspect1',[0,0]]]){
    a.run('zaro','probe',cmd);
    assert.deepEqual(model.corners[exit.inspected].inputs,expected,'XOR '+cmd+' must change the matching input');
  }
  for(const i of [0,1,2,4])a.run('idegsejt','contact',i);
  a.run('idegsejt','answer',1);
  assert(Session.complete('idegsejt',a.data.idegsejt));
  assert.deepEqual(Session.open('diak',store).data,a.data);
  assert.deepEqual(Session.open('ora',store).data,model.initial());
  const n=a.data.neuron;
  a.run('neuron','weight',[1,2]);a.run('neuron','weight',[2,1]);a.run('neuron','weight',[4,1]);
  assert.deepEqual(n.measured,[1]);
  a.run('neuron','input',0);
  assert.deepEqual(n.measured,[1,0]);
  a.run('neuron','weight',[4,-1]);assert.deepEqual(n.measured,[]);
  a.run('neuron','weight',[4,1]);a.run('neuron','input',1);a.run('neuron','predict',1);
  assert.equal(model.digital(n).result.output,8);
  a.run('neuron','gate');a.run('neuron','weight',[1,1]);
  assert.equal(model.digital(n).result.output,1);
  assert.equal(model.digital(n).result.score,0);
  a.run('neuron','answer',2);
  assert(Session.complete('neuron',n));
  assert.deepEqual(Session.open('diak',store).data,a.data);
  a.run('neuron','weight',[1,-1]);
  assert.equal(Session.complete('neuron',n),false,'Turning off the robot must remove its success state');
  a.run('neuron','weight',[1,1]);
  a.run('neuron','answer',2);
  assert(Session.complete('neuron',n));
  a.run('neuron','gate');a.run('neuron','weight',[2,-1]);
  assert.equal(Session.complete('neuron',n),false,'A new set of weights needs new evidence');
  assert.equal(n.prediction,null);
  assert.equal(n.c,1);
  assert.deepEqual(n.measured,[]);
  assert.deepEqual(Session.open('diak',store).data,a.data);
  const blocked=Session.open('diak',{getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}});
  blocked.run('idegsejt','contact',0);assert.equal(blocked.persistent,false);
  assert.equal(blocked.data.idegsejt.active[0],true);
  const readout=Session.open('diak',{getItem(){return '{"idegsejt":"<img>"}'}});
  assert.deepEqual(readout.data,model.initial());
  const partial=Session.open('diak',{getItem(){return JSON.stringify({
    idegsejt:[['contact',0],null,['contact',10],['contact',1]],zaro:[['answer','<img>']]});}});
  assert.equal(partial.data.idegsejt.phase,1,'Ignore corrupt entries while retaining valid actions');
  assert.deepEqual(partial.data.zaro,model.initial().zaro);
  const unit = model.startUnit();
  assert.equal(model.unit(unit,[2,1]).output,0);
  assert.deepEqual(model.unit({...unit,weights:[1,0]},[2,1]),{terms:[2,0],sum:2,score:0,output:1});
  assert.equal(model.classify(model.startRobot()).correct,4);
  const threshold4 = {weights:[1,1],threshold:4}, threshold5 = {...threshold4,threshold:5};
  const c=a.data.valogato;
  assert.equal(a.run('valogato','belt'),false,'Only a saved classifier can drive the machine');
  a.run('valogato','tune',[1,1]);a.run('valogato','tune',[2,1]);
  a.run('valogato','capture');a.run('valogato','tune',[2,1]);
  a.run('valogato','tune',[2,1]); // leave the live board on a third, imperfect setting
  assert.equal(a.run('valogato','belt'),true);
  a.run('valogato','sample',1);
  assert.deepEqual(model.conveyor(c).parameters,threshold4);
  assert.equal(model.conveyor(c).output,1);
  a.run('valogato','sensor');
  assert.deepEqual(model.conveyor(c).parameters,threshold5);
  assert.equal(model.conveyor(c).output,0);
  assert.equal(model.conveyor(c).sample.id,'Ú2');
  assert.deepEqual(Session.open('diak',store).data,a.data);
  a.run('valogato','belt');
  assert.equal(c.parameters.threshold,6,'Testing a stored rule must leave the board intact');
  a.run('valogato','reset');
  assert.equal(c.belt,false);
  assert.deepEqual(a.data.valogato,model.initial().valogato);
  assert.equal(model.classify(threshold4).correct,6);
  assert.equal(model.classify(threshold5).correct,6);
  assert.equal(model.classify(threshold4,model.newFruits).correct,2);
  assert.equal(model.classify(threshold5,model.newFruits).correct,1);
  assert.deepEqual(model.boundary({weights:[1,0],threshold:3},0,4),[[3,0],[3,4]]);
  assert.deepEqual(model.boundary({weights:[0,1],threshold:3},0,4),[[0,3],[4,3]]);
  assert.deepEqual(model.boundary({weights:[0,0],threshold:0},0,4),[]);
  assert.deepEqual(model.boundary({weights:[1,1],threshold:8},0,4),[[4,4]]);
  assert.deepEqual(model.boundary({weights:[1,1],threshold:10},0,4),[]);
  assert(model.classify({weights:[0,0],threshold:0}).rows.every(row=>row.output===1));
  assert(model.classify({weights:[0,0],threshold:1}).rows.every(row=>row.output===0));
  const first = model.trainStep(model.startTraining());
  assert.deepEqual(first.parameters,{weights:[0,-3],threshold:1});
  assert.equal(first.last.error,-1);
  const trained = model.trainAll(first);
  assert.deepEqual(trained,model.trainAll(model.startTraining()));
  assert.deepEqual(trained.parameters,{weights:[3,3],threshold:10});
  assert.equal(trained.updates,46);
  assert.equal(trained.epochs,19);
  assert(trained.done && !trained.capped);
  assert.equal(model.classify(trained.parameters).correct,6);
  assert.equal(model.trainStep(trained),trained);
  for (const {inputs,target} of model.corners) assert.equal(model.xor(inputs).output,target);
  let solutions=0,best=0;
  const predictions=new Set();
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=-12;k<=12;k++){
    const p={weights:[i,j],threshold:k};
    const count=model.classify(p).correct;
    if(count===6){
      solutions++;
      const s=model.initial().valogato;
      s.parameters=p;model.capture(s);assert.deepEqual(s.first,p);
      assert(i&&j,'both sensors necessary');
      assert.equal(model.unit(p,[3,3]).output,1,'Original probe cannot separate the successful rules');
      predictions.add(model.unit(p,model.newFruits[1].inputs).output);
    }
    best=Math.max(best,model.classify(p,model.corners).correct);
    const line=model.boundary(p,0,4);
    assert(line.length<=2);
    for(const [x,y] of line)assert(Math.abs(i*x+j*y-k)<1e-8);
  }
  assert.equal(best,3);
  assert.equal(solutions,17);
  assert.deepEqual([...predictions].sort(),[0,1],'Ú2 must distinguish perfect rules');
  assert.equal(model.training.length,115);
  assert.equal(model.training.at(-1).done,true);
  const seventh=model.training[7].last;
  assert.equal(model.classify(seventh.before).correct,3);
  assert.equal(model.classify(seventh.after).correct,2);
  console.log('TeachAI · 32 contact sets, 2025 parameter triples, '+solutions+' perfect classifiers, 114 training steps');
}

async function browserChecks() {
  const {driver,launch,scenes,local,lesson,base}=require('./lesson-driver.cjs');
  const jsQR=require('jsqr');
  const {publicUrl}=require('../TeachAI/content.js');
  const browser=await launch();
  try{
    const t=await driver(browser);
    const p=t.page;
    await p.goto(new URL('lesson.html#ora/indulas',base).href);
    await t.wait('indulas');
    await p.locator('#brain-model[data-textures=ready]').waitFor();
    assert.equal(new URL(p.url()).pathname,new URL(lesson).pathname);
    await t.press(p.locator('.hero-toggle'));
    await p.locator('#brain-model').press('Enter');
    await t.check(/közvetlen kapcsolat/,p.locator('.neuron-panel'));
    await t.press(p.locator('.neuron-close'));await t.press(p.locator('.hero-reset'));
    await t.press(p.locator('.hero-toggle'));
    for(const s of scenes){
      await t.go(s.id);
      if(s.task||s.id==='indulas'){
        await t.press(p.locator('#join'));
        const url=publicUrl+'#diak/'+s.id;
        assert.equal(await p.locator('dialog .join').getAttribute('href'),url);
        // Decode the actual rasterized SVG, not just its advertised hyperlink.
        await p.locator('dialog img').evaluate(img=>img.decode());
        const qr=await p.locator('dialog img').screenshot();
        const pixels=await p.evaluate(async data=>{
          const img=new Image();img.src='data:image/png;base64,'+data;
          await img.decode();const c=document.createElement('canvas');c.width=c.height=320;
          const ctx=c.getContext('2d');ctx.drawImage(img,0,0,320,320);
          return Array.from(ctx.getImageData(0,0,320,320).data);
        },qr.toString('base64'));
        assert.equal(jsQR(Uint8ClampedArray.from(pixels),320,320)?.data,url);
        await p.keyboard.press('Escape');
        await t.wait(s.id);
      }
      await t.shot(s.id);
      if(s.id==='robot'){
        await t.tap('sample0');await t.evidence(/téves/);await t.tap('sample1');
        await t.tap('sensor');await t.tap('sample0');await t.evidence(/helyes/);
      }
      if(s.id==='reflex'){
        await t.tap('hand');await t.evidence(/izom és agy/);
        await t.tap('up');await t.tap('hand');await t.evidence(/nem vezet/);
        await t.tap('motor');await t.tap('hand');await t.evidence(/nem kap/);
        await t.shot('reflex-blokkolt');
      }
      if(s.id==='idegsejt'){
        await t.biology();await t.shot('idegsejt-jel');
        await p.locator('[data-reset=idegsejt]').click();await t.evidence(/0 < 5/);
        await p.locator('.neuron-geometry').press('1');await t.evidence(/3 < 5/);
      }
      if(s.id==='neuron'){
        await t.digital();await t.shot('neuron-kapu');
        await t.cmd('gate');await t.evidence(/kimenet 8/);
      }
      if(s.id==='valogato'){
        await t.sorter();await t.shot('valogato-ket-szabaly');
        await t.press(t.card.locator('[data-reset=valogato]'));
        await t.cmd('tune',[0,-1]);await t.check(/Állandó kimenet/);
        for(let i=0;i<3;i++)await t.cmd('tune',[2,-1]);
        await t.check(/0 ≥ 0 .* B/);
        await t.cmd('tune',[1,1]);
        await t.evidence(/0 és 1/);
      }
      if(s.id==='tanulas'){
        await t.cmd('forward');await t.check(/0, -3 .* T = 1/);
        await t.cmd('back');await t.evidence(/0 javítás/);
        const play=t.card.locator('[data-play]');
        await t.press(play);
        await p.locator('.evidence').filter({hasText:/2 javítás/}).waitFor();
        await t.press(play);
        assert.equal(await play.getAttribute('aria-pressed'),'false');
        const paused=await t.card.innerText();
        await p.waitForTimeout(1200);
        assert.equal(await t.card.innerText(),paused,'Pausing must freeze the example and weights');
        await t.press(play);
        await t.go('halozat');await t.go('tanulas');
        assert.equal(await play.getAttribute('aria-pressed'),'false','Leaving the station pauses training');
        await t.cmd('finish');await t.evidence(/19 teljes kör .* 46 javítás/);
        await t.cmd('probe',1);await t.check(/rögzítve/);
        await t.shot('tanulas-kesz');
      }
      if(s.id==='halozat'){
        await t.cmd('switch');await t.check(/3\/4 helyes/);
        await t.cmd('link');await t.check(/4\/4 helyes/);
        for(const [i,sample] of model.corners.entries()){
          await t.cmd('point',i);await t.evidence(new RegExp('kimenet '+sample.target+' .* cél '+sample.target));
        }
        await t.shot('halozat-kapuk');
      }
      if(s.id==='zaro')await t.exit();
    }
    await t.press(p.locator('#chapters'));
    await t.press(p.locator('dialog [data-go=idegsejt]'));
    await t.wait('idegsejt');await t.evidence(/3 < 5/);
    await t.press(p.locator('#tools'));await t.press(p.locator('[data-role-switch]'));
    await p.waitForSelector('body[data-role=diak]');await t.wait('idegsejt');await t.evidence(/0 < 5/);
    await t.done();
    for(const width of [390,320]){
      const d=await driver(browser,{width,height:width===320?568:844,student:true,dark:width===320});
      const q=d.page;
      await q.goto(new URL('TeachAI/pilot.html#diak',base).href);
      await d.wait('indulas');
      assert.equal(await q.locator('[data-station]').count(),5);
      await d.go('valogato');await d.cmd('hint');await d.check(/A2 és B2/);
      await d.sorter();
      await q.reload();await d.wait('valogato');await d.check(/Megoldva/);
      await d.go('idegsejt');await d.biology();
      await d.go('neuron');await d.digital();
      await d.go('zaro');await d.exit();
      await q.reload();await d.wait('zaro');await d.check(/2\/3 elsőre/);
      assert.equal(await q.evaluate(()=>localStorage.getItem('TeachAI.modules.1')),null);
      await d.done();console.log('TeachAI · touch '+width+'px');
    }
    const blocked=await driver(browser,{width:390,height:844,storage:false,student:true});
    await blocked.go('idegsejt');await blocked.biology();await blocked.done();
    const legacy=await driver(browser);
    await legacy.page.goto(new URL('index.html#modul/jel-utja',base).href);
    await legacy.page.locator('#biological-neuron[data-renderer]').waitFor();
    assert(legacy.page.url().includes('LearnAI/'));
    await legacy.done();
    console.log('TeachAI · nine stations, role isolation, five decoded QR codes and legacy links');
  }finally{await browser.close();}
}

module.exports = {modelChecks,browserChecks};

if (require.main===module) {
  modelChecks();
  console.log('Pilot model checks passed');
  if (process.argv.includes('--browser')) browserChecks().catch(error=>{console.error(error);process.exitCode=1;});
}
