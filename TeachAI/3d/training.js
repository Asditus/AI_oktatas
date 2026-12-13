'use strict';

Workshop.stations.tanulas=({root,label,action})=>{
  const {π,group,hit,box,rod,sphere,drum,ring,material,shadow,lamp,travel,wire,badge,
    apple,mix,smooth,tint}=Workshop;
  const M=PilotModel;
  shadow(root,[0,-1.89,0],6.1,3.8,.46);
  box(root,[0,-1.49,0],[8.49,.6,3.38],'deep',.193);
  box(root,[0,-1.204,0],[8.433,.103,3.19],'steel',.054,'metal');
  for(const z of [-1.25,1.25])for(const x of [-3.67,3.67])drum(root,[x,-1.79,z],.234,.19,'ink');
  const carriage=hit(group(root,[-3.29,-1.139,0]),'forward');
  drum(carriage,[0,.039,0],.774,.13,'dark');
  drum(carriage,[0,.161,0],.665,.155,'porcelain');
  const light=ring(carriage,[0,.226,0],.62,.045,'brass',true,'glow');
  const load=M.fruits.concat(M.newFruits).map(({inputs})=>apple(carriage,[0,.238+.444*(.78+inputs[0]*.105),0],inputs,1.146));
  const prompt=label(group(carriage,[0,1.84,0]),'forward','A1',{className:'sample',name:'Példa beadása és egy tanítási lépés'});
  const meters=['w₁','w₂','T'].map((name,i)=>{
    const meter=hit(group(root,[(i-1)*1.564,0,0]),'meter'+i);
    for(const y of [-1.036,2.184]){
      drum(meter,[0,y,0],.633,.239,'deep');
      ring(meter,[0,y,0],.614,.05,'brass',true,'metal');
    }
    const glass=material('mist','glass',{opacity:.149});
    drum(meter,[0,.576,0],.524,2.97,glass);
    for(const x of [-.523,.523])rod(meter,[x,-1.03,0],[x,2.18,0],.041,'steel','metal');
    const marker=group(meter);
    drum(marker,[0,0,0],.465,.228,'jade','metal');
    const disc=ring(marker,[0,.055,0],.46,.049,'sea',true,'glow');
    const rodCore=drum(meter,[0,-.38,0],.135,1,'slate','metal');
    for(let n=-5;n<=12;n++){
      const y=.019+n*.155;
      box(meter,[.159,y,.53],[n%5?.122:.286,n===0?.049:.025,.024],n?'slate':'clay');
    }
    const pin=label(group(meter,[0,2.609,0]),'meter'+i,name,{className:'adjust',name:name+' értékének megvizsgálása'});
    const led=badge(meter,[0,-1.49,1.694],[.969,.336],name);
    return {pin,name,marker,disc,rodCore,led};
  });
  const result=hit(group(root,[3.269,-.036,0]),'forward');
  drum(result,[0,-.905,0],.661,.32,'deep');
  drum(result,[0,-.511,0],.519,.648,'mist');
  const core=sphere(result,[0,.117,0],.539,'jade','glow');
  for(let i=0;i<3;i++)ring(result,[0,-.832+i*.181,0],.52,.04,'steel',true,'metal');
  const output=label(group(result,[0,.939,0]),'forward','',{className:'result',name:'Jóslat ellenőrzése és léptetés'});
  const feedback=hit(wire(root,[[3.265,-.127,-.256],[3.3,1.42,-.238],[3,2.13,-1],[1.84,2.274,-1.138],
   [-1.99,2.274,-1.138],[-3.259,1.571,-.82],[-3.29,.129,-.48]],.07,'brass','metal'),'next-error');
  const wave=lamp(root,[0,0,0],.139,'coral');
  let step=-1,start=0,before;
  return {title:'Tanítópad három paraméterrel, bemenettel és visszacsatolással.',pitch:.235,yaw:-.324,defaultKey:'forward',
    hit(key){action(key);},
    tick(s,time,dt,reduced){
      const run=M.training[s.step],p=run.parameters;
      if(step!==s.step){
        before=step===s.step-1?M.training[step]?.parameters:run.last?.before;
        step=s.step;start=time;
      }
      const elapsed=reduced?2:time-start;
      const sample=s.probe===null?run.last?.example??M.fruits[0]:M.newFruits[s.probe];
      const y=s.probe===null&&run.last?run.last.output:M.unit(p,sample.inputs).output;
      const error=sample.target-y;
      const startValues=before?[...before.weights,before.threshold]:[0,0,0];
      const values=[...p.weights,p.threshold];
      meters.forEach(({pin,name,marker,disc,rodCore,led},i)=>{
        const value=mix(startValues[i],values[i],smooth((elapsed-.24)/.562));
        const level=.019+.155*value;
        marker.position.y=level;
        rodCore.scale.y=level+1.068;rodCore.position.y=(level-1.068)/2;
        tint(disc,value<0?'coral':'sea');
        pin.set(name+' '+values[i]);pin.node.dataset.tone=s.focus===i?'active':'';
        led.set(name+'  '+values[i]);
      });
      load.forEach((g,i)=>{g.visible=i===(s.probe===null?(run.last?((run.next+5)%6):0):6+s.probe);});
      carriage.rotation.y=reduced?0:time*.24;
      prompt.set(sample.id+'  ·  '+(s.probe!==null?'próba':run.done?'teszt':'lépés'));
      output.set((y?'B':'A')+(error?' ×':' ✓'));
      output.node.dataset.tone=error?'error':'good';
      tint(core,error?'coral':'jade');tint(light,error?'coral':'sea');
      tint(feedback,s.probe===null&&error?'clay':'steel');
      travel(wave,feedback,error&&run.last&&s.probe===null?elapsed/.767:-1);
      return true;
    }};
};

