'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const jsQR=require('jsqr');
const {base,local,launch}=require('./lesson-driver.cjs');
const M=require('../TeachAI/vision-model.js'),D=require('../TeachAI/digits.js');
const lesson=require('../TeachAI/lesson-data.js');
const teacher=new URL('TeachAI/index.html',base).href;
const phone=new URL('d/index.html',base).href;
function models(){
 const s=M.initial();
 assert.equal(M.errors(s),3);
 assert.equal(s.pixels.length,144);
 const faults=s.pixels.map((v,i)=>v!==M.grey[i]?i:-1).filter(i=>i>=0);
 assert.deepEqual(faults.map(i=>M.grey[i]).sort(),[0,0,255]);
 M.sample(s,3);M.paint(s,4);assert.equal(M.errors(s),3);
 M.sample(s,M.grey.indexOf(98));M.paint(s,0);assert.equal(M.errors(s),4);
 M.sample(s,3);M.paint(s,0);
 for(const i of faults){
   M.sample(s,s.pixels.indexOf(M.grey[i]));M.paint(s,i);
 }
 assert.equal(M.errors(s),0);
 assert.deepEqual(s.pixels,M.grey);
 assert.deepEqual(M.trials(s.weights),[5,2,0]);
 assert.deepEqual(M.trials([1,1,0,1,1]),[6,6,6]);
 assert.equal(M.stable([1,1,0,1,1]),true);
 assert.equal(M.stable([0,1,0,1,2]),false);
 assert.deepEqual([0,3,7].map(c=>M.pair(c)),[[255,255],[234,84],[98,249]]);
 assert.deepEqual(M.scores,[0,0,0,0,0,0,98,151,6,0,0]);
 for(let j=0;j<M.grey.length;j++){
   assert.equal(M.edge(j,'A',false)+M.edge(j,'B',false),0);
   assert.equal(M.edge(j)+M.edge(j,'B'),j%12===11?0:Math.abs(M.grey[j+1]-M.grey[j]));
 }
 assert.equal(D.correct,1706);assert.equal(D.total,1797);
 for(const sample of D.samples)assert.equal(M.infer(sample.x).ranked[0][0],sample.guess);
 assert.equal([...D.a,...D.b].flat().length,1810);
}
models();
const trace=require('../TeachAI/training-data.js');
assert.equal(trace.batches.length,3);
for(const [i,batch] of trace.batches.entries()){
 assert.equal(batch.samples.length,32);
 if(i)assert.deepEqual(batch.before,trace.batches[i-1].after);
 for(const sample of batch.samples){
   assert.equal(sample.x.length,64);assert(sample.x.every(v=>v>=0&&v<=1));
   assert(Number.isFinite(sample.p)&&sample.p>=0&&sample.p<=1);
 }
}
assert.equal(trace.inspect.sample.y,4);
assert(trace.inspect.active>0&&trace.inspect.silent===0);
assert(trace.inspect.indices[0]!==trace.inspect.indices[1]);
assert(trace.inspect.sample.p>.01&&trace.inspect.sample.p<.99);
assert.deepEqual(lesson.chapters.map(c=>[c.id,c.minute]),[['kep',0],['rekesz',5],['agy',7],['suly',10],['halok',13],['tanitas',17],['iras',21]]);
assert.deepEqual(lesson.games.map(g=>g.id),['kep','agy','suly','iras']);
assert.deepEqual(lesson.frames.filter(f=>f.phone).map(f=>f.phone),['kep','agy','suly','iras']);
assert.equal(lesson.frames.at(-1).id,'rajz');
assert.equal(new Set(lesson.frames.map(f=>f.id)).size,lesson.frames.length);
assert.deepEqual(M.steps,[[.5,.5],[.75,.75],[.875,.875]]);
assert(M.loss(M.descent([.5,.5],2.1))>M.loss([.5,.5]));
assert(M.loss(M.descent([.5,.5],.08))<M.loss([.5,.5]));
async function start(browser,url,width,height,reduce=false){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});
 p.setDefaultTimeout(5800);
 if(local)await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 p.check=async()=>{assert.deepEqual(errors,[]);await p.close();};
 await p.goto(url);
 return p;
}
async function pixels(browser,width=390,height=844){
 const p=await start(browser,phone,width,height,width===320);
 const tap=q=>p.locator(q).tap();
 await p.waitForSelector('body[data-role=diak][data-station=kep]');
 assert.equal(await p.locator('#clock,#join').count(),0);
 await tap('#begin');
 const cell=i=>'[data-cell="'+i+'"]';
 const count=async n=>assert.equal(await p.locator('#errors').textContent(),String(n));
 const twice=async i=>{await tap(cell(i));await tap(cell(i));};
 assert.equal(await p.locator('[data-cell]').count(),144);
 await count(3);
 await tap('#compare');
 assert(await p.locator('#board').evaluate(el=>el.inert));
 assert.equal(await p.locator('#board .fault').count(),0);
 await tap('#compare');await count(3);
 await tap(cell(88));assert(await p.locator('#sample-ink').isVisible());
 await tap(cell(28));await twice(0);await count(4);
 await tap('#undo');await count(3);
 await twice(32);await twice(89);await count(1);
 await tap(cell(0));await twice(62);await count(0);
 await p.waitForSelector('body[data-solved=true]');
 await tap('#undo');await count(1);
 await tap('#next');await p.waitForSelector('body[data-station=agy]');
 await tap('#prev');await count(1);
 await p.check();
}
async function check(){
 const browser=await launch(process.argv.includes('--cpu'));
 try{
   if(process.argv.includes('--screen'))return await presentation(browser,Number(process.argv.at(-1))||undefined);
   await presentation(browser);
   await drawing(browser,true,1280,720);
   for(const [w,h] of [[390,844],[320,568]]){
     await pixels(browser,w,h);
     await drawing(browser,false,w,h);
     await neuron(browser,w,h);
   }
   console.log('TeachAI · 73 projector frames, QR, 4 phone experiments, live 64–24–10 inference and navigation OK');
 }finally{await browser.close();}
}
if(!process.argv.includes('--model'))check().catch(e=>{console.error(e);process.exitCode=1;});
async function drawing(browser,projector,width,height){
 const p=await start(browser,projector?teacher+'#ora/iras/rajz':phone+'#diak/iras',width,height);
 const ink=p.locator('#ink');await ink.waitFor();
 const rect=await ink.boundingBox();
 assert(rect.width>=Math.min(280,width*.83),'usable drawing pad '+JSON.stringify(rect));
 assert.equal(await p.locator('#next').isVisible(),false);
 const predictions=p.locator('[data-score]');
 assert.equal(await predictions.count(),projector?10:3);
 const blank=async()=>assert.equal(await p.locator('[data-score][data-prob]').count(),0);
 await blank();
 const drag=(x,y,n=1)=>p.mouse.move(rect.x+x*rect.width,rect.y+y*rect.height,{steps:n});
 await drag(.23,.18);await p.mouse.down();await drag(.76,.19,7);
 const scores=()=>p.locator('[data-prob]').evaluateAll(nodes=>nodes.map(el=>[+el.dataset.digit,+el.dataset.prob]));
 await p.waitForSelector('[data-prob]');
 const first=await scores();
 await drag(.39,.89,12);await p.mouse.up();
 await p.waitForTimeout(70);
 const final=await scores();
 assert.notDeepEqual(first,final,'the prediction changes during a stroke');
 const input=await p.locator('[data-ink]').evaluateAll(nodes=>nodes.map(el=>+el.dataset.ink));
 assert.equal(input.length,64);
 assert(input.some(v=>v>0&&v<1));
 const prediction=M.infer(input);
 assert.deepEqual(final,projector?prediction.ranked.slice().sort((a,b)=>a[0]-b[0]):prediction.ranked.slice(0,3));
 if(projector)assert.equal(await p.locator('[data-activation]').count(),24);
 assert((await p.locator('#clear').boundingBox()).y<height);
 await p.locator('#clear').click();
 await blank();
 assert.equal(await p.locator('[data-ink="0"]').count(),64);
 await p.check();
}
async function neuron(browser,width,height){
 const p=await start(browser,phone+'#diak/agy',width,height,width===320);
 const tap=q=>p.locator(q).tap();
 await tap('#closer');await p.waitForSelector('body[data-depth="1"]');
 await tap('#closer');await p.waitForSelector('body[data-depth="2"]');
 const c='[data-contact="2"]';await tap(c);
 assert.equal(await p.locator('#biological-neuron').getAttribute('data-phase'),'input');
 assert.match(await p.locator('.charge-trace .response').getAttribute('d'),/V/);
 assert.equal(await p.locator('.charge-trace circle').count(),0);
 for(let i=0;i<5;i++)await tap(c);
 await p.waitForSelector('#biological-neuron[data-fired]');
 assert.equal(await p.locator('.charge-trace circle').count(),1);
 await tap('#next');
 await p.waitForSelector('#digital-neuron');
 assert.equal(await p.locator('[data-control="multiplier-0"]').isVisible(),false);
 const lines=await p.locator('.trace-line').evaluateAll(nodes=>nodes.map(el=>
   new Set(el.getAttribute('d').slice(1).split('L').map(pair=>Number(pair.split(' ')[1]))).size));
 assert.deepEqual(lines.map(n=>n>1),[false,false,true,false,false]);
 await tap('[data-trace="0"]');assert.equal(await p.locator('[data-control="inputs-0"]').getAttribute('aria-pressed'),'true');
 await tap('[data-control="inputs-2"]');
 assert.equal(await p.locator('[data-trace="2"]').getAttribute('aria-pressed'),'true');
 assert.equal(await p.locator('#value').textContent(),'-1');
 for(const expected of [[5,2,0],[6,6,6]]){
   await tap('#test');await p.locator('#test:enabled').waitFor();
   assert.deepEqual(await p.locator('#results b').allTextContents(),expected.map(String));
   if(expected[0]===5)await tap('#more');
 }
 assert.equal(await p.locator('body').getAttribute('data-solved'),'true');
 assert.equal(await p.locator('#outgoing').textContent(),'6');
 await tap('#next');await p.waitForSelector('#ink');
 await p.check();
}
async function presentation(browser,limit=lesson.frames.length){
 const p=await start(browser,teacher,1280,720);
 await p.waitForSelector('body[data-frame=belepes]');
 const png=await p.locator('#special .qr img').screenshot();
 const qr=await p.evaluate(async data=>{
   const img=new Image();img.src='data:image/png;base64,'+data;
   await img.decode();const c=document.createElement('canvas');c.width=c.height=420;
   const g=c.getContext('2d');g.drawImage(img,0,0,420,420);return Array.from(g.getImageData(0,0,420,420).data);
 },png.toString('base64'));
 assert.equal(jsQR(Uint8ClampedArray.from(qr),420,420)?.data,'https://asditus.github.io/AI_oktatas/d/');
 await p.locator('#clock').click();
 await p.waitForFunction(()=>document.querySelector('#clock').textContent!=='30:00');
 await p.locator('#clock').click();
 await p.keyboard.press('q');await p.waitForSelector('dialog[open] .qr img');await p.keyboard.press('Escape');
 const shots=process.env.TEACHAI_SHOTS;
 const pictures={javitas:'kep',elteres:'rekesz',gyorsan:'agy',zaj:'suly',egyutt:'halok',volgy:'tanitas',tiz:'iras'};
 if(shots)await fs.mkdir(shots,{recursive:true});
 for(const [i,frame] of lesson.frames.slice(0,limit).entries()){
   const id=frame.id;
   if(i)await p.keyboard.press('Space');
   await p.waitForSelector('body[data-frame="'+id+'"]');
   assert.equal(await p.locator('#caption').textContent(),frame.title);
   assert.equal(await p.locator('body').getAttribute('data-station'),frame.chapter.id);
   assert.equal(await p.locator('#cue').evaluate(el=>el.querySelector('[data-game]')?.dataset.game),frame.phone);
   assert(await p.locator('#studio').evaluate(el=>el.clientHeight>200&&(el.querySelector('#special')?.childElementCount>0||!el.querySelector('#workshop').hidden)),'empty '+id);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight),'overflow '+id);
   if(id==='posta')assert.equal(await p.locator('.envelope').count(),12);
   if(id==='javitas')assert.equal(await p.locator('[data-gray]').count(),144);
   if(id==='belep'||id==='kilep'){
     const column=id==='belep'?3:7;
     await p.waitForSelector('#pairing[data-column="'+column+'"]');
     const values=await p.locator('#pairing').evaluate(el=>[+el.dataset.difference,+el.dataset.response]);
     assert.deepEqual(values,column===3?[-150,0]:[151,151]);
     assert.match(await p.locator('#special').textContent(),id==='belep'?/−150/:/151/);
   }
   if(id==='egyutt'){
     const slider=p.locator('#scan-input'),rect=await slider.boundingBox();
     await p.mouse.move(rect.x+rect.width*.12,rect.y+rect.height*.62);await p.mouse.down();
     await p.mouse.move(rect.x+rect.width*.64,rect.y+rect.height*.62,{steps:5});await p.mouse.up();
     assert.equal(await slider.getAttribute('aria-valuenow'),'8');
     assert.equal(await p.locator('#detectors').getAttribute('data-combined'),'151');
     await slider.focus();await p.keyboard.press('Home');
     assert.equal(await p.locator('#detectors').getAttribute('data-combined'),'0');
     await slider.blur();
   }
   if(id==='volgy'){
     await p.locator('.terrain-readout').waitFor();
     const weights=p.locator('.weight-pair input');
     await weights.nth(1).fill('1');
     assert.equal(await p.locator('.terrain-readout').getAttribute('data-loss'),'0');
     const surface=await p.locator('#workshop canvas').boundingBox();
     const spot=(x,y)=>[surface.x+x*surface.width,surface.y+y*surface.height];
     await p.mouse.move(...spot(.5,.53));await p.mouse.down();
     await p.mouse.move(...spot(.62,.54),{steps:6});await p.mouse.up();
     const selected=await weights.evaluateAll(els=>els.map(el=>Number(el.value)));
     assert(M.loss(selected)>0,'dragging the surface changes the two weights');
     assert.equal(+await p.locator('.terrain-readout').getAttribute('data-loss'),M.loss(selected));
   }
   if(id==='eredmeny')assert.match(await p.locator('#special').textContent(),/1\s?706/);
   if(pictures[id]&&shots){
     await p.waitForTimeout(id==='gyorsan'?1850:1100);
     await p.screenshot({path:path.join(shots,'vision-'+pictures[id]+'.png')});
   }
 }
 await p.keyboard.press('ArrowLeft');await p.waitForSelector('body[data-frame="'+lesson.frames[limit-2].id+'"]');
 await p.check();
}
