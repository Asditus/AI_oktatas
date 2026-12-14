'use strict';
const assert=require('node:assert/strict');
const {launch,base,local}=require('./lesson-driver.cjs');
async function swipe(p,x,y,dx,dy){
 const c=await p.context().newCDPSession(p);
 const touch=(type,i)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+i*dx/10,y:y+i*dy/10}]});
 try{
   await touch('touchStart',0);
   for(let i=1;i<=10;i++)await touch('touchMove',i);
   // Lift after stopping, so Chromium does not suppress the next tap as a fling stop.
   await p.waitForTimeout(140);
   await touch('touchEnd',10);
 }finally{await c.detach();}
}
async function spread(p,locator,amount=1.6){
 const rect=await locator.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height*.5;
 const c=await p.context().newCDPSession(p);
 const touch=(type,i)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[-1,1].map((s,id)=>({
   x:x+s*(1+(amount-1)*i/8)*rect.width*.15,y,id
 }))});
 try{
   await touch('touchStart',0);
   for(let i=1;i<=8;i++)await touch('touchMove',i);
   await touch('touchEnd',8);
   await p.waitForTimeout(100);
 }finally{await c.detach();}
}
async function check(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(7500);
 if(local)await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 const stage=p.locator('#studio');
 const loc=q=>p.locator(q);
 async function fit(name){
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1&&scrollY===0),'overflow '+width+' '+name);
   assert((await stage.boundingBox()).height>=220,width+' '+name+' not enough room for the model');
   assert.deepEqual(errors,[]);
 }
 const phone=new URL('d/index.html',base);
 await p.goto(phone.href);
 await fit('welcome');
 await loc('#begin').tap();await fit('pixels');
 const board=loc('#board'),b=await board.boundingBox();
 await swipe(p,b.x+b.width*.2,b.y+b.height*.36,60,-45);
 assert.match(await board.getAttribute('style'),/rotateX\([1-9]/);
 assert.equal(await loc('#level').textContent(),'–');
 await spread(p,board);
 assert(+await board.getAttribute('data-zoom')>1.3);
 assert.equal(await loc('#errors').textContent(),'3');
 await loc('#straight').tap();await loc('#next').tap();
 await loc('body[data-depth="0"]').waitFor();await fit('brain');
 const brain=loc('#workshop');
 const r=await brain.boundingBox(),yaw=await brain.getAttribute('data-yaw');
 await swipe(p,r.x+r.width*.16,r.y+r.height*.46,85,0);
 assert.notEqual(await brain.getAttribute('data-yaw'),yaw);
 await spread(p,brain);await loc('body[data-depth="1"]').waitFor();
 await spread(p,brain);await loc('#biological-neuron[data-renderer]').waitFor();await fit('cell');
 await spread(p,stage,1.31);
 assert(+await loc('#biological-neuron').getAttribute('data-zoom')>1.15);
 await loc('#next').tap();
 const unit=loc('#digital-neuron');
 await unit.waitFor();await fit('digital');
 await spread(p,stage,1.45);
 assert(+await unit.getAttribute('data-zoom')>1.24);
 assert.equal(await loc('#value').textContent(),'–','pinching must not select a sensor');
 await loc('[data-diagram-camera=home]').tap();
 const sensor=loc('[data-control=inputs-2]');
 await sensor.tap();await loc('#more').tap();assert.equal(await loc('#value').textContent(),'0');
 await loc('#next').tap();await loc('#ink').waitFor();
 await fit('drawing');
 const ink=await loc('#ink').boundingBox();
 await swipe(p,ink.x+ink.width*.3,ink.y+ink.height*.25,ink.width*.35,ink.height*.55);
 await loc('[data-score][data-prob]').first().waitFor();
 await loc('#undo').tap();assert.equal(await loc('[data-prob]').count(),0);
 await fit('undo');
 await p.close();console.log(width+'px · touch, pinch, camera, ink and undo OK');
}
if(require.main===module)(async()=>{
 const b=await launch(process.argv.includes('--cpu'));
 try{for(const size of [[390,844],[320,568]])await check(b,...size);}
 finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
module.exports={swipe,spread};
