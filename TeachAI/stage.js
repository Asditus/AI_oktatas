'use strict';

const LessonStage=(()=>{
  const M=PilotModel;
  const {ease,clamp}=NeuronProjection;
  const describe=(s,index)=>{
    const parts=[
      ['Súly','Ezzel a számmal szorozzuk az adott bemenetet. Függőlegesen húzható.'],
      ['Összegzés','Ide futnak be a szorzatok. A negatív tagok csökkentik az összeget.'],
      s.binary?['Küszöb','Ha az összeg legalább 2, a válasz 1. Különben 0.']:['Kapu','Az összeg előjelét vizsgálja. Nullánál és fölötte 1-et ad.'],
      ['Szorzás','Az összeg és a kapu jelének szorzata a ReLU kimenete.'],
      ['Bemenet','A mérés értéke. Az ötágú modellen a C jel kapcsolható.'],
      ['Kimenet',s.binary?'A robot eszerint választ rekeszt.':'A negatív összegből 0 lesz, a pozitív változatlanul továbbjut.']
    ];
    return parts[index];
  };
  function evidence(id,s,scene){
    if(id==='robot'&&s.sample!==null){
      const {sample:item,output:y}=M.conveyor(s);
      return `${item.id} · mért méret ${item.inputs[0]} · szín ${s.dual?item.inputs[1]:'ki'} · döntés ${y?'B':'A'} · ${y===item.target?'helyes':'téves'}`;
    }
    if(id==='reflex'&&s.last)return s.last==='motor'?'Jel az agyba · az izom nem kap jelet':
      s.last==='up'?'A kar behajlik · a felszálló ág nem vezet':'Érzőideg · gerincvelő · izom és agy';
    if(id==='idegsejt'){
      const r=M.synapses(s.active);
      return `${r.sum} ${r.fired?'≥':'<'} 5 · ${r.fired?'Tüzel':'Nem tüzel'} · ${s.active.filter(Boolean).length} aktív hatás`;
    }
    if(id==='neuron'){
      const r=M.digital(s).result;
      return `Összeg ${r.sum} · ${s.binary?'küszöb 2':'ReLU'} · kimenet ${r.output}`;
    }
    if(id==='valogato'){
      if(s.belt){
        const {sample,output}=M.conveyor(s);
        if(!sample)return 'Küldd át az Ú1 vagy Ú2 mintát a gépen.';
        const result=s.blind===1?' · '+(sample.target===output?'helyes':'téves'):'';
        return `${sample.id} · ${s.rule+1}. szabály · ${output?'B':'A'} rekesz${result}`;
      }
      const p=s.parameters;
      return `${M.classify(p).correct}/6 helyes · súlyok ${p.weights.join(' és ')} · T = ${p.threshold}`;
    }
    if(id==='tanulas'){
      const run=M.training[s.step];
      return `${run.done?'Használat':'Tanítás'} · ${run.epochs} teljes kör · ${run.updates} javítás`;
    }
    if(id==='halozat'&&s.network){
      const sample=M.corners[s.input],r=M.xor(sample.inputs,s.inhibition);
      return `${sample.id} · kimenet ${r.output} · cél ${sample.target} · ${s.seen.length}/4 kipróbálva gátlással`;
    }
    if(id==='zaro'){
      const r=M.bench(s);
      if(s.index===0)return `(${r.inputs[0]}) × 0 + (${r.inputs[1]}) × 2 = ${r.output}`;
      if(s.index===1)return `${r.id} · súlyok ${r.weights.join(' és ')} · T = ${r.threshold} · ${r.output?'B':'A'} rekesz`;
      return `${r.id} · VAGY ${r.one} − ÉS ${r.both} · küszöb 1`;
    }
    return scene.instruction;
  }
  function mount(state,dispatch){
    const $=s=>document.querySelector(s);
    const root=$('#classroom'),bio=$('#biological-neuron'),math=$('#digital-neuron'),hero=$('#opening');
    const subject=$('#mechanism'),title=$('.neuron-scene-title'),footer=$('.stage-footer');
    const live=$('.evidence'),camera=$('.model-camera');
    const asset=ModelViewport.mount(subject,state,dispatch);
    const scenes=Object.fromEntries(LessonContent.scenes.map(s=>[s.id,s]));
    hero.innerHTML=BrainMarkup.subject+'<div class="hero-bottom">'+BrainMarkup.controls+'</div>'+BrainMarkup.panel;
    bio.innerHTML=NeuronScenes.markup();
    math.innerHTML=NeuronDiagram.markup();
    let brainReady=false,active='',phase='',lastParts='';
    // Mount the heavy renderers only when their subjects enter the story.
    function ensureBrain(){
      if(brainReady||asset.software)return;
      BrainHero.mount(hero.querySelector('.hero-subject'),{bounded:true});
      brainReady=true;
      hero.querySelector('.hero-toggle').addEventListener('click',()=>dispatch('indulas','network'));
    }
    let bioReady=false;
    function ensureBio(){
      if(bioReady)return;
      NeuronScenes.mount(bio,()=>{},{
        gains:M.gains,read:()=>M.synapses(state().idegsejt.active),toggle:i=>dispatch('idegsejt','contact',i)
      });
      bioReady=true;
    }
    let diagram;
    function mathValues(){
      if(!diagram)return;
      const s=state().neuron;
      diagram.values({...M.digital(s),onInput:key=>{
        if(key!=='inputs-2'||s.binary)return false;
        dispatch('neuron','input');return true;
      }});
      const c=math.querySelector('[data-control="inputs-2"]');
      c.setAttribute('aria-label','A C bemenet kapcsolása');
      c.setAttribute('aria-pressed',String(!!s.c));
    }
    function ensureDiagram(){
      if(diagram)return;
      diagram=NeuronDiagram.mount(math,(_,i,change)=>dispatch('neuron','weight',[i,change]),
        (_,index)=>describe(state().neuron,index),()=>{}, {});
      mathValues();
    }
    const model=id=>id&&id!=='idegsejt'&&id!=='neuron'&&(id!=='indulas'||asset.software);
    function refresh(id,cmd){
      if(id==='neuron')mathValues();
      if(id==='idegsejt'&&cmd==='reset')NeuronScenes.refreshTrial();
      if(id==='indulas'&&brainReady){
        const open=state().indulas.network;
        const toggle=hero.querySelector('.hero-toggle');
        toggle.textContent=open?'Mutasd az agyat':'Mutasd a hálót';
        toggle.setAttribute('aria-pressed',String(open));
        hero.classList.toggle('show-network',open);
        BrainHero.update(0,open);
      }
      if(id===active){
        live.textContent=evidence(id,state()[id],scenes[id]);
        camera.querySelector('[data-camera=top]').hidden=!(id==='halozat'||id==='valogato'&&!state().valogato.belt);
        if(model(id))asset.refresh();
      }
    }
    function cameraControl(key){asset.cameraControl(key);}
    function show(a,b,t,id){
      const changing=t>0&&t<1,scan=changing&&a==='idegsejt'&&b==='neuron';
      const share=scene=>a===scene?1-t:b===scene?t:0;
      const neuron=share('idegsejt'),unit=share('neuron'),brain=share('indulas');
      const changed=id!==active;
      const parts=[];
      if(model(a)&&t<1)parts.push({id:a,travel:b&&model(b)?-t:0});
      if(model(b)&&t>0)parts.push({id:b,travel:model(a)?1-t:0});
      for(const part of parts)if(part.id==='valogato'&&state().valogato.belt)part.variant='trial';
      const partKey=JSON.stringify(parts)+id;
      if(partKey!==lastParts){asset.show(parts,id);lastParts=partKey;}
      subject.style.opacity=String(parts.length===2?1:parts.length?ease(share(parts[0].id)):0);
      if(brain>0)ensureBrain();
      if(neuron>0)ensureBio();
      if(unit>0)ensureDiagram();
      hero.hidden=!brain||asset.software;
      hero.inert=id!=='indulas';
      hero.style.opacity=String(ease(brain));
      if(brain&&brainReady)BrainHero.update((1-brain)*100,state().indulas.network);
      bio.inert=id!=='idegsejt';
      bio.style.visibility=neuron?'visible':'hidden';
      bio.style.opacity=String(scan?1:ease(neuron));
      if(a==='reflex'&&neuron>0)bio.style.transform=`scale(${.73+.27*ease(neuron)})`;
      else bio.style.transform='';
      subject.style.transform=a==='reflex'&&b==='idegsejt'?`scale(${1+.34*t})`:'';
      root.dataset.transition=scan?'digital':'';
      NeuronStory.scan(root,scan?unit:0,scan);
      const mode=scan?'transition':id==='neuron'?'digital':'off';
      if(diagram&&phase!==mode){
        diagram.activate(mode);phase=mode;
      }
      if(diagram){
        if(unit>0)diagram.paint(scan?unit:1,scan?NeuronScenes.correspondence():undefined,changed);
        else if(math.style.visibility!=='hidden')diagram.paint(0);
        math.style.opacity=String(scan?1:ease(unit));
      }
      if(changed){
        active=id;
        root.dataset.scene=id;
        root.classList.toggle('opening-active',id==='indulas');
        title.textContent=scenes[id].title;
        footer.hidden=id==='indulas'&&!asset.software;
        camera.hidden=!model(id);
        refresh(id);
      }
      title.style.opacity=String(changing?.35+.65*Math.abs(2*t-1):1);
      footer.style.opacity=String(changing?.42+.58*Math.abs(2*t-1):1);
    }
    return {show,refresh,cameraControl,stimulate:i=>NeuronScenes.stimulate(i),redraw:()=>{diagram?.redraw();asset.refresh();}};
  }
  return {mount};
})();
