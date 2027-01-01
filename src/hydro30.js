import * as T from 'three'
import {offshore} from './coast29.js'
const V=T.Vector3,{abs,min,max,sin,cos,sqrt,PI}=Math
const center=-1116
const damX=858

// Upgraded East Spillway Gravity-Buttress Dam, Tainter radial gates, gantry crane,
// intake towers, downstream turbine powerhouse, cascading GLSL waterfall curtains,
// expanding tsunami bore crest, and chain-reacting powerhouse transformers.
export function works(scene, hooks={}){
  const blocks=[],bays=[],falling=[],leaks=[],transformers=[],beacons=[]
  const matrix=new T.Object3D(),vec=new V(),ray=new T.Ray(),test=new T.Box3(),tmpV=new V()
  const flood=scene.userData.flood={level:-5.02,head:46,front:0,open:0}
  const stone=0x9d9990,stoneDark=0x7c807f,wall=0x5f707a,rail=0x233240,amber=0xf5b446
  const yellow=0xe8a820,steel=0x3f4c58,steelLight=0x8d99a4,red=0xd83226,blue=0x246582
  const HAZARD_RED=0xff3b28,BEACON_AMBER=0xffb830

  function section(x,y,z,w,h,d,limit,group){
    const b={x,y,z,w,h,d,limit,group,load:0,stage:0,items:[],
      box:new T.Box3().setFromCenterAndSize(new V(x,y,z),new V(w,h,d))}
    blocks.push(b)
    return (dx,dy,dz,sw,sh,sd,c,stage=3,rx=0,ry=0,rz=0)=>b.items.push({
      p:new V(x+dx,y+dy,z+dz),size:new V(sw,sh,sd),c,stage,rx,ry,rz
    })
  }

  for(let i=0;i<18;i++){
    const z=center+(i-8.5)*12
    const bay=[]
    bays.push(bay)
    for(let j=0;j<5;j++){
      const y=.5+11*j,w=24-j*3
      const add=section(damX,y,z,w,11,12,114,'dam')
      bay.push(blocks.at(-1))
      // Main stepped concrete monolith
      add(0,0,0,w-.06,10.94,11.93,i%2?stone:0x8c928e)
      // Sloped concrete buttress piers flanking each spillway bay
      const pierOff=-w/2-2.2+j*.75
      for(const sign of [-1,1]){
        add(-w/2-.65,0,sign*5.49,1.45,11,.92,wall,2)
        add(-w/2-.21,0,sign*4.6,.5,10.9,.3,amber,1)
        if(i%2===0){
          add(pierOff,0,sign*5.42,3.8+max(0,3-j)*1.2,11.05,1.35,stoneDark,2,0,0,.22)
        }
      }
      // Spillway chute lip & concrete apron rail
      add(-w/2-.18,-4.55,0,.55,.55,11,rail,1)
      // Curved-look Tainter radial steel spillway gates + cross-bracing ribs + twin hydraulic struts
      if(j===3||j===1){
        add(-w/2-.26,0,0,.64,8.2,7.6,blue,2)
        for(let l=0;l<9;l++)add(-w/2-.64,l*.82-3.28,0,.24,.24,7.55,rail,1)
        for(const s of [-1,1]){
          add(-w/2-1.15,1.5,s*2.6,.34,4.2,.34,yellow,1,0,0,.38)
          add(-w/2-.9,-1.8,s*2.6,.42,3.6,.42,steel,2,0,0,.22)
        }
      }
      // Downstream drainage weep ports & dark concrete wear streaks
      if(j===2&&i%3===1){
        add(-w/2-.24,0,0,.4,2.8,2.2,rail,2)
        add(-w/2-.35,1.4,0,.5,.4,2.8,steelLight,1)
      }
    }
    // Crest roadway parapet deck with guardrails, striped hazard chevron & gantry rail
    const add=section(damX,51.25,z,17.5,2.5,12,68,'deck')
    bay.push(blocks.at(-1))
    add(0,0,0,17.4,2.5,11.98,rail)
    for(const s of [-1,1]){
      add(s*8.25,1.78,0,.62,1.18,12,stone,2)
      add(s*8.25,2.45,0,.72,.22,12,i%2?amber:rail,1)
      add(s*6.1,1.28,0,.22,.05,12,0xfff0c2)
      // Twin crest gantry crane running rails
      add(s*4.2,1.34,0,.32,.18,12,steelLight,2)
      if(i%3===0){
        add(s*7.5,4.6,0,.28,7.0,.28,wall,2)
        add(s*6.8,7.95,0,1.8,.36,.64,0xffcf70,1)
        if(i%6===0)add(s*7.5,8.45,0,.55,.55,.55,red,1)
      }
    }
    add(0,1.28,0,.28,.06,6.4,amber)
    // Lower downstream angled spillway apron toe
    if(i%2===0){
      const toe=section(damX-15.5,-3.6,z,11,2.8,12,Infinity,'rim')
      toe(0,0,0,11,2.8,11.8,stoneDark)
      toe(-4.8,.8,0,2.2,1.8,11.8,rail)
    }
  }

  // Yellow Industrial Gantry Crane Bridge perched atop the spillway crest (pure eye candy + destructible silhouette)
  const crane=new T.Group()
  crane.name='Dam Gantry Crane'
  const craneYel=new T.MeshStandardMaterial({color:yellow,metalness:.48,roughness:.38})
  const craneDark=new T.MeshStandardMaterial({color:steel,metalness:.72,roughness:.42})
  const glowAmber=new T.MeshBasicMaterial({color:BEACON_AMBER,toneMapped:false})
  const glowRed=new T.MeshBasicMaterial({color:HAZARD_RED,toneMapped:false})
  const glowCyan=new T.MeshBasicMaterial({color:0x4ee8ff,toneMapped:false})
  const cBox=(m,w,h,d,x,y,z,rz=0)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.rotation.z=rz;crane.add(mesh);return mesh}
  // Four A-frame gantry legs straddling crest deck
  for(const sz of [-11,11])for(const sx of [-4.4,4.4]){
    cBox(craneYel,1.3,16,1.3,sx,8,sz,sx>0?.08:-.08)
    cBox(craneDark,2.4,1.2,2.4,sx,.6,sz)
  }
  cBox(craneYel,11.2,2.2,25,0,15.6,0)
  cBox(craneDark,6.2,1.4,10,0,17.3,0)
  cBox(craneYel,4.8,3.6,4.2,-4.6,18.2,2) // Operator cab
  cBox(glowAmber,2.6,1.1,2.6,-4.6,18.5,3.2) // Lit cab window
  cBox(craneDark,1.2,5.5,1.2,0,20.2,0) // Lightning mast
  const craneBeacon=new T.Mesh(new T.SphereGeometry(.65,10,8),glowRed.clone())
  craneBeacon.position.set(0,23.2,0);crane.add(craneBeacon);beacons.push(craneBeacon)
  // Hanging hoist hook cables
  for(const sz of [-3,3])cBox(craneDark,.24,9.5,.24,0,10.5,sz)
  cBox(craneYel,2.2,1.4,8,0,5.5,0)
  crane.position.set(damX,52.5,center+18)
  scene.add(crane)

  // Twin Concrete Reservoir Intake Towers rising above the pool side
  const towers=new T.Group();towers.name='Reservoir Intake Towers'
  const concMat=new T.MeshStandardMaterial({color:stone,roughness:.84})
  const glassDark=new T.MeshStandardMaterial({color:0x1b3446,metalness:.82,roughness:.18})
  for(const s of [-1,1]){
    const tx=damX+22,tz=center+s*56
    const shaft=new T.Mesh(new T.CylinderGeometry(5.6,6.8,56,10),concMat)
    shaft.position.set(tx,26,tz);towers.add(shaft)
    const cap=new T.Mesh(new T.CylinderGeometry(7.2,6.2,6.5,10),craneDark)
    cap.position.set(tx,56.5,tz);towers.add(cap)
    const win=new T.Mesh(new T.CylinderGeometry(7.4,7.4,2.8,10),glassDark)
    win.position.set(tx,57,tz);towers.add(win)
    const ring=new T.Mesh(new T.TorusGeometry(6.8,.32,6,20).rotateX(PI/2),glowAmber)
    ring.position.set(tx,60,tz);towers.add(ring)
    const b=new T.Mesh(new T.SphereGeometry(.75,10,8),glowRed.clone())
    b.position.set(tx,65,tz);towers.add(b);beacons.push(b)
    const mast=new T.Mesh(new T.CylinderGeometry(.18,.38,5,6),craneDark)
    mast.position.set(tx,62.5,tz);towers.add(mast)
    // Footbridge gangway to dam crest
    const bridge=new T.Mesh(new T.BoxGeometry(16,1.2,4.2),craneDark)
    bridge.position.set(damX+13,52.8,tz);towers.add(bridge)
  }
  scene.add(towers)

  // Downstream Hydro Turbine Powerhouse Hall + 4 Destructible High-Voltage Transformers
  const house=new T.Group();house.name='Hydro Powerhouse'
  const hHall=new T.Mesh(new T.BoxGeometry(22,16,108),concMat)
  hHall.position.set(damX-28,6.5,center);hHall.castShadow=hHall.receiveShadow=true;house.add(hHall)
  const hRoof=new T.Mesh(new T.BoxGeometry(24,2.2,112),craneDark)
  hRoof.position.set(damX-28,15.4,center);house.add(hRoof)
  // Glowing turbine intake bays & hazard stripes on powerhouse west facade
  for(let k=-2;k<=2;k++){
    const door=new T.Mesh(new T.BoxGeometry(1.1,9.5,11),craneDark)
    door.position.set(damX-39.1,4.6,center+k*20);house.add(door)
    const vent=new T.Mesh(new T.BoxGeometry(1.2,2.2,14),glowCyan)
    vent.position.set(damX-39.1,12.2,center+k*20);house.add(vent)
  }
  // Warning signboards along powerhouse roofline
  const signStripe=new T.Mesh(new T.BoxGeometry(25,1.2,112),new T.MeshBasicMaterial({color:amber}))
  signStripe.position.set(damX-28,14.1,center);house.add(signStripe)
  scene.add(house)

  // 4 Destructible High-Voltage Transformer Banks right in front of the powerhouse
  const tfGroup=new T.Group();tfGroup.name='Hydro Transformers'
  const tfMat=new T.MeshStandardMaterial({color:0x44505c,metalness:.68,roughness:.44})
  const ceramicMat=new T.MeshStandardMaterial({color:0xc9d6e0,roughness:.35})
  for(let i=0;i<4;i++){
    const tz=center+(i-1.5)*26,tx=damX-46
    const g=new T.Group();g.position.set(tx,0,tz)
    const body=new T.Mesh(new T.BoxGeometry(7.2,8.5,11.5),tfMat)
    body.position.y=4.25;body.castShadow=true;g.add(body)
    for(let b=-1;b<=1;b++){
      const coil=new T.Mesh(new T.CylinderGeometry(.55,.85,5.2,8),ceramicMat)
      coil.position.set(0,10.8,b*3.2);g.add(coil)
      const tip=new T.Mesh(new T.SphereGeometry(.6,8,6),glowCyan)
      tip.position.set(0,13.6,b*3.2);g.add(tip)
    }
    const base=new T.Mesh(new T.BoxGeometry(9.2,1.2,13.2),craneDark)
    base.position.y=.6;g.add(base)
    tfGroup.add(g)
    transformers.push({group:g,pos:new V(tx,4.5,tz),hp:45,dead:false,fuse:-1,
      box:new T.Box3().setFromCenterAndSize(new V(tx,5.5,tz),new V(9.5,13,13.5))})
  }
  scene.add(tfGroup)

  // Elevated reservoir pool enclosed by abutments on the other three sides.
  const pool=new T.Mesh(new T.PlaneGeometry(300,216),new T.MeshStandardMaterial({color:0x13597a,roughness:.24,metalness:.46}))
  pool.rotation.x=-PI/2;pool.position.set(1014,46,center);scene.add(pool)
  for(const s of [-1,1]){
    const a=section(1004,21,center+s*115,332,62,14,Infinity,'rim')
    a(0,0,0,332,62,14,wall);a(0,31.2,0,331,.5,13,rail)
  }
  section(1170,21,center,12,62,216,Infinity,'rim')(0,0,0,12,62,216,wall)

  // Two covered city road galleries (preserved identically for tests & gameplay)
  for(const [x,z] of [[312,456],[-416,-560]]){
    for(let i=-3;i<=3;i++){
      const q=z+8*i
      const roof=section(x,6.69,q,19,1.14,8,68,'tunnel')
      roof(0,0,0,19,1.14,7.99,wall)
      roof(0,.61,0,17,.14,7.9,rail,2)
      for(const s of [-1,1]){
        roof(4.2*s,-.6,0,.3,.1,6.96,0xffe6bc,1)
        if(abs(i)===3)roof(s*4.25,0,Math.sign(i)*4.05,3.8,.47,.12,0x3cbda2,1)
        const a=section(x+9*s,3.06,q,.95,6.12,8,58,'tunnel')
        a(0,0,0,.92,6.12,7.97,stone)
        a(-s*.5,-1.16,0,.13,.51,8,blue,2)
        a(-s*.48,-2.61,0,.28,.9,8,rail)
        a(-s*.53,0,-3.8,.2,6.1,.35,wall,2)
        a(-s*.56,-.63,0,.22,.11,8,amber,1)
      }
    }
  }

  // Instanced structural masonry + optional angled buttresses/struts
  const parts=blocks.flatMap(b=>b.items)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.74,metalness:.08}),parts.length)
  mesh.name='East spillway and road galleries';mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  function put(a){
    matrix.position.copy(a.p);matrix.scale.copy(a.size)
    matrix.rotation.set(a.rx||0,a.ry||0,a.rz||0)
    matrix.updateMatrix();mesh.setMatrixAt(a.id,matrix.matrix)
  }
  parts.forEach((a,i)=>{a.id=i;put(a);mesh.setColorAt(i,new T.Color(a.c))})

  // Billowing white roaring spray & boulder mist pool
  const foamMax=960
  const foam=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xc9eeff,transparent:true,opacity:.36,depthWrite:false}),foamMax)
  foam.count=0;foam.frustumCulled=false;scene.add(foam)

  // Cascading GLSL Waterfall Curtain across breached spillway bays!
  const curtainMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{uTime:{value:0}},
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 vUv; uniform float uTime;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){
        float s1=sin(vUv.x*32.+sin(vUv.y*9.+uTime*12.)*.6)*.5+.5;
        float s2=h(vec2(floor(vUv.x*22.),floor((vUv.y+uTime*2.8)*18.)));
        float rush=mix(0.35,1.0,s1*0.6+s2*0.4);
        float bottomFoam=smoothstep(0.35,0.0,vUv.y);
        float edge=smoothstep(0.,0.12,vUv.x)*smoothstep(1.,0.88,vUv.x);
        vec3 col=mix(vec3(0.24,0.68,0.88),vec3(0.95,0.99,1.),clamp(rush*0.65+bottomFoam*0.85,0.,1.));
        gl_FragColor=vec4(col,clamp((0.55+0.4*bottomFoam)*edge*(0.65+0.35*rush),0.,0.92));
      }`
  })
  const curtainGeo=new T.PlaneGeometry(1,1)
  const curtains=new T.InstancedMesh(curtainGeo,curtainMat,32)
  curtains.count=0;curtains.frustumCulled=false;curtains.renderOrder=2
  scene.add(curtains)

  // Expanding Tsunami Bore Wave Crest racing outward with flood.front!
  const boreMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{uTime:{value:0},uAlpha:{value:0}},
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 vUv; uniform float uTime,uAlpha;
      void main(){
        float churn=0.65+0.35*sin(vUv.x*96.-uTime*9.)*cos(vUv.y*12.+uTime*6.);
        float crest=smoothstep(0.,0.45,vUv.y)*smoothstep(1.,0.72,vUv.y);
        float cap=smoothstep(0.55,0.95,vUv.y);
        vec3 col=mix(vec3(0.28,0.68,0.88),vec3(0.96,0.99,1.),cap*0.92+churn*0.2);
        gl_FragColor=vec4(col,crest*churn*uAlpha);
      }`
  })
  const boreGeo=new T.CylinderGeometry(1,1,1,72,1,true)
  const bore=new T.Mesh(boreGeo,boreMat)
  bore.position.set(damX,-5,center)
  bore.visible=false;bore.renderOrder=3
  scene.add(bore)

  // Single-draw-call feathered volumetric GLSL fireball/smoke billboard pool (replaces 64 icosahedron draw calls!)
  const blasts=[]
  const puffMax=72
  const puffData=new Float32Array(puffMax*4)
  const puffGeo=new T.PlaneGeometry(2,2)
  puffGeo.setAttribute('aData',new T.InstancedBufferAttribute(puffData,4).setUsage(T.DynamicDrawUsage))
  const puffMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
    vertexShader:`varying vec2 vUv;varying vec4 vData;attribute vec4 aData;
      void main(){vUv=uv*2.-1.;vData=aData;vec4 mv=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        float sc=length(instanceMatrix[0].xyz);float ca=cos(aData.w),sa=sin(aData.w);
        mv.xy+=vec2(position.x*ca-position.y*sa,position.x*sa+position.y*ca)*sc;
        gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec2 vUv;varying vec4 vData;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=length(vUv);if(r>1.)discard;
        float n=noise(vUv*2.6+vData.w*7.)*.65+noise(vUv*5.5)*.35;
        float blob=smoothstep(1.,.18,r+(n-.5)*.4);float a=blob*vData.x;
        vec3 col;
        if(vData.y<.5){float h=clamp((1.-r)*1.15+n*.35-vData.z*.7,0.,1.);
          col=mix(vec3(.28,.05,.02),vec3(1.,.38,.06),smoothstep(0.,.45,h));
          col=mix(col,vec3(1.,.9,.48),smoothstep(.48,.88,h));a*=(.86-vData.z*.3);}
        else{col=mix(vec3(.07,.08,.1),vec3(.3,.32,.36),clamp(.65-vUv.y*.4+n*.3,0.,1.));a*=.66;}
        gl_FragColor=vec4(col,clamp(a,0.,.94));}`
  })
  const puffMesh=new T.InstancedMesh(puffGeo,puffMat,puffMax)
  puffMesh.frustumCulled=false;puffMesh.count=0;puffMesh.renderOrder=4
  puffMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(puffMesh)
  const puffPool=Array.from({length:puffMax},()=>({pos:new V(),vel:new V(),age:0,life:0,s0:1,s1:10,fire:true,seed:0,active:false}))
  const mPuff=new T.Matrix4()
  let puffCursor=0
  function spawnPuff(x,y,z,vx,vy,vz,s0,s1,life,fire){
    const p=puffPool[puffCursor=(puffCursor+1)%puffMax]
    p.fire=fire;p.seed=Math.random()*10
    p.pos.set(x,y,z);p.vel.set(vx,vy,vz);p.age=0;p.life=life;p.s0=s0;p.s1=s1
    if(!p.active){p.active=true;blasts.push(p)}
  }
  function explodeTransformer(tf){
    if(tf.dead)return
    tf.dead=true;tf.fuse=-1;tf.group.visible=false
    for(let i=0;i<10;i++){
      const a=i*PI*.2
      spawnPuff(tf.pos.x+cos(a)*2,tf.pos.y+1,tf.pos.z+sin(a)*2,cos(a)*14,12+Math.random()*18,sin(a)*14,2.8,14,1.2+Math.random()*.7,true)
    }
    for(let i=0;i<8;i++){
      spawnPuff(tf.pos.x+(Math.random()-.5)*6,tf.pos.y+3,tf.pos.z+(Math.random()-.5)*6,(Math.random()-.5)*8,16+Math.random()*16,(Math.random()-.5)*8,4,22,2.8+Math.random()*1.4,false)
    }
    hooks.onExplosion?.(tf.pos,28,1.3)
  }

  let time=0,breachAlerted=false,chainStarted=false
  function detach(b,stage){
    for(const a of b.items)if(a.stage<=stage&&a.stage>b.stage){
      const f=a.id*5.211
      falling.push({a,p:a.p.clone(),v:new V(-8-7*sin(f),2+4*cos(f),5*sin(f*3)),age:0})
    }
    if(stage===3&&b.group==='dam'){
      leaks.push(b);flood.open=leaks.length
      // Huge billowing burst right at the breached bay!
      if(falling.length<420)for(let k=0;k<6;k++){
        spawnPuff(b.x-10,b.y+k*.8,b.z+(Math.random()-.5)*8,-14-Math.random()*16,8+Math.random()*14,(Math.random()-.5)*12,3.2,16,2.2+Math.random(),k%2===0)
      }
      if(!breachAlerted){
        breachAlerted=true
        hooks.onBreach?.(new V(b.x-12,b.y,b.z))
      }
      if(!chainStarted&&leaks.length>=2){
        chainStarted=true
        transformers.forEach((tf,idx)=>{if(!tf.dead)tf.fuse=.6+idx*.85})
      }
    }
    b.stage=stage
  }
  function damage(p,r){
    let n=0
    for(const b of blocks){
      if(b.stage===3||!isFinite(b.limit)||b.box.distanceToPoint(p)>r+.35)continue
      b.load+=r*r;n++
      detach(b,min(3,Math.floor(b.load*3/b.limit)))
    }
    for(const tf of transformers){
      if(tf.dead||tf.box.distanceToPoint(p)>r+.5)continue
      tf.hp-=r*r*1.8;n++
      if(tf.hp<=0){
        explodeTransformer(tf)
        // Chain adjacent intact transformers!
        for(const other of transformers)if(!other.dead&&other.fuse<0&&other.pos.distanceTo(tf.pos)<42)other.fuse=.55
      }
    }
    for(const bay of bays){
      for(let j=0;j<5;j++)if(bay[j].stage===3&&bay[j+1].stage<3){
        if(j===4||j>0&&bay[j-1].stage===3)for(let k=j+1;k<6;k++)detach(bay[k],3)
      }
    }
    return n
  }
  function cast(o,d,limit,r){
    if(limit<22&&abs(o.x-312)>34&&abs(o.x+416)>34&&o.x<760)return null
    ray.set(o,d)
    let hit=null
    for(const b of blocks){
      if(b.stage===3)continue
      test.copy(b.box).expandByScalar(r)
      if(!ray.intersectBox(test,vec))continue
      const distance=vec.distanceTo(o)
      if(distance>=limit)continue
      const normal=new V()
      for(const k of ['x','y','z']){
        if(abs(vec[k]-test.min[k])<.0001){normal[k]=-1;break}
        if(abs(vec[k]-test.max[k])<.0001){normal[k]=1;break}
      }
      hit={point:vec.clone(),distance,normal,works:b.group};limit=distance
    }
    for(const tf of transformers){
      if(tf.dead)continue
      test.copy(tf.box).expandByScalar(r)
      if(!ray.intersectBox(test,vec))continue
      const distance=vec.distanceTo(o)
      if(distance>=limit)continue
      hit={point:vec.clone(),distance,normal:tmpV.set(-1,0,0).clone(),works:'transformer'};limit=distance
    }
    return hit
  }
  function update(dt){
    time+=dt
    // Animate hazard warning strobes subtly even while dam is intact
    const blink=sin(time*4.2)>.15
    for(let i=0;i<beacons.length;i++){
      beacons[i].material.color.setHex((blink^(i%2===0))?HAZARD_RED:0x420c08)
    }
    // Tick transformer chain fuses
    for(const tf of transformers){
      if(!tf.dead&&tf.fuse>=0){
        tf.fuse-=dt
        if(tf.fuse<=0)explodeTransformer(tf)
      }
    }
    if(blasts.length){
      let pn=0
      for(let i=blasts.length-1;i>=0;i--){
        const p=blasts[i]
        p.age+=dt
        const t=p.age/p.life
        if(t>=1){p.active=false;blasts.splice(i,1);continue}
        p.pos.addScaledVector(p.vel,dt)
        p.vel.multiplyScalar(1-min(.9,dt*1.2))
        if(!p.fire)p.vel.y+=dt*4
        const sc=p.s0+(p.s1-p.s0)*(1-(1-t)*(1-t))
        mPuff.makeScale(sc,sc,sc).setPosition(p.pos)
        puffMesh.setMatrixAt(pn,mPuff)
        const k=pn*4
        puffData[k]=1-t;puffData[k+1]=p.fire?0:1;puffData[k+2]=t;puffData[k+3]=p.seed+time*.45
        pn++
      }
      puffMesh.count=pn;puffMesh.visible=pn>0
      if(pn>0){puffMesh.instanceMatrix.needsUpdate=true;puffGeo.attributes.aData.needsUpdate=true}
    }else if(puffMesh.visible){puffMesh.count=0;puffMesh.visible=false}
    if(!leaks.length&&!falling.length)return
    if(leaks.length){
      const flow=leaks.reduce((a,b)=>a+max(0,min(1,(flood.head-b.y+5.5)/11)),0)
      flood.front=min(3300,flood.front+dt*93)
      // Deeper 3.65m flood ceiling so streets submerge cars and swimmers realistically!
      flood.level=min(3.65,flood.level+dt*.68*sqrt(flow))
      pool.position.y=flood.head=max(3.65,flood.head-dt*.18*sqrt(flow))

      // Update expanding foamy tsunami bore wave crest
      if(flood.front>10&&flood.level>-4.6){
        bore.visible=true
        const crestH=max(2.6,min(7.5,2.2+(flood.level+5.02)*.55))
        bore.scale.set(flood.front,crestH,flood.front)
        bore.position.y=flood.level+crestH*.32
        boreMat.uniforms.uTime.value=time
        boreMat.uniforms.uAlpha.value=min(.78,max(0,(3100-flood.front)/700)*.78)
      }else bore.visible=false

      // Update GLSL cascading waterfall curtains & billowing mist puffs
      curtainMat.uniforms.uTime.value=time
      let n=0,cn=0
      for(const b of leaks){
        if(flood.head<b.y-5.5)continue
        const height=min(flood.head,b.y+4.2)
        const fallH=max(2,height-flood.level)
        if(cn<32){
          matrix.position.set(damX-18,flood.level+fallH*.5,b.z)
          matrix.rotation.order='YXZ'
          matrix.rotation.set(.42,-PI/2,0)
          matrix.scale.set(13.2,fallH*1.12,1)
          matrix.updateMatrix()
          curtains.setMatrixAt(cn++,matrix.matrix)
          matrix.rotation.order='XYZ'
        }
        const drop=sqrt(max(.1,fallH/11))
        for(let i=0;i<min(88,foamMax/leaks.length|0);i++){
          const a=i*11.37,u=(time/drop+i*.618)%1
          matrix.position.set(860-u*(36+8*cos(a)),height-11*(u*drop)**2,b.z+sin(a)*(4.8+u*4.2))
          matrix.scale.set(4.5+u*4.2,1.2+2.6*u,2.2+2.0*u)
          matrix.rotation.set(0,0,Math.atan2(22*drop*drop*u,32));matrix.updateMatrix()
          foam.setMatrixAt(n++,matrix.matrix)
        }
      }
      curtains.count=cn;curtains.visible=cn>0;if(cn)curtains.instanceMatrix.needsUpdate=true
      foam.count=n;foam.instanceMatrix.needsUpdate=true
    }
    for(let i=falling.length-1;i>=0;i--){
      const {a,p,v}=falling[i],t=falling[i].age+=dt
      v.y-=15*dt;p.addScaledVector(v,dt)
      matrix.position.copy(p);matrix.scale.copy(a.size)
      matrix.rotation.set(.31*t,sin(a.id)*.62*t,t*.84)
      if(t>7||p.y<-23||!offshore(p.x,p.z)&&p.y<.3){
        matrix.scale.setScalar(0);falling.splice(i,1)
      }
      matrix.updateMatrix();mesh.setMatrixAt(a.id,matrix.matrix)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  function reset(){
    for(const b of blocks)b.load=b.stage=0
    for(const tf of transformers){tf.dead=false;tf.hp=45;tf.fuse=-1;tf.group.visible=true}
    for(const p of puffPool){p.active=false;p.age=0}
    blasts.length=0;puffMesh.count=0;puffMesh.visible=false
    leaks.length=falling.length=foam.count=curtains.count=time=0
    curtains.visible=false;bore.visible=false
    breachAlerted=chainStarted=false
    flood.front=flood.open=0;flood.level=-5.02;pool.position.y=flood.head=46
    parts.forEach(put);mesh.instanceMatrix.needsUpdate=true
  }
  return {ray:cast,damage,update,reset,flood,get targetPos(){return new V(damX-20,24,center)}}
}
