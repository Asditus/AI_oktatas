'use strict';

// Wall-clock technical rehearsal. This measures application behaviour, never
// a student's reading speed. The default accelerated mode only checks the route.
const {driver,launch,scenes}=require('./lesson-driver.cjs');
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
const fs=require('node:fs');
const path=require('node:path');
const {runtimeHash}=require('./site.cjs');
const receipt=process.env.TEACHAI_RECEIPT;
const realtime=process.argv.includes('--realtime');
const minute=realtime?60000:0;
const record={mode:realtime?'realtime':'route',started:null,complete:false,events:[]};
function save(){
  if(!receipt)return;
  fs.mkdirSync(path.dirname(receipt),{recursive:true});
  fs.writeFileSync(receipt+'.tmp',JSON.stringify(record,null,2)+'\n');
  fs.renameSync(receipt+'.tmp',receipt);
}
async function run(){
  record.runtime=runtimeHash();record.source=process.env.TEACHAI_TEST_URL||'local offline';save();
  const browser=await launch();
  try{
    record.browser=browser.version();
    const teacher=await driver(browser,{width:1366,height:768,motion:true});
    const student=await driver(browser,{width:390,height:844,student:true,motion:true});
    const p=teacher.page;
    await teacher.go('indulas');
    await student.go('indulas');
    await teacher.press(p.locator('[data-clock]'));
    const start=performance.now();
    record.started=new Date().toISOString();
    const log=msg=>{
      const elapsedMs=Math.round(performance.now()-start);
      record.events.push({elapsedMs,msg});save();
      console.log(Math.round(elapsedMs/100)/10+' s · '+msg);
    };
    async function until(m){
      const target=start+m*minute;
      while(realtime&&performance.now()<target)await delay(Math.max(1,target-performance.now()));
      for(const d of [teacher,student])assert.deepEqual(d.errors,[]);
    }
    const step=async(i)=>{
      const s=scenes[i];
      await until(s.start);
      if(i){
        await teacher.press(p.locator('[data-nav="1"]'));
        await teacher.wait(s.id);
        await p.waitForFunction(()=>document.querySelector('[data-station="'+document.querySelector('#classroom').dataset.scene+'"]').getBoundingClientRect().top<=document.querySelector('header').offsetHeight+3);
      }
      if(s.task){
        await teacher.press(p.locator('#join'));
        await teacher.page.locator('dialog .join img').waitFor();
        await student.go(s.id);
        await teacher.press(p.locator('dialog form button'));
        await p.locator('dialog').waitFor({state:'hidden'});
      }
      await teacher.shot('S0'+i+'-'+s.id);
      assert.equal(await teacher.current(),s.id,'Presenter should stay on the same station when QR closes');
      log('S0'+i+' · '+s.id);
    };
    await step(0);
    await teacher.press(p.locator('.hero-toggle'));
    await p.locator('#brain-model').press('Enter');
    await p.locator('.neuron-panel:not([hidden])').waitFor();
    await teacher.press(p.locator('.neuron-close'));
    await teacher.press(p.locator('.hero-reset'));
    await step(1);
    await teacher.tap('sample0');await teacher.evidence(/téves/);
    await until(2.4);await teacher.tap('sample1');
    await until(2.9);await teacher.tap('sensor');await teacher.tap('sample0');
    await teacher.evidence(/helyes/);
    await until(3.35);await teacher.tap('sample1');
    await step(2);
    await teacher.tap('hand');
    await until(4.7);await teacher.tap('up');await teacher.tap('hand');await teacher.evidence(/nem vezet/);
    await until(5.5);await teacher.tap('motor');await teacher.tap('hand');await teacher.evidence(/nem kap/);
    await until(6.2);await teacher.cmd('none');await teacher.tap('hand');
    await step(3);
    await teacher.contact(0);await teacher.contact(1);
    await until(7.7);await student.biology();
    await until(8.7);await teacher.contact(2);await teacher.evidence(/3 < 5/);
    await until(9.4);await teacher.contact(4);
    await until(10.1);await student.page.reload();await student.wait('idegsejt');await student.check(/Megoldva/);
    await step(4);
    await teacher.digital();
    await until(12.4);await student.digital();
    await until(14.5);await teacher.cmd('gate');
    await step(5);
    await teacher.tap('point3');
    await until(16.7);await student.sorter();
    await until(18.9);await teacher.sorter();
    await until(20.3);await student.page.reload();await student.wait('valogato');await student.check(/Két érvényes/);
    await step(6);
    await teacher.cmd('predict',1);await teacher.press(teacher.pick('forward').and(p.locator('.sample')));
    await teacher.check(/0, -3 .* T = 1/);
    await until(22.7);await teacher.cmd('next-error');
    if(realtime){
      await teacher.press(teacher.card.locator('[data-play]'));
      await until(23.18);
      await teacher.press(teacher.card.locator('[data-play]'));
      assert.equal(await teacher.card.locator('[data-play]').getAttribute('aria-pressed'),'false');
      log('S06 · szünet · '+await p.locator('.evidence').innerText());
    }
    await until(23.3);await teacher.cmd('finish');
    await teacher.evidence(/19 teljes kör .* 46 javítás/);
    await until(24.1);await teacher.cmd('probe',1);await teacher.check(/rögzítve/);
    await step(7);
    await teacher.tap('dial2');
    await until(25.46);await teacher.cmd('switch');
    await teacher.press(teacher.pick('link').and(p.locator('.adjust')));await teacher.check(/4\/4 helyes/);
    for(let i=0;i<4;i++){await until(25.65+i*.23);await teacher.cmd('point',i);}
    await step(8);
    await until(27.15);await student.exit();
    await until(28.1);await teacher.exit();
    await until(29);await student.check(/3\/3 értelmezve/);
    log('Összegzés');
    await until(30);
    if(realtime){
      await p.waitForFunction(()=>document.querySelector('[data-clock]').textContent==='00:00');
      assert(performance.now()-start>=1800000);
      record.clock=await p.locator('[data-clock]').textContent();
    }
    log(realtime?'30 perces műszaki próba kész':'Gyorsított útvonalpróba kész');
    await teacher.done();await student.done();
  }finally{await browser.close();}
  assert.equal(runtimeHash(),record.runtime,'The site changed during rehearsal');
  record.complete=true;record.finished=new Date().toISOString();save();
}
run().catch(e=>{record.error=e.message;save();console.error(e);process.exitCode=1;});
