import {buildMcuArmor} from './mcu-armors.js'
import {armors} from './armors/index.js'
import * as T from 'three'

// Phase 0 architecture lock: every suit reads its geometry, palette, scale, flight profile,
// underwater seal status, and explicit opt-in loadout (no default fallback suite!) directly
// from its isolated module in src/armors/NN-*.js.
export const finishes=armors.map(a=>a.finish)
export const zonePalettes=armors.map(a=>a.zonePalette)
export const suits=armors.map(a=>({
  title:a.title,spec:a.spec,cruise:a.cruise,boost:a.boost,damage:a.damage,charge:a.charge,
  jet:a.jet,mark:a.mark,codename:a.codename,film:a.film,group:a.group,
  color:a.finish[7],scale:a.scale||1,
  throttle:a.throttle??4.1,run:a.run??6.9,sprint:a.sprint??12.6,
  carry:a.carry??0,gauntlet:a.gauntlet??1,guard:a.guard??.18,
  tip:a.tip||'',
  underwater:!!a.underwater,
  waterLimit:a.waterLimit,
  loadout:{...(a.loadout||{})},
  signature:a.signature?{...a.signature}:null
}))

// Panels are drawn in millimetres. Build a single indexed mesh per joint so
// even the intricate accessory packs are cheap to exhibit in the hangar.
const {sin,cos,PI,max,min,abs,exp}=Math
const TAU=2*PI
const clip=x=>max(0,min(1,x))
const v=(x,y,z)=>new T.Vector3(x,y,z)
const white=new T.Color(0xffffff)
function panelSet(index){
  const rgb=finishes[index].map((c,i)=>{
    const col=new T.Color(c)
    if(i===7||i===8)col.lerp(white,i===7?.06:.28).multiplyScalar(2.5)
    return col
  })
  const matProps=index===2
    ?{metalness:.78,roughness:.27,clearcoat:.34,clearcoatRoughness:.20,envMapIntensity:.40}
    :index===8
    ?{metalness:.36,roughness:.74,clearcoat:0.0,clearcoatRoughness:.95,envMapIntensity:.28}
    :{metalness:.72,roughness:.33,clearcoat:.14,clearcoatRoughness:.30,envMapIntensity:.58}
  const mat=new T.MeshPhysicalMaterial({...matProps,side:T.DoubleSide,vertexColors:true})
  mat.name='SteelGear'+index
  const grainAmp=index===8?'.11':'.048'
  const rimAmp=index===8?'0.025+0.03*pow(grim,2.0)':'0.08+0.12*pow(grim,2.0)'
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=`varying vec3 vGearPos;\n`+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvGearPos=position;`)
    shader.fragmentShader=`varying vec3 vGearPos;\n`+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=roughness;
        vec3 gp=fract(floor(vGearPos*520.)*.1031);
        gp+=dot(gp,gp.zyx+33.33);
        float ggrain=fract((gp.x+gp.y)*gp.z)-.5;
        roughnessFactor=clamp(roughnessFactor+${grainAmp}*ggrain,0.14,0.92);
      `)
      .replace('#include <emissivemap_fragment>',`
        float peak=max(vColor.r,max(vColor.g,vColor.b));
        totalEmissiveRadiance+=vColor.rgb*smoothstep(1.05,1.8,peak);
        float grim=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
        float opaque=1.0-smoothstep(0.95,1.15,peak);
        totalEmissiveRadiance+=vColor.rgb*opaque*(${rimAmp});
      `)
  }
  const modules=[]
  function part(parent,s,offset,driver){
    const xyz=[],color=[],normals=[],ix=[]
    const mesh=new T.Mesh(new T.BufferGeometry(),mat)
    mesh.position.set(s*offset[0]*.001,offset[1]*.001,offset[2]*.001)
    mesh.name=mat.name
    mesh.castShadow=true
    function add(p,n,c){
      xyz.push(s*p.x*.001,p.y*.001,p.z*.001)
      normals.push(s*n.x,n.y,n.z)
      color.push(c.r,c.g,c.b)
    }
    function surface(c,a,b,d,e){
      const N=v(0,0,0).subVectors(b,a).cross(v(0,0,0).subVectors(d,a))
      if(N.lengthSq()<1e-8)return
      N.normalize()
      const i=xyz.length/3
      add(a,N,rgb[c]);add(b,N,rgb[c]);add(d,N,rgb[c])
      if(s>0)ix.push(i,i+1,i+2);else ix.push(i,i+2,i+1)
      if(e){add(e,N,rgb[c]);if(s>0)ix.push(i,i+2,i+3);else ix.push(i,i+3,i+2)}
    }
    // A convex inset face and three rings form the bevel and return edges.
    function plate(c,poly,z,depth,edge=3,tilt=0,axis=0){
      const center=poly.reduce(([a,b],[x,y])=>[a+x/poly.length,b+y/poly.length],[0,0])
      function map(x,y,h){
        const lift=z+h+tilt*(x-center[0])
        return axis===1?v(lift,y,x):axis===2?v(x,lift,y):v(x,y,lift)
      }
      const r=(f,h)=>poly.map(([x,y])=>map(x+(center[0]-x)*f,y+(center[1]-y)*f,h))
      const face=r(.075,0),lip=r(0,-depth*.18),rear=r(.025,-depth*.8),back=r(.08,-depth)
      const mid=map(...center,0),backMid=map(...center,-depth)
      for(let j=0;j<poly.length;j++){
        const k=(j+1)%poly.length
        surface(c,mid,face[j],face[k]);surface(edge,face[k],face[j],lip[j],lip[k])
        surface(5,lip[k],lip[j],rear[j],rear[k]);surface(edge,rear[k],rear[j],back[j],back[k])
        surface(c,backMid,back[k],back[j])
      }
    }
    // Ring, segmented collar or inset turbine with chamfered front edge.
    function ring(c,x,y,z,r,w,h,n=24,a=0,len=TAU,axis=0){
      function at(i,j,k){
        const angle=a+i*len/n
        const u=(r+j)*cos(angle),b=(r+j)*sin(angle)
        return axis===1?v(x+k,y+b,z+u):axis===2?v(x+u,y+k,z+b):v(x+u,y+b,z+k)
      }
      const wall=(color,i,j,k,l,m)=>surface(color,at(i,j,k),at(i+1,j,k),at(i+1,l,m),at(i,l,m))
      for(let i=0;i<n;i++){
        wall(c,i,-w,0,-w,-h);wall(c,i,-w,0,-w*.16,0)
        wall(c===7?8:3,i,-w*.16,0,0,-h*.15)
        wall(5,i,0,-h*.15,0,-h);wall(c,i,0,-h,-w,-h)
      }
      if(len<TAU)for(const e of [0,n])surface(3,at(e,-w,-h),at(e,0,-h),at(e,0,0),at(e,-w,0))
    }
    function done(){
      const g=mesh.geometry
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      g.setAttribute('color',new T.Float32BufferAttribute(color,3))
      g.setIndex(ix)
      g.computeBoundingSphere()
      modules.push({mesh,parent,driver,s})
    }
    return {plate,ring,done}
  }
  return {part,modules,rgb,mat}
}

