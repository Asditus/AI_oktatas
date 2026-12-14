'use strict';

// Static release contract. No server, npm install or network access required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const manifest=require('../tools/release.json');
const {version}=require('../package.json');
const {scenes,publicUrl,joinUrl}=require('../TeachAI/content.js');
const root=path.resolve(__dirname,'..');
const bytes=name=>fs.readFileSync(path.join(root,name));
const read=name=>bytes(name).toString('utf8');
const digest=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const runtimeHash=()=>{
  const hash=crypto.createHash('sha256');
  for(const name of [...manifest.site].sort())hash.update(name+'\0').update(bytes(name));
  return hash.digest('hex');
};
function validateReceipt(file){
  const r=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(r.mode,'realtime');assert.equal(r.complete,true);
  assert.equal(r.runtime,runtimeHash(),'The timed rehearsal must match the released runtime');
  assert.equal(r.clock,'00:00');assert.equal(r.source,'local offline');
  assert(r.events.at(-1).elapsedMs>=1800000);
  for(const [i,s] of scenes.entries()){
    const step=r.events.find(e=>e.msg==='S0'+i+' · '+s.id);
    assert(step&&step.elapsedMs>=s.start*60000-5&&step.elapsedMs<s.end*60000,'Station '+s.id);
  }
  console.log('TeachAI · validated 30-minute technical rehearsal',r.started,r.finished);
}
function validateSite(){
  const allowed=[...manifest.site,...manifest.offline,...manifest.development];
  assert.equal(new Set([...allowed,...manifest.retired]).size,allowed.length+manifest.retired.length);
  assert.equal(require('../package-lock.json').version,version);
  assert.equal(require('../package-lock.json').packages[''].version,version);
  assert.equal(scenes.length,9);
  assert.equal(scenes[0].start,0);
  for(const [i,s] of scenes.entries()){
    assert.equal(s.end,scenes[i+1]?.start??29);
    assert(s.end>s.start);
  }
  assert.equal(scenes.map(s=>s.task||'').join(''),'ABCZ');
  assert.equal(new Set(scenes.map(s=>s.id)).size,scenes.length);
  const vision=new Set('kep agy sejt suly el halok tanitas iras qwen'.split(' '));
  const routes=new Set(scenes.map(s=>s.id));
  const contact=new Set(scenes.filter(s=>s.task).map(s=>s.id));
  function link(from,href){
    if(/^(?:https?:|#|mailto:|data:)/.test(href))return;
    const [url,hash]=href.split('#');
    const target=path.posix.normalize(path.posix.join(path.posix.dirname(from),decodeURIComponent(url.split('?')[0])));
    assert(allowed.includes(target),from+' → '+target+' missing in release manifest');
    if(!manifest.development.includes(from))assert(!manifest.development.includes(target),'Offline reference '+target);
    if(hash&&target==='TeachAI/index.html'){
      const [role,id]=hash.split('/');
      assert(role==='ora'?routes.has(id)||vision.has(id):role==='diak'&&(!id||vision.has(id)||contact.has(id)),'Unknown route '+href);
    }
  }
  for(const name of allowed){
    assert(/^[a-zA-Z0-9._/-]+$/.test(name)&&!name.split('/').some(s=>['','.','..'].includes(s)),name);
    assert(!/handoff|\.work|^\.codex|\.env|(^|\/)history\//i.test(name),'Private file '+name);
    const stat=fs.lstatSync(path.join(root,name));
    assert(stat.isFile()&&(stat.size||name==='.nojekyll'),name);
    if(/\.(?:c?js)$/.test(name))new vm.Script(read(name),{filename:name});
    if(name.endsWith('.html')){
      const html=read(name);
      for(const [,attr,ref] of html.matchAll(/\b(src|href)="([^"]+)"/g)){
        link(name,ref);
        if(/\.(?:css|js)(?:\?|$)/.test(ref))assert(ref.endsWith('?v='+version),name+' cache '+ref);
        if(attr==='src')assert(!/^https?:/.test(ref),'External dependency '+ref);
      }
    }
    if(name.endsWith('.md')){
      for(const [,ref] of read(name).matchAll(/\]\(([^)]+)\)/g))link(name,ref);
    }
  }
  for(const name of manifest.retired)assert(!fs.existsSync(path.join(root,name)),'Retired file still present '+name);
  for(const name of ['LearnAI','TeachAI']){
    const html=read(name+'/index.html');
    assert(html.includes('<footer>'+name+' &nbsp; / &nbsp; '+version+' '),'Version mismatch '+name);
    for(const src of ['brain/brain-view','neuron/neuron-scenes','neuron/neuron-diagram','neuron/neuron-story','model']){
      assert(html.includes('../shared/'+src+'.js?v='+version),name+' must share '+src);
    }
  }
  assert(read('TeachAI/cards.js').includes('.svg?v='+version));
  for(const id of ['indulas',...contact])assert(manifest.site.includes('assets/pilot/qr-'+id+'.svg'));
  assert.equal(manifest.site.filter(s=>s.startsWith('assets/pilot/')).length,5);
  assert.equal(new URL('../d/',publicUrl).href,joinUrl);
  const guide=bytes('docs/tananyag/oravezeto.pdf').toString('latin1');
  assert.equal(guide.match(/\/Type\s*\/Page\b/g)?.length,1);
  assert(!guide.includes('file:///'));
  for(const id of vision)assert(guide.includes('#ora/'+id),'Missing teacher link '+id);
  const pdf=bytes('docs/oravezeto.pdf').toString('latin1');
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length,1);
  assert(!pdf.includes('file:///'));
  for(const s of scenes)assert(pdf.includes('#ora/'+s.id),'Missing PDF link to '+s.id);
  console.log('TeachAI / LearnAI',version,'·',allowed.length,'allowed files · runtime SHA-256',runtimeHash());
}

async function live(){
  const {request}=require('playwright');
  const rootUrl=new URL('../',publicUrl);
  const api=await request.newContext({baseURL:rootUrl.href,timeout:30000});
  try{
    const files=[...manifest.site,...manifest.offline];
    let count=0;
    for(let i=0;i<files.length;i+=5){
      await Promise.all(files.slice(i,i+5).map(async name=>{
        const url=new URL(name,rootUrl);
        url.searchParams.set('v',version);
        const r=await api.get(url.href);
        assert.equal(r.status(),200,'HTTP '+r.status()+' '+name);
        assert.equal(digest(await r.body()),digest(bytes(name)),'Different public bytes '+name);
        await r.dispose();count++;
      }));
    }
    console.log('Public data verified ·',count,'identical files');
  }finally{await api.dispose();}
}
if(require.main===module){
  validateSite();
  const flag=process.argv.indexOf('--receipt');
  if(flag!==-1)validateReceipt(process.argv[flag+1]);
  if(process.argv.includes('--live'))live().catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={runtimeHash,validateSite,validateReceipt};
