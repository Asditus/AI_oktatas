'use strict';
const $=s=>document.querySelector(s);
const names=['Kezdőlap','A folytatás','A hálózat','A tokenek','A tanítás','Az igazság','A forrás','Zárópróba'];
const titles=['','Mire számítasz?','Mit csinál egy neuron?','Hogyan olvas a modell?','Mikor tanul a modell?','Mi történt valójában?','Honnan tudná?','Most te következel.'];
const minutes=[0,5,7,7,9,5,7,5];
const intros=['','Ugyanaz a szereplő, ugyanaz a mozdulat. Figyeld meg, mi történik, ha Lucát áthelyezed egy másik helyszínre.',
'Közelíts rá a háló egyik pontjára. Azután távolodj el egészen egy valódi nagy nyelvi modell méretéig.',
'Az előbb a háló számokkal dolgozott. Te viszont szavakkal kérdezel. Hogyan jut el a mondatod a hálóig?',
'Kijavítod a chatbotot, és másodszorra jó választ kapsz. Vajon épp most tanítottad meg valamire?',
'Vissza Luca születésnapjára! Most végre kiderül, mi történt a tortával.',
'Készíts egy beosztást, amit eddig senki sem láthatott. Meg tudja mondani a chatbot, melyik buszra szállj?',
'Hat új helyzet, hat döntés. Az első helyes, segítség nélküli válasz önálló megoldásnak számít. Ha javítasz vagy tippet kérsz, egy új példán is próbára teheted magad.'];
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
 return `<article class="cover"><div class="covercopy"><div class="tag"><i></i> Interaktív tanóra</div>
 <h1>Mi jön<br><em>ezután?</em></h1>
 <p>Te is meg tudod tippelni, hogyan folytatódik egy mondat. De hogyan csinálja egy <strong>nagy nyelvi modell?</strong></p>
 <div class="meta">◷ &nbsp;45 perc &nbsp; / &nbsp; 7 fejezet &nbsp; / &nbsp; Saját tempóban</div>
 ${nav(s.last||1,(s.last?'Folytatom':'Kezdjük el')+' &nbsp; →','primary')}</div>
 ${brain()}</article>
 <div class="index"><div class="tag">A tanóra menete</div><nav class="chapters">${chapters()}</nav></div>
 <p class="intro">Tippelj, kísérletezz, majd ellenőrizd magad! A feladatokra rögtön visszajelzést kapsz. Bármikor visszaléphetsz, és ugyanebben a böngészőben később is folytathatod.</p>`;
}
const takeaways=['','Ugyanaz a folytatás az egyik előzmény után várható, a másik után meglepő lehet.',
'A súlyok szabják meg, hogyan hatnak a bemenetek a következő számításra. Sok ilyen számítás épül egymásra.',
'A kiválasztott token az előzmény része lesz. A modell már a kibővült szöveg alapján becsül újra.',
'Beszélgetéskor az üzeneted a kontextust változtatja meg. A modell a már betanított súlyokkal válaszol.',
'Egy folytatás lehet nagyon várható és közben téves. A tényállításokhoz bizonyíték kell.',
'Az új dokumentum bekerülhet a kontextusba. Ellenőrizd, hogy a megfelelő változatból következik-e a válasz.'];
const missing=['','Tippelj mindkét helyszínen.','Végezd el a keverőpróbát és nyiss ki egy blokkot.',
'Nézd meg mindkét tortás szó tokenjeit, válts számokra, majd sorsolj és fejezz be egy mondatot.',
'Taníts 51 lépésig, majd próbáld ki ugyanazt a történetet gyertyák nélkül.',
'Nyisd meg Luca üzenetét.','Csatold az új beosztást is.'];
function render(){
 const el=document.activeElement, a=el?.dataset?.a,v=el?.dataset?.v;
 $('#meter').innerHTML=`<span>${count()} / 7</span><progress value="${count()}" max="7" aria-label="Teljesített fejezetek"></progress>`;
 $('#main').innerHTML=m?`<article class="lesson">
 <div class="tag"><small>${num(m)}</small> ${names[m]} &nbsp; / &nbsp; ${minutes[m]} perc</div>
 <h1>${titles[m]}</h1><p class="lead">${intros[m]}</p>
 ${[home,one,two,three,four,five,six,seven][m]()}
 ${m===7?'':done(m)?note('✓ <strong>Fejezet kész.</strong> '+takeaways[m]):note(ready(m)?'Még van megoldatlan ellenőrző kérdés. '+button('Mutasd','missing','','link'):missing[m])}
 <div class="footnav">${nav(m-1,'← '+names[m-1])}${m<7?nav(m+1,names[m+1]+' →','primary'):nav(0,'Kezdőlap →')}</div></article>`:home();
 if(a) document.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});
 save();
}

