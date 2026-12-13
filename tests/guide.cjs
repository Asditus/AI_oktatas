'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {base,local,launch,scenes}=require('./lesson-driver.cjs');
const {publicUrl}=require('../TeachAI/content.js');

async function run(){
  const browser=await launch(),build=process.argv.includes('--print');
  try{
    const page=await browser.newPage({viewport:{width:948,height:1290}});
    if(local)await page.context().setOffline(true);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    await page.goto(new URL('docs/oravezeto.html',base).href);
    const steps=await page.locator('li').evaluateAll(rows=>rows.map(row=>[row.querySelector('time').textContent,row.querySelector('a')?.hash]));
    const pad=n=>String(n).padStart(2,'0');
    assert.deepEqual(steps.slice(0,-1),scenes.map(s=>[pad(s.start)+'–'+pad(s.end),'#ora/'+s.id]));
    assert.equal(steps.at(-1)[0],'29–30');
    const ready=page.locator('[name=ready]'),output=page.locator('output');
    await page.locator('[name=total]').fill('10');
    for(const [count,answer] of [[5,/Mutass/],[6,/Adj/],[8,/Adj/],[9,/ellenpéldát/],[11,/nem lehet/]]){
      await ready.fill(String(count));
      assert.match(await output.innerText(),answer);
    }
    await page.locator('[type=reset]').click();
    assert.match(await output.innerText(),/Írd be/);
    for(const width of [320,390,1366]){
      await page.setViewportSize({width,height:768});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Guide overflow '+width);
    }
    if(build){
      assert(local,'Print only the local guide');
      await page.emulateMedia({media:'print'});
      const publicGuide=new URL('../docs/oravezeto.html',publicUrl);
      await page.evaluate(href=>{
        for(const a of document.querySelectorAll('a[href]'))a.href=new URL(a.getAttribute('href'),href).href;
      },publicGuide.href);
      const buffer=await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true});
      const pdf=buffer.toString('latin1');
      assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length,1,'Guide must fit one page');
      assert(!pdf.includes('file:///'),'Local paths must not occur in the PDF');
      // Keep offsets intact and suppress printing timestamps in the released PDF.
      const fixed=pdf.replace(/D:\d{14}/g,'D:20261213000000');
      await fs.writeFile(path.resolve('docs/oravezeto.pdf'),Buffer.from(fixed,'latin1'));
    }
    assert.deepEqual(errors,[]);
    console.log('TeachAI · teacher timings, manual tally, mobile layout'+(build?', A4 PDF':''));
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