// Exit ticket. Three inspectable circuits, each intervention supplies a
// numerical observation. Answers are committed separately from exploration.
Workshop.stations.zaro=({root,label,action})=>{
  const {π,group,hit,box,sphere,drum,ring,rod,wire,travel,lamp,shadow,badge,tint,material}=Workshop;
  const M=PilotModel;
  shadow(root,[0,-1.35,.1],5.673,3.717,.48);
  box(root,[0,-1.043,0],[7.95,.543,4.185],'deep',.17);
  box(root,[0,-.772,0],[7.782,.116,3.953],'porcelain',.085);
  const lens=hit(group(root,[2.918,.21,0]),'probe');
  drum(lens,[0,-.764,0],.857,.301,'deep');
  drum(lens,[0,-.453,0],.667,.38,'steel','metal');
  const bulb=sphere(lens,[0,.102,0],.573,'sea','glow');
  for(let i=-1;i<=1;i++)ring(lens,[0,.124+i*.209,0],.683,.026,'brass',true,'metal');
  const out=label(group(lens,[0,1.039,0]),'probe','Jel',{name:'Következő mérés'});
  const switches=[-1.02,1.02].map((z,i)=>{
    const key='input'+i;
    const g=hit(group(root,[-2.975,-.679,z]),key);
    drum(g,[0,.153,0],.554,.256,'deep');
    drum(g,[0,.322,0],.491,.173,'steel','metal');
    const knob=drum(g,[0,.498,0],.404,.289,i?'plum':'jade');
    const pin=label(group(g,[0,.976,0]),key,'',{className:'node',name:(i?'Második':'Első')+' bemenet megváltoztatása'});
    return {knob,pin};
  });
  const links=[];
  const nodes=[-1.02,1.02].map((z,i)=>{
    const key='inspect'+i;
    const g=hit(group(root,[-.294,.245,z]),key);
    rod(g,[0,-.938,0],[0,0,0],.099,'steel','metal');
    box(g,[0,0,0],[1.38,.833,.995],'slate',.17);
    box(g,[0,.405,0],[1.178,.082,.863],'steel',.064);
    const screen=badge(g,[0,0,.501],[1.13,.475],'× 0','#152e36','#9ef1c7');
    const pin=label(group(g,[0,.781,0]),key,'',{className:'adjust',name:(i?'Második':'Első')+' művelet vizsgálata'});
    const path=hit(wire(root,[[-2.965,-.179,z],[-1.631,.044,z],[-.26,.224,z],[1.453,.273,z],[2.935,.318,0]],.064,i?'plum':'jade'),key);
    const cross=hit(wire(root,[[-2.965,-.179,z],[-1.85,.074+i*.35,.49*z],[-1.25,.134+i*.35,-.49*z],
      [-.294,.245,-z]],.049,i?'plum':'jade'),'input'+i);
    links.push({path,dot:lamp(root,[0,0,0],.119,'gold'),cross,spark:lamp(root,[0,0,0],.093,'gold')});
    return {screen,pin};
  });
  return {title:'Mérőpad két bemenettel és ellenőrző lámpával.',pitch:.489,yaw:-.39,defaultKey:'probe',
    hit(key){action('probe',key);},
    tick(s,time,dt,reduced){
      const i=s.index,r=M.bench(s),x=r.inputs,sum=r.output;
      const labels=i===2?['VAGY','ÉS']:r.weights.map((w,k)=>i===0?'× '+w:(k?'w₂':'w₁')+' = '+w);
      switches.forEach(({knob,pin},k)=>{
        pin.set(['x₁','x₂'][k]+' '+x[k]);knob.position.y=.435+.018*x[k];
        const node=nodes[k];
        node.pin.set(labels[k]);node.screen.set(i===2?String(k?r.both:r.one):'× '+r.weights[k]);
        const {path,dot,cross,spark}=links[k];
        cross.visible=i===2;
        const phase=reduced?-1:(time*.639)%1.372;
        travel(spark,cross,i===2&&x[k]?phase*2:-1);
        travel(dot,path,phase);
        const contributes=i===2?(k?r.both:r.one):r.weights[k]*x[k];
        if(dot.position.x>-.294?!contributes:!x[k])dot.visible=false;
      });
      out.set(i===0?'Összeg '+sum:i===1?'Rekesz '+(sum?'B':'A'):'XOR '+sum);
      tint(bulb,sum?'sea':'slate');
      return true;
    }};
};

