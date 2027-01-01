import {DECK_Y} from './altitude36.js'
import * as T from 'three'
import {carrier34} from './carrier34.js'
import {makeMeridian} from './carrier33model.js'
const V=T.Vector3,home=new V(-364,DECK_Y,-242),down=new V(0,-1,0)
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const axes=['x','y','z']

// Rays are in ship space. Return the centre of the swept sphere, as for
// the game's city contact solver. Ignore inside-out and tangential contacts.
function boxHit(o,d,b,r,max,n){
  let near=-Infinity,far=max,axis,side
  for(const key of axes){
    const lo=b.min[key]-r-o[key],hi=b.max[key]+r-o[key],v=d[key]
    if(Math.abs(v)<1e-8){
      if(lo>0||hi<0)return Infinity
      continue
    }
    const start=(v>0?lo:hi)/v
    if(start>near){near=start;axis=key;side=v>0?-1:1}
    far=Math.min(far,(v>0?hi:lo)/v)
    if(near>far)return Infinity
  }
  if(near<-.00001)return Infinity
  n.set(0,0,0)[axis]=side
  return Math.max(0,near)
}
// Separate volumes for the intake lip, rotating blade disk and hub.
function fanHit(o,d,f,r,max,n){
  const x=o.x-f.x,z=o.z-f.z,a=d.x*d.x+d.z*d.z,b=x*d.x+z*d.z,c=x*x+z*z
  let best=Infinity
  function cylinder(inner,outer,lo,hi){
    inner=Math.max(0,inner-r);outer+=r;lo-=r;hi+=r
    if(Math.abs(d.y)>1e-8){
      const t=((d.y>0?lo:hi)-o.y)/d.y
      if(t>=0&&t<=max&&t<best){
        const len=t*(a*t+2*b)+c
        if(len>=inner*inner&&len<=outer*outer){
          best=t;n.set(0,d.y>0?-1:1,0)
        }
      }
    }
    if(a<1e-8)return
    for(let i=0;i<(inner>0?2:1);i++){
      const radius=i?inner:outer,det=b*b-a*(c-radius*radius)
      if(det<0)continue
      const t=(-b+(i?1:-1)*Math.sqrt(det))/a
      if(t<0||t>max||t>=best)continue
      const y=o.y+t*d.y
      if(y<lo||y>hi)continue
      best=t
      n.set(x+t*d.x,0,z+t*d.z).multiplyScalar((i?-1:1)/radius)
    }
  }
  cylinder(24.6,33,-10,1.56)
  cylinder(0,24.6,-4,-1.7)
  cylinder(0,4.35,-7.8,1.6)
  return best
}
function volumeDistance(p,b){
  const x=Math.max(0,b.min.x-p.x,p.x-b.max.x)
  const y=Math.max(0,b.min.y-p.y,p.y-b.max.y)
  const z=Math.max(0,b.min.z-p.z,p.z-b.max.z)
  return Math.sqrt(x*x+y*y+z*z)
}
export function carrier33(scene,hooks={}){
  const startHome=hooks.home?new V(...hooks.home):home
  const root=new T.Group()
  root.name='Meridian'
  scene.add(root)
  const {fans,panels,colliders,refresh,lod,fragment,setRotors}=makeMeridian(root)
  const parts=[...panels,...fans]
  const inverse=new T.Quaternion(),origin=new V(),direction=new V(),candidate=new V(),normal=new V()
  const local=p=>p.clone().sub(root.position).applyQuaternion(inverse)
  const world=p=>p.clone().applyQuaternion(root.quaternion).add(root.position)
  const ground=(x,z)=>hooks.ground?.(x,z)??0
  let falling,wrecked,activeFans,remaining,clock,shake,fallSpeed,pitchVel,rollVel,pitchLoss,rollLoss
  let emergencyTime,nextSpark,nextRotor=0,nextBlast=0,smokeTick=0
  // Turbulent procedural fBM billowing smoke/fire plume pool (ZERO soft orange polka-dot circles!)
  const smokeMax=128,smokeGeo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  const sPos=new T.InstancedBufferAttribute(new Float32Array(smokeMax*4),4)
  const sInfo=new T.InstancedBufferAttribute(new Float32Array(smokeMax*4),4)
  smokeGeo.setAttribute('sp',sPos);smokeGeo.setAttribute('si',sInfo);smokeGeo.instanceCount=0
  const smokeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 sp,si;varying vec2 vUv;varying vec4 vInfo;
      void main(){vec4 c=modelViewMatrix*vec4(sp.xyz,1.);float co=cos(si.x),sn=sin(si.x);
      vUv=position.xy;vInfo=si;c.xy+=mat2(co,sn,-sn,co)*position.xy*sp.w;gl_Position=projectionMatrix*c;}`,
    fragmentShader:`varying vec2 vUv;varying vec4 vInfo;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*noise(p);p*=2.13;a*=.5;}return s;}
      void main(){
        vec2 uv=vUv*2.;float r=length(uv);
        float n=fbm(uv*2.3+vInfo.w*13.7);
        float cloud=1.-smoothstep(.26,.94,r+(n-.48)*.62);
        if(cloud<.02)discard;
        float shade=.35+.65*(.5+.5*uv.y)*(.65+.5*n);
        vec3 smoke=mix(vec3(.04,.045,.055),vec3(.24,.24,.25),shade);
        float heat=clamp((1.-r*1.25)*(.65+n*.9),0.,1.);
        vec3 fire=mix(vec3(.95,.14,.01),vec3(2.4,1.15,.22),heat*heat);
        // Dark soot jacket around fiery core so explosions read cinematic, never neon dots!
        float fMask=vInfo.z*smoothstep(.25,.78,heat);
        gl_FragColor=vec4(mix(smoke,fire,fMask),cloud*vInfo.y);
      }`
  })
  const smokeMesh=new T.Mesh(smokeGeo,smokeMat)
  smokeMesh.name='Meridian • damage plumes';smokeMesh.frustumCulled=false;smokeMesh.renderOrder=4
  const puffs=[]
  // Tumbling jagged steel hull shrapnel pool burst on panel failure, hull blasts & impact!
  const shardMax=110,shardGeo=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1,1,1))
  const shMat=new T.MeshStandardMaterial({color:0x363d46,metalness:.75,roughness:.45,side:T.DoubleSide})
  const shardMesh=new T.InstancedMesh(shardGeo,shMat,shardMax)
  shardMesh.name='Meridian • torn shrapnel';shardMesh.frustumCulled=false;shardMesh.count=0
  const shards=[],_q=new T.Quaternion(),_e=new T.Euler(),_m=new T.Matrix4(),_s=new V()
  function emitShards(pt,count,spread=18,speed=28){
    if(!shardMesh.parent)scene.add(shardMesh)
    for(let i=0;i<count;i++){
      if(shards.length>=shardMax)shards.shift()
      const a=Math.random()*Math.PI*2,sp=speed*(.35+Math.random()*.8)
      shards.push({
        x:pt.x+(Math.random()-.5)*spread,y:pt.y+Math.random()*4,z:pt.z+(Math.random()-.5)*spread,
        vx:Math.cos(a)*sp,vy:8+Math.random()*speed*.95,vz:Math.sin(a)*sp,
        rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,
        wx:(Math.random()-.5)*7,wy:(Math.random()-.5)*7,wz:(Math.random()-.5)*7,
        sx:1.8+Math.random()*4.8,sy:.28+Math.random()*.55,sz:1.2+Math.random()*3.8,
        age:0,life:2.8+Math.random()*2.8
      })
    }
  }
  function tickShards(dt){
    if(!shards.length){if(shardMesh.parent)shardMesh.removeFromParent();return}
    for(let i=shards.length-1;i>=0;i--){
      const s=shards[i];s.age+=dt
      if(s.age>=s.life){shards.splice(i,1);continue}
      const floor=ground(s.x,s.z)+.2
      if(s.y>floor){
        s.vy-=26*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt
        s.rx+=s.wx*dt;s.ry+=s.wy*dt;s.rz+=s.wz*dt
        if(s.y<floor){s.y=floor;s.vx*=.25;s.vz*=.25;s.vy=0;s.wx=s.wy=s.wz=0}
      }
    }
    let n=0
    for(const s of shards){
      _e.set(s.rx,s.ry,s.rz);_q.setFromEuler(_e);_s.set(s.sx,s.sy,s.sz)
      _m.compose(origin.set(s.x,s.y,s.z),_q,_s)
      shardMesh.setMatrixAt(n++,_m)
    }
    shardMesh.count=n;shardMesh.instanceMatrix.needsUpdate=true
    if(!n&&shardMesh.parent)shardMesh.removeFromParent()
  }
  function emitPlume(pt,size,life,fire=0,vy=8){
    if(!smokeMesh.parent)scene.add(smokeMesh)
    if(puffs.length>=smokeMax)puffs.shift()
    puffs.push({x:pt.x+(Math.random()-.5)*size*.38,y:pt.y,z:pt.z+(Math.random()-.5)*size*.38,
      vx:(Math.random()-.5)*5,vy:vy+Math.random()*5,vz:(Math.random()-.5)*5,
      size,age:0,life,rot:Math.random()*6.28,fire,seed:Math.random()})
  }
  function tickPlumes(dt){
    if(!puffs.length){if(smokeMesh.parent)smokeMesh.removeFromParent();return}
    for(let i=puffs.length-1;i>=0;i--){
      const p=puffs[i];p.age+=dt
      if(p.age>=p.life){puffs.splice(i,1);continue}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy+=dt*2.4
    }
    let n=0
    for(const p of puffs){
      const f=p.age/p.life
      sPos.setXYZW(n,p.x,p.y,p.z,p.size*(.55+f*1.65))
      sInfo.setXYZW(n++,p.rot+f*.85,(1-f*f)*(p.fire?.95:.72),p.fire*(1-f*.55),p.seed)
    }
    smokeGeo.instanceCount=n
    sPos.needsUpdate=sInfo.needsUpdate=true
    if(!n&&smokeMesh.parent)smokeMesh.removeFromParent()
  }
  const broken=carrier34(scene,root,parts,colliders,home,hooks,fragment,ground,boxHit,fanHit,emitPlume)
  function overFan(x,z){
    for(const f of fans)if(f.hp&&(x-f.x)**2+(z-f.z)**2<33.45**2)return true
    return false
  }
  function hover(p,v){
    if(wrecked||falling||p.distanceToSquared(root.position)>165**2)return false
    const l=origin.subVectors(p,root.position).applyQuaternion(inverse)
    if(l.y< -2.35||l.y>3.25||!overFan(l.x,l.z))return false
    normal.set(0,1,0).applyQuaternion(root.quaternion)
    p.addScaledVector(normal,3.25-l.y)
    v.addScaledVector(normal,-Math.min(0,v.dot(normal)))
    return true
  }
  function deckAt(x,z){
    if(falling||wrecked||overFan(x,z))return false
    for(const p of panels)if(p.hp&&Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)return true
    return false
  }
  function ray(o,d,limit=Infinity,r=0){
    if(wrecked||d.lengthSq()<1e-14)return null
    const l=origin.subVectors(o,root.position)
    const t=clamp(-l.dot(d),0,limit)
    if(l.lengthSq()+t*(t+2*l.dot(d))>(165+r)**2)return null
    l.applyQuaternion(inverse)
    direction.copy(d).applyQuaternion(inverse)
    let best=limit,found=null
    for(const b of colliders){
      if(!b.part.hp)continue
      if(best<12&&(l.x<b.min.x-best-r||l.x>b.max.x+best+r||
        l.z<b.min.z-best-r||l.z>b.max.z+best+r||l.y<b.min.y-best-r||l.y>b.max.y+best+r))continue
      const hit=boxHit(l,direction,b,r,best,candidate)
      if(hit!==Infinity&&hit<=best){found=b.part;best=hit;normal.copy(candidate)}
    }
    for(const f of fans){
      if(!f.hp)continue
      if(Math.abs(l.x-f.x)>33+best+r||Math.abs(l.z-f.z)>33+best+r)continue
      const hit=fanHit(l,direction,f,r,best,candidate)
      if(hit!==Infinity&&hit<=best){found=f;best=hit;normal.copy(candidate)}
    }
    if(!found)return null
    return {carrier:true,distance:best,point:o.clone().addScaledVector(d,best),
      normal:normal.clone().applyQuaternion(root.quaternion),
      fan:found.duct?fans.indexOf(found):-1,panel:found.duct?-1:panels.indexOf(found)}
  }
  function drop(p,dir){
    broken.release([p],fallSpeed,dir)
  }
  // A fan has a secondary attachment to the forward/aft nacelle jaw.
  // When shots sever a whole arm, its disconnected pieces must fall too.
  const neighbors=new Map(parts.map(p=>[p,[]]))
  for(const a of panels)for(const b of parts){
    if(a===b)continue
    if(b.duct){
      if(a.x*b.x<=0||!(Math.abs(a.x)===92||Math.abs(a.x)===56&&a.z*b.z>0))continue
      neighbors.get(b).push(a)
    }else{
      const dx=Math.abs(a.x-b.x)-(a.w+b.w)/2,dz=Math.abs(a.z-b.z)-(a.d+b.d)/2
      if(dx>0||dz>0||dx===0&&dz===0)continue
    }
    neighbors.get(a).push(b)
  }
  function sever(dir){
    const unvisited=new Set(parts.filter(p=>p.hp))
    let body=[]
    for(const start of unvisited){
      const island=[start]
      unvisited.delete(start)
      for(const p of island)for(const n of neighbors.get(p))if(unvisited.delete(n))island.push(n)
      if(body.length<island.length)body=island
    }
    for(const p of parts)if(p.hp&&!body.includes(p)){
      p.hp=0;refresh(p);drop(p,dir)
    }
  }
  function rebalance(){
    const before=activeFans
    activeFans=remaining=rollLoss=pitchLoss=0
    for(const p of panels)if(p.hp)remaining++
    for(const f of fans){
      if(f.hp)activeFans++
      else {rollLoss-=Math.sign(f.x);pitchLoss+=Math.sign(f.z)}
    }
    if(falling)return
    const diagonal=activeFans===2&&!rollLoss&&!pitchLoss
    falling=activeFans<2||activeFans===2&&!diagonal||remaining<=6
    if(falling||activeFans!==before){
      shake=1
      emergencyTime=0
      rollVel+=rollLoss*.24
      pitchVel+=pitchLoss*.22
      hooks.notify?.(falling?'Skycarrier   /   Evacuate deck':diagonal?
        'Skycarrier   /   Emergency lift':'Skycarrier   /   Thrust redistributed',2.45)
    }
  }
  function damage(point,radius,dir){
    if(wrecked||!(radius>0)||point.distanceToSquared(root.position)>(165+radius)**2)return 0
    const v=local(point)
    for(const p of panels)p.dist=Infinity
    for(const b of colliders)if(b.part.hp)b.part.dist=Math.min(b.part.dist,volumeDistance(v,b))
    for(const f of fans){
      const h=Math.hypot(v.x-f.x,v.z-f.z)
      f.dist=Math.hypot(Math.max(0,h-33),Math.max(0,v.y-1.6,-10-v.y))
    }
    let count=0,lost=false
    for(const p of parts){
      if(!p.hp||p.dist>=radius)continue
      const proximity=1-p.dist/radius
      const amount=(radius*3.4+1)*proximity*proximity
      if(amount<.1)continue
      p.hp=Math.max(0,p.hp-amount)
      count++
      if(!p.hp){drop(p,dir);lost=true}
      refresh(p)
    }
    if(lost){if(!falling)sever(dir);rebalance()}
    if(count&&clock>=nextSpark){
      hooks.spark?.(point.clone(),lost?2.45:clamp(radius*.17,.5,1.48))
      nextSpark=clock+.17
    }
    return count
  }
  function crash(){
    wrecked=true;falling=false;root.visible=false
    broken.split(fallSpeed,neighbors)
    for(const part of parts)part.hp=0
    remaining=activeFans=0
    hooks.notify?.('Skycarrier   /   Lost',2.4)
    // Colossal crash fireball + billowing smoke column + torn flying steel shrapnel!
    for(let i=0;i<24;i++){
      const ang=i*Math.PI*2/24,r=14+Math.random()*58
      const pt=new V(root.position.x+Math.cos(ang)*r,ground(root.position.x,root.position.z)+8,root.position.z+Math.sin(ang)*r)
      emitPlume(pt,40+Math.random()*34,3.2+Math.random()*2.0,i%3===0?1:0,14)
    }
    emitShards(root.position.clone().setY(ground(root.position.x,root.position.z)+12),64,65,42)
    hooks.spark?.(root.position.clone().setY(ground(root.position.x,root.position.z)+8),5.5)
  }
  function flight(dt){
    emergencyTime+=dt
    shake*=Math.exp(-dt*1.14)
    const diag=activeFans===2&&!falling
    const t=emergencyTime
    let pitch=0,roll=0
    if(falling){
      fallSpeed+=dt*14
      root.position.y-=fallSpeed*dt
      // Dramatic pitched crash drift kept within the deck footprint zone.
      root.position.x+=clamp(rollLoss,-1,1)*dt*.35
      root.position.z-=clamp(pitchLoss||.4,-1,1)*dt*.8
      pitch=clamp(pitchLoss||.28,-1,1)*.62
      roll=clamp(rollLoss,-1,1)*.66
    }else if(diag){
      const sign=fans[0].hp?1:-1
      // Oscillate about the axis joining the two surviving motors.
      roll=.078*Math.sin(t*1.7)+.031*Math.sin(t*2.9)
      pitch=sign*roll*1.55
      root.position.y+=((home.y-11+2.6*Math.sin(t*1.53))-root.position.y)*(1-Math.exp(-dt*1.26))
    }else if(activeFans===3){
      roll=rollLoss*(.039+.11*shake)
      pitch=pitchLoss*(.04+.103*shake)
      root.position.y+=((home.y-2-5*shake)-root.position.y)*(1-Math.exp(-dt*2.5))
    }
    const e=root.rotation
    const stiffness=falling?2:13,damp=falling?2.4:5
    rollVel+=(stiffness*(roll-e.z)-damp*rollVel)*dt
    pitchVel+=(stiffness*(pitch-e.x)-damp*pitchVel)*dt
    e.set(e.x+pitchVel*dt,0,e.z+rollVel*dt)
    inverse.copy(root.quaternion).invert()
    if(!falling)return
    if(broken.shipContact(fallSpeed,dt)||root.position.y<=ground(root.position.x,root.position.z)+1)crash()
  }
  function update(dt,pos,standing=false){
    clock+=dt
    broken.update(dt)
    // Emit progressive damage smoke/fire plumes from wounded turbines & breached hull!
    smokeTick-=dt
    if(smokeTick<=0){
      smokeTick=.14
      if(!wrecked){
        for(const f of fans)if(f.hp<f.maxHp*.78){
          const wp=world(f.point)
          emitPlume(wp,f.hp<=0?24:14,f.hp<=0?2.6:1.7,Math.random()<.42?1:0,f.hp<=0?14:9)
        }
        if(falling){
          for(let j=0;j<2;j++){
            const rx=(Math.random()-.5)*110,rz=(Math.random()-.5)*110
            emitPlume(world(new V(rx,1,rz)),22,2.2,Math.random()<.5?1:0,10)
          }
          if(clock>=nextBlast){
            nextBlast=clock+.28+Math.random()*.22
            const bx=world(new V((Math.random()-.5)*90,2,(Math.random()-.5)*90))
            emitPlume(bx,38,1.7,1,16)
            emitShards(bx,8,14,24)
            hooks.spark?.(bx,3.4)
          }
        }
      }
    }
    tickPlumes(dt)
    tickShards(dt)
    if(wrecked)return
    const nearby=!pos||root.position.distanceToSquared(pos)<430**2
    lod(nearby)
    // Keep the physics clock exact. Only distant visual transforms run at 24 Hz.
    const drawRotors=nearby||clock>=nextRotor
    if(drawRotors)nextRotor=clock+1/24
    if(activeFans!==4||falling){
      let boot=null
      if(standing&&pos&&pos.distanceToSquared(root.position)<160**2&&!falling){
        const foot=local(pos)
        if(Math.abs(foot.y)<.064&&deckAt(foot.x,foot.z))boot=foot
        else if(ray(pos.clone().addScaledVector(down,-.08),down,.16)?.normal.y>.7)boot=foot
      }
      for(let left=dt;left>0&&!wrecked;left-=1/60)flight(Math.min(left,1/60))
      if(boot)pos.copy(world(boot))
    }
    for(let i=0;i<4;i++){
      const f=fans[i]
      if(!f.hp)continue
      const rate=(falling?2.6:activeFans===4?4.1:activeFans===3?5.25:6.14)*(.5+.5*f.hp/f.maxHp)
      f.speed+=(rate-f.speed)*(1-Math.exp(-dt*3))
      f.spin.rotation.y+=(i===0||i===3?1:-1)*f.speed*dt
    }
    if(drawRotors)setRotors()
  }
  function reset(){
    broken.reset()
    puffs.length=0;smokeGeo.instanceCount=0;smokeTick=nextBlast=0
    if(smokeMesh.parent)smokeMesh.removeFromParent()
    shards.length=0;shardMesh.count=0
    if(shardMesh.parent)shardMesh.removeFromParent()
    falling=wrecked=false
    nextRotor=clock=shake=fallSpeed=pitchVel=rollVel=pitchLoss=rollLoss=emergencyTime=nextSpark=0
    activeFans=4;remaining=panels.length
    root.position.copy(startHome)
    root.rotation.set(0,0,0)
    root.visible=true
    inverse.identity()
    for(const p of parts){
      if(p.hp!==p.maxHp){p.hp=p.maxHp;refresh(p)}
      if(p.duct){p.spin.rotation.y=0;p.speed=4.1}
    }
    lod(true)
    root.updateMatrixWorld(true)
  }
  function stats(){
    const state=p=>({point:world(p.point).toArray(),hp:p.hp,maxHp:p.maxHp,active:p.hp>0,...(p.duct?{speed:p.speed}:{})})
    return {position:root.position.toArray(),pitch:root.rotation.x,roll:root.rotation.z,falling,wrecked,
      activeFans,sections:panels.length,remaining,...broken.stats(),fans:fans.map(state),panels:panels.map(state)}
  }
  reset()
  return {root,ray,rubbleRay:broken.rubbleRay,damage,update,reset,stats,hover,deckAt,world,local,get falling(){return falling},get wrecked(){return wrecked}}
}
