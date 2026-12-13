'use strict';

const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {scenes}=require('../TeachAI/content.js');
const base=process.env.TEACHAI_TEST_URL||pathToFileURL(path.resolve('.')+path.sep).href;
const lesson=new URL(base.startsWith('file:')?'TeachAI/index.html':'TeachAI/',base).href;
const local=base.startsWith('file:');
function launch(cpu=false){
  return chromium.launch({channel:process.env.CHANNEL||undefined,args:cpu?['--disable-webgl']:[]});
}
async function driver(browser,{width=1366,height=768,student=false,motion=false,dark=false,storage=true}={}){
  const touch=width<=820;
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,
    reducedMotion:motion?'no-preference':'reduce',colorScheme:dark?'dark':'light'});
  const errors=[];
  page.setDefaultTimeout(7500);
  page.on('pageerror',e=>errors.push(String(e.stack)));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,320));});
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url()+' '+r.failure()?.errorText);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  if(!storage)await page.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get:()=>{throw new Error('storage disabled');}}));
  if(local)await page.context().setOffline(true);
  const card=page.locator('.neuron-panel-text:not([inert])');
  const current=()=>page.locator('#classroom').getAttribute('data-scene');
  const visual=async()=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    assert.deepEqual(errors,[]);
  };
  const wait=async id=>{
    await page.locator('#classroom[data-scene="'+id+'"]').waitFor();
    await visual();
    assert.equal(await current(),id);
  };
  const go=async(id,prefix=student?'diak':'ora')=>{
    if(process.env.TEACHAI_TRACE)console.log('GO',width,id);
    await page.goto(lesson+'#'+prefix+'/'+id);
    await wait(id);
  };
  const press=async(target)=>{
    if(process.env.TEACHAI_TRACE)console.log('press',target.toString());
    if(touch)await target.tap();else await target.click();
  };
  const cmd=async(command,value)=>{
    const selector='[data-cmd="'+command+'"]'+(value===undefined?'':"[data-arg='"+JSON.stringify(value)+"']");
    await press(card.locator(selector).first());
  };
  const pick=key=>page.locator('#mechanism [data-pick="'+key+'"]:visible');
  const tap=key=>press(pick(key));
  const contact=i=>press(page.locator('[data-contact="'+i+'"]'));
  const check=async(pattern,target=card)=>{
    const message=(await target.innerText()).replace(/\s+/g,' ');
    assert.match(message,pattern);
  };
  const evidence=pattern=>check(pattern,page.locator('.evidence'));
  const shot=async label=>{
    await visual();
    if(!process.env.TEACHAI_PILOT_SHOTS)return;
    const dir=process.env.TEACHAI_PILOT_SHOTS;
    await fs.mkdir(dir,{recursive:true});
    await page.screenshot({path:path.join(dir,label+'.png'),animations:'disabled'});
  };
  async function drag(locator,dx,dy,steps=6){
    const bounds=await locator.boundingBox();assert(bounds,locator.toString());
    const x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
    if(touch){
      const session=await page.context().newCDPSession(page);
      const event=(type,px,py)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y:py}]});
      await event('touchStart',x,y);
      for(let j=1;j<=steps;j++)await event('touchMove',x+dx*j/steps,y+dy*j/steps);
      // Lift a resting finger. Lifting during a synthetic fling can suppress
      // the next independent tap in Chromium, unlike a finished dial turn.
      await page.waitForTimeout(140);
      await event('touchEnd',x+dx,y+dy);
      await session.detach();
      await page.waitForTimeout(240);
    }else{
      await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps});await page.mouse.up();
    }
    await visual();
  }
  async function biology(){
    await contact(2);await evidence(/-2 < 5/);await contact(2);
    await contact(0);await contact(1);await evidence(/5 ≥ 5/);
    await check(/Tartsd meg/);
    await contact(2);await evidence(/3 < 5/);await check(/gátlást is/);
    await contact(4);await check(/Mi változott/);
    await cmd('answer',0);await check(/bekapcsolva hagytad/);
    await cmd('answer',1);await check(/Megoldva/);
  }
  async function digital(){
    const dial=i=>page.locator('#digital-neuron [data-control="unitWeights-'+i+'"] .diagram-number');
    const activeC=page.locator('#digital-neuron [data-control="inputs-2"]');
    await drag(dial(1),0,-41);
    await drag(dial(2),0,-22);
    await drag(dial(4),0,-22);
    await evidence(/Összeg 6/);
    await press(activeC);await evidence(/Összeg 4/);
    await cmd('predict',0);await check(/Csak a C jel/);
    await cmd('predict',1);await evidence(/kimenet 8/);
    await cmd('gate');await visual();
    await evidence(/kimenet 0/);
    await drag(dial(1),0,-22);
    await evidence(/Összeg 2 .* kimenet 1/);
    await cmd('answer',2);await check(/Megoldva/);
  }
  async function sorter(){
    await tap('point1');await check(/A2 .* 3 ×/);
    await drag(pick('dial1'),0,-24);await drag(pick('dial2'),0,-23);
    await evidence(/6\/6/);
    await cmd('capture');await check(/Keress ellenpéldát/);
    await drag(pick('dial2'),0,-23);await check(/Két érvényes/);
    await cmd('blind',0);await check(/nincs \(2, 2\)/);
    await cmd('blind',1);await check(/Megoldva/);
    await cmd('belt');await visual();
    assert(await card.locator('h2').evaluate(h=>h.getBoundingClientRect().top>=document.querySelector('header').offsetHeight+
      (matchMedia('(max-width:820px)').matches?document.querySelector('.neuron-stage').offsetHeight:0)-1),
      'New task heading must be visible after changing models');
    await tap('sample1');await evidence(/Ú2 .* B .* helyes/);
    await tap('sensor');await evidence(/Ú2 .* A .* téves/);
    await shot('valogato-proba-'+width);
    await tap('sample0');await evidence(/Ú1 .* A .* helyes/);
    await cmd('belt');await visual();
    await check(/Két érvényes/);
    await press(page.locator('[data-camera=top]'));await visual();
    assert.equal(await page.locator('#mechanism').getAttribute('data-pitch'),'1.560');
    await press(page.locator('[data-camera=home]'));
  }
  async function exit(){
    await tap('input0');await evidence(/9.*0.*2/);
    await cmd('answer',0);await check(/változása/);
    await cmd('answer',1);await cmd('next');
    await evidence(/Ú1 .* A rekesz/);await tap('probe');await evidence(/Ú2 .* B rekesz/);
    await cmd('answer',2);await cmd('next');
    await tap('input1');await cmd('answer',0);
    await check(/3\/3 értelmezve .* 2\/3 elsőre/);
  }
  const done=async()=>{assert.deepEqual(errors,[]);await page.close();};
  return {page,card,errors,visual,current,go,wait,press,cmd,pick,tap,contact,check,evidence,shot,drag,biology,digital,sorter,exit,done};
}
module.exports={driver,launch,scenes,local,lesson,base};
