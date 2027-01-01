import {CEILING} from './altitude36.js'
import {touch33} from './touch33.js'
import {carrier33} from './carrier33.js'
import {invasion33} from './invasion33.js'
import {gamepad32} from './gamepad32.js'
import {makeOptions,readOptions} from './settings32.js'
import {arcs} from './arc31.js'
import {works} from './hydro30.js'
import {mountExpand,mountView} from './sl/controls.js'
import {makeManual} from './manual.js'
import * as T from 'three'
import {createHero} from './hero.js'
import {runway as deck,runwayIntact} from './runway.js'
import {createBuildings} from './buildings.js'
import {harbor} from './harbor.js'
import {createCity} from './city.js'
import {makeView} from './view.js'
import {makeCourse} from './course.js'
import {effects} from './effects.js'
import {equipment} from './modules22.js'
import {audio} from './sound.js'
import {terrain} from './terrain.js'
import {makePier} from './pier25.js'
import {makeRain} from './street.js'
import {aftermath} from './aftermath.js'

import {createStats} from './stats.js'
import {flightMoves} from './stunts.js'
import {maneuvers} from './aero.js'
import {assemblyDuration,latches} from './assembly.js'
import {prepare19} from './assets19.js'
import {hangar} from './hangar.js'
import {createCrowd} from './pedestrians.js'
import {cities,activeCity} from './cities/manifest.js'
import {createUnderwater} from './underwater.js'
import {createSignatures} from './signatures.js'
import {createAiVoice} from './ai-voice.js'
import {createVisor} from './visor.js'
import {createP1Combat} from './p1-combat.js'
import {createPowerTriangle} from './power-tri.js'
import {createSuitFx} from './suit-fx.js'
import {createBoss} from './boss.js'
import {createRescue} from './rescue.js'
import {createLandmarks} from './landmarks.js'
import {mountCitySwitch} from './city-switch.js'
import {createHudController,syncSuitHudPanel,syncPauseQuickBar} from './hud-controller.js'
import {createVeronica} from './veronica.js'
import {createDisasters} from './disasters.js'
const V=T.Vector3,clamp=T.MathUtils.clamp,by=id=>document.getElementById(id)
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k))
const up=new V(0,1,0),down=new V(0,-1,0)
const canvas=by('game')
import {suits} from './suits.js'
import {pilotActions} from './pilot-actions.js'
async function launch(){
 const model=readOptions(),cityProfile=activeCity()
 const [view]=await Promise.all([makeView(canvas,model.video),prepare19()])
 const {scene,camera}=view
 const city=createCity(scene,cityProfile),blocks=createBuildings(scene,city.lots,cityProfile.buildingTint),hero=createHero(scene)
 createLandmarks(scene,cityProfile)
 view.weather.city(city,blocks);view.applyCity?.(cityProfile)
 const port=harbor(scene)
 const works30=works(scene,{
   onBreach:p=>{
     fx.wave(p,34);debris.hit(p,up,2.4,true);sound.impact(true)
     shake=Math.max(shake,.45);glare=Math.max(glare,.55)
     notify('DAM BREACH · FLOOD SURGE INBOUND',3.2)
     aiVoice.say('raw','Structural failure on the East Spillway Dam. Flood surge entering the city.',{cooldown:2,priority:2,duration:3.5})
   },
   onExplosion:(p,r,s)=>{
     fx.wave(p,r);debris.hit(p,up,s,true);sound.impact(true)
     city.gust(p,r*1.6);crowd.damage(p,r*1.1,65,up);alarm(p,r*2.4)
     shake=Math.max(shake,.36);glare=Math.max(glare,.42)
   }
 })
 const disasters=createDisasters(scene,cityProfile,{
   onExplosion:(p,r,s)=>{
     fx.wave(p,r);debris.hit(p,up,s,true);sound.impact(true)
     city.gust(p,r*1.6);crowd.damage(p,r*1.1,70,up);alarm(p,r*2.5)
     shake=Math.max(shake,.4);glare=Math.max(glare,.48)
   },
   onDisaster:(label,id)=>{
     notify('DISASTER · '+label.toUpperCase(),3.2)
     const msg=id==='manhattan'?'Substation blowout confirmed. Steam grid rupturing and power flickering across Midtown.'
       :id==='victoria-harbor'?'Container gantry collapsing into Victoria Harbor. Fuel silos going critical.'
       :'LNG refinery terminal breached. Chain-reaction BLEVE ignition underway.'
     aiVoice.say('raw',msg,{cooldown:2,priority:2,duration:3.8})
   },
   onSplash:(p,r)=>{
     scene.userData.onRiverImpact?.(p,r,false);sound.impact(true)
     shake=Math.max(shake,.32)
   }
 })
 const land=terrain(scene,city)
 scene.userData.ground=land.ground
 scene.userData.walks=city.walks
 const underwater=createUnderwater(scene,land,cityProfile,{
   notify:(t,s)=>notify(t,s),
   splash:(p,sp)=>{fx.wave(p,Math.min(9,2.8+sp*.22));sound.impact(false)},
   spark:p=>{fx.flash(p,0x64ecff,1.6,.12);shake=Math.max(shake,.06)}
 })
 // Build the ride meshes while road textures decode. Crossing the northern
 // district boundary during boost should only switch visibility.
 const rain=makeRain(scene,city)
 const pier=makePier(scene)
 view.primePark(pier)
 scene.userData.rain=await rain
 pier.paint(city)
 const fx=effects(scene,hero),sound=audio(),course=makeCourse(scene,cityProfile.courseGates)
 let veronica
 const signatures=createSignatures(scene,{
   notify:(t,s)=>notify(t,s),
   sound:k=>sound.combat(k),
   shake:(a,g)=>{shake=Math.max(shake,a);glare=Math.max(glare,g)},
   trace:(o,d,m,r,t)=>trace(o,d,m,r,t),
   blast:(p,r,dmg,d)=>{
     const scaled=dmg*powerTri.current.damage*(veronica?.damageMult??1)
     crowd.damage(p,r*1.1,scaled,d)
     if(actions.incidents.active)actions.incidents.area(p,r,scaled,d,'sig')
     if(boss.active)boss.damageArea(p,r,scaled)
     const invaded=invasion.active?invasion.damage(p,r,d,null,scaled):0
     if(breakAt(p,Math.min(20,r*.8),d,false,'invasion')||invaded)debris.hit(p,up,1.25)
     fx.wave(p,Math.min(22,r));fx.flash(p,kit.signature?.color??kit.color,1.8,.12)
   },
   veronica:(p,fwd,dmgScale)=>veronica?.deploy(p,fwd,dmgScale),
   heal:f=>actions.heal?.(f),
   resetPower:()=>{power=1;lockedOut=false},
   shield:c=>gear.shield(!!c),
   cloak:()=>gear.shield(true),
   alarm:(p,r)=>alarm(p,r),
   clearIce:()=>{icing=0;iceWarned=false}
 })
 const aiVoice=createAiVoice({
   notify:(t,s)=>notify(t,s),
   chirp:()=>sound.cue?.('chirp'),
   isMuted:()=>sound.muted,
   uiGain:()=>sound.getMix().master*sound.getMix().ui
 })
 const visor=createVisor()
 const powerTri=createPowerTriangle({
   notify:(t,s)=>notify(t,s),
   sound:()=>sound.cue?.('chirp'),
   speak:text=>aiVoice.say('raw',text,{cooldown:1.2,priority:1,duration:2.2})
 })
 const suitFx=createSuitFx(scene,hero)
 veronica=createVeronica(scene,hero,{
   notify:(t,s)=>notify(t,s),
   sound:k=>{if(k==='lock')sound.cue?.('lock',4);else if(k==='latch')sound.latch?.(9);else sound.combat(k)},
   speak:text=>aiVoice.say('raw',text,{cooldown:1.0,priority:2,duration:3.0}),
   ground:(x,z)=>land.ground(x,z),
   heal:f=>actions.heal?.(f),
   resetPower:()=>{power=1;lockedOut=false},
   shake:(a,g)=>{shake=Math.max(shake,a);glare=Math.max(glare,g)},
   fxFlash:(p,c,s,t)=>fx.flash(p,c,s,t),
   blast:(p,r,dmg,d)=>{
     const scaled=dmg*powerTri.current.damage
     crowd.damage(p,r*1.1,scaled,d)
     if(actions.incidents.active)actions.incidents.area(p,r,scaled,d,'sig')
     if(boss.active)boss.damageArea(p,r,scaled)
     const invaded=invasion.active?invasion.damage(p,r,d,null,scaled):0
     if(breakAt(p,Math.min(22,r*.85),d,false,'invasion')||invaded)debris.hit(p,up,1.6)
     fx.wave(p,Math.min(24,r));fx.flash(p,0xffa638,2.4,.18)
   }
 })
 let boss,rescue
 boss=createBoss(scene,{
   notify:(t,s)=>notify(t,s),
   sound:k=>{if(k==='party'||k==='charge')sound.cue?.(k);else sound.combat(k)},
   speak:text=>aiVoice.say('raw',text,{cooldown:1.2,priority:2,duration:3.0}),
   hurt:(n,d)=>actions.hurt(n,d),
   heal:f=>actions.heal?.(f),
   fxFlash:(p,c,s,t)=>fx.flash(p,c,s,t),
   boom:p=>{fx.wave(p,24);debris.hit(p,up,1.8,true);shake=Math.max(shake,.35);glare=Math.max(glare,.5);sound.impact(true)}
 })
 rescue=createRescue(scene,{
   notify:(t,s)=>notify(t,s),
   sound:k=>{if(k==='chirp'||k==='lock'||k==='party')sound.cue?.(k);else sound.click()},
   speak:text=>aiVoice.say('raw',text,{cooldown:1.2,priority:1,duration:2.8}),
   ground:(x,z)=>land.ground(x,z),
   heal:f=>{actions.heal?.(f);power=1;lockedOut=false}
 })
 const p1=createP1Combat(scene,{
   notify:(t,s)=>notify(t,s),
   sound:k=>{if(k==='pulse')sound.shot(false,hand%2,20);else if(k==='impact')sound.impact();else sound.combat(k)},
   cue:(k,p)=>{sound.cue?.(k,p);if(k==='lock')pad?.rumble?.(.08,.28,45);else if(k==='party')pad?.rumble?.(.6,.5,190)},
   voice:(k,a,o)=>aiVoice.say(k,a,o),
   shake:(a,g)=>{shake=Math.max(shake,a);glare=Math.max(glare,g);if(a>.06)pad?.rumble?.(Math.min(1,a*2.6),Math.min(1,a*1.8),Math.min(260,80+a*380))},
   trace:(o,d,m,r,t)=>trace(o,d,m,r,t),
   blast:(p,r,dmg,d,hit)=>{
     const scaled=dmg*powerTri.current.damage*(veronica?.damageMult??1)
     crowd.damage(p,r*1.1,scaled,d)
     if(boss.active)boss.damageArea(p,r,scaled)
     if(hit?.enemy&&actions.incidents.active)actions.incidents.damage(hit.enemy,scaled,d,'salvo',p)
     else if(actions.incidents.active)actions.incidents.area(p,r,scaled,d,'salvo')
     const invaded=invasion.active?invasion.damage(p,r,d,hit?.unit?hit:null,scaled):0
     if(breakAt(p,Math.min(18,r*.75),d,false,'invasion')||invaded)debris.hit(p,up,1.15)
     fx.wave(p,Math.min(20,r));fx.flash(p,kit.color,1.8,.12)
   },
   cloneSuit:idx=>bay.cloneSuit?.(idx),
   suitColor:idx=>suits[idx]?.color||0x38e8ff,
   suitMark:idx=>suits[idx]?.mark||('MK '+(idx+1)),
   getPatrolEnemies:()=>actions.incidents.active?actions.incidents.enemies:[],
   getInvasion:()=>invasion,
   getBoss:()=>boss
 })
 let chargeHolding=false,chargeTimer=0,chargeFullCalled=false,chargeCueTick=0
 let wasHighBoost=false,prevInvLinks=-1,prevInvWon=false,prevSealBreach=false,prevCritical=false
 function fireSignature(){
   if(mode!=='play'||actions.dead||pier.riding)return false
   const ok=signatures.trigger(kit,{pos,vel,heading,eye,yaw,underwater:uwState.submerged})
   if(ok&&kit.signature?.name)aiVoice.say('signature',kit.signature.name,{cooldown:2,priority:1,duration:2.2})
   return ok
 }
 function fireParty(){
   if(mode!=='play'||actions.dead||pier.riding)return false
   return p1.summonHouseParty(suit,pos,yaw)
 }
 function toggleVisor(){
   if(mode!=='play'||actions.dead)return
   const on=visor.toggle()
   sound.cue?.('chirp')
   notify(on?'Helmet Optic   /   Online':'External Camera',1.1)
   aiVoice.say(on?'visor_on':'visor_off',null,{cooldown:1.5,priority:1,duration:1.8})
 }
 function syncSuitHud(){
   syncSuitHudPanel(kit,suit,suits.length,visor)
 }
 function swapSuitInFlight(delta){
   if(mode!=='play'||actions.dead||pier.riding)return
   sound.init()
   veronica?.detach(null)
   suit=(suit+delta+suits.length)%suits.length
   kit=suits[suit]
   hero.setSuit(suit);bay.select(suit);fx.tint(suit?kit.color:null,kit);sound.suit(suit)
   syncSuitHud()
   icing=0;iceWarned=false
   chargeHolding=false;chargeTimer=0;chargeFullCalled=false
   fx.wave(eye(),5.5);fx.flash(eye(),kit.color,2.2,.18)
   shake=Math.max(shake,.13);sound.combat('field');pad?.rumble?.(.38,.45,150)
   notify('SUIT SWAP  ·  '+kit.mark+' '+kit.title.toUpperCase(),1.5)
   aiVoice.say('suit_swap',kit.mark,{cooldown:1.1,priority:1,duration:2.0})
 }
 function toggleBoss(){
   if(mode!=='play'||actions.dead||pier.riding)return
   sound.init()
   if(boss.active){boss.reset();notify('Rival encounter cleared',1.2)}
   else boss.start(pos,yaw)
   by('bossToggle')?.classList.toggle('on',boss.active)
 }
 function toggleRescue(){
   if(mode!=='play'||actions.dead||pier.riding)return
   sound.init()
   if(rescue.active){rescue.reset();notify('Rescue event cancelled',1.2)}
   else rescue.start(pos,yaw)
   by('rescueToggle')?.classList.toggle('on',rescue.active)
 }
 function hopPartySuit(){
   if(mode!=='play'||actions.dead||pier.riding||!p1.partyActive)return false
   const nextIdx=p1.hopNextSuit(suit)
   if(nextIdx===null||nextIdx===suit)return false
   sound.init()
   veronica?.detach(null)
   suit=nextIdx;kit=suits[suit]
   hero.setSuit(suit);bay.select(suit);fx.tint(suit?kit.color:null,kit);sound.suit(suit)
   syncSuitHud()
   icing=0;iceWarned=false
   power=Math.min(1,power+.35);lockedOut=false
   fx.wave(eye(),7.5);fx.flash(eye(),kit.color,2.6,.22)
   shake=Math.max(shake,.16);sound.cue?.('party');pad?.rumble?.(.6,.5,190)
   notify('SUIT HOP  ·  '+kit.mark+' '+kit.title.toUpperCase(),1.7)
   aiVoice.say('raw',`Suit transfer complete. ${kit.mark} online.`,{cooldown:1.0,priority:2,duration:2.0})
   return true
 }
 let cursorMode=false
 function setCursorMode(on,relock=false){
   cursorMode=!!on&&mode==='play'&&!actions.dead
   document.body.classList.toggle('cursor-mode',cursorMode)
   if(by('cursorToggle')){
     by('cursorToggle').setAttribute('aria-pressed',String(cursorMode))
     by('cursorToggle').classList.toggle('on',cursorMode)
   }
   if(by('cursorBanner'))by('cursorBanner').hidden=!cursorMode
   if(cursorMode){
     lmb=rmb=chargeHolding=false;chargeTimer=0
     if(document.pointerLockElement===canvas)document.exitPointerLock()
   }else if(relock&&mode==='play'&&!actions.dead){
     requestLock()
   }
 }
 function toggleCursorMode(){
   if(mode!=='play'||actions.dead)return
   setCursorMode(!cursorMode,true)
   sound.click()
 }
 function syncPauseQuick(){
   syncPauseQuickBar({powerTri,visor,aiVoice,boss,rescue})
 }
 by('pauseQuick')?.addEventListener('click',e=>{
   const b=e.target.closest('button[data-pq]');if(!b)return
   sound.init();sound.click()
   const t=b.dataset.pq
   if(t==='power')powerTri.cycle()
   else if(t==='visor')visor.toggle()
   else if(t==='voice')aiVoice.cyclePersona()
   else if(t==='boss'){if(boss.active)boss.reset();else boss.start(pos,yaw)}
   else if(t==='rescue'){if(rescue.active)rescue.reset();else rescue.start(pos,yaw)}
   syncPauseQuick()
 })
 by('cursorToggle')?.addEventListener('click',()=>toggleCursorMode())
 by('sigSkill')?.addEventListener('click',()=>fireSignature())
 by('partySkill')?.addEventListener('click',()=>fireParty())
 by('visorToggle')?.addEventListener('click',()=>toggleVisor())
 by('aiVoiceToggle')?.addEventListener('click',()=>{sound.init();aiVoice.cyclePersona()})
 by('bossToggle')?.addEventListener('click',()=>toggleBoss())
 by('rescueToggle')?.addEventListener('click',()=>toggleRescue())
 by('powerTri')?.addEventListener('click',()=>{sound.init();powerTri.cycle()})
 if(by('cityHud'))by('cityHud').textContent=cityProfile.name.toUpperCase()
 sound.prepare()
 // Start the audio graph on a real gesture while the button is still down.
 // Direct keyboard/gamepad actions retain the normal init path.
 by('menu').addEventListener('pointerdown',()=>sound.init(),{once:true,passive:true})
 const debris=aftermath(scene,land,blocks,sound,city)
 const crowd=createCrowd(scene,city),aero=maneuvers(scene,sound),bay=hangar(scene,hero,suits)
 blocks.setDebrisImpact?.((p,r,dmg)=>{
   crowd.damage(p,r,dmg)
   if(pos.distanceTo(p)<r){
     actions.hurt(dmg*.6,p.clone().sub(pos).normalize())
     shake=Math.max(shake,.18);glare=Math.max(glare,.16)
     notify('Falling debris impact!',1.2)
   }
   debris.hit(p,up,Math.min(1.6,.6+dmg*.03))
 })
 let uwState={submerged:false,sealed:true,hydro:false,malfunctioning:false,damage:0,sealRemaining:Infinity,faultPulse:0,seabedY:-28}
 function alarm(p,r){pier.alarm(p,r);return crowd.alarm(p,r)}
 scene.userData.alarm=alarm
 let lighting=null
 function setLighting(value){
   lighting=value
   const sunset=lighting??launchAssist
   view.sunset(sunset)
   const label=lighting==null?'Auto':sunset?'Sunset':'Day'
   by('lightMode').querySelector('span').textContent=label
   by('lightMode').setAttribute('aria-label','City light · '+label)
   by('lightMode').title='City light [N] · '+label+' · Auto selects sunset at the launch deck'
   by('lightMode').classList.toggle('evening',!!lighting)
   if(mode==='play')notify(sunset?'Sunset':'Daylight',1.14)
   if(mode==='pause')view.render(time,pos,0,0,vel)
 }
 let suitTime=-1,latchIndex=0
 function suitUp(){
   if(mode!=='home'||bay.isOverview)return
   sound.init()
   suitTime=0;latchIndex=0
 }
 function lockSuit(){
   suitTime=-1;hero.assembly.close()
 }
 let zoom=0,zoomTarget=0,displayYaw=2.76,grab=null,poseFlash=0
 const stepping=DEBUG&&location.hash==='#capture'
 const keys=new Set(),pressed=(...k)=>k.some(c=>keys.has(c))
 const home=new V(...cityProfile.spawn),pos=home.clone(),vel=new V()
 let mode='home',time=0,suit=0,yaw=0,pitch=-.066,turn=0,bank=0,flying=true,landed=false
 let lmb=false,rmb=false,boost=0,aim=0,fire=0,shotDelay=0,hand=0,shockCD=0,power=1,lockedOut=false
 let shake=0,glare=0,notice=0,hints=0,kit=suits[0],ramDelay=0,hitCount=0
 let since=0,frameCount=0,scale=1,shakeTime=0,lastfps=60
 let wingCarry=false
 let deckLoad=0,launchAssist=false,tracking=0,opening=0,launchChase=0,launchAge=5
 const launchTip='Hold W + Shift   /   Lean and launch',jumpTip='Take off with Space, then tap U'
 const padLaunch='Left stick ↑ + RB   /   Lean and launch',psLaunch=padLaunch.replace('RB','R1')
 const padJump='Take off with A, then LB + LT',psJump='Take off with ✕, then L1 + L2'
 let touch,carrier,invasion,encounterVisible=false
 const hintFor=(keys,ps,xbox)=>touch?.enabled?(keys===launchTip?'Push the stick fully forward to launch':'Tap Lift, then Moves'): document.body.dataset.input==='gamepad'?document.body.dataset.pad==='ps'?ps:xbox:keys
 let practiceStart=false,padOpen=true,nextPadCheck=0
 let brace=0,braceTimer=0,preload=0,lastGust=-20
 let winding=false,queuedShot=false,orbit=0,orbitHold=0,ramTargetCD=0
 let hoverView=0,camDist=5.3,offset=.8,wasBoost=false,diving=false
 let glideAge=2,glidePose=0,glideSide=1,glidePrep=0,rollPulse=false,scuff=0,rollView=0
 let landing=0,braking=0,lastSpeed=0,strafe=0,kneel=0,dropView=2,impactAge=2,flare=0,plantView=0
 let rupture=null,ruptureCD=0,stutter=0,sprint=0,gripTravel=0
 const heading=new V(),lateral=new V()
 const gear=equipment({scene,hero,pos,vel,eye,camera,trace,heading,notify,fx,sound,
   recharge:inc=>{power=Math.min(1,power+inc)}})
 const externalFight=()=>!!((invasion?.active&&!invasion.won)||boss?.active)
 const actions=pilotActions({externalFight,externalRay:(o,d,max,r)=>boss?.active?boss.ray(o,d,max,r):null,
  getDamageTaken:()=>(powerTri?.current.taken??1)*(veronica?.takenMult??1),
  externalTarget:(...args)=>invasion?.target(...args),scene,camera,fx,land,trace,sound,notify,alarm:scene.userData.alarm,interceptHit:gear.intercept,
  city,hero,pos,vel,heading,lateral,eye,pressed,breakAt,debris,
  rebound:()=>flying&&!diving&&aero.spring(pos,vel,direction(yaw,0),true),
   kick:(amount,light,hold=0)=>{shake=Math.max(shake,amount);glare=Math.max(glare,light);stutter=Math.max(stutter,hold);if(amount>.04)pad?.rumble?.(Math.min(1,amount*3.2),Math.min(1,light*1.2),Math.min(320,90+amount*400))},
  knocked:()=>{
    by('retry').firstElementChild.textContent=invasion.active?'Retry invasion':actions.incidents.active?'Retry patrol':'Retry encounter'
    document.body.classList.add('knocked');gear.clear();clearKeys()
    flying=false;landed=true;diving=false;vel.setScalar(0)
    if(document.pointerLockElement===canvas)document.exitPointerLock()
  }})
 const stats=createStats({pos,vel,city,actions,blocks,crowd:()=>crowd,enabled:!stepping,click:()=>sound.click()})
 const acro=flightMoves(sound)
 let boostLift=0,flightAngle=0,roofTone=0
 function overview(on){
   if(mode!=='home')return
   if(on)lockSuit()
   if(on&&zoomTarget)inspect()
   document.body.classList.toggle('overview',on);bay.overview(on)
   gallery.setView(on?'list':'grid')
   by('gallery').title=on?'Back to menu [G]':'Hall of Armor [G]'
   document.querySelector('.picker').setAttribute('aria-label',on?'Select armor':'Equipped armor')
   // G can follow a pause-menu click before the browser blurs its hidden
   // button. Keep Enter on the visible hangar controls in that same frame.
   if(on)by('gallery').focus({preventScroll:true})
   else if(document.activeElement?.matches('#next,#prev,#gallery'))document.activeElement.blur()
 }
 const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{driveLight:{value:new T.Color()},ports:{value:new T.Vector4()}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;

     uniform vec3 driveLight;
     uniform vec4 ports;
     float pool(vec2 p){
       float a=dot(p,p);
       return exp(-34.*a)+.62*exp(-154.*a);
     }
     void main(){
       vec2 p=v-.5;
       float rim=1.-smoothstep(.14,.5,length(p));
       float beam=pool(p-ports.xy)+pool(p-ports.zw);
       vec3 wash=driveLight*beam;
       float light=clamp(dot(wash,vec3(.3,.55,.15)),0.,1.);
       gl_FragColor=vec4(vec3(.005,.01,.025)+wash,rim*light*.72);
     }`
 }))
 scene.add(shade);shade.rotation.x=-Math.PI*.5
 function contact(){
   const hit=trace(pos.clone().addScaledVector(up,.17),down,7.1,0,true)
   shade.visible=!!hit
   if(!hit)return
   shade.position.copy(hit.point).addScaledVector(hit.normal,.032)
   const d=Math.max(0,hit.distance-.17)
   // Project both ports onto the already traced contact surface. This
   // reacts to the actual boot spacing under preload and near the street.
   const fade=1-T.MathUtils.smoothstep(d,.32,4.6)
   const start=opening>0?T.MathUtils.smoothstep(opening,.72,.95):0
   const power=fade*(flying?.56+1.24*start:Math.min(.95,preload*8+.082*tracking*sprint*T.MathUtils.smoothstep(deck.spawnZ-pos.z,12,23)))
   const glow=shade.material.uniforms.driveLight.value,ports=shade.material.uniforms.ports.value
   shade.scale.set(1.37+d*.51+power*.77,1.14+d*.49+power*.86,1)
   shade.quaternion.setFromUnitVectors(new V(0,0,1),hit.normal)
   glow.setRGB(0,0,0)
   if(power>.001){
     glow.setHex(suit===0&&flying&&boost<.4&&opening<.8?0xffab45:kit.color)
     if(!suit)glow.lerp(new T.Color(0x20edff),Math.max(start,Math.min(1,preload*9)))
     glow.multiplyScalar(power)
     shade.updateWorldMatrix(true,false)
     for(let i=0;i<2;i++){
       const point=shade.worldToLocal(hero.feet[i].getWorldPosition(new V()))
       ports.setComponent(i*2,point.x);ports.setComponent(i*2+1,point.y)
     }
   }
   shade.visible=power>.001
 }
 const direction=(a,b)=>new V(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b))
 const suitScale=()=>kit?.scale||1
 function eye(){return pos.clone().addScaledVector(up,1.03*suitScale())}
 let jumpFuel=1,jumpCooldown=0,icing=0,iceWarned=false
 function notify(text,seconds=2){by('status').textContent=text;notice=seconds}
 function setSuit(n,init=false){
   if(mode!=='home')return
   lockSuit()
   if(!init){sound.init();sound.click();poseFlash=1}
   suit=(n+suits.length)%suits.length;kit=suits[suit]
   hero.setSuit(suit);bay.select(suit);fx.tint(suit?kit.color:null,kit);sound.suit(suit)
   if(by('boostStat')){
     by('boostStat').textContent=Math.round(kit.boost*3.6)
     by('forceStat').textContent=kit.damage.toFixed(2)
     by('timeStat').textContent=(1/kit.charge).toFixed(1)
     const setBar=(id,val)=>{const el=by(id);if(el)el.style.setProperty('--pct',Math.min(100,Math.max(8,Math.round(val*100)))+'%')}
     setBar('boostBar',(kit.boost-70)/(180-70))
     setBar('forceBar',(kit.damage-.7)/(1.6-.7))
     setBar('timeBar',((1/kit.charge)-3)/(13-3))
   }
   visor.setAccent(kit.color,kit.mark)
   by('suitName').textContent=by('suitHud').textContent=kit.title.toUpperCase()
   by('suitLabel').textContent=kit.mark+'  ·  '+String(suit+1).padStart(2,'0')+' / '+suits.length
   if(by('suitMark'))by('suitMark').textContent=kit.mark
   if(by('suitFilm'))by('suitFilm').textContent=kit.film
   by('spec').textContent=kit.spec
   const lo=kit.loadout||{}
   const applySlot=(id,label,key)=>{
     const el=by(id);if(!el)return
     el.classList.toggle('off',label===null)
     el.setAttribute('aria-label',label||'Offline')
     el.title=(label||'Offline')+' ['+key+']'
   }
   applySlot('pulse',lo.lmb,'LMB')
   applySlot('laser',lo.rmb,'RMB')
   applySlot('fieldSkill',lo.s5,'5')
   applySlot('burst',lo.q,'Q')
   applySlot('rift',lo.x,'X')
   jumpFuel=1;jumpCooldown=0;icing=0;iceWarned=false
   const detail=by('driveInfo')
   if(detail){
     detail.hidden=!kit.tip
     detail.querySelector('dt').textContent='ARMOR PERK'
     detail.querySelector('dd').textContent=kit.tip||''
   }
   const sigEl=by('sigInfo')
   if(sigEl){
     sigEl.hidden=!kit.signature
     if(kit.signature){
       sigEl.querySelector('dt').textContent='SIGNATURE [8]  ·  '+kit.signature.cooldown+'S CD'
       sigEl.querySelector('dd').textContent=kit.signature.name+' — '+kit.signature.desc
     }
   }
   const sigBtn=by('sigSkill')
   if(sigBtn&&kit.signature){
     sigBtn.setAttribute('aria-label',kit.signature.name)
     sigBtn.title=kit.signature.name+' [8] — '+kit.signature.desc
   }
 }
 function trace(o,d,max,r=0,terrain=false,body=false,skipInvasion=false){
   let hit=blocks.ray(o,d,max,r)
   hit=works30.ray(o,d,hit?.distance??max,r)??hit
   hit=disasters.ray(o,d,hit?.distance??max,r)??hit
   const road=city.ray?.(o,d,hit?.distance??max,r,body)
   if(road&&(!hit||road.distance<hit.distance))hit=road
   const vessel=port.ray(o,d,hit?.distance??max,r)
   if(vessel&&(!hit||vessel.distance<hit.distance))hit=vessel
   const ride=pier.ray(o,d,hit?.distance??max,r)
   if(ride&&(!hit||ride.distance<hit.distance))hit=ride
   const span=hit?.distance??max
   if(carrier&&o.y+r+span*Math.max(0,d.y)>=carrier.root.position.y-165)
     hit=carrier.ray(o,d,span,r)??hit
   hit=carrier?.rubbleRay?.(o,d,hit?.distance??max,r)??hit
   hit=underwater?.ray?.(o,d,hit?.distance??max,r)??hit
   if(!skipInvasion&&invasion?.active)hit=invasion.ray(o,d,hit?.distance??max,r,body)??hit
   if(terrain&&d.y<-.0001){
     const end=Math.min(hit?.distance??max,(-10.2+r-o.y)/d.y+.01)
     let start=Math.max(0,(r-o.y)/d.y)
     if(start<=end){
       const floorAt=t=>land.ground(o.x+d.x*t,o.z+d.z*t)
       let at=start
       while(at<end&&o.y+d.y*at>floorAt(at)+r+.0001)at=Math.min(end,at+.45)
       if(o.y+d.y*at<=floorAt(at)+r+.0001){
         let lo=Math.max(start,at-.45)
         for(let i=0;i<9;i++){const b=(lo+at)*.5;if(o.y+d.y*b>floorAt(b)+r)lo=b;else at=b}
         hit={distance:at,point:o.clone().addScaledVector(d,at),normal:up.clone(),ground:true}
       }
     }
   }
   return hit
 }
 const projectiles=arcs(scene,actions.aimTrace,(hit,axis,scale)=>{
   const target=hit.point,n=hit.normal??up
   fx.wave(target,7);fx.hit(target,n,1.3);fx.flash(target,0xffac41,1.6,.105)
   actions.incidents.area(target,6,54*scale,axis,'pulse')
   if(breakAt(target,8.75*scale,axis))debris.hit(target,n,1.1)
   sound.impact(false,'salvo')
   shake=Math.max(shake,.062*Math.min(1,45/Math.max(1,pos.distanceTo(target))))
 })
 carrier=carrier33(scene,{home:cityProfile.carrier?.home,notify,ground:land.ground,lots:city.lots,roof:(o,d,l)=>blocks.ray(o,d,l),
   collapse:(p,r,d,lot)=>{
     const n=blocks.damage(p,r,d,{id:lot.id},true)
     if(n){hitCount+=n;view.shadow();debris.hit(p,up,1.3)}
     return n
   },
   surface:(p,r,d)=>{
     const n=land.damage(p,r)+city.damage(p,r,d)
     if(n){hitCount+=n;view.shadow()}
     return n
   },
   impact:(p,r,d)=>{debris.hit(p,up,2);if(p.distanceToSquared(pos)<640**2)sound.impact(true)},
   spark:(p,s)=>fx.flash(p,0xff9638,s,.15)})
 invasion=invasion33(scene,{camera,notify,ground:land.ground,quality:()=>model.video.preset,
   phone:()=>touch?.enabled??false,
   block:(o,d,l,r)=>blocks.ray(o,d,l,r),
   support:(o,d,l)=>blocks.ray(o,d,l,0)??city.ray(o,d,l,0,true),
   impact:p=>{if(p.distanceToSquared(pos)<430**2)sound.impact(true)},
   wall:(o,d,l,r)=>trace(o,d,l,r,true,true,true),
   hurt:(n,d)=>actions.hurt(n,d),crater:(p,r,d)=>breakAt(p,r,d,true,'invasion'),
   touchdown:(p,d)=>{city.roadCut(p,5.6);city.damage(p,5.4,d);alarm(p,36)},
   boom:(p,n,s)=>debris.hit(p,n,s),cue:name=>sound.combat(name)})
 function breakAt(p,r,d,continuous=false,source='',contact=null){
   crowd.damage(p,r*1.2,36+r*3.5,d)
   alarm(p,27+r)
   const extra=(source==='carrier'?0:carrier.damage(p,r,d))+
     (source==='invasion'||!invasion.active?0:invasion.damage(p,r,d,contact))
   const objects=works30.damage(p,r)+disasters.damage(p,r)+city.damage(p,r,d)+port.damage(p,r,d)+pier.damage(p,r)
   const surface=(objects>0&&r<8&&p.y>.08)?0:land.damage(p,r)
   const n=blocks.damage(p,r,d,null,continuous)+objects+surface
   if(n){hitCount+=n;view.shadow()}
   return n+extra
 }
 function clearMotion(){
   acro.reset();boostLift=flightAngle=roofTone=0
   wingCarry=false;launchAssist=false;tracking=opening=0
   preload=brace=braceTimer=0;lastGust=-20;sprint=stutter=orbit=orbitHold=ramTargetCD=0;winding=queuedShot=false
   pos.copy(home);vel.set(0,0,0);yaw=0;pitch=-.066;turn=0;bank=0;boost=0
   flying=true;landed=false;diving=false
   deckLoad=0;launchChase=0;launchAge=5;scene.userData.sunAdapt=0
   aim=fire=glare=shake=ramDelay=0
   glideAge=2;glidePrep=glidePose=rollView=scuff=0;glideSide=1;rollPulse=false
   landing=braking=lastSpeed=strafe=kneel=flare=plantView=0;dropView=impactAge=2
   aero.reset();hoverView=0;wasBoost=false;fx.clear();notice=0;by('status').textContent=''
   signatures?.reset();p1?.reset();aiVoice?.reset();boss?.reset();rescue?.reset();suitFx?.reset();powerTri?.reset();veronica?.reset()
   by('bossToggle')?.classList.remove('on');by('rescueToggle')?.classList.remove('on');document.body.classList.remove('boss-active')
   chargeHolding=false;chargeTimer=0;chargeFullCalled=false;wasHighBoost=false
   prevInvLinks=-1;prevInvWon=false;prevSealBreach=false;prevCritical=false
   underwater?.reset();uwState={submerged:false,sealed:true,hydro:false,malfunctioning:false,damage:0,sealRemaining:Infinity,faultPulse:0,seabedY:-28}
 }
 function reset(jump=true,patrol=actions.incidents.active,invade=invasion.active){
   if(invasion.active)invasion.reset()
   encounterVisible=false;document.body.classList.remove('encounter33')
   stats.flush()
   projectiles.clear();actions.reset();gear.clear(true);clearMotion()
   power=1;lockedOut=false;shotDelay=shockCD=ruptureCD=0;rupture=null
   if(jump){
     if(invade){
       actions.clear();course.clear();invasion.start()
       hints=0;pos.set(-35,153,262);yaw=.222;pitch=-.045;camDist=6;offset=.58
       heading.copy(direction(yaw,pitch));lateral.set(Math.cos(yaw),0,-Math.sin(yaw))
     }else if(course.active)course.start(pos)
     else if(patrol){streetStart();pitch=-.075;actions.start(yaw)}
     else startFreeFlight()
   }
   if(lighting==null&&view.dusk&&!launchAssist)view.sunset(false)
   stats.anchor();view.shadow()
 }
 function checkPad(){
   nextPadCheck=time+1
   padOpen=runwayIntact(blocks)
   return padOpen
 }
 function deckFloor(){
   if(!checkPad())return null
   const floor=blocks.ray(new V(deck.x,deck.top+2,deck.spawnZ),down,2.4)
   return floor&&!floor.moving&&floor.normal.y>=.85?floor.point:null
 }
 function startFreeFlight(){
   if(practiceStart)return streetStart()
   const floor=deckFloor()
   if(floor)return startOnDeck(floor)
   // Keep the player's destruction when restarting without Restore city.
   streetStart()
   notify('Launch deck damaged   /   Starting at street level',3.3)
 }
 // This shortcut moves the pilot, never the world. Keep the current suit,
 // patrol health, cooldowns, battery, gate progress and all damage intact.
 function recallTower(){
   if(actions.busy||rupture)return notify(actions.holding?'Release the vehicle first':'Finish your move first',1.2)
   const floor=deckFloor()
   if(!floor)return notify('Launch deck damaged   /   Pause and restore city to rebuild',3.3)
   stats.flush();clearKeys();gear.clear();clearMotion()
   startOnDeck(floor)
   stats.anchor()
   // Discontinuous travel must not score a gate crossed by the teleport.
   if(course.active)course.update(0,eye(),camera)
 }
 function startOnDeck(floor){
   deckLoad=0;launchAssist=true;tracking=1;hints=0;by('hints').style.opacity=0
   pos.copy(floor);pos.y+=.018
   vel.setScalar(0);yaw=0;pitch=.025;turn=bank=0
   flying=false;landed=true;camDist=3.21;offset=0
   heading.copy(direction(yaw,pitch));lateral.set(1,0,0)
   camera.fov=55;view.shadow()
   if(lighting==null)view.sunset(cityProfile.autoDusk!==false)
   notify(cityProfile.name.toUpperCase()+'  ·  '+hintFor(launchTip,psLaunch,padLaunch),3.4)
 }
 function streetStart(){
   launchAssist=false;tracking=opening=0
   pos.set(0,.021,320);yaw=-.575;pitch=.166;flying=false;landed=true
   heading.copy(direction(yaw,pitch));lateral.set(Math.cos(yaw),0,-Math.sin(yaw))
   camDist=4.26;offset=.82;view.shadow()
 }
 function clearKeys(){touch?.clear();deckLoad=0;gear.release(true);preload=0;keys.clear();lmb=rmb=winding=queuedShot=false}
 function requestLock(){
   if(stepping||touch?.enabled||document.body.dataset.input==='gamepad')return
   if(document.pointerLockElement!==canvas){
     try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
   }
 }
 function play(route=false,renew=false,patrol=false,practice=false,invade=invasion.active){
   if(mode==='boot')return
   manual.hide()
   sound.init();sound.click()
   clearKeys()
   if(mode==='home'){
     lockSuit();overview(false);scene.add(hero.root);camera.clearViewOffset();camera.fov=61
     hero.setSuit(suit)
     document.body.classList.remove('inspecting')
     scene.userData.speedLines=0;by('flash').style.opacity=0
     hero.root.visible=true;grab=null
   }
   if(route||patrol||invade)practiceStart=false
   else if(mode==='home'||renew&&practice)practiceStart=practice
   if(mode==='home'||patrol)hints=12
   if(renew){carrier.reset();works30.reset();disasters.reset();blocks.reset();city.reset();port.reset();pier.reset();land.reset();debris.reset();crowd.reset();underwater.reset();signatures.reset();hitCount=0;padOpen=true;course.clear();reset(true,patrol||actions.incidents.active,invade)}
   if(route){actions.clear();reset(false);course.start(pos)}
   else if(patrol&&!actions.incidents.active){course.clear();streetStart();pitch=-.075;actions.start(yaw)}
   else if(mode==='home'&&!renew)startFreeFlight()
   if(mode==='home')setLighting(lighting)
   mode='play';document.body.dataset.mode=mode;stats.anchor()
   if(route)aiVoice.say('deploy_course',null,{cooldown:4,priority:1,duration:2.6})
   else if(invade)aiVoice.say('deploy_breach',null,{cooldown:4,priority:2,duration:3.2})
   else if(patrol)aiVoice.say('deploy_patrol',null,{cooldown:4,priority:1,duration:2.8})
   else if(hints===12)aiVoice.say('deploy_free',null,{cooldown:6,priority:1,duration:2.6})
   if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
   if(!actions.dead)requestLock()
 }
 function pause(){
   if(mode!=='play')return
   if(pier.riding)leaveRide()
   setCursorMode(false,false)
   chargeHolding=false;chargeTimer=0;p1.clearPaint()
   mode='pause';document.body.dataset.mode=mode;clearKeys();stats.flush()
   syncPauseQuick()
   if(document.pointerLockElement===canvas)document.exitPointerLock()
   by('meridian').disabled=carrier.falling||carrier.wrecked||actions.dead
   by('meridian').querySelector('small').textContent=carrier.falling||carrier.wrecked?'Carrier down':'Air deck'
   by('restart').querySelector('span').textContent=invasion.active?'Restart Breach':'Restore City'
   by('start').firstElementChild.textContent='Resume'
   by('start').querySelector('small').textContent='Continue playing'
   by('course').querySelector('small').textContent=course.active?'Leave course':'Time trial'
   by('course').querySelector('span').textContent=course.active?'Free Flight':'Mach Course'
   sound.update(false,0,0,false)
 }
 function menu(){
   if(pier.riding)leaveRide()
   clearKeys();course.clear();actions.clear();reset(false)
   setCursorMode(false,false)
   visor.setActive(false);chargeHolding=false;chargeTimer=0
   mode='home';document.body.dataset.mode=mode
   manual.hide()
   by('start').firstElementChild.textContent='Free Flight'
   by('start').querySelector('small').textContent='Open skyline sandbox'
   by('course').querySelector('small').textContent='Time trial'
   by('course').querySelector('span').textContent='Mach Course'
   scene.userData.speedLines=0;by('flash').style.opacity=0
   bay.scene.add(hero.root);hero.root.visible=true
   by('zoom').lastElementChild.textContent='Inspect Suit'
   zoom=zoomTarget=0;displayYaw=2.76
   sound.update(false,0,0,false)
 }
 const manual=makeManual({mode:()=>mode,pause,play,click:()=>sound.click(),alive:()=>!actions.dead})
 const gallery=mountView(by('gallery').parentNode,{onChange:({view})=>{overview(view==='list');sound.click()}})
 const fullscreen=mountExpand(by('full').parentNode,{onChange:async({expanded})=>{
   try{
     if(expanded)await document.documentElement.requestFullscreen()
     else await document.exitFullscreen()
   }catch{syncFullscreen()}
 }})
 function syncFullscreen(){fullscreen.setExpanded(!!document.fullscreenElement)}
 document.addEventListener('fullscreenchange',syncFullscreen)
 syncFullscreen()
 function mute(){
   const enabled=sound.toggle()
   syncMute(enabled);options.saveMute(!enabled)
 }
 function syncMute(enabled){
   by('sound').setAttribute('aria-pressed',String(enabled))
   by('sound').title=enabled?'Mute sound [M]':'Enable sound [M]'
   by('waves').setAttribute('d',enabled?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 }
 by('start').onclick=()=>play()
 by('pier').onclick=()=>{if(mode==='home'){play();visitPier()}}
 function freeRoam(){return !actions.dead&&!course.active&&!actions.incidents.active&&!invasion.active}
 function visitMeridian(){
   if(carrier.falling||carrier.wrecked||actions.dead)return notify('Carrier down   /   Restore city',1.8)
   if(actions.busy||rupture)return notify('Finish your move first',1.2)
   stats.flush();clearKeys();gear.clear();clearMotion()
   const safe=carrier.deckAt(0,12)
   pos.copy(carrier.world(new V(0,safe?.035:12,12)))
   flying=!safe;landed=safe;pitch=-.08;camDist=5;offset=.55
   heading.copy(direction(yaw,pitch));lateral.set(1,0,0)
   hints=0;stats.anchor();view.shadow()
   if(lighting==null)view.sunset(false)
   if(course.active)course.update(0,eye(),camera)
 }
 by('meridian').onclick=()=>{play();visitMeridian()}
 by('invasion').onclick=()=>play(false,true,false,false,true)
 function visitPier(){
   if(!freeRoam())return notify('Westbay Pier   /   Switch to Free Flight',2.1)
   if(actions.busy||rupture)return notify('Finish your move first',1.2)
   stats.flush();clearKeys();gear.clear();clearMotion()
   pier.stop();pos.set(-208,4.15,-987);pitch=.034;camDist=5;offset=.41
   heading.copy(direction(yaw,pitch));lateral.set(1,0,0)
   hints=0;stats.anchor();view.shadow()
 }
 const prompt=by('ride'),rideChoice=by('rideChoice')
 function rideInfo(){
   const pick=!pier.riding&&freeRoam()&&pier.offer(pos)
   const label=pier.riding?pier.name+'   /   Exit ride':pick?'Ride '+pier.title(pick):''
   rideChoice.hidden=!pick||!pier.atGate(pos)
   prompt.hidden=!label
   if(label&&prompt.lastElementChild.textContent!==label)prompt.lastElementChild.textContent=label
 }
 function board(){
   if(!freeRoam()||actions.busy||rupture||!pier.start(pier.offer(pos)))return
   stats.flush();clearKeys();gear.clear();clearMotion();stats.anchor()
   pier.seat(0,camera);pos.copy(camera.position);stats.anchor()
   hero.root.visible=shade.visible=false
   document.body.classList.add('riding')
   by('flash').style.opacity=0;scene.userData.speedLines=0
   rideInfo();sound.click();view.shadow()
 }
 function leaveRide(){
   const [x,z]=pier.gate(pier.riding)
   pier.stop();clearKeys();clearMotion()
   camera.up.copy(up);camera.fov=61
   hero.root.visible=true;document.body.classList.remove('riding')
   pos.set(x,2.4,z)
   heading.copy(direction(yaw,pitch));lateral.set(1,0,0)
   camDist=4;offset=.48;pitch=.1
   rideInfo();stats.anchor();sound.click();view.shadow()
 }
 by('patrol').onclick=()=>play(false,false,true)
 by('retry').onclick=()=>play(false,true)
 by('course').onclick=()=>{if(course.active){course.clear();play()}else play(true)}
 by('restart').onclick=()=>play(false,true)
 by('next').onclick=()=>setSuit(suit+1);by('prev').onclick=()=>setSuit(suit-1)
 by('hangar').onclick=menu
 function inspect(){
   if(mode!=='home')return
   if(bay.isOverview)overview(false)
   zoomTarget=1-zoomTarget;by('zoom').lastElementChild.textContent=zoomTarget?'Full Armor':'Inspect Suit'
   document.body.classList.toggle('inspecting',!!zoomTarget)
 }
 by('zoom').onclick=inspect
 by('assemble').onclick=suitUp
 by('inspect').ondblclick=e=>{if(!bay.isOverview||bay.pick(e.clientX,e.clientY,camera)<0)inspect()}
 by('inspect').onpointerdown=e=>{grab=e.clientX;gripTravel=0;e.currentTarget.setPointerCapture(e.pointerId)}
 by('inspect').onpointermove=e=>{if(grab!==null){gripTravel+=Math.abs(e.clientX-grab);displayYaw+=(e.clientX-grab)*.012;grab=e.clientX}}
 by('inspect').onpointerup=e=>{
   if(grab===null||gripTravel>5||mode!=='home')return
   if(!bay.isOverview)return
   const n=bay.pick(e.clientX,e.clientY,camera)
   if(n>=0&&suit!==n)setSuit(n)
 }
 by('inspect').onlostpointercapture=()=>grab=null
 by('lightMode').onclick=()=>{setLighting(lighting==null?true:lighting?false:null);sound.click()}
 function confirmSuit(){
   if(mode!=='home'||!bay.isOverview)return
   overview(false);sound.click();by('start').focus({preventScroll:true})
 }
 by('equipArmor').onclick=confirmSuit
 mountCitySwitch({cities,cityProfile,sound,onBeforeSwitch:()=>stats.flush()})
 const filterBar=by('armorFilters')
 if(filterBar)filterBar.addEventListener('click',e=>{
   const b=e.target.closest('button[data-filter]')
   if(!b)return
   const group=b.dataset.filter
   filterBar.querySelectorAll('button[data-filter]').forEach(t=>t.setAttribute('aria-selected',String(t===b)))
   bay.setFilter?.(group)
   if(group!=='all'&&suits[suit]?.group!==group){
     const first=suits.findIndex(s=>s.group===group)
     if(first>=0)setSuit(first)
   }else{sound.init();sound.click()}
 })
 function changeWeather(){
   const w=view.weather
   const name=w.next(mode!=='play')
   const caption=w.label==='Auto'?'Weather':w.label
   const ui=by('weatherMode')
   ui.dataset.weather=name
   ui.querySelector('span').textContent=caption
   ui.title='Weather [O] · '+w.label
   ui.setAttribute('aria-label','Weather · '+w.label)
   if(mode==='play')notify('Weather · '+w.label,1.4)
   if(mode==='pause')view.render(time,pos,0,0,vel)
   sound.click()
 }
 by('weatherMode').onclick=changeWeather
 by('sound').onclick=mute
 document.addEventListener('pointerlockchange',()=>{if(!cursorMode&&!document.pointerLockElement&&mode==='play'&&!actions.dead)pause()})
 addEventListener('blur',()=>{clearKeys();pause()})
 addEventListener('contextmenu',e=>e.preventDefault())
 addEventListener('keydown',e=>{
   let k=e.code
   if(options.visible){if(k==='Escape'){e.preventDefault();options.close()}return}
   if(k==='Comma'&&!stats.open&&!by('guide').open&&!e.repeat&&!e.ctrlKey&&!e.metaKey){
     e.preventDefault();options.open();return
   }
   if(k==='F3'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
     e.preventDefault()
     if(!e.repeat){meter.hidden=!meter.hidden;options.saveMeter(!meter.hidden);meter.textContent='FPS';hudCtrl.resetMeter()}
     return
   }
   if(stats.open)return
   if(['AltLeft','AltRight','Space','ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Tab'].includes(k)&&mode==='play')e.preventDefault()
   if(e.repeat)return
   if(by('guide').open){
     if(k==='KeyH'||k==='Escape'){e.preventDefault();manual.dismiss(k==='KeyH')}
     return
   }
   if(pier.riding&&k!=='KeyM'&&k!=='KeyN'&&k!=='KeyO'){
     if(k==='Enter'||k==='Escape'){e.preventDefault();leaveRide()}
     else if(k==='KeyP')pause()
     return
   }
   if(k==='KeyH'){manual.open();return}
   if(k==='Backquote'&&mode==='play'&&!actions.dead){e.preventDefault();if(!e.repeat)toggleCursorMode();return}
   if(k==='F5'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)toggleVisor();return}
   if(k==='F4'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)toggleBoss();return}
   if(k==='F6'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)toggleRescue();return}
   if(k==='Digit0'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){powerTri.cycle();return}
   if(k==='KeyM'&&e.shiftKey){aiVoice.cyclePersona();return}
   if(k==='KeyM'){mute();return}
   if(k==='KeyO'){if(!e.repeat)changeWeather();return}
   if(k==='KeyN'){if(mode==='play')setLighting(!view.dusk);else by('lightMode').click();return}
   if(mode==='home'&&k==='KeyY'){suitUp();return}
   if(mode==='home'&&!bay.isOverview&&(k==='BracketLeft'||k==='BracketRight')){setSuit(suit+(k==='BracketRight'?1:-1));return}
   if(mode==='home'&&(k==='KeyG'||k==='Escape'&&bay.isOverview)){overview(!bay.isOverview);return}
   if(mode==='home'&&bay.isOverview){
     if(/^Digit[1-9]$/.test(k)){setSuit(Number(k.slice(-1))-1);return}
     if(k==='ArrowLeft'||k==='ArrowRight'){
       e.preventDefault();setSuit(suit+(k==='ArrowRight'?1:-1));return
     }
     if(k==='Enter'&&(!document.activeElement?.matches('button')||document.activeElement.matches('#next,#prev,#gallery'))){
       e.preventDefault();confirmSuit();return
     }
   }
   if(mode!=='play'){
     if(k==='Enter'&&document.activeElement.tagName!=='BUTTON')play()
     if(mode==='pause'&&k==='KeyP')play()
     return
   }
   if(actions.dead){
     if(k==='KeyR'||k==='Enter')by('retry').click()
     else if(k==='Escape'||k==='KeyP')pause()
     return
   }
   if(k==='Digit7'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){visitMeridian();return}
   if(k==='Digit8'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){fireSignature();return}
   if(k==='Digit9'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){fireParty();return}
   if(k==='BracketLeft'||k==='BracketRight'){swapSuitInFlight(k==='BracketRight'?1:-1);return}
   if(k==='KeyG'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){visitPier();return}
   if(k==='KeyY'&&p1.partyActive){hopPartySuit();return}
   if(k==='KeyY'&&freeRoam()&&pier.cycle(pos)){rideInfo();sound.click();return}
   if(k==='Enter'){board();return}
   if((k==='KeyI'||k==='Home')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     e.preventDefault();recallTower();return
   }
   keys.add(k)
   if(k==='Digit5'){
     if(!kit.loadout?.s5){notify((kit.title||'Armor')+' · Defense offline',1.1);return}
     gear.shield(!!kit.loadout?.cloak);return
   }
   if(k==='Digit6'){
     if(!actions.holding&&!actions.busy&&!diving&&!acro.name&&gear.attach()){
        if(!flying&&landed){fx.wash(pos,kit.color,.55,false);pos.y+=.045;vel.y=Math.max(vel.y,5)}
        flying=true;landed=launchAssist=false;preload=0
     }
     return
   }
   if(k==='Space'&&!flying&&landed)preload=.001
   if(['KeyJ','KeyK','KeyL','KeyT','Digit1','Digit3','Digit4','Tab'].includes(k))actions.input(k,yaw,landed&&!flying)
   if(k==='Digit2'){p1.startPaint(kit);return}
   if(actions.state.action==='sweep'&&k!=='KeyR'&&k!=='KeyP'&&k!=='Escape'&&k!=='KeyH'&&k!=='KeyM')return
   if(actions.state.action==='backroll'&&(k==='KeyV'||k==='KeyF'))return
   if(k==='KeyV'&&landed&&!flying){
     const vault=pressed('KeyS')&&!actions.busy&&aero.spring(pos,vel,direction(yaw,0))
     flying=true;landed=false
     if(vault){pos.y+=.008;preload=0}
     else{vel.y=6;vel.addScaledVector(direction(yaw,0),12);pos.y+=.09}
   }
   if(flying&&!diving){
     if(k==='Space')acro.arm()
     const sign=+pressed('KeyD')-pressed('KeyA')
     if(!actions.busy&&!aero.busy&&(k==='KeyU'||k==='KeyV'&&sign)){
       if(!acro.begin(k,sign,vel,yaw,pos.y)&&acro.ceiling)notify('Too close to the flight ceiling',1.25)
       return
     }
     if(!acro.name)aero.key(k,pos,vel,heading,lateral)
   }
   if(k==='KeyU'&&!flying&&!manual.pinned)notify(hintFor(jumpTip,psJump,padJump),1.25)
   if(k==='KeyR'){if(invasion.active)play(false,true);else reset();return}
   if(k==='KeyX'){
     if(!kit.loadout?.x){notify((kit.title||'Armor')+' · System offline',1.1);return}
     if(ruptureCD<=0&&actions.startAction('fracture')){
       rupture={age:0,stage:0}
       ruptureCD=6
       sound.click()
     }
   }
   if(k==='KeyE'&&flying){
      if(actions.holding)actions.input(k,yaw)
      else if(shockCD<=0&&actions.state.action!=='airdrop'){diving=true;vel.y=-62}
    }
   if(k==='Escape'||k==='KeyP')pause()
   if(k==='KeyF'){
     if(kit.loadout?.flight==='jump'){
       if(landed&&jumpCooldown<=0&&jumpFuel>.2){
         diving=false;flying=false;landed=false
         vel.y=24;vel.addScaledVector(direction(yaw,0),12);pos.y+=.16
         jumpFuel=Math.max(0,jumpFuel-.45);jumpCooldown=.35
         fx.wash(pos,kit.color,1.4,false);sound.impact(false,'salvo')
         notify('Mark I · Jump jet burst (no sustained flight)',1.5)
       }else notify('Mark I · Jump jets recharging',1.2)
       return
     }
     diving=false
     flying=!flying
     if(flying){if(landed)depart(0);landed=false;vel.y=Math.max(vel.y,11);pos.y+=.12}
   }
   if(k==='KeyQ'){
     if(!kit.loadout?.q){notify((kit.title||'Armor')+' · Weapon offline',1.1);return}
     if(shockCD<=0&&actions.startAction('shock')){
       const center=eye(),r=(kit.loadout?.qRadius??17)*kit.damage
       if(breakAt(center,r,up.clone()))debris.hit(center,up,1.3,true)
       if(actions.incidents.active)actions.incidents.area(center,r,55*kit.damage,up,'shock')
       fx.wave(center,r);sound.impact(true)
       shake=.25;glare=.8;shockCD=3.6
     }
   }
 })
 addEventListener('keyup',e=>{
   if(pad.down(e.code)||touch?.down(e.code))return
   keys.delete(e.code)
   if(e.code==='Digit6')gear.release()
   if(e.code==='Digit2'&&mode==='play'&&!actions.dead){
     const hs=suitScale(),fwd=camera.getWorldDirection(new V())
     const orig=visor.active?camera.position.clone().addScaledVector(up,-.22).addScaledVector(fwd,.52):eye()
     const res=p1.releasePaint({kit,camera,origin:orig,fwd,right:lateral})
     if(res==='tap')actions.input('Digit2',yaw,landed&&!flying)
   }
 })
 addEventListener('mousemove',e=>lookMove(e.movementX,e.movementY))
 function lookMove(mx,my){
   if(mode!=='play'||actions.dead||cursorMode)return
   if(pier.riding){pier.look(clamp(mx,-160,160),clamp(my,-160,160));return}
   const k=rmb?.00132:.00206
   const dx=clamp(mx,-160,160)
   yaw-=dx*k;turn=clamp(turn-dx*.009,-.7,.7)
   pitch=clamp(pitch-my*k,-1.43,1.43)
 }
 function canChargeRepulsor(){
   const lo=kit?.loadout||{}
   return !!(lo.lmb&&suit!==26&&lo.lmbMode!=='rocket'&&actions.canFire)
 }
 function fireChargedShot(){
   const pct=clamp((chargeTimer-.18)/.57,0,1)
   const axis=invasion.active?camera.getWorldDirection(new V()):heading
   const sight=actions.sight(camera.position,axis,invasion.active?1560:680)
   const end=sight?sight.point:camera.position.clone().addScaledVector(axis,660)
   const orig=visor.active
     ?camera.position.clone().addScaledVector(up,-.22).addScaledVector(lateral,(hand%2?-.32:.32)).addScaledVector(axis,.56)
     :hero.palms[hand%2].getWorldPosition(new V())
   hand++
   p1.markTarget(end,sight)
   p1.fireChargedRepulsor({kit,origin:orig,end,normal:sight?.normal,hit:sight,fwd:axis},pct)
 }
 function shootButton(button,down){
   if(down&&(mode!=='play'||actions.dead||pier.riding))return
   if(button===0){
     if(down){
       lmb=true
       if(canChargeRepulsor()){chargeHolding=true;chargeTimer=0;chargeFullCalled=false;chargeCueTick=0}
       else if(actions.canFire)queuedShot=true
     }else{
       const wasCharged=chargeHolding&&chargeTimer>=.18&&mode==='play'&&!actions.dead
       if(wasCharged)fireChargedShot()
       else if(chargeHolding&&actions.canFire&&mode==='play'&&!actions.dead)queuedShot=true
       chargeHolding=false;chargeTimer=0;chargeFullCalled=false;lmb=false
     }
   }
   if(button===2)rmb=down
 }
 canvas.addEventListener('mousedown',e=>{
   if(mode!=='play'||actions.dead||pier.riding)return
   if(cursorMode){setCursorMode(false,true);return}
   requestLock();shootButton(e.button,true)
 })
 addEventListener('mouseup',e=>{if(e.button===0)shootButton(0,false);if(e.button===2)rmb=false})
 function depart(forward){
   boostLift=.22;vel.y=20
   if(forward)vel.addScaledVector(direction(yaw,0),forward*6.2)
   fx.wash(pos,kit.color,1,false);shake=Math.max(shake,.081)
   glare=Math.max(glare,.094)
 }
 function wallKick(side){
   if(!acro.rebound(vel,side))return
   aero.collide();braceTimer=.095
   fx.flash(eye(),kit.color,2.1,.12)
   shake=Math.max(shake,.083)
 }
 function motion(dt){
   if(actions.dead){
     const y=land.ground(pos.x,pos.z)+.021
     if(pos.y>y+.01){
       vel.y=Math.max(-48,vel.y-31*dt)
       const h=trace(eye(),down,1.05-vel.y*dt,.1,true)
       if(h){pos.y=Math.max(h.point.y+.024,y);vel.y=0}
       else pos.y=Math.max(y,pos.y+vel.y*dt)
     }
     return
   }
   const priorAir=flying||!landed,fall=vel.y,approachSpeed=Math.hypot(vel.x,vel.z)
   let side=touch.side||pad.side||(+pressed('KeyD')-pressed('KeyA')),forward=touch.forward||pad.forward||(+pressed('KeyW')-pressed('KeyS'))
   acro.update(dt,flying&&!diving)
   if(acro.name&&actions.busy)acro.cancel()
   if(acro.near)wallKick(side)
   const climb=+pressed('Space')-pressed('KeyC','ControlLeft')
   const look=+pressed('ArrowLeft')-pressed('ArrowRight')
   yaw+=look*dt*1.96+aero.reversal(dt)
   pitch=clamp(pitch+(+pressed('ArrowUp')-pressed('ArrowDown'))*dt*1.46,-1.43,1.43)
   // The approach pad and the tunnel share a centerline. Arm on foot,
   // including after flying in from the river or landing on the open pad.
   const onDeck=!flying&&Math.abs(pos.x-deck.x)<12&&pos.z<=deck.apron&&pos.z>deck.exit&&Math.abs(pos.y-deck.top-.17)<.32
   if(onDeck&&hitCount&&time>=nextPadCheck)checkPad()
   if(!onDeck||Math.cos(yaw)<.68||!padOpen)launchAssist=false
   else if(!launchAssist&&landed&&pos.z>deck.lift&&Math.cos(yaw)>.86&&checkPad()){
     launchAssist=true;hints=0
     notify(hintFor(launchTip,psLaunch,padLaunch),3.4)
   }
   // Straight sprint pulls a slightly off-axis landing onto the centerline.
   // Strafing, aiming and manual turns keep full control.
   const runIn=launchAssist&&landed&&forward>.1&&Math.cos(yaw)>.86&&pressed('ShiftLeft','ShiftRight')&&!actions.busy&&!rmb&&!lmb&&Math.abs(side)<.25&&!look
   // Load against planted boots. Cancelling either key cancels the impulse.
   if(!runIn||climb!==0)deckLoad=0
   if(runIn&&climb===0){
     deckLoad=Math.min(1,deckLoad+dt/.43)
     forward=0
     const center=clamp(Math.atan2(pos.x-deck.x,5),-.45,.45)
     yaw+=Math.atan2(Math.sin(center-yaw),Math.cos(center-yaw))*(1-Math.exp(-dt*12))
     pitch=damp(pitch,.025,7,dt)
     if(deckLoad>=1){
       flying=true;landed=launchAssist=false;preload=deckLoad=0
       forward=1;opening=1;launchAge=0
       vel.copy(direction(yaw,.125)).multiplyScalar(Math.min(kit.boost,54))
       pos.y+=.045
       aero.ignition(pos,heading,vel,suit?kit.color:null)
       notify('Airborne',.78)
     }
   }
   heading.copy(direction(yaw,pitch));lateral.set(Math.cos(yaw),0,-Math.sin(yaw))
   if(flying)preload=0
   const rolling=actions.state.action==='backroll'
   if(rolling&&!rollPulse&&actions.state.phase>.079){
     rollPulse=true
     fx.flash(eye(),kit.color,3.8,.12);shake=Math.max(shake,.047)
   }
   if(!rolling)rollPulse=false
   if((climb>0||preload>0)&&!flying&&!rolling){
     if(kit.loadout?.flight==='jump'){
       // Mark I crude rocket jump-jets: short upward arc burst only, NO hover or sustained flight!
       if(landed&&jumpCooldown<=0&&jumpFuel>.15){
         actions.startAction('launch');landed=false;flying=false;preload=0
         vel.y=24;vel.addScaledVector(direction(yaw,0),forward*10+6);pos.y+=.16
         jumpFuel=Math.max(0,jumpFuel-.42);jumpCooldown=.32
         fx.wash(pos,kit.color,1.3,false);sound.impact(false,'salvo')
       }
     }else{
       preload+=dt
       if(preload>=.115||!landed&&preload<.02){
         const pushed=landed&&!launchAssist
         actions.startAction('launch');flying=true;landed=false;vel.y=10;preload=0
         if(pushed)depart(forward)
         if(vel.y>0)pos.y+=.035
       }
     }
   }
   // Mark I short airborne jump-jet thrust cutoff + ground recharge (plus emergency swim buoy thrust underwater)
   const inWaterCol=land.ground.isWater(pos.x,pos.z)
   const subNow=inWaterCol&&pos.y<(underwater.localSurface?.(pos.x,pos.z)??underwater.waterLevel)
   jumpCooldown=Math.max(0,jumpCooldown-dt)
   if(kit.loadout?.flight==='jump'){
     flying=false
     if(subNow&&climb>0){
       vel.y=Math.min(18,vel.y+46*dt)
       vel.addScaledVector(direction(yaw,0),forward*14*dt)
     }else if(!landed&&climb>0&&jumpFuel>0){
       vel.y=Math.min(26,vel.y+54*dt)
       vel.addScaledVector(direction(yaw,0),forward*16*dt)
       jumpFuel=Math.max(0,jumpFuel-dt/.85)
       if(Math.random()<.45)fx.flash(pos.clone().addScaledVector(up,.3),0xff9438,1.1,.08)
     }else if(landed){
       jumpFuel=Math.min(1,jumpFuel+dt*.78)
     }
   }else if(subNow&&kit.underwater){
     // Sealed suits transition to neutral-buoyant 3D underwater flight/swimming
     flying=true;landed=false
   }
   // Mark II high-altitude icing flaw above 140 m
   if(kit.loadout?.flight==='icing'){
     if(pos.y>140){
       icing=Math.min(1,icing+dt*.22)
       if(!iceWarned){iceWarned=true;notify('Mark II · Icing warning! Descend below 120 m',2.6);aiVoice.say('icing',null,{cooldown:10,priority:2,duration:3.4})}
     }else if(pos.y<120){
       icing=Math.max(0,icing-dt*.45)
       if(icing<.05)iceWarned=false
     }
   }else icing=0
   // Ranged attacks own the arms. Keep steering and the flight motor live.
   const fast=pressed('ShiftLeft','ShiftRight')&&(!actions.busy||actions.rangedFire)
   sprint=damp(sprint,+(!flying&&fast),10,dt)
   if(climb>0)diving=false
   const skid=pressed('AltLeft','AltRight')
   aero.update(dt,flying&&!diving,skid,vel)
   const burning=flying&&((fast&&!lockedOut&&!skid)||aero.dash)&&!diving
   if(!flying||diving||acro.name||actions.busy&&!actions.rangedFire) aero.levelBank(dt)
   else aero.steer(dt,burning&&!lmb,side||-look,-turn,vel.length())
   if(burning&&!forward&&!side&&!climb)forward=1
   aero.trim(dt,!forward&&!climb&&!side&&!burning&&!lmb&&!rmb&&!actions.busy,skid,vel,lateral,heading,flying&&!diving)
   if(!wasBoost&&burning&&!aero.dash&&opening<.6)aero.ignition(pos,heading,vel,suit?kit.color:null)
   wasBoost=burning
   power=clamp(power+(burning?-kit.charge:.245*powerTri.current.recharge*(veronica?.rechargeMult??1))*dt,0,1)
   if(suit===1&&flying&&!burning&&vel.length()>32)power=Math.min(1,power+.44*dt)
   if(power===0)lockedOut=true
   if(power>.28)lockedOut=false
   boost=damp(boost,+burning,burning?9:5,dt)
   turn=damp(turn,0,7,dt)
   bank=damp(bank,(turn-side*.39+look*.37)*(flying?1:.18),7,dt)
   let dest=direction(yaw,flying?pitch:0).multiplyScalar(forward).addScaledVector(lateral,side*.96)
   if(flying||subNow)dest.y+=climb*.93
   if(dest.lengthSq()>1)dest.normalize()
   const iceFactor=1-icing*.62
   const waterFactor=!subNow?1:kit.loadout?.flight==='hydro'?1.45:kit.underwater?.82:uwState.malfunctioning?.35:.55
   const speed=(flying?(burning?kit.boost:kit.cruise):(fast?kit.sprint:kit.run))*(forward<0?.72:1)*iceFactor*waterFactor*powerTri.current.speed*(veronica?.speedMult??1)
   dest.multiplyScalar(speed)
   // Spread wings conserve forward speed. A turn, brake, landing or losing
   // forward input lets the pilot stop normally. No thrust is added at rest.
   wingCarry=false
   if(kit.carry&&flying&&!burning&&forward>0&&!climb&&!skid&&!diving&&!aero.busy&&!acro.name&&!gear.latched&&(!actions.busy||actions.rangedFire)){
     const extra=Math.min(kit.boost,vel.dot(heading))-kit.cruise
     if(extra>0){
       dest.addScaledVector(heading,extra*kit.carry)
       wingCarry=extra>3
     }
   }
   actions.move(dest,dt)
   if(gear.latched&&(!flying||diving||acro.name||actions.holding||actions.busy&&!actions.rangedFire))gear.release()
   if(diving)vel.set(0,-91,0)
   else if(flying){
     if(gear.latched){
       // Retain lateral momentum, allow steering around building corners.
       vel.lerp(dest,1-Math.exp(-dt*1.84))
       gear.pull(dt)
     }else if(!acro.move(dt,vel,dest)&&!aero.move(dt,vel,dest,burning)){
       if(boostLift>0&&climb>=0)dest.y=Math.max(dest.y,8.5*boostLift/.22)
       vel.lerp(dest,1-Math.exp(-dt*(burning?kit.throttle:dest.lengthSq()<.01?6.6:5.8)))
     }
   }
   else{
     vel.x=damp(vel.x,dest.x,subNow?6:15,dt);vel.z=damp(vel.z,dest.z,subNow?6:15,dt)
     vel.y=subNow?damp(vel.y,climb>0?dest.y:climb<0?-14:-3.2,3.5,dt):Math.max(-68,vel.y-34*dt)
   }
   boostLift=Math.max(0,boostLift-dt)
   landed=false
   const delta=vel.clone().multiplyScalar(dt)
   if(delta.lengthSq()>1e-10){
     let v=delta.clone().normalize(),len=delta.length(),impact
     // Three vertical samples keep the boots and torso out of intact floors.
     for(const y of [.39,.975,1.56]){
       const check=trace(pos.clone().addScaledVector(up,y),v,len+.004,.38,false,true)
       if(check&&(!impact||impact.distance>check.distance))impact=check
     }
     // Passive contact must never call breakAt or erase a load-bearing cell.
     // The capsule still slides along the tangent even with boost held.
     if(!impact)pos.add(delta)
     else{
       const moved=Math.max(0,impact.distance-.009)
       pos.addScaledVector(v,moved)
       if(impact.normal.y>.7&&vel.y<0){
         landed=true
         if(climb<0||!flying){flying=false;if(vel.y< -17){shake=.11;sound.impact()}}
       }
       const n=impact.normal,into=Math.min(0,vel.dot(n))
       vel.addScaledVector(n,-into)
       // Static friction on a rolling deck. Do not accumulate a sideways
       // component from gravity while the pilot has no movement input.
       if(impact.vessel&&landed&&!flying&&!side&&!forward&&vel.lengthSq()<.36)vel.setScalar(0)
       if(flying&&!diving&&into<0){
         acro.contact(n,vel,lateral,-into)
         if(acro.name&&Math.abs(n.y)>.39)acro.cancel()
         if(Math.abs(n.y)<.64){
           aero.collide()
           if(-into>8&&ramDelay<=0){
             if(impact.building){
               blocks.scuff?.(impact,-into,.38)
               // High-speed wall ramming chips/dents just the outer wall panel (capped <= 2.95 m).
               if(-into>24){
                 const wallR=clamp((-into-18)*.042*(kit.damage||1),1.45,2.95)
                 const d=blocks.damage(impact.point,wallR,v,impact,true)
                 if(d){hitCount+=d;view.shadow()}
                 debris.hit(impact.point,n,clamp(-into*.018,.55,1.35))
                 fx.hit(impact.point,n,clamp(-into*.016,.6,1.4))
                 alarm(impact.point,22)
                 sound.impact(-into>55)
               }else sound.impact(false,'scrape')
             }else{
               sound.impact(false,'scrape')
             }
             fx.scuff(impact.point,v)
             shake=Math.max(shake,Math.min(.18,-into*.0022))
             ramDelay=.34;braceTimer=.191
             vel.addScaledVector(n,Math.min(-into*.13,9))
           }
           wallKick(side)
         }
       }
       // Fast collisions against choppers, boats, vehicles, bridges, piers, or the carrier deal localized impact damage.
       if(-into>11&&ramDelay<=0&&!impact.building&&!(impact.normal.y>.7&&landed&&!flying&&into>-17)){
         const r=clamp(-into*.082*(kit.damage||1),2.0,5.6)
         let damaged=0
         if(impact.vessel)damaged=port.damage(impact.point,r,v)
         else{
           damaged=city.damage(impact.point,r,v)+port.damage(impact.point,r,v)+works30.damage(impact.point,r*.8)+disasters.damage(impact.point,r*.8)+pier.damage(impact.point,r*.8)
           if(-into>28)damaged+=carrier.damage(impact.point,clamp(-into*.045,1.6,3.4),v)
         }
         if(damaged){
           hitCount+=damaged;view.shadow()
           debris.hit(impact.point,n,clamp(-into*.02,.65,1.4))
           fx.hit(impact.point,n,clamp(-into*.02,.65,1.5))
           alarm(impact.point,24)
           sound.impact(-into>34)
           shake=Math.max(shake,Math.min(.2,-into*.003))
           ramDelay=.34
         }
       }
       const slide=vel.clone().multiplyScalar(dt*(1-Math.min(1,moved/len)))
       if(slide.lengthSq()>.000001){
         const travel=slide.length(),d=slide.normalize()
         let edge=null
         for(const y of [.39,.975,1.56]){
           const hit=trace(pos.clone().addScaledVector(up,y),d,travel,.38,false,true)
           if(hit&&(!edge||hit.distance<edge.distance))edge=hit
         }
         pos.addScaledVector(d,edge?Math.max(0,edge.distance-.008):travel)
       }
     }
   }
   // A resting boot can still be closer to a roof than the collision
   // margin while gravity moves it less than a millimetre per tick. Test
   // support directly, including the first frame of a backward step.
   if(!landed&&!flying&&!priorAir&&vel.y<=0&&vel.y> -1.05){
     const under=trace(pos.clone().addScaledVector(up,.39),down,.042,.38,false,true)
     if(under&&under.normal.y>.7){
       pos.y+=.029-under.distance
       vel.y=0;landed=true
     }
   }
   if(carrier.hover(pos,vel)||invasion.reject(pos,vel)){
     flying=true;landed=diving=false;preload=deckLoad=0
     if(acro.name)acro.cancel()
   }
   underwater.collide?.(pos,vel,.55)
   const inSeaCol=land.ground.isSea?land.ground.isSea(pos.x,pos.z):inWaterCol
   const solidFloor=()=>land.ground.solid?land.ground.solid(pos.x,pos.z):land.ground(pos.x,pos.z)
   let floor=inSeaCol?underwater.seabedAt(pos.x,pos.z):solidFloor()
   if(diving&&(landed||pos.y<=floor+.03)){
     diving=false;vel.setScalar(0);pos.y=Math.max(floor+.08,pos.y)
     const p=eye(),r=12*kit.damage
     if(breakAt(p,r,down.clone()))debris.hit(p,up,1.7,true)
     actions.startAction('slam')
     if(actions.incidents.active)actions.incidents.area(p,r,100*kit.damage,down,'slam')
     fx.wave(p,r);fx.hit(p,up,2);sound.impact(true)
     shake=.32;glare=1;shockCD=3.6;flying=true
     floor=inSeaCol?underwater.seabedAt(pos.x,pos.z):solidFloor()
   }
   if(pos.y<=floor+.025){
     if(vel.y< -14&&city.ground(pos.x,pos.z)===0){shake=.09;sound.impact()}
     pos.y=floor+.021;vel.y=Math.max(0,vel.y)
     if(inWaterCol){if(climb<=0&&!kit.underwater){flying=false;landed=true}else flying=true}
     else if(climb<=0||rolling||preload>0){flying=false;landed=true}
   }
   if(pos.y>CEILING){pos.y=CEILING;vel.y=Math.min(0,vel.y)}
   if(Math.abs(pos.x)>895||pos.z>895||pos.z< -1311){
     pos.x=clamp(pos.x,-895,895);pos.z=clamp(pos.z,-1311,895)
     notify('City limits   /   R to return',1.4)
   }
   aim=damp(aim,+rmb,13,dt)
   const raised=((lmb||rmb||queuedShot)&&actions.canFire)||(rupture&&rupture.age<.5)
   fire=damp(fire,raised?1:0,raised?42:9,dt)
   landing=damp(landing,0,6,dt)
   if(landed&&priorAir&&fall<-3){
     if(fall< -8)alarm(pos,clamp(11-fall*.61,16,42))
     // High-altitude hard landing cracks the street asphalt right beneath the boots!
     if(!diving&&!inWaterCol&&fall< -16&&Math.abs(pos.y-land.ground(pos.x,pos.z))<.8){
       const weight=suit===2?1.45:suit===12?1.25:suit===14?1.2:1.0
       const crackR=clamp((-fall-14)*.08*weight,1.5,3.85)
       const cracked=land.damage(pos,crackR)
       city.roadCut?.(pos,crackR,land.ground)
       if(cracked){hitCount+=cracked;view.shadow()}
       debris.hit(pos,up,clamp(-fall*.02,.65,1.35))
       city.gust(pos,crackR*2.2)
       fx.wave(pos,crackR*1.6)
       shake=Math.max(shake,clamp(-fall*.004,.1,.28))
       sound.impact(-fall>30)
     }
     if((suit===2||suit===12||suit===8)&&fall< -14){
       const qR=suit===2?14:suit===12?10:7
       fx.wave(pos,qR);sound.combat('absorb')
       actions.incidents.area(pos,qR*.85,suit===2?42:26,up)
       city.gust(pos,qR)
     }
     landing=clamp(-fall*.06,0,1)
     boostLift=0
     if(!diving)fx.wash(pos,kit.color,.25+.71*landing,true)
   }
   // A shallow, fast arrival transfers momentum into a two-foot skid.
   // Pick the leading leg from lateral travel and keep it through recovery.
   const glideAllowed=actions.state.action==='idle'&&!lmb&&!rmb&&!diving
   if(priorAir&&landed&&!flying&&fall< -3&&approachSpeed>11&&glideAllowed){
     glideAge=0;glideSide=vel.dot(lateral)<-.7?-1:1
     shake=Math.max(shake,.063);alarm(pos,16)
   }
   let setup=0
   if(flying&&fall< -4&&approachSpeed>11&&glideAllowed){
     const dist=-fall*.345
     const floor=trace(eye(),down,dist+1.04,0,true)
     if(floor&&floor.normal.y>.65)setup=1-T.MathUtils.smoothstep(floor.distance-1.03,0,dist)
   }
   glidePrep=damp(glidePrep,setup,setup>glidePrep?22:14,dt)
   if(!glideAllowed||!landed||flying||climb>0)glideAge=2
   glideAge+=dt
   const driving=forward||side
   const skidWeight=1-T.MathUtils.smoothstep(glideAge,driving?.12:.31,driving?.339:.652)
   glidePose=damp(glidePose,skidWeight,skidWeight>glidePose?33:glideAllowed?18:35,dt)
   // C or free fall can end in a planted landing. No action lock: the
   // first run, flight or attack input releases the pose immediately.
   if(landed&&!flying&&priorAir&&fall<-17&&Math.hypot(vel.x,vel.z)<7&&actions.state.action==='idle'&&climb<=0){
     impactAge=0;shake=Math.max(shake,.095)
     fx.shatter(pos.clone().addScaledVector(up,.17),up)
   }
   impactAge+=dt
   const interrupt=!landed||flying||side||forward||climb>0||preload||actions.state.action!=='idle'||lmb||rmb
   if(interrupt)impactAge=2
   const plant=T.MathUtils.smoothstep(impactAge,0,.117)*(1-T.MathUtils.smoothstep(impactAge,.41,.921))
   kneel=interrupt?damp(kneel,0,32,dt):plant
   let reach=0
   if(flying&&!diving&&vel.y< -11&&Math.hypot(vel.x,vel.z)<7&&actions.state.action==='idle'){
     const dist=-vel.y*.37
     const ground=trace(eye(),down,dist+1.04,0,true)
     if(ground&&ground.normal.y>.65)reach=1-T.MathUtils.smoothstep(ground.distance-1.03,0,dist)
   }
   flare=damp(flare,reach,reach>flare?25:14,dt)
   const current=vel.length()
   braceTimer=Math.max(0,braceTimer-dt)
   const braced=braceTimer>0
   // The wings bleed speed in level flight. Do not interpret that drag
   // as an air brake while W is still held or the pilot pitches up.
   const trim=braced||wingCarry
   braking=damp(braking,trim?0:clamp((lastSpeed-current)/dt/160,0,1),trim?24:7,dt)
   strafe=damp(strafe,side,9,dt);lastSpeed=current
   shotDelay-=dt;ramDelay-=dt;shockCD-=dt;ramTargetCD-=dt
   if(burning&&actions.incidents.active&&ramTargetCD<=0&&current>33){
     const n=actions.incidents.area(eye(),2.15,78*kit.damage,heading,'ram')
     if(n){ramTargetCD=.23;fx.wave(eye(),3.2);sound.combat('hit');shake=.13}
   }
 }
 function pose(dt){
   hero.root.position.copy(pos);hero.root.rotation.y=yaw
   if(mode==='home'){
     hero.root.position.set(0,.028,0)
     hero.root.rotation.y=displayYaw+.045*Math.sin(time*.47)+.18*poseFlash
     if(suitTime>=0){
       suitTime+=dt
       while(latchIndex<latches.length&&suitTime>=latches[latchIndex])sound.latch(latchIndex++)
       if(suitTime>=assemblyDuration)lockSuit()
     }
     hero.update(dt,{time,suit,showcase:true,inspection:zoom,fly:1,assembly:suitTime})
     return
   }
   // Arm the wrist before emitting the bolt. Keep a short tap until contact.
   if((lmb||queuedShot)&&!rmb&&shotDelay<=0&&actions.canFire&&!winding&&mode==='play'){
     sound.prime(hand%2);actions.startAction('pulse');winding=queuedShot=true;shotDelay=.051
   }
   tracking=damp(tracking,+launchAssist,launchAssist?6:3.7,dt)
   opening=Math.max(0,opening-dt*1.52)
   launchAge=Math.min(5,launchAge+dt)
   const clearRun=flying&&vel.z< -16&&Math.abs(pos.x-deck.x)<12&&pos.y>deck.top-2&&pos.y<deck.top+14&&launchAge<2.2
   const funnel=clearRun?T.MathUtils.smoothstep(pos.z,deck.exit-12,deck.exit+32)*T.MathUtils.smoothstep(launchAge,.08,.32):0
   launchChase=damp(launchChase,funnel,funnel>launchChase?14:7.8,dt)
   const gate=deck.exit-pos.z
   const aperture=clearRun&&Math.cos(yaw)>.86?T.MathUtils.smoothstep(gate,-12,4)*(1-T.MathUtils.smoothstep(gate,8,45)):0
   scene.userData.inTunnel=false
   scene.userData.sunAdapt=damp(scene.userData.sunAdapt||0,aperture,aperture>.05?17:6,dt)
   let contactSoon=braceTimer>0&&flying
   if(!contactSoon&&wasBoost&&vel.lengthSq()>32*32){
     const dir=vel.clone().normalize(),obstacle=blocks.ray(eye(),dir,vel.length()*.15+.48,.24)
     contactSoon=!!obstacle&&obstacle.normal.dot(dir)<-.28
   }
   brace=damp(brace,+contactSoon,contactSoon?25:10,dt)
   const run=clamp(Math.hypot(vel.x,vel.z)/7,0,1)
   const actualPitch=vel.length()>4?Math.asin(clamp(vel.y/vel.length(),-1,1)):pitch
   const ready=tracking*(1-T.MathUtils.smoothstep(vel.length(),.2,6)*(1-sprint))*(1-T.MathUtils.smoothstep(deck.spawnZ-pos.z,2,9))
   const windup=0
   const runwayBound=0
   const cover=tracking*(1-T.MathUtils.smoothstep(deck.spawnZ-pos.z,32,49))
   roofTone=cover
   const flatSpeed=Math.hypot(vel.x,vel.z)
   const ranged=['idle','pulse','beam','flame'].includes(actions.state.action)
   const freeFlight=flying&&!acro.name&&!aero.busy&&aero.drift<.15&&(!actions.busy||ranged)
   const freeLook=freeFlight&&flatSpeed>5
   const desiredYaw=freeLook?Math.atan2(-vel.dot(lateral),-vel.x*Math.sin(yaw)-vel.z*Math.cos(yaw)):0
   if(!flying||flatSpeed<1)flightAngle=0
   else flightAngle+=Math.atan2(Math.sin(desiredYaw-flightAngle),Math.cos(desiredYaw-flightAngle))*(1-Math.exp(-dt*12))
   flightAngle=Math.atan2(Math.sin(flightAngle),Math.cos(flightAngle))
   const circuit=acro.name==='Vertical loop',screw=acro.name==='Corkscrew'
   aero.front.move(dt,pos,heading)
   hero.update(dt,{time,transport:port.carry,deckLoad,deckAge:launchAge,kneel,flare,skate:glidePose,skateSide:glideSide,skatePrep:glidePrep,ready,windup,runwayBound,launchChase,
     glideWing:clearRun?T.MathUtils.smoothstep(launchAge,.04,.22)*(1-T.MathUtils.smoothstep(gate,8,66))*
       (1-.764*T.MathUtils.smoothstep(launchAge,.27,.54)*(1-T.MathUtils.smoothstep(gate,-64,-16))):0,
     cover,ignition:opening,chargeLift:Math.max(deckLoad*.62,Math.min(1,preload/.105)),arrest:aero.settle,brakeAge:aero.phase,carve:aero.carve,slip:aero.slip,surge:aero.front.gain,speed:vel.length(),
     shotDelay,winding,twinPulse:suit===11&&((winding?hand+1:hand)%3===0),shieldLife:gear.shieldLife,tetherTarget:gear.target,pathPitch:freeFlight&&ranged?actualPitch:undefined,sightPitch:pitch,
      pathYaw:flightAngle,loop:acro.loop,cork:acro.cork,wallKick:acro.kick,liftBurst:boostLift/.22,
     run:landed?run:0,fly:+flying,boost,bank,aim,fire,pitch:circuit||screw?0:fire>.1||['chest','salvo','beam','flame'].includes(actions.state.action)?pitch:actualPitch,suit,
     ...actions.state,breach:brace,grounded:landed,sprint,turn,vy:vel.y,hand:winding?hand%2:Math.max(0,hand-1)%2,
     strafe,brake:braking,land:Math.max(landing,preload*.36*8),drift:aero.drift,roll:aero.roll,flip:aero.flip,spring:aero.rebound,dive:+diving,vertical:clamp(vel.y/20,-1,1)})
   if(preload>0){
     for(const foot of hero.feet){
       const sole=foot.getWorldPosition(new V());sole.y+=.076
       fx.flash(sole,kit.color,.52+5.1*preload,.061)
     }
   }
   if(mode!=='home')contact()
   scuff-=dt
   if(glideAge<.32&&scuff<=0&&vel.lengthSq()>6){
     scuff=.042
     fx.scuff(hero.feet[glideSide>0?0:1].getWorldPosition(new V()),vel)
   }
 }
 function moveIsRanged(action){return ['pulse','beam','chest','salvo','flame','sweep','fracture','lift','carry','throw','airdrop'].includes(action)}
 function cameraFrame(dt){
   if(mode==='home'){
     zoom=damp(zoom,zoomTarget,8,dt);poseFlash=damp(poseFlash,0,5,dt)
     bay.update(camera,time,zoom,dt)
     return
   }else if(visor.active&&mode==='play'&&!pier.riding&&!actions.dead){
     const hs=suitScale()
     const bob=landed&&!actions.busy?Math.min(.028,vel.length()*.002)*-Math.cos(4*Math.PI*(hero.stridePhase-.094)):Math.sin(time*1.9)*.008
     const base=pos.clone().addScaledVector(up,1.52*hs+bob).addScaledVector(heading,.26*hs)
     const camFloor=land.ground.isWater(base.x,base.z)?underwater.seabedAt(base.x,base.z):land.ground(base.x,base.z)
     base.y=Math.max(base.y,camFloor+.32)
     underwater.collide?.(base,null,.28)
     camera.position.copy(base)
     const desired=68+boost*14+aero.front.gain*9-aim*12+Math.min(4,vel.length()*.045)
     camera.fov=damp(camera.fov,desired,7,dt)
     camera.rotation.set(pitch+shake*Math.sin(shakeTime*83)*.045,yaw,bank*.16-.22*aero.slip*(1-aim)+.05*Math.sin(aero.roll)+shake*Math.cos(shakeTime*95)*.04,'YXZ')
     hero.root.visible=false
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
     return
   }else{
     const skill=actions.state,core=skill.action==='chest'?Math.sin(skill.phase*Math.PI):0
     const fight=skill.stance
     const sweepView=skill.action==='sweep'?T.MathUtils.smoothstep(skill.phase,.11,.38)*(1-T.MathUtils.smoothstep(skill.phase,.722,1)):0
     rollView=damp(rollView,skill.action==='backroll'?Math.sin(skill.phase*Math.PI):0,11,dt)
     if(skill.action==='airdrop')dropView=skill.phase*.94
     else dropView=Math.min(2,dropView+dt*(lmb||rmb||!flying||skill.action!=='idle'?3:1))
     const arch=T.MathUtils.smoothstep(dropView,.071,.572)*(1-T.MathUtils.smoothstep(dropView,1.035,1.54))
     const follow=T.MathUtils.smoothstep(dropView,.43,.814)
     if(['punch','cross','kick','uppercut','parry','block'].includes(skill.action))orbitHold=.52
     orbitHold-=dt
     const orbitWant=orbitHold>0&&!lmb&&!rmb&&!flying&&!moveIsRanged(skill.action)
     orbit=damp(orbit,+orbitWant,orbitWant?8:10,dt)
     const pushIn=tracking*sprint*T.MathUtils.smoothstep(deck.spawnZ-pos.z,8,31)
     const focusDrop=(1-fight)*(1-Math.max(aim,fire))*(1-orbit)*Math.max(kneel,.52*flare)
     plantView=damp(plantView,Math.max(0,focusDrop),focusDrop>plantView?10:13,dt)
     // Move into the over-shoulder view only after coasting to a stop.
     // Keep the entire visor-to-boots silhouette between the HUD corners.
     const idleAir=+(flying&&!diving&&!lmb&&!rmb&&skill.action==='idle'&&!aero.label)
     const focus=idleAir*(1-T.MathUtils.smoothstep(vel.length(),2,19))*(1-fight)*(1-arch)
     hoverView=damp(hoverView,focus,focus>hoverView?3.7:8,dt)
     const slideView=aero.carve*(1-aim)*(1-orbit),glide=slideView*(1-boost)
     // Track the last strides through the aperture. Release the narrow
     // lens as the feet clear the deck or the player aims.
     const runwayLens=pushIn*(1-aim)*(1-orbit)
     const tunnel=launchChase*(1-aim)*(1-orbit)*(1-fire)
     const desired=61-2.79*tunnel-8.95*runwayLens-4*glide+5.8*aero.front.gain-8*plantView-6*tracking+8*opening+boost*10-aim*14+fight*3-core*7+aero.drift*6+Math.sin(aero.flip*.5)**2*6+Math.min(3,vel.length()*.066)
     camera.fov=damp(camera.fov,desired,6,dt)
     const chase=boost*(1-tracking)*(1-aim)*(1-orbit)
     const hs=suitScale()
     camDist=damp(camDist,(4.4+1.17*tunnel+.39*opening+1.49*sweepView+.47*rollView-.493*glidePose-.97*hoverView-1.82*glide-.873*chase-1.19*tracking-.424*pushIn-.45*boost-1.45*aim+fight*.75+core*.48+(actions.holding?1.18:0)+Math.min(.95,vel.length()*.022)*(1-tracking))*(1+(hs-1)*.58),6,dt)
     offset=damp(offset,(.79*(1-sweepView)*(1-tracking)+.168*hoverView-.73*glide-.24*aero.slip*(1-aim)+aim*.13-.74*boost-.34*fight+.68*core)*(1+(hs-1)*.3),6,dt)
     const base=pos.clone().addScaledVector(up,1.34*hs+.174*opening*opening)
     const vertical=new V().crossVectors(lateral,heading)
     base.y-=.526*rollView+.388*glidePose+.393*hoverView+.186*glide+.223*chase+.436*tracking+.04*opening-.17*pushIn+.37*plantView
     base.y+=.331*tunnel
     base.y+=.32*sweepView+.39*fight+(actions.holding?.39:0)+Math.min(.018,vel.length()*.0015)*-Math.cos(4*Math.PI*(hero.stridePhase-.094))*(landed&&!actions.busy?1:0)
     const rise=.113*tracking*(1-Math.max(aim,fire))*(1-T.MathUtils.smoothstep(deck.spawnZ-pos.z,1,14))
     const delta=heading.clone().multiplyScalar(-camDist-.46*tunnel+.45*opening*(1-tracking)).addScaledVector(lateral,offset).addScaledVector(vertical,.48+boost*.16+rise*camDist)
     // Track a vertical landing over the leading shoulder. This uses
     // the same wall sweep as flight and returns to aim on any action.
     if(plantView>.001){
       const close=direction(yaw,-.035).multiplyScalar(-2.11).addScaledVector(lateral,1.98)
       delta.lerp(close,plantView)
     }
     // Track both silhouettes for melee, moving the camera to the flank.
     // Re-use the regular wall sweep and return to the reticle when aiming.
     if(orbit>.001){
       const angle=orbit*1.04
       const sideView=direction(yaw,-.084).multiplyScalar(-4.05*Math.cos(angle))
       sideView.addScaledVector(lateral,3.54*Math.sin(angle)+.44);sideView.y+=.39
       delta.lerp(sideView,Math.min(1,orbit*2.15))
     }
     if(arch>0){
       const high=direction(yaw,0).multiplyScalar(-3.04+follow*1.6).addScaledVector(lateral,4.14)
       high.y=6.05*arch+follow*1.41
       delta.lerp(high,arch)
     }
     // Side dolly follows a full loop without flipping the horizon.
     const pass=acro.name==='Vertical loop'?Math.sin(acro.phase*Math.PI)**2:0
     if(pass){
       const cut=direction(yaw,0).multiplyScalar(-3).addScaledVector(lateral,11.8)
       cut.y=1.48
       delta.lerp(cut,pass)
     }
     let len=delta.length();delta.normalize()
     const baseInWater=land.ground.isWater(base.x,base.z)
     const wall=trace(base,delta,len,.18,!baseInWater)
     const d=wall?Math.max(.18,wall.distance-.08):len
     camera.position.copy(base).addScaledVector(delta,d)
     const camFloor=land.ground.isWater(camera.position.x,camera.position.z)?underwater.seabedAt(camera.position.x,camera.position.z):land.ground(camera.position.x,camera.position.z)
     camera.position.y=Math.max(camera.position.y,camFloor+.28)
     underwater.collide?.(camera.position,null,.34)
     hero.root.visible=d>.78
     camera.rotation.set(pitch-rise-0.0405*runwayLens+shake*Math.sin(shakeTime*83)*.047,yaw,bank*(.13+aero.drift*.27)-.26*aero.slip*(1-aim)+.062*Math.sin(aero.roll)+shake*Math.cos(shakeTime*95)*.045,'YXZ')
     if(pass>.001){
       const saved=camera.quaternion.clone()
       camera.lookAt(eye())
       camera.quaternion.slerp(saved,1-Math.min(1,pass*3.4))
     }
     if(plantView>.001){
       const saved=camera.quaternion.clone()
       camera.lookAt(pos.clone().addScaledVector(up,.646).addScaledVector(heading,.286))
       camera.quaternion.slerp(saved,1-plantView)
     }
     if(arch>0){
       const saved=camera.quaternion.clone()
       const center=eye().addScaledVector(direction(yaw,0),1.81+1.23*follow)
       center.y-=1.95*T.MathUtils.smoothstep(dropView,.336,.598)+2.26*follow
       camera.lookAt(center)
       camera.quaternion.slerp(saved,1-arch)
     }
     if(orbit>.001){
       const saved=camera.quaternion.clone()
       camera.lookAt(eye().addScaledVector(direction(yaw,0),.91))
       camera.quaternion.slerp(saved,1-orbit)
     }
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function activateRift(dt){
   ruptureCD-=dt
   if(!rupture)return
   const r=rupture
   r.age+=dt
   if(r.age<.31){
     for(const palm of hero.palms)fx.flash(palm.getWorldPosition(new V()),0xffbd63,1.4+r.age*4,.075)
     return
   }
   if(!r.hit){
     r.hit=actions.aimTrace(camera.position,heading,370,0,true)
     const target=r.hit?.point??eye().addScaledVector(heading,370)
     for(const palm of hero.palms)fx.shot(palm.getWorldPosition(new V()),target,false)
     if(!r.hit){rupture=null;ruptureCD=.6;return}
     r.dir=heading.clone()
     fx.hit(target,r.hit.normal,2.7);fx.wave(target,17)
     debris.hit(target,r.hit.normal,1.65,true)
     alarm(target,56)
     if(r.hit.building)city.gust(target,25)
     shake=.185;glare=.53;sound.impact(true)
     if(actions.incidents.active)actions.incidents.area(target,14,135*kit.damage,r.dir,'fracture')
     if(!r.hit.building){breakAt(target,13*kit.damage,r.dir);rupture=null;return}
   }
   if(r.age>=.31+r.stage*.095){
     const removed=blocks.damage(r.hit.point,6+r.stage*11,r.dir,r.hit,true)
     if(removed){view.shadow();hitCount+=removed;shake=Math.max(shake,.066)}
     if(++r.stage>=8)rupture=null
   }
 }
 function shoot(){
   if(!actions.canFire){winding=queuedShot=false;fx.laserTo(null);return}
   if(uwState.malfunctioning&&(lmb||rmb)&&Math.sin(time*27)>-.25){fx.laserTo(null);return}
   const lo=kit.loadout||{}
   if(rmb&&!lo.rmb){fx.laserTo(null);return}
   if(!rmb&&lmb&&!lo.lmb){fx.laserTo(null);winding=queuedShot=false;return}
   // Mark I RMB unleashes continuous wrist flamethrower!
   if(rmb&&lo.rmbMode==='flame'){
     fx.laserTo(null)
     if(actions.state.action!=='flame')actions.startAction('flame')
     return
   }
   if(!rmb)fx.laserTo(null)
   if(!rmb&&chargeHolding&&chargeTimer>=.18)return
   if(!rmb&&(!winding||shotDelay>0))return
   // War Machine Mk I: LMB = rotating shoulder M134 Minigun; RMB = twin-barrel autocannon!
   const rotary=suit===26&&(rmb||lo.lmbMode==='minigun')
   const orb=!rmb&&lo.lmbMode==='rocket'
   const heavy=!rmb&&lo.lmbMode==='heavy'
   const light=!rmb&&lo.lmbMode==='light'
   if(rotary){fx.laserTo(null);if(shotDelay>0)return}
   const laser=rmb&&!rotary
   const axis=invasion.active?camera.getWorldDirection(new V()):heading
   const sight=actions.sight(camera.position,axis,invasion.active?1560:680)
   const end=sight?sight.point:camera.position.clone().addScaledVector(axis,660)
   let emitter=null
   if(rotary){
     const tag=rmb?'autocannon':'minigun'
     emitter=hero.spine.children.find(m=>m.userData?.weaponAnchor===tag)??hero.spine.getObjectByName('cascade')
   }else if(orb){
     emitter=hero.limbs[hand%2].elbow.getObjectByName('bracer')
   }
   const a=emitter?emitter.localToWorld(rmb&&suit===26?new V(-.026,.152,-.326):suit===26?new V(0,0,-.30):new V(0,0,0)):visor.active?camera.position.clone().addScaledVector(up,-.24).addScaledVector(lateral,(hand%2?-.32:.32)).addScaledVector(axis,.54):hero.palms[hand%2].getWorldPosition(new V())
   const d=end.clone().sub(a).normalize()
   if(orb){
     if(!projectiles.launch(a,end,kit.damage*1.2,0xff9630))return
     sound.combat('orb');fx.flash(a,0xff9630,2.2,.1)
     hand++;winding=queuedShot=false;shotDelay=.68
     return
   }
   let hit=actions.aimTrace(a,d,a.distanceTo(end)+.5,sight?.enemy?.09:0,true)
   if(sight?.unit&&!hit)hit=sight
   const target=hit?.point??end
   p1.markTarget(target,hit)
   if(laser)fx.laserTo(target)
   else if(rotary)projectiles.volley(a,target,hit?.normal,rmb?0xffb848:0xffdf7a,!!hit,emitter)
   else fx.shot(a,target,false)
   if(shotDelay>0)return
   hand++
   winding=queuedShot=false
   const twin=suit===11&&!laser&&hand%3===0
   if(twin)fx.shot(hero.palms[hand%2].getWorldPosition(new V()),target,false)
   if(rotary){
     sound.combat('cascade')
     fx.flash(a,rmb?0xffb440:0xffe488,.72,.075)
   }else sound.shot(laser,(hand-1)%2,a.distanceTo(target))
   const dmgMult=light?.45:heavy?1.4:twin?2:1
   const blastMult=light?.48:heavy?1.45:twin?1.7:1
   if(hit?.boss){
     boss.applyDamage((rotary?(rmb?12:9):laser?12:25)*dmgMult*kit.damage*powerTri.current.damage*(veronica?.damageMult??1),target)
     fx.hit(target,hit.normal,.28*blastMult);fx.flash(target,hit.crit?0xffe880:kit.color,1.2*blastMult,.08);sound.combat('hit')
     shake=Math.max(shake,laser?.009:.048*blastMult)
   }else if(hit?.enemy){
     actions.incidents.damage(hit.enemy,(rotary?(rmb?12:9):laser?12:25)*dmgMult*kit.damage*powerTri.current.damage*(veronica?.damageMult??1),d,laser?'beam':'pulse',target)
     fx.hit(target,hit.normal,.24*blastMult);fx.flash(target,kit.color,1.05*blastMult,.072);sound.combat('hit')
     shake=Math.max(shake,laser?.009:.044*blastMult)
   }else if(hit){
     if(breakAt(target,(rotary?(rmb?3.2:2.45):laser?5.15:3.88)*blastMult*kit.damage,d,laser,'',hit))debris.hit(target,hit.normal,laser?.88:1.1*blastMult)
     fx.hit(target,hit.normal,laser?.8:blastMult,laser)
     sound.impact()
     shake=Math.max(shake,laser?.009:.037*blastMult)
   }
   shotDelay=rotary?(rmb?.092:.058):laser?.092:heavy?.24:.151
 }
 function hud(dt){
   hints-=dt;notice-=dt
   const status=by('status')
   if(notice<=0||(!launchAssist&&[launchTip,padLaunch,psLaunch].includes(status.textContent))||(flying&&[jumpTip,padJump,psJump].includes(status.textContent)))hudCtrl.setText(status,'')
   manual.update(dt,acro.name||aero.label||(glidePose>.45?'Skid':''),flying&&!diving,landed&&!flying)
   by('hints').style.opacity=!manual.pinned&&hints>0&&!course.active&&!launchAssist?1:0
   const jumpMode=kit.loadout?.flight==='jump'
   const stance=(acro.name||aero.label||actions.label||(gear.latched?'Tether':null)||(uwState.submerged?(uwState.hydro?'Hydro Dive':uwState.malfunctioning?'Water Short':uwState.sealed?'Submerged':'Seal Breach'):null)||(glidePose>.45?'Skid':null)||(diving?'Diving':icing>.2?'Icing':jumpMode?(landed?'Jump Ready':'Jump Arc'):flying?(wingCarry?'Glide':boost>.36?'Boost':vel.length()>3?'Flight':'Hover'):(landed?'Ground':'Free fall'))).toUpperCase()
   hudCtrl.updateFrame({kit,vel,pos,icing,power,jumpFuel,lockedOut,stance,lmb,rmb,shockCD,rupture,ruptureCD,signatures,plantView,orbit,tracking,aim,fire,glare,boost,scene})
 }
 const meter=by('meter19')
 const hudCtrl=createHudController({canvas,meter})
 meter.hidden=new URLSearchParams(location.search).get('fps')!=='1'&&!model.video.meter
 let recovery=0,lastVideo=''
 function graphics(v){
   const key=JSON.stringify({...v,meter:false})
   if(lastVideo===key)return
   lastVideo=key
   scale=1;since=frameCount=recovery=0
   view.configure(v)
   fx.quality(v.preset);hero.quality?.(v.preset)
   if(mode==='pause')view.render(time,pos,0,0,vel)
 }
 const options=makeOptions({model,sound,graphics,muted:syncMute,
   meter:on=>{meter.hidden=!on;hudCtrl.resetMeter()},
   before:()=>{if(mode==='play')pause();clearKeys()}})
 const pad=gamepad32({mode:()=>mode,riding:()=>!!pier.riding,dead:()=>actions.dead,
   overview:()=>bay.isOverview,pause,rotate:angle=>{displayYaw+=angle},aim:lookMove,shoot:shootButton,
   options:()=>model.controls,changed:(label,family)=>{options.connection(label,family);if(label)notify(label+' connected · Press any button',2.4)}})
 touch=touch33({canvas,mode:()=>mode,aim:lookMove,shoot:shootButton,pause,
   riding:()=>!!pier.riding,dead:()=>actions.dead,options:()=>model.controls})
 graphics(model.video)
 setSuit(0,true);menu()
 pose(.8);cameraFrame(.01)
 view.renderer.compile?.(bay.scene,camera)
 view.showcase(bay.scene)
 function preflight(){
   return view.warm?.(hero.root,()=>mode==='home',deck,
     ()=>touch.enabled?[]:[...invasion.prepare()])
 }
 if(!stepping){
   hudCtrl.setWarming(true)
   Promise.resolve(preflight()).catch(()=>{}).finally(()=>hudCtrl.setWarming(false))
 }
 by('start').disabled=false;by('start').firstElementChild.textContent='Deploy · Free Flight'
 document.body.dataset.mode=mode
 let prev=performance.now()
 const getPerfStats=()=>({render:scene.userData.frameInfo,mem:view.renderer.info.memory,scale,flood:works30.flood,disaster:disasters.triggered})
 function frame(stamp){
   const raw=Math.max(.0001,(stamp-prev)*.001);prev=stamp
   pad.poll(raw)
   hudCtrl.drawMeter(raw,mode,getPerfStats)
   if(!stepping&&mode==='play'&&model.video.adaptive&&!document.hidden){
     since+=Math.min(.1,raw);frameCount++
     if(since>=1.6){
       lastfps=frameCount/since
       recovery=lastfps>=58?recovery+1:0
       const floor=Math.min(1,50/model.video.resolution)
       if(lastfps<49&&scale>floor)scale=Math.max(floor,scale-(lastfps<31?.2:.1))
       else if(recovery>=3&&scale<1){scale=Math.min(1,scale+.05);recovery=0}
       view.scale(scale)
       frameCount=since=0
     }
   }
   // Motion is substepped at 60 Hz. Keep the time of slow frames, but
   // never integrate an entire background-tab suspension on return.
   const dt=Math.min(.2,raw)*(stutter>0?.11:1)
   if(mode==='play')stutter=Math.max(0,stutter-raw)
   if(mode!=='pause'){
     time+=dt
     if(mode==='play'){works30.update(dt);disasters.update(dt)}
     const nearRides=mode==='play'&&!pier.riding&&pier.near(pos)
     if(mode==='play'&&!nearRides)pier.update(dt,pos,+view.dusk)
     if(pier.riding){
       carrier.update(dt,pos,false)
       const end=pier.seat(dt,camera)
       const speed=Math.min(45,camera.position.distanceTo(pos)/Math.max(dt,.001))
       pos.copy(camera.position)
       city.update(dt,time,land.ground);crowd.update(dt,pos,land.ground);pier.drawGuests(pos,camera)
       port.update(dt,pos,vel,false);debris.update(dt,camera)
       if(blocks.update(dt))view.shadow()
       sound.update(false,speed,0,true,{altitude:pos.y,suit,grounded:false,ride:pier.riding})
       view.render(time,pos,0,0,vel)
       if(end)leaveRide()
       if(!stepping)requestAnimationFrame(frame)
       return
     }
     if(mode==='play'){
       const stepState={kit,flying,beam:rmb&&!!kit.loadout?.rmb&&kit.loadout?.rmbMode!=='flame',flameHold:rmb&&!!kit.loadout?.rmb&&kit.loadout?.rmbMode==='flame',yaw,pitch}
       gear.tick(dt);projectiles.update(dt)
       actions.update(dt,stepState);yaw=stepState.yaw;pitch=stepState.pitch
       let left=dt
       while(left>1e-6){
         const step=Math.min(left,nearRides?1/100:1/60)
         if(nearRides){
           pier.update(step,pos,+view.dusk)
           pier.separate(pos,vel)
         }
         carrier.update(step,pos,!flying&&landed)
         motion(step)
         if(nearRides&&pier.separate(pos,vel))pos.y=Math.max(pos.y,land.ground(pos.x,pos.z)+.021)
         left-=step
       }
       if(!actions.dead&&invasion.active)invasion.update(dt,pos)
       if(!actions.dead){boss.update(dt,pos);rescue.update(dt,pos)}
       by('bossToggle')?.classList.toggle('on',boss.active)
       document.body.classList.toggle('boss-active',boss.active)
       by('rescueToggle')?.classList.toggle('on',rescue.active)
       if(powerTri.current.regen>0&&!actions.dead)actions.heal?.(powerTri.current.regen*dt)
       if(veronica.regenRate>0&&!actions.dead)actions.heal?.(veronica.regenRate*dt)
       signatures.update(dt,{pos,time})
       veronica.update(dt,time)
       p1.update(dt,{pos,yaw,camera,kit,activePlay:mode==='play'&&!actions.dead})
       suitFx.update(dt,{pos,hp:actions.stats().hp,icing,powerColor:veronica.active?'#f0b849':powerTri.current.color,visible:hero.root.visible,time})
       aiVoice.update(dt)
       // Hold-to-charge repulsor progression
       if(chargeHolding&&actions.canFire&&!rmb){
         chargeTimer+=dt
         if(chargeTimer>=.18){
           const pct=clamp((chargeTimer-.18)/.57,0,1)
           const gp=visor.active?camera.position.clone().addScaledVector(up,-.22).addScaledVector(heading,.54):hero.palms[hand%2].getWorldPosition(new V())
           fx.flash(gp,pct>=.92?0xffd27a:kit.color,.55+pct*1.4,.07)
           chargeCueTick-=dt
           if(chargeCueTick<=0){sound.cue?.('charge',pct);chargeCueTick=.16}
           if(pct>=1&&!chargeFullCalled){chargeFullCalled=true;aiVoice.say('charge_full',null,{cooldown:4,priority:1,duration:1.6})}
         }
       }
       // Sonic surge boom + contextual AI warnings
       const highBoost=boost>.85&&flying&&!diving
       if(highBoost&&!wasHighBoost){
         sound.cue?.('boom');shake=Math.max(shake,.09);pad?.rumble?.(.55,.45,210)
         aiVoice.say('mach_surge',null,{cooldown:14,priority:0,duration:2.0})
       }
       wasHighBoost=highBoost
       uwState=underwater.update(dt,pos,camera,vel,kit)
       if(uwState.damage>0){actions.hurt(uwState.damage);shake=Math.max(shake,.09)}
       const sealBreach=uwState.submerged&&!uwState.sealed
       if(sealBreach&&!prevSealBreach)aiVoice.say('seal_breach',null,{cooldown:12,priority:2,duration:3.2})
       prevSealBreach=sealBreach
       const cStats=actions.stats()
       const isCrit=cStats.hp>0&&cStats.hp<=30&&(actions.incidents.active||invasion.active)
       if(isCrit&&!prevCritical)aiVoice.say('critical',null,{cooldown:16,priority:2,duration:2.8})
       prevCritical=isCrit
       if(invasion.active){
         const invS=invasion.stats()
         if(prevInvLinks>0&&invS.links===0)aiVoice.say('core_open',null,{cooldown:6,priority:2,duration:2.8})
         if(invasion.won&&!prevInvWon)aiVoice.say('victory',null,{cooldown:10,priority:2,duration:3.0})
         prevInvLinks=invS.links;prevInvWon=invasion.won
       }else{prevInvLinks=-1;prevInvWon=false}
       visor.update(dt,{
         yaw,pitch,bank,turn,speed:vel.length(),alt:Math.max(0,pos.y+5),vy:vel.y,
         power,hp:cStats.hp,icing,breach:sealBreach,locks:p1.lockCount,
         partyActive:p1.partyActive,boost,
         charge:chargeHolding&&chargeTimer>=.18?clamp((chargeTimer-.18)/.57,0,1):0
       })
       if(externalFight()!==encounterVisible){
         encounterVisible=!encounterVisible
         document.body.classList.toggle('encounter33',encounterVisible)
       }
       shakeTime+=dt;shake*=Math.exp(-dt*5.5);glare*=Math.exp(-dt*5)
     }
     port.update(dt,pos,vel,flying,!flying&&landed)
     port.separate(pos,vel)
     scene.userData.classicFlight=mode==='play'&&!invasion.active&&!course.active&&!actions.incidents.active
     pose(dt);cameraFrame(dt)
     if(mode==='play'){
       actions.render(dt,yaw);if(!actions.dead)activateRift(dt);shoot();gear.draw();course.update(dt,eye(),camera,notify,sound.click);document.body.classList.toggle('course-active',course.active);hud(dt);rideInfo()
     }else{
       view.showcase(bay.scene)
       if(!stepping)requestAnimationFrame(frame)
       return
     }
     fx.update(dt,camera,boost)
     if(flying&&pos.y<10&&vel.lengthSq()>34*34&&time-lastGust>.18){
       crowd.alarm(pos,14);pier.alarm(pos,14);lastGust=time
     }
     city.update(dt,time,land.ground,pos,vel)
     crowd.update(dt,pos,land.ground);pier.drawGuests(pos,camera)
     if(blocks.update(dt))view.shadow()
     stats.update(dt,flying,landed,port.carry)
     debris.update(dt,camera)
     sound.update(flying,vel.length(),boost,mode==='play',{spill:works30.flood.open?Math.max(0,1-Math.hypot(pos.x-858,pos.z+1116)/260):0,laser:rmb&&!!kit.loadout?.rmb&&suit!==26&&actions.canFire,pulse:lmb&&!rmb&&!!kit.loadout?.lmb&&actions.canFire,flame:actions.state.action==='flame',stride:hero.stridePhase,drift:aero.drift,dive:+diving,roll:aero.roll,turn,grounded:landed,suit,altitude:pos.y,action:actions.state.action,vertical:vel.y,charge:Math.max(deckLoad,Math.min(1,preload/.105)),cover:roofTone,glide:wingCarry,runway:launchAssist&&pressed('ShiftLeft','ShiftRight')&&pressed('KeyW')})
     view.render(time,pos,Math.min(1,vel.length()/110),turn,vel)
   }
   if(!stepping)requestAnimationFrame(frame)
 }
 addEventListener('resize',()=>{if(mode==='pause')view.render(time,pos)})
 if(DEBUG)window.pilot={preflight,touch,carrier,invasion,visitMeridian,sound,options,pad,fx,projectiles,works30,disasters,pier,stats,acro,bay,port,actions,setSuit,swapSuitInFlight,toggleVisor,toggleBoss,toggleRescue,boss,rescue,powerTri,suitFx,veronica,visor,aiVoice,p1,city,cityProfile,underwater,underwaterState:()=>uwState,signatures,fireSignature,fireParty,crowd,aero,menu,land,blocks,debris,hero,view,course,keys,pos,vel,reset,trace,breakAt,play,pause,pose,motion,cameraFrame,shoot,step(sec){frame(prev+sec*1000)},
  look(a,b){yaw=a;pitch=b}, setFly(v){flying=v},state:()=>({mode,suit,dusk:view.dusk,wingCarry,launchAssist,kneel,flare,brace,glideAge,glidePose,glidePrep,glideSide,combat:actions.stats(),equipment:gear.stats(),hitCount,drift:aero.drift,roll:aero.roll,flip:aero.flip,spring:aero.rebound,arrest:aero.settle,brakeAge:aero.phase,carve:aero.carve,slip:aero.slip,surge:aero.front.gain,maneuver:acro.name||aero.label,position:pos.toArray(),speed:vel.length(),flying,landed,power,boost,shockCD,time,yaw,pitch,scale,lastfps,render:{...scene.userData.frameInfo},mem:{...view.renderer.info.memory}})}
 if(!stepping)requestAnimationFrame(frame)
}
launch()
