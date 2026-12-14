'use strict';
const Activities=(()=>{
 const M=VisionModel,$=q=>document.querySelector(q);
 const pct=v=>(v*100).toFixed(1).replace('.',',')+'%',num=n=>n.toFixed(3).replace('.',',');
 const btn=(a,t,n='')=>`<button data-do="${a}" data-n="${n}">${t}</button>`;
 const list=(a,items)=>items.map((t,i)=>btn(a,t,i)).join('');
 const info=(phase,task,meter,tip,warn=false)=>({phase,task,meter,tip,warn});
 function mount({id,s,render}){
   const actions=$('#actions'),stage=$('#special');
   let timer,cleanup,diagram;
   function stop(){clearInterval(timer);s.running=false;}
   const dispose=()=>{stop();cleanup?.();};
   const by=a=>$('[data-do="'+a+'"]');
   function state(key,n){
     actions.querySelectorAll('[data-do="'+key+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.n===String(n))));
   }
   if(id==='iras')return VisionStage.handwriting({s,render,actions,stage,btn,$,pct});
   if(id==='kep'){
     actions.innerHTML=btn('grid','Bontsd képpontokra')+`<div id="palette">${[0,98,255].map(n=>btn('sample',`<i style="background:rgb(${n},${n},${n})"></i>${n}`,M.grey.indexOf(n))).join('')}${btn('copy','Másolás a résbe')}</div>`;
   }
   if(id==='agy')actions.innerHTML=btn('focus','Közelítés')+btn('back','Távolabb');
   if(id==='sejt'){
     stage.innerHTML='<div id="biological-neuron" class="neuron-experiment bio-section" data-phase="idle">'+NeuronScenes.markup()+'</div>';
     NeuronScenes.mount($('#biological-neuron'),()=>{s.fired=true;render();});
     cleanup=()=>NeuronScenes.mount(null);
   }
   if(id==='suly'){
     stage.innerHTML='<div id="digital-neuron" class="neuron-experiment">'+NeuronDiagram.markup()+'</div>';
     actions.innerHTML='<div class="sensors">'+list('sensor',[...'ABCDE'])+'</div><div class="trials"></div>'+btn('trial','Három zajpróba')+btn('weights','Súlyok vissza');
     const ctrl=new AbortController();
     diagram=NeuronDiagram.mount($('#digital-neuron'),(field,j,d)=>{
       if(field!=='unitWeights')return false;
       s.sensor=j;s.trial=0;s.weights[j]=M.clamp(s.weights[j]+d,-2,2);
       render();return true;
     },(_,j)=>['A jel útja',['A súly megszorozza a jelet.','Az öt szorzat összeadódik.','A ReLU levágja a negatív részt.','Ez a kapu továbbítja a jelet.','Az érzékelő jele.','Ezt kapja a következő réteg.'][j]],()=>{},{signal:ctrl.signal});
     diagram.values({unitInputs:M.signal(s.tick),unitWeights:s.weights});
     diagram.activate('digital');diagram.paint(1,undefined,true);
     timer=setInterval(()=>{if(!document.hidden){s.tick++;render();}},1200);
     cleanup=()=>{ctrl.abort();diagram.dispose();};
   }
   if(id==='el')actions.innerHTML=`<div class="sensor-pair"></div><div class="row">${btn('shift','← Balra',-1)+btn('shift','Jobbra →',1)+btn('check','Itt a széle')}</div>`;
   if(id==='halok')actions.innerHTML=`<div class="row">${btn('plug','A · világosodás','A')+btn('plug','B · sötétedés','B')}</div>
    <div class="row">${list('test',['Bal szél','Jobb szél','Háttér'])}</div>${btn('relu','Kapuk ki')}`;
   if(id==='tanitas')actions.innerHTML=`<div id="manual">${btn('lower','Fél lépés a cél felé')+btn('choose','Iránypróba')}</div>
    <div id="choose">${list('direction',['A · Marad','B · Befelé','C · Kifelé'])}</div>
    <div id="auto"><div class="row">${list('rate',['Apró','Közepes','Nagy'])}</div>
    ${btn('run','Automatikus tanítás')+btn('learn','Egy lépés')+btn('again','Rajthoz')}</div>`;
   if(id==='qwen')actions.innerHTML=`<div class="tape"></div><div id="guess">${btn('predict','3',3)+btn('predict','5',5)}</div>
     <div id="ranking"></div>${btn('sequence','Másik számsor')}<div id="cause">${btn('answer','Az előzmény','context')+btn('answer','A súlyok','weights')}</div>`;

   function advance(){
     if(s.step>=3)return;
     M.learn(s);
     if(s.step>=3||M.loss(s.weights2)<.05)stop();
     render();
   }
   function act(key,n){
     if(key.includes(':'))[key,n]=key.split(':');
     if(key==='grid')s.grid=true;
     if(key==='sample'&&s.grid){
       if(+n===M.hole)key='copy';
       else{s.pixel=+n;s.copied=false;}
     }
     if(key==='copy'&&s.pixel!==null){s.level=M.grey[s.pixel];s.copied=true;}
     if(key==='focus')s.micro=Math.min(2,s.micro+1);
     if(key==='back')s.micro=Math.max(0,s.micro-1);
     if(key==='sensor'){
       s.sensor=+n;
       const sel=$('.diagram-editor select');sel.value='unitWeights-'+n;
     }
     if(key==='weights'){s.weights=M.initial().weights;s.trial=0;}
     if(key==='trial')s.trial=3;
     if(key==='shift'||key==='column'){
       s.column=M.clamp(key==='column'?+n:s.column+(n||1),0,M.side-2);s.found=s.checked=false;
     }
     if(key==='check'){s.checked=true;s.found=s.column===M.best;}
     if(key==='plug'){s.partner=n;s.observed=0;s.cancelled=false;s.relu=true;}
     if(key==='cycle')s.test=(s.test+1)%3;
     if(key==='test')s.test=+n;
     if(key==='relu'&&s.partner==='B'){
       s.relu=!s.relu;
       if(!s.relu){s.cancelled=true;s.observed=0;}
     }
     if(id==='halok'&&s.cancelled&&M.twoEdges(s))s.observed|=1<<s.test;
     if(key==='lower'&&s.mode==='manual')s.weights2=s.weights2.map(w=>(w+1)/2);
     if(key==='move'&&s.mode==='manual')s.weights2=n;
     if(key==='choose'&&M.loss(s.weights2)<1){s.mode='choose';Object.assign(s,M.start());}
     if(key==='direction'&&s.mode==='choose'){
       s.direction=+n;if(+n===1)s.mode='auto';
     }
     if(key==='rate'||key==='again'){
       stop();Object.assign(s,M.start());if(key==='rate')s.rate=+n;
     }
     if(key==='learn')advance();
     if(key==='run'){
       if(s.running)stop();
       else{s.running=true;timer=setInterval(advance,670);advance();}
     }
     if(key==='predict')s.predictions[s.sequence]=+n;
     if(key==='sequence'&&s.predictions[0]!==null)s.sequence=1-s.sequence;
     if(key==='answer')s.answer=n;
     if(key==='block')s.block=+n;
     render();
   }
   function read(){
     const ok=M.solved(id,s);
     if(id==='kep'){
       by('grid').hidden=s.grid;$('#palette').hidden=!s.grid;
       by('copy').disabled=s.pixel===null;
       if(!s.grid)return info('1 / 2 · Mintavétel','Érintsd meg a kettest, és nézd meg a gép szemével!','Folytonos tollvonás','A képet egy rácsra bontjuk. Egy mezőt egyetlen értékkel tárolunk.');
       const v=s.pixel===null?null:M.grey[s.pixel];
       actions.querySelectorAll('[data-do=sample]').forEach(b=>b.setAttribute('aria-pressed',String(M.grey[b.dataset.n]===v)));
       return info('2 / 2 · Javítás',ok?'A vonal újra folytonos.':'Vegyél mintát egy teljesen fekete mezőről, majd érintsd meg a narancssárga rést!',
         `Minta ${v??'–'}  ·  Rés ${s.level}`,ok?'A fekete értéke 0. A vonal szélén szürke mezőket is találsz.':s.copied?'A másolt mező túl világos. Keress sötétebbet!':'Fekete 0 · fehér 255. A szürke a kettő közé esik.',s.copied&&!ok);
     }
     if(id==='agy'){
       by('back').disabled=!s.micro;by('focus').hidden=ok;
       by('focus').textContent=s.micro?'A kiemelt sejt':'Nagyítás a szövetbe';
       return info('Lépték · '+(s.micro+1)+' / 3',['Érintsd meg a nagyítót az agyon!','Kövesd a fényjelet a kiemelt idegsejtig, és koppints rá!','Forgasd körbe a sejtet!'][s.micro],
        ['Az emberi agy','Kapcsolódó sejtek','Egy idegsejt'][s.micro],
        ['Az agy felszíne alatt idegsejtek hálózata dolgozik.','A kapcsolatokon jelek haladnak a sejtek között.','A rövid, elágazó dendritek jeleket fogadnak. A hosszú axon továbbítja a sejt jelét.'][s.micro]);
     }
     if(id==='sejt')return info('Kísérlet · Időzítés','Érintsd meg egyszer a C dendritvéget. Várj, majd koppints rá gyorsan többször!',ok?'Akciós potenciál az axonon':'A–E · Dendritvégek',ok?'A gyors ingerek hatása összeadódott. Elérted a küszöböt.':'Figyeld meg a töltöttségjelzőt két érintés között.');
     if(id==='suly'){
       const v=M.signal(s.tick),out=M.outgoing(s.weights,v[2]);
       diagram.values({unitInputs:v,unitWeights:s.weights,onInput:key=>{
         if(!key.startsWith('inputs-'))return false;
         act('sensor',+key.split('-')[1]);return true;
       }});
       diagram.redraw();state('sensor',s.sensor);
       const wrong=s.weights.some((w,j)=>j!==2&&w!==1);
       const identified=s.sensor===2;
       actions.querySelectorAll('[data-do=sensor]').forEach((el,j)=>{el.textContent='ABCDE'[j]+' · '+v[j];});
       by('trial').disabled=!identified;
       $('.trials').innerHTML=M.trials(s.weights).map((out,j)=>`<span>C = ${M.probes[j]}<b>${s.trial?out+(out===6?' ✓':' ×'):'–'}</b></span>`).join('');
       return info(identified?'2 / 2 · Zajpróba':'1 / 2 · Hibakeresés',identified?'Csak C súlyát állítsd úgy, hogy mindhárom próbán 6 legyen az eredmény. Indítsd el a próbát!':'Figyeld az öt bemenetet, majd érintsd meg az ingadozót!',
        `C = ${v[2]}  ·  Kimenet ${out}  /  Cél 6`,ok?'Három különböző zaj, mindháromszor 6. A nulla súly kiiktatta a hibás jelet.':wrong?'Más súly is megváltozott. A „Súlyok vissza” gombbal helyreállíthatod.':s.sensor!==null&&!identified?'Ez a jel állandó. Figyeld tovább a számokat!':s.trial?'A zaj még hat a kimenetre. Mivel szoroznád meg, hogy eltűnjön?':identified?'A C súlyát a + és − jelekkel módosíthatod.':'A negatív súly levon az összegből.',wrong||!!s.trial&&!ok);
     }
     if(id==='el'){
       const [a,b]=M.pair(s.column),out=M.scores[s.column];
       $('.sensor-pair').innerHTML=`<span>Bal <b>${a}</b></span> → <span>Jobb <b>${b}</b></span><strong>Jel ${out}</strong>`;
       by('shift').disabled=!s.column;$('[data-do=shift][data-n="1"]').disabled=s.column===10;
       return info('8. sor · Jobb mínusz bal','Csúsztasd a keretet a legnagyobb világosodáshoz! Keress legalább 150-es jelet.',
        `${s.column+1}. pár  ·  ${a} → ${b}  ·  Jel ${out}`,ok?'Megvan a jobb szél! A szűrő most az egész képen megkeresi a világosodást.':b<a?'Itt belépünk a tintába. A különbség negatív, ezért a ReLU nullát ad.':a===b?'Azonos fényesség. Itt nincs él.':out>=150?'Erős jel! Ellenőrizd a választ.':'Világosodik, de keress nagyobb ugrást!',s.checked&&!ok);
     }
     if(id==='halok'){
       const {a,b,total}=M.atCircuit(s),[l,r]=M.pair(M.examples[s.test]);
       state('test',s.test);state('plug',s.partner);
       by('relu').disabled=s.partner!=='B';by('relu').textContent=s.relu?'ReLU-kapuk ki':'ReLU-kapuk be';
       const paired=s.partner==='B';
       return info(!paired?'1 / 3 · Bekötés':!s.cancelled||!s.relu?'2 / 3 · Kapuk':'3 / 3 · Ellenőrzés',
         !paired?'Melyik ágat kötnéd be, hogy a sötétedést is lásd?':!s.cancelled?'Kapcsold ki a két ReLU-kaput! Mi történik az összeggel?':!s.relu?'Kapcsold vissza a kapukat, hogy csak a pozitív jel jusson tovább!':ok?'Mindkét él jelet ad. Próbáld ki a hátteret is!':'Próbáld ki a vonal másik szélét is!',
         `${l} → ${r}   ·   A ${a}   ·   ${s.partner||'–'} ${b}   ·   Összeg ${total}`,
         s.partner==='A'?'Két egyforma érzékelő ugyanazt az élt látja.':!paired?'A bal szélen sötétedik. Az A ág itt 0-t ad.':!s.relu?'Az ellentétes különbségek kioltják egymást.':s.test===2?'Az egyenletes fehér háttérre egyik ág sem jelez.':`A ${s.test?'jobb':'bal'} szélen a${s.test?'z A':' B'} ág jelez. A másik kapu nullát enged tovább.`,s.partner==='A');
     }
     if(id==='tanitas'){
       const loss=M.loss(s.weights2);
       for(const key of ['manual','choose','auto'])$('#'+key).hidden=key!==s.mode;
       by('choose').disabled=loss>=1;state('rate',s.rate);
       by('run').textContent=s.running?'Szünet':'Automatikus tanítás';
       by('run').disabled=s.step>=3||ok;by('learn').disabled=s.running||s.step>=3||ok;
       const meter=`Súlyok ${s.weights2.map(num).join(' és ')}  ·  Hiba ${num(loss)}`;
       if(s.mode==='manual')return info('1 / 3 · Kézi próba','Húzd a golyót lejjebb, majd indítsd az iránypróbát!',meter,loss<1?'Csökkent a hiba. Most nézzük ugyanonnan indulva a lehetséges irányokat.':'Kezdetben a hiba 1. A karika a völgy alja.');
       if(s.mode==='choose')return info('2 / 3 · Azonos rajt','Melyik lépés csökkentené a hibát?',meter,s.direction===2?'Kifelé a hiba 2,25-re nőne.':s.direction===0?'Ha helyben maradsz, a hiba is 1 marad.':'A lejtés megmutatja, merre változtassunk a súlyokon.',s.direction!==null);
       return info('3 / 3 · Gradiensmódszer','Válassz lépésméretet, és vidd a hibát 0,05 alá legfeljebb három lépésből!',meter,
         !s.step?'Minden méretnél ugyanonnan indul a tanítás.':`${s.step}. lépés · ${num(s.previous)} → ${num(loss)}. `+(ok?'Közel a minimumhoz.':loss>s.previous?'A nagy lépés túllő a célon. Válassz kisebbet!':s.step===3?'Ez túl lassú. Válassz nagyobbat!':'A hiba csökken.'),s.step>0&&loss>s.previous);
     }
     const n=s.sequence,seq=M.sequences[n],seen=s.predictions[n]!==null,both=s.predictions.every(v=>v!==null);
     $('.tape').textContent=seq.input.join(', ')+', …';
     $('#guess').hidden=seen;$('#cause').hidden=!both;
     by('sequence').hidden=!seen;
     $('#ranking').innerHTML=seen?seq.ranked.slice(0,2).map(([v,p])=>`<div><b>${v}</b> ${pct(p)}<i style="width:${100*p}%"></i></div>`).join(''):'';
     return info('Qwen · Rögzített futás '+(n+1)+' / 2',both?'Mi változott a két futás között?':seen?'Nézd meg a másik számsort is!':'Tippelj! Melyik számjegyet folytatná a modell a vessző és szóköz után?',
      s.block?`${s.block}. blokk · 896 → 4864 → 896`:'Qwen2.5 · 24 blokk · 490 millió paraméter',
      ok?'Mindkét sor vége 4, mégis más a folytatás. Az előzmény számít, a súlyok maradtak.':s.answer?'Ugyanazt a modellt futtattuk kétszer. Nézd meg a sor elejét!':seen?`A tipped ${s.predictions[n]}. A legtöbb pontot a${n?' 3':'z 5'} kapta. A két legerősebb tippet látod.`:'A lapok egy-egy feldolgozóblokkot jelölnek. A modellel előre lefuttattuk ezt a két példát.',s.answer==='weights');
   }
   return {act,read,dispose,theme:()=>diagram?.redraw()};
 }
 return {mount};
})();
