const sharp = require('sharp');
const buildVesselMask = require('./build-brain-vessels.cjs');

const size = 4096;
const dimensions = {width:size,height:size,channels:3};
const byte = value=>Math.round(Math.max(0,Math.min(255,value)));

function addOctave(height,cellsX,cellsY,amplitude,seed){
 // Periodic value noise adds relief from broad creases down to fine stippling.
 const grid = new Float32Array(cellsX*cellsY);
 for(let i=0;i<grid.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  grid[i]=seed/4294967296-.5;
 }
 const axis = cells=>Array.from({length:size},(_,i)=>{
  const coord=i*cells/size;
  const from=Math.floor(coord);
  const fraction=coord-from;
  return {from,to:(from+1)%cells,blend:fraction*fraction*(3-2*fraction)};
 });
 const columns=axis(cellsX),rows=axis(cellsY);
 for(let y=0;y<size;y++){
  const {from,to,blend}=rows[y];
  const row=from*cellsX,nextRow=to*cellsX;
  for(let x=0;x<size;x++){
   const column=columns[x];
   const upper=grid[row+column.from]*(1-column.blend)+grid[row+column.to]*column.blend;
   const lower=grid[nextRow+column.from]*(1-column.blend)+grid[nextRow+column.to]*column.blend;
   height[y*size+x]+=amplitude*(upper*(1-blend)+lower*blend);
  }
 }
}

module.exports=async function buildMaterial(colorSource,normalSource,mesh){
 const [color,normal,vessels]=await Promise.all([
  sharp(colorSource).resize(size,size).sharpen({sigma:1.35,m1:.35,m2:1.6}).removeAlpha().raw().toBuffer(),
  sharp(normalSource).resize(size,size).removeAlpha().raw().toBuffer(),
  buildVesselMask(size,mesh)
 ]);
 const height=new Float32Array(size*size);
 addOctave(height,110,156,3.8,1947);
 addOctave(height,255,318,1.35,7091);
 addOctave(height,650,780,.42,4517);
 for(let i=0;i<height.length;i++)height[i]+=vessels[i]*.0045;
 for(let y=0;y<size;y++){
  const row=y*size,previousRow=((y+size-1)%size)*size,nextRow=((y+1)%size)*size;
  for(let x=0;x<size;x++){
   const index=row+x,offset=index*3;
   const shade=height[index]*4.4;
   // The color and the tangent-space normal share one height field.
   for(let channel=0;channel<3;channel++)color[offset+channel]=byte(color[offset+channel]+shade);
   const dx=(height[row+(x+1)%size]-height[row+(x+size-1)%size])*.5;
   const dy=(height[nextRow+x]-height[previousRow+x])*.5;
   const nz=normal[offset+2]/127.5-1;
   const nx=normal[offset]/127.5-1-dx*nz;
   const ny=normal[offset+1]/127.5-1-dy*nz;
   const length=Math.hypot(nx,ny,nz)||1;
   normal[offset]=byte(127.5*(1+nx/length));
   normal[offset+1]=byte(127.5*(1+ny/length));
   normal[offset+2]=byte(127.5*(1+nz/length));
  }
 }
 // Pack the vessel mask into the upper half of the alpha channel so that
 // decoding the WebP preserves the underlying color even outside the vessels.
 const alpha=Buffer.from(vessels.map(value=>128+Math.round(value*127/255)));
 const colorMap=sharp(color,{raw:dimensions}).joinChannel(alpha,{raw:{width:size,height:size,channels:1}});
 const normalMap=sharp(normal,{raw:dimensions});
 return Promise.all([colorMap,normalMap].map(map=>map.webp({quality:89,smartSubsample:true,effort:5}).toBuffer()));
};