function buildAccessories(index,bones){
  return buildMcuArmor(index,bones,panelSet(index))
}

// Arc patterns on active gauntlets. Flight exhaust is attached in hero.js.
const drives=[
  [3,0,.2,.11,11],[2,1.3,.04,.16,18],[6,0,.31,.23,7],
  [2,-.4,.15,.25,-11],[4,.3,.49,.19,7],[3,2,.22,.21,13],
  [1,.75,.19,.12,-13],[4,-1.7,.1,.11,23],[6,.2,.4,.14,-17],
  [5,2,.09,.13,11],[2,.06,.12,.41,18],[3,-2.5,.11,.21,-18],
  [8,0,.28,.14,6],[4,-.78,.13,.22,19],[7,.98,.12,.08,-24],
  [5,-2.14,.36,.086,26],[4,.74,.49,.30,-8],[8,1.07,.28,.126,15],
  [2,-.63,.32,.32,-7],[6,.16,.09,.38,9],[3,2.32,.08,.102,28],
  [4,-1.16,.41,.13,-13],[6,-.54,.48,.17,16],[8,1.91,.15,.092,-19],[3,-1.69,.23,.23,-12], [7,1.73,.11,.14,18], [5,-.32,.19,.32,-24]
]
function ribbonsGeometry(){
  const p=[],indices=[]
  for(let i=0;i<8;i++){
    for(let j=0;j<=32;j++){
      const n=p.length/3
      p.push(-1,j/32,i,1,j/32,i)
      if(j<32)indices.push(n,n+1,n+2,n+1,n+3,n+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setIndex(indices)
  return geo
}
function driveFx(rig){
  const geometry=ribbonsGeometry()
  const t={value:0},tint={value:new T.Color()},shape={value:new T.Vector4()},rate={value:1}
  function material(){
    const material=new T.ShaderMaterial({
      uniforms:{t,tint,shape,rate},
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
       uniform vec4 shape;
       uniform float t,rate;
       varying vec3 v;
       void main(){
         float side=position.x, x=position.y, lane=position.z;
         float count=shape.x;
         float pulse=t*rate;
         vec3 p;
         float angle=(lane+x*.82)*6.283185/count+pulse*.41;
         float q=.5+.5*sin(pulse*.9+lane*2.);
         float taper=sin(x*3.141593);
         float drum=sin(angle*(2.+floor(count*.6))-pulse);
         float radius=.108*(.74+.28*q+.22*shape.z*drum)+side*(.012+.033*shape.w)*(.53+.47*taper);
         p=vec3(radius*cos(angle),radius*sin(angle),-.038-q*.037-.017*x*shape.y);
         v=vec3(side,.98+.91*q,.22+.78*taper);
         if(lane>=count)p=vec3(0.);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
       fragmentShader:`
         uniform vec3 tint;
         varying vec3 v;
         void main(){
           // Covered MSAA samples on narrow ribbons may extrapolate past
           // the edge. An additive plume must never subtract from the sky.
           float fade=max(0.,1.-v.x*v.x)*max(v.y,0.)*clamp(v.z,0.,1.);
           gl_FragColor=vec4(mix(tint,vec3(1.),.14*clamp(v.z,0.,1.)),fade);
         }`
    })
    material.name='Drive ribbons'
    return material
  }
  const arc=material()
  function attach(parent,material){
    const mesh=new T.Mesh(geometry,material)
    mesh.visible=false
    mesh.frustumCulled=false
    parent.add(mesh)
    return mesh
  }
  const hands=[]
  for(const palm of rig.palms)hands.push(attach(palm,arc))
  return {set(i){
    const [count,winding,wave,width,speed]=drives[i]
    tint.value.setHex(suits[i].color)
    shape.value.set(count,winding,wave,width)
    rate.value=speed
  },update(time,fire,left,dual,hit,fist){
    t.value=time
    for(let i=0;i<hands.length;i++){
      const m=hands[i]
      m.visible=fire>.04&&(dual||i===left)
      if(!m.visible)continue
      // The leading edge of a closed hand is the knuckle row. A palm
      // discharge keeps the original emitter origin and forward axis.
      if(fist){
        m.position.set(0,-.045,.025)
        m.rotation.x=-PI*.5
        m.scale.setScalar(.29+.21*fire+.21*hit)
      }else{
        m.position.set(0,0,0)
        m.rotation.x=0
        m.scale.setScalar(.28+.62*fire+.82*hit)
      }
      m.rotation.z=(i?-1:1)*time*rate.value*.18
    }
  }}
}

// A pose set per suit: left/right arm pitch, outward opening, elbow bend,
// knee differential, shoulder roll, oscillation, release arc and recoil.
// These describe a whole motion (wind-up, transfer, return) rather than a tint.
const movement=[
  [ .06, .04, .02, .04, .05, .02, 3.2, .08, .03],
  [-.17,-.22,-.16,-.10, .02,-.05, 6.8,-.12, .04],
  [ .35, .28, .09, .43, .16, .03, 2.8, .14, .16],
  [ .86,-.18,-.08, .09, .21, .19, 3.9, .18, .07],
  [ .23, .23, .36, .34, .18, .02, 3.5, .26, .08],
  [-.12,-.12, .23, .11, .26,-.04, 2.4,-.17, .11],
  [-.25, .46,-.05, .61, .22,-.23, 3.3, .11, .05],
  [ .02, .02, .55, .07, .08, .06, 5.3,-.25, .05],
  [ .38, .43, .01, .59, .12, .01, 4.5, .24, .20],
  [ .02, .14, .26, .16, .27, .14, 2.9,-.21, .07],
  [ .52,-.09, .04, .52, .33, .24, 4.4, .19, .09],
  [ .58, .63, .18, .07, .04,-.11, 6.1,-.28, .06],
  [ .12, .11, .11, .73, .14,-.03, 2.6,-.13, .22],
  [-.18, .42, .11, .03, .17,-.16, 5.6, .28, .08],
  [ .20,-.16, .29, .21, .32, .09, 6.8,-.14, .13],
  [-.23,-.24, .12, .14, .17,-.14, 7.7, .23, .046],
  [ .45, .29, .20, .58, .24, .08, 2.7,-.14, .154],
  [ .16, .46, .42, .25, .16,-.09, 4.1, .25, .088],
  [ .03, .04, .63, .18, .07, .01, 2.2,-.19, .053],
  [ .48, .55, .14, .62, .29, .06, 2.5, .15, .203],
  [-.11,-.18,-.07, .02, .12,-.07, 8.3, .11, .049],
  [ .19, .48, .24, .33, .28,-.15, 3.8,-.25, .122],
  [ .27, .09, .38, .11, .19, .13, 5.2, .22, .074],
  [ .31, .33, .19, .48, .11, .02, 4.7,-.09, .136],
  [ .64,-.22, .02, .22, .26, .21, 3.1,-.28, .065],
  [.17,.21,.65,.16,.13,.087,3.54,.21,.124], [.43,.56,.18,.41,.13,.18,4.35,-.18,.19]
]
export function suitRig(rig){
  const {spine,head,limbs}=rig
  const packages=new Map(),jets=driveFx(rig)
  const k={t:0,glide:0,boost:0,hit:0,rotor:0,brake:0}
  let idx=-1,parts=[],recovery=0,flight=0
  function set(index){
    if(idx===index)return
    for(const {mesh,parent} of parts)parent.remove(mesh)
    idx=index
    if(!packages.has(index))packages.set(index,buildAccessories(index,rig))
    parts=packages.get(index)
    for(const {mesh,parent} of parts)parent.add(mesh)
    recovery=flight=k.rotor=k.brake=0
    jets.set(index)
  }
  function pose(state,dt){
    if(idx<0)set(0)
    const {time:t=0,fly=0,speed=0,boost=0,phase=0,action='idle',fire=0}=state
    const [left,right,open,bend,knee,roll,freq,sweep,kick]=movement[idx]
    const posed=state.statue||state.showcase
    const inAir=posed?0:clip(+fly)
    const beat=sin(t*freq)
    const active=/^(pulse|beam|flame|salvo|chest|shock|fracture|punch|cross|uppercut|parry|kick|slam)$/.test(action)
    const contact=clip(phase)
    const wind=active?sin(PI*min(1,contact*2.7)):0
    const release=active?sin(PI*clip((contact-.21)/.79)):0
    const cycle=active?clip(max(wind,release)):0
    const fist=action==='punch'||action==='cross'||action==='uppercut'
    const solo=action==='pulse'||fist
    const palm=solo||/^(beam|flame|fracture|shock)$/.test(action)
    const attack=posed?0:max(fire,cycle)
    // The trigger alternates, but the melee clip determines which fist leads.
    const hand=fist?(action==='cross'?0:1):action==='parry'?1:action==='pulse'||fire?state.hand|0:0
    const strength=clip(.31+speed*.021+.33*boost)
    const ease=Math.min(.09,Math.max(0,dt||0))
    recovery=posed?0:max(attack,recovery*exp(-ease*16))
    flight=posed?0:flight+(inAir*strength-flight)*(1-exp(-ease*11))
    const clean=1-clip(max(recovery,state.dive||0,abs(sin((state.flip||0)*.5)),abs(sin((state.roll||0)*.5))))
    const sail=flight*clean*inAir*(action==='sweep'?1-clip(phase*6)*clip((1-phase)*9):1)
    k.t=t;k.glide=posed?(state.statue?.02:.13):flight;k.boost=boost;k.hit=recovery
    if(idx>=18){
      const braking=clip(max(state.arrest||0,abs(state.drift||0),state.airReturn||0))
      k.brake=posed?0:k.brake+(braking-k.brake)*(1-exp(-ease*16))
      // Integrate speed rather than multiplying the animation clock by it.
      if(idx===26)k.rotor=(k.rotor+ease*(.28+24*k.hit))%TAU
      if(idx===23)k.rotor=state.statue?0:(k.rotor+ease*(.52+flight*(3.25+3.1*boost)))%TAU
    }
    for(const {mesh,driver,s} of parts)driver?.(mesh,s,k,state)
    jets.update(t,palm||fire?recovery:0,hand,!solo,release,fist)
    if(posed)return
    // Keep the head aimed forward even as the torso banks and recoils.
    const recoil=kick*(release-.38*wind)
    const bank=sail*(roll+.23*open*beat)
    spine.rotation.z+=bank
    spine.rotation.y+=sweep*(hand===0?1:-1)*(.44*wind-.25*release)
    spine.rotation.x+=recoil
    head.rotation.z-=bank*.66
    head.rotation.x-=recoil*.53
    for(let i=0;i<limbs.length;i++){
      const {arm,thigh,knee:shin,elbow,wrist,s}=limbs[i]
      const flap=sin(freq*t+s*1.5)
      // Keep the emitted arc level. Each suit changes how the wrist locks,
      // which shoulder leads the opening and how the knees counterbalance.
      if(action==='sweep'&&idx!==0){
        const openArm=sin(PI*clip((contact-.062)/.165))
        const settle=sin(PI*clip((contact-.865)/.135))
        const spin=sin(PI*clip((contact-.18)/.714))
        const drive=i?right:left
        arm.rotation.x+=drive*(.37*openArm-.68*settle)
        arm.rotation.z+=s*(sweep*openArm+.73*open*settle)
        elbow.rotation.x+=bend*(.25*openArm+.64*settle)
        wrist.rotation.y+=s*(drive*settle+sweep*spin)
        wrist.rotation.z+=s*open*spin*sin(freq*contact*1.65)
        thigh.rotation.x+=knee*spin*(.38+s*.56)
        shin.rotation.x-=knee*spin*(.77+.28*sin(freq*contact+s))
      }
      const flex=sail*knee*(.41+.38*flap+.19*s)
      const wave=sail*(.07*beat+open*.26*flap)
      thigh.rotation.x+=flex
      shin.rotation.x-=flex*1.3
      arm.rotation.x+=sail*(i?right:left)+wave*.41
      arm.rotation.z+=s*(sail*open+wave)
      elbow.rotation.x+=bend*sail*(.89+.19*flap)
      if(attack>0){
        const amplitude=sweep*(wind-.48*release)
        const lead=hand===i?1:.6
        arm.rotation.z+=s*amplitude*lead
        arm.rotation.x+=recoil*lead
        elbow.rotation.x+=.62*wind*bend-.42*recoil
        wrist.rotation.y+=amplitude*.43*s

        // Per-drive sequencing. Vary the support arm and wrist path most so
        // the extended palm still tracks the crosshair at full extension.
        const returnArc=sin(PI*clip((contact-.53)/.47))
        const support=solo&&hand!==i?1:.19
        const follow=release*support,rev=wind*support
        switch(idx){
          case 0: elbow.rotation.x+=.19*rev;break
          case 1: arm.rotation.z-=s*.29*follow;elbow.rotation.x+=.43*rev;break
          case 2: arm.rotation.x+=.38*rev;elbow.rotation.x+=.5*follow;break
          case 3: arm.rotation.z+=s*(.53*rev-.18*follow);break
          case 4: wrist.rotation.z+=s*.78*cycle;arm.rotation.z+=s*.34*follow;break
          case 5: elbow.rotation.x+=.49*follow;arm.rotation.x-=.33*follow;break
          case 6: arm.rotation.x+=.64*rev;arm.rotation.z-=s*.23*follow;break
          case 7: arm.rotation.z+=s*.57*follow;elbow.rotation.x-=.12*rev;break
          case 8: elbow.rotation.x+=.64*rev+.25*returnArc;break
          case 9: arm.rotation.z+=s*.41*rev;wrist.rotation.z+=s*.66*release;break
          case 10: arm.rotation.x+=.64*rev-.36*follow;wrist.rotation.z+=s*.5*wind;break
          case 11: elbow.rotation.x+=.21*release*sin(TAU*contact*3);break
          case 12: arm.rotation.x+=.31*follow;elbow.rotation.x+=.7*rev+.41*follow;break
          case 13: wrist.rotation.y-=s*.57*wind;arm.rotation.z+=s*.41*follow;break
          case 15: arm.rotation.z+=s*.37*rev;elbow.rotation.x+=.22*returnArc;wrist.rotation.z-=s*.66*follow;break
          case 16: arm.rotation.x+=.34*rev;elbow.rotation.x+=.57*rev+.25*returnArc;wrist.rotation.z+=s*.18*follow;break
          case 17: arm.rotation.z+=s*(.55*follow-.34*rev);wrist.rotation.y+=s*.42*returnArc;break
          case 14: arm.rotation.z+=s*.22*follow*sin(2*TAU*contact);wrist.rotation.z+=1.2*s*release;break
          case 18: arm.rotation.z+=s*(.47*follow+.26*rev);elbow.rotation.x-=.15*follow;break
          case 19: arm.rotation.x+=.23*rev;elbow.rotation.x+=.64*rev+.34*follow;wrist.rotation.z+=s*.24*returnArc;break
          case 20: arm.rotation.x-=.42*follow;wrist.rotation.y+=s*(.35*wind-.21*returnArc);break
          case 21: arm.rotation.z+=s*(.39*rev-.18*follow);elbow.rotation.x+=.38*follow;break
          case 22: wrist.rotation.z+=s*(.43*wind-.52*release);arm.rotation.z+=s*.32*follow;break
          case 23: elbow.rotation.x+=.37*rev+.19*returnArc;wrist.rotation.z+=s*.56*cycle;break
          case 25: arm.rotation.z+=s*.32*follow;elbow.rotation.x-=.22*rev;break
          case 26: wrist.rotation.z+=s*.25*follow;arm.rotation.x+=.32*rev;break
          case 24: arm.rotation.z-=s*.29*rev;arm.rotation.x+=.54*follow;wrist.rotation.y-=s*.31*release;break
        }
      }
    }
  }
  return {set,pose}
}