// Keep node selection and rotation available even if a school PC has no WebGL.
Workshop.stations.indulas=({root,label,action})=>{
  const {brain,hit,group,rod,sphere}=Workshop;
  const cortex=hit(brain(root,[0,0,0],[3.25,3.25,3.25]),'network');
  const net=hit(group(root),'network'),{neurons,adjacency}=BrainRender.geometry();
  const pos=i=>Array.from(neurons[i],n=>n*3.25);
  const toggle=label(group(root,[0,-2.31,0]),'network','Mutasd a hálót');
  const selected=label(group(net,pos(0)),'network','');
  for(let i=0;i<neurons.length;i+=7){
    hit(sphere(net,pos(i),.062,'sea','glow',8),'node'+i);
    for(const {id} of adjacency[i].slice(0,2))rod(net,pos(i),pos(id),.013,'gold','wax',5);
  }
  let node=0;
  return {title:'Agy és szemléltető háló.',yaw:-.9,pitch:.16,defaultKey:'network',
    hit(key){
      if(key.startsWith('node'))node=Number(key.slice(4));
      else action('network');
    },
    tick(s){
      cortex.visible=!s.network;net.visible=selected.shown=s.network;
      toggle.set(s.network?'Mutasd az agyat':'Mutasd a hálót');
      selected.target.position.set(...pos(node));
      selected.set('N'+(node+1)+' · '+adjacency[node].slice(0,2).map(edge=>edge.weight.toLocaleString('hu')).join(' / '));
    }};
};
