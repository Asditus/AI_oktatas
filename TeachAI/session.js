'use strict';

// Serializable experiment state. No identity, timestamps or results are sent anywhere.
const LessonSession=(()=>{
  const M=typeof module==='undefined'?PilotModel:require('./pilot-model.js');
  const fresh=()=>M.initial();
  const unique=(list,n)=>{if(!list.includes(n))list.push(n);};
  function open(role,storage){
    const key='TeachAI.workshop.2.'+role;
    const data=fresh(),history=Object.fromEntries(Object.keys(data).map(id=>[id,[]]));
    let persistent=true;
    try{
      const saved=JSON.parse(storage.getItem(key)??'null');
      // Reconstruct from valid commands only. An absent station or a single
      // malformed tuple must not discard the rest of the lesson.
      for(const id of Object.keys(data)){
        if(!Array.isArray(saved?.[id]))continue;
        for(const event of saved[id]){
          if(!Array.isArray(event)||event.length!==2)continue;
          const [cmd,v]=event;
          if(allowed(id,cmd,v)&&update(data[id],id,cmd,v)!==false)history[id].push([cmd,v]);
        }
      }
    }catch(error){persistent=error instanceof SyntaxError;}
    function run(id,cmd,value){
      if(!Object.hasOwn(data,id))return false;
      if(cmd==='reset'){
        data[id]=fresh()[id];history[id]=[];
      }else{
        if(!allowed(id,cmd,value)||update(data[id],id,cmd,value)===false)return false;
        history[id].push([cmd,value??null]);
      }
      try{storage.setItem(key,JSON.stringify(history));}catch{persistent=false;}
      return true;
    }
    return {data,run,get persistent(){return persistent;}};
  }
  const commands={
    indulas:['network'],robot:['sample','sensor'],reflex:['hand','up','motor','none'],
    idegsejt:['contact','answer'],neuron:['weight','input','predict','gate','answer'],
    valogato:['tune','point','capture','blind','belt','sensor','sample'],tanulas:['forward','back','next-error','finish','probe','predict','meter0','meter1','meter2'],
    halozat:['point','tune','switch','bit0','bit1','link','pulse'],zaro:['probe','answer','next','again']
  };
  function allowed(id,cmd,v){
    if(cmd==='hint')return ['idegsejt','neuron','valogato'].includes(id);
    if(!commands[id]?.includes(cmd))return false;
    const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    if(cmd==='weight'||cmd==='tune')return Array.isArray(v)&&v.length===2&&valid(v[0],cmd==='weight'?4:2)&&Number.isInteger(v[1])&&Math.abs(v[1])<=100;
    if(cmd==='probe'&&id==='zaro')return ['input0','input1','inspect0','inspect1','probe'].includes(v);
    if(cmd==='input')return v==null||valid(v,1);
    const max={contact:4,sample:1,point:id==='halozat'?3:6,answer:2,predict:2,blind:1,probe:1}[cmd];
    return max===undefined?v==null:valid(v,max);
  }
  function update(s,id,cmd,v){
    if(cmd==='hint'){
      const key=s.binary?'gateHints':'hints';
      s[key]=Math.min(3,(s[key]||0)+1);return;
    }
    if(id==='indulas'){s.network=!s.network;return;}
    if(id==='robot'){
      if(cmd==='sensor'){s.dual=!s.dual;s.sample=null;return;}
      s.sample=v;s.pass++;unique(s.seen,v+(s.dual?2:0));return;
    }
    if(id==='reflex'){
      if(cmd!=='hand'){
        s.block=cmd===s.block?'none':cmd;
        s.last=null;
      }else{
        s.last=s.block;s.trial++;unique(s.runs,s.last);
      }
      return;
    }
    if(id==='idegsejt'){
      if(cmd==='contact')M.stimulate(s,v);
      if(cmd==='answer'&&s.phase===3)s.answer=v;
      return;
    }
    if(id==='neuron'){
      if(cmd==='weight')return M.changeWeight(s,...v);
      if(cmd==='gate')s.binary=!s.binary;
      if(cmd==='input'&&!s.binary){
        s.c=v??(s.c===1?0:1);
        M.measure(s);
      }
      if(cmd==='predict'&&s.measured.length===2){
        s.prediction=v;
        if(v===1){s.calibrated=true;s.c=2;}
      }
      if(cmd==='answer'&&s.switched)s.answer=v;
      return;
    }
    if(id==='valogato'){
      if(cmd==='belt'){
        if(!s.first)return false;
        s.belt=!s.belt;s.rule=0;s.sample=null;
        return;
      }
      if(cmd==='sensor'||cmd==='sample'){
        if(!s.belt)return false;
        if(cmd==='sensor'){
          if(s.second)s.rule=1-s.rule;
          s.sample??=1;
        }else s.sample=v;
        s.pass++;
        return;
      }
      if(s.belt&&cmd!=='blind')return false;
      if(cmd==='tune'){
        M.tune(s.parameters,...v);s.checks++;
        if(s.first)M.capture(s);
      }
      if(cmd==='point'&&(v!==6||s.first))s.selected=v;
      if(cmd==='capture')M.capture(s);
      if(cmd==='blind'&&s.first)s.blind=v;
      return;
    }
    if(id==='tanulas'){
      const max=M.training.length-1;
      if(cmd==='predict')s.prediction=v;
      if(cmd==='probe'&&s.step===max)s.probe=v;
      if(cmd.startsWith('meter'))s.focus=Number(cmd.at(-1));
      if(cmd==='finish')s.step=max;
      if(cmd==='next-error'){
        do{s.step=Math.min(s.step+1,max);}while(s.step<max&&!M.training[s.step].last.error);
      }
      if(cmd==='forward'){
        if(s.step===max)s.probe=s.probe===0?1:0;
        else s.step++;
      }
      if(cmd==='back'){s.probe=null;s.step=Math.max(0,s.step-1);}
      return;
    }
    if(id==='halozat'){
      if(cmd==='tune')M.tune(s.line,...v);
      if(cmd==='switch')s.network=!s.network;
      if(cmd==='point')s.input=v;
      if(cmd==='bit0')s.input^=2;
      if(cmd==='bit1')s.input^=1;
      if(cmd==='pulse')s.input=(s.input+1)%4;
      if(cmd==='link')s.inhibition*=-1;
      if(s.network&&s.inhibition===-1)unique(s.seen,s.input);
      return;
    }
    if(id==='zaro'){
      if(cmd==='probe'){
        if(s.index===1)s.inspected=(s.inspected+1)%M.newFruits.length;
        else{
          const second=v==='input1'||v==='inspect1';
          // The XOR table is ordered 00, 01, 10, 11. The first experiment
          // stores the two independent switches in their physical order.
          const bits=s.index===2?[2,1]:[1,2];
          s.inspected^=bits[Number(second)];
        }
      }
      if(cmd==='answer'&&!M.solved(s)[s.index])s.attempts[s.index].push(v);
      if(cmd==='next'&&M.solved(s)[s.index]){s.index=Math.min(2,s.index+1);s.inspected=0;}
      if(cmd==='again'){s.index=0;s.inspected=0;}
    }
  }
  function complete(id,s){
    if(id==='idegsejt')return s.phase===3&&s.answer===1;
    if(id==='neuron')return s.calibrated&&s.switched&&s.answer===2;
    if(id==='valogato')return !!s.first&&s.blind===1;
    if(id==='zaro')return M.solved(s).every(Boolean);
    return false;
  }
  return {open,complete};
})();
if(typeof module!=='undefined')module.exports=LessonSession;
