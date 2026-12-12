'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const model = require('./pilot-model.js');

function modelChecks() {
  for (let mask=0; mask<8; mask++) {
    const active = [1,2,4].map(bit=>Boolean(mask & bit));
    assert.equal(model.synapses(active).fired,mask===3);
  }
  const unit = model.startUnit();
  assert.equal(model.unit(unit,[2,1]).output,0);
  assert.deepEqual(model.unit({...unit,weights:[1,0]},[2,1]),{terms:[2,0],sum:2,score:0,output:1});
  assert.equal(model.classify(model.startRobot()).correct,4);
  const threshold4 = {weights:[1,1],threshold:4}, threshold5 = {...threshold4,threshold:5};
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
}

async function browserChecks() {
  const {chromium} = require('playwright');
  const {mkdir} = require('node:fs/promises');
  const shots = process.env.TEACHAI_PILOT_SHOTS;
  if (shots) await mkdir(shots,{recursive:true});
  const browser = await chromium.launch({channel:process.env.CHANNEL||undefined});
  const local = pathToFileURL(path.resolve('lesson.html')).href;
  const url = process.env.TEACHAI_TEST_URL ? new URL('lesson.html',process.env.TEACHAI_TEST_URL).href : local;
  const assertText = async (page,selector,pattern) => assert.match(await page.locator(selector).innerText(),pattern);
  const screenshot = (page,name) => shots ? page.screenshot({
    path:path.join(shots,name+'.png'),fullPage:true,animations:'disabled',
    style:'.pilot-nav,.pilot-reset,.pilot-mode-link{display:none!important}:focus-visible{outline:none!important}'
  }) : null;
  const open = async (page,route) => {
    await page.goto(url+route);
    await page.locator('.pilot-heading h1').waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow at '+route);
  };
  const choose = (page,question,option) => page.locator(`[data-question="${question}"][data-option="${option}"]`).click();
  const range = async (page,key,value) => {
    const input = page.locator('#control-'+key);
    await input.press('Home');
    const min = Number(await input.getAttribute('min'));
    for (let i=min; i<value; i++) await input.press('ArrowRight');
  };
  const errors = [];
  function watch(page) {
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{ if (response.status()>=400) errors.push(response.url()); });
    page.on('requestfailed',request=>errors.push(request.url()+' '+request.failure()?.errorText));
    page.setDefaultTimeout(7500);
  }
  try {
    const teacher = await browser.newPage({viewport:{width:1366,height:768}});
    watch(teacher);
    await open(teacher,'#ora/indulas');
    await teacher.waitForFunction(()=>document.querySelector('.pilot-share img')?.naturalWidth>0);
    await screenshot(teacher,'indulas');
    await teacher.getByRole('link',{name:'Következő →'}).click();
    await teacher.waitForURL(/#ora\/robot$/);
    await teacher.getByRole('heading',{name:'Két érzékelő, két rekesz'}).waitFor();
    await screenshot(teacher,'robot');
    const scenes = ['reflex','idegsejt','neuron','valogato','tanulas','halozat','zaro'];
    for (const id of scenes) {
      await teacher.locator('#pilot-jump').selectOption(id);
      await teacher.waitForSelector(`body[data-pilot-scene="${id}"]`);
      assert(await teacher.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
      if (id==='reflex') {
        await teacher.getByRole('button',{name:'A gerincvelő kapcsol'}).click();
        await assertText(teacher,'#pilot-reflex',/mozgató idegen/);
        await teacher.getByRole('button',{name:'Az agy is értesül'}).click();
        await screenshot(teacher,'reflex');
      }
      if (id==='idegsejt') {
        await screenshot(teacher,'idegsejt');
        await teacher.getByRole('button',{name:'Forgatható idegsejt'}).click();
        const bio = teacher.locator('#biological-neuron[data-renderer]');
        await bio.waitFor();
        await teacher.locator('.neuron-geometry').press('ArrowRight');
        await screenshot(teacher,'idegsejt-3d');
        await teacher.getByRole('button',{name:'Hatások jelábrája'}).click();
        assert(await bio.isHidden());
      }
      if (id==='neuron') await screenshot(teacher,'neuron');
      if (id==='valogato') await screenshot(teacher,'valogato');
      if (id==='tanulas') {
        await teacher.getByRole('button',{name:'Egy példa'}).click();
        await assertText(teacher,'#pilot-training-example',/Hibás jóslat/);
        await screenshot(teacher,'tanulas');
        await teacher.getByRole('button',{name:'Tanítás végéig'}).click();
        await assertText(teacher,'#pilot-training',/19 teljes kör · 46 frissítés · 6\/6/);
        await teacher.getByRole('button',{name:'Új minta · 2 / 2'}).click();
        await assertText(teacher,'#pilot-training-example',/B rekesz[\s\S]*Rögzítve: súlyok 3 és 3/);
      }
      if (id==='halozat') {
        await assertText(teacher,'#pilot-score',/2 \/ 4/);
        await teacher.getByRole('button',{name:'Kapcsolj össze három neuront!'}).click();
        await teacher.getByRole('button',{name:'Bemenet 11'}).click();
        await assertText(teacher,'#pilot-figure',/Pontosan az egyik[\s\S]*0 · A rekesz/);
        await screenshot(teacher,'halozat');
      }
      if (id==='zaro') await screenshot(teacher,'zaro');
    }

    const phone = await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    watch(phone);
    await open(phone,'#diak/idegsejt');
    assert.equal(await phone.locator('#pilot-bio-switch').count(),0);
    await choose(phone,0,0);
    await assertText(phone,'#feedback-0',/Próbáld újra/);
    await phone.getByRole('button',{name:'Erősítő 1 · +1'}).tap();
    await phone.getByRole('button',{name:'Erősítő 2 · +1'}).tap();
    await assertText(phone,'#pilot-score',/· Tüzel$/);
    await phone.getByRole('button',{name:'Gátló · −1'}).tap();
    await assertText(phone,'#pilot-score',/· Nem tüzel$/);
    await choose(phone,0,1);
    await assertText(phone,'#pilot-complete',/kész/);
    await phone.reload();
    await assertText(phone,'#pilot-complete',/kész/);
    await phone.getByRole('link',{name:'Következő →'}).click();
    await phone.waitForSelector('body[data-pilot-scene="neuron"]');
    await range(phone,'w2',0);
    await assertText(phone,'#pilot-score',/Kimenet: 1/);
    await choose(phone,0,2);
    await assertText(phone,'#pilot-complete',/kész/);
    await phone.getByRole('button',{name:'Újrakezdés'}).click();
    await assertText(phone,'#pilot-score',/Kimenet: 0/);
    await open(phone,'#diak/valogato');
    await assertText(phone,'#pilot-score',/4 \/ 6/);
    await range(phone,'w1',0);
    await assertText(phone,'#pilot-boundary',/Mindkét súly nulla/);
    await range(phone,'w1',1);
    await range(phone,'w2',1);
    await range(phone,'threshold',5);
    await assertText(phone,'#pilot-score',/6 \/ 6/);
    await phone.getByRole('button',{name:'Próba új gyümölcsökkel'}).click();
    await assertText(phone,'#pilot-new-fruits',/Ú2\s+2\s+2\s+B\s+A/);
    await range(phone,'threshold',4);
    await assertText(phone,'#pilot-new-fruits',/Ú2\s+2\s+2\s+B\s+B/);
    await screenshot(phone,'valogato-mobil');
    await open(phone,'#diak/zaro');
    await choose(phone,0,0);
    await choose(phone,1,1);
    await choose(phone,2,2);
    await assertText(phone,'#pilot-score',/3 \/ 3/);
    await phone.goBack();
    await phone.waitForSelector('body[data-pilot-scene="valogato"]');
    await assertText(phone,'#pilot-score',/6 \/ 6/);
    await open(phone,'#diak/nem-letezik');
    await phone.getByRole('link',{name:'Feladat A · Idegsejt'}).waitFor();

    const offline = await browser.newPage({offline:true,viewport:{width:1024,height:768}});
    watch(offline);
    if (new URL(url).protocol==='file:') {
      await offline.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type,...options) {
          return type==='webgl2' ? null : getContext.call(this,type,...options);
        };
      });
      await open(offline,'#ora/indulas');
      await offline.getByRole('link',{name:'Következő →'}).click();
      await offline.getByRole('heading',{name:'Két érzékelő, két rekesz'}).waitFor();
      await offline.locator('#pilot-jump').selectOption('idegsejt');
      await offline.getByRole('button',{name:'Forgatható idegsejt'}).click();
      await offline.locator('#biological-neuron[data-renderer="software"]').waitFor();
    }
    assert.deepEqual(errors,[]);
    const offlineResult = new URL(url).protocol==='file:' ? ', offline and 2D fallback' : '';
    console.log('Pilot passed · projector, 320px touch, deep links, reset, local reload'+offlineResult);
  } finally { await browser.close(); }
}

module.exports = {modelChecks,browserChecks};

if (require.main===module) {
  modelChecks();
  console.log('Pilot model checks passed');
  if (process.argv.includes('--browser')) browserChecks().catch(error=>{console.error(error);process.exitCode=1;});
}
