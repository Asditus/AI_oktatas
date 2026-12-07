// Small, deliberately inspectable models. No Qwen weights are used.
const Lab = (() => {
  const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0);
  const neuronControls = {inputs:[-9,9,1],w:[-5,5,1]};
  function reluNeuron(weights, inputs){
    const sum=dot(weights,inputs);
    const gate=Number(sum>=0);
    return {sum,gate,output:gate?sum:0};
  }
  function neuronGoals({inputs,w}){
    return [inputs[0]>0,inputs[1]===0,inputs[2]<0,reluNeuron(w,inputs).output===6];
  }
  // Each row has five input weights. The demonstration uses small fixed weights.
  const denseLayers = [
    [[1,1,-1,1,1],[-1,2,1,1,1],[1,-1,2,1,1],[1,1,1,-2,1],[-1,1,1,1,2]],
    [[1,1,1,1,-1],[2,-1,1,-1,2],[1,1,1,1,1],[-1,2,1,1,-1],[1,1,-1,1,1]],
    [[1,1,1,1,1],[-1,2,1,1,1],[1,1,1,-1,-1],[1,-1,1,2,1],[-1,1,-1,1,2]]
  ].map(layer=>layer.map(row=>row.map(weight=>weight/2)));
  function inputPlanes({inputs,networkInputs,sideInputs}){
    return [sideInputs[0],networkInputs??inputs,sideInputs[1]];
  }
  function denseNetwork(inputs, configured){
    const depth=inputs.length===15?3:1;
    const values=[];
    let previous=inputs;
    for(const [layer,neurons] of denseLayers.entries()){
      previous=Array.from({length:depth},(_,plane)=>neurons.map((row,index)=>{
        const middle=plane===Math.floor(depth/2)&&layer===1&&index===2;
        const weights=middle&&configured?configured.weights:row;
        const incoming=Array.from({length:depth},(_,source)=>{
          if(source===plane)return weights;
          // Keep the new connections small so both the same-plane signals and the cross-plane signals matter.
          return weights.map((_,channel)=>((index*3+channel+plane+source+layer)%4-1.5)/4);
        }).flat();
        return reluNeuron(incoming,previous).output;
      })).flat();
      values.push(previous);
    }
    return values;
  }
  const synapticGain = [.19,.32,.49,.25,.38];
  const synapticLevel = (level,elapsed) => level*Math.exp(-Math.max(0,elapsed)/1750);
  function stimulate(level,elapsed,input){
    const sum=synapticLevel(level,elapsed)+synapticGain[input];
    return {level:sum>=1?0:sum,fired:sum>=1};
  }
  const contexts = [[1,0,0],[0,1,0],[1,0,1]];
  // cake, stage, no candle. Targets: blow, sing, sneeze.
  const examples = [
    [0,0],[1,1],[2,1],[0,0],[1,1],[2,2],[0,0],[1,1],[2,1],
    [0,1],[1,2],[2,1],[0,0],[1,1],[2,2],[0,2],[1,1],[2,1]
  ];
  const next = step => examples[step % examples.length];
  function predict(w,c){
    const scores=w.map(row=>Math.exp(dot(row,contexts[c])));
    return scores.map(x=>x/scores.reduce((a,b)=>a+b));
  }
  function train(steps){
    const w=contexts.map(()=>[0,0,0]);
    for(let n=0;n<steps;n++){
      const [c,y]=next(n), p=predict(w,c);
      w.forEach((row,i)=>contexts[c].forEach((x,j)=>{
        row[j] += .32*x*(Number(i===y)-p[i]);
      }));
    }
    return w;
  }
  function choices(path){
    if(!path.length)return [[' macska',60],[' kutya',40]];
    if(path.length===1)return path[0]===' macska'
      ? [[' nyávog',62],[' alszik',38]] : [[' ugat',71],[' alszik',29]];
    if(path.length===2)return [['.',path[1]===' alszik'?90:75],['!',path[1]===' alszik'?10:25]];
    return [];
  }
  const buses=(i,revision)=>[(i+revision)%3+1,(i+revision+1)%3+1,(i+revision+2)%3+1];
  return {neuronControls,reluNeuron,neuronGoals,inputPlanes,denseNetwork,synapticLevel,stimulate,
    contexts,next,predict,train,choices,buses};
})();
if(typeof module!=='undefined')module.exports=Lab;
