'use strict';
(()=>{
  const M=VisionModel,steps=LessonData,$=selector=>document.querySelector(selector);
  const icons={
    left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',
    close:'M6 6l12 12M6 18 18 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    home:'M4 5v6h6M4 11a8 8 0 1 1 2 7',more:'M4 12h.2M12 12h.2M20 12h.2',
    qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v3h5m-7 4h3m4 0v-.3M21 14h-.3',
    check:'m4 12 5 5L20 6'
  };
  const icon=key=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="${key==='more'?4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  const pad=n=>String(n).padStart(2,'0');
  const times=k=>pad(steps[k].minute)+'–'+pad(steps[k+1]?.minute??30)+' perc';
  const states={ora:{},diak:{}},modal=$('#modal');
  let role,i,id,s,experiment,viewport,timer=0,elapsed=0;
  const done=step=>!!states[role][step.id]&&M.solved(step.id,states[role][step.id]);
  function go(k){
    if(steps[k])location.hash=role+'/'+steps[k].id;
  }
  function route(){
    const [r,station]=location.hash.slice(1).split('/');
    if(modal.open)modal.close();
    role=r==='diak'?'diak':'ora';
    i=Math.max(0,steps.findIndex(x=>x.id===station));
    show();
  }
  function show(reset=false){
    experiment?.dispose();
    experiment=null;
    const step=steps[i],teacher=role==='ora';
    id=step.id;
    if(reset||!states[role][id])states[role][id]=M.initial();
    s=states[role][id];
    document.body.dataset.role=role;
    document.body.dataset.station=id;
    document.title=step.title+' · TeachAI';
    $('.brand').href='#'+role+'/kep';
    $('#counter').textContent=pad(i+1)+' / '+pad(steps.length);
    $('#current').textContent=step.title;
    $('#menu').setAttribute('aria-label',`Óramenet · ${i+1}. ${step.title}`);
    $('#progress').style.width=((i+1)/steps.length*100)+'%';
    $('#prev').disabled=!i;
    $('#clock').hidden=$('#join').hidden=$('#guide').hidden=!teacher;
    $('#time').textContent=(teacher?'Tanár':'Diák')+'  ·  '+times(i);
    $('#name').textContent=step.name;
    $('#intro').textContent=step.intro;
    $('#caption').textContent=step.heading;
    $('#guide p').textContent=step.guide;
    $('#reason p').textContent=step.why;
    $('#guide').open=$('#reason').open=false;
    $('#next').innerHTML=(steps[i+1]?.title||'Összegzés')+icon('right');
    $('#actions').replaceChildren();$('#special').replaceChildren();
    const model=!!Workshop.stations[id];
    $('#special').hidden=model;
    $('.cam').hidden=!model&&id!=='iras';
    if(model){
      viewport??=ModelViewport.mount($('#workshop'),()=>states[role],(station,key,n)=>{
        if(station===id)experiment?.act(key,n);
      });
      viewport.show([{id}],id);
      viewport.cameraControl('home');
    }else viewport?.show([],id);
    experiment=Activities.mount({id,s,render,icon});
    render();
    window.scrollTo({top:0,behavior:'instant'});
    $('#caption').focus({preventScroll:true});
  }
  function render(){
    if(!experiment)return;
    const ok=done(steps[i]),locked=role==='diak'&&!ok;
    const info=experiment.read();
    for(const [selector,value] of [
      ['#phase',info.phase],['#instruction',info.task],['#meterline',info.meter],['#feedback',info.tip]
    ]){
      if($(selector).textContent!==value)$(selector).textContent=value;
    }
    const result=$('#result');
    if(result.dataset.done!==String(ok)){
      result.dataset.done=String(ok);
      result.innerHTML=ok?icon('check')+'Megoldva':'Kísérlet';
    }
    $('#feedback').dataset.tone=ok?'done':info.warn?'warn':'hint';
    $('#next').disabled=locked;
    $('#nxt').disabled=locked||!steps[i+1];
    if(Workshop.stations[id])viewport.refresh();
  }
  function panel(title,html){
    $('#panel').innerHTML='<h2 id="dialog-title">'+title+'</h2>'+html;
    modal.showModal();
  }
  function menu(summary=false){
    panel(summary?'Mit tanultunk?':'Óramenet',(summary?
      '<p><b>Észlelés.</b> A képpontokból súlyozott jelek, majd pontszámok lettek.</p>'+
      '<p><b>Tanítás.</b> A hibából tanulva a súlyokat módosítjuk. Amikor a kettest javítottad, csak a bemenet változott.</p>'+
      '<p>Miért kaphatsz két különböző tippet ugyanazokkal a súlyokkal?</p><b>'+steps.filter(done).length+' / 9 megoldva ezen az eszközön</b>':
      '<p>Ha lemaradtál, válaszd ki a tanárod által mondott állomást.</p>')+
      steps.map((step,k)=>`<button data-do="go" data-n="${k}" ${k===i?'aria-current="step"':''}>
        <span>${times(k)}</span> ${k+1}. ${step.title} ${done(step)?icon('check'):''}</button>`).join(''));
  }
  function theme(dark){
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name=theme-color]').content=dark?'#101914':'#f4f4ed';
    experiment?.theme?.();
  }
  theme(matchMedia('(prefers-color-scheme: dark)').matches);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]');
    if(!b||b.disabled)return;
    const a=b.dataset.do,n=b.dataset.n;
    if(a==='go'){modal.close();go(+n);return;}
    if(a==='theme'){theme(document.documentElement.dataset.theme!=='dark');modal.close();return;}
    if(['home','in','out'].includes(a)){
      if(id==='iras')experiment.camera(a);
      else viewport.cameraControl(a==='home'?'home':a==='in'?1.2:1/1.2);
      return;
    }
    experiment.act(a,/^-?\d+$/.test(n)?+n:n);
  });
  $('#menu').onclick=()=>menu();
  $('#tools').onclick=()=>panel('Tanóra',`<p>Mindkét nézetben ugyanazt a kilenc kísérletet találod. A haladás ezen a lapon, újratöltésig marad meg. A tanár szóban jelzi a váltást.</p>
    <p><a href="#${role==='ora'?'diak':'ora'}/${id}">${role==='ora'?'Diáknézet':'Tanári nézet'}</a></p>
    <p><a href="../docs/tananyag/oravezeto.pdf">Óravezető · PDF</a></p>
    <p><a href="../LearnAI/index.html">LearnAI képeskönyv</a></p>
    <button data-do="theme">${document.documentElement.dataset.theme==='dark'?'Világos':'Sötét'} megjelenés</button>`);
  $('#join').onclick=()=>panel('Diákbelépés',`<img src="../assets/qr-vision.svg" alt="Diákbelépés QR-kódja"><a href="https://asditus.github.io/AI_oktatas/d/">asditus.github.io/AI_oktatas/d/</a><p>A diákok a saját telefonjukon dolgoznak. Kérj kézjelet, majd együtt lépjetek tovább.</p>`);
  $('#reset').onclick=()=>show(true);
  $('#next').onclick=()=>i===steps.length-1?menu(true):go(i+1);
  $('#prev').onclick=()=>go(i-1);$('#nxt').onclick=()=>go(i+1);
  function clock(){
    const left=Math.max(0,1800-Math.floor((elapsed+(timer?Date.now()-timer:0))/1000));
    const el=$('#clock');
    el.textContent=pad(Math.floor(left/60))+':'+pad(left%60);
    el.setAttribute('aria-label',timer?'Időmérő szüneteltetése':'Időmérő indítása');
    if(!left){timer=elapsed=0;el.setAttribute('aria-label','Időmérő újraindítása');}
    el.dataset.running=String(!!timer);
  }
  $('#clock').onclick=()=>{
    if(timer){elapsed+=Date.now()-timer;timer=0;}else timer=Date.now();
    clock();
  };
  clock();
  setInterval(()=>{if(timer)clock();},500);
  window.addEventListener('hashchange',route);
  route();
})();
