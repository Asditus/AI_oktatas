'use strict';

const NeuronAnatomy=(()=>{
 const raw=NEURON_MORPHOLOGY;
 const soma=raw[0].slice(0,3);
 const pathLimit=2.35;
 // Shorten the displayed paths while keeping the measured tree and local directions.
 const distances=[];
 const points=[];
 const edges=[];
 const parents=new Set();
 for(const [i,row] of raw.entries()){
  const [x,y,z,r,parent,type]=row;
  const point=[x,y,z];
  if(parent<0||type===1){
   points.push(point);
   distances.push(0);
   continue;
  }
  const delta=point.map((v,k)=>v-raw[parent][k]);
  const step=Math.hypot(...delta);
  const old=distances[parent];
  const distance=old+step;
  const scale=step?pathLimit*(Math.exp(-old/2)-Math.exp(-distance/2))/step:0;
  distances.push(distance);
  const to=points[parent].map((v,k)=>v+delta[k]*scale);
  points.push(to);
  parents.add(parent);
  edges.push({from:points[parent],to,r,root:parent===0,type});
 }
 const leaves=raw.flatMap((row,i)=>row[5]>2&&!parents.has(i)?[i]:[]);
 const pins=[[-.08,.91],[-.65,.58],[-1.5,-.67],[.21,-.68],[.55,.76]];
 const featured=pins.map(([x,y])=>leaves.reduce((best,i)=>{
  const distance=j=>Math.hypot(points[j][0]-x,points[j][1]-y)+Math.abs(points[j][2])*.1;
  return distance(i)<distance(best)?i:best;
 },leaves[0]));
 // Open the compressed arbor so thinner branches remain legible at the overview scale.
 const displayed=new Map(points.map(point=>{
  const [x,y,z]=point.map((v,k)=>v-soma[k]);
  const spread=1+.13*Math.min(2,Math.hypot(x,y,z));
  return [point,[soma[0]+(1.17*x+.13*y)*spread,(1.48*y-.10*x)*spread,1.12*z*spread]];
 }));
 const tips=leaves.map((i)=>{
  const point=displayed.get(points[i]),pin=featured.indexOf(i);
  const path=[];
  for(let j=i;j>=0;j=raw[j][4])path.push(displayed.get(points[j]));
  const gain=pin<0?i%5:pin;
  return {point,pin,path,gain};
 });
 const parts=[
  {id:'dendrite',name:'Dendrit',description:'Az elágazó nyúlvány jeleket fogad. A dendritre érkező ingerek hatása összeadódhat más bemenetek hatásával.'},
  {id:'soma',name:'Sejttest',description:'Itt található a sejtmag és a sejt működését fenntartó sejtszervecskék nagy része. A dendritekről érkező hatások a sejttest felé terjednek.'},
  {id:'nucleus',name:'Sejtmag',description:'A sejtmag tárolja az örökítőanyag nagy részét. A benne lévő DNS alapján a sejt szabályozza, milyen fehérjéket készítsen.'},
  {id:'axon',name:'Axon',description:'Ez a hosszú nyúlvány vezeti az akciós potenciált a végződésekhez. Az elágazásnál a jel mindkét ágra továbbterjedhet.'},
  {id:'myelin',name:'Mielinhüvely',description:'Az axont borító szigetelőréteg gyorsítja a jel terjedését. A hüvelyt más sejtek hozzák létre az axon körül.'},
  {id:'node',name:'Ranvier-befűződés',description:'A mielinhüvely szakaszai közötti rövid rés. Az akciós potenciál ezeknél a részeknél újra kialakul.'},
  {id:'synapse',name:'Szinapszis',description:'Az idegsejtek közötti jelátadás helye. A bemutatott kémiai szinapszisban az axonvégződés jelátvivő anyagot bocsát ki a következő sejt felé.'}
 ];
 const arbor=edges.map(edge=>({...edge,from:displayed.get(edge.from),to:displayed.get(edge.to)}));
 return {soma,edges:arbor,tips,parts};
})();
