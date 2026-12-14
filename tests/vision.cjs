'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const jsQR=require('jsqr');
const {base,local,launch}=require('./lesson-driver.cjs');
const M=require('../TeachAI/vision-model.js'),D=require('../TeachAI/digits.js');
const ids='kep agy sejt suly el halok tanitas iras qwen'.split(' ');
const times=[0,3,5,8,12,15,19,24,28,30];
const pageUrl=new URL('TeachAI/index.html',base).href;
function models(){
 assert.equal(M.grey[M.hole],0);assert.deepEqual(M.scores,[0,0,0,175,80,0,0]);
 const s=M.initial();
 assert.equal(M.noisy([1,1,0,1,1]),false);
 s.partner='B';
 for(let j=0;j<64;j++){
   s.relu=false;assert.equal(M.map(j,s),0);
   s.relu=true;assert.equal(M.map(j,s),j%8===7?0:Math.abs(M.grey[j+1]-M.grey[j]));
 }
 for(const rate of [0,1,2]){
   const t=M.initial();t.rate=rate;M.learn(t);
   assert.equal(M.loss(t.weights2)<1,rate!==2);
 }
 assert.equal(D.correct,1706);assert.equal(D.total,1797);
 for(const sample of D.samples)assert.equal(M.infer(sample.x).ranked[0][0],sample.guess);
 assert.equal(M.infer(s.image).ranked[0][0],1);
 s.image[M.repair]=1;assert.equal(M.infer(s.image).ranked[0][0],2);
 assert.equal([...D.a,...D.b].flat().length,1810);
}
async function walkthrough(browser,width,teacher){
 const role=teacher?'ora':'diak';
 const p=await browser.newPage({viewport:{width,height:width===320?568:width===390?844:800},hasTouch:!teacher,reducedMotion:width===320?'reduce':'no-preference'});
 p.setDefaultTimeout(7500);
 if(local)await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 const at=q=>p.locator(q),press=q=>teacher?at(q).click():at(q).tap();
 const action=(a,n)=>press('[data-do="'+a+'"]'+(n===undefined?'':'[data-n="'+n+'"]'));
 const solved=async()=>at('#result[data-done=true]').waitFor();
 const unsolved=async()=>assert.equal(await at('#result').getAttribute('data-done'),'false');
 const shots=process.env.TEACHAI_SHOTS;
 if(teacher)await p.clock.install();
 await p.goto(teacher?pageUrl+'#ora':new URL('d/index.html',base).href);
 for(const [k,id] of ids.entries()){
   await at('body[data-role="'+role+'"][data-station="'+id+'"]').waitFor();
   await p.waitForTimeout(120);
   const range=[times[k],times[k+1]].map(n=>String(n).padStart(2,'0')).join('–');
   assert((await at('#time').innerText()).includes(range));
   assert.equal(await at('#guide').isVisible(),teacher);
   assert.equal(await at('#join').isVisible(),teacher);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+id);
   await unsolved();
   if(id==='kep'){
     if(teacher){
       await press('#join');
       await at('#panel img').evaluate(img=>img.decode());
       const png=await at('#panel img').screenshot();
       const pixels=await p.evaluate(async data=>{
         const img=new Image();img.src='data:image/png;base64,'+data;
         await img.decode();const c=document.createElement('canvas');c.width=c.height=420;
         const g=c.getContext('2d');g.drawImage(img,0,0,420,420);return Array.from(g.getImageData(0,0,420,420).data);
       },png.toString('base64'));
       assert.equal(jsQR(Uint8ClampedArray.from(pixels),420,420)?.data,'https://asditus.github.io/AI_oktatas/d/');
       await p.keyboard.press('Escape');
       await press('#clock');await p.clock.fastForward(60000);
       assert.match(await at('#clock').innerText(),/^(28:59|29:00)$/);
       await press('#clock');
     }
     await action('light',1);await unsolved();
     if(teacher){
       await action('flat');
       const r=await at('.view').boundingBox(),u=Math.min(r.width/10.8,r.height/10.6);
       const x=r.x+r.width/2-u/2,y=r.y+r.height/2+u*1.5;
       await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+90,{steps:10});await p.mouse.up();
     }else await action('light',0);
   }
   if(id==='agy'){await press('.hero-toggle');await action('focus');}
   if(id==='sejt'){
     const tip='[data-contact="2"]';await press(tip);await unsolved();
     for(let j=0;j<6;j++)await press(tip);
   }
   if(id==='suly'){
     if(await at('.diagram-editor').isVisible()){
       await at('.diagram-editor select').selectOption('unitWeights-2');await press('[data-edit-step="1"]');
     }else await press('[data-step=unitWeights][data-index="2"][data-delta="1"]');
     assert.match(await at('#meterline').innerText(),/Ki\s+6/);
   }
   if(id==='el'){
     await action('check');await unsolved();await action('column',3);await action('check');
     assert.match(await at('#meterline').innerText(),/175/);
     if(teacher)await p.waitForTimeout(1600);
   }
   if(id==='halok'){
     await action('plug','C');await unsolved();
     if(!teacher){
       await at('.view').evaluate(el=>el.scrollIntoView({block:'center'}));const r=await at('.view').boundingBox();await p.touchscreen.tap(r.x+r.width*.29,r.y+r.height-38);
     }else await action('plug','B');
     await action('relu');await unsolved();assert.match(await at('#meterline').innerText(),/0 pozitív/);
     await action('relu');
   }
   if(id==='tanitas'){
     await action('lower');await action('choose');await action('direction',2);await unsolved();await action('direction',1);
     await action('rate',2);await action('learn');await unsolved();await action('again');
     await action('rate',1);await action('learn');
   }
   if(id==='iras'){
     assert(await at('[data-do=example]').isDisabled());
     await action('clear');await at('#ink').scrollIntoViewIfNeeded();
     const r=await at('#ink').boundingBox();
     await p.mouse.move(r.x+22,r.y+20);await p.mouse.down();await p.mouse.move(r.x+80,r.y+110,{steps:7});await p.mouse.up();
     assert.match(await at('#meterline').innerText(),/Saját rajz/);
     await action('example');assert.match(await at('#meterline').innerText(),/tipp 1/);
     await action('repair');assert.match(await at('#meterline').innerText(),/tipp 2/);
     await action('answer','A');await unsolved();await action('answer','B');
   }
   if(id==='qwen'){await action('zoom');await action('zoom');await action('block',24);}
   if(process.env.TEACHAI_TRACE)console.log(width,id,await at('#meterline').innerText());
   await solved();
   assert.deepEqual(errors,[]);
   if(shots&&teacher){
     await fs.mkdir(shots,{recursive:true});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(160);
     await p.screenshot({path:path.join(shots,'vision-'+id+'.png'),fullPage:true});
   }
   await press('#next');
 }
 assert.match(await at('#panel').innerText(),/9 \/ 9/);
 await p.keyboard.press('Escape');
 if(teacher){
   await press('#clock');await p.clock.fastForward(1800000);assert.equal(await at('#clock').innerText(),'00:00');
   await press('#tools');await press('#panel a[href^="#diak"]');await at('body[data-role=diak]').waitFor();await unsolved();
 }
 await press('#menu');await action('go',0);await at('body[data-station=kep]').waitFor();
 await press('#reset');await unsolved();assert.deepEqual(errors,[]);
 await p.close();console.log('TeachAI vision ·',role,width,'· 9/9');
}
(async()=>{
 models();const browser=await launch(process.argv.includes('--cpu'));
 try{for(const width of [1366,390,320])await walkthrough(browser,width,width===1366);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
