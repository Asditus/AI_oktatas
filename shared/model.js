// Small, deliberately inspectable models. No Qwen weights are used.
const Lab = (() => {
  const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0);
  const unitInputs = Object.freeze([1,1,1,1,1]);
  const neuronControls = {networkInputs:[-9,9],unitWeights:[-5,5,-1]};
  const neuronTarget = 6;
  function reluNeuron(weights, inputs){
    const sum=dot(weights,inputs);
    const gate=Number(sum>=0);
    return {sum,gate,output:gate?sum:0};
  }
  // Each row has five input weights. The demonstration uses small fixed weights.
  const denseLayers = [
    [[1,1,-1,1,1],[-1,2,1,1,1],[1,-1,2,1,1],[1,1,1,-2,1],[-1,1,1,1,2]],
    [[1,1,1,1,-1],[2,-1,1,-1,2],[1,1,1,1,1],[-1,2,1,1,-1],[1,1,-1,1,1]],
    [[1,1,1,1,1],[-1,2,1,1,1],[1,1,1,-1,-1],[1,-1,1,2,1],[-1,1,-1,1,2]]
  ];
  function wideSample(tick){
    return Array.from({length:15},(_,index)=>{
      const seed=Math.imul(tick%97+1,0x9e3779b1)^Math.imul(index+1,0x85ebca6b);
      return (Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0)%7-3;
    });
  }
  function denseWeights(layer,index,inputCount,configured){
    const planes=inputCount/5,plane=Math.floor(index/5),rowIndex=index%5;
    const row=denseLayers[layer][rowIndex];
    const learned=plane===Math.floor(planes/2)&&layer===0&&rowIndex===2;
    const weights=learned&&configured?configured.weights:row;
    return Array.from({length:planes},(_,source)=>source===plane?weights:
      row.map((_,channel)=>(rowIndex*3+channel+plane+source+layer)%4<2?-1:1)).flat();
  }
  function denseNetwork(inputs, configured, layerCount=3){
    const values=[];
    let previous=inputs;
    for(let layer=0;layer<layerCount;layer++){
      previous=previous.map((_,index)=>reluNeuron(denseWeights(layer,index,inputs.length,configured),previous).output);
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
  return {weightedSum:dot,unitInputs,neuronControls,neuronTarget,reluNeuron,wideSample,denseNetwork,denseWeights,synapticLevel,stimulate,
    contexts,next,predict,train,choices,buses};
})();
if(typeof module!=='undefined')module.exports=Lab;