function brain(){
 let edges='',nodes='',prev=[],seed=19;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const widths=[18,60,84,96,104,112,117,119,118,115,106,99,86,69,46,17];
 widths.forEach((w,j)=>{
   const row=[],last=Math.ceil(w/22);
   for(let i=0;i<=last;i++){
    const x=152+i*w/last+(i&&i!==last?rand()*10-5:0);
    const y=5+j*19.3+(i&&j>0&&j<15?rand()*12-6:0);
    const line=p=>edges+=`<path d="M${p.x} ${p.y}L${x} ${y}" opacity="${.35+rand()*.55}"/>`;
    if(i) line(row[i-1]);
    [...prev].sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x)).slice(0,2).forEach(line);
    if(rand()<.16&&prev.length)line(prev[Math.floor(rand()*prev.length)]);
    row.push({x,y});
    const lit=rand()<.105;
    nodes+=`<circle cx="${x}" cy="${y}" r="${lit?4:rand()*1.8+1}" fill="${lit?'#e0ff62':'#4844ef'}" class="${lit?'lit':''}" style="animation-delay:-${rand()*3}s"/>`;
   }
   prev=row;
 });
 return `<figure class="art" style="--split:72%"><div class="orbit"></div><div class="plate">
 <img src="brain.webp" alt="Emberi agy felülnézetben, jobb oldalán pontokból és kapcsolatokból álló hálóval.">
 <svg viewBox="0 0 300 300" aria-hidden="true"><g stroke="#4644ed" stroke-width=".76">${edges}${nodes}</g></svg></div>
 <figcaption>Emberi agy <input aria-label="Átalakulás hálóvá" type="range" id="morph" min="0" max="100" value="56"> Hálózat</figcaption></figure>`;
}
const endings=['elfújta a gyertyákat','énekelni kezdett','eltüsszentette magát'];
const scenes=['a születésnapi tortája fölé','a színpadon a mikrofonhoz'];
const sceneChances=[[74,18,8],[3,86,11]];
function icon(stage){
 return `<svg class="sketch" viewBox="0 0 128 112" aria-hidden="true"><circle cx="64" cy="56" r="49" fill="#deef92"/>
 <g stroke="#25254f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="white">${stage?
 '<g transform="rotate(32 64 52)"><path d="M53 45h22l-5 47H58Z" fill="#7473ff"/><circle cx="64" cy="32" r="21"/><path d="M42 29h44v7H42z M64 92v11"/></g><path d="M103 20l8-3m-7 14h10m-13 11 8 4"/>':
 '<path d="M22 53h84v36H22z M12 90h104 M22 78h84"/><path fill="#9390ff" d="M22 50c0-12 84-12 84 0v13q-7 12-14 0t-14 0t-14 0t-14 0t-14 0t-14 0z"/><path d="M65 43q-2-18 13-24" fill="none"/><circle cx="61" cy="38" r="9" fill="#ff8678"/>'}</g></svg>`;
}
function one(){
 return box('Két jelenet, három befejezés',`<p><strong>Már sejted, mi következik, pedig még nem is olvastad. Miből találtad ki?</strong> Válaszd azt a befejezést, amelyik a legkevésbé lepne meg. A saját tippedért nem jár pont. Válts helyszínt, és tippelj ott is!</p>
 ${tabs(['Torta','Színpad'],'scene',s.scene)}${icon(s.scene)}
 <blockquote>Luca <em>${scenes[s.scene]}</em> hajolt, nagy levegőt vett, és…</blockquote>
 ${tabs(endings,'tip',s.tips[s.scene])}
 ${s.tips[s.scene]!=null&&!ready(1)?button('Másik helyszín →','scene',1-s.scene,'primary'):''}
 ${ready(1)?note('A tortánál ezt tippelted: Luca '+endings[s.tips[0]]+'. A színpadon: Luca '+endings[s.tips[1]]+'.')+`
 <h3>Válts újra helyszínt, és figyeld az esélyeket!</h3>
 ${tabs(['Torta','Színpad'],'compareScene',s.scene)}
 ${endings.map((ending,i)=>probabilityBar(ending,sceneChances[s.scene][i])).join('')}
 ${caption('Szemléltető esélyek arra az esetre, ha csak ebből a három teljes befejezésből választunk.')}`:''}`)+
 (ready(1)?quiz('pair')+quiz('clue')+box('És a chatbot?',`<p>Egy <strong>nagy nyelvi modell</strong> (angolul <i>large language model</i>, röviden LLM) sok példából tanult összefüggések alapján különböző esélyeket ad a lehetséges folytatásoknak. Ha más az előzmény, az esélyek is változhatnak.</p>
 <p>A „digitális agy” egy hasonlat. A gép sok összekapcsolt számítással jut el a becslésig. Nézzük meg az egyiket!</p>`):'');
}
const letters=['A','B','C'];
function diagram(){
 const result=Lab.neuron(s.w,s.x);
 return `<svg class="diagram" viewBox="0 0 460 160" role="img" aria-label="Három jel egy neuronba érkezik. Kimenet: ${result}.">
 ${s.w.map((w,i)=>`<path d="M60 ${25+i*55} L240 80" stroke="${w<0?'#ffac93':w?'#c9ff68':'#9691be'}" stroke-width="${1+2*Math.abs(w)}" stroke-dasharray="${w?'none':'4'}"/>
 <text x="13" y="${31+i*55}">${letters[i]} ${s.x[i]}</text>`).join('')}
 <path d="M240 80H355" stroke="white" stroke-width="3"/><circle cx="240" cy="80" r="32" fill="#6462ff"/><text x="240" y="87" text-anchor="middle">+</text><text x="370" y="88" style="font-size:28px">${result}</text></svg>
 <div class="readout">Hozzájárulások &nbsp; ${s.w.map((w,i)=>letters[i]+' '+(w*s.x[i])).join(' &nbsp; / &nbsp; ')} &nbsp; → &nbsp; ${result}</div>`;
}
function layerDiagram(result){
 return `<div class="dark"><div class="tag">Szemléltető háló · Két réteg</div>
 <svg class="diagram" viewBox="0 0 460 155" role="img" aria-label="Az előző neuron ${result} kimenete három további neuronhoz jut.">
 <g stroke="#9691be" stroke-width="2" fill="none">
 <path d="M52 38L130 78M52 78H130M52 118L130 78"/>
 <path d="M130 78L255 32M130 78H255M130 78L255 124" stroke="#c9ff68" stroke-width="2.5"/>
 </g>
 <circle cx="130" cy="78" r="22" fill="#6462ff"/><text x="130" y="84" text-anchor="middle">${result}</text>
 <circle cx="255" cy="32" r="15" fill="#4644ed"/><circle cx="255" cy="78" r="15" fill="#4644ed"/><circle cx="255" cy="124" r="15" fill="#4644ed"/>
 <text x="287" y="85" style="font-size:15px">Következő réteg</text>
 </svg></div>`;
}
function two(){
 const result=Lab.neuron(s.w,s.x);
 const sliders=letters.map((l,i)=>'<div class="sliders"><b>'+l+'</b>'+['x','w'].map(k=>`<label>${k==='w'?'Súly':'Jel'} <output>${s[k][i]}</output><input aria-label="${l} ${k==='w'?'súly':'jel'}" type="range" data-k="${k}" data-i="${i}" min="${k==='w'?-3:0}" max="${k==='w'?3:5}" value="${s[k][i]}"></label>`).join('')+'</div>').join('');
 return box('Egy pont közelről',`<p>A háló egy pontja egy <strong>mesterséges neuron</strong>. Kattints rá, hogy megnézd, milyen jelekből számol!</p>
 ${button('◉ &nbsp; Neuron megnyitása','zoom','','primary',s.zoom?'hidden':'')}
 ${s.zoom?`<p>Képzelj el egy hangkeverőt. A jel az, ami a mikrofonból érkezik. A súly olyan, mint a hangerő csúszkája. A súly itt negatív is lehet.</p>
 <p>Ez az egyszerű neuron minden jelet megszoroz a hozzá tartozó súllyal, majd összeadja az eredményeket. Próbáld megjósolni a kimenetet, ha az A súlyát megduplázod! Ellenőrizd a csúszkával.</p>
 <div id="diagram" class="dark">${diagram()}</div>${sliders}
 <h3>Keverőpróba</h3><p>Állítsd be úgy a súlyokat, hogy ha az <b>A</b> jel nő, a kimenet nőjön, ha a <b>B</b> nő, ne változzon, ha a <b>C</b> nő, csökkenjen. A próbában egyszerre egy jelet változtatunk.</p>
 ${button('Beállítás ellenőrzése','mix','','primary')}<div id="mixmsg">${s.mixmsg?note(s.mixmsg):''}</div>`:''}`)+
 (s.zoom?quiz('signal')+box('Több neuron együtt',`<p>Egy neuron kimenetét a következő réteg több egysége is megkaphatja. Mozgasd meg az egyik csúszkát fent, és figyeld meg a továbbküldött értéket!</p>
 <div id="layer">${layerDiagram(result)}</div>`)+box('Egy valódi hálózat',`
 <p>A <strong>Qwen2.5-0.5B-Instruct</strong> nyelvi modellben 24 egymást követő feldolgozóblokk van. Nyiss ki egyet, aztán hasonlítsd össze egy másikkal!</p>
 <div class="blocks">${Array.from({length:24},(_,i)=>button(num(i+1),'block',i+1,s.block===i+1?'selected':'')).join('')}</div>
 ${s.block?`<div class="blockdetail"><h3>${s.block}. blokk</h3>
 <div><b>Figyelmi művelet</b><p>Az aktuális szöveghely számításához felhasználhatja a korábbi helyek információit is.</p></div>
 <div><b>Többrétegű neurális háló</b><p>Sok súlyozott művelettel alakítja tovább a kapott számsorokat.</p></div>
 <p>${s.block<24?'Az eredmény a következő blokkhoz jut.':'További számítások adják meg a következő tokenek esélyeit.'}</p></div>`:''}
 ${caption('Egyszerűsített ábra. A felépítés ismétlődik, de minden blokknak saját tanult súlyai vannak. A keverőben egyetlen műveletet próbáltál ki.')}`)+quiz('layers'):'');
}

