// Small, deliberately inspectable models. No Qwen weights are used.
const Lab = (() => {
  const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0);
  const neuron = (weights, signals) => dot(weights,signals); // identity activation
  function muteMiddle(w){
    return w[0]>0 && w[2]<0 &&
      [0,2,5].every(x => neuron(w,[3,x,1])===neuron(w,[3,0,1]));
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
  return {neuron,muteMiddle,contexts,next,predict,train,choices,buses};
})();
if(typeof module!=='undefined')module.exports=Lab;
