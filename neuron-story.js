'use strict';

const NeuronStory=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=value=>Math.max(0,Math.min(1,value));
 const ease=value=>value*value*(3-2*value);
 let mounted;

 function mount(root){
  if(mounted?.root===root)return;
  mounted?.dispose();
  mounted=null;
  if(!root)return;

  const stage=root.querySelector('.neuron-stage');
  const human=root.querySelector('#biological-neuron');
  const digital=root.querySelector('#digital-neuron');
  const bridge=root.querySelector('.neuron-bridge');
  const afterHuman=root.querySelector('[data-after-bio]');
  const next=root.querySelector('[data-neuron-next]');
  const title=root.querySelector('#digital-title');
  const events=new AbortController();
  const options={signal:events.signal};
  let frame=0,from=null,lastProgress=0,focusDigital=false;
  const stageTop=()=>parseFloat(getComputedStyle(stage).top)||0;

  function show(phase){
   if(root.dataset.scene===phase)return;
   root.dataset.scene=phase;
   human.inert=phase!=='bio';
   digital.inert=phase!=='digital';
   if(phase==='digital'&&focusDigital){
    title.focus({preventScroll:true});
    focusDigital=false;
   }
  }
  function update(){
   frame=0;
   if(!root.isConnected)return;
   const {height,top}=bridge.getBoundingClientRect();
   const distance=stageTop()-top;
   const progress=afterHuman.hidden?0:height?clamp(distance/height):Number(distance>=0);
   if(progress===lastProgress)return;
   if(progress>0&&!from)from=NeuronScenes.bioPose();
   const reset=reduced.matches?1:ease(clamp(progress/.36));
   const wipe=reduced.matches?progress:ease(clamp((progress-.36)/.64));
   if(from)NeuronScenes.restoreBio(from,progress>0?reset:0);
   if(progress===0){from=null;focusDigital=false;}
   root.style.setProperty('--scan',(-7+114*wipe)+'%');
   root.style.setProperty('--glint',String(reduced.matches?0:Math.sin(Math.PI*wipe)));
   show(progress===0?'bio':progress===1?'digital':'transition');
   lastProgress=progress;
  }
  function refresh(){
   if(!frame)frame=requestAnimationFrame(update);
  }
  next.addEventListener('click',()=>{
   const end=bridge.getBoundingClientRect().bottom-stageTop()+1;
   focusDigital=true;
   window.scrollBy({top:end,behavior:reduced.matches?'auto':'smooth'});
  },options);
  window.addEventListener('scroll',refresh,{...options,passive:true});
  window.addEventListener('resize',refresh,options);
  reduced.addEventListener('change',refresh,options);
  const resize=new ResizeObserver(refresh);
  resize.observe(root.querySelector('.neuron-reading'));
  mounted={root,refresh,dispose(){
   events.abort();
   resize.disconnect();
   cancelAnimationFrame(frame);
  }};
  refresh();
 }
 return {mount,refresh(){mounted?.refresh();}};
})();
