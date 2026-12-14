'use strict';

// Static release contract. No server, npm install or network access required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const manifest=require('../tools/release.json');
const {version}=require('../package.json');
const publicUrl='https://asditus.github.io/AI_oktatas/TeachAI/';
const root=path.resolve(__dirname,'..');
const bytes=name=>fs.readFileSync(path.join(root,name));
const read=name=>bytes(name).toString('utf8');
const digest=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const runtimeHash=()=>{
  const hash=crypto.createHash('sha256');
  for(const name of [...manifest.site].sort())hash.update(name+'\0').update(bytes(name));
  return hash.digest('hex');
};
function validateSite(){
  const allowed=[...manifest.site,...manifest.offline,...manifest.development];
  assert.equal(new Set([...allowed,...manifest.retired]).size,allowed.length+manifest.retired.length);
  assert.equal(require('../package-lock.json').version,version);
  assert.equal(require('../package-lock.json').packages[''].version,version);
  const {chapters,games,frames}=require('../TeachAI/lesson-data.js');
  const vision=new Set(chapters.map(c=>c.id)),phone=new Set(games.map(g=>g.id));
  const script=read('docs/tananyag/oramenet.md');
  const ranges=Array.from(script.matchAll(/^## (\d+)–(\d+)\. perc · /gm),m=>[+m[1],+m[2]]);
  assert.deepEqual(ranges,chapters.map((c,i)=>[c.minute,chapters[i+1]?.minute??26]));
  assert.equal(frames.at(-1).id,'rajz');
  assert.equal(frames.length,73);
  assert(!/Qwen|Téves kettes/.test(script));
  const student=read('d/index.html');
  assert(student.includes('data-role="diak"')&&student.includes('/activities.js?v='+version));
  assert(!student.includes('vision.js?')&&!student.includes('location.replace'));
  assert(read('TeachAI/index.html').includes('data-role="ora"'));
  for(const name of ['assets/levelek.png','assets/qr-vision.svg','TeachAI/training-data.js'])assert(manifest.site.includes(name));
  function link(from,href){
    if(/^(?:https?:|#|mailto:|data:)/.test(href))return;
    const [url,hash]=href.split('#');
    const target=path.posix.normalize(path.posix.join(path.posix.dirname(from),decodeURIComponent(url.split('?')[0])));
    assert(allowed.includes(target),from+' → '+target+' missing in release manifest');
    if(!manifest.development.includes(from))assert(!manifest.development.includes(target),'Offline reference '+target);
    if(hash&&target==='TeachAI/index.html'){
      const [role,id]=hash.split('/');
      assert(['ora','diak'].includes(role)&&(!id||(role==='ora'?vision:phone).has(id)),'Unknown route '+href);
      if(role==='ora'&&id)assert(frames.some(f=>f.route==='#'+hash),'Missing frame '+href);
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
    for(const src of ['brain/brain-render','neuron/neuron-scenes','neuron/neuron-diagram','model',...(name==='LearnAI'?['brain/brain-view','neuron/neuron-story']:['vendor/three.min'])]){
      assert(html.includes('../shared/'+src+'.js?v='+version),name+' must share '+src);
    }
  }
  assert(manifest.site.includes('assets/qr-vision.svg'));
  for(const name of allowed)assert(!/pilot|sorter|valogato/i.test(name),'Archived lesson '+name);
  const guide=bytes('docs/tananyag/oravezeto.pdf').toString('latin1');
  assert.equal(guide.match(/\/Type\s*\/Page\b/g)?.length,1);
  assert(!guide.includes('file:///'));
  assert(guide.includes('#ora/iras/rajz')&&guide.includes('AI_oktatas/d/'));
  for(const id of vision)assert(guide.includes('#ora/'+id),'Missing teacher link '+id);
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
    for(const name of ['TeachAI/pilot.html','TeachAI/3d/sorter.js','docs/oravezeto.html']){
      const r=await api.get(name+'?retired='+version);
      assert.equal(r.status(),404,'Retired page still served '+name);
      await r.dispose();
    }
    console.log('Public data verified ·',count,'identical files');
  }finally{await api.dispose();}
}
if(require.main===module){
  validateSite();
  if(process.argv.includes('--live'))live().catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={runtimeHash,validateSite};
