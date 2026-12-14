'use strict';
const VisionStage=(()=>{
  const M=VisionModel,$=q=>document.querySelector(q);
  const icons={
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    notes:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8h8m-8 4h8m-8 4h4',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.5 9.5a2.5 2.5 0 1 1 4 2c-1 .65-1.5.8-1.5 2.1M12 17v.1',
    lens:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
    left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',
    close:'M6 6l12 12M6 18 18 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    home:'M4 5v6h6M4 11a8 8 0 1 1 2 7',more:'M4 12h.2M12 12h.2M20 12h.2',
    qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v3h5m-7 4h3m4 0v-.3M21 14h-.3',
    check:'m4 12 5 5L20 6'
  };
  const icon=key=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="${key==='more'?4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  const pad=n=>String(n).padStart(2,'0');
  const modal=$('#modal');
  function panel(title,html,kind=''){
    modal.className=kind;
    $('#panel').innerHTML=`<h2 id="dialog-title">${title}</h2>${html}`;
    if(!modal.open)modal.showModal();
  }
  modal.addEventListener('click',e=>{
    if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target.closest('a,button[data-jump]'))modal.close();
  });
  const matrix=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
  const pen=M.stroke.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ');
  const stroke=`<polyline points="${pen}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const two=`<svg class="written-two" viewBox="0 0 12 12" role="img" aria-label="Kézzel írt kettes">${stroke}</svg>`;
  function gameMenu(index){
    panel('Telefonos kísérletek',LessonData.games.map((game,i)=>
      `<a class="jump" ${i===index?'aria-current="step"':''} href="#diak/${game.id}"><small>${pad(i+1)}</small>${game.title}${icon('right')}</a>`).join(''));
  }
  // Pinch is handled before the underlying single-pointer model sees a drag.
  // Never let lifting either finger paint a pixel, fire a cell or turn a dial.
  function pinch(root,onZoom,signal){
    const fingers=new Map(),options={capture:true,signal};
    let active=false,initial=0,previous=1;
    const distance=()=>{
      const [a,b]=fingers.values();
      return Math.max(2,Math.hypot(a.x-b.x,a.y-b.y));
    };
    root.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch')return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,target:e.target});
      if(fingers.size===2){
        active=true;previous=1;initial=distance();
        const [id,first]=fingers.entries().next().value;
        first.target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:id}));
      }
      if(active){e.stopImmediatePropagation();e.preventDefault();}
    },options);
    root.addEventListener('pointermove',e=>{
      if(!active||!fingers.has(e.pointerId))return;
      e.stopImmediatePropagation();e.preventDefault();
      Object.assign(fingers.get(e.pointerId),{x:e.clientX,y:e.clientY});
      if(fingers.size!==2)return;
      const ratio=distance()/initial;
      onZoom(ratio/previous,ratio);
      previous=ratio;
    },options);
    const end=e=>{
      if(e.pointerType!=='touch'||!fingers.delete(e.pointerId))return;
      if(active){e.stopImmediatePropagation();e.preventDefault();}
      if(!fingers.size){if(active)onZoom(1,1,true);active=false;}
    };
    for(const ev of ['pointerup','pointercancel'])root.addEventListener(ev,end,options);
  }
  function prepare(){
    $('#special').replaceChildren();$('#special').hidden=false;
    $('#actions').replaceChildren();$('#cue').replaceChildren();$('#prompt').textContent='';
    $('#workshop').hidden=true;
    document.body.dataset.solved='false';
  }
  const bioMarkup=()=>'<div id="biological-neuron" class="neuron-experiment bio-section" data-phase="idle">'+NeuronScenes.markup()+'</div>';
  const digitalMarkup=()=>'<div id="digital-neuron" class="neuron-experiment">'+NeuronDiagram.markup()+'</div>';
  return {bioMarkup,digitalMarkup,$,icon,modal,panel,pad,matrix,stroke,two,gameMenu,pinch,prepare};
})();
