'use strict';

// Portable checks use real links, keyboard controls and taps. No Chromium
// protocol, synthetic mouse drags or access to the page's internal app state.
const assert=require('node:assert/strict');
const {driver,launch,scenes,local,base}=require('./lesson-driver.cjs');

async function presenter(browser){
  const teacher=await driver(browser);
  const p=teacher.page;
  await teacher.go('indulas');
  const clock=p.locator('[data-clock]');
  await clock.press('Enter');
  await p.waitForFunction(()=>document.querySelector('[data-clock]').textContent.startsWith('29:'));
  await clock.press('Space');
  const frozen=await clock.innerText();
  await p.locator('#chapters').press('Enter');
  const selector=p.locator('dialog nav a');
  assert.equal(await selector.count(),scenes.length);
  await p.keyboard.press('Escape');
  assert(await p.locator('#chapters').evaluate(b=>b===document.activeElement));
  await p.keyboard.press('ArrowRight');await teacher.wait('robot');
  await p.locator('#mechanism canvas').press('ArrowRight');
  await teacher.wait('robot');
  await p.locator('#chapters').press('Enter');
  await p.locator('dialog [data-go="tanulas"]').press('Enter');
  await teacher.wait('tanulas');
  await teacher.card.locator('[data-play]').press('Enter');
  await p.locator('.evidence').filter({hasText:/1 javítás/}).waitFor();
  await p.locator('#tools').press('Enter');
  assert.equal(await teacher.card.locator('[data-play]').getAttribute('aria-pressed'),'false');
  await p.waitForTimeout(1150);
  assert.equal(await clock.innerText(),frozen,'Timer stays paused during experiments');
  await p.locator('dialog [data-clock-reset]').press('Enter');
  assert.equal(await clock.innerText(),'30:00');
  await p.locator('#tools').press('Enter');
  const theme=await p.locator('html').getAttribute('data-theme');
  await p.locator('dialog [data-theme-toggle]').press('Enter');
  await teacher.visual();
  assert.notEqual(await p.locator('html').getAttribute('data-theme'),theme);
  await p.locator('#chapters').press('Enter');
  await p.locator('dialog [data-go="idegsejt"]').press('Enter');
  await teacher.wait('idegsejt');
  const cell=p.locator('.neuron-geometry');
  for(const key of ['1','2','3','5'])await cell.press(key);
  await teacher.evidence(/5 ≥ 5/);
  await teacher.card.locator('[data-cmd=answer][data-arg="1"]').press('Enter');
  await teacher.check(/Megoldva/);
  await teacher.done();
  console.log('TeachAI · presenter keyboard, dialog focus, timer pause/reset, training pause and theme');
}

async function pupils(browser){
  const first=await driver(browser,{width:390,height:844,student:true});
  const other=await driver(browser,{width:320,height:568,student:true,dark:true});
  const p=first.page;
  async function nextStation(id){
    const link=first.card.locator('[data-go="'+id+'"]');
    // WebKit's default auto-scroll may center the target behind the sticky
    // model. Scroll just enough to expose the link in the reading area.
    await link.evaluate(a=>a.scrollIntoView({block:'end',behavior:'instant'}));
    await first.visual();
    await first.press(link);
    await first.wait(id);
  }
  await p.goto(new URL('TeachAI/pilot.html#diak',base).href);
  await first.wait('indulas');
  await first.press(p.locator('#chapters'));
  assert.equal(await p.locator('dialog nav a').count(),5);
  await first.press(p.locator('dialog [data-go="idegsejt"]'));
  await first.wait('idegsejt');
  await other.go('idegsejt');
  await first.biology();
  await other.evidence(/0 < 5/);
  await other.contact(2);
  await other.evidence(/-2 < 5/);
  await first.check(/Megoldva/);
  await nextStation('neuron');
  // On a phone the same weights can be changed without precise dragging.
  const editor=p.locator('#digital-neuron .diagram-editor');
  for(const [index,count] of [[1,2],[2,1],[4,1]]){
    await editor.locator('select').selectOption('unitWeights-'+index);
    for(let i=0;i<count;i++)await first.press(editor.locator('[data-edit-step="1"]'));
  }
  await first.evidence(/Összeg 6/);
  await first.cmd('input',0);await first.evidence(/Összeg 4/);
  await first.cmd('predict',1);await first.evidence(/kimenet 8/);
  await first.cmd('gate');
  await first.cmd('weight',[1,1]);
  await first.cmd('answer',2);await first.check(/Megoldva/);
  await nextStation('valogato');
  await first.cmd('tune',[1,1]);await first.cmd('tune',[2,1]);await first.evidence(/6\/6/);
  await first.cmd('capture');await first.cmd('tune',[2,1]);await first.cmd('blind',1);
  await first.check(/Megoldva/);
  await first.cmd('belt');await first.tap('sample1');await first.evidence(/Ú2 .* B .* helyes/);
  await first.tap('sensor');await first.evidence(/Ú2 .* A .* téves/);
  await nextStation('zaro');
  await first.exit();
  await other.page.reload();await other.wait('idegsejt');await other.evidence(/-2 < 5/);
  await first.press(p.locator('#chapters'));
  assert.equal(await p.locator('dialog nav a').filter({hasText:'✓'}).count(),4);
  await first.done();await other.done();
  console.log('TeachAI · two independent pupils, four tasks via links, touch and alternate controls');
}
async function run(){
  const webkit=process.argv.includes('--webkit');
  const browser=webkit?await require('playwright').webkit.launch():await launch();
  try{
    console.log(webkit?'WebKit':'Chromium',browser.version());
    await presenter(browser);
    await pupils(browser);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