const samples=Object.keys(TOKENS);
function pieces(k,mode){
 const word=samples[k];
 return '<div class="pieces">'+(!mode?word:TOKENS[word].map(([part,id])=>'<b>'+ (mode===1?part.replace(' ','·'):id)+'</b>').join(''))+'</div>';
}
function three(){
 const choices=Lab.choices(s.path);
 return box('Nézz be a szavak közé!',`<p>A szöveg feldarabolása a <b>tokenizáció</b>. Egy darab, vagyis <b>token</b>, lehet szó, szórész vagy írásjel is. Tippeld meg, hány darabot kapsz! Nézd meg a <i>torta</i> és a <i>tortákról</i> felbontását, majd válts azonosítókra.</p>
 ${tabs(samples.slice(0,7),'sample',s.sample)}<hr>
 ${tabs(['Szöveg','Tokenek','Azonosítók'],'mode',s.mode)}
 ${pieces(s.sample,s.mode)}
 ${caption('Qwen-szótár · '+(s.mode?TOKENS[samples[s.sample]].length+' token · ':'')+'A · jel szóközt mutat. Más modell másképp darabolhat.')}
 <p>Az azonosító olyan, mint egy könyvtári jelzet. A modell ezzel keresi ki a darabhoz tartozó tanult számsort. A háló ezeket a számsorokat dolgozza fel. Keress két példát, ahol az <i>orta</i> ugyanazt az azonosítót kapta!</p>`)+quiz('split')+
 box('Építs mondatot!',`<p>Ebben a játékban minden gomb egy token. A kijelzett százalék arra válaszol: <strong>az eddigi szöveg után mekkora esélyt ad a modell annak, hogy éppen ez a darab következik?</strong> Válassz egyet, vagy sorsolj, majd indulj el a másik ágon is!</p>
 <div class="dark"><div class="tag">Eddigi szöveg</div><blockquote>A${s.path.join('')}${choices.length?' ▏':''}</blockquote>
 ${choices.length?`<div class="dots" aria-hidden="true">${Array.from({length:100},(_,i)=>'<i class="'+(i<choices[0][1]?'':'alt')+'"></i>').join('')}</div>
 <div class="row">${choices.map(([t,p],i)=>button(t+' &nbsp; '+p+'%','choose',i,i?'lilac':'lime')).join('')}${button('Sorsolás','draw')}</div>`:''}
 ${s.drawText?'<p>'+s.drawText+'</p>':''}</div>
 <div class="row">${button('Elölről','clearPath')}${s.path.length?button('Egy lépést vissza','backPath'):''}</div>
 ${caption('Szemléltető játék saját tokenekkel és kitalált esélyekkel. A húzás eredményéért nem jár pont.')}
 <p>Képzelj el száz korongot egy zsákban. Ha hatvan zöld, akkor egy véletlen húzásnál 60% a zöld esélye. Minden új token után új zsákot készítünk a kibővült szöveghez. A chatbot is választhat sorsolással, vagy például mindig a legnagyobb esélyű darabot veheti.</p>`)+quiz('prefix')+quiz('chance');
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
 return box('1. szakasz · Tanítás',`<p>A nagy nyelvi modellek előtanításának egyik feladata olyan, mint a letakart szöveg. A program figyeli, mekkora esélyt kapott a tényleges következő darab, és ennek alapján igazít a súlyokon. Egy chatbot képzése további lépésekből is állhat.</p>
 <p>A mi kis modellünk három jelet figyel és három lehetséges következő szót kezel tokenként. A jeleket mi adtuk meg. A kilenc súlyt a böngésződ számítja ki a példákból.</p>
 <div class="tag">${s.n} / 51 tanítási lépés</div>
 ${s.n<51?`<blockquote>${contexts[c]} <em>${s.flip?targets[y]:'▰▰▰'}</em></blockquote>
 <p>${s.flip?'Ezt a darabot takartuk le. Melyik súly fog nőni?':'Tippeld meg fejben a letakart darabot, majd fedd fel!'}</p>
 <div class="row">${s.flip?button('Taníts egy példán','train',1,'primary'):button('Felfedem','flip','','primary')}
 ${s.n?button('Még '+(51-s.n)+' lépés','train',51-s.n):''}</div>`:note('✓ A tanítás kész. Lent kipróbálhatod a betanított modellt.')}
 <p><b>Összehasonlítás.</b> Itt végig ugyanarra a tortás mondatra nézzük meg az esélyeket. Kezdetben mindhárom közel 33% volt.</p>
 <blockquote>${contexts[0]}</blockquote>${bars(w,0)}${weights(w,false)}
 ${caption('18 kitalált példát használunk ismétlődő sorrendben. Kerekített értékek. A valódi modell sokkal több jelet tanul meg a szövegből.')}
 ${s.n?button('Kísérlet elölről','restartTrain','','link'):''}`)+
 (s.n>=51?quiz('fit')+box('2. szakasz · Használat',`<p>Most lezártuk a súlyokat (lakat alatt maradnak). Próbáld ki a tortás mondatot gyertyák nélkül is (<i>„A tortán egyetlen gyertya sem volt.”</i>), majd válts vissza. Figyeld, mi történik az <i>elfújta</i> esélyével!</p>
 ${tabs(['Torta','Mikrofon','Torta gyertya nélkül'],'context',s.c)}
 <blockquote>${contexts[s.c]}</blockquote>${bars(w,s.c)}${weights(w,true)}
 <p>A <strong>kontextus</strong> az a szöveg és egyéb információ, amelyet a modell az adott válasz elkészítésekor figyelembe vehet. Más választ kaptál, pedig a súlyokhoz hozzá sem nyúltál. <b>Amikor kijavítod a chatbotot, a javításodat már a következő válaszában felhasználhatja. Ehhez nem kell újratanulnia a súlyait.</b></p>
 <details><summary>És ha a chatbot később is emlékszik?</summary><p>Egy alkalmazás elmenthet információt, és újra a modell elé teheti. Egy szolgáltató a beállításoktól függően későbbi, külön tanításhoz is használhat beszélgetéseket. Ezek külön folyamatok.</p></details>`)+quiz('use')+quiz('correction'):'');
}
function five(){
 return box('Tipp és bizonyíték',`<p>${s.tips[0]==null?'A történet elején Luca a tortája fölé hajolt és nagy levegőt vett.':'A tortás jelenetben ezt tippelted: Luca <b>'+endings[s.tips[0]]+'</b>.'}</p>
 <div class="dark"><div class="tag">Kitalált chatbotválasz</div>
 <blockquote>„Luca elfújta mind a tizenhat gyertyát, a vendégek pedig megtapsolták.”</blockquote></div>
 <p>Az előző kísérlet betanított modelljében az <i>elfújta</i> kapta a legnagyobb esélyt a tortánál. Gondold végig, honnan tudhatnánk a gyertyák számát vagy azt, hogyan reagáltak a vendégek!</p>
 ${s.opened?note('<b>Luca üzenete</b><br>„A gyertyákat a konyhában felejtettük. Én azért fújtam egy nagyot, és a porcukor az öcsém pólóján landolt.”')+
 `<div class="cols">
  <div class="sheet"><b>A tipped az első mondat alapján</b><p>${s.tips[0]==null?'Ehhez még nem adtál tippet.':'Luca '+endings[s.tips[0]]+'.'}</p></div>
  <div class="good"><b>Luca beszámolója alapján</b><p>Gyertya nélkül fújt, és porcukor került az öccse pólójára.</p></div>
 </div>`:button('Luca üzenetének megnyitása','open','','primary')}`)+
 (s.opened?quiz('fact')+quiz('clap')+quiz('creative')+note('Ha egy modell téves vagy kitalált részletet tényként közöl, azt gyakran <b>hallucinációnak</b> hívjuk. A legnagyobb esélyű folytatás is lehet hamis. Egy token mellett látható 90% önmagában semmit sem mond arról, hogy a teljes állítás 90%-os eséllyel igaz-e.'):'');
}

