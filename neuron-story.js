'use strict';

const NeuronStory=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width: 820px)');
 const clamp=value=>Math.max(0,Math.min(1,value));
 const ease=value=>value*value*(3-2*value);
 const chapters=['bio','digital','network','wide','qwen'];
 const settle=.23;
 let mounted;

 function mount(root,onStep){
  if(mounted?.root===root)return;
  mounted?.dispose();
  mounted=null;
  if(!root)return;

  const stage=root.querySelector('.neuron-stage');
  const backdrop=root.querySelector('.neuron-backdrop');
  const human=root.querySelector('#biological-neuron');
  const qwen=root.querySelector('#qwen-neuron');
  const bridges=[...root.querySelectorAll('.neuron-bridge')];
  const reading=root.querySelector('.neuron-reading');
  const events=new AbortController();
  const options={signal:events.signal};
  const diagram=NeuronDiagram.mount(root.querySelector('#digital-neuron'),onStep,options);
  const bioCamera={pose:NeuronScenes.bioPose,restore:NeuronScenes.restoreBio};
  const cameraFor=chapter=>chapter==='bio'?bioCamera:chapter==='qwen'?Architecture:diagram;
  const poses={};
  let frame=0,previous=null,focusChapter='';

  function anchor(){
   return (parseFloat(getComputedStyle(stage).top)||0)+(narrow.matches?backdrop.offsetHeight:0);
  }
  function update(){
   frame=0;
   if(!root.isConnected)return;
   const top=anchor();
   let index=0,travel=0;
   for(const bridge of bridges){
    const bounds=bridge.getBoundingClientRect();
    if(!bounds.height||bounds.top>=top)break;
    if(bounds.bottom>top&&!reduced.matches){
     travel=clamp((top-bounds.top)/bounds.height);
     break;
    }
    index++;
   }
   if(previous?.index===index&&previous.travel===travel)return;
   const chapter=chapters[index];
   const phase=travel?'transition':chapter;
   if(previous&&!previous.travel&&(index!==previous.index||travel)){
    const departing=chapters[previous.index];
    poses[departing]=cameraFor(departing).pose();
   }
   root.dataset.scene=phase;
   root.dataset.transition=travel?chapters[index+1]:'';
   human.inert=phase!=='bio';
   qwen.inert=phase!=='qwen';
   diagram.activate(phase);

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

   const morph=ease(clamp((travel-settle)/(1-2*settle)));
   const progress=index+morph;
   human.style.visibility=progress<1?'visible':'hidden';
   const scanning=travel>0&&index===0;
   root.style.setProperty('--scan',`calc(${morph} * (100% - var(--neuron-rail) + 70px) - 35px)`);
   root.style.setProperty('--scan-light',String(scanning?Math.sin(morph*Math.PI):0));
   diagram.paint(progress,scanning?NeuronScenes.correspondence():undefined);
   const expansion=clamp(progress-3);
   qwen.style.opacity=String(ease(clamp((expansion-.14)/.74)));
   qwen.style.visibility=expansion>.14?'visible':'hidden';
   Architecture.reveal(expansion);
   previous={index,travel};
   if(phase===focusChapter){
    root.querySelector(`[data-neuron-chapter="${phase}"] h2`).focus({preventScroll:true});
    focusChapter='';
   }
  }
  function refresh(){
   if(!frame)frame=requestAnimationFrame(update);
  }
  reading.addEventListener('click',e=>{
   const go=e.target.closest('[data-neuron-go]');
   if(!go)return;
   const chapter=go.dataset.neuronGo;
   const bridge=bridges[chapters.indexOf(chapter)-1];
   const distance=bridge.getBoundingClientRect().bottom-anchor()+2;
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
  mounted={root,refresh,values:diagram.values,redraw:diagram.redraw,dispose(){
   events.abort();
   resize.disconnect();
   diagram.dispose();
   cancelAnimationFrame(frame);
  }};
  refresh();
 }
 return {mount,refresh(){mounted?.refresh();},values(state){mounted?.values(state);},redraw(){mounted?.redraw();}};
})();
