'use strict';

Workshop.stations.trial=kit=>Workshop.stations.robot(kit,true);
Workshop.stations.robot=({root,label,action},trial=false)=>{
  const {π,clamp,smooth,mix,group,material,tint,hit,box,drum,rod,sphere,ring,wire,apple,shadow,badge,lamp}=Workshop;
  const {fruits,newFruits,conveyor:read}=PilotModel;
  const samples=trial?newFruits:[fruits[1],fruits[4]];
  const metal=material('steel','metal'),ivory=material('porcelain'),dark=material('deep');
  shadow(root,[-.3,-1.69,0],6.9,3.8,.46);
  const conveyor=group(root);
  for(const z of [-1,1]){
    for(const x of [-4.1,.96]){
      box(conveyor,[x,-.94,z],[.19,1.34,.19],metal,.04);
      drum(conveyor,[x,-1.575,z],.21,.17,'ink','rubber');
      box(conveyor,[x,-.45,z],[.37,.54,.24],dark,.055);
    }
    box(conveyor,[-1.62,-.22,z],[6.68,.46,.17],dark,.07);
    box(conveyor,[-1.62,-.07,z*1.092],[6.38,.038,.023],'brass');
    box(conveyor,[-1.62,-1.22,z],[5.16,.11,.15],dark,.024);
  }
  for(const x of [-4.1,-.38,.96])box(conveyor,[x,-.55,0],[.27,.18,2.01],metal,.035);
  const wheels=[];
  // Two opposite loading pockets keep the incoming fruit clear of the one
  // waiting on the other side, whichever sample is requested first.
  const hub=group(conveyor,[-3.27,.014,0]);
  drum(hub,[0,-.077,0],1.548,.264,dark);
  drum(hub,[0,.056,0],1.478,.083,metal);
  ring(hub,[0,.097,0],1.464,.024,'brass',true,'metal');
  for(const sign of [-1,1]){
    ring(hub,[sign*.807,.099,0],.608,.033,'deep',true,'rubber');
    for(let i=-1;i<=1;i++)box(hub,[sign*.807,.102,i*.23],[.81,.009,.038],'slate');
  }
  for(let i=10;i<20;i++){
    const x=-4.72+i*.322;
    const roller=group(conveyor,[x,-.076,0]);
    rod(roller,[0,0,-.96],[0,0,.96],.149,i%2?metal:'mist','metal',20);
    for(const z of [-1.12,1.12]){
      rod(roller,[0,0,z],[0,0,z*1.017],.073,metal);
      box(roller,[0,0,z*1.021],[.079,.012,.014],'slate');
    }
    wheels.push(roller);
  }
  for(const z of [-.88,.88]){
    rod(conveyor,[-1.88,.28,z],[1.23,.28,z],.034,metal);
    for(const x of [-1.85,1.15])rod(conveyor,[x,-.02,z],[x,.28,z],.041,metal);
  }
  // Twin optical heads and the moving light sheet share the same measurement.
  const scanner=group(root,[-.73,0,0]);
  for(const z of [-1.15,1.15]){
    box(scanner,[0,.78,z],[.57,2.26,.36],ivory,.07);
    box(scanner,[0,.68,z],[.41,1.13,.37],dark,.05);
    box(scanner,[0,.33,z],[.31,.14,.4],'jade',.04);
    box(scanner,[0,-.22,z],[.76,.49,.48],metal,.055);
    for(const y of [.15,.98])sphere(scanner,[0,y,z*1.17],.049,metal);
  }
  box(scanner,[0,1.88,0],[.8,.42,2.78],ivory,.12);
  box(scanner,[0,2.076,0],[.69,.13,2.38],dark,.055);
  const eye=hit(group(scanner,[0,1.59,0]),'sensor');
  drum(eye,[0,0,0],.33,.26,'ink','metal');
  const eyeLight=ring(eye,[0,-.13,0],.255,.047,'sky',true,'glow');
  const led=lamp(scanner,[0,2.29,-.88],.113,'sea');
  const screen=box(scanner,[0,.81,0],[.045,1.47,1.84],material('sea','glass',{opacity:.14}));
  const sensor=label(hit(scanner,'sensor'),'sensor','Szín · ki',{className:'sensor',offset:[0,-12],
    name:trial?'Mérés a mentett szabállyal':'A színérzékelő kapcsolása'});
  sensor.target=group(scanner,[0,2.23,0]);
  wire(scanner,[[-.36,2,-1],[-.65,1.83,-1.2],[-.62,.45,-1.39],[-.25,-.35,-1.37]],.043,'deep');
  badge(scanner,[0,.804,1.339],[.34,.22],'02');
  const router=group(root,[1.58,.12,0]);
  drum(router,[0,-.37,0],.83,.23,metal);
  drum(router,[0,-.2,0],.754,.18,dark);
  const splitter=group(router);
  box(splitter,[.32,-.082,0],[1.96,.104,1.33],ivory,.045);
  for(const z of [-.66,.66])box(splitter,[.29,.056,z],[1.82,.262,.064],'brass',.027,'metal');
  for(const s of [-1,1])box(splitter,[.28,-.022,s*.109],[.36,.017,.065],'jade').rotation.y=s*.62;
  const bins=[];
  for(let i=0;i<2;i++){
    const bin=group(root,[3.55,-1.47,i?-1.35:1.35]);
    const paint=i?'jade':'blue';
    box(bin,[0,0,0],[2.28,.21,2.12],paint,.098);
    for(const sign of [-1,1]){
      box(bin,[0,.57,sign*1.006],[2.22,1.05,.13],paint,.06);
      box(bin,[sign*1.074,.57,0],[.133,1.05,1.95],paint,.06);
      for(const y of [.18,1.06]){
        box(bin,[0,y,sign*1.012],[2.39,.12,.19],paint,.032);
        box(bin,[sign*1.099,y,0],[.2,.12,2.17],paint,.032);
      }
      for(const x of [-.89,-.67,.67,.89])box(bin,[x,.61,sign*1.089],[.055,.79,.05],paint,.012);
      for(const x of [-.85,.85])drum(bin,[x,-.127,sign*.77],.13,.165,dark);
    }
    badge(bin,[0,.602,1.088],[.86,.567],i?'B':'A','#f7f1df','#193945');
    const lip=label(group(bin,[.04,.59,-.04]),'',i?'B':'A',{className:'bin-code'});
    lip.node.dataset.bin=i;
    bins.push(lip);
  }
  const fruit=samples.map((sample,i)=>{
    const g=hit(group(root),'sample'+i);
    const body=apple(g,[0,0,0],sample.inputs,1.22);
    const pin=label(group(g,[0,.83,0]),'sample'+i,sample.id,{name:sample.id+' mérése'});
    return {g,pin,body,height:.101+.388*body.scale.x};
  });
  let start=0,pass=-1,from=0,to=0;
  return {title:trial?'Új minták a beállított gépen.':'Optikai válogatógép.',yaw:-.51,pitch:.48,defaultKey:'sample0',
    hit(key){if(key==='sensor')action('sensor');else action('sample',Number(key.at(-1)));},
    tick(s,time,dt,reduced){
      if(s.sample===null){from=to=0;pass=-1;}
      else if(pass!==s.pass){
        from=hub.rotation.y;to=s.sample===0?π:0;pass=s.pass;start=time;
      }
      const delay=Math.abs(to-from)*.23;
      const t=s.sample===null?0:reduced?1:clamp((time-start-delay)/2.54);
      hub.rotation.y=!delay||reduced?to:mix(from,to,smooth((time-start)/delay));
      const {sample,output}=read(s),sign=output?-1:1;
      const scanning=t>.23&&t<.53;
      sensor.set(trial?(s.rule+1)+'. szabály'+(s.second?' ⇄':''):s.dual?'Szín · be':'Szín · ki');
      if(trial)sensor.node.setAttribute('aria-label',s.second?'Váltás a mentett szabályok között':'Próbamérés indítása');
      else sensor.node.setAttribute('aria-pressed',String(s.dual));
      tint(eyeLight,(trial||s.dual)?'sea':'sky');
      led.scale.setScalar(reduced?.11:.11+.012*Math.sin(5*time));
      screen.material.opacity=scanning?.59:.13;
      screen.position.x=reduced?0:Math.sin(time*5)*.24;
      splitter.rotation.y=-sign*.659*smooth((t-.49)/.19);
      for(const wheel of wheels)wheel.rotation.z=-t*31;
      for(const [i,{g,pin,body,height}] of fruit.entries()){
        const r=i===0?-.807:.807;
        if(s.sample!==i||t===0){
          g.position.set(-3.27+r*Math.cos(hub.rotation.y),height,-r*Math.sin(hub.rotation.y));
          body.rotation.z=0;
          pin.set(samples[i].id);
          delete pin.node.dataset.tone;
        }else{
          const x=mix(-2.463,-.73,smooth(t/.32))+2.31*smooth((t-.46)/.22)+1.98*smooth((t-.68)/.31);
          const z=sign*1.34*smooth((t-.674)/.315);
          const y=height-1.451*smooth((t-.807)/.17)+Math.sin(clamp((t-.957)/.043)*π)*.071;
          g.position.set(x,y,z);body.rotation.z=-2*π*smooth((t-.487)/.5);
          const known=!trial||s.blind===1;
          const verdict=known?(sample.target===output?' ✓':' ×'):(output?' · B':' · A');
          pin.set(samples[i].id+(t===1?verdict:''));
          pin.node.dataset.tone=t===1&&known?(sample.target===output?'good':'error'):'active';
        }
      }
      bins.forEach((pin,i)=>{pin.node.dataset.tone=(s.sample!==null&&t>.68&&i===output)?'active':'';});
      return !reduced;
    }};
};
