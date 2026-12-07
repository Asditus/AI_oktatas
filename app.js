'use strict';
const $=s=>document.querySelector(s);
const neuronChecks={
 bio:'bioActivation',digital:'neuronWeights',network:'networkEffect',layered:'networkLayers',
 wide:'wideConnections',qwen:'qwenBlocks'
};
const modules=[
 new CourseModule({
  id:'jel-utja',level:1,minutes:12,title:'A digitális neuron',
  summary:'Indíts jelet egy idegsejtben, majd állítsd be a digitális párját.',
  intro:'Mi az a digitális neuron, és hogyan építünk belőle neurális hálózatokat?',
  activity:networkActivity,handle:playNetwork,checks:Object.values(neuronChecks),
  ready:s=>Object.values(neuronTasks(s)).every(Boolean),
  takeaway:'A digitális neuron súlyoz és összead. A ReLU a negatív összeget nullára állítja, a pozitív összeget továbbadja. Ebből a műveletből hálót építhetünk.'
 }),
 new CourseModule({
  id:'folytatas',level:1,minutes:4,title:'Tippeld meg a folytatást',
  summary:'Ugyanaz a mondatkezdés, eltérő esélyek.',
  intro:'Luca a fesztivál két helyszínén is nagy levegőt vesz. Tippeld meg mindkét helyzetben, mi történik ezután!',
  activity:predictionActivity,handle:playPrediction,initial:()=>({tips:[],scene:0}),checks:['pair','clue'],ready:s=>s.tips[0]!=null&&s.tips[1]!=null,
  missing:'Tippelj mindkét helyszínen.',
  takeaway:'Ugyanaz a folytatás az egyik előzmény után várható, a másik után meglepő lehet.'
 }),
 new CourseModule({
  id:'tokenek',level:1,minutes:4,title:'Szövegből darabok',
  summary:'Nézd meg, hogyan darabolja a szöveget a Qwen.',
  intro:'A büfé plakátján több tortás szó szerepel. Fedd fel, milyen darabokra bontja őket a Qwen, és nézd meg a darabok azonosítóit!',
  activity:tokensActivity,handle:playTokens,initial:()=>({sample:0,mode:0,seen:{}}),checks:['split','splitNew'],
  ready:s=>s.seen[0]&&s.seen[1]&&s.numbered,
  missing:'Nézd meg a torta és a tortákról tokenjeit, majd válts azonosítókra.',
  takeaway:'A token a szöveg egy darabja. A tokenizer minden darabhoz azonosítót rendel.'
 }),
 new CourseModule({
  id:'tanitas',level:2,minutes:6,title:'A modell tanul',
  summary:'Változtasd meg a súlyokat, aztán csak a kérdést.',
  intro:'Gyakoroltass egy kis modellt a fesztiválról szóló mondatokon, majd tedd próbára egy új részlettel!',
  activity:trainingActivity,handle:playTraining,initial:()=>({n:0,c:0}),checks:['fit','use','remember'],ready:s=>s.n>=51&&s.changed,
  missing:'Fejezd be a tanítást, és próbáld ki a gyertya nélküli mondatot.',
  takeaway:'Tanításkor a súlyok változnak. Egy új üzenetre a modell a meglévő súlyaival válaszol.'
 }),
 new CourseModule({
  id:'kontextus',level:2,minutes:5,title:'Mit lát a modell?',
  summary:'Hozd vissza a hiányzó előzményt, aztán építs választ.',
  intro:'A fesztivál szervezői hosszú chatben egyeztetnek a próbáról. Nézd meg, mely üzenetek jutnak el az asszisztenshez, majd próbáld ki a válasz építését!',
  activity:contextActivity,handle:playContext,initial:()=>({chat:0,path:[]}),checks:['window','attention','prefix','chance'],
  ready:s=>s.overflowSeen&&s.reminded&&s.drew&&s.topPicked,
  missing:'Próbáld ki a hosszú chatet és az emlékeztetőt. A mondatépítőben válaszd a legesélyesebb darabot, és sorsolj is.',
  takeaway:'A modell az elé kerülő tokenekből számol. Minden kiválasztott token a következő lépés előzményévé válik.'
 }),
 new CourseModule({
  id:'igazsag',level:3,minutes:4,title:'Jól hangzik. Igaz is?',
  summary:'Nézz utána, mi történt valójában Lucával.',
  intro:'A fesztivál beszámolójába bekerülne egy születésnapi jelenet. A chatbot magabiztosan leírta a részleteket. Ellenőrizd az állításait Luca üzenetével!',
  activity:evidenceActivity,handle:playEvidence,checks:['fact','clap','candles'],ready:s=>s.opened,
  missing:'Nyisd meg Luca üzenetét, majd ellenőrizd a három állítást.',
  takeaway:'A modell egy hihető mondatot is folytathat téves részlettel. Az állítást egy megfelelő forrás támasztja alá.'
 }),
 new CourseModule({
  id:'forras',level:3,minutes:6,title:'Add oda a hiányzó információt!',
  summary:'Próbáld ki a mellékletet és a keresőeszközt.',
  intro:'A fesztivál buszbeosztását most te készíted el. Figyeld meg, mit tud kezdeni az asszisztens ezzel a friss információval!',
  activity:sourcesActivity,handle:playSources,initial:()=>({bus:0,rev:0}),checks:['unknown','row','revision','access','searchLine'],
  ready:s=>s.rev&&s.attached==='list'&&s.searchOpen&&s.searchSource===1,
  missing:'Add át az új beosztást, majd keresd meg a friss szervezői közleményt.',
  takeaway:'A csatolmány és a kereső az adott válaszhoz adhat új információt. A forrás pontos sora és változata is számít.'
 }),
 new CourseModule({
  id:'plakat',level:4,minutes:7,title:'Mehet a plakátra?',
  summary:'Döntsd el, mit közölnél a chatbot ajánlójából.',
  intro:'Közeleg a fesztivál. Szerkesztőként neked kell ellenőrizned a chatbot programajánlóját, mielőtt kikerül a bejárathoz.',
  activity:editorialActivity,handle:playEditorial,initial:()=>({evidence:[]}),checks:['publishTime','publishFree','publishParking'],
  ready:s=>s.evidence.includes(0)&&s.evidence.includes(1),
  missing:'Nézd meg az eredeti plakátot és a friss szervezői közleményt.',
  takeaway:'Nyisd meg a forrást, ellenőrizd a dátumot, és keresd meg a konkrét állítást igazoló sort.'
 })
];
const levelNames=['Alapok','A modell működése','Valóság és források','Ellenőrzés a gyakorlatban'];
const legacyRoute=['','folytatas','jel-utja','tokenek','tanitas','igazsag','forras','plakat'];
const key='TeachAI.modules.1';
let progress={}, m=null, s=null, returnTo=null, completionMessage='';
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data&&typeof data==='object'&&!Array.isArray(data))progress=data;
 else importLegacy(JSON.parse(localStorage.getItem('TeachAI.1')));
}catch{$('#warning').hidden=false}
function importLegacy(old){
 if(!old?.q)return;
 const fields={
  folytatas:['tips','scene'], 'jel-utja':['block'],
  tokenek:['sample','mode','seen','numbered'], tanitas:['n','c','flip','changed'], igazsag:['opened'],
  forras:['bus','created','rev','attached'], kontextus:['path','drew','drawText']
 };
 for(const mod of modules){
  if(!fields[mod.id])continue;
  const record=mod.state(progress);
  for(const name of fields[mod.id])if(old[name]!=null)record.state[name]=old[name];
  for(const id of mod.checks)if(old.q[id])record.state.q[id]=old.q[id];
  record.visited=Object.keys(record.state.q).length>0;
  record.completed=mod.canFinish(record.state);
 }
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(progress))}catch{$('#warning').hidden=false}
}
const solved=id=>!!s.q[id]?.ok;
const done=mod=>progress[mod.id]?.completed===true;
const count=()=>modules.filter(done).length;
const allowed=mod=>mod.isOpen(modules,progress);
const moduleUrl=mod=>'#modul/'+mod.id;
const button=(label,action,value='',cls='',attr='')=>`<button class="${cls}" data-a="${action}" data-v="${value}" ${attr}>${label}</button>`;
const tabs=(labels,a,v)=>'<div class="row">'+labels.map((l,i)=>button(l,a,i,i===v?'selected':'',`aria-pressed="${i===v}"`)).join('')+'</div>';
const box=(title,body,cls='')=>`<section class="box ${cls}"><h2>${title}</h2>${body}</section>`;
const note=msg=>`<p class="note">${msg}</p>`;
const caption=msg=>`<p class="caption">${msg}</p>`;
function feedback(id){
 const [,opts,right,hint,why]=questions(s)[id], a=s.q[id]||{};
 return `${a.ok?'<p class="good">✓ '+why+'</p>':a.help||a.errors?'<p class="hint">'+(a.errors?'Próbáld újra! ':'')+hint+'</p>'+button('Megoldás és magyarázat','reveal',id,'link'):button('Kérek egy tippet','hint',id,'link')}
 ${a.reveal&&!a.ok?note('Jelöld be ezt a választ: <strong>'+opts[right]+'</strong>. '+why):''}`;
}
function answerButton(id,index,label){
 const a=s.q[id]||{};
 return button(label,'answer',id+'-'+index,a.pick===index?(a.ok?'right':'wrong'):'',a.ok?'aria-disabled="true"':'');
}
const quiz=id=>{
 const [q,opts]=questions(s)[id], a=s.q[id]||{};
 return `<section class="quiz" id="q-${id}"><div class="tag">Ellenőrzés ${a.ok?' · ✓':''}</div>
 <h3>${q}</h3><div class="options">${opts.map((o,i)=>answerButton(id,i,'<b>'+String.fromCharCode(65+i)+'</b>'+o)).join('')}</div>
 ${feedback(id)}
 </section>`;
};
function moduleCard(mod){
 const available=allowed(mod);
 const complete=done(mod);
 const active=available&&progress[mod.id]?.visited&&!complete;
 const status=available?(complete?'✓ Kész':active?'Folytatható':'Megnyitható'):'Zárolva';
 const body=`<span class="card-meta"><span>${mod.minutes} perc</span><span>${status}</span></span>
 <strong class="card-title">${mod.title}</strong><span class="card-summary">${mod.summary}</span>
 <span class="card-arrow" aria-hidden="true">${available?'↗':'–'}</span>`;
 return available?`<a class="module-card${complete?' complete':''}" data-module="${mod.id}" href="${moduleUrl(mod)}">${body}</a>`
  :`<div class="module-card locked" data-module="${mod.id}">${body}</div>`;
}
function moduleMap(){
 return `<section id="kezdes" class="module-map" aria-labelledby="map-title">
 <div class="map-heading"><h2 id="map-title" tabindex="-1">Tanulási modulok</h2>
 <p>Válassz modult az elérhető szinten. A következő szint akkor nyílik meg, ha az előző összes modulja kész.</p></div>
 ${completionMessage?note(completionMessage):''}
 ${levelNames.map((name,i)=>{
  const group=modules.filter(mod=>mod.level===i+1);
  const unlocked=group.some(allowed);
  return `<section class="module-level" data-level="${i+1}" data-open="${unlocked}">
   <div class="level-heading"><h3>${i+1}. szint <span>·</span> ${name}</h3>
   <span>${group.filter(done).length} / ${group.length} kész</span></div>
   <div class="module-grid" style="--columns:${Math.min(3,group.length)}">${group.map(moduleCard).join('')}</div>
  </section>`;
 }).join('')}
 </section>`;
}
function home(){
 return `<div class="opening"><section class="hero"><div class="hero-frame">
 <div class="hero-content">
   <p class="hero-meta">Interaktív tanóra <span></span> 45 perc</p>
   <h1>Bevezetés a<br> Mesterséges intelligencia <em>világába</em></h1>
 </div>
 <div class="hero-subject">
   <img class="hero-human" src="hero-brain.webp?v=1.1.1" width="1440" height="960" alt="Emberi agyat ábrázoló, barackszínű szobor. A modell helyén jelképes neurális háló is megjeleníthető." fetchpriority="high">
   <img class="hero-network" src="hero-network.svg?v=1.1.1" alt="" width="960" height="640">
   <canvas id="brain-model" aria-label="Térbeli agymodell. A nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít, az Enter kiválasztja a középső neuront, a Home visszaállítja a nézetet." tabindex="-1"></canvas>
 </div>
 <div class="hero-bottom">
   <div class="hero-controls">
     <p class="brain-hint">Húzás · Forgatás <span></span> Shift + görgő · Nagyítás</p>
     <button class="hero-zoom" type="button" data-zoom="out" aria-label="Agy kicsinyítése" hidden>−</button>
     <button class="hero-zoom" type="button" data-zoom="in" aria-label="Agy nagyítása" hidden>+</button>
     <button class="hero-reset" type="button" aria-label="Agy alapnézete" hidden>↺</button>
     <button class="hero-pause" type="button" aria-label="Forgás szüneteltetése" aria-pressed="false" hidden>Ⅱ</button>
     <button class="hero-toggle" type="button" aria-pressed="false">Mutasd a hálót</button>
   </div>
   <div class="hero-actions"><a class="btn primary" href="#kezdes">Kezdjük el <span aria-hidden="true">↓</span></a></div>
 </div>
 <aside class="neuron-panel" aria-label="A kiválasztott neuron kapcsolatai" hidden>
  <button class="neuron-close" type="button" aria-label="Neuron adatlapjának bezárása">×</button>
  <p class="neuron-eyebrow">Szemléltető háló</p>
  <h2 aria-live="polite"></h2>
  <p class="neuron-count"></p>
  <table><thead><tr><th scope="col">Kapcsolódó pont</th><th scope="col">Súly</th></tr></thead><tbody></tbody></table>
  <button class="neuron-focus" type="button">Nagyíts erre a neuronra</button>
  <p class="neuron-note">A súly a kapcsolat hatását jelzi. A szemléltető értékek nem mért adatok vagy egy betanított modell súlyai.</p>
 </aside>
 </div></section></div>${moduleMap()}`;
}
function lessonEnding(mod){
 const complete=mod.canFinish(s);
 const hint=mod.ready(s)?'Válaszolj az ellenőrző kérdésekre. '+button('Mutasd','missing','','link'):mod.missing;
 return `${complete?box('Amit kipróbáltál',`<p>${mod.takeaway}</p>`):caption(hint)}
 <nav class="footnav" aria-label="Modul lezárása">
 <a class="btn" href="#kezdes">${done(mod)?'Vissza a modulokhoz':'Vissza a modulokhoz, később folytatom'}</a>
 ${complete?button('Befejezem a modult','finish','','primary'):''}
 </nav>`;
}
function lesson(mod){
 return `<article class="lesson" data-current-module="${mod.id}">
 <div class="lesson-heading">
 <a class="map-back" href="#kezdes">← Modulok</a>
 <div class="tag">${mod.level}. szint <span></span> ${mod.minutes} perc</div>
 <h1 tabindex="-1">${mod.title}</h1>
 <p class="lead">${mod.intro}</p></div>
 ${mod.activity(s)}
 ${mod.id==='jel-utja'?'':`<section class="module-ending">${lessonEnding(mod)}</section>`}</article>`;
}
function render(){
 const el=document.activeElement, a=el?.dataset?.a,v=el?.dataset?.v;
 const main=$('#main');
 const openDetails=[...main.querySelectorAll('details[id][open]')].map(el=>el.id);
 const savedStory=main.querySelector('.neuron-story');
 $('#meter').innerHTML=`<span>${count()} / ${modules.length}</span><progress value="${count()}" max="${modules.length}" aria-label="Teljesített modulok"></progress>`;
 if(m)main.innerHTML=lesson(m);
 else main.innerHTML=home();
 if(savedStory)main.querySelector('.neuron-story')?.replaceWith(savedStory);
 openDetails.forEach(id=>{const el=document.getElementById(id);if(el)el.open=true});
 const state=s;
 NeuronScenes.mount($('#biological-neuron'),()=>{
  state.bioFired=true;
  updateNeuronAccess();
  save();
 });
 Architecture.mount($('#qwen-scene'),s?.block||0,block=>act('block',String(block)));
 NeuronStory.mount($('.neuron-story'),stepNeuron,explainNeuronPart,showWideSample);
 ActivationCurves.paint();
 updateNeuronAccess();
 BrainHero.mount($('.hero-subject'));
 if(a) document.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});
 save();
}
const endings=['elfújta a gyertyákat','énekelni kezdett','eltüsszentette magát'];
const scenes=['a születésnapi tortája fölé','a színpadon a mikrofonhoz'];
const sceneChances=[[74,18,8],[3,86,11]];
function predictionActivity(s){
 return `<section class="story dark" aria-label="Luca története">
 ${tabs(['Születésnap','Színpad'],'scene',s.scene)}
 <blockquote>Luca <em>${scenes[s.scene]}</em> hajolt, nagy levegőt vett, és…</blockquote>
 <p>Válaszd a szerinted legvalószínűbb folytatást!</p>
 ${tabs(endings,'tip',s.tips[s.scene])}
 ${s.tips[s.scene]!=null&&!m.ready(s)?button('Másik helyszín →','scene',1-s.scene,'primary'):''}
 </section>`+(m.ready(s)?box('Hogyan változtak az esélyek?',`
 <p>Válts helyszínt, és figyeld a sávokat!</p>
 ${tabs(['Torta','Színpad'],'compareScene',s.scene)}
 ${endings.map((ending,i)=>probabilityBar(ending,sceneChances[s.scene][i])).join('')}
 ${caption('Szemléltető esélyek a három befejezésre.')}
 <p>A <strong>nyelvi modell</strong> is a szöveg előzménye alapján becsüli meg, melyik folytatás mennyire valószínű.</p>`)
 +quiz('pair')+quiz('clue'):'');
}
const letters=['A','B','C','D','E'];
const reluParts=[
 ['Súlyok','A neuron minden bemenethez külön súlyt rendel. A súly határozza meg, mennyit ad hozzá az adott bemenet a súlyozott összeghez.'],
 ['Összeg','A + korong összeadja az öt szorzatot. Ugyanez a szám a kapuhoz és a jobb oldali szorzóhoz is eljut.'],
 ['Kapu','A ≥ 0 kapu negatív összegre 0-t ad. Nullánál és pozitív összegnél 1-et ad.'],
 ['Szorzó','A jobb oldali korong összeszorozza a súlyozott összeget a kapu 0 vagy 1 értékével. A kimenet így 0 vagy maga az összeg.'],
 ['Rögzített bemenet','Ebben a feladatban minden bemenet értéke 1. Az összeg ezért közvetlenül a súlyoktól függ.'],
 ['Kimenet','A neuron a pozitív összeget továbbadja. Nulla vagy negatív összegből 0 lesz.']
];
const layerTitles=['1. réteg','2. réteg · rejtett','3. réteg'];
const layerDetails={
 layered:[
  'Öt neuront tartalmaz. Az öt bemenetből öt értéket számol, és ezeket a második rétegnek adja tovább.',
  'A rejtett réteg az első réteg eredményeiből számol. Saját eredményeit a következő réteg kapja meg, így azok a háló belsejében maradnak.',
  'Az utolsó réteg öt neuronjának eredménye adja a háló öt kimenetét.'
 ],
 wide:[
  'Az első rétegben 5 × 3 neuron van. Mindegyik az összes bemenetet megkapja, mindhárom bemeneti síkról.',
  'A rejtett rétegben 15 neuron dolgozik az első réteg jelein. Eredményüket a következő réteg kapja.',
  'Az utolsó réteg mindegyik neuronja a rejtett réteg mind a 15 értékét megkapja, majd kiadja a saját eredményét.'
 ]
};
function explainNeuronPart(phase,index){
 if(phase==='network'){
  const weights=Lab.denseWeights(0,index,5,s.configured);
  return [`${index+1}. neuron · 5 súly`,weights.map((weight,i)=>letters[i]+' × '+weight).join(' · ')];
 }
 if(phase==='networkIO')return index===3?['Bemenet','Mind az öt neuron megkapja ezt az értéket.']:
  ['Kimenet','Mindegyik kimenet egy neuron eredménye.'];
 if(phase==='layered'&&index===1&&!s.layeredObserved){
  s.layeredObserved=true;
  updateNeuronAccess();
  save();
 }
 return phase==='digital'?reluParts[index]:[layerTitles[index],layerDetails[phase][index]];
}
function neuronTask(phase,description,controls=''){
 return `<div class="neuron-task"><h3>Feladat</h3><p>${description}</p>${controls}
  <p class="neuron-task-status" data-neuron-status="${phase}" role="status" hidden></p>
 </div>`;
}
function neuronCheckpoint(phase,next,label){
 const onward=next?`<p>Most már továbbgörgethetsz.</p>
  <button type="button" class="primary" data-neuron-go="${next}">${label} ↓</button>`:
  `<p>${m.takeaway}</p>${button('Befejezem a modult','finish','','primary')}`;
 return `<div class="neuron-panel-text neuron-checkpoint" data-neuron-checkpoint="${phase}" hidden>
  ${quiz(neuronChecks[phase])}
  <div class="neuron-proceed" hidden>${onward}</div>
 </div>`;
}
function bioViewer(){
 return `<div class="neuron-viewer">
 <div class="neuron-viewport">
  <div class="neuron-frame" aria-hidden="true"></div>
  <canvas class="neuron-geometry" tabindex="0" aria-label="Forgatható emberi idegsejt. Az 1–5 gomb ingerli az A–E bemenetet. A Page Up és Page Down a sejtrészek között léptet. A nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít."></canvas>
  <canvas class="neuron-effects" aria-hidden="true"></canvas>
  <div class="bio-annotations" role="group" aria-label="Ingerelhető dendritvégek">
   ${letters.map((l,i)=>`<button class="bio-tip" type="button" data-contact="${i}" aria-label="${l} bemenet ingerlése" title="${l} dendritvég"><span>${l}</span></button>`).join('')}
   <div class="bio-leader" hidden aria-hidden="true"><svg width="100%" height="100%"><path></path><circle r="2.4"></circle></svg></div>
   <aside class="bio-label" aria-live="polite" hidden><h3></h3><p></p></aside>
  </div>
  <label class="neuron-charge">Ingerlés a küszöbhöz képest <progress max="1" value="0"></progress></label>
 </div>
 <div class="neuron-stage-controls">
 <div class="neuron-toolbar">
  <div class="neuron-camera">
   <button type="button" data-neuron-camera="-1" aria-label="Neuron kicsinyítése">−</button>
   <button type="button" data-neuron-camera="1" aria-label="Neuron nagyítása">+</button>
   <button type="button" data-neuron-camera="home" aria-label="Neuron alapnézete">↺</button>
  </div>
 </div>
 <p class="neuron-status" role="status">Érintsd meg többször egy dendrit végét!</p>
 </div>
 </div>`;
}
function wideReadouts(){
 return `<div class="wide-readouts">
  ${[['input','Bemenet · 5 × 3'],['value','Kimenet · 5 × 3']].map(([key,title])=>`
   <table><caption>${title}</caption>
    <thead><tr><td></td>${letters.map(letter=>`<th scope="col">${letter}</th>`).join('')}</tr></thead>
    <tbody>${['Hátsó','Középső','Elülső'].map((row,plane)=>`
     <tr><th scope="row">${row}</th>${letters.map((_,i)=>`<td data-wide-${key}="${plane*5+i}">–</td>`).join('')}</tr>`
    ).join('')}</tbody>
   </table>`).join('')}
  <button type="button" data-wide-next>Következő minta</button>
 </div>`;
}
function networkActivity(state){
 const [min,max,initial]=Lab.neuronControls.unitWeights;
 state.unitWeights=letters.map((_,i)=>{
  const value=state.unitWeights?.[i];
  return Number.isInteger(value)?Math.max(min,Math.min(max,value)):initial;
 });
 if(state.configured)state.networkInputs??=[...(state.inputs??Lab.unitInputs)];
 const bridge=chapter=>`<div class="neuron-bridge" data-bridge="${chapter}" aria-hidden="true"></div>`;
 return `<div class="neuron-story" data-scene="bio">
 <div class="neuron-stage">
  <div class="neuron-backdrop" aria-hidden="true"></div>
  <div class="neuron-stage-content">
  <p class="neuron-scene-title" aria-hidden="true">
   <span>Az emberi idegsejt</span><span>A digitális neuron</span>
   <span>A neurális háló</span><span>Úton a bonyolult hálók felé</span>
   <span>A térbeli háló</span><span>A Qwen felépítése</span>
  </p>
  <div class="neuron-experiment bio-section" id="biological-neuron" data-phase="idle">${bioViewer()}</div>
  <div class="neuron-experiment" id="digital-neuron" inert>${NeuronDiagram.markup()}</div>
  <div class="neuron-scan" aria-hidden="true"></div>
  <div class="neuron-experiment qwen-frame" id="qwen-neuron" inert>
   <div class="qwen-model">
    <canvas id="qwen-scene" tabindex="0" aria-label="A Qwen 24 blokkja 3D-ben. Nyilakkal forgatható. A Shift billentyű és a görgő nagyít vagy kicsinyít. A blokkot kattintással vagy a csúszkával választhatod ki."></canvas>
    ${NeuronProjection.annotationMarkup()}
   </div>
   <div class="neuron-camera">
    <button type="button" data-camera="-1" aria-label="Qwen kicsinyítése">−</button>
    <button type="button" data-camera="1" aria-label="Qwen nagyítása">+</button>
    <button type="button" data-camera="home" aria-label="Qwen alapnézete">↺</button>
   </div>
  </div>
  </div>
 </div>
 <div class="neuron-reading">
 <section class="neuron-chapter" data-neuron-chapter="bio" aria-labelledby="bio-title">
 <div class="neuron-panel-text">
  <h2 id="bio-title" tabindex="-1">Az emberi idegsejt</h2>
  <p>Az emberi agyban idegsejtek, más néven neuronok működnek. Ha a dendritjeiken érkező ingerek együttes hatása eléri a küszöböt, a neuron <strong>akciós potenciált</strong> indít. Ez egy elektromos jel, amely végigterjed az axonon. Az axonvégződéseken keresztül a neuron jelet ad át a hozzá kapcsolódó idegsejteknek.</p>
  <details id="neuron-plasticity"><summary>További olvasnivaló</summary>
   <h3>A változó neuron</h3>
   <p>Az emberi agy idegsejtjeinek kapcsolatai változhatnak. A gyakran együtt tüzelő neuronok kapcsolatai megerősödhetnek, más kapcsolatok meggyengülhetnek vagy meg is szűnhetnek. A dendritek és az axon elágazásai is növekedhetnek és átalakulhatnak. Az idegrendszer változásra való képességét <strong>neuroplaszticitásnak</strong> nevezzük.</p>
   <h3>A 3D-s idegsejt forrása</h3><p>A dendritfa a NeuroMorpho.Org <a href="https://neuromorpho.org/neuron_info.jsp?neuron_name=04a_pyramidal4aACC">NMO_01051</a> emberi piramissejt-rekonstrukciójára épül. Az ábrán a dendritágak arányait a láthatósághoz igazítottuk. A sejttest áttetszősége, a színek, az axon és a felvillanás az oktatást szolgáló szemléltető elemek.</p>
  </details>
  ${neuronTask('bio','Vizsgáld meg az emberi idegsejtet, és váltsd ki rajta az akciós potenciált! Meg tudod egyedül nevezni a neuron egyes részeit?',`
   <p class="caption">Az ingerléshez kattints gyorsan többször egy dendritvégre. A részek nevét és szerepét az ábrára kattintva ellenőrizheted. A Shift billentyű és a görgő nagyít vagy kicsinyít.</p>`)}
 </div>
 ${neuronCheckpoint('bio','digital','Tovább a digitális neuronhoz')}
 </section>
 <div data-neuron-after="bio" hidden>
 ${bridge('digital')}
 <section class="neuron-chapter" data-neuron-chapter="digital" aria-labelledby="digital-title" inert>
 <div class="neuron-panel-text">
  <h2 id="digital-title" tabindex="-1">A digitális neuron</h2>
  <p>A digitális neuron az emberi idegsejt digitális modellje. A bemeneteket egy közös kimenetté alakítja. A súlyozott összeg akkor jut tovább, ha pozitív. Ha nulla vagy negatív, a kimenet 0.</p>
  <p>Kattints a korongokra a műveletek magyarázatáért! A vezetékek fölött az aktuális értékek látszanak. Az első súlymódosítás után a fény balról jobbra követi a jel útját.</p>
  ${ActivationCurves.reading()}
  ${neuronTask('digital','Mind az öt bemenet rögzített <strong>1</strong>. Kezdetben minden súly −1, így a kimenet 0. Állítsd be csak a súlyokat úgy, hogy a kimenet <strong>6</strong> legyen!')}
 </div>
 ${neuronCheckpoint('digital','network','Tovább a hálóhoz')}
 </section>
 <div data-neuron-after="digital" hidden>
 ${bridge('network')}
 <section class="neuron-chapter" data-neuron-chapter="network" aria-labelledby="network-title" inert>
 <div class="neuron-panel-text">
  <h2 id="network-title" tabindex="-1">A neurális háló</h2>
  <p>A digitális neuronok nem önmagukban érdekesek. Ezeket egymás mellé és egymás után helyezve hálózatokat, úgynevezett neurális hálókat kapunk. A neurális háló digitális neuronok összekapcsolt csoportja. Ez számok egy csoportját, jelen esetben 5 bemenő egész számot alakít át. Az eredménye 5 másik egész szám.</p>
  <p>Az öt bemenet mind az öt neuronhoz eljut. Minden gömb öt saját súllyal és ReLU-val számol ki egy kimenetet.</p>
  <details><summary>További olvasnivaló</summary><p>Egy neuron öt súlyt használ, így az öt neuron összesen 25 súllyal számol. A középső gömb az előző feladatban beállított súlyaidat használja.</p></details>
  ${neuronTask('network','Válassz két gömböt, és hasonlítsd össze az öt súlyukat! Módosíts egy A–E bemenetet, és figyeld meg a kimeneteket!')}
 </div>
 ${neuronCheckpoint('network','layered','Adj hozzá rétegeket')}
 </section>
 <div data-neuron-after="network" hidden>
 ${bridge('layered')}
 <section class="neuron-chapter" data-neuron-chapter="layered" aria-labelledby="layered-title" inert>
 <div class="neuron-panel-text">
  <h2 id="layered-title" tabindex="-1">Úton a bonyolult hálók felé</h2>
  <p>Az egymás mellett számoló neuronok egy <strong>réteget</strong> alkotnak. Három réteg egymás után alakít át egy öt számból álló sorozatot öt másik számmá.</p>
  <p>Két másodpercenként új bemenet érkezik. Kövesd a fényt a rétegeken át! Csak akkor jelenik meg az öt új kimenet, amikor a jel végigér.</p>
  <details><summary>További olvasnivaló</summary>
  <p><strong>5 × 5 × 3 = 75 súly.</strong> Rétegenként öt neuron van, neurononként öt súllyal. A középső réteg számai belső értékek. A harmadik réteg ezeket használja a kimenetek kiszámításához.</p>
  </details>
  ${neuronTask('layered','Kövesd egy új számsor útját a kimenetig. Kattints a középső felhőre, és keresd meg, miért hívjuk rejtett rétegnek!')}
 </div>
 ${neuronCheckpoint('layered','wide','Szélesítsd a hálót')}
 </section>
 <div data-neuron-after="layered" hidden>
 ${bridge('wide')}
 <section class="neuron-chapter" data-neuron-chapter="wide" aria-labelledby="wide-title" inert>
 <div class="neuron-panel-text">
  <h2 id="wide-title" tabindex="-1">A térbeli háló</h2>
  <p>A háló három rétege egyenként <strong>5 soros és 3 oszlopos</strong>. A bemenet és a kimenet is <strong>5 × 3</strong>, vagyis 15 egész számból áll.</p>
  <p>A rétegek szélessége és száma szabadon választható. Ennél a hálónál minden réteg 15 neuronja fejenként 15 súlyt használ. Ez összesen <strong>15 × 15 × 3 = 675 paraméter</strong>.</p>
  <details><summary>További olvasnivaló</summary><p>A három oszlop segít elrendezni a neuronokat az ábrán. Egy neuron a saját sorától és oszlopától függetlenül megkapja az előző réteg mind a 15 értékét. A bemenet elemeit ugyanilyen sorrendben olvassuk be.</p></details>
  ${neuronTask('wide','Nézz meg egy mintát, majd a <strong>Következő minta</strong> gombbal állítsd meg a sorozatot és lépj egyet előre! Keresd meg, mely kimenetek változtak.',wideReadouts())}
 </div>
 ${neuronCheckpoint('wide','qwen','Tovább a Qwenhez')}
 </section>
 <div data-neuron-after="wide" hidden>
 ${bridge('qwen')}
 <section class="neuron-chapter neuron-chapter-qwen" data-neuron-chapter="qwen" aria-labelledby="qwen-title" inert>
  <div class="neuron-panel-text">${qwen()}</div>
  ${neuronCheckpoint('qwen')}
 </section>
 </div></div></div></div></div></div></div>`;
}
function captureNeuron(state){
 const {output}=Lab.reluNeuron(state.unitWeights,Lab.unitInputs);
 if(output===Lab.neuronTarget){
  state.networkInputs??=[...Lab.unitInputs];
  state.configured={weights:[...state.unitWeights],forUnitInputs:true};
 }
 return output;
}
function neuronTasks(state){
 return {
  bio:state.bioFired,digital:state.configured?.forUnitInputs,
  network:state.networkChange,layered:state.layeredObserved||state.layeredChange,wide:state.wideChange,
  qwen:state.qwenEnds?.length===2&&(state.qwenComparedExamples?.length===2||state.q?.qwenBlocks?.ok)
 };
}
function outputChange(before,after){
 const index=after.findIndex((number,i)=>number!==before[i]);
 return index<0?null:{number:index+1,before:before[index],after:after[index]};
}
function showWideSample(inputs,outputs,previous){
 $('.wide-readouts').querySelectorAll('[data-wide-input]').forEach((cell,i)=>{cell.textContent=inputs[i];});
 $('.wide-readouts').querySelectorAll('[data-wide-value]').forEach((cell,i)=>{
  cell.textContent=outputs[i];
  cell.toggleAttribute('data-changed',Boolean(previous&&previous[i]!==outputs[i]));
 });
 if(previous&&!s.wideChange){
  s.wideChange=outputChange(previous,outputs);
  updateNeuronAccess();
  save();
 }
}
function stepNeuron(field,index,delta,phase){
 if(field!==(phase==='digital'?'unitWeights':'networkInputs'))return false;
 const [min,max]=Lab.neuronControls[field];
 const current=s[field];
 const previous=current[index];
 const value=Math.max(min,Math.min(max,previous+delta));
 if(value===previous)return false;
 const task=phase==='network'?'networkChange':null;
 const outputs=()=>Lab.denseNetwork(current,s.configured,1)[0];
 const before=task&&!s[task]?outputs():null;
 current[index]=value;
 if(before)s[task]=outputChange(before,outputs());
 updateNeuronAccess();
 save();
 return true;
}
function updateNeuronAccess(){
 const story=$('.neuron-story');
 if(!story){
  $('#main').classList.remove('neuron-pending');
  return;
 }
 const output=captureNeuron(s);
 const tasks=neuronTasks(s);
 $('#main').classList.toggle('neuron-pending',!m.canFinish(s));
 NeuronStory.values(s);
 let last='bio',available=true;
 for(const [phase,id] of Object.entries(neuronChecks)){
  if(available)last=phase;
  const checkpoint=$(`[data-neuron-checkpoint="${phase}"]`);
  const passed=Boolean(tasks[phase]&&solved(id));
  checkpoint.hidden=!tasks[phase];
  checkpoint.querySelector('.neuron-proceed').hidden=!passed;
  const next=$(`[data-neuron-after="${phase}"]`);
  if(next)next.hidden=!passed;
  available=available&&passed;
 }
 story.querySelectorAll('[data-neuron-chapter]').forEach(chapter=>{
  chapter.toggleAttribute('data-last-chapter',chapter.dataset.neuronChapter===last);
 });
 const setStatus=(phase,text)=>{
  const status=$(`[data-neuron-status="${phase}"]`);
  status.hidden=!text;
  status.classList.toggle('good',Boolean(tasks[phase]));
  if(status.textContent!==text)status.textContent=text;
 };
 setStatus('bio',tasks.bio?'Kiváltottad az akciós potenciált. Görgess a kérdéshez!':'');
 setStatus('digital',output===Lab.neuronTarget?'Sikerült! A háló megőrizte a súlyokat.':
  tasks.digital?'A háló az utolsó sikeres súlybeállítást használja.':
  output<Lab.neuronTarget?'Növeld a súlyokat a 6-os kimenethez.':'Csökkents egy súlyt a 6-os kimenethez.');
 for(const phase of ['network','wide']){
  const change=tasks[phase];
  const difference=change?` (${change.before} helyett ${change.after})`:'';
  setStatus(phase,change?`A(z) ${change.number}. kimenet megváltozott${difference}.`:'');
 }
 setStatus('layered',tasks.layered?'Megnézted a rejtett réteget. Görgess a kérdéshez!':'');
 const [seen]=s.qwenEnds??[];
 setStatus('qwen',tasks.qwen?'Megnézted a két blokkot és a folytatásokat. Görgess a kérdéshez!':
  s.qwenEnds?.length===2?'Léptesd mindkét mondatkezdetet az eltérő folytatásig!':
  seen===1?'Most nézd meg az utolsó blokkot!':seen===24?'Most nézd meg az első blokkot!':'');
 NeuronStory.refresh();
}
// Original Qwen GGUF Q4_K_M, llama.cpp b13051, greedy decoding with the sentence as assistant prefix.
const qwenExamples=[
 ['Az ablakhoz fut','The cat ran to the window because',
  [[432,' it'],[4829,' wanted'],[311,' to'],[1490,' see'],[279,' the'],[4889,' outside'],[1879,' world'],[13,'.'],[151645,'']]],
 ['Elbújik az ágy alá','The cat hid under the bed because',
  [[432,' it'],[572,' was'],[16575,' afraid'],[13,'.'],[151645,'']]]
];
function updateQwenExample(){
 const box=$('.qwen-example');
 const [,prefix,tokens]=qwenExamples[Number(box.querySelector('select').value)];
 const count=Number(box.dataset.count??0);
 const last=count?tokens[count-1]:null;
 box.querySelector('[data-qwen-prefix]').textContent=prefix;
 box.querySelector('[data-qwen-text]').textContent=tokens.slice(0,count).map(([,segment])=>segment).join('');
 box.querySelector('[data-qwen-token]').textContent=last?
  last[1]?`${count}. token · ${last[0]}`:'A modell befejezte a választ. Záró token · 151645.':'';
 box.querySelector('[data-qwen-step]').disabled=count===tokens.length;
}
function qwen(){
 return `<h2 id="qwen-title" tabindex="-1">Qwen2.5-0.5B-Instruct</h2>
 <p>Ahogy a térbeli hálóban, itt is számsorokat alakítanak át egymás után kapcsolt egységek. Egy token belső ábrázolása <strong>896 szám</strong>. Ezeket <strong>24 blokk</strong> dolgozza fel egymás után.</p>
 <div class="qwen-widths" role="group" aria-label="A neurális rész bemenete 896, belső szélessége 4864, kimenete 896"><span>896</span><span>4864</span><span>896</span></div>
 <p class="caption">A blokk neurális részének szélessége a bemenettől a kimenetig.</p>
 <details><summary>További olvasnivaló</summary><p>A figyelmi rész korábbi tokenekből gyűjt jeleket. A neurális rész két 896 × 4864-es súlymátrixot használ a bővítéshez, és egy 4864 × 896-osat a visszaalakításhoz. A blokk kimenete így ismét 896 értékből áll. A végső vetítés ebből 151 936 pontszámot számol, egyet a modellszótár minden helyéhez.</p>
 <p><a href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json">A Qwen konfigurációja</a></p></details>
 ${neuronTask('qwen','Nyisd meg az első és az utolsó blokkot! Utána léptesd mindkét mondatkezdetet két tokenig. Mikor tér el a folytatás?',`
  <label class="block-picker">Blokk kiválasztása <output>${s.block||'–'} / 24</output><input id="block-range" type="range" min="1" max="24" value="${s.block||1}" aria-label="Qwen blokk"></label>
  <div class="row">${button('Első blokk','block',1)}${button('Utolsó blokk','block',24)}</div>
  <div class="qwen-example">
   <p class="caption">A Qwen valódi, előre rögzített válaszai. A két angol mondat ugyanarról a macskáról indul.</p>
   <label>Mondatkezdet <select id="qwen-example">${qwenExamples.map(([label],i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>
   <p lang="en"><span data-qwen-prefix>${qwenExamples[0][1]}</span><strong data-qwen-text></strong></p>
   <div class="row"><button type="button" data-qwen-step>Következő token</button><button type="button" data-qwen-reset>Újrakezdés</button></div>
   <p class="caption" data-qwen-token role="status"></p>
  </div>`)}`;
}

const samples=Object.keys(TOKENS);
function pieces(k,mode){
 const word=samples[k];
 return '<div class="pieces">'+(!mode?word:TOKENS[word].map(([part,id])=>'<b>'+ (mode===1?part.replace(' ','·'):id)+'</b>').join(''))+'</div>';
}
function tokensActivity(s){
 return box('Hány darab a „torta”?',`<p>Nézd meg a <i>torta</i> és a <i>tortákról</i> darabjait, majd válts azonosítókra!</p>
 ${tabs(samples.slice(0,7),'sample',s.sample)}<hr>
 ${tabs(['Szöveg','Tokenek','Azonosítók'],'mode',s.mode)}
 ${pieces(s.sample,s.mode)}
 ${caption('Qwen-szótár · '+(s.mode?TOKENS[samples[s.sample]].length+' token · ':'')+'A · jel szóközt mutat. Más modell másképp darabolhat.')}
 <p>${s.mode?'<b>Token</b> minden kijelölt darab. A darabolást tokenizációnak hívjuk.':''}</p>
 <details><summary>Mire jó az azonosító?</summary><p>Olyan, mint egy könyvtári jelzet. A modell ezzel keresi ki a darabhoz tartozó tanult számsort.</p></details>`)+quiz('split')+quiz('splitNew');
}
function contextActivity(s){
 const {chat,reminder,prompt}=festival;
 const messages=s.chat===0?[chat[0],prompt]:[...chat,...(s.chat===2?[reminder]:[]),prompt];
 const sent=[...messages];
 const total=()=>sent.reduce((n,msg)=>n+msg.tokens.length,0);
 while(total()>20)sent.shift();
 const gotClue=sent.some(msg=>msg.clue);
 return box('Nézz bele a szervezői chatbe',`
 ${tabs(['Rövid chat','Hosszú chat','Emlékeztető a végén'],'chat',s.chat)}
 <div class="cols"><div class="sheet"><h3>A beszélgetés</h3>${messages.map(msg=>`<p class="${sent.includes(msg)?'':'excluded'}">${msg.text}${sent.includes(msg)?'':' <small>· Kimarad</small>'}</p>`).join('')}</div>
 <div class="dark"><h3>A modell elé kerül</h3>
 <p>${total()} / 20 bemeneti token a játékban</p>
 <div class="context-pieces">${sent.map(msg=>`<p>${msg.tokens.map((token,i)=>`<span${s.attend&&msg.clue?.includes(i)?' class="clue-token"':''}>${token.replace(/^ /,'·')}</span>`).join('')}</p>`).join('')}</div>
 <blockquote>${gotClue?'A tornateremben.':'A kapott üzenetekből nem derül ki.'}</blockquote>
 ${button(s.attend?'Támpontok elrejtése':'Támpontok kiemelése','attend','','',`aria-pressed="${!!s.attend}"`)}
 </div></div>
 ${caption('Szimuláció: itt 20 token fér a bemenetbe, és a legrégebbi teljes üzenetek maradnak ki. A tokenek és a válaszok szemléltetők.')}
 ${s.attend?note('A figyelem segítségével a kontextusban lévő részletek eltérő mértékben hatnak a feldolgozásra. A kiemelés megmutatja a keresett helyszínt a játék szövegében.'):''}`)+quiz('window')+quiz('attention')+sentenceBuilder();
}
function sentenceBuilder(){
 const choices=Lab.choices(s.path);
 return box('Építs mondatot!',`<p>Válaszd a legesélyesebb darabot, majd sorsolj! Figyeld meg, hogyan változnak az esélyek, miután az új darab bekerült az előzménybe.</p>
 <div class="dark"><div class="tag">Eddigi szöveg</div><blockquote>A${s.path.join('')}${choices.length?' ▏':''}</blockquote>
 ${choices.length?`<div class="dots" aria-hidden="true">${Array.from({length:100},(_,i)=>'<i class="'+(i<choices[0][1]?'':'alt')+'"></i>').join('')}</div>
 <div class="row">${choices.map(([t,p],i)=>button(t+' &nbsp; '+p+'%','choose',i,i?'lilac':'lime')).join('')}</div>
 <div class="row">${button('Legesélyesebb token','topToken','','lime')}${button('Súlyozott sorsolás','draw')}</div>`:''}
 ${s.drawText?'<p>'+s.drawText+'</p>':''}</div>
 <div class="row">${button('Elölről','clearPath')}${s.path.length?button('Egy lépést vissza','backPath'):''}</div>
 ${caption('Szemléltető játék saját tokenekkel és kitalált esélyekkel. A húzás eredményéért nem jár pont.')}
 <p>A legesélyesebb mód az adott lépésben a legnagyobb esélyű tokent választja. Sorsoláskor hatvan zöld korong százból 60%-os esélyt jelent. Az új darab után mindkét módban új esélyek jönnek.</p>`)+quiz('prefix')+quiz('chance');
}
const contexts=['Luca a tortája fölé hajolt, és…','Luca a mikrofonhoz hajolt, és…','A tortán egyetlen gyertya sem volt. Luca a tortája fölé hajolt, és…'];
const targets=['elfújta','énekelni','tüsszentett'];
const round=x=>x.toFixed(2).replace('.',',');
function bars(w,c){
 return Lab.predict(w,c).map((p,i)=>probabilityBar(targets[i],Math.round(p*100))).join('');
}
function probabilityBar(label,percent){
 return `<div class="prob"><span>${label}</span><div aria-hidden="true"><i style="width:${percent}%"></i></div><b>${percent}%</b></div>`;
}
function weights(w,locked){
 return `<table><caption>A kilenc súly · ${locked?'🔒 rögzítve (változatlan)':'tanítható (módosulhat)'}</caption><thead><tr><td></td><th>Torta</th><th>Mikrofon</th><th>Nincs gyertya</th></tr></thead><tbody>
 ${w.map((row,i)=>'<tr><th>'+targets[i]+'</th>'+row.map(x=>`<td>${round(x)}<div class="track"><i style="left:${50+x*23}%"></i></div></td>`).join('')+'</tr>').join('')}</tbody></table>`;
}
function trainingActivity(s){
 const w=Lab.train(s.n),[c,y]=Lab.next(s.n);
 return box('Tanítás',`
 <div class="tag">${s.n} / 51 tanítási lépés</div>
 ${s.n<51?`<blockquote>${contexts[c]} <em>${s.flip?targets[y]:'▰▰▰'}</em></blockquote>
 <p>${s.flip?'Ezt a darabot takartuk le. Melyik súly fog nőni?':'Tippeld meg fejben a letakart darabot, majd fedd fel!'}</p>
 <div class="row">${s.flip?button('Taníts egy példán','train',1,'primary'):button('Felfedem','flip','','primary')}
 ${s.n?button('Még '+(51-s.n)+' lépés','train',51-s.n):''}</div>`:note('✓ A tanítás kész. Lent kipróbálhatod a betanított modellt.')}
 <p><b>Ugyanaz a próbamondat, változó súlyok.</b> Kezdetben mindhárom esély 33% körül volt.</p>
 <blockquote>${contexts[0]}</blockquote>${bars(w,0)}
 <details id="training-weights"><summary>Tanuló súlyok mutatása</summary>${weights(w,false)}<p>A program a letakart darabok alapján igazít a súlyokon. A kis modell 18 kitalált példát használ ismétlődő sorrendben.</p></details>
 ${s.n?button('Kísérlet elölről','restartTrain','','link'):''}`)+
 (s.n>=51?quiz('fit')+box('Használat',`<p><b>🔒 Rögzített súlyok.</b> Próbáld ki a tortás mondatot gyertya nélkül is!</p>
 ${tabs(['Torta','Mikrofon','Torta gyertya nélkül'],'context',s.c)}
 <blockquote>${contexts[s.c]}</blockquote>${bars(w,s.c)}
 <details id="locked-weights"><summary>Rögzített súlyok mutatása</summary>${weights(w,true)}</details>
 ${s.changed?'<p>Az új részlet megváltoztatta a <b>kontextust</b>, vagyis a modell előtt lévő információt. Használat közben a súlyok változatlanok.</p>':''}
 <details><summary>És ha a chatbot később is emlékszik?</summary><p>Egy alkalmazás elmenthet információt, és újra a modell elé teheti. Egy szolgáltató a beállításoktól függően későbbi, külön tanításhoz is használhat beszélgetéseket.</p></details>`)+quiz('use')+quiz('remember'):'');
}
function evidenceActivity(s){
 return box('Tipp és bizonyíték',`<p>Luca a tortája fölé hajolt, és nagy levegőt vett. A chatbotnak ezzel az egy mondattal adtuk meg a történet kezdetét.</p>
 <div class="dark"><div class="tag">Kitalált chatbotválasz</div>
 <blockquote>„Luca elfújta mind a tizenhat gyertyát, a vendégek pedig megtapsolták.”</blockquote></div>
 <p>Vajon honnan tudhatjuk, hány gyertya volt a tortán?</p>
 ${s.opened?note('<b>Luca üzenete</b><br>„A gyertyákat a konyhában felejtettük. Én azért fújtam egy nagyot, és a porcukor az öcsém pólóján landolt.”'):button('Luca üzenetének megnyitása','open','','primary')}`)+
 (s.opened?quiz('fact')+quiz('candles')+quiz('clap')+note('A modell következő darabra adott esélye a folytatás várhatóságát jelzi. Ha a modell kitalált részletet tényként közöl, azt <b>hallucinációnak</b> nevezzük.'):'');
}

const teams=['Borz','Hiúz','Vidra'];
function sourcesActivity(s){
 const buses=Lab.buses(s.bus,s.rev);
 const rows=teams.map((name,i)=>name+' → '+buses[i]+'. busz');
 const list=rows.map(row=>'<p>'+row+'</p>').join('');
 const checkSource=s.rev&&s.attached==='list';
 return box('Melyik buszt kapja a Borz csapat?',`
 ${s.created?note('✓ Elkészült a beosztásod. '+button('Új beosztást kezdek','newBus','','link')):tabs(['1. busz','2. busz','3. busz'],'bus',-1)}`)+
 (!s.created?'':box('Mit lát a chatbot?',`<div class="tag">Chatbotszimuláció · előre megírt válaszminták</div>
 <p><b>A kérdésed</b> &nbsp; Melyik buszra szálljon a Borz csapat?</p>
 <div class="cols"><div class="sheet"><b>Nálad · ${s.rev?'Új':'Eredeti'} beosztás</b>${list}<hr>Menetrend · Minden busz 8-kor indul.</div>
 <div class="dark"><b>A chatbotnál · 🔒 Rögzített súlyok</b>
 ${checkSource?`<section id="q-access"><p><b>Új beosztás</b><br>Jelöld meg a választ igazoló sort!</p><div class="options">${rows.map((row,i)=>answerButton('access',i,row)).join('')}</div>${feedback('access')}</section>`:s.attached==='list'?list:s.attached==='old'?`<p>Eredeti beosztás · Borz → ${s.bus+1}. busz</p>`:s.attached==='time'?'<p>Menetrend · Minden busz 8-kor indul.</p>':'<p>Csak a kérdés látszik.</p>'}
 <hr><b>Válasz</b><p>${['list','old'].includes(s.attached)?'A kapott beosztás szerint a Borz csapat a(z) '+(s.attached==='old'?s.bus+1:buses[0])+'. buszon utazik.':'A kapott információból nem tudom megállapítani a busz számát.'}</p></div></div>
 ${solved('unknown')&&!s.rev?`<p>Próbáld ki a menetrendet, majd a beosztást! A chatbot mindig csak a legutóbb csatolt lapot kapja meg.</p><div class="row">${button('Menetrend átadása','attach','time')}${button('Beosztás átadása','attach','list')}</div>`:''}
 ${s.rev?note('Minden csapat másik buszt kapott. '+(s.attached==='old'?'Hasonlítsd össze a két oszlopot!':'A chatbot már az új beosztással válaszol.')):''}`)+quiz('unknown')+
 (solved('row')||s.attached==='list'?quiz('row'):'')+
 (solved('row')&&!s.rev?button('Buszcsere minden csapatnak →','rev','','primary'):'')+
 (s.rev?quiz('revision')+(solved('revision')&&s.attached==='old'?button('Új beosztás átadása','attach','list','primary'):'')+
 (checkSource?note('A chatbot a beosztásból kapta a buszszámot. Ellenőrizd, melyik forrást látta, és mit ír abban a megfelelő sor!'):''):''))+
 (solved('access')?searchActivity():'');
}
function searchActivity(){
 const found=festival.search[s.searchSource];
 return box('Kérdezd a keresővel',`
 <p>A nyitás időpontja megváltozott. A chatbothoz kapcsolt kereső három találatot hoz. Válaszd ki, melyik részlet jusson el a modellhez!</p>
 <blockquote>Mikor nyit pénteken a fesztivál?</blockquote>
 ${s.searchOpen?'<div class="sources">'+festival.search.map((item,i)=>`<div class="sheet">
 <strong>${item.title}</strong><p class="caption">${item.source}</p><p>${item.line}</p>
 ${button('Részlet átadása','searchSource',i,s.searchSource===i?'selected':'',`aria-label="Részlet átadása · ${item.title}" aria-pressed="${s.searchSource===i}"`)}</div>`).join('')+'</div>'
 :button('Keresés indítása','search','','primary')}
 ${found?`<div class="dark"><h3>A modell elé került</h3><p>${found.line}</p><h3>Válasz</h3><p>${found.answer?'A kapott közlemény szerint '+found.answer+'-kor nyit a fesztivál.':'A részletből nem derül ki a nyitás időpontja.'}</p></div>`:''}
 ${caption('Rögzített keresési találatok és szimulált válaszok. A kereső szövegrészletet ad a modellnek az aktuális kérdéshez.')}
 `)+(found?quiz('searchLine'):'');
}
const traceSteps=[
 ['1. Kontextus','A kérdés és a mellékelt dokumentum együtt alkotja a bemenetet.','Beérkező szöveg: „Melyik buszra szálljon a Borz csapat?” + a csatolt beosztás'],
 ['2. Tokenek','A szöveg tokenekre bomlik. A Qwen szótára minden darabhoz azonosítót rendel. Itt a születésnapi példából látsz egy rövid mondatot.','Luca énekel. → '+TOKENS['Luca énekel.'].map(([part,id])=>part.replace(' ','·')+' ('+id+')').join(' | ')],
 ['3. Rögzített súlyok','Az azonosítókhoz tartozó tanult számsorokat a blokkok sorban feldolgozzák. A kérdésre válaszolva a modell a meglévő súlyaival számol.','🔒 Qwen · 24 feldolgozóblokk'],
 ['4. Következő token','A modell esélyeket számol. A kiválasztott token az előzményhez kerül. A modell már ennek ismeretében becsüli meg a következő darabot.','Válasz építése darabról darabra → mindig ellenőrizd a forrást!']
];
function traceView(){
 const step=s.trace||0, [title,desc,detail]=traceSteps[step];
 return `<div class="dark tracebox"><div class="tag">A kérdés útja a hálóban</div>
 <svg class="diagram" viewBox="0 0 460 130" role="img" aria-label="${title}: ${desc}">
 <g stroke="#547265" stroke-width="2" fill="none">
 <path d="M70 65H170" ${step>=1?'stroke="#aeebd3" stroke-width="3"':''}/>
 <path d="M170 65L275 35M170 65H275M170 65L275 95" ${step>=2?'stroke="#aeebd3" stroke-width="3"':''}/>
 <path d="M275 35L385 65M275 65H385M275 95L385 65" ${step>=3?'stroke="#aeebd3" stroke-width="3"':''}/>
 </g>
 <circle cx="70" cy="65" r="22" fill="${step===0?'#aeebd3':'#376c5a'}"/><text x="70" y="70" text-anchor="middle" style="font-size:13px;fill:${step===0?'#10241d':'white'}">Szöveg</text>
 <circle cx="170" cy="65" r="22" fill="${step===1?'#aeebd3':'#376c5a'}"/><text x="170" y="70" text-anchor="middle" style="font-size:13px;fill:${step===1?'#10241d':'white'}">Token</text>
 <circle cx="275" cy="35" r="13" fill="${step===2?'#aeebd3':'#498372'}"/><circle cx="275" cy="65" r="13" fill="${step===2?'#aeebd3':'#498372'}"/><circle cx="275" cy="95" r="13" fill="${step===2?'#aeebd3':'#498372'}"/>
 <text x="275" y="120" text-anchor="middle" style="font-size:12px;fill:#aeebd3">24 blokk 🔒</text>
 <circle cx="385" cy="65" r="24" fill="${step===3?'#aeebd3':'#376c5a'}"/><text x="385" y="70" text-anchor="middle" style="font-size:13px;fill:${step===3?'#10241d':'white'}">Válasz</text>
 </svg>
 <div class="row">${traceSteps.map(([lbl],i)=>button(lbl,'trace',i,i===step?'lime':'')).join('')}</div>
 <p><strong>${title}.</strong> ${desc}</p>
 <div class="readout">${detail}</div></div>`;
}
function editorialActivity(s){
 const source=festival.sources[s.sourceShown];
 return box('A chatbot ajánlója',`
 <div class="dark"><blockquote>„A szabadtéri előadás 17:00-kor kezdődik, a belépés ingyenes. A vendégek az udvarban parkolhatnak.”</blockquote>
 <p>A chatbot az eredeti plakátra hivatkozott. Nézd meg, mit igazol ténylegesen a plakát, és van-e azóta friss közlemény!</p></div>
 <div class="row">${tabs(festival.sources.map(item=>item.title),'evidence',s.sourceShown)}</div>
 ${source?`<div class="sheet"><h3>${source.title}</h3><p class="caption">${source.source}</p>
 <ul>${source.lines.map(line=>'<li>'+line+'</li>').join('')}</ul></div>`:''}`)+
 (m.ready(s)?quiz('publishTime')+quiz('publishFree')+quiz('publishParking'):'')+
 (m.canFinish(s)?box('A kérdésből válasz lett',`${traceView()}
 <p>Megtaláltad az új időpontot, igazoltad az ingyenes belépést és nyitva hagytad a parkolás kérdését. Ezzel az ajánló ellenőrizhetővé vált.</p>`):'');
}
function jump(id){
 const target=$('#q-'+id);
 if(NeuronStory.reveal(target))return;
 target?.scrollIntoView({block:'start'});
 target?.querySelector('button')?.focus({preventScroll:true});
}
function playPrediction(state,a,v){
 if(a==='tip')state.tips[state.scene]=Number(v);
 else state.scene=Number(v);
}
function playNetwork(state,a,v){
 if(a!=='block')return;
 state.block=Number(v);
 if(state.block===1||state.block===24){
  state.qwenEnds??=[];
  if(!state.qwenEnds.includes(state.block))state.qwenEnds.push(state.block);
 }
 const range=$('#block-range');
 range.value=v;
 range.previousElementSibling.value=v+' / 24';
 Architecture.select(state.block);
}
function playTokens(state,a,v){
 state[a]=Number(v);
 if(state.mode===1)state.seen[state.sample]=true;
 if(state.mode===2)state.numbered=true;
}
function playContext(state,a,v){
 switch(a){
 case 'chat':
  state.chat=Number(v);
  state.overflowSeen ||= state.chat===1;
  state.reminded ||= state.chat===2;
  return;
 case 'attend':state.attend=!state.attend;return;
 case 'choose':case 'topToken':case 'draw':{
   const opts=Lab.choices(state.path);
   if(!opts.length)return;
   const pick=a==='draw'?Number(Math.random()*100>=opts[0][1]):a==='topToken'?0:Number(v);
   state.path.push(opts[pick][0]);
   if(a==='draw')state.drew=true;
   if(a==='topToken')state.topPicked=true;
   state.drawText=(a==='draw'?'Kisorsolt':'Választott')+' darab · „'+opts[pick][0].trim()+'” ('+opts[pick][1]+'%).';
   return {msg:state.drawText,after:Lab.choices(state.path).length?undefined:'[data-a=clearPath]'};
 }
 case 'clearPath':state.path=[];state.drawText='';return;
 case 'backPath':state.path.pop();state.drawText='';return;
 }
}
function playTraining(state,a,v){
 switch(a){
 case 'flip':state.flip=true;return {after:'[data-a=train]'};
 case 'train':
  state.n+=Number(v);
  state.flip=false;
  return {msg:state.n+' tanítási lépés',after:state.n===51?'.prob':'[data-a=flip]'};
 case 'restartTrain':
  Object.assign(state,{n:0,c:0,changed:false,flip:false});
  return {after:'[data-a=flip]'};
 case 'context':state.c=Number(v);if(state.c===2)state.changed=true;return;
 }
}
function playEvidence(state){
 state.opened=true;
 return {after:'.box .note'};
}
function playSources(state,a,v){
 switch(a){
 case 'bus':state.bus=Number(v);state.created=true;return;
 case 'newBus':Object.assign(state,{bus:0,rev:0,created:false,attached:null,searchOpen:false,searchSource:undefined,q:{}});return;
 case 'rev':state.rev=1;state.attached='old';return {after:'.cols'};
 case 'attach':state.attached=v;return {after:'.cols'};
 case 'search':state.searchOpen=true;return {after:'.sources button'};
 case 'searchSource':state.searchSource=Number(v);return;
 }
}
function playEditorial(state,a,v){
 const i=Number(v);
 if(a==='evidence'){
  state.sourceShown=i;
  if(!state.evidence.includes(i))state.evidence.push(i);
 }else if(a==='trace'){
  state.trace=i;
  return {msg:traceSteps[i].slice(0,2).join('. ')};
 }
}
function act(a,v){
 if(!m)return;
 let msg='',after;
 switch(a){
 case 'missing':jump(m.checks.find(k=>!solved(k)));return;
 case 'finish':
  if(m.canFinish(s)){
   const before=modules.findLast(allowed)?.level;
   m.state(progress).completed=true;
   const next=modules.findLast(allowed)?.level;
   completionMessage=count()===modules.length?'✓ Az összes alapmodullal végeztél.':
    next>before?`✓ Elkészült a modulod. Megnyílt a(z) ${next}. szint.`:'✓ Elkészült a modulod. Válassz új kísérletet!';
   returnTo=next>before?modules.find(mod=>mod.level===next).id:m.id;
   save();
   location.hash='#kezdes';
  }
  return;
 case 'answer':{
   const [id,n]=v.split('-'),q=questions(s)[id],attempt=s.q[id]??={};
   if(attempt.ok)return;
   attempt.pick=Number(n);
   if(Number(n)===q[2]){attempt.ok=true;msg=q[4];if(id==='unknown')after='.cols';}
   else{attempt.errors=(attempt.errors||0)+1;msg=q[3]}
   break;
 }
 case 'hint':case 'reveal':
   s.q[v]??={};s.q[v].help=true;
   if(a==='reveal')s.q[v].reveal=true;
   msg=questions(s)[v][a==='hint'?3:4];break;
 default:({msg='',after}=m.handle(s,a,v)||{});
 }
 const neuronQuiz=a==='answer'?v.split('-')[0]:a==='hint'||a==='reveal'?v:null;
 if(m.id==='jel-utja'){
  if(neuronQuiz){
   const section=$('#q-'+neuronQuiz);
   const focus=section.contains(document.activeElement);
   section.outerHTML=quiz(neuronQuiz);
   if(focus)$('#q-'+neuronQuiz).querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});
  }
  updateNeuronAccess();
  save();
 }else render();
 if(after){const target=$(after);if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}}
 $('#live').textContent=msg;
}
$('#main').addEventListener('click',e=>{
 const example=e.target.closest('.qwen-example');
 if(example&&e.target.closest('[data-qwen-step],[data-qwen-reset]')){
  const index=Number(example.querySelector('select').value);
  const step=e.target.closest('[data-qwen-step]');
  const count=step?Number(example.dataset.count??0)+1:0;
  example.dataset.count=String(count);
  updateQwenExample();
  if(step)Architecture.propagate();
  if(count===2){
   s.qwenComparedExamples??=[];
   if(!s.qwenComparedExamples.includes(index))s.qwenComparedExamples.push(index);
   updateNeuronAccess();
   save();
  }
  return;
 }
 const toggle=e.target.closest('.hero-toggle');
 if(toggle){
  const active=toggle.getAttribute('aria-pressed')!=='true';
  toggle.setAttribute('aria-pressed',active);
  toggle.textContent=active?'Mutasd az agyat':'Mutasd a hálót';
  toggle.closest('.hero').classList.toggle('show-network',active);
  updateHero();
  return;
 }
 const card=e.target.closest('a.module-card');
 if(card&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault();
  openCard(card);
  return;
 }
 if(!m&&e.target.closest('a[href="#kezdes"]')){
  e.preventDefault();
  const section=$('#kezdes');
  section.querySelector('h2').focus({preventScroll:true});
  section.scrollIntoView({behavior:reduced.matches?'auto':'smooth'});
  return;
 }
 const b=e.target.closest('[data-a]');
 if(b)act(b.dataset.a,b.dataset.v);
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let cardTransition=null;
function removeTransition(){
 cardTransition?.remove();
 cardTransition=null;
 $('#main').inert=false;
}
async function openCard(card){
 if(cardTransition)return;
 if(reduced.matches||!card.animate){location.hash=card.hash;return;}
 const rect=card.getBoundingClientRect();
 const layer=document.createElement('div');
 layer.className='card-transition';
 layer.setAttribute('aria-hidden','true');
 layer.dataset.phase='flip';
 const title=card.querySelector('.card-title').textContent;
 layer.innerHTML=`<div class="card-traveller"><div class="card-flip">
  <div class="card-face card-front module-card">${card.innerHTML}</div>
  <div class="card-face card-reverse"><strong></strong></div>
 </div></div>`;
 layer.querySelector('.card-reverse strong').textContent=title;
 const traveller=layer.querySelector('.card-traveller');
 const flip=layer.querySelector('.card-flip');
 const start={top:rect.top+'px',left:rect.left+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:'18px'};
 const end={top:'0px',left:'0px',width:'100vw',height:'100dvh',borderRadius:'0px'};
 Object.assign(traveller.style,start);
 document.body.append(layer);
 cardTransition=layer;
 $('#main').inert=true;
 const options={easing:'cubic-bezier(.22,.74,.24,1)',fill:'forwards'};
 try{
  await flip.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],{...options,duration:410}).finished;
  if(!layer.isConnected)return;
  layer.dataset.phase='zoom';
  await traveller.animate([start,end],{...options,duration:480}).finished;
  if(!layer.isConnected)return;
  history.pushState(null,'',card.hash);
  route(layer);
  await layer.animate([{opacity:1},{opacity:0}],{...options,duration:210}).finished;
 }catch{
  if(layer.isConnected&&location.hash!==card.hash)location.hash=card.hash;
 }finally{
  if(cardTransition===layer)removeTransition();
 }
}
let scrollQueued=false;
function updateHero(){
 scrollQueued=false;
 const opening=$('.opening');
 if(!opening)return;
 const hero=opening.firstElementChild;
 const distance=opening.offsetHeight-hero.offsetHeight;
 const moved=hero.getBoundingClientRect().top-opening.getBoundingClientRect().top;
 const reveal=reduced.matches||distance<1?0:Math.min(100,Math.max(0,100*moved/distance));
 hero.style.setProperty('--scroll-reveal',reveal.toFixed(2)+'%');
 BrainHero.update(reveal,hero.classList.contains('show-network'));
}
function queueHero(){
 if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateHero)}
}
window.addEventListener('scroll',queueHero,{passive:true});
window.addEventListener('resize',queueHero);
reduced.addEventListener('change',queueHero);
$('#main').addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='block-range'){
  el.previousElementSibling.value=el.value+' / 24';
  Architecture.select(Number(el.value));
 }
});
$('#main').addEventListener('change',e=>{
 if(e.target.id==='qwen-example'){
  e.target.closest('.qwen-example').dataset.count='0';
  updateQwenExample();
  return;
 }
 if(e.target.id!=='block-range')return;
 act('block',e.target.value);
 $('#block-range').focus({preventScroll:true});
});
function route(transition=null){
 if(cardTransition!==transition)removeTransition();
 const previous=m;
 const hash=location.hash;
 const id=hash.startsWith('#modul/')?hash.slice(7):legacyRoute[hash.slice(1)];
 const destination=modules.find(mod=>mod.id===id);
 if(destination&&allowed(destination)){
  m=destination;
  const record=m.state(progress);
  record.visited=true;
  s=record.state;
  completionMessage='';
  returnTo=null;
  if(!hash.startsWith('#modul/'))history.replaceState(null,'',moduleUrl(m));
 }else{
  m=s=null;
  if(destination){
   completionMessage='Ez a modul később nyílik meg. Válassz az elérhető kártyák közül!';
   history.replaceState(null,'','#kezdes');
  }
 }
 render();
 $('#main').inert=false;
 if(m){
  window.scrollTo(0,0);
  $('.lesson h1').focus({preventScroll:true});
 }else if(location.hash==='#kezdes'){
  const card=$(`a.module-card[data-module="${returnTo||previous?.id||''}"]`);
  const focus=card||$('#map-title');
  (card?.closest('.module-level')||$('#kezdes')).scrollIntoView({block:'start'});
  focus.focus({preventScroll:true});
  if(completionMessage)$('#live').textContent=completionMessage;
  returnTo=null;
 }else{
  $('#main').focus({preventScroll:true});
  window.scrollTo(0,0);
 }
 queueHero();
}
window.addEventListener('hashchange',()=>route());
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let themeChoice;
try{themeChoice=localStorage.getItem('TeachAI.theme')}catch{}
function paintTheme(){
 const dark=themeChoice?themeChoice==='dark':systemDark.matches;
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name="theme-color"]').content=dark?'#101914':'#f4f4ed';
 $('#theme').setAttribute('aria-pressed',dark);
 Architecture.refresh();
 NeuronStory.redraw();
 ActivationCurves.paint();
}
document.querySelector('#theme').onclick=()=>{
 themeChoice=document.documentElement.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('TeachAI.theme',themeChoice)}catch{}
 paintTheme();
};
systemDark.addEventListener('change',paintTheme);
paintTheme();
const modal=$('dialog');
function panel(html){
 $('#panel').innerHTML=html;modal.setAttribute('aria-label',$('#panel h2').textContent);modal.showModal();
}
$('#menu').onclick=()=>panel('<h2>Modulok</h2><nav class="menu"><a class="btn" href="#kezdes">Vissza a modultérképhez</a></nav><p>Haladásodat a kezdőképernyőn látod.</p>'+button('Haladás törlése','reset','','link'));
$('#info').onclick=()=>panel(`<h2>Források és mentés</h2>
 <p>A kurzus a döntéseidet és eredményeidet ebben a böngészőben menti. Nem küldi el őket. Közös gépen használat után töröld a haladásodat!</p>
 <p>Agyábra és kitalált történetek segítik a megértést. A Qwen felépítése és a tokenpéldák valódiak. A súlykísérlet, a sorsolás és a chatbot szemléltető eszközök.</p>
 <p>Forgatható agymodell a <a href="https://mint.gg/free-3d-models/anatomical-human-brain">Mint CC0 geometriájából</a>. A digitális felület szemléltető ábra.</p>
 <p><a href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct">Qwen modellkártya</a> · <a href="https://github.com/Asditus/AI_oktatas">Forráskód és részletek</a></p>
 ${button('Haladás törlése','reset','','link')}`);
modal.onclick=e=>{
 if(e.target.closest('a'))modal.close();
 if(e.target.dataset.a==='reset'&&confirm('Törlöd az összes választ és eredményt ebben a böngészőben?')){
  modal.close();progress={};completionMessage='';returnTo=null;
  save();history.replaceState(null,'','#kezdes');route();
 }
};
route();
