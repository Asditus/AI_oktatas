'use strict';

(()=>{
  const {T,π,V,group,material,box,rod,sphere,drum,ring,shadow,hit,badge,dial,apple,
    tint,lamp,wire,travel,clamp,smooth}=Workshop;
  const M=PilotModel;
  // Clip a square against the very same half-space used by the evaluator.
  function halfSpace(parameters,high){
    const square=[[0,0],[high,0],[high,high],[0,high]],inside=[];
    const score=p=>M.unit(parameters,p).score;
    square.forEach((p,i)=>{
      const q=square[(i+1)%4],a=score(p),b=score(q);
      if(a>=0)inside.push(p);
      if((a<0&&b>0)||(a>0&&b<0)){
        const t=a/(a-b);
        inside.push(p.map((v,k)=>v+(q[k]-v)*t));
      }
    });
    return inside;
  }
  function board(root,label,examples,high){
    const lab=group(root);
    const coord=([x,z],h)=>[(x/high-.5)*4.3,h,(.5-z/high)*4.3];
    shadow(lab,[.55,-.56,.3],5.5,4.16,.5);
    box(lab,[.67,-.278,0],[7.26,.454,5.697],'deep',.165);
    box(lab,[0,-.045,0],[5.752,.158,5.55],'mist',.064);
    box(lab,[0,.018,0],[4.32,.07,4.32],0xc8dced,.026);
    for(let i=0;i<=high;i++){
      const n=(i/high-.5)*4.3;
      for(const [x,z] of [[n,null],[null,-n]]){
        box(lab,[x??0,.061,z??0],[x===null?4.3:.014,.012,z===null?4.3:.014],'steel');
      }
      badge(lab,[n,.058,2.373],[.263,.25],String(i),'#c2d7d4','#273e50',true);
      badge(lab,[-2.441,.058,-n],[.263,.25],String(i),'#c2d7d4','#273e50',true);
    }
    badge(lab,[0,.061,2.622],[1.50,.205],high===4?'MÉRET  x₁':'x₁','#193945','#fbfcf4',true);
    badge(lab,[-2.701,.061,0],[1.34,.204],high===4?'SZÍN  x₂':'x₂','#193945','#fbfcf4',true).rotation.order='YXZ';
    lab.children.at(-1).rotation.y=π/2;
    const ground=new T.BufferGeometry();
    ground.setAttribute('position',new T.BufferAttribute(new Float32Array(9*3),3));
    const patch=Workshop.mesh(lab,ground,[0,0,0],material(0x7dc7af,'wax',{side:T.DoubleSide}));
    patch.frustumCulled=false;patch.userData.ignoreFit=true;
    const fence=hit(group(lab),'wall');
    const curtain=box(fence,[0,.531,0],[1,.91,.025],material('gold','glass',{opacity:.36}));
    const line=box(fence,[0,.1,0],[1,.07,.07],'ink');
    const ridge=box(fence,[0,.971,0],[1,.049,.048],'brass',0,'metal');
    const post1=drum(fence,[0,.528,0],.053,.98,'brass','metal');
    const post2=drum(fence,[0,.528,0],.053,.98,'brass','metal');
    const pins=examples.map((sample,i)=>{
      const id='point'+i;
      const at=coord(sample.inputs,.129);
      const point=hit(group(lab,at),id);
      drum(point,[0,0,0],.286,.11,sample.target?'jade':'blue');
      const outline=ring(point,[0,.064,0],.259,.034,'white');
      if(high===4)apple(point,[0,.28,0],sample.inputs,.496);
      else sphere(point,[0,.294,0],.29,sample.target?'jade':'blue');
      const pin=label(group(point,[0,.544,0]),id,sample.id,{offset:[0,-11],className:'sample',
        name:sample.id+' vizsgálata, bemenetek '+sample.inputs.join(' és ')});
      return {point,pin,outline};
    });
    const mystery=hit(group(lab,coord([2,2],.239)),'point6');
    const unknown=label(mystery,'point6','?',{className:'sample',name:'Új minta, kettő és kettő'});
    sphere(mystery,[0,.086,0],.247,'plum','glass');
    ring(mystery,[0,0,0],.325,.038,'plum');
    const knobs=['w₁','w₂','T'].map((name,i)=>{
      const target=group(lab,[3.55,.026,(i-1)*1.75]);
      const key='dial'+i;
      const update=dial(target,[0,.025,0],name,key,1.18);
      const pin=label(group(target,[0,.02,.732]),key,name,{className:'adjust',drag:true,
        name:(['Első súly','Második súly','Küszöb'][i])+', húzd függőlegesen vagy használd a nyilakat'});
      return {pin,name,update};
    });
    let last='',weights;
    function update(params,selected,reveal,visible=true){
      weights=params.weights;
      const result=M.classify(params,examples);
      lab.visible=visible;
      const values=[...params.weights,params.threshold];
      knobs.forEach(({pin,name,update},i)=>{
        update(values[i]);pin.set(name+' '+values[i]);pin.shown=visible;
      });
      const key=values.join(',');
      if(last!==key){
        const section=M.boundary(params,0,high);
        fence.visible=section.length>0;
        if(section.length){
          const a=V(coord(section[0],0)),b=V(coord(section.at(-1),0));
          const length=a.distanceTo(b);
          fence.position.copy(a).lerp(b,.5);
          fence.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
          for(const part of [line,curtain,ridge])part.scale.x=Math.max(.026,length);
          post1.position.x=-length/2;post2.position.x=length/2;
        }
        const polygon=halfSpace(params,high);
        const attr=ground.attributes.position;
        let n=0;
        for(let i=1;i<polygon.length-1;i++){
          for(const p of [polygon[0],polygon[i],polygon[i+1]])attr.setXYZ(n++,...coord(p,.055));
        }
        ground.setDrawRange(0,n);attr.needsUpdate=true;
        ground.computeVertexNormals();ground.computeBoundingSphere();
        patch.visible=!!n;
        last=key;
      }
      pins.forEach(({outline,pin,point},i)=>{
        const {id,correct,output}=result.rows[i];
        pin.set(id+' '+(correct?'✓':'×'));
        pin.node.dataset.tone=correct?'good':'error';
        pin.node.setAttribute('aria-pressed',String(selected===i));
        pin.shown=visible;
        point.position.y=selected===i?.232:.129;
        outline.scale.setScalar(1);
        point.rotation.y=0;
        tint(outline,correct?(output?'sea':'white'):'coral');
      });
      mystery.visible=unknown.shown=visible&&reveal;
      if(reveal)unknown.set('Ú2 · '+(M.unit(params,[2,2]).output?'B':'A'));
    }
    function highlight(index,time){
      const current=pins[index];
      if(!current)return;
      current.outline.scale.setScalar(1+.075*Math.sin(time*3.1));
      if(high===4)current.point.rotation.y=time*.33;
    }
    // Invert the orthographic projection and evaluate the change in w·x.
    // Looking along the plane hides its depth, so bound the inverse there.
    function drag(key,dx,dy,view,scale){
      if(key==='wall'){
        const c=Math.cos(view.yaw),s=Math.sin(view.yaw);
        const sin=Math.sin(view.pitch);
        const depth=dy/(Math.sign(sin||1)*Math.max(.25,Math.abs(sin)));
        const x1=c*dx+s*depth,x2=s*dx-c*depth;
        return Math.round((weights[0]*x1+weights[1]*x2)*high/(4.3*scale));
      }
      if(!key?.startsWith('dial'))return;
      return Math.trunc((Math.abs(dx)>Math.abs(dy)?dx:-dy)/19);
    }
    return {lab,update,highlight,drag};
  }
  function adjust(action,key,delta){
    if(key==='wall')action('tune',[2,delta??1]);
    if(key.startsWith('point'))action('point',Number(key.slice(5)));
    if(key.startsWith('dial'))action('tune',[Number(key.slice(4)),delta??1]);
  }
  Workshop.stations.valogato=({root,label,action})=>{
    const plate=board(root,label,M.fruits,4);
    return {title:'Térbeli döntési határ és hat mérés.',yaw:.27,pitch:.961,defaultKey:'point1',
      drag:plate.drag,hit(key,delta){adjust(action,key,delta);},
      tick(s,time,dt,reduced,dirty){
        if(dirty)plate.update(s.parameters,s.selected,!!s.first);
        if(!reduced)plate.highlight(s.selected,time);
        return !reduced&&s.selected<6;
      }};
  };
  Workshop.stations.halozat=({root,label,action})=>{
    const plate=board(root,label,M.corners,1);
    const net=group(root,[.576,.62,0]);
    const ports=[[-2.76,.04,-1.34],[-2.76,.04,1.34],[0,.49,-1.34],[0,.49,1.34],[2.76,.99,0]];
    const paths=[[0,2],[0,3],[1,2],[1,3],[2,4],[3,4]].map(([i,j],k)=>{
      const a=V(ports[i]),b=V(ports[j]);
      const mid=a.clone().lerp(b,.5);
      mid.y+=k===1?.59:k===2?-.29:.12;
      const route=wire(net,[ports[i],mid.toArray(),ports[j]],k===5?.081:.052,'sky');
      if(k===5)hit(route,'link');
      return {route,dot:lamp(net,ports[i],.105,'gold'),i,j};
    });
    const link=label(group(net,[1.382,.89,.811]),'link','+1',{className:'adjust',name:'A második rejtett neuron súlyának kapcsolása'});
    const nodes=ports.map((p,i)=>{
      const key=i<2?'bit'+i:i===3?'link':'pulse';
      const node=hit(group(net,p),key);
      const head=sphere(node,[0,0,0],.428,'deep');
      const halo=ring(node,[0,0,0],.51,.045,'brass');
      const y=-p[1]-.59;
      drum(node,[0,y,0],.369,.107,'dark');
      rod(node,[0,y,0],[0,0,0],.079,'steel','metal');
      const pin=label(group(node,[0,0,0]),key,'',{className:'node',offset:[0,0],name:['Első bemenet','Második bemenet','VAGY jel','ÉS kimenő súlya','Kimenő jel'][i]});
      return {head,halo,pin};
    });
    const base=box(net,[0,-.752,0],[7.05,.247,4.28],'mist',.116);
    let last='',start=0,mode=false;
    const envelope=[-3.1,4.57].flatMap(x=>[-.65,2.1].flatMap(y=>[-2.87,2.87].map(z=>[x,y,z])));
    return {title:'Átlós pontok és kapcsolható 2–2–1 hálózat.',yaw:-.187,pitch:.851,envelope,
      drag:plate.drag,defaultKey:'pulse',
      hit(key,delta){
        if(key==='wall'||key.startsWith('dial')||key.startsWith('point'))adjust(action,key,delta);
        else action(key);
      },
      tick(s,time,dt,reduced,dirty){
        if(dirty)plate.update(s.line,s.input,false,!s.network);
        net.visible=link.shown=s.network;
        for(const n of nodes)n.pin.shown=s.network;
        if(!s.network){
          if(!reduced)plate.highlight(s.input,time);
          last='';return !reduced;
        }
        const key=s.input+';'+s.inhibition;
        if(key!==last){last=key;start=time;}
        const t=reduced?1.52:time-start;
        net.scale.setScalar(.32+.68*smooth(t/.39));
        const x=M.corners[s.input].inputs,{one,both,output}=M.xor(x,s.inhibition);
        const values=[...x,one,both,output];
        nodes.forEach(({head,halo,pin},i)=>{
          tint(head,values[i]?'jade':'slate');
          tint(halo,values[i]?'sea':'steel');
          pin.set(['x₁','x₂','VAGY','ÉS','y'][i]+' '+values[i]);
          pin.node.dataset.tone=values[i]?'good':'';
        });
        link.set(s.inhibition===1?'+1':'−1');
        link.node.dataset.tone=s.inhibition===1?'error':'active';
        paths.forEach(({dot,route,i,j},k)=>{
          tint(route,k===5&&s.inhibition<0?'clay':values[i]?'jade':'steel');
          travel(dot,route,values[i]&&!reduced?((t%2.25)-(j===4?.96:.357))/.582:-1);
        });
        return true;
      }};
  };
})();
