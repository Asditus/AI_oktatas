'use strict';
const $=s=>document.querySelector(s);
const names=['Kezdőlap','A folytatás','A hálózat','A tokenek','A tanítás','Az igazság','A forrás','Zárópróba'];
const titles=['','Tippeld meg a folytatást','A jelek útja','Szövegből darabok','A modell tanul','Mi történt valójában?','Mit lát a chatbot?','Próbáld ki, mit tudsz'];
const minutes=[0,5,7,7,9,5,7,5];
const intros=['','','Kövess egy jelet a bemenettől a kimenetig.',
'Szedd szét a szavakat, aztán építs egy mondatot!',
'Taníts be egy kis modellt, majd próbáld ki ugyanazt a modellt egy másik mondaton.',
'Luca üzenetéből kiderül, mi történt a tortával.',
'Készíts egy beosztást, majd add oda a chatbotnak!',
'Hat rövid helyzet. A végén témánként láthatod az eredményedet.'];
const ids=[[],['pair','clue'],['signal','layers'],['split','prefix','chance'],['fit','use','correction'],['fact','clap','creative'],['unknown','row','revision','access'],['f1','f2','f3','f4','f5','f6']];
const key='TeachAI.1';
const start=()=>({q:{},tips:[],scene:0,w:[1,1,1],x:[3,2,1],sample:0,mode:0,seen:{},path:[],n:0,c:0,bus:0,rev:0,last:0,trace:0});
let s=start(), m=0;
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data?.q && Array.isArray(data.w)) s={...s,...data};
}catch{$('#warning').hidden=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{$('#warning').hidden=false}
}
const solved=id=>!!s.q[id]?.ok;
function ready(i){
 return [false,s.tips[0]!=null&&s.tips[1]!=null,s.mixed&&s.block,
 s.seen[0]&&s.seen[1]&&s.numbered&&s.built&&s.drew,
 s.n>=51&&s.changed,s.opened,s.rev&&s.attached==='list',true][i];
}
const done=i=>ready(i)&&ids[i].every(solved);
const count=()=>names.slice(1).filter((_,i)=>done(i+1)).length;
const num=i=>String(i).padStart(2,'0');
const button=(label,action,value='',cls='',attr='')=>`<button class="${cls}" data-a="${action}" data-v="${value}" ${attr}>${label}</button>`;
const nav=(i,label,cls='')=>`<a class="btn ${cls}" href="#${i}">${label}</a>`;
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
 return `<section class="quiz" id="q-${id}"><div class="tag">${id.startsWith('f')&&m===7?'Próba '+id[1]+' / 6':id[0]==='r'&&m===7?'Új példa':'Ellenőrzés'} ${a.ok?' · ✓':''}</div>
 <h3>${q}</h3><div class="options">${opts.map((o,i)=>answerButton(id,i,'<b>'+String.fromCharCode(65+i)+'</b>'+o)).join('')}</div>
 ${feedback(id)}
 </section>`;
};
const chapters=()=>names.slice(1).map((name,k)=>nav(k+1,`<small>${done(k+1)?'✓':num(k+1)}</small> ${name}`,k+1===m?'current':'')).join('');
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
   <div class="hero-actions"><a class="btn primary" href="#kezdes">Kezdjük el <span aria-hidden="true">↓</span></a>
   ${s.last>1?nav(s.last,'Folytatom →','hero-resume'):''}</div>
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
 </div></section></div><div id="kezdes">${lesson(1,2)}</div>`;
}
const takeaways=['','Ugyanaz a folytatás az egyik előzmény után várható, a másik után meglepő lehet.',
'A súlyok állítják a jelek hatását. Minden réteg továbbadja az eredményt.',
'A kiválasztott token az előzmény része lesz. A modell már a kibővült szöveg alapján becsül újra.',
'Beszélgetéskor az üzeneted a kontextust változtatja meg. A modell a már betanított súlyokkal válaszol.',
'Egy folytatás lehet nagyon várható és közben téves. A tényállításokhoz bizonyíték kell.',
'Az új dokumentum bekerülhet a kontextusba. Ellenőrizd, hogy a megfelelő változatból következik-e a válasz.'];
const missing=['','Tippelj mindkét helyszínen.','Végezd el a keverőpróbát és nyiss ki egy blokkot.',
'Nézd meg mindkét tortás szó tokenjeit, válts számokra, majd sorsolj és fejezz be egy mondatot.',
'Taníts 51 lépésig, majd próbáld ki ugyanazt a történetet gyertyák nélkül.',
'Nyisd meg Luca üzenetét.','Csatold az új beosztást is.'];
function lesson(chapter,heading=1){
 const doneMessage=done(chapter)?note('✓ '+takeaways[chapter]):'';
 const checklist=ready(chapter)?'Válaszolj az ellenőrző kérdésekre. '+button('Mutasd','missing','','link'):missing[chapter];
 return `<article class="lesson">
 <div class="lesson-heading">
 <div class="tag">${num(chapter)} / 07 <span></span> ${minutes[chapter]} perc</div>
 <h${heading} tabindex="-1">${titles[chapter]}</h${heading}>
 ${intros[chapter]?'<p class="lead">'+intros[chapter]+'</p>':''}</div>
 ${[home,one,two,three,four,five,six,seven][chapter]()}
 ${chapter===7?'':doneMessage||caption(checklist)}
 <nav class="footnav" aria-label="Fejezetváltás">${nav(chapter-1,'← '+names[chapter-1])}${chapter<7?nav(chapter+1,names[chapter+1]+' →','primary'):nav(0,'Kezdőlap →')}</nav></article>`;
}
function render(){
 const el=document.activeElement, a=el?.dataset?.a,v=el?.dataset?.v;
 const main=$('#main');
 const embedded=$('#kezdes');
 const openDetails=[...main.querySelectorAll('details[id][open]')].map(el=>el.id);
 $('#meter').innerHTML=`<span>${count()} / 7</span><progress value="${count()}" max="7" aria-label="Teljesített fejezetek"></progress>`;
 if(m)main.innerHTML=lesson(m);
 else if(embedded)embedded.innerHTML=lesson(1,2);
 else main.innerHTML=home();
 openDetails.forEach(id=>{const el=document.getElementById(id);if(el)el.open=true});
 Architecture.mount($('#qwen-scene'),s.block||0,block=>act('block',String(block)));
 BrainHero.mount($('.hero-subject'));
 if(a) document.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});
 save();
}
const endings=['elfújta a gyertyákat','énekelni kezdett','eltüsszentette magát'];
const scenes=['a születésnapi tortája fölé','a színpadon a mikrofonhoz'];
const sceneChances=[[74,18,8],[3,86,11]];
function one(){
 return `<section class="story dark" aria-label="Luca története">
 ${tabs(['Születésnap','Színpad'],'scene',s.scene)}
 <blockquote>Luca <em>${scenes[s.scene]}</em> hajolt, nagy levegőt vett, és…</blockquote>
 <p>Válaszd a szerinted legvalószínűbb folytatást!</p>
 ${tabs(endings,'tip',s.tips[s.scene])}
 ${s.tips[s.scene]!=null&&!ready(1)?button('Másik helyszín →','scene',1-s.scene,'primary'):''}
 </section>`+(ready(1)?box('Hogyan változtak az esélyek?',`
 <p>Válts helyszínt, és figyeld a sávokat!</p>
 ${tabs(['Torta','Színpad'],'compareScene',s.scene)}
 ${endings.map((ending,i)=>probabilityBar(ending,sceneChances[s.scene][i])).join('')}
 ${caption('Szemléltető esélyek a három befejezésre.')}
 <p>A <strong>nyelvi modell</strong> is a szöveg előzménye alapján becsüli meg, melyik folytatás mennyire valószínű.</p>`)
 +quiz('pair')+quiz('clue'):'');
}
const letters=['A','B','C'];
function diagram(){
 const result=Lab.neuron(s.w,s.x);
 return `<svg class="diagram" viewBox="0 0 460 160" role="img" aria-label="Három jel egy neuronba érkezik. Kimenet: ${result}.">
 ${s.w.map((w,i)=>`<path d="M60 ${25+i*55} L240 80" stroke="${w<0?'#f0ab94':w?'#abebcd':'#7b9589'}" stroke-width="${1+2*Math.abs(w)}" stroke-dasharray="${w?'none':'4'}"/>
 <text x="13" y="${31+i*55}">${letters[i]} ${s.x[i]}</text>`).join('')}
 <path d="M240 80H355" stroke="#abebcd" stroke-width="3"/><circle cx="240" cy="80" r="32" fill="#316b5b"/><text x="240" y="87" text-anchor="middle">+</text><text x="370" y="88" style="font-size:28px">${result}</text></svg>
 <div class="readout">Hozzájárulások &nbsp; ${s.w.map((w,i)=>letters[i]+' '+(w*s.x[i])).join(' &nbsp; / &nbsp; ')} &nbsp; → &nbsp; ${result}</div>`;
}
function layerDiagram(){
 const rows=[10,30,50,70,90], cols=[12,50,88];
 const focus=s.focusNode??2;
 const lines=cols.slice(0,2).flatMap((column,layer)=>rows.flatMap((y,i)=>rows.map((target,j)=>{
  const lit=s.zoom&&(layer===0&&j===focus||layer===1&&i===focus);
  return `<path class="${lit?'signal-path':''}" d="M${column} ${y}L${cols[layer+1]} ${target}"/>`;
 })));
 const nodes=cols.flatMap((x,l)=>rows.map((y,i)=>{
  const style=`style="--px:${x}%;--py:${y}%"`;
  return l===1?button('<i></i>','zoom',i,'network-node '+(s.zoom&&i===focus?'active':''),style+` aria-label="${i+1}. neuron a rejtett rétegben" aria-pressed="${Boolean(s.zoom&&i===focus)}"`)
   :`<span class="network-node passive" ${style} aria-hidden="true"><i></i></span>`;
 }));
 return `<div class="network-view dark">
 <div class="layer-labels"><span>Bemenet</span><strong>Rejtett réteg</strong><span>Kimenet</span></div>
 <div class="network-grid" role="group" aria-label="Három réteg, rétegenként öt pont">
 <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>
 ${nodes.join('')}</div>
 <p id="layer-result" class="readout">${s.zoom?'A kijelölt neuron továbbküldött értéke · '+Lab.neuron(s.w,s.x):'Válassz egy pontot a középső rétegben!'}</p>
 </div>`;
}
function two(){
 const sliders=letters.map((l,i)=>'<div class="sliders"><b>'+l+'</b>'+['x','w'].map(k=>`<label>${k==='w'?'Súly':'Jel'} <output>${s[k][i]}</output><input aria-label="${l} ${k==='w'?'súly':'jel'}" type="range" data-k="${k}" data-i="${i}" min="${k==='w'?-3:0}" max="${k==='w'?3:5}" value="${s[k][i]}"></label>`).join('')+'</div>').join('');
 return layerDiagram()+caption('A középső a rejtett réteg. Értékei a háló belsejében maradnak. Kívülről a bemenetet adod meg, és a kimenetet látod.')
 +(s.zoom?box('Nézz bele a kiválasztott neuronba!',`<div id="neuron"></div>
 <p>Mozgasd meg az egyik súlyt! Úgy változtatja a jel hatását, mint a hangerő egy keverőpulton.</p>
 <div id="diagram" class="dark">${diagram()}</div>${sliders}
 <h3>Állítsd be a három hatást</h3><div class="goal-strip"><span>A növeli ↑</span><span>B változatlan →</span><span>C csökkenti ↓</span></div>
 ${button('Ellenőrzés','mix','','primary')}<div id="mixmsg">${s.mixmsg?note(s.mixmsg):''}</div>
 <details><summary>Hogyan számol a neuron?</summary><p>Minden jelet megszoroz a súlyával, majd összeadja az eredményeket. Az ábrán csak három bemenetet emeltünk ki.</p></details>`)+quiz('signal'):'')
 +box('Egy valódi nyelvi modell',qwen())+quiz('layers');
}
function qwen(){
 return `<p class="lead">Forgasd el a Qwen hálóját, vagy nyiss meg egy blokkot!</p>
 <div class="qwen-view dark">
 <div class="qwen-title"><span>Qwen2.5-0.5B-Instruct</span><strong>24 blokk</strong></div>
 <div class="qwen-frame">
 <canvas id="qwen-scene" tabindex="0" aria-label="A Qwen 24 blokkja 3D-ben. Nyilakkal forgatható. A blokkot az alatta lévő csúszkával is kiválaszthatod."></canvas>
 <div class="camera" aria-label="3D nézet">
 <button data-camera="-1" aria-label="Kicsinyítés">−</button><button data-camera="1" aria-label="Nagyítás">+</button><button data-camera="home" aria-label="Alapnézet">↺</button>
 </div></div>
 <label class="block-picker">Blokk kiválasztása <output>${s.block||'–'} / 24</output><input id="block-range" type="range" min="1" max="24" value="${s.block||1}" aria-label="Qwen blokk"></label>
 <div class="row">${button('Első blokk','block',1)}${button('Utolsó blokk','block',24)}</div>
 </div>
 ${s.block?`<div class="blockdetail"><h3>${s.block}. blokk</h3>
 <div class="block-flow"><div><b>Figyelem</b><p>Jeleket vesz át a korábbi szövegrészekből.</p></div><div><b>Neurális háló</b><p>Továbbalakítja a jeleket.</p></div></div>
 <p>${s.block<24?'A jelek a következő blokkba jutnak.':'A modell a jelekből kiszámolja a következő darab esélyeit.'}</p></div>`:''}
 <details><summary>A Qwen felépítése közelebbről</summary><p>A blokk szerkezete 24-szer ismétlődik, blokkonként saját súlyokkal. A modell 896 számot használ egy szövegdarab belső ábrázolására. A figyelmi részben 14 lekérdezési fej és két kulcs–érték fej van. A neurális rész 4864 értékre bővíti a jeleket, majd visszaalakítja őket 896-ra.</p>
 <p>A térbeli méretek szemléltetők. <a href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json">A Qwen konfigurációja</a></p></details>`;
}

