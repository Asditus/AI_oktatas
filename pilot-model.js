'use strict';

const PilotModel = (() => {
  const {weightedSum} = typeof module === 'undefined' ? Lab : require('./model.js');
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
  const bioThreshold = 2;
  const startRobot = () => ({weights:[1,0], threshold:3});
  const startUnit = () => ({weights:[1,-1], threshold:2});
  const step = value => Number(value >= 0);

  function synapses(active) {
    const sum = weightedSum([1,1,-1], active.map(Number));
    return {sum, fired:Boolean(step(sum - bioThreshold))};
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

  function xor(inputs) {
    const one = unit({weights:[1,1], threshold:1}, inputs).output;
    const both = unit({weights:[1,1], threshold:2}, inputs).output;
    const output = unit({weights:[1,-1], threshold:1}, [one,both]).output;
    return {one, both, output};
  }

  return {fruits,newFruits,corners,bioThreshold,startRobot,startUnit,synapses,unit,classify,boundary,
    startTraining,trainStep,trainAll,xor};
})();

if (typeof module !== 'undefined') module.exports = PilotModel;
