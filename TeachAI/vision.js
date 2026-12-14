'use strict';
(()=>{
const M=VisionModel, $=q=>document.querySelector(q);
const steps=[
 ['kep',0,'Képpontok','Mit lát a gép?',
 'Te egy számjegyet látsz. A gép itt 64 fényességértéket kap. A 8 bites szürkeárnyalatos képen a fekete 0, a fehér 255. Az oszlopok magassága is ezt mutatja.',
 'A narancssárga keretben megszakadt a fekete vonal. Húzd lefelé az oszlopot, amíg teljesen fekete lesz!',
 'A forrásképen a mezők tintamennyiségét mérték. Ezt fordítottuk át fényességre. Ugyanazt a képet a háló később tintaarányokként kapja meg.',
 'Mit olvasol ki belőle? Szavazzatok, mielőtt javítotok. A hatodik sor negyedik mezőjét állítsátok 0-ra. Egy ember kettest lát. A valódi háló tippjét az óra végén ellenőrizzük.'],
 ['agy',3,'Agy','Mivel ismerted fel?',
 'Mi emberek megtanultunk olvasni. A látott vonásokat az agyunkban sok összekapcsolt idegsejt dolgozza fel.',
 'Kapcsold be a hálót, majd nagyíts bele! A pontokra koppintva a kapcsolataikat is megnézheted.',
 'A háló szemléltető rajz. Az agyban sokféle sejt dolgozik együtt, és egyetlen szám felismerése több területet is igénybe vesz.',
 'Miért ismersz fel egy kettest más kézírásával is? Kérj két eltérő példát. Mutasd a hálót, majd +. Közelítsünk egyetlen sejthez.'],
 ['sejt',5,'Idegsejt','Mikor indul el a jel?',
 'A dendritekre érkező serkentő jelek hatása rövid ideig összeadódhat. Ha a feszültség eléri a küszöböt, akciós potenciál indul az axonon.',
 'Érintsd meg egyszer a C jelű dendritvéget. Figyeld a lecsengést, majd koppints rá többször gyorsan egymás után!',
 'Ugyanannyi inger eltérő időzítéssel más eredményt adhat. A gyors sorozatban a következő inger még az előző hatásának lecsengése előtt érkezik. A valódi sejt gátló jeleket is kaphat.',
 'Miért nem mindegy az időzítés? Próbáljatok néhány gyors érintést a C ponton. Várjátok meg, amíg a jel végigér. A következő modellben az időzítést elhagyjuk.'],
 ['suly',8,'Súlyok','Hogyan némítanád el a zajt?',
 'A digitális neuron minden bemenetét a kapcsolat súlyával szorozza, majd összeadja az eredményeket. A negatív súly levon. A ReLU a negatív összeget nullára vágja, a pozitívat átengedi.',
 'Egy érzékelő ingadozik. Csak ennek a súlyát módosítsd úgy, hogy a kimenet mindig 6 legyen! Figyeld az A–E értékeket.',
 'A nulla súly minden beérkező értéket lenulláz. A többi négy jel együtt hatot ad. Egy neuron kaphat állandó eltolást is, ez itt nulla. A digitális neuron számmal válaszol, a biológiai tüzelést csak néhány vonásában modellezi.',
 'Melyik bemenet változik? C súlya −1 helyett 0. A telefonon a szerkesztőben válaszd a C súlyt, majd +. Mi történne +1-nél?'],
 ['el',12,'Élkeresés','Hol ér véget a tintavonal?',
 'Most két szomszédos pixel fényességét olvassuk. A bal értéket levonjuk a jobboldaliból. A ReLU csak a világosodást engedi át.',
 'Keresd a 6. sorban a legerősebb sötétből világosba váltást! Húzd a keretet a képen, vagy válassz egy párt.',
 'Ugyanazt a két súlyt használjuk minden helyen. Ahogy az ablak végigfut, új kép születik. Ez a súlymegosztás a konvolúciós hálók egyik alapötlete.',
 'A bal pixel súlya −1, a jobbé +1. A negyedik pár 0-ról 175-re vált. Mi történik fordított irányban?'],
 ['halok',15,'Háló','Hová tűnt a másik él?',
 'Az A érzékelő a világosodást látja. A második rétegben összeadjuk két érzékelő válaszát. A világoszöld mezők erős választ jelentenek.',
 'Húzd a megfelelő társat a csatlakozóhoz! Kapcsold ki, majd vissza a ReLU-t. A cél mindkét irányú él, üres háttérrel.',
 'B fordítva vonja ki a két értéket. A két nyers különbség kioltja egymást. Ha előbb külön levágjuk a negatív részeket, mindkét irány nyoma megmarad. A köztes nemlinearitás így új képességet ad.',
 'B-t kell bekötni. ReLU nélkül teljesen sötét az eredmény. Kapcsoljátok vissza. A második A csak duplázna, C a fehér háttérre is reagál.'],
 ['tanitas',19,'Tanítás','Merre érdemes lépni?',
 'A pálya két iránya két állítható súly. A magasság a hibát, vagyis a veszteséget mutatja két tanítópéldán. A cél a völgy alja.',
 'Húzd a golyót kisebb hibára! Ezután azonos kezdőpontról válassz egy hibacsökkentő lépést, majd próbáld ki az automatikus tanítást.',
 'Egy-egy súly külön egy-egy példáért felel. Mindkét kívánt válasz 1. A gradiens megmutatja, merre nő leggyorsabban a hiba. A gradiensmódszer az ellenkező irányba lép. A tanulási ráta a lépés méretét szabályozza. Túl nagy lépéssel akár távolodhatunk is.',
 'Két példán egy-egy külön bemenet aktív, mindkét célérték 1. Kézzel csökkentsétek a hibát, majd B, végül közepes lépés. Nagy hálóban a hibából visszafelé számoljuk ki, melyik súly mennyit számít.'],
 ['iras',24,'Felismerés','Miért olvasta egyesnek?',
 'Visszatértünk a ketteshez. Ez a valódi, betanított háló 64 tintaarányból 24 belső neuronon át tíz számjegyet pontoz. Csak néhány kapcsolatot rajzoltunk ki.',
 'Rajzolj egy számot, és figyeld a tippeket! Töltsd vissza a téves kettest, majd sötétítsd be a jelölt mezőt. Mi változott?',
 'Csak a bemenet változott. A súlyok ugyanazok maradtak. A háló 3823 példán tanult, és más emberek 1797 mintájából 1706-ot ismert fel. A telefonos rajz eltérhet ezektől. A magas pontszám sem garancia.',
 'Fogadjátok el a téves saját tippeket is. A kijelölt mező javítása után az első helyen 2 áll. A helyes magyarázat a bemenet változása. Tanuláshoz a súlyokat kellene frissíteni.'],
 ['qwen',28,'Kitekintés','Mi fér félmilliárd paraméterbe?',
 'A számjegyolvasónkban 1810 tanítható szám van. A Qwen2.5-0.5B-Instruct nyelvi modellben közel félmilliárd. Egy paraméter lehet például egy kapcsolat súlya.',
 'Nagyíts rá a modellre két lépésben, majd érints meg egy blokkot! Miből választ a modell a következő lépésben?',
 'A nyelvi modell szövegdarabokat, tokeneket pontoz. A figyelem a korábbi tokenekből gyűjt információt. A 24 blokkban sok tanult súly dolgozik. A paraméterek száma nem azonos a neuronok számával.',
 'Bármely blokkot vizsgálhatjátok. Egy tokenhez 896 szám tartozik, a blokk neurális részében a belső szélesség 4864. Zárásként mondd el, mi a különbség egy kép javítása és egy háló tanítása között.']
];
const ids=steps.map(a=>a[0]),pad=n=>String(n).padStart(2,'0');
const times=i=>pad(steps[i][1])+'–'+pad(steps[i+1]?.[1]??30)+' perc';
const btn=(a,t,n='')=>`<button data-do="${a}" data-n="${n}">${t}</button>`;
const list=(a,labels)=>labels.map((t,n)=>btn(a,t,n)).join('');
const letters='ABCDE',pct=p=>(100*p).toFixed(1).replace('.',',')+'%',num=n=>n.toFixed(3).replace('.',',');
const stage=$('#stage'),task=$('#task'),meter=$('#meterline'),msg=$('#feedback'),modal=$('#modal');
let role,i,s,renderer,cleanup,interval,states={},timer=0,elapsed=0;
function fresh(){return {...M.initial(),mode:'manual',tick:0,pixel:M.hole};}
function go(k){location.hash=role+'/'+ids[k];}
function route(){
 const [r,id]=location.hash.slice(1).split('/');
 if(modal.open)modal.close();
 role=r==='diak'?'diak':'ora';i=Math.max(0,ids.indexOf(id));
 show();
}
function show(reset=false){
 cleanup?.();renderer?.dispose();clearInterval(interval);cleanup=renderer=null;
 const teacher=role==='ora',key=role+i;
 if(reset||!states[key])states[key]=fresh();
 s=states[key];
 const [id,,title,heading,intro,question,reason,guide]=steps[i];
 document.body.dataset.role=role;document.body.dataset.station=id;
 document.title=title+' · TeachAI';
 $('#counter').textContent=(i+1)+' / 9';$('#current').textContent=title;
 $('#progress').style.width=((i+1)/9*100)+'%';
 $('#prev').disabled=!i;$('#nxt').disabled=i===8;
 $('#clock').hidden=$('#join').hidden=$('#guide').hidden=!teacher;
 $('#time').textContent=(teacher?'Tanár':'Diák')+'  ·  '+times(i);
 $('h1').textContent=heading;$('#intro').textContent=intro;
 $('#guide p').textContent=guide;$('#reason p').textContent=reason;
 $('#guide').open=$('#reason').open=false;
 $('#next').textContent=i===8?'Összegzés':'Tovább →';
 $('.brand').href='#'+role+'/kep';
 $('#caption').textContent=['8 × 8  /  Fényesség','Agy  /  Kapcsolatok','Idegsejt  /  Ingerlés','Digitális neuron  /  Öt jel','Szűrő  /  6. sor','Két réteg  /  Éltérkép','Két súly  /  Veszteség','64 → 24 → 10  /  Háló','Qwen  /  24 blokk'][i];
 stage.replaceChildren();meter.textContent='';msg.textContent='';
 task.innerHTML='<strong>'+question+'</strong><div id="actions"></div>';
 const actions=$('#actions');
 if([0,4,5,6,7].includes(i)){
   stage.innerHTML=`<canvas class="view" tabindex="0" aria-label="${heading} Forgatás húzással, nagyítás két ujjal vagy a plusz és mínusz billentyűvel."></canvas>
   <div class="cam">${i===0||i===4?btn('flat','Felülnézet'):''}${btn('out','−')+btn('in','+')+btn('home','↺')}</div>`;
   for(const [key,name] of Object.entries({in:'Nagyítás',out:'Kicsinyítés',home:'Alapnézet'}))$('.cam [data-do='+key+']').setAttribute('aria-label',name);
   renderer=VisionStage.mount($('.view'),i,s,act);
 }
 if(i===0)actions.innerHTML=`<label>Fényesség <input id="light" type="range" min="0" max="255" value="${s.level}"></label>`+list('light',['Fekete','Szürke','Fehér']);
 if(i===1){
   stage.innerHTML='<div class="hero" id="opening">'+BrainMarkup.subject+'<div class="hero-bottom">'+BrainMarkup.controls+'</div>'+BrainMarkup.panel+'</div>';
   BrainHero.mount($('.hero-subject'),{bounded:true});
   const observer=new MutationObserver(()=>{
     if(s.network&&Number($('#brain-model').dataset.zoom)>1){s.focused=true;update();}
   });
   observer.observe($('#brain-model'),{attributeFilter:['data-zoom']});
   $('.hero-toggle').onclick=()=>act('network');
   actions.innerHTML=btn('focus','Nagyítás');
   cleanup=()=>{observer.disconnect();BrainHero.mount(null);};
 }
 if(i===2){
   stage.innerHTML='<div id="biological-neuron" class="neuron-experiment bio-section" data-phase="idle">'+NeuronScenes.markup()+'</div>';
   NeuronScenes.mount($('#biological-neuron'),()=>{s.fired=true;update();});
   cleanup=()=>NeuronScenes.mount(null);
 }
 if(i===3){
   stage.innerHTML='<div id="digital-neuron" class="neuron-experiment">'+NeuronDiagram.markup()+'</div>';
   const ctrl=new AbortController();
   const diagram=NeuronDiagram.mount($('#digital-neuron'),(_,j,d)=>{
     s.weights[j]=M.clamp(s.weights[j]+d,-2,2);update();return true;
   },(_,j)=>['A jel útja',['A súly megszorozza a jelet.','Az öt szorzat összeadódik.','Negatív összegből nulla lesz.','A kapu értékével szorzunk.','Ez az érzékelő jele.','Ezt kapja a következő réteg.'][j]],()=>{},{signal:ctrl.signal});
   renderer={redraw:()=>diagram.values({unitInputs:M.signal(s.tick),unitWeights:s.weights}),dispose(){ctrl.abort();diagram.dispose();}};
   renderer.redraw();diagram.activate('digital');diagram.paint(1,undefined,true);
   interval=setInterval(()=>{s.tick++;update();},1250);
 }
 if(i===4)actions.innerHTML='<div class="pairs">'+list('column',[1,2,3,4,5,6,7])+'</div>'+btn('check','Pár ellenőrzése');
 if(i===5)actions.innerHTML='<div class="choices">'+['A · Világosodás','B · Sötétedés','C · Két világos pixel'].map((l,k)=>btn('plug',l,'ABC'[k])).join('')+'</div>'+btn('relu','');
 if(i===6)actions.innerHTML=`<div id="manual">${btn('lower','Fél lépés a közép felé')}${btn('choose','Iránypróba')}</div>
 <div id="choose">${list('direction',['A · Marad','B · Befelé','C · Kifelé'])}</div>
 <div id="auto">${list('rate',['Apró','Közepes','Nagy'])}${btn('learn','Tanítási lépés')}${btn('again','Vissza a rajthoz')}</div>`;
 if(i===7)handwriting(actions);
 if(i===8){
   stage.innerHTML=`<div class="neuron-experiment qwen-frame"><div class="qwen-model"><canvas id="qwen-scene" tabindex="0" aria-label="Forgatható nyelvi modell, 24 választható blokk"></canvas>${NeuronProjection.annotationMarkup()}</div></div>`;
   Architecture.mount($('#qwen-scene'),s.block,n=>act('block',n));
   actions.innerHTML=btn('zoom','Nagyítás +')+btn('block','Első blokk',1)+btn('block','Utolsó blokk',24);
   cleanup=()=>Architecture.mount(null);
 }
 update();window.scrollTo(0,0);$('h1').focus({preventScroll:true});
}

function handwriting(actions){
 actions.innerHTML=`<div class="write"><canvas id="ink" width="224" height="224" aria-label="Rajzolj ide egy számjegyet"></canvas><div id="ranking"></div></div>
 ${btn('clear','Új rajz')+btn('example','Téves kettes')+btn('repair','Mező besötétítése')}
 <div id="answers">Mit módosítottál? ${btn('answer','A súlyokat','A')+btn('answer','A bemenetet','B')}</div>`;
 const pad=$('#ink'),ctx=pad.getContext('2d');
 if(!s.tried&&!s.drawing){s.drawing=true;s.image=Array(64).fill(0);}
 pad.tabIndex=0;
 let px=3,py=3;
 pad.onkeydown=e=>{
   if(!s.drawing){if(e.key==='Enter')act('repair');return;}
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
   e.preventDefault();
   px=M.clamp(px+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,7);
   py=M.clamp(py+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,7);
   if(e.key===' '||e.key==='Enter'){
     ctx.fillStyle='#102d29';ctx.fillRect(px*28,py*28,28,28);s.image=M.normalise(pad);s.tried=true;update();
   }
   meter.textContent=(py+1)+'. sor · '+(px+1)+'. oszlop · Szóköz a rajzoláshoz';
 };
 let pen=null;
 function point(e){
   const b=pad.getBoundingClientRect();
   return [(e.clientX-b.left)*224/b.width,(e.clientY-b.top)*224/b.height];
 }
 function stroke(e){
   if(pen!==e.pointerId)return;
   ctx.lineTo(...point(e));ctx.stroke();
   s.image=M.normalise(pad);s.tried=true;update();
 }
 pad.onpointerdown=e=>{
   if(e.button!==0||pen!==null)return;
   if(!s.drawing){
     const [x,y]=point(e);
     if(Math.floor(x/28)+8*Math.floor(y/28)===M.repair&&s.tried)act('repair');
     return;
   }
   pen=e.pointerId;pad.setPointerCapture(pen);
   ctx.beginPath();ctx.lineWidth=26;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#102d29';
   ctx.moveTo(...point(e));stroke(e);
 };
 pad.onpointermove=stroke;
 pad.onpointercancel=pad.onpointerup=e=>{if(pen===e.pointerId)pen=null;};
 if(s.drawing&&s.strokes)ctx.putImageData(s.strokes,0,0);
 cleanup=()=>{if(s.drawing)s.strokes=ctx.getImageData(0,0,224,224);};
}
function drawImage(){
 const pen=$('#ink').getContext('2d');
 if(!s.drawing){
   s.image.forEach((v,j)=>{
     pen.fillStyle='hsl(165 12% '+(100-95*v)+'%)';pen.fillRect(j%8*28,(j>>3)*28,28,28);
   });
   pen.strokeStyle='#ef8400';pen.lineWidth=4;pen.strokeRect(56,28,28,28);
 }
 const blank=!s.image.some(Boolean),top=M.infer(s.image).ranked.slice(0,3);
 $('#ranking').innerHTML=blank?'Rajzolj a négyzetbe!':'Modellpontszám'+top.map(([d,p])=>`<div><b>${d}</b> ${pct(p)}<i style="width:${p*100}%"></i></div>`).join('');
 meter.textContent=blank?'Üres rajz':(s.drawing?'Saját rajz':'Címke 2')+'   ·   Első tipp '+top[0][0];
 $('#answers').hidden=!s.repaired;
 $('[data-do=example]').disabled=!s.tried;
 $('[data-do=repair]').hidden=s.drawing||s.repaired;
}
function act(a,n){
 if(['home','in','out','flat'].includes(a)){renderer.camera(a);return;}
 if(a==='inspect')s.pixel=n;
 if(a==='light'||a==='level'){s.level=a==='light'?[0,128,255][n]:n;s.pixel=M.hole;}
 if(a==='network')s.network=!s.network;
 if(a==='focus'){
   if(!s.network){msg.textContent='Előbb kapcsold be a hálót az agy alatt!';return;}
   if($('#opening').classList.contains('has-brain-3d'))$('.hero-zoom[data-zoom=in]').click();
   else{$('.hero-subject').classList.add('enlarged');s.focused=true;}
 }
 if(a==='column'){s.column=n;s.checked=false;s.found=false;}
 if(a==='check'){s.checked=true;s.found=s.column===M.best;}
 if(a==='plug')s.partner=n;
 if(a==='relu')s.relu=!s.relu;
 if(i===5){
   if(!s.relu&&s.partner==='B')s.cancelled=true;
   s.joined=s.cancelled&&s.relu&&s.partner==='B';
 }
 if(a==='move')s.weights2=n;
 if(a==='lower')s.weights2=s.weights2.map(w=>(w+1)/2);
 if(a==='choose'){s.mode='choose';s.weights2=[0,0];}
 if(a==='direction'){
   s.direction=typeof n==='number'?'ABC'[n]:n;
   if(s.direction==='B')s.mode='auto';
 }
 if(a==='rate')s.rate=n;
 if(a==='again'){s.weights2=[0,0];s.step=0;}
 if(a==='learn'){if(s.step>=12)return;M.learn(s);}
 if(a==='clear'||a==='example'){
   s.drawing=a==='clear';s.repaired=false;s.answer='';
   $('#ink').getContext('2d').clearRect(0,0,224,224);
   s.image=s.drawing?Array(64).fill(0):M.sample.x.slice();
 }
 if(a==='repair'&&!s.drawing){s.image[M.repair]=1;s.repaired=true;}
 if(a==='answer')s.answer=n;
 if(a==='zoom')s.scale=Math.min(2,s.scale+1);
 if(a==='block'){s.block=n;Architecture.propagate();}
 update();
}
function update(){
 let tip='';
 if(i===0){
   $('#light').value=s.level;
   const j=s.pixel;
   meter.textContent=`${(j>>3)+1}. sor · ${j%8+1}. oszlop   /   ${j===M.hole?s.level:M.grey[j]}${j===M.hole&&s.level===0?' · fekete':''}`;
   tip=s.level===0?'A vonal újra folytonos. Vajon a gép is kettest lát?':'Koppints bármelyik mezőre az értékéért.';
 }
 if(i===1){
   const hero=$('#opening');
   hero.classList.toggle('show-network',s.network);BrainHero.update(0,s.network);
   $('.hero-toggle').textContent=s.network?'Mutasd az agyat':'Mutasd a hálót';
   $('.hero-toggle').setAttribute('aria-pressed',String(s.network));
   if(s.network&&Number($('#brain-model').dataset.zoom)>1)s.focused=true;
   meter.textContent=s.network?'Szemléltető háló · a pontok sejtek':'Forgasd meg az agyat húzással!';
   tip=s.focused?'Egyetlen pont mögött is sok kapcsolat van. Vizsgáljunk meg egy sejtet!':'A háló az agy kapcsolatait szemlélteti.';
 }
 if(i===2){
   meter.textContent=s.fired?'Akciós potenciál · jel az axonon':'A–E   /   Dendritvégek';
   tip=s.fired?'Átlépted a küszöböt. Most próbáld ugyanannyi lassú érintéssel!':'A töltöttségjelzőn látszik, hogyan múlik el egy inger hatása.';
 }
 if(i===3){
   const v=M.signal(s.tick),out=Lab.reluNeuron(s.weights,v).output;
   meter.textContent=`A 2  ·  B 1  ·  C ${v[2]}  ·  D 1  ·  E 2     /    Ki  ${out}`;
   tip=M.noisy(s.weights)?s.weights.some((w,j)=>j!==2&&w!==1)?'A négy állandó bemenet súlya maradjon 1.':'Melyik szorzóval lesz minden értékből nulla?':'A bemenet még változik, de a kimenet stabil. Most építsünk élérzékelőt!';
 }
 if(i===4){
   const j=8*M.row+s.column;
   meter.textContent=`${s.column+1}. pár   /   ${M.grey[j]} → ${M.grey[j+1]}   ·   Válasz ${M.scores[s.column]}`;
   tip=s.found?'Ez a legnagyobb emelkedés. A szűrő most az egész képen végigfut.':s.checked?'Van ennél nagyobb pozitív változás. Keresd a fekete mező világosabb szomszédját!':'A pár sorszáma a bal oldali mező száma.';
 }
 if(i===5){
   const count=M.grey.filter((_,j)=>M.map(j,s)>0).length;
   meter.textContent=`A${s.partner?' + '+s.partner:''}   /   ${count} pozitív válasz`;
   $('[data-do=relu]').textContent=s.relu?'ReLU kikapcsolása':'ReLU visszakapcsolása';
   tip=s.partner==='B'?s.joined?'Mindkét él látszik. Az egyik ág ott jelez, ahol a másik elhallgat.':s.relu?'Teszteld a hálót a két ReLU nélkül!':'Eltűntek az élek. A két különbség összege nulla. Kapcsold vissza a ReLU-t!':s.partner==='C'?'A háttér is világít. Próbálj ellentétes irányú érzékelőt!':s.partner==='A'?'Ugyanaz az irány erősödött fel.':'A bekötött A mellé válassz még egy érzékelőt.';
 }
 if(i===6){
   const loss=M.loss(s.weights2);
   for(const id of ['manual','choose','auto'])$('#'+id).hidden=s.mode!==id;
   $('[data-do=choose]').disabled=loss>=1;$('[data-do=learn]').disabled=s.step>=12;
   meter.textContent='Súlyok '+s.weights2.map(num).join(' és ')+'   /   Hiba '+num(loss);
   tip=s.mode==='manual'?loss<1?'Csökkent a hiba! Indítsd az iránypróbát.':'Kezdeti hiba 1. A fehér karika a cél.':s.mode==='choose'?s.direction==='C'?'Kifelé nőne a hiba, 2,25-re.':s.direction==='A'?'Helyben maradva a hiba is marad 1.':'Melyik nyíl vinne lejjebb?':s.step===0?'B csökkenti a hibát. Most válassz lépésméretet, és indíts tanítási lépést!':loss>=s.previous?'Nőtt a hiba ('+num(s.previous)+' → '+num(loss)+'). Túl nagy volt a lépés. Próbálj kisebbet!':'A hiba csökkent ('+num(s.previous)+' → '+num(loss)+'). Hasonlítsd össze más lépésmérettel is!';
 }
 if(i===7){
   drawImage();
   tip=s.answer==='B'?'A háló nem tanult újra. Egyetlen megváltozott képrészlet megfordította a döntését.':s.answer?'A súlyokat a tanítás rögzítette. Most csak a képet szerkesztetted.':s.repaired?'Az első tipp 1-ről 2-re váltott.':s.drawing?(s.tried?'A rajz a telefonodon marad. Próbáld ki a Téves kettes mintát is!':'Rajzolj a fehér mezőre! Billentyűzettel nyilak és szóköz.'):'Érintsd meg a 2. sor 3. mezőjét a keretben!';
 }
 if(i===8){
   Architecture.reveal([.35,.67,1][s.scale]);Architecture.select(s.block);
   $('[data-do=zoom]').disabled=s.scale===2;
   meter.textContent=s.block?s.block+'. blokk   /   896 → 4864 → 896':'Nagyítás   /   '+s.scale+' a 2-ből';
   tip=s.block?'A blokk a token ábrázolását alakítja át. A modell végül a következő tokeneket pontozza.':'Minden lap egy teljes feldolgozóblokkot jelöl.';
 }
 for(const b of task.querySelectorAll('[data-do]')){
   const field={column:s.column,rate:s.rate,plug:s.partner,block:s.block}[b.dataset.do];
   if(field!=null)b.setAttribute('aria-pressed',String(String(field)===b.dataset.n));
 }
 if(msg.textContent!==tip)msg.textContent=tip;
 renderer?.redraw();
 const done=M.solved(i,s);
 $('#result').textContent=done?'✓ Megoldva':'Kísérlet';
 $('#result').dataset.done=String(done);
}
function panel(title,html){
 $('#panel').innerHTML='<h2>'+title+'</h2>'+html;modal.showModal();
}
function menu(summary=false){
 const done=k=>states[role+k]&&M.solved(k,states[role+k]);
 panel(summary?'Mit tanultunk?':'Óramenet', (summary?'<p>A képpontokból súlyozott jelek, majd pontszámok lettek. A tanítás a súlyokat igazította a hibák alapján. Mi változott, amikor a kettest javítottad?</p><b>'+ids.filter((_,k)=>done(k)).length+' / 9 megoldva ezen az eszközön</b>':'')+
 steps.map((step,k)=>btn('go',`<span>${times(k)}</span> ${k+1}. ${step[2]} ${done(k)?'✓':''}`,k)).join(''));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const a=b.dataset.do,n=b.dataset.n;
 if(a==='go'){modal.close();go(+n);return;}
 act(a,/^\d+$/.test(n)?+n:n);
});
document.addEventListener('input',e=>{if(e.target.id==='light')act('level',+e.target.value);});
$('#menu').onclick=()=>menu();
$('#tools').onclick=()=>panel('Tanóra',`<p>Mindkét nézetben ugyanazt a kilenc kísérletet találod. A haladás csak ezen az oldalon, újratöltésig marad meg. A tanár szóban jelzi a váltást.</p>
<p><a href="#${role==='ora'?'diak':'ora'}/${ids[i]}">${role==='ora'?'Diáknézet':'Tanári nézet'}</a></p>
<p><a href="../docs/tananyag/oravezeto.pdf">Óravezető · PDF</a></p><a href="../LearnAI/index.html">LearnAI képeskönyv</a>`);
$('#join').onclick=()=>panel('Diákbelépés',`<img src="../assets/qr-vision.svg" alt="Diákbelépés QR-kódja"><a href="https://asditus.github.io/AI_oktatas/d/">asditus.github.io/AI_oktatas/d/</a><p>A diákok a saját telefonjukon dolgoznak. Kérj kézjelet, majd együtt lépjetek tovább.</p>`);
$('#reset').onclick=()=>show(true);
$('#next').onclick=()=>i===8?menu(true):go(i+1);
$('#prev').onclick=()=>go(i-1);$('#nxt').onclick=()=>go(i+1);
function clock(){
 const left=Math.max(0,1800-Math.floor((elapsed+(timer?Date.now()-timer:0))/1000));
 $('#clock').textContent=pad(Math.floor(left/60))+':'+pad(left%60);
 $('#clock').setAttribute('aria-label',timer?'Időmérő szüneteltetése':'Időmérő indítása');
 if(!left){timer=elapsed=0;$('#clock').setAttribute('aria-label','Időmérő újraindítása');}
}
$('#clock').onclick=()=>{
 if(timer){elapsed+=Date.now()-timer;timer=0;}else timer=Date.now();
 clock();
};
setInterval(()=>{if(timer)clock();},500);
window.addEventListener('hashchange',route);
route();
})();
