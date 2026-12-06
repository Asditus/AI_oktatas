const sharp = require('sharp');

const frame = 960;
// Paths are laid out over orthographic views of the Mint mesh. On the side,
// the branching fans emerge near the lateral sulcus, then follow nearby folds.
const lateral = [
 [7.6,2.4,.84,[[742,526],[691,477],[636,449],[580,426],[514,413],[449,406],[383,410],[321,396]],true],
 [6.8,1.5,.87,[[646,454],[649,414],[673,382],[702,354],[712,323],[733,293],[766,269],[778,241]]],
 [5.8,1.2,.83,[[598,431],[590,400],[605,367],[622,337],[628,293],[608,258],[607,224],[623,191],[612,157]]],
 [5.5,1.1,.83,[[538,418],[519,384],[522,349],[507,317],[494,286],[505,252],[501,214],[480,177],[485,146]]],
 [5.2,.9,.8,[[473,409],[439,382],[426,347],[400,317],[389,280],[403,244],[389,215],[363,189],[347,156]]],
 [4.1,.8,.76,[[401,410],[365,377],[340,351],[311,330],[292,295],[264,268],[235,251],[210,218]]],
 [4.8,1.1,.82,[[453,407],[417,427],[397,460],[366,479],[322,484],[271,469],[227,468],[187,487],[147,480],[112,456]]],
 [5.1,1.0,.78,[[652,462],[620,480],[605,511],[565,534],[531,542],[499,570],[457,585],[407,576],[362,594],[320,590]]],
 [3.5,.8,.7,[[321,396],[281,393],[253,408],[216,409],[189,394],[150,393],[123,375],[97,373]]],
 [3.1,.65,.76,[[699,357],[733,351],[766,362],[791,351],[823,354],[848,337],[868,315]]],
 [3.2,.7,.76,[[670,386],[692,407],[715,415],[753,414],[779,437],[817,447],[841,436],[878,434],[899,419]]],
 [2.4,.6,.7,[[766,269],[799,280],[818,304],[840,315],[864,311]]],
 [2.6,.6,.71,[[711,328],[689,309],[676,289],[649,279],[628,256]]],
 [3,.65,.76,[[619,342],[641,321],[654,293],[650,264],[660,235],[686,215],[693,185]]],
 [2.2,.5,.65,[[624,192],[647,177],[664,162],[686,167],[710,158]]],
 [3.3,.65,.76,[[499,285],[528,267],[549,242],[548,211],[567,186],[569,144],[581,124]]],
 [2.1,.4,.7,[[506,254],[479,242],[461,211],[445,203],[435,176]]],
 [2.6,.6,.74,[[524,351],[551,335],[571,315],[570,285],[583,266],[592,249]]],
 [2.3,.5,.63,[[508,319],[482,313],[462,293],[459,267],[433,242]]],
 [2.9,.7,.74,[[401,318],[371,309],[352,279],[323,262],[312,234],[313,207],[300,181]]],
 [2.1,.4,.65,[[392,273],[416,257],[435,225],[426,197],[437,170],[426,138]]],
 [2.7,.55,.72,[[439,380],[404,379],[375,362],[348,350]]],
 [2.6,.6,.72,[[290,292],[271,305],[247,307],[230,332],[202,330],[184,315],[159,316],[138,300]]],
 [2.3,.5,.67,[[313,330],[304,353],[279,374],[261,375],[248,399]]],
 [2.1,.5,.65,[[221,409],[191,427],[168,419],[143,437],[109,436]]],
 [2.9,.6,.7,[[325,484],[312,513],[282,522],[252,522],[226,550],[205,557],[183,584],[157,580]]],
 [2.6,.6,.72,[[271,469],[259,444],[231,427],[205,431],[183,419]]],
 [2.5,.55,.71,[[229,468],[216,497],[195,516],[172,512],[139,531],[119,523],[96,539]]],
 [2.8,.65,.71,[[530,543],[552,564],[566,593],[595,602],[615,625],[651,642],[669,630]]],
 [2.5,.5,.69,[[457,584],[449,603],[422,622],[403,621],[385,637],[355,635]]],
 [2.4,.55,.66,[[604,515],[630,523],[650,546],[678,553],[693,575],[718,582],[730,603]]],
 [2,.45,.62,[[751,414],[771,391],[790,394],[818,389],[837,366]]],
 [1.65,.4,.62,[[549,242],[572,232],[588,204],[582,183]]],
 [1.9,.4,.66,[[364,479],[350,454],[327,448],[310,426],[285,426]]],
 [1.7,.45,.65,[[282,522],[274,550],[255,573],[255,603]]],
 [1.65,.4,.65,[[566,593],[545,608],[517,607],[500,626]]],
 [1.6,.4,.63,[[658,562],[653,594],[676,611],[681,634]]],
 [1.6,.4,.61,[[313,232],[287,219],[273,199],[249,204]]],
 [1.55,.35,.59,[[494,287],[469,283],[443,287],[430,301]]],
 [1.5,.35,.59,[[790,353],[790,327],[783,312],[793,291]]],
 [1.4,.35,.55,[[644,216],[649,197],[663,184]]]
];