const teams=['Borz','Hiúz','Vidra'];
function six(){
 const buses=Lab.buses(s.bus,s.rev);
 const rows=teams.map((name,i)=>name+' → '+buses[i]+'. busz');
 const list=rows.map(row=>'<p>'+row+'</p>').join('');
 const checkSource=s.rev&&s.attached==='list';
 return box('Te osztod be a csapatokat',`<p>Válassz buszt a Borz csapatnak! A másik kettőt a program beosztja a maradék helyekre.</p>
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
 (checkSource?note('A beosztás értelmezéséhez a modell a tanításkor elsajátított képességeit használhatja. A konkrét buszszámot most kapta meg. Egy valódi chatbot forrás mellett is tévedhet. Ellenőrizd a sort és a dokumentum dátumát!'):''):''));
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
 <g stroke="#5e5ca6" stroke-width="2" fill="none">
 <path d="M70 65H170" ${step>=1?'stroke="#c9ff68" stroke-width="3"':''}/>
 <path d="M170 65L275 35M170 65H275M170 65L275 95" ${step>=2?'stroke="#c9ff68" stroke-width="3"':''}/>
 <path d="M275 35L385 65M275 65H385M275 95L385 65" ${step>=3?'stroke="#c9ff68" stroke-width="3"':''}/>
 </g>
 <circle cx="70" cy="65" r="22" fill="${step===0?'#dfff75':'#4644ed'}"/><text x="70" y="70" text-anchor="middle" style="font-size:13px;fill:${step===0?'#1f2046':'white'}">Szöveg</text>
 <circle cx="170" cy="65" r="22" fill="${step===1?'#dfff75':'#4644ed'}"/><text x="170" y="70" text-anchor="middle" style="font-size:13px;fill:${step===1?'#1f2046':'white'}">Token</text>
 <circle cx="275" cy="35" r="13" fill="${step===2?'#dfff75':'#6462ff'}"/><circle cx="275" cy="65" r="13" fill="${step===2?'#dfff75':'#6462ff'}"/><circle cx="275" cy="95" r="13" fill="${step===2?'#dfff75':'#6462ff'}"/>
 <text x="275" y="120" text-anchor="middle" style="font-size:12px;fill:#c9ff68">24 blokk 🔒</text>
 <circle cx="385" cy="65" r="24" fill="${step===3?'#dfff75':'#4644ed'}"/><text x="385" y="70" text-anchor="middle" style="font-size:13px;fill:${step===3?'#1f2046':'white'}">Válasz</text>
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
 (done(7)?box(count()===7?'Végigértél!':'Zárópróba kész',`${brain()}
 ${traceView()}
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
 case 'zoom':s.zoom=true;after='#diagram';break;
 case 'mix':
   if(Lab.muteMiddle(s.w)){
    s.mixed=true;
    msg='✓ Sikerült. B jele 0, 2 és 5 mellett is ugyanazt az eredményt adta. A pozitív súlya növeli, C negatív súlya csökkenti a kimenetet, ha a megfelelő jel nő.';
   }else msg=s.w[0]<=0?'A súlya legyen pozitív.':s.w[1]!==0?'Ha B jele éppen nulla, később még nőhet. Mivel szoroznád, hogy sose számítson?':'C súlya legyen negatív.';
   s.mixmsg=msg;break;
 case 'block':s.block=i;break;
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
 case 'missing':jump(ids[m].find(k=>!solved(k)));return;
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
 render();
 if(after){const target=$(after);if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}}
 $('#live').textContent=msg;
}
$('#main').addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(b)act(b.dataset.a,b.dataset.v);
});
function morph(value){
 const art=$('.art'); if(!art)return;
 art.classList.add('manual');
 art.style.setProperty('--split',(100-value/2)+'%');
 $('#morph').value=value;
}
let manual=false;
window.addEventListener('scroll',()=>{
 if(m===0&&!manual&&window.scrollY>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   morph(Math.min(100,56+window.scrollY*.35));
},{passive:true});
$('#main').addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='morph'){manual=true;morph(+el.value);return}
 const {i,k}=el.dataset;
 s[k][i]=Number(el.value);el.previousElementSibling.value=el.value;
 $('#diagram').innerHTML=diagram();
 $('#layer').innerHTML=layerDiagram(Lab.neuron(s.w,s.x));
 $('#mixmsg').textContent='';s.mixmsg='';save();
});
function route(){
 m=/^#[0-7]$/.test(location.hash)?Number(location.hash.slice(1)):0;
 manual=false;
 if(m)s.last=m;
 render();$('#main').focus({preventScroll:true});window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
const modal=$('dialog');
function panel(html){
 $('#panel').innerHTML=html;modal.setAttribute('aria-label',$('#panel h2').textContent);modal.showModal();
}
$('#menu').onclick=()=>panel('<h2>Fejezetek</h2><nav class="menu">'+chapters()+'</nav><p>✓ Kész a kísérlet és minden ellenőrző kérdés.</p>'+button('Haladás törlése','reset','','link'));
$('#info').onclick=()=>panel(`<h2>Források és mentés</h2>
 <p>A kurzus a döntéseidet és eredményeidet ebben a böngészőben menti. Nem küldi el őket. Közös gépen használat után töröld a haladásodat!</p>
 <p>Agyábra és kitalált történetek segítik a megértést. A Qwen felépítése és a tokenpéldák valódiak. A súlykísérlet, a sorsolás és a chatbot szemléltető eszközök.</p>
 <p><a href="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct">Qwen modellkártya</a> · <a href="https://github.com/Asditus/AI_oktatas">Forráskód és részletek</a></p>
 ${button('Haladás törlése','reset','','link')}`);
modal.onclick=e=>{
 if(e.target.closest('a'))modal.close();
 if(e.target.dataset.a==='reset'&&confirm('Törlöd az összes választ és eredményt ebben a böngészőben?')){
  modal.close();s=start();save();location.hash='#0';route();
 }
};
route();
