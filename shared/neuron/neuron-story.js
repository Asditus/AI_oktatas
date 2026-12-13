'use strict';

const NeuronStory=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width: 820px)');
 const clamp=value=>Math.max(0,Math.min(1,value));
 const ease=value=>value*value*(3-2*value);
 const chapters=['bio','digital','network','layered','wide','qwen'];
 const settle=.16;
 let mounted;

 // Shared by the book and the classroom. Keep the subject at rest while reading,
 // then map the gap before the next card to a continuous camera transition.
 function progressAt(top,bridges,cards,activationLine=Math.max(innerHeight/2,top+18)){
  let index=0,travel=0;
  for(const bridge of bridges){
   const bounds=bridge.getBoundingClientRect();
   if(!bounds.height||bounds.top>=top)break;
   const scroll=top-bounds.top;
   const cardTop=cards[index+1].getBoundingClientRect().top;
   if(cardTop>activationLine){
    travel=clamp(scroll/(cardTop+scroll-activationLine));
    break;
   }
   index++;
  }
  return {index,travel};
 }
 function scan(root,morph,scanning=true){
  root.style.setProperty('--scan',`calc(${morph} * (100% - var(--neuron-rail) + 70px) - 35px)`);
  root.style.setProperty('--scan-light',String(scanning?Math.sin(morph*Math.PI):0));
 }
 function mount(root,onStep,onInspect,onSample){
  if(mounted?.root===root)return;
  mounted?.dispose();
  mounted=null;
  if(!root)return;

  const stage=root.querySelector('.neuron-stage');
  const human=root.querySelector('#biological-neuron');
  const qwen=root.querySelector('#qwen-neuron');
  const titles=[...root.querySelectorAll('.neuron-scene-title span')];
  const bridges=[...root.querySelectorAll('.neuron-bridge')];
  const reading=root.querySelector('.neuron-reading');
  const panels=[...reading.querySelectorAll('[data-neuron-chapter]')];
  const events=new AbortController();
  const options={signal:events.signal};
  const cards=panels.map(panel=>panel.querySelector('.neuron-panel-text'));
  const diagram=NeuronDiagram.mount(root.querySelector('#digital-neuron'),onStep,onInspect,onSample,options);
  const bioCamera={pose:NeuronScenes.bioPose,restore:NeuronScenes.restoreBio};
  const cameraFor=chapter=>chapter==='bio'?bioCamera:chapter==='qwen'?Architecture:diagram;
  const poses={};
  let frame=0,previous=null,focusChapter='';

  function anchor(){
   return (parseFloat(getComputedStyle(stage).top)||0)+(narrow.matches?stage.offsetHeight:0);
  }
  function update(){
   frame=0;
   if(!root.isConnected)return;
   const top=anchor();
   const {index,travel}=progressAt(top,bridges,cards);
   const chapter=chapters[index];
   const phase=travel?'transition':chapter;
   if(previous?.index===index&&previous.travel===travel)return;
   if(previous&&!previous.travel&&(index!==previous.index||travel)){
    const departing=chapters[previous.index];
    poses[departing]=cameraFor(departing).pose();
   }
   if(previous?.phase!==phase){
    root.dataset.scene=phase;
    human.inert=phase!=='bio';
    qwen.inert=phase!=='qwen';
    panels.forEach(panel=>{panel.inert=panel.dataset.neuronChapter!==phase;});
    diagram.activate(phase);
   }
   root.dataset.transition=travel?chapters[index+1]:'';

   if(travel){
    const incoming=chapters[index+1];
    const source=cameraFor(chapter),target=cameraFor(incoming);
    const leaving=ease(clamp(travel/settle));
    const arriving=ease(clamp((1-travel)/settle));
    if(source===target){
     if(travel<.5)source.restore(poses[chapter],leaving);
     else target.restore(poses[incoming],arriving);
    }else{
     source.restore(poses[chapter],leaving);
     target.restore(poses[incoming],arriving);
    }
   }else if(previous){
    cameraFor(chapter).restore(poses[chapter],poses[chapter]?0:1);
   }

   const morph=reduced.matches?0:ease(clamp((travel-settle)/(1-2*settle)));
   const progress=index+morph;
   human.style.visibility=progress<1?'visible':'hidden';
   root.style.setProperty('--wide-art',String(ease(clamp(progress-3))));
   titles.forEach((title,i)=>{
    title.style.opacity=String(1-ease(clamp((Math.abs(progress-i)-.25)/.50)));
   });
   const scanning=morph>0&&index===0;
   scan(root,morph,scanning);
   diagram.paint(progress,scanning?NeuronScenes.correspondence():undefined,previous?.phase!==phase);
   const expansion=clamp(progress-4);
   qwen.style.opacity=String(ease(clamp((expansion-.14)/.74)));
   qwen.style.visibility=expansion>.14?'visible':'hidden';
   Architecture.reveal(expansion);
   previous={index,travel,phase};
   if(phase===focusChapter){
    root.querySelector(`[data-neuron-chapter="${phase}"] h2`).focus({preventScroll:true});
    focusChapter='';
   }
  }
  function refresh(){
   if(!frame)frame=requestAnimationFrame(update);
  }
  function reveal(target){
   window.scrollBy({top:target.getBoundingClientRect().top-anchor()-14,behavior:'instant'});
   cancelAnimationFrame(frame);
   update();
   target.querySelector('button')?.focus({preventScroll:true});
  }
  reading.addEventListener('click',e=>{
   if(e.target.closest('[data-wide-next]')){
    diagram.nextSample();
    return;
   }
   const go=e.target.closest('[data-neuron-go]');
   if(!go)return;
   const chapter=go.dataset.neuronGo;
   const bridge=bridges[chapters.indexOf(chapter)-1];
   const distance=bridge.getBoundingClientRect().bottom-anchor()+1;
   focusChapter=chapter;
   window.scrollBy({top:distance,behavior:reduced.matches?'auto':'smooth'});
   if(root.dataset.scene===chapter){
    root.querySelector(`[data-neuron-chapter="${chapter}"] h2`).focus({preventScroll:true});
    focusChapter='';
   }
  },options);
  window.addEventListener('scroll',refresh,{...options,passive:true});
  window.addEventListener('resize',refresh,options);
  reduced.addEventListener('change',refresh,options);
  const resize=new ResizeObserver(refresh);
  resize.observe(reading);
  mounted={root,refresh,reveal,values:diagram.values,redraw:diagram.redraw,dispose(){
   events.abort();
   resize.disconnect();
   diagram.dispose();
   cancelAnimationFrame(frame);
  }};
  refresh();
 }
 return {mount,progressAt,scan,refresh(){mounted?.refresh();},values(state){mounted?.values(state);},redraw(){mounted?.redraw();},
  reveal(target){
   if(!target||!mounted?.root.contains(target))return false;
   mounted.reveal(target);
   return true;
  }};
})();