const samples=Object.keys(TOKENS);
function pieces(k,mode){
 const word=samples[k];
 return '<div class="pieces">'+(!mode?word:TOKENS[word].map(([part,id])=>'<b>'+ (mode===1?part.replace(' ','·'):id)+'</b>').join(''))+'</div>';
}
function three(){
 const choices=Lab.choices(s.path);
 return box('Hány darab a „torta”?',`<p>Nézd meg a <i>torta</i> és a <i>tortákról</i> darabjait, majd válts azonosítókra!</p>
 ${tabs(samples.slice(0,7),'sample',s.sample)}<hr>
 ${tabs(['Szöveg','Tokenek','Azonosítók'],'mode',s.mode)}
 ${pieces(s.sample,s.mode)}
 ${caption('Qwen-szótár · '+(s.mode?TOKENS[samples[s.sample]].length+' token · ':'')+'A · jel szóközt mutat. Más modell másképp darabolhat.')}
 <p>${s.mode?'<b>Token</b> minden kijelölt darab. A darabolást tokenizációnak hívjuk.':''}</p>
 <details><summary>Mire jó az azonosító?</summary><p>Olyan, mint egy könyvtári jelzet. A modell ezzel keresi ki a darabhoz tartozó tanult számsort.</p></details>`)+quiz('split')+
 box('Építs mondatot!',`<p>Válassz egy darabot vagy sorsolj! Próbáld ki mindkét kezdést.</p>
 <div class="dark"><div class="tag">Eddigi szöveg</div><blockquote>A${s.path.join('')}${choices.length?' ▏':''}</blockquote>
 ${choices.length?`<div class="dots" aria-hidden="true">${Array.from({length:100},(_,i)=>'<i class="'+(i<choices[0][1]?'':'alt')+'"></i>').join('')}</div>
 <div class="row">${choices.map(([t,p],i)=>button(t+' &nbsp; '+p+'%','choose',i,i?'lilac':'lime')).join('')}${button('Sorsolás','draw')}</div>`:''}
 ${s.drawText?'<p>'+s.drawText+'</p>':''}</div>
 <div class="row">${button('Elölről','clearPath')}${s.path.length?button('Egy lépést vissza','backPath'):''}</div>
 ${caption('Szemléltető játék saját tokenekkel és kitalált esélyekkel. A húzás eredményéért nem jár pont.')}
 <p>A százalék a következő darab esélye. Hatvan zöld korong százból 60%-ot jelent. Minden lépésben az addigi szöveghez készül egy új korongkészlet.</p>`)+quiz('prefix')+quiz('chance');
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
function four(){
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
 <details><summary>És ha a chatbot később is emlékszik?</summary><p>Egy alkalmazás elmenthet információt, és újra a modell elé teheti. Egy szolgáltató a beállításoktól függően későbbi, külön tanításhoz is használhat beszélgetéseket. Ezek külön folyamatok.</p></details>`)+quiz('use')+quiz('correction'):'');
}
function five(){
 return box('Tipp és bizonyíték',`<p>${s.tips[0]==null?'A történet elején Luca a tortája fölé hajolt és nagy levegőt vett.':'A tortás jelenetben ezt tippelted: Luca <b>'+endings[s.tips[0]]+'</b>.'}</p>
 <div class="dark"><div class="tag">Kitalált chatbotválasz</div>
 <blockquote>„Luca elfújta mind a tizenhat gyertyát, a vendégek pedig megtapsolták.”</blockquote></div>
 <p>Vajon honnan tudhatjuk, hány gyertya volt a tortán?</p>
 ${s.opened?note('<b>Luca üzenete</b><br>„A gyertyákat a konyhában felejtettük. Én azért fújtam egy nagyot, és a porcukor az öcsém pólóján landolt.”')+
 `<div class="cols">
  <div class="sheet"><b>A tipped az első mondat alapján</b><p>${s.tips[0]==null?'Ehhez még nem adtál tippet.':'Luca '+endings[s.tips[0]]+'.'}</p></div>
  <div class="good"><b>Luca beszámolója alapján</b><p>Gyertya nélkül fújt, és porcukor került az öccse pólójára.</p></div>
 </div>`:button('Luca üzenetének megnyitása','open','','primary')}`)+
 (s.opened?quiz('fact')+quiz('clap')+quiz('creative')+note('A hihető folytatás is lehet téves. Ha a modell kitalált részletet tényként közöl, azt <b>hallucinációnak</b> nevezzük.'):'');
}

const teams=['Borz','Hiúz','Vidra'];
function six(){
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
 (checkSource?note('A chatbot a beosztásból kapta a buszszámot. Ténykérdésnél ellenőrizd, melyik forrást látta, és mit ír abban a megfelelő sor!'):''):''));
}
const alone=id=>solved(id)&&!s.q[id].help&&!s.q[id].errors;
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
function seven(){
 const result=ids[7].map((id,j)=>{
  const i=j+1, retry='r'+i;
  const status=alone(id)?'Önállóan megoldottad':alone(retry)?'Új példán önállóan megoldottad':solved(id)?'Segítséggel vagy javítással megoldottad':s.q[id]?'Érdemes még gyakorolnod':'Még nincs válasz';
  return `<div class="result"><div>${nav(i,names[i]+' ↗','link')}<p>${status}</p></div>
  ${!solved(id)?button('Feladathoz','jump',id):!alone(id)&&!s.q[retry]?button('Új példát kérek','practice',retry):''}</div>
  ${s.q[retry]?quiz(retry):''}`;
 }).join('');
 return ids[7].map(quiz).join('')+box('Eredményed témánként',result)+
 (done(7)?box(count()===7?'Végigértél!':'Zárópróba kész',`${traceView()}
 <p><b>Szöveg → tokenek → tanult súlyokkal dolgozó háló → következő token.</b> Az új darab az előzményhez kerül, és a folyamat ismétlődik.</p>
 <p>Ha legközelebb chatbottal beszélgetsz, kérdezd meg magadtól: <strong>Mit kapott meg a modell, és mi támasztja alá a válaszát?</strong></p>
 ${count()<7?'<p>Még van befejezetlen fejezeted. A Fejezetek menüben pipa jelzi, amivel már kész vagy.</p>':''}`):'');
}
function jump(id){
 const target=$('#q-'+id);
 target?.scrollIntoView({block:'start'});
 target?.querySelector('button')?.focus({preventScroll:true});
}
function act(a,v){
 const i=Number(v);
 let msg='',after;
 switch(a){
 case 'scene':case 'compareScene':s.scene=i;break;
 case 'tip':s.tips[s.scene]=i;break;
 case 'zoom':s.zoom=true;s.focusNode=i;after='#neuron';break;
 case 'mix':
   if(Lab.muteMiddle(s.w)){
    s.mixed=true;
    msg='✓ Sikerült. B jele 0, 2 és 5 mellett is ugyanazt az eredményt adta. A pozitív súlya növeli, C negatív súlya csökkenti a kimenetet, ha a megfelelő jel nő.';
   }else msg=s.w[0]<=0?'A súlya legyen pozitív.':s.w[1]!==0?'Ha B jele éppen nulla, később még nőhet. Mivel szoroznád, hogy sose számítson?':'C súlya legyen negatív.';
   s.mixmsg=msg;break;
 case 'block':s.block=i;msg=i+'. blokk';break;
 case 'sample':case 'mode':
   s[a]=i;if(s.mode===1)s.seen[s.sample]=true;if(s.mode===2)s.numbered=true;break;
 case 'choose':case 'draw':{
   const opts=Lab.choices(s.path);
   const pick=a==='draw'?Number(Math.random()*100>=opts[0][1]):i;
   s.path.push(opts[pick][0]);if(a==='draw')s.drew=true;
   s.drawText=msg=(a==='draw'?'Kisorsolt':'Választott')+' darab: „'+opts[pick][0].trim()+'” ('+opts[pick][1]+'%).';
   if(s.path.length===3)s.built=true;break;
 }
 case 'clearPath':s.path=[];s.drawText='';break;
 case 'backPath':s.path.pop();s.drawText='';break;
 case 'flip':s.flip=true;after='[data-a=train]';break;
 case 'train':s.n+=i;s.flip=false;msg=s.n+' tanítási lépés';after=s.n===51?'.prob':'[data-a=flip]';break;
 case 'restartTrain':s.n=0;s.c=0;s.changed=s.flip=false;after='[data-a=flip]';break;
 case 'context':s.c=i;if(i===2)s.changed=true;break;
 case 'open':s.opened=true;after='.note';break;
 case 'bus':s.bus=i;s.created=true;break;
 case 'newBus':s.created=false;s.rev=0;s.attached=null;ids[6].forEach(k=>delete s.q[k]);break;
 case 'rev':s.rev=1;s.attached='old';after='.cols';break;
 case 'attach':s.attached=v;after='.cols';break;
 case 'practice':s.q[v]={};after='#q-'+v;break;
 case 'trace':s.trace=i;msg=traceSteps[i][0]+': '+traceSteps[i][1];break;
 case 'jump':jump(v);return;
 case 'missing':jump(ids[m||1].find(k=>!solved(k)));return;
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
 }
 if(!m&&['scene','tip','compareScene'].includes(a)&&s.last<2)s.last=1;
 render();
 if(after){const target=$(after);if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}}
 $('#live').textContent=msg;
}
$('#main').addEventListener('click',e=>{
 const toggle=e.target.closest('.hero-toggle');
 if(toggle){
  const active=toggle.getAttribute('aria-pressed')!=='true';
  toggle.setAttribute('aria-pressed',active);
  toggle.textContent=active?'Mutasd az agyat':'Mutasd a hálót';
  toggle.closest('.hero').classList.toggle('show-network',active);
  updateHero();
  return;
 }
 if(e.target.closest('a[href="#kezdes"]')){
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
  return;
 }
 const {i,k}=el.dataset;
 if(!k)return;
 s[k][i]=Number(el.value);el.previousElementSibling.value=el.value;
 $('#diagram').innerHTML=diagram();
 $('#layer-result').textContent='A kijelölt neuron továbbküldött értéke · '+Lab.neuron(s.w,s.x);
 $('#mixmsg').textContent='';s.mixmsg='';save();
});
$('#main').addEventListener('change',e=>{
 if(e.target.id!=='block-range')return;
 act('block',e.target.value);
 $('#block-range').focus({preventScroll:true});
});
function route(){
 m=/^#[0-7]$/.test(location.hash)?Number(location.hash.slice(1)):0;
 if(!m)$('#main').replaceChildren();
 if(m)s.last=m;
 render();
 const heading=$('.lesson-heading');
 if(m&&!reduced.matches)heading.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
 $('#main').focus({preventScroll:true});
 if(location.hash==='#kezdes')$('#kezdes').scrollIntoView();
 else window.scrollTo(0,0);
 queueHero();
}
window.addEventListener('hashchange',route);
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let themeChoice;
try{themeChoice=localStorage.getItem('TeachAI.theme')}catch{}
function paintTheme(){
 const dark=themeChoice?themeChoice==='dark':systemDark.matches;
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name="theme-color"]').content=dark?'#101914':'#f4f4ed';
 $('#theme').setAttribute('aria-pressed',dark);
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
$('#menu').onclick=()=>panel('<h2>Fejezetek</h2><nav class="menu">'+chapters()+'</nav><p>✓ Kész a kísérlet és minden ellenőrző kérdés.</p>'+button('Haladás törlése','reset','','link'));
$('#info').onclick=()=>panel(`<h2>Források és mentés</h2>
 <p>A kurzus a döntéseidet és eredményeidet ebben a böngészőben menti. Nem küldi el őket. Közös gépen használat után töröld a haladásodat!</p>
 <p>Agyábra és kitalált történetek segítik a megértést. A Qwen felépítése és a tokenpéldák valódiak. A súlykísérlet, a sorsolás és a chatbot szemléltető eszközök.</p>
 <p>Forgatható agymodell a <a href="https://mint.gg/free-3d-models/anatomical-human-brain">Mint CC0 geometriájából</a>. A digitális felület szemléltető ábra.</p>
 <p><a href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct">Qwen modellkártya</a> · <a href="https://github.com/Asditus/AI_oktatas">Forráskód és részletek</a></p>
 ${button('Haladás törlése','reset','','link')}`);
modal.onclick=e=>{
 if(e.target.closest('a'))modal.close();
 if(e.target.dataset.a==='reset'&&confirm('Törlöd az összes választ és eredményt ebben a böngészőben?')){
  modal.close();s=start();save();location.hash='#0';route();
 }
};
route();
