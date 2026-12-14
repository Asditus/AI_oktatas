'use strict';
const assert=require('node:assert/strict');
const {launch,lesson,local}=require('./lesson-driver.cjs');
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
async function check(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true});
 p.setDefaultTimeout(5000);
 if(local)await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 const stage=p.locator('#studio');
 for(const id of 'kep agy sejt suly el halok tanitas iras qwen'.split(' ')){
   await p.goto(lesson+'#diak/'+id);
   await p.locator('body[data-station='+id+']').waitFor();
   await p.locator('#reason summary').evaluate(el=>el.click());
   await p.evaluate(()=>scrollTo(0,0));
   const initial=await stage.boundingBox();
   await p.evaluate(()=>scrollTo(0,document.querySelector('#reason').offsetTop));
   const after=await stage.boundingBox();
   assert(Math.abs(initial.y-after.y)<=10,width+' '+id+' stage drift '+(initial.y-after.y));
   assert(after.y+after.height<=height-146,width+' '+id+' no space to read');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+id);
   assert.deepEqual(errors,[]);
 }
 await p.goto(lesson+'#diak/kep');
 await p.locator('body[data-station=kep]').waitFor();
 const rect=await stage.boundingBox();
 await swipe(p,rect.x+20,rect.y+rect.height*.65,0,-94);
 await p.waitForFunction(()=>scrollY>35);
 await p.goto(lesson+'#diak/iras');
 await p.locator('body[data-station=iras]').waitFor();
 const pad=p.locator('#ink');
 await pad.evaluate(c=>c.scrollIntoView({block:'end'}));
 const ink=await pad.boundingBox();
 assert(ink.y>=rect.y+rect.height-1,'pad covered');
 await swipe(p,ink.x+ink.width*.3,ink.y+ink.height*.25,ink.width*.35,ink.height*.55);
 await p.locator('[data-do=example]:enabled').waitFor();
 await p.locator('[data-do=example]').tap();
 await p.locator('#meterline').filter({hasText:'Címke 2'}).waitFor();
 await pad.evaluate(c=>c.scrollIntoView({block:'end'}));
 const sample=await pad.boundingBox();
 await p.touchscreen.tap(sample.x+sample.width*2.5/8,sample.y+sample.height*1.5/8);
 await p.locator('#meterline').filter({hasText:'tipp 2'}).waitFor();
 assert.deepEqual(errors,[]);
 await p.close();console.log(width+'px · pinned view, touch scroll, drawing and repair OK');
}
if(require.main===module)(async()=>{
 const b=await launch(process.argv.includes('--cpu'));
 try{for(const size of [[390,844],[320,568]])await check(b,...size);}
 finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
module.exports={swipe};