const crown = [
 [5.8,1.5,.78,[[522,878],[516,804],[533,749],[526,692],[538,641],[521,584],[519,527],[535,473],[526,410],[535,350],[513,298],[514,239],[503,184],[515,134],[538,103]],true],
 [4.1,.8,.76,[[517,803],[565,792],[615,775],[657,744],[682,703],[724,677],[745,649]]],
 [4.4,.9,.75,[[532,744],[565,711],[610,704],[648,680],[666,638],[692,613],[732,595],[751,570],[784,566]]],
 [4.3,.9,.77,[[531,667],[573,640],[597,602],[636,592],[651,554],[676,541],[711,508],[752,498],[785,466]]],
 [3.8,.75,.73,[[522,586],[549,564],[560,518],[588,502],[624,497],[648,456],[681,438],[715,440],[750,417],[791,402]]],
 [4.8,1,.8,[[524,502],[559,469],[571,427],[610,396],[649,394],[690,365],[727,369],[766,345],[800,344]]],
 [4.2,.85,.77,[[528,417],[556,392],[562,357],[599,332],[635,324],[669,295],[705,289],[746,253],[777,249]]],
 [4.2,.84,.76,[[530,354],[565,330],[574,288],[601,259],[633,252],[660,220],[697,217],[734,202]]],
 [3.9,.78,.74,[[513,286],[533,255],[539,221],[568,203],[578,166],[604,143],[632,136],[650,110]]],
 [3.4,.7,.74,[[508,185],[547,162],[551,124],[579,100],[588,66]]],
 [2.6,.6,.67,[[572,429],[604,441],[625,425],[642,421],[662,397]]],
 [2.5,.55,.68,[[652,555],[690,564],[715,548],[744,555]]],
 [2.3,.55,.65,[[610,395],[629,370],[623,349],[639,325]]],
 [2.4,.5,.67,[[651,679],[691,670],[709,653],[748,646]]],
 [2.1,.55,.67,[[562,354],[590,346],[612,355]]],
 [2.1,.45,.62,[[589,510],[594,541],[614,555],[614,578]]],
 [2.4,.55,.67,[[568,202],[598,192],[617,172],[647,172],[667,150]]],
 [1.8,.45,.63,[[633,251],[650,278],[679,281]]],
 [2.2,.5,.65,[[602,601],[628,618],[654,615],[675,629]]],
 [2.3,.55,.66,[[564,792],[568,824],[601,828],[621,850]]],
 [1.8,.4,.63,[[621,757],[655,763],[673,753]]],
 [2.1,.5,.65,[[649,395],[668,412],[683,435]]],
 [2.0,.5,.65,[[688,366],[704,334],[721,332],[754,318]]],
 [1.8,.42,.6,[[693,215],[716,227],[728,228],[749,216]]]
];

// Catmull–Rom interpolation keeps junctions smoothly curved and allows each
// vessel to taper from its origin out to the small terminal branches.
function silhouette([start,end,opacity,points,taperRoot]){
 const centers=[];
 for(let i=0;i<points.length-1;i++){
  const p=points[Math.max(0,i-1)],q=points[i],r=points[i+1],s=points[Math.min(points.length-1,i+2)];
  for(let j=0;j<12;j++){
   const t=j/12,t2=t*t,t3=t2*t;
   centers.push(q.map((v,k)=>(2*v+(r[k]-p[k])*t+
    (2*p[k]-5*v+4*r[k]-s[k])*t2+(-p[k]+3*v-3*r[k]+s[k])*t3)*.5));
  }
 }
 centers.push(points.at(-1));
 const outline=centers.map(([x,y],i)=>{
  const before=centers[Math.max(0,i-1)],after=centers[Math.min(centers.length-1,i+1)];
  const dx=after[0]-before[0],dy=after[1]-before[1];
  const fraction=i/(centers.length-1);
  const emergence=taperRoot?.07+.93*smooth(0,.11,fraction):1;
  const width=(end+(start-end)*(1-fraction)**.8)*emergence*(.94+.06*Math.cos(i*.174));
  const half=width*.5/Math.hypot(dx,dy);
  return [[x-dy*half,y+dx*half],[x+dy*half,y-dx*half]];
 });
 const polygon=outline.map(pair=>pair[0]).concat(outline.reverse().map(pair=>pair[1]));
 return '<path fill-opacity="'+opacity+'" d="M'+polygon.map(p=>p.map(v=>v.toFixed(2)).join(',')).join('L')+'Z"/>';
}

