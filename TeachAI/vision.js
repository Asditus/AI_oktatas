'use strict';
(()=>{
 const {$,icon,modal,panel,pad,prepare}=VisionStage;
 const {chapters,frames,games}=LessonData;
 let index=-1,controller,started=null,elapsed=0;
 const stage=$('#special'),drawing={strokes:[]};
 const ranges=chapters.map((c,i)=>pad(c.minute)+'–'+pad(chapters[i+1]?.minute??26)+' perc');
 const qr=`<div class="qr"><img width="340" height="340" src="../assets/qr-vision.svg" alt="Diákoldal QR-kódja">
   <a href="../d/index.html" target="_blank" rel="noopener">asditus.github.io/AI_oktatas/d/</a></div>`;
 const modelState={agy:{micro:0,projection:true},tanitas:{weights2:[0,0],step:0,path:[],mode:'auto'}};
 let viewport;
 function showModel(id,settings){
   Object.assign(modelState[id],settings);
   if(id!=='tanitas')stage.hidden=true;
   const work=$('#workshop');
   work.hidden=false;
   viewport??=ModelViewport.mount(work,()=>modelState,()=>{});
   viewport.show([{id}],id);
   if(id==='agy'||settings.reset)viewport.cameraControl('home');
   viewport.refresh();
 }
 function move(next){
   if(!frames[next])return;
   history.replaceState(null,'',frames[next].route);
   show(next);
 }
 function route(){
   if(/^#diak(\/|$)/.test(location.hash)){
     location.replace('../d/'+(location.protocol==='file:'?'index.html':'')+location.search+location.hash);return;
   }
   const [,chapter,id]=location.hash.split('/');
   const alias={sejt:'sejt',el:'bekotes',qwen:'rajz'}[chapter];
   const k=frames.findIndex(f=>f.id===(id||alias)&&(!id||f.chapter.id===chapter));
   const first=frames.findIndex(f=>f.chapter.id===chapter);
   show(k<0?Math.max(0,first):k);
 }
 function show(next){
   if(next===index)return;
   modal.close();
   controller?.abort();controller=new AbortController();
   viewport?.show([],null);
   prepare();
   const frame=frames[next],{id,title,chapter,phone,k}=frame;
   const forward=next===index+1;
   index=next;
   document.body.dataset.station=chapter.id;
   document.body.dataset.frame=id;
   document.title=title+' · TeachAI';
   $('#caption').textContent=title;
   $('#counter').textContent=pad(frame.index+1)+' / 07';
   $('#current').textContent=chapter.title;
   $('#prev').disabled=!index;
   $('#next').hidden=next===frames.length-1;
   const game=games.findIndex(g=>g.id===phone);
   const cue=phone?`<span data-game="${phone}">Telefon · ${pad(game+1)} &nbsp; ${games[game].title}</span>`:
     id==='bekotes'?'Tegyétek le a telefont!':id==='belepes'?'Léptetés a szóközzel':ranges[frame.index];
   $('#cue').innerHTML=`<span>${cue}</span><div class="dots" aria-label="${k+1}. lépés / ${chapter.steps.length}">${chapter.steps.map((_,j)=>`<i class="${k===j?'here':k>j?'past':''}"></i>`).join('')}</div>`;
   const args={stage,signal:controller.signal,frame,forward,showModel,qr};
   if(id==='rajz')VisionStage.handwriting(stage,drawing,controller.signal,true);
   else Projection.play(args);
   window.scrollTo(0,0);
 }
 function menu(){
   panel('Az óra menete',chapters.map((c,i)=>
     `<a class="jump" ${frames[index].chapter===c?'aria-current="step"':''} href="#ora/${c.id}"><small>${ranges[i]}</small>${c.title}${icon('right')}</a>`).join('')+
     '<a href="#ora/iras/rajz" class="jump last"><small>R</small>Ugrás az élő rajzhoz '+icon('right')+'</a>');
 }
 function guide(){
   const f=frames[index];
   panel(f.chapter.title,`<p>${f.chapter.note}</p>
     <p><a href="../docs/tananyag/oramenet.md" target="_blank" rel="noopener">A teljes tanári leirat (Markdown)</a></p>
     <div class="shortcuts"><span>Szóköz / →</span> Tovább <span>←</span> Vissza <span>F</span> Teljes képernyő <span>Q</span> QR-kód <span>T</span> Óra indítása / szünet <span>R</span> Élő rajz</div>
     <button id="restart">Időmérő nullázása</button>`);
   $('#restart').onclick=()=>{elapsed=0;started=null;clock();modal.close();};
 }
 function clock(){
   const used=elapsed+(started===null?0:Date.now()-started);
   const left=Math.max(0,1800-Math.floor(used/1000));
   $('#clock').textContent=pad(Math.floor(left/60))+':'+pad(left%60);
   $('#clock').setAttribute('aria-pressed',String(started!==null&&left>0));
   $('#clock').classList.toggle('late',left<=300);
 }
 $('#clock').onclick=()=>{
   if(started===null)started=Date.now();
   else{elapsed+=Date.now()-started;started=null;}
   clock();
 };
 setInterval(clock,500);
 $('#menu').onclick=menu;$('#guide').onclick=guide;
 $('#join').onclick=()=>panel('Csatlakozz a telefonoddal!',qr,'join');
 $('#full').hidden=!document.fullscreenEnabled;
 $('#full').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
   catch{panel('Teljes képernyő','<p>A böngészőben az F11 gombbal is válthatsz.</p>');}
 };
 document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=icon(document.fullscreenElement?'shrink':'expand');});
 $('#prev').onclick=()=>move(index-1);$('#next').onclick=()=>move(index+1);
 document.addEventListener('keydown',e=>{
   if(modal.open||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
   const key=e.key.toLowerCase();
   if(key===' '&&e.target.matches('button:focus-visible'))return;
   if([' ','arrowright','pagedown'].includes(key))move(index+1);
   else if(['arrowleft','pageup'].includes(key))move(index-1);
   else if(key==='home')move(0);
   else if(['end','r'].includes(key))move(frames.length-1);
   else if(key==='j')guide();
   else if(key==='m')menu();
   else if(['f','t','q'].includes(key))$({f:'#full',t:'#clock',q:'#join'}[key]).click();
   else return;
   e.preventDefault();
 });
 document.addEventListener('click',e=>{
   if(e.detail&&e.target.closest('button'))e.target.closest('button').blur();
 });
 window.addEventListener('hashchange',route);
 route();
})();
