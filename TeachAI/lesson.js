'use strict';

(()=>{
  const $=s=>document.querySelector(s),root=$('#classroom'),reading=$('.neuron-reading');
  const modal=$('#modal'),panel=$('#dialog-content'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width:820px)'),header=$('header'),stageBox=$('.neuron-stage');
  const all=LessonContent.scenes;
  const byId=id=>all.find(s=>s.id===id);
  const two=n=>String(n).padStart(2,'0');
  const duration=s=>two(s.start)+'–'+two(s.end)+' perc';
  const route=()=>location.hash.slice(1).split('/');
  const student=route()[0]==='diak';
  const role=student?'diak':'ora';
  const scenes=student?all.filter(s=>s.task||s.id==='indulas'):all;
  const url=id=>'#'+role+(student&&id==='indulas'?'':'/'+id);
  const state=LessonSession.open(role,{
    getItem:key=>sessionStorage.getItem(key),setItem:(key,v)=>sessionStorage.setItem(key,v)
  });
  const cards=[],bridges=[];
  let current=-1,frame=0,destination=null,playback=0;
  document.body.dataset.role=role;
  $('.brand').href=url('indulas');
  const stage=LessonStage.mount(()=>state.data,dispatch);
  function cardBody(scene){
    const s=state.data[scene.id];
    const task=LessonCards.render(scene,s,student,!!playback);
    const i=scenes.indexOf(scene),next=scenes[i+1];
    let label=next?(student?(next.task==='Z'?'Zárópróba':'Feladat '+next.task):next.short):'';
    const done=LessonSession.complete(scene.id,s);
    return `${task}<div class="card-foot">
      <button class="link" data-reset="${scene.id}">Alaphelyzet</button>
      ${next?`<a href="${url(next.id)}" data-go="${next.id}" class="btn ${done||!scene.task?'primary':''}">${label} <span aria-hidden="true">→</span></a>`:
        '<button data-open="chapters">Áttekintés</button>'}
      </div>`;
  }
  function setup(){
    reading.innerHTML=scenes.map((s,i)=>`
      ${i?'<div class="neuron-bridge" aria-hidden="true"></div>':''}
      <section class="neuron-chapter" data-station="${s.id}" aria-label="${s.short}">
        <div class="neuron-panel-text" tabindex="-1">
          <div class="lesson-time">${student?(s.task?s.task==='Z'?'Zárás':'Kísérlet '+s.task:'Kezdés'):`${two(i+1)} / 09 <span></span> ${duration(s)}`}</div>
          <div class="card-body">${cardBody(s)}</div>
        </div>
      </section>`).join('');
    cards.push(...reading.querySelectorAll('.neuron-panel-text'));
    bridges.push(...reading.querySelectorAll('.neuron-bridge'));
    $('header [data-clock]').hidden=student;
    $('#join').hidden=student;
  }
  function refreshCard(id){
    const index=scenes.findIndex(s=>s.id===id);
    if(index<0)return;
    const body=cards[index].querySelector('.card-body');
    const stored=[...body.querySelectorAll('details')].map(e=>e.open);
    const focus=document.activeElement;
    const key=e=>[e.dataset.cmd,e.dataset.arg,e.dataset.go,e.dataset.reset,e.dataset.open,e.dataset.play].join('/');
    const name=body.contains(focus)?key(focus):null;
    const before=body.getBoundingClientRect();
    const distance=name?focus.getBoundingClientRect().top:0;
    body.innerHTML=cardBody(scenes[index]);
    body.querySelectorAll('details').forEach((el,i)=>el.open=!!stored[i]);
    if(name){
      const target=[...body.querySelectorAll('button,a,summary')].find(e=>key(e)===name);
      if(target){
        target.focus({preventScroll:true});
        const dx=target.getBoundingClientRect().top-distance;
        if(Math.abs(dx)>2&&before.top<anchor()-10)scrollBy({top:dx,behavior:'instant'});
      }else cards[index].focus({preventScroll:true});
    }
    const offset=body.getBoundingClientRect().top-anchor();
    if(offset<0&&body.getBoundingClientRect().bottom<anchor()+75)scrollBy({top:offset-18,behavior:'instant'});
  }
  // Only actual training steps are saved. Returning to the lesson never
  // resumes unattended playback or skips a sample to catch up with the clock.
  function pause(){
    if(!playback)return;
    clearTimeout(playback);playback=0;
    // Pausing during a station change must not scroll the outgoing card back
    // into view or steal keyboard focus from the destination.
    const button=reading.querySelector('[data-play]');
    if(button){
      button.textContent=state.data.tanulas.step?'Folytatás':'Lejátszás';
      button.setAttribute('aria-pressed','false');
    }
  }
  function play(){
    const run=PilotModel.training[state.data.tanulas.step];
    if(run.done||run.capped||document.hidden||modal.open||scenes[current]?.id!=='tanulas')return;
    playback=setTimeout(()=>{
      playback=0;
      if(document.hidden||modal.open||scenes[current]?.id!=='tanulas'){refreshCard('tanulas');return;}
      if(state.run('tanulas','forward')){
        play();
        refreshCard('tanulas');stage.refresh('tanulas','forward');request();
      }
    },run.last?.error?1050:400);
  }
  function dispatch(id,cmd,v){
    if(id==='tanulas')pause();
    if(!state.run(id,cmd,v))return false;
    refreshCard(id);
    stage.refresh(id,cmd);
    if(cmd==='reset')stage.cameraControl('home');
    // A replacement experiment starts at its own heading even if the
    // trigger sat at the bottom of a long card on a narrow phone.
    if(['gate','belt','switch','next','again'].includes(cmd))go(id,{instant:true,push:false,focus:true});
    request();
    return true;
  }
  const anchor=()=>header.offsetHeight+(narrow.matches?stageBox.offsetHeight:0);
  function select(index){
    const s=scenes[index];
    if(current===index)return;
    pause();
    current=index;
    $('#current').textContent=s.short;
    $('#counter').textContent=two(index+1)+' / '+two(scenes.length);
    $('#chapters').setAttribute('aria-label','Állomások · '+s.short);
    $('#progress').style.width=100*(index+1)/scenes.length+'%';
    $('[data-nav="-1"]').disabled=!index;
    $('[data-nav="1"]').disabled=index===scenes.length-1;
    document.title=s.short+' · TeachAI · '+(student?'Diák':'Élő tanóra');
    for(let i=0;i<cards.length;i++)cards[i].inert=i!==index;
    $('#announcements').textContent=s.title;
    if(destination===null||destination===index)history.replaceState(null,'',url(s.id));
  }
  function scrollUpdate(){
    frame=0;
    const top=anchor(),line=top+Math.max(28,(innerHeight-top)*.34);
    const {index,travel}=NeuronStory.progressAt(line,bridges,cards,line+12);
    const dominant=index+Number(travel>=.5);
    const reduced=motion.matches;
    const a=scenes[reduced?dominant:index],b=reduced?null:scenes[index+1];
    const t=reduced?0:NeuronProjection.ease(travel);
    select(dominant);
    stage.show(a.id,b?.id,t,scenes[dominant].id);
  }
  function request(){if(!frame)frame=requestAnimationFrame(scrollUpdate);}
  let settle=0;
  function go(id,{instant=false,push=true,focus=false}={}){
    let i=scenes.findIndex(s=>s.id===id);
    if(i<0)i=0;
    const target=cards[i].closest('.neuron-chapter');
    const top=Math.max(0,Math.round(scrollY+target.getBoundingClientRect().top-anchor()));
    if(modal.open)modal.close();
    if(push&&location.hash!==url(scenes[i].id))history.pushState(null,'',url(scenes[i].id));
    const jump=instant||motion.matches||Math.abs(i-current)>1;
    destination=jump?null:i;
    scrollTo({top,behavior:jump?'instant':'smooth'});
    clearTimeout(settle);
    if(jump){scrollUpdate();if(focus)cards[i].focus({preventScroll:true});}
    else settle=setTimeout(()=>{
      destination=null;scrollUpdate();
      if(focus&&current===i)cards[i].focus({preventScroll:true});
      history.replaceState(null,'',url(scenes[current].id));
    },950);
  }
  let remaining=1800,started=null;
  const clock=$('[data-clock]');
  function seconds(){
    return started===null?remaining:Math.max(0,remaining-Math.floor((performance.now()-started)/1000));
  }
  function tick(){
    const n=seconds();
    clock.textContent=two(Math.floor(n/60))+':'+two(n%60);
    clock.classList.toggle('running',started!==null);
    clock.setAttribute('aria-label',n===0?'Óra újraindítása':started===null?'Óra indítása':'Óra szüneteltetése');
    if(!n){remaining=0;started=null;}
  }
  function dialog(kind){
    pause();
    const s=scenes[current];
    let title='',content='';
    if(kind==='chapters'){
      title=student?'Telefonos feladatok':'Az óra menete';
      content=`<nav class="chooser" aria-label="Ugrás állomásra">${scenes.map((item,i)=>`<a data-go="${item.id}" href="${url(item.id)}" ${i===current?'aria-current="step"':''}>
        <span>${student?item.task||'·':two(i+1)}</span><strong>${item.short}</strong>
        <span>${student?(LessonSession.complete(item.id,state.data[item.id])?'✓':''):duration(item)}</span></a>`).join('')}</nav>
        <p class="fine">${student?'Csak akkor válts, amikor az oktató kéri.':'Az utolsó perc a lezárásé. A nyílgombokkal szabadon válthatsz.'}</p>`;
    }else if(kind==='qr'){
      title=s.task?s.short:'Csatlakozás';
      content=LessonCards.qr(s.task?s.id:'indulas')+`<p>${s.task?`A rövid címen az állomások közül válaszd a <b>${s.task}</b> jelű feladatot.`:'Egy telefonon ketten is dolgozhattok.'}</p>
        <p class="fine">A QR-kód a közzétett oldalra visz. Hálózat nélkül kísérletezzetek együtt a kivetítőn.</p>`;
    }else if(kind==='sources'){
      title='Források és mentés';
      content=`<p>Az agy és a neuron forrásait a <a href="../LearnAI/index.html#modul/jel-utja">LearnAI képeskönyv</a> ismerteti. Az emberi idegsejt dendritfájához a <a href="https://neuromorpho.org/neuron_info.jsp?neuron_name=04a_pyramidal4aACC">NeuroMorpho.Org NMO_01051</a> rekonstrukcióját használtuk.</p>
        <p>A kar a <a href="https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj">MakeHuman CC0</a> hálójára épül. A jelút az <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-motor-responses">OpenStax reflexív-leírását</a> követi. A térbeli megjelenítéshez a <a href="../shared/vendor/THREE-LICENSE.txt">Three.js</a> könyvtárat használjuk.</p>
        <p>A tanórai válaszok csak ezen a böngészőlapon tárolódnak, külön a képeskönyv haladásától. A tanár nem kapja meg őket. A feladatok kitalált mérési adatokat használnak.</p>`;
    }else{
      title=student?'Diáknézet':'Előadói nézet';
      content=`<div class="settings">
        <a class="btn" href="${student?'#ora/'+s.id:'#diak'+(s.task?'/'+s.id:'')}" data-role-switch>${student?'Előadói nézet':'Diáknézet'}</a>
        <a class="btn" href="../LearnAI/index.html">LearnAI · saját tempójú képeskönyv</a>
        <button data-theme-toggle>${document.documentElement.dataset.theme==='dark'?'Világos':'Sötét'} mód</button>
        ${student?'':'<button data-clock-reset>Óra visszaállítása 30 percre</button>'}
        <button data-reset="${s.id}">Aktuális kísérlet újrakezdése</button>
        <button data-open="sources">Források és mentés</button>
      </div>
      <p class="fine">Húzás forgat, Shift és görgő nagyít. A kártyák között görgetéssel vagy a fejléc nyilaival válthatsz. A modellen kívül a bal és jobb nyíl is léptet.</p>
      <p class="fine">${state.persistent?'Az állapot ezen a lapon megmarad újratöltéskor.':'A böngésző tiltja a mentést. Az óra folytatható.'} Nincs központi eredményküldés.</p>`;
    }
    modal.dataset.kind=kind;
    panel.innerHTML=`<h2 id="modal-heading">${title}</h2>${content}`;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  function theme(value){
    document.documentElement.dataset.theme=value;
    stage.redraw();
  }
  let pref;
  try{pref=localStorage.getItem('TeachAI.theme');}catch{}
  theme(pref==='dark'||(!pref&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light');
  document.addEventListener('click',event=>{
    const button=event.target.closest('button,a');
    if(!button||button.disabled)return;
    const d=button.dataset,s=scenes[current];
    if(d.play){
      if(playback)pause();
      else{play();refreshCard('tanulas');}
    }else if(d.cmd){
      const value=JSON.parse(d.arg);
      if(d.cmd==='contact'){stage.stimulate(value);return;}
      dispatch(s.id,d.cmd,value);
    }else if(d.nav)go(scenes[current+Number(d.nav)]?.id);
    else if(d.go){event.preventDefault();go(d.go,{focus:true});}
    else if(d.open)dialog(d.open);
    else if(d.camera)stage.cameraControl(d.camera);
    else if(d.reset){modal.close();dispatch(d.reset,'reset');go(d.reset,{instant:true,push:false});}
    else if('themeToggle' in d){
      const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem('TeachAI.theme',next);}catch{}
      theme(next);modal.close();
    }else if('clock' in d){
      if(started===null){if(!remaining)remaining=1800;started=performance.now();}
      else{remaining=seconds();started=null;}
      tick();
    }else if('clockReset' in d){remaining=1800;started=null;tick();modal.close();}
  });
  window.addEventListener('keydown',e=>{
    if(modal.open||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('select,input,textarea,.neuron-experiment'))return;
    const offset=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(offset&&scenes[current+offset]){e.preventDefault();go(scenes[current+offset].id);}
  });
  if(!student)setInterval(tick,500);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',pause);
  history.scrollRestoration='manual';
  setup();
  const startId=route()[1]||'indulas';
  go(startId,{instant:true,push:false});
  window.addEventListener('hashchange',()=>{
    if((route()[0]==='diak')!==student){location.reload();return;}
    go(route()[1],{instant:true,push:false});
  });
  window.addEventListener('resize',request);
  window.addEventListener('scroll',request,{passive:true});
  new ResizeObserver(request).observe(reading);
  motion.addEventListener('change',request);
  window.addEventListener('pageshow',e=>{if(e.persisted)go(route()[1],{instant:true,push:false});});
})();
