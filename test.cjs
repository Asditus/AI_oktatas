const assert=require('node:assert/strict');
const lab=require('./model.js');
const w=lab.train(51);
assert(lab.predict(w,0)[0]>lab.predict(w,2)[0]);
assert(lab.predict(w,1)[1]>.5);
for(let i=0;i<52;i++){
 const ws=lab.train(i);
 assert(ws.flat().every(x=>Math.abs(x)<2.17));
 lab.contexts.forEach((_,j)=>assert(Math.abs(lab.predict(ws,j).reduce((a,b)=>a+b)-1)<1e-12));
}
for(let i=0;i<3;i++)assert.notEqual(lab.buses(i,0)[0],lab.buses(i,1)[0]);
assert(lab.muteMiddle([2,0,-1])&&!lab.muteMiddle([2,1,-1]));
console.log('Model checks passed');
if(process.argv.includes('--browser')) run().catch(e=>{console.error(e);process.exitCode=1});
async function run(){
 const {chromium}=require('playwright');
 const browser=await chromium.launch({channel:process.env.CHANNEL||undefined});
 const url=process.env.TEACHAI_TEST_URL||require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href;
 try{
  for(const width of [1280,360,320]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
   p.setDefaultTimeout(3000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const hit=(a,v='')=>p.locator(`[data-a="${a}"][data-v="${v}"]`).first().click();
   const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+p.url());
   const next=async()=>{await check();await p.locator('.primary.btn').click()};
   const answer=async id=>hit('answer',id+'-'+await p.evaluate(id=>questions(s)[id][2],id));
   const finish=async i=>{
     for(const id of await p.evaluate(i=>ids[i].filter(id=>!solved(id)),i))await answer(id);
     assert(await p.evaluate(i=>!!done(i),i),'incomplete '+i);
     if(i<7)await next();
   };
   await p.goto(url);
   if(process.env.SHOTS)await p.screenshot({path:'.work/home'+width+'.png'});
   await next();await hit('tip',2);await hit('scene',1);await hit('tip',1);
   assert.match(await p.locator('.prob').nth(1).innerText(),/86%/);
   await hit('compareScene',0);
   assert.match(await p.locator('.prob').nth(1).innerText(),/18%/);
   await finish(1);
   await hit('zoom');await hit('mix');await p.getByLabel('B súly').press('ArrowLeft');
   assert.equal(await p.locator('#layer text').first().textContent(),'4');
   await p.getByLabel('C súly').press('Home');await hit('mix');await hit('block',24);await finish(2);
   await hit('mode',1);await hit('sample',1);await hit('mode',2);
   await hit('draw');await hit('choose',1);await hit('choose',0);await finish(3);
   await hit('flip');await hit('train',1);await hit('train',50);await hit('context',2);
   await p.reload();await finish(4);
   await hit('open');await finish(5);
   await hit('bus',2);await answer('unknown');await hit('attach','time');await hit('attach','list');
   await answer('row');assert.equal(await p.locator('#q-access').count(),0);
   await hit('rev');await answer('revision');await hit('attach','list');
   await hit('answer','access-1');
   assert.match(await p.locator('#q-access .hint').innerText(),/Keresd/);
   await finish(6);
   await hit('answer','f1-0');await hit('reveal','f1');await hit('hint','f2');
   await finish(7);await hit('trace',1);
   assert.match(await p.locator('.tracebox .readout').innerText(),/Lu \(49202\)/);
   await hit('trace',3);
   assert(await p.evaluate(()=>document.querySelector('.tracebox .readout')?.textContent.includes('forrást')));
   await hit('practice','r1');await answer('r1');await check();
   await p.reload();
   assert(await p.evaluate(()=>count()===7&&!alone('f1')&&alone('r1')&&!alone('f2')&&alone('f3')));
   await p.locator('#menu').click();p.once('dialog',d=>d.accept());await hit('reset');
   assert(await p.evaluate(()=>count()===0));
   assert.deepEqual(errors,[]);await p.close();console.log('Course passed at '+width+'px');
  }
 }finally{await browser.close()}
}
