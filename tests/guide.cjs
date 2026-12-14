'use strict';
const assert=require('node:assert/strict');
const {base,local,launch}=require('./lesson-driver.cjs');
const {chapters,games}=require('../TeachAI/lesson-data.js');
const ids=chapters.map(c=>c.id);
(async()=>{
 const browser=await launch();
 try{
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
   page.setDefaultTimeout(7500);
   if(local)await page.context().setOffline(true);
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
   for(const [path,role,id] of [
     ['index.html','ora','kep'],['TeachAI/index.html','ora','kep'],['d/index.html','diak','kep'],
     ['lesson.html#diak/iras','diak','iras'],['TeachAI/index.html#ora/valogato','ora','kep']
   ]){
     await page.goto(new URL(path,base).href);
     await page.locator('body[data-role="'+role+'"][data-station="'+id+'"]').waitFor();
     assert.equal(await page.locator('#clock').isVisible(),role==='ora');
     assert.equal(await page.locator('#join').isVisible(),role==='ora');
     assert(!page.url().includes('pilot.html'));
   }
   await page.goto(new URL('index.html#modul/jel-utja',base).href);
   await page.locator('#biological-neuron[data-renderer]').waitFor();
   assert(page.url().includes('/LearnAI/'));
   for(const id of ids){
     await page.goto(new URL('TeachAI/index.html#ora/'+id,base).href);
     await page.locator('body[data-station="'+id+'"]').waitFor();
     await page.locator('#guide').tap();
     assert((await page.locator('#panel p').first().textContent()).length>40);
     assert.equal(await page.locator('#panel a').getAttribute('href'),'../docs/tananyag/oramenet.md');
     await page.keyboard.press('Escape');
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'guide '+id);
   }
   await page.locator('#menu').tap();
   await page.locator('.jump.last').tap();
   await page.locator('#ink').waitFor();
   await page.keyboard.press('Home');
   await page.locator('body[data-frame=belepes]').waitFor();
   await page.keyboard.press('r');
   await page.locator('#ink').waitFor();
   await page.keyboard.press('Space');
   assert.equal(await page.locator('body').getAttribute('data-frame'),'rajz');
   for(const game of games){
     await page.goto(new URL('TeachAI/index.html#diak/'+game.id,base).href);
     await page.locator('body[data-role=diak][data-station='+game.id+']').waitFor();
     assert(page.url().includes('/d/'));
   }
   if(local&&process.env.TEACHAI_TEST_URL){
     await page.goto(new URL('START.html',base).href);
     assert.equal(await page.locator('figure').count(),7);
     await page.locator('nav a').first().click();
     await page.locator('body[data-station=kep][data-role=ora]').waitFor();
   }
   assert.deepEqual(errors,[]);
   console.log('TeachAI · short links, book, guide and seven chapters, drawing shortcut and phone links OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
