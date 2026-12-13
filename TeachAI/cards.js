'use strict';

const LessonCards=(()=>{
  const M=PilotModel;
  const btn=(cmd,value,label,cls='',extra='')=>`<button type="button" class="${cls}" data-cmd="${cmd}" data-arg='${JSON.stringify(value??null)}' ${extra}>${label}</button>`;
  const text=(message,good=false)=>`<p class="observation ${good?'success':''}">${message}</p>`;
  const row=items=>`<div class="button-row">${items.join('')}</div>`;
  const choices=(cmd,list,selected)=>`<div class="answers">${list.map((name,i)=>btn(cmd,i,name,i===selected?'selected':'',`aria-pressed="${i===selected}"`)).join('')}</div>`;
  const extra=(title,body)=>`<details><summary>${title}</summary>${body}</details>`;
  const classOf=y=>y?'B':'A';
  const params=p=>`(${p.weights.join(', ')} · T = ${p.threshold})`;
  const fixed=(p,inputs)=>{
    const r=M.unit(p,inputs);
    return `${inputs[0]} × (${p.weights[0]}) + ${inputs[1]} × (${p.weights[1]}) = <b>${r.sum}</b> ${r.output?'≥':'&lt;'} ${p.threshold} · ${classOf(r.output)}`;
  };
  function qr(id){
    const target=id==='indulas'?'':'/'+id;
    const url=LessonContent.publicUrl+'#diak'+target;
    return `<a class="join" href="${url}"><img width="220" height="220" alt="QR-kód a telefonos feladathoz" src="../assets/pilot/qr-${id}.svg?v=1.15.0">
      <span>${LessonContent.joinUrl.replace('https://','')}</span></a>`;
  }
  function opening(s,student){
    if(student)return `<h2>Készen állsz?</h2>
      <p>Forgasd el az agyat. Válts hálóra, majd érints meg egy pontot.</p>
      ${text('Amíg a csoport együtt dolgozik, figyeld a kivetítőt. Az első önálló kísérlet az A feladat.')}
      <p class="fine">A válaszok ezen a lapon maradnak. Ketten is dolgozhattok egy telefonon.</p>`;
    return `<h2>Csatlakozz az órához</h2>
      <p>Három kísérlet és egy zárópróba. Egy telefon két embernek is elég.</p>
      ${qr('indulas')}
      <button class="link" data-open="qr">QR-kód nagyítása</button>
      <p class="fine">Próbáld ki az agymodellt. Találsz negatív súlyú kapcsolatot a hálóban?</p>`;
  }
  function robot(s){
    const {samples,parameters:p}=M.conveyor(s);
    const seen=s.seen.includes(0)&&s.seen.includes(1);
    return `<h2>Egy gyár, két rekesz</h2>
      <p>Az A2 az A rekeszbe, a B2 a B-be való. A méretük azonos. Elég a gépnek egyetlen érzékelő?</p>
      <div class="measurements">${samples.map(({id,inputs},i)=>{
        const tested=s.seen.includes(i+(s.dual?2:0)),y=M.unit(p,inputs).output;
        return btn('sample',i,`<b>${id}</b><span>Méret ${inputs[0]} · szín ${inputs[1]}</span><strong>${tested?classOf(y)+(y===i?' ✓':' ×'):'?'}</strong>`);
      }).join('')}</div>
      ${text(s.dual?'A második gyári program a színjelet is figyeli, és más küszöböt használ. Mérd meg újra mindkettőt.':seen?
        'Mindkettő B lett. Azonos mérethez két különböző címke tartozik. Kapcsold be a másik érzékelőt.':'A gép egyelőre csak a méretet veszi figyelembe. Érintsd meg a gyümölcsöket.')}
      ${btn('sensor',null,s.dual?'Színérzékelő kikapcsolása':'Színérzékelő bekapcsolása','',`aria-pressed="${!!s.dual}"`)}
      ${s.seen.includes(2)&&s.seen.includes(3)?text('A két jel együtt már elég volt ehhez a párhoz. De mi legyen a döntési szabály?',true):''}
      <p class="fine">A skála és a címkék kitalált gyári adatok. A színérték 0 és 4 közé esik.</p>`;
  }
  function reflex(s){
    const results={none:'A gerincvelőből az izomhoz és az agy felé is elindul a jel. A kar behajlik.',
      up:'Az izomhoz eljut a jel. A modellben a kéz az agy felé haladó jel nélkül is elmozdul.',
      motor:'Az agy felé halad a jel. Az izom nem kap parancsot, ezért a kar a helyén marad.'};
    return `<h2>A kéz és a forró lap</h2>
      <p>El kell érnie a jelnek az agyat ahhoz, hogy elrántsd a kezed?</p>
      <p class="fine">Tippelj, majd érintsd meg az ujjat a modellen. Próbáld ki egy megszakított ággal is.</p>
      ${row(['Ép pálya','Agyi ág ki','Izomág ki'].map((l,i)=>{const v=['none','up','motor'][i];return btn(v,null,l,s.block===v?'selected':'',`aria-pressed="${s.block===v}"`);}))}
      ${btn('hand',null,'Inger a kézen','primary')}
      ${s.last?text(results[s.last],true):text(s.block==='none'?'A bőr érzőideg-végződése jelez. Mi lesz a következő állomás?':'Egy ág most nem vezet. Melyik hatás marad meg?')}
      ${extra('Mi történik belül?',`<p>Az érzőidegsejt a gerincvelőbe viszi a jelet. Köztes idegsejtek a hajlítóizom mozgatóidegsejtjét serkentik, a feszítőét gátolják. Más pályák az agy felé is küldenek jelet.</p>
        <p>Az ábra néhány kapcsolatot emel ki. A távolságok és az idők szemléltetők. Csak a modellen kísérletezz.</p>`)}`;
  }
  function biology(s){
    const r=M.synapses(s.active);
    const prompt=[
      'Válassz pontosan két olyan hatást, amellyel éppen eléred az 5-ös küszöböt.',
      'Tartsd meg a két erősítő jelet. Állítsd le a tüzelést egyetlen további hatással.',
      'A gátlást is tartsd meg. Egyetlen új erősítő hatással érd el újra pontosan az 5-öt.',
      'Ugyanaz a két jel egyszer elég volt, máskor kevés. Miért?'
    ];
    const pair=s.pair?.map((v,i)=>v?'ABCDE'[i]:'').join('')||'';
    const feedback=['A két eredeti hatást bekapcsolva hagytad. Az erősségük változatlan.',
      'A gátlás 5-ről 3-ra csökkentette az összhatást. Egy újabb +2 visszahozta a küszöbre.',
      'Az axon működött. A kérdés az, hogy a kezdeti szakaszán elindult-e az akciós potenciál.'];
    return `<h2>${['Pont a küszöbön','Fék az áramkörben','Gátlással együtt','Mi változott?'][s.phase]}</h2>
      <p>${prompt[s.phase]}</p>
      <div class="contacts">${M.gains.map((g,i)=>btn('contact',i,`${'ABCDE'[i]}<b>${g>0?'+':''}${g}</b>`,s.active[i]?'selected':'',`aria-pressed="${s.active[i]}"`)).join('')}</div>
      ${text(`${s.active.flatMap((v,i)=>v?[M.gains[i]]:[]).join(' + ').replaceAll('+ -','− ')||'0'} = <b>${r.sum}</b> · ${r.fired?'Tüzel':'Nem tüzel'}`,r.fired)}
      ${s.phase===3?choices('answer',['Az egyik erősítő jel megszűnt.','A gátló hatás a küszöb alá vitte az összeget.','Az axon nem tudott jelet vezetni.'],s.answer)+(s.answer===null?'':text(feedback[s.answer],s.answer===1)):
        s.phase&&s.pair.some((v,i)=>v&&!s.active[i])?text(`Az eredeti páros (${pair}) mindkét tagja maradjon aktív.`):''}
      ${extra('Mi valós, mi egyszerűsítés?',`<p>A dendrit jelet fogad, a sejttest környékén a hatások összegződnek. Ha az axon kezdeti szakaszán elérik a küszöböt, akciós potenciál indul. A szinapszisnál a következő sejt kap jelet.</p>
        <p>Egy próba egyidejű hatásokat hasonlít össze. A számok szemléltető egységek. Valódi idegsejtben az időzítés is számít. Erősebb ingerből nem lesz nagyobb amplitúdójú akciós potenciál.</p>`)}`;
  }
  function digital(s){
    const d=M.digital(s);
    if(s.binary)return `<h2>A robot kapcsolója</h2>
      <p>A gép két értéket kap, 2-t és 1-et. Csak a B súlyát módosítsd úgy, hogy a kimenet 1 legyen.</p>
      ${text(`2 × 1 + 1 × (${s.gate.weights[1]}) = <b>${d.result.sum}</b> · küszöb 2 · kimenet ${d.result.output}`,!!d.result.output)}
      ${row([btn('weight',[1,-1],'B súlya −'),btn('weight',[1,1],'B súlya +')])}
      ${s.switched?`<p>Ha B súlya nulla, mi történik, amikor a hozzá tartozó bemenet nő?</p>
        ${choices('answer',['A kimenet biztosan nő.','A súly automatikusan nő.','A B ág hozzájárulása továbbra is 0.'],s.answer)}
        ${s.answer===null?'':text(['A súly és a bemenet szorzatát vizsgáld.','A mérés nem módosítja a súlyt.','Bármely véges bemenetre a szorzat 0. A többi ág ettől még bekapcsolhatja a neuront.'][s.answer],s.answer===2)}`:''}
      ${!s.calibrated?text('A teljes B feladathoz az ötágú neuron két mérését és a jóslatot is végezd el.'):''}
      ${extra('Mit jelent a küszöb?',`<p>A robotnál az összeg legalább 2 pontnál kapcsol. Ugyanez z = összeg − 2 alakban. Az eltolás b = −2, a kapcsolás feltétele z ≥ 0.</p>
        <p>Mi a különbség a nulla súly és a nulla bemenet között? Most mindkettő nulla szorzatot ad. Egy későbbi bemenetváltozás csak a nem nulla súlyú ágon hathat.</p>`)}
      ${btn('gate',null,'Vissza az öt jelhez','link')}`;
    const ready=s.measured.length===2;
    return `<h2>Két mérés, egy súlysor</h2>
      <p>Hangold úgy az öt súlyt, hogy minden jel mellett <b>6</b>, a C bemenet kikapcsolásakor <b>4</b> legyen a kimenet.</p>
      <p class="fine">Húzd függőlegesen a kék súlyokat. A két mérés között csak a C <strong>bemenetet</strong> váltsd át.</p>
      ${row([1,0].map(n=>btn('input',n,`C = ${n} · cél ${n?6:4} ${s.measured.includes(n)?'✓':''}`,s.c===n?'selected':'',`aria-pressed="${s.c===n}"`)))}
      ${text(`Részszorzatok: ${d.unitInputs.map((x,i)=>x*s.weights[i]).join(' · ')}<br>Összeg <b>${d.result.sum}</b> · ReLU-kimenet <b>${d.result.output}</b>`,ready)}
      ${ready&&!s.calibrated?`<p>Mekkora lesz a kimenet, ha a C bemenetet 2-re emeljük?</p>
        ${row([6,8,12].map((n,i)=>btn('predict',i,n)))}
        ${s.prediction===null?'':text('Csak a C jel duplázódik. Mennyit adott hozzá, amikor 1 volt?')}`:''}
      ${s.calibrated?text('A két mérés különbsége 2. Ez a C súlya. Megduplázva a bemenetét a 6-ból 8 lesz.',true):''}
      ${extra('Mi a ReLU?',`<p>Minden jel a saját súlyával szorzódik. A ReLU a pozitív összeget változatlanul továbbadja, a negatívat nullára vágja. A következő kísérletben egy kétállapotú kapu dönt.</p>`)}
      ${btn('gate',null,'Két bemenet és egy küszöb',s.calibrated?'primary':'link')}`;
  }
  function adjusters(p){
    return `<div class="tuning">${['w₁','w₂','T'].map((k,i)=>`<div>${btn('tune',[i,-1],'−','',`aria-label="${k} csökkentése"`)}<span>${k} <b>${[...p.weights,p.threshold][i]}</b></span>${btn('tune',[i,1],'+','',`aria-label="${k} növelése"`)}</div>`).join('')}</div>`;
  }
  function trial(s){
    const {parameters,samples,sample,output}=M.conveyor(s);
    const known=s.blind===1;
    return `<h2>Vissza a gyártósorra</h2>
      <p>${s.second?'Melyik új mintánál számít, hogy melyik szabályt töltöd a gépbe?':'Tippelj, majd indítsd el az új mintákat. A mentett szabály közben változatlan.'}</p>
      <div class="measurements">${samples.map(({id,inputs},i)=>btn('sample',i,
        `<b>${id}</b><span>Méret ${inputs[0]} · szín ${inputs[1]}</span><strong>${s.sample===i?classOf(output):'?'}</strong>`,
        s.sample===i?'selected':'' )).join('')}</div>
      ${text(`${s.rule+1}. szabály · ${params(parameters)}<br>${sample?sample.id+' · '+fixed(parameters,sample.inputs):'Válassz egy gyümölcsöt.'}`)}
      ${s.second?btn('sensor',null,s.rule?'Próba az első szabállyal':'Próba a második szabállyal','primary'):''}
      ${sample&&known?text(`A gyári címke ${classOf(sample.target)}. ${output===sample.target?'A gép jó rekeszt választott.':'Hiába volt 6/6 a tanítási eredmény, ezt a mintát eltévesztette.'}`,output===sample.target):''}
      ${btn('belt',null,'Vissza a döntési határhoz','link')}`;
  }
  function sorter(s){
    if(s.belt)return trial(s);
    const p=s.parameters,{rows,correct}=M.classify(p),item=rows[s.selected]??M.newFruits[1];
    const constant=p.weights.every(n=>n===0);
    const more=`<table><thead><tr><th>Minta</th><th>Méret</th><th>Szín</th><th>Cél</th><th>Tipp</th></tr></thead><tbody>
      ${rows.map((r,i)=>`<tr><td>${btn('point',i,r.id,'link')}</td><td>${r.inputs[0]}</td><td>${r.inputs[1]}</td><td>${classOf(r.target)}</td><td>${classOf(r.output)} ${r.correct?'✓':'×'}</td></tr>`).join('')}</tbody></table>`;
    return `<h2>${!s.first?'Hatból hat':s.second?'Két érvényes szabály':'Keress ellenpéldát'}</h2>
      <p>${!s.first?'A kék alapon állók az A, a zöldön állók a B rekeszbe valók. Állítsd be a két súlyt és a T küszöböt.':
        s.second?'Hogyan dönthetsz a két modell között?':'Keress egy másik 6/6-os szabályt, amelyik az Ú2 (2, 2) mintát a másik rekeszbe küldi.'}</p>
      ${adjusters(p)}
      ${text(`<b>${correct}/6</b> · ${constant?'Állandó kimenet, nincs határ.':correct===6?'Minden ismert minta a helyén.':'Hibák: '+rows.filter(r=>!r.correct).map(r=>r.id).join(', ')}<br>${item.id} · ${fixed(p,item.inputs)}`,correct===6)}
      ${correct===6&&!s.first?btn('capture',null,'Szabály mentése és új minta','primary'):''}
      ${s.first?`<div class="saved-models">${[s.first,s.second].filter(Boolean).map((v,i)=>`<p>${i+1}. ${params(v)} · Ú2 <b>${classOf(M.unit(v,[2,2]).output)}</b></p>`).join('')}</div>
        ${btn('belt',null,'Próba a futószalagon',s.second?'primary':'')}
        <p>Biztosan megállapítható a hat címkéből, hová kell tenni az Ú2-t?</p>
        ${row(['Igen','Nem'].map((l,i)=>btn('blind',i,l,s.blind===i?'selected':'')))}
        ${s.blind===null?'':s.blind===0?text('A tanítópontok között nincs (2, 2). Mozgasd a határt úgy, hogy egyik ismert mintát se rontsd el.'):
          text('A hat címke több szabállyal is összeegyeztethető. A gyár új címkéi alapján Ú1 (1, 1) az A, Ú2 (2, 2) a B rekeszbe való.',true)}`:''}
      ${extra('A hat címke és az előrejelzések',more)}
      ${extra('Mit jelent a fal?',`<p>A döntési egyenes a fal alja. A zöld oldalon a súlyozott összeg legalább T, a válasz B. Egyenlőségnél is B. Eltolásként b = −T = ${(-p.threshold)||0}.</p>`)}`;
  }
  function training(s,student,playing){
    const run=M.training[s.step],last=run.last,p=run.parameters;
    const score=q=>M.classify(q).correct,probe=s.probe===null?null:M.newFruits[s.probe];
    const more=last&&!probe?`<p class="training-score">Előtte ${params(last.before)} · ${score(last.before)}/6<br>Utána ${params(p)} · ${score(p)}/6</p>
      ${score(last.before)>score(p)?text('Ezt a példát javítottuk, de most kevesebb a jó besorolás. Melyik másik minta romlott el?'):''}`:'';
    return `<h2>${run.done?'Most rögzítsük a szabályt':'Tanítás hibából'}</h2>
      ${!last?`<p>Az A1 jele (0, 3). Minden súly és a küszöb is 0. A gép B-t jósol, pedig A a cél. Melyik súly csökken?</p>
        ${choices('predict',['A méreté','A színé','Mindkettő'],s.prediction)}
        ${s.prediction!==null?text(s.prediction===1?'A szín értéke 3. A méret 0, így az első súly most nem változik.':'A javítás arányos az adott bemenettel. Melyik bemenet nulla?',s.prediction===1):''}`:
        probe?text(`${probe.id} · ${fixed(p,probe.inputs)}<br>A súlyok és a küszöb rögzítve maradtak.`,true):
        text(`${last.example.id} · (${last.example.inputs.join(', ')}) · jóslat ${classOf(last.output)} · cél ${classOf(last.example.target)}<br>Hiba = ${last.example.target} − ${last.output} = <b>${last.error}</b>`,!last.error)}
      ${more}
      ${s.focus!=null?text(`${['Méret súlya','Szín súlya','Küszöb'][s.focus]} · ${[...p.weights,p.threshold][s.focus]}. ${s.focus===2?'A küszöb a hiba ellentettjével változik.':'A változás a hiba és az adott bemenet szorzata.'}`):''}
      ${run.done?`<p>Az utolsó teljes kör hibamentes. Próbálj ki egy új mérést. Változnak a súlyok?</p>
        ${row(M.newFruits.map(({id,inputs},i)=>btn('probe',i,id+' ('+inputs.join(', ')+')')))}`:
        `<div class="playback">${btn('forward',null,'Egy példa') }${btn('next-error',null,'Következő hiba')}
          <button type="button" class="primary" data-play="training" aria-pressed="${playing}">${playing?'Szünet':s.step?'Folytatás':'Lejátszás'}</button>
          ${btn('finish',null,'Ugrás a végére')}</div>`}
      ${last?btn('back',null,'Egy lépést vissza','link'):''}
      ${extra('Hogyan javít?',`<p>Hiba = cél − jóslat. Mindkét súlyához hozzáadja a hiba és a hozzá tartozó bemenet szorzatát. A küszöbből levonja a hibát. A tanulási ráta itt 1.</p><p>Egy javítás másik példát elronthat. A hat minta ismételt bejárásával ellenőrizzük a szabályt.</p>`)}`;
  }
  function network(s){
    const x=M.corners[s.input],r=M.xor(x.inputs,s.inhibition);
    const count=M.corners.filter(p=>M.xor(p.inputs,s.inhibition).output===p.target).length;
    return `<h2>Pontosan az egyik</h2>
      ${s.network?`<p>A VAGY jelez, ha legalább az egyik bemenet 1. Az ÉS csak két 1-esnél jelez. Milyen előjellel kösd be az ÉS ágát?</p>
        ${row(M.corners.map(({id},i)=>btn('point',i,id,i===s.input?'selected':'')))}
        ${text(`VAGY ${r.one} · ÉS ${r.both} · kimenet ${r.output} · cél ${x.target}<br>${count}/4 helyes. ${count===4?'A 11 most már nem jut át.':'Ellenőrizd a 11-et.'}`,count===4)}
        ${btn('link',null,'ÉS súlya '+(s.inhibition===1?'+1':'−1')+' · váltás')}`:
        `<p>A 01 és a 10 kapjon 1-et, a 00 és a 11 nullát. Hány sarkot tudsz helyesen elválasztani?</p>
        ${adjusters(s.line)}
        ${text(`${M.classify(s.line,M.corners).correct}/4 helyes · a határon is 1 a válasz.`)}`}
      ${btn('switch',null,s.network?'Vissza az egyeneshez':'Kapcsold össze a neuronokat',s.network?'link':'primary')}
      ${extra('Miért lehetetlen egy egyenessel?',`<p>A két átló középpontja ugyanaz. Ha a két 1-es pont eléri a küszöböt, a középpontjuk is eléri. Ha a két 0-s pont alatta van, ugyanez a középpont alatta van. Ez ellentmondás.</p>
        <p>Az előre beállított háló küszöbös kapui nemlineárisak. A végső kapu legalább 1-nél kapcsol. A hálót itt nem a korábbi algoritmus tanította be.</p>`)}`;
  }
  function exit(s){
    const q=LessonContent.exit[s.index],attempt=s.attempts[s.index].at(-1),ok=M.solved(s)[s.index];
    const count=s.attempts.filter((a,i)=>a[0]===M.exitKey[i]).length;
    const done=M.solved(s).every(Boolean);
    return `<h2>${s.index+1}/3 · ${q.title}</h2><p>${q.text}</p>
      ${ok?'':choices('answer',q.choices,attempt)}
      ${attempt===undefined?'':text(q.feedback[attempt],ok)}
      ${ok&&s.index<2?btn('next',null,'Következő kérdés','primary'):''}
      ${done?`<p><b>3/3 értelmezve</b> · ${count}/3 elsőre.</p>
        <p>Fejezd be a mondatot. „A robot egy új gyümölcsöt úgy sorol be, hogy…”</p>
        <p class="fine">A nyelvi modellekben is vannak tanult súlyok és nemlineáris műveletek. A feladatuk jóval összetettebb a két rekesz közötti választásnál.</p>`:''}`;
  }
  const builders={indulas:opening,robot,reflex,idegsejt:biology,neuron:digital,valogato:sorter,tanulas:training,halozat:network,zaro:exit};
  function render(scene,s,student,playing=false){
    const {id,task}=scene,complete=LessonSession.complete(id,s);
    const hint=s.binary?s.gateHints:s.hints;
    const hints=s.binary?['A két bemenet már adott. A B ághoz tartozó szorzót emeld.',
      'Az A ág önmagában 2 pont. Mennyit kell ehhez hozzáadni, hogy éppen elérd a küszöböt?',
      'A B súlyát −1-ről 0-ra emelve a teljes összeg 2. A kapu már egyenlőségnél is kapcsol.']:s.belt?null:scene.hints;
    return `<div class="task-meta"><span>${task?task==='Z'?'Zárópróba':'Feladat '+task:id==='indulas'?student?'Diáknézet':'Élő tanóra':'Közös kísérlet'}</span>
      ${complete?'<strong>Megoldva ✓</strong>':!student&&task?'<button class="link" data-open="qr">QR-kód</button>':''}</div>
      ${builders[id](s,student,playing)}
      ${hints&&!complete?`<div class="hint-area">${hint?text(hints[hint-1]):''}
      ${hint===3?'':btn('hint',null,hint?'További segítség':'Kérek egy tippet','link')}</div>`:''}`;
  }
  return {render,qr};
})();