async function render(paths){
 const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+frame+'" height="'+frame+'"><g fill="white">'+paths.map(silhouette).join('')+'</g></svg>');
 const core=await sharp(svg).extractChannel(3).raw().toBuffer();
 const haze=await sharp(core,{raw:{width:frame,height:frame,channels:1}}).blur(3).greyscale().raw().toBuffer();
 return core.map((v,i)=>Math.min(255,Math.round(v*.79+haze[i]*.4)));
}

const smooth=(a,b,x)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return t*t*(3-2*t);
};
const scale=frame*3.85/(2*3.8);
function sample(map,u,v){
 if(u<0||u>=frame-1||v<0||v>=frame-1)return 0;
 const x=Math.floor(u),y=Math.floor(v),t=u-x,s=v-y;
 const offset=y*frame+x;
 return (map[offset]*(1-t)+map[offset+1]*t)*(1-s)+
  (map[offset+frame]*(1-t)+map[offset+frame+1]*t)*s;
}

module.exports=async function buildVesselMask(size,{positions,uv,faces,radius}){
 const [side,top]=await Promise.all([render(lateral),render(crown)]);
 const mask=new Uint8Array(size*size),painted=new Uint8Array(mask.length);
 const points=Float32Array.from(positions,x=>x/radius);
 const padding=3;
 const center=frame/2;
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2];
  const ax=uv[a*2]*size,ay=uv[a*2+1]*size;
  const bx=uv[b*2]*size,by=uv[b*2+1]*size;
  const cx=uv[c*2]*size,cy=uv[c*2+1]*size;
  const abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay;
  const det=abx*acy-aby*acx;
  if(Math.abs(det)<.01)continue;
  const marginB=padding*Math.hypot(acx,acy)/Math.abs(det);
  const marginC=padding*Math.hypot(abx,aby)/Math.abs(det);
  const marginA=padding*Math.hypot(bx-cx,by-cy)/Math.abs(det);
  const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))-padding);
  const maxX=Math.min(size-1,Math.ceil(Math.max(ax,bx,cx))+padding);
  const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))-padding);
  const maxY=Math.min(size-1,Math.ceil(Math.max(ay,by,cy))+padding);
  for(let v=minY;v<=maxY;v++){
   const y=v+.5-ay;
   for(let u=minX;u<=maxX;u++){
    const x=u+.5-ax;
    const wb=(x*acy-y*acx)/det,wc=(abx*y-aby*x)/det,wa=1-wb-wc;
    if(wa < -marginA || wb < -marginB || wc < -marginC)continue;
    const inside=wa>=0&&wb>=0&&wc>=0,at=v*size+u;
    if(!inside&&painted[at])continue;
    const p=Math.max(0,wa),q=Math.max(0,wb),r=Math.max(0,wc),total=p+q+r;
    const px=(p*points[a*3]+q*points[b*3]+r*points[c*3])/total;
    const py=(p*points[a*3+1]+q*points[b*3+1]+r*points[c*3+1])/total;
    const pz=(p*points[a*3+2]+q*points[b*3+2]+r*points[c*3+2])/total;
    const other=px>0;
    // Keep the paired hemispheres related without repeating them exactly.
    const sideX=center+pz*scale+(other?12*Math.sin(py*9+pz*4):0);
    const sideY=center-py*scale+(other?15*Math.sin(pz*5):0);
    const topX=center+Math.abs(px)*scale+(other?14*Math.sin(pz*8):0);
    const topY=center+pz*scale+(other?18*Math.sin(px*8):0);
    const profile=sample(side,sideX,sideY)*smooth(.08,.38,Math.abs(px))*(1-smooth(.59,.83,py));
    const superior=sample(top,topX,topY)*smooth(.29,.64,py);
    const coverage=Math.round(Math.max(profile,superior));
    mask[at]=inside?coverage:Math.max(mask[at],coverage);
    if(inside)painted[at]=1;
   }
  }
 }
 return mask;
};
