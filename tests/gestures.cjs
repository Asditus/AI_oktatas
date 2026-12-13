'use strict';

// Independent of the labelled alternatives in lesson-driver. Offsets are
// measured on the reference 1366×768 image. Fail if a label intercepts a hit.
const {driver,launch}=require('./lesson-driver.cjs');
const assert=require('node:assert/strict');
async function exercise(browser){
  const d=await driver(browser);
  const p=d.page, mechanism=p.locator('#mechanism');
  async function point(target,dx,dy){
    const box=await target.boundingBox();
    assert(box,'Visible landmark '+target);
    return [Math.round(box.x+box.width/2+dx),Math.round(box.y+box.height/2+dy)];
  }
  async function bare([x,y],receiver){
    const el=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button,input,select')?.outerHTML,[x,y]);
    assert(!el,'Hit intercepted by '+el);
    if(receiver)assert(await receiver.evaluate((c,[x,y])=>document.elementFromPoint(x,y)===c,[x,y]),'Canvas at '+x+', '+y);
  }
  async function hit(key,dx,dy,drag=0){
    const pos=await point(d.pick(key).first(),dx,dy);
    await bare(pos,mechanism.locator('canvas'));
    if(!drag)await p.mouse.click(...pos);
    else{
      await p.mouse.move(...pos);await p.mouse.down();
      await p.mouse.move(pos[0],pos[1]+drag,{steps:5});await p.mouse.up();
    }
    await d.visual();
    assert.equal(await mechanism.getAttribute('data-last-pick'),key,'3D hit at '+pos);
  }
  const station=async id=>{if(process.env.TEACHAI_TRACE)console.log(id);await d.go(id);};
  await station('indulas');
  if(await mechanism.getAttribute('data-renderer')==='cpu'){
    const canvas=mechanism.locator('canvas');
    const center=await point(canvas,0,0);
    await bare(center,canvas);await p.mouse.click(...center);await d.visual();
    await d.check(/Mutasd az agyat/,mechanism);
  }else{
    const brain=p.locator('#brain-model');
    await p.locator('#brain-model[data-textures=ready]').waitFor();
    await d.press(p.locator('.hero-toggle'));
    const [x,y]=await point(brain,0,0);
    for(const [dx,dy] of [[0,0],[12,0],[0,12],[-12,0],[0,-12],[24,18],[-24,-18]]){
      await bare([x+dx,y+dy],brain);
      await p.mouse.click(x+dx,y+dy);
      if(await p.locator('.neuron-panel').isVisible())break;
    }
    await d.check(/közvetlen kapcsolat/,p.locator('.neuron-panel'));
    await d.press(p.locator('.neuron-close'));
  }
  await station('robot');
  await hit('sample0',0,55);await d.evidence(/A2 .* téves/);
  await hit('sensor',0,32);await d.check(/színjel/);
  const yaw=()=>mechanism.getAttribute('data-yaw');
  const home=await yaw();
  await d.drag(mechanism.locator('canvas'),65,12);
  assert.notEqual(await yaw(),home);
  await d.press(p.locator('[data-camera=home]'));
  assert.equal(await yaw(),home);
  await station('reflex');
  await hit('hand',-31,34);await d.evidence(/izom és agy/);
  await hit('motor',-38,25);await d.check(/Egy ág most nem vezet/);
  await station('idegsejt');
  const face=p.locator('.neuron-geometry');
  const body=await point(face,-211,3);
  await bare(body,face);await p.mouse.click(...body);
  await d.check(/Sejttest|Sejtmag/i,p.locator('#biological-neuron .bio-label'));
  await face.press('1');await face.press('2');await d.evidence(/5 ≥ 5/);
  await station('neuron');
  const weight=p.locator('[data-control=unitWeights-2] .diagram-number');
  const [wx,wy]=await point(weight,23,0);
  await bare([wx,wy]);
  await p.mouse.move(wx,wy);await p.mouse.down();
  await p.mouse.move(wx,wy-22,{steps:4});await p.mouse.up();await d.visual();
  await d.evidence(/Összeg 3/);
  const input=await point(p.locator('#digital-neuron [data-control=inputs-2]'),-23,0);
  await bare(input);await p.mouse.click(...input);await d.evidence(/Összeg 1/);
  await station('valogato');
  // The starting vertical wall is one grid cell from the right edge.
  // An approximately one-cell movement must not skip several thresholds.
  await bare([518,283],mechanism.locator('canvas'));
  await p.mouse.move(518,283);await p.mouse.down();
  await p.mouse.move(428,263,{steps:8});await p.mouse.up();await d.visual();
  await d.evidence(/T = 2/);
  await d.press(d.card.locator('[data-reset=valogato]'));await d.visual();
  await hit('dial1',10,-46,-22);await d.evidence(/súlyok 1 és 1/);
  await hit('dial2',10,-46,-22);await d.evidence(/6\/6/);
  await station('tanulas');
  await hit('forward',0,100);await d.check(/0, -3 .* T = 1/);
  await hit('meter1',0,69);await d.check(/Szín súlya .* -3/);
  await station('halozat');
  await d.cmd('switch');await d.visual();
  await hit('link',33,-27);await d.check(/4\/4 helyes/);
  await station('zaro');
  await hit('input0',0,44);await d.evidence(/9.*0.*2/);
  await d.cmd('answer',1);await d.cmd('next');
  await d.cmd('answer',2);await d.cmd('next');
  await hit('input0',0,44);await d.evidence(/^10/);
  await hit('input1',0,44);await d.evidence(/^11/);
  await p.goBack();await d.wait('halozat');await d.check(/4\/4 helyes/);
  await p.goForward();await d.wait('zaro');await d.evidence(/^11/);
  await d.done();
  console.log('TeachAI · direct object gestures on all nine stations, camera, back/forward');
}
// Chromium delivers a few pointermove events before it cancels a vertical
// touch gesture. These must not change the view or tune the experiment.
async function scrollOrRotate(browser){
  for(const width of [320,390]){
    const d=await driver(browser,{width,height:width===320?568:844});
    const p=d.page,canvas=p.locator('#mechanism canvas');
    const state=()=>p.locator('#mechanism').evaluate(root=>({
      y:scrollY,yaw:root.dataset.yaw,pitch:root.dataset.pitch,scene:document.querySelector('#classroom').dataset.scene,
      evidence:document.querySelector('.evidence').innerText
    }));
    await d.go('robot');
    const home=await state();
    await d.drag(canvas,74,0,9);
    const turned=await state();
    assert.notEqual(turned.yaw,home.yaw,'Horizontal swipe should turn the instrument');
    assert.deepEqual({...turned,yaw:home.yaw},home);
    await d.drag(canvas,0,-66,9);
    const scrolled=await state();
    assert(scrolled.y>turned.y+24,'Vertical swipe should scroll the card');
    assert.deepEqual({...scrolled,y:turned.y},turned,'Scrolling must not tilt the model at '+width+'px');
    await d.drag(canvas,-42,0,8);
    const resumed=await state();
    assert.notEqual(resumed.yaw,scrolled.yaw,'Rotation still works after pointercancel');
    assert.equal(resumed.y,scrolled.y);
    await d.done();
  }
  console.log('TeachAI · vertical scroll and touch rotation isolated at 320px and 390px');
}
async function run(){
  const browser=await launch(process.argv.includes('--cpu'));
  try{await scrollOrRotate(browser);await exercise(browser);}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
