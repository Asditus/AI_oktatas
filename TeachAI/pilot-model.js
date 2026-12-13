'use strict';

const PilotModel = (() => {
  const {weightedSum,reluNeuron} = typeof module === 'undefined' ? Lab : require('../shared/model.js');
  const fruits = [
    {id:'A1', inputs:[0,3], target:0},
    {id:'A2', inputs:[3,0], target:0},
    {id:'A3', inputs:[1,2], target:0},
    {id:'B1', inputs:[2,3], target:1},
    {id:'B2', inputs:[3,2], target:1},
    {id:'B3', inputs:[4,4], target:1}
  ];
  const newFruits = [
    {id:'Ú1', inputs:[1,1], target:0},
    {id:'Ú2', inputs:[2,2], target:1}
  ];
  const corners = [
    {id:'00', inputs:[0,0], target:0},
    {id:'01', inputs:[0,1], target:1},
    {id:'10', inputs:[1,0], target:1},
    {id:'11', inputs:[1,1], target:0}
  ];
  const gains = [3,2,-2,1,2], bioThreshold = 5;
  const startRobot = () => ({weights:[1,0], threshold:3});
  const startUnit = () => ({weights:[1,-1], threshold:2});
  const step = value => Number(value >= 0);

  function synapses(active) {
    const sum = weightedSum(gains, active.map(Number));
    return {sum, active, threshold:bioThreshold, fired:Boolean(step(sum - bioThreshold))};
  }

  function unit({weights, threshold}, inputs) {
    const terms = weights.map((weight, i) => weight * inputs[i]);
    const sum = weightedSum(weights, inputs);
    return {terms, sum, score:sum - threshold, output:step(sum - threshold)};
  }

  function classify(parameters, examples = fruits) {
    const rows = examples.map(example => {
      const {output} = unit(parameters, example.inputs);
      return {...example, output, correct:output === example.target};
    });
    return {rows, correct:rows.filter(row => row.correct).length};
  }

  // Both visits to the conveyor use the same evaluator. The second runs
  // frozen classifiers independently of the live dials on the board.
  const pair = [fruits[1],fruits[4]];
  const twoSensors = {weights:[1,1],threshold:4};
  function conveyor(s) {
    const samples=s.belt?newFruits:pair;
    const parameters=s.belt?(s.rule===1?s.second:s.first):(s.dual?twoSensors:startRobot());
    const sample=samples[s.sample];
    const output=sample?unit(parameters,sample.inputs).output:null;
    return {parameters,samples,sample,output};
  }

  // Clip w₁x + w₂y = T against the four edges, including corners.
  function boundary({weights:[w1,w2], threshold}, low, high) {
    const candidates = [
      ...(w2 ? [low,high].map(x => [x,(threshold - w1*x)/w2]) : []),
      ...(w1 ? [low,high].map(y => [(threshold - w2*y)/w1,y]) : [])
    ];
    const points = [];
    for (const point of candidates) {
      if (point.every(value => value >= low && value <= high) &&
          !points.some(([x,y]) => x === point[0] && y === point[1])) points.push(point);
    }
    return points;
  }

  function startTraining() {
    return {parameters:{weights:[0,0],threshold:0}, next:0, seen:0, errors:0, epochs:0,
      updates:0, last:null, done:false, capped:false};
  }

  function trainStep(state) {
    if (state.done || state.capped) return state;
    const example = fruits[state.next];
    const before = state.parameters;
    const {output} = unit(before, example.inputs);
    const error = example.target - output;
    const after = {
      weights:before.weights.map((weight, i) => weight + error * example.inputs[i]),
      threshold:before.threshold - error
    };
    const next = (state.next + 1) % fruits.length;
    const finishesEpoch = next === 0;
    const errors = state.errors + Number(error !== 0);
    const epochs = state.epochs + Number(finishesEpoch);
    const done = finishesEpoch && errors === 0;
    return {parameters:after, next, seen:state.seen + 1, errors:finishesEpoch ? 0 : errors, epochs,
      updates:state.updates + Number(error !== 0), done, capped:!done && epochs >= 100,
      last:{example, before, after, output, error}};
  }

  function trainAll(state) {
    while (!state.done && !state.capped) state = trainStep(state);
    return state;
  }

  function xor(inputs, inhibition=-1) {
    const one = unit({weights:[1,1], threshold:1}, inputs).output;
    const both = unit({weights:[1,1], threshold:2}, inputs).output;
    const output = unit({weights:[1,inhibition], threshold:1}, [one,both]).output;
    return {one, both, output};
  }

  function initial() {
    return {
      indulas:{network:false},
      robot:{seen:[],sample:null,pass:0,dual:false},
      reflex:{block:'none',runs:[],trial:0,last:null},
      idegsejt:{active:gains.map(()=>false),phase:0,answer:null},
      neuron:{weights:[1,-1,1,1,0],c:1,measured:[],prediction:null,calibrated:false,
        binary:false,gate:startUnit(),switched:false,answer:null},
      valogato:{parameters:startRobot(),selected:1,first:null,second:null,blind:null,checks:0,
        belt:false,rule:0,sample:null,pass:0},
      tanulas:{step:0,prediction:null,probe:null},
      halozat:{line:{weights:[1,1],threshold:1},network:false,input:3,inhibition:1,seen:[]},
      zaro:{attempts:[[],[],[]],index:0,inspected:0}
    };
  }
  // A checkpoint requires a causal change to exactly the same set of contacts.
  function stimulate(s,i) {
    s.active[i]=!s.active[i];
    const {sum}=synapses(s.active);
    const count=s.active.filter(Boolean).length;
    if(s.phase===0 && count===2 && sum===bioThreshold){
      s.pair=[...s.active];
      s.phase=1;
    }else if(s.phase===1 && i===2 && s.active[2] && s.pair.every((v,k)=>k===2 || v===s.active[k])){
      s.phase=2;
    }else if(s.phase===2 && s.active[2] && sum===bioThreshold && s.pair.every((v,k)=>!v||s.active[k])){
      s.phase=3;
    }
  }
  function digital(s) {
    const unitInputs=s.binary?[2,1,0,0,0]:[1,1,s.c,1,1];
    const unitWeights=s.binary?[...s.gate.weights,0,0,0]:s.weights;
    const result=s.binary?unit(s.gate,[2,1]):reluNeuron(unitWeights,unitInputs);
    return {unitInputs,unitWeights,threshold:s.binary?s.gate.threshold:undefined,result};
  }
  function measure(s) {
    if(s.binary || s.c===2)return;
    if(digital(s).result.output===(s.c?6:4) && !s.measured.includes(s.c))s.measured.push(s.c);
  }
  function changeWeight(s,index,delta) {
    if(s.binary && index!==1)return false;
    const weights=s.binary?s.gate.weights:s.weights;
    const next=weights[index]+delta;
    if(delta===0 || next<-5 || next>5)return false;
    weights[index]=next;
    if(s.binary){
      s.switched=Boolean(digital(s).result.output);
      if(!s.switched)s.answer=null;
    }else{
      s.measured=[];
      if(s.c===2)s.c=1;
      s.calibrated=false;
      s.prediction=null;
      measure(s);
    }
    return true;
  }
  function tune(p,index,delta) {
    if(!Number.isInteger(delta))return;
    const clamp=(n,max)=>Math.max(-max,Math.min(max,n));
    if(index===2)p.threshold=clamp(p.threshold+delta,12);
    else p.weights[index]=clamp(p.weights[index]+delta,4);
  }
  function capture(s) {
    if(classify(s.parameters).correct!==6)return;
    const snapshot={weights:[...s.parameters.weights],threshold:s.parameters.threshold};
    if(!s.first)s.first=snapshot;
    else if(unit(s.first,newFruits[1].inputs).output!==unit(snapshot,newFruits[1].inputs).output)s.second=snapshot;
  }
  const training=[startTraining()];
  while(!training.at(-1).done && !training.at(-1).capped)training.push(trainStep(training.at(-1)));
  const exitKey=[1,2,0];
  function bench({index,inspected:n}){
    if(index===0){
      const inputs=[n&1?9:2,n&2?3:1];
      return {inputs,output:weightedSum([0,2],inputs),weights:[0,2]};
    }
    if(index===1){
      const {id,inputs}=newFruits[n],p=training.at(-1).parameters;
      return {id,inputs,...p,...unit(p,inputs)};
    }
    const {id,inputs}=corners[n];
    return {id,inputs,...xor(inputs)};
  }
  const solved=s=>s.attempts.map((list,i)=>list.includes(exitKey[i]));
  return {fruits,newFruits,corners,bioThreshold,gains,startRobot,startUnit,synapses,unit,classify,conveyor,boundary,
    startTraining,trainStep,trainAll,xor,initial,stimulate,digital,measure,changeWeight,tune,capture,
    training,exitKey,solved,bench};
})();

if (typeof module !== 'undefined') module.exports = PilotModel;
