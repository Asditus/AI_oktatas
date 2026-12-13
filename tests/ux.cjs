'use strict';

const {driver,launch,scenes}=require('./lesson-driver.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const matrix=[[320,568],[390,844],[768,1024],[1366,768],[1920,1080],[2560,1440],[3440,1440],[3840,1080]];
const cpu=process.argv.includes('--cpu');
const report=process.env.TEACHAI_REPORT;
const data=[],issues=[];

async function measure(page,id){
  return page.evaluate(({id})=>{
    const $=q=>document.querySelector(q);
    const stage=$('.neuron-stage'),box=stage.getBoundingClientRect();
    const card=$('.neuron-panel-text:not([inert])').getBoundingClientRect();
    const isBrain=id==='indulas' && !$('#opening').hidden;
    const source=$(isBrain?'#brain-model':id==='neuron'?'.diagram-canvas':id==='idegsejt'?'.neuron-geometry':'#mechanism canvas');
    const art=source.getBoundingClientRect();
    const bounds=[art.left,art.top-box.top,Math.min(innerWidth,innerWidth<=820?innerWidth:card.left)-art.right,box.bottom-art.bottom];
    const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
    const w=c.width=Math.min(source.width,1500),h=c.height=Math.max(1,Math.round(source.height*w/source.width));
    ctx.drawImage(source,0,0,w,h);
    const pixels=ctx.getImageData(0,0,w,h).data;
    let left=w,right=-1,top=h,bottom=-1,count=0;
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]<(id==='idegsejt'?12:id==='reflex'?69:126))continue;
      const pos=(i-3)/4,x=pos%w,y=Math.floor(pos/w);
      left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);count++;
    }
    const alpha=[left,top,w-1-right,h-1-bottom];
    const footprint=(right-left+1)*(bottom-top+1)/(w*h),fill=count/(w*h);
    const targets=id==='idegsejt'?'.bio-tip':id==='neuron'?'[data-control="inputs-2"],.diagram-number, .diagram-editor button':
      isBrain?'.hero-controls button':'#mechanism button';
    const blocked=[],overlap=[],elements=[];
    for(const node of document.querySelectorAll(targets)){
      const rect=node.getBoundingClientRect();
      if(!rect.width||node.closest('[inert]')||getComputedStyle(node).visibility==='hidden')continue;
      const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
      const name=node.dataset.pick||node.id||node.ariaLabel||node.textContent;
      if(!node.contains(document.elementFromPoint(cx,cy))||rect.top<box.top-1||rect.bottom>box.bottom+1)blocked.push(name);
      for(const e of elements){
        if(Math.min(e.rect.right,rect.right)-Math.max(e.rect.left,rect.left)>2&&
           Math.min(e.rect.bottom,rect.bottom)-Math.max(e.rect.top,rect.top)>2)overlap.push(name+'/'+e.name);
      }
      elements.push({rect,name});
    }
    const title=$('.neuron-scene-title').getBoundingClientRect();
    const gap=art.top+top*art.height/h-title.bottom;
    return {scene:$('#classroom').dataset.scene,art:[Math.round(art.width),Math.round(art.height)],bounds:bounds.map(Math.round),
      alpha,footprint:+footprint.toFixed(3),fill:+fill.toFixed(4),gap:Math.round(gap),targets:elements.length,blocked,overlap,
      overflow:document.documentElement.scrollWidth-innerWidth,cardTop:Math.round(card.top),stageTop:box.top,
      layer:source.id||source.className||$('#mechanism').dataset.asset,engine:$('#mechanism').dataset.renderer};
  },{id});
}
async function run(){
 const browser=await launch(cpu);
 try{
  const variants=cpu?matrix.slice(1,2).concat([matrix[3]]):matrix;
  for(const [width,height] of variants){
    if(process.env.WIDTHS&&!process.env.WIDTHS.split(',').includes(String(width)))continue;
    const d=await driver(browser,{width,height,dark:[390,2560,3440].includes(width)});
    const p=d.page;
    // Keep the frame for pixel measurements only. Normal browser tests run
    // without these instrumentation hooks.
    await p.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,options,...args){
        return original.call(this,type,type==='webgl2'?{...options,preserveDrawingBuffer:true}:options,...args);
      };
    });
    const check=async(id,phase)=>{
      await d.visual();
      const m=await measure(p,id);
      const failures=[];
      if(m.scene!==id)failures.push('wrong subject');
      if(m.overflow>1)failures.push('horizontal overflow');
      if(Math.min(...m.bounds)<-1)failures.push('stage outside frame');
      if(m.fill<.004||m.footprint<.10)failures.push('empty or too small');
      if(phase==='home'&&Math.min(...m.alpha)<1)failures.push('clipped');
      if(phase==='home'&&m.gap<0)failures.push('title overlap');
      if(phase==='home'&&(m.overlap.length||m.blocked.length))failures.push('unreachable target');
      if(!m.targets)failures.push('missing controls');
      const record={width,height,id,phase,...m};
      data.push(record);
      if(failures.length){issues.push({failures,...record});console.error(width,id,phase,failures.join(', '),JSON.stringify(m).slice(0,340));}
    };
    for(const {id} of scenes){
      await d.go(id);
      if(id==='indulas'&&!cpu)await p.locator('#brain-model[data-textures=ready]').waitFor();
      await check(id,'home');
      if(process.env.TEACHAI_PILOT_SHOTS)await d.shot(width+'-'+id);
      const receiver=p.locator(id==='indulas'&&!cpu?'#brain-model':id==='idegsejt'?'.neuron-geometry':
        id==='neuron'?'.diagram-viewport':'#mechanism canvas');
      await receiver.press('ArrowRight');await receiver.press('ArrowUp');
      await check(id,'rotated');
      await receiver.press('Home');
      const y=await p.evaluate(()=>scrollY);
      await p.evaluate(()=>scrollBy({top:Math.min(innerHeight*.09,68),behavior:'instant'}));
      await d.visual();
      assert.equal(await d.current(),id);
      assert(Math.abs(await p.locator('.neuron-stage').evaluate(el=>el.getBoundingClientRect().top-document.querySelector('header').offsetHeight))<2);
      await p.evaluate(top=>scrollTo({top,behavior:'instant'}),y);
    }
    console.log('TeachAI UX · '+width+'×'+height+' · '+data.at(-1).engine+' · 9 models');
    await d.done();
  }
 }finally{
  await browser.close();
  if(report){
    await fs.mkdir(path.dirname(report),{recursive:true});
    await fs.writeFile(report,JSON.stringify({data,issues},null,2)+'\n');
  }
 }
 assert.equal(issues.length,0,'UX checks failed');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
