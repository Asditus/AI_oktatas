// Usage: node build-brain.cjs anatomical-human-brain.glb
// Source asset and CC0 license: https://mint.gg/free-3d-models/anatomical-human-brain
const fs = require('node:fs');
const path = require('node:path');
const glb = fs.readFileSync(process.argv[2]);
if (glb.readUInt32LE(0)!==0x46546c67 || glb.readUInt32LE(4)!==2) throw Error('Expected glTF 2.0 binary');
const jsonEnd = 20 + glb.readUInt32LE(12);
const scene = JSON.parse(glb.toString('utf8', 20, jsonEnd));
const primitive = scene.meshes[0].primitives[0];
function accessor(index, ArrayType) {
 const desc = scene.accessors[index];
 const view = scene.bufferViews[desc.bufferView];
 const start = jsonEnd + 8 + (view.byteOffset || 0) + (desc.byteOffset || 0);
 const length = desc.count * (desc.type==='VEC3'?3:1);
 return new ArrayType(glb.buffer, glb.byteOffset + start, length);
}
const positions = accessor(primitive.attributes.POSITION, Float32Array);
const sourceFaces = accessor(primitive.indices, Uint32Array);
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
const encode = a => Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const wrap = base64 => base64.match(/.{1,116}/g).map(s=>'  "'+s+'"').join(' +\n');
const output = '// Mesh geometry adapted from Mint, Anatomical Human Brain (CC0).\n'+
 'const BRAIN_MESH = {\n positions:\n'+wrap(encode(points))+',\n indices:\n'+wrap(encode(faces))+'\n};\n';
fs.writeFileSync(path.join(__dirname,'brain-mesh.js'),output);
console.log(vertices.length+' vertices and '+faces.length/3+' triangles');
