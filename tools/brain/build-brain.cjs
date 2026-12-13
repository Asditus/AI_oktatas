// Usage: node build-brain.cjs anatomical-human-brain.glb
// Source asset and CC0 license: https://mint.gg/free-3d-models/anatomical-human-brain
const fs = require('node:fs');
const path = require('node:path');
const buildMaterial = require('./build-brain-material.cjs');
const glb = fs.readFileSync(process.argv[2]);
if (glb.readUInt32LE(0)!==0x46546c67 || glb.readUInt32LE(4)!==2) throw Error('Expected glTF 2.0 binary');
const jsonEnd = 20 + glb.readUInt32LE(12);
const scene = JSON.parse(glb.toString('utf8', 20, jsonEnd));
const primitive = scene.meshes[0].primitives[0];
function accessor(index, ArrayType) {
 const desc = scene.accessors[index];
 const view = scene.bufferViews[desc.bufferView];
 const start = jsonEnd + 8 + (view.byteOffset || 0) + (desc.byteOffset || 0);
 const componentCount={SCALAR:1,VEC2:2,VEC3:3}[desc.type];
 if(!componentCount)throw Error('Unsupported accessor '+desc.type);
 const length=desc.count*componentCount;
 return new ArrayType(glb.buffer, glb.byteOffset + start, length);
}
const positions = accessor(primitive.attributes.POSITION, Float32Array);
const sourceFaces = accessor(primitive.indices, Uint32Array);
const sourceUv = accessor(primitive.attributes.TEXCOORD_0, Float32Array);
const merged = new Map(), vertices = [], indexByOriginal = [];
for(let i=0;i<positions.length;i+=3){
 const xyz = [...positions.subarray(i,i+3)];
 const key = xyz.map(value=>Math.round(value*100000)).join(',');
 if(!merged.has(key)){
  merged.set(key,vertices.length);
  vertices.push(xyz);
 }
 indexByOriginal.push(merged.get(key));
}
if(vertices.length>65535) throw Error('Mesh exceeds 16-bit index range');
const faces = Uint16Array.from(sourceFaces,i=>indexByOriginal[i]);
const radius=Math.max(...vertices.map(v=>Math.hypot(...v)));
const points=Int16Array.from(vertices.flat(),x=>Math.round(32767*x/radius));
const uvs=Uint16Array.from(sourceUv,x=>Math.round(65535*x));
const uvFaces=Uint16Array.from(sourceFaces);

// Intersect a vertical ray with the closed cortical surface. XY bins keep
// the inside tests local, including when a ray crosses a groove twice.
const normalized=vertices.map(v=>v.map(x=>x/radius));
const bins=Array.from({length:48*48},()=>[]);
const cell=x=>Math.min(47,Math.max(0,Math.floor((x+1)*24)));
for(let i=0;i<faces.length;i+=3){
 const samples=[normalized[faces[i]],normalized[faces[i+1]],normalized[faces[i+2]]];
 const [a,b,c]=samples;
 const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
 if(Math.abs(det)<1e-10)continue;
 const xs=samples.map(v=>v[0]),ys=samples.map(v=>v[1]);
 for(let x=cell(Math.min(...xs));x<=cell(Math.max(...xs));x++){
  for(let y=cell(Math.min(...ys));y<=cell(Math.max(...ys));y++)bins[y*48+x].push({a,b,c,det});
 }
}
function inside(x,y,z,margin=.009){
 const crossings=[];
 for(const {a,b,c,det} of bins[cell(y)*48+cell(x)]){
  const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det;
  const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/det;
  if(u>=0&&v>=0&&u+v<=1)crossings.push(a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
 }
 crossings.sort((a,b)=>a-b);
 const unique=crossings.filter((hit,i)=>!i||hit-crossings[i-1]>1e-7);
 for(let i=0;i+1<unique.length;i+=2){
  if(z>unique[i]+margin&&z<unique[i+1]-margin)return true;
 }
 return false;
}
let seed=17327;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const neurons=[];
const step=.1;
for(let x=-.95;x<=.95;x+=step)for(let y=-.95;y<=.95;y+=step)for(let z=-.95;z<=.95;z+=step){
 const p=[x,y,z].map(v=>v+(random()-.5)*step*.74);
 if(inside(...p))neurons.push(p);
}
const links=[],weights=[],neighbors=neurons.map(()=>new Set());
for(const [a,point] of neurons.entries()){
 const candidates=neurons.map((b,i)=>({i,d:(b[0]-point[0])**2+(b[1]-point[1])**2+(b[2]-point[2])**2}))
  .filter(({d})=>d>0&&d<.23**2).sort((a,b)=>a.d-b.d).slice(0,16);
 for(const {i:b} of candidates){
  if(neighbors[a].size>=5)break;
  if(neighbors[b].size>=7||neighbors[a].has(b))continue;
  const contained=[.2,.4,.6,.8].every(t=>inside(...point.map((x,j)=>x+(neurons[b][j]-x)*t),0));
  if(!contained)continue;
  neighbors[a].add(b);neighbors[b].add(a);
  links.push(a,b);
  const weight=Math.round((random()*2-1)*100);
  weights.push(weight||1);
 }
}
function extractTexture(index){
 const image=scene.images[scene.textures[index].source];
 const {byteOffset=0,byteLength}=scene.bufferViews[image.bufferView];
 const start=jsonEnd+8+byteOffset;
 return glb.subarray(start,start+byteLength);
}
const textures=[
 extractTexture(scene.materials[0].pbrMetallicRoughness.baseColorTexture.index),
 extractTexture(scene.materials[0].normalTexture.index)
];

const encode = a => Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const wrap = base64 => base64.match(/.{1,116}/g).map(s=>'  "'+s+'"').join(' +\n');
const fields={positions:points,indices:faces,uvs,uvFaces,
 neurons:Int16Array.from(neurons.flat(),x=>Math.round(32767*x)),
 links:Uint16Array.from(links),weights:Int8Array.from(weights)};
const output = '// Geometry and surface maps adapted from Mint, Anatomical Human Brain (CC0).\n'+
 'const BRAIN_MESH = {\n'+Object.entries(fields).map(([field,data])=>' '+field+':\n'+wrap(encode(data))).join(',\n')+'\n};\n';
buildMaterial(...textures,{positions,uv:sourceUv,faces:sourceFaces,radius}).then(maps=>{
 fs.writeFileSync(path.join(__dirname,'../../shared/brain/brain-mesh.js'),output);
 fs.writeFileSync(path.join(__dirname,'../../shared/brain/brain-material.js'),
  '// 4K color, vessel mask (alpha), and normal maps adapted from the CC0 Mint brain asset.\nconst BRAIN_TEXTURES = [\n'+maps.map(map=>wrap(map.toString('base64'))).join(',\n')+'\n];\n');
 console.log(vertices.length+' vertices, '+faces.length/3+' triangles, '+neurons.length+' interior nodes, '+weights.length+' connections');
}).catch(error=>{console.error(error);process.exitCode=1;});
