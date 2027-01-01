import * as T from 'three'

// Phase 2.75: Unique lore-accurate Signature Move VFX & combat engine for all 27 MCU armors.
// Triggered cleanly via the dedicated Signature button / [8] keybind.
const V = T.Vector3, up = new V(0, 1, 0), tmp = new V(), tmp2 = new V()

// Volumetric GLSL shaders for signature shockwaves, helical plasma beams & fresnel orbs.
function makeRingMat(color) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    toneMapped: false, side: T.DoubleSide,
    uniforms: { uColor: { value: new T.Color(color) }, uFade: { value: 1 }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uFade, uTime; varying vec2 vUv;
      void main(){
        float r=length(vUv);
        float a=atan(vUv.y,vUv.x);
        float ripple=0.06*sin(a*9.+uTime*14.)+0.04*cos(a*15.-uTime*19.);
        float d=abs(r-0.78+ripple);
        float band=exp(-d*14.)+0.45*exp(-abs(r-0.55-ripple)*18.);
        float core=exp(-d*42.)*0.95;
        vec3 col=mix(uColor,vec3(1.),clamp(core,0.,1.));
        float mask=smoothstep(1.,0.86,r)*smoothstep(0.18,0.46,r);
        gl_FragColor=vec4(col,(band*0.78+core*0.85)*mask*uFade);
      }`
  })
  m.customProgramCacheKey = () => 'sig-ring-v1'
  return m
}
function makeBeamMat(color) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    toneMapped: false, side: T.DoubleSide,
    uniforms: { uColor: { value: new T.Color(color) }, uFade: { value: 1 }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying float vRim;
      void main(){
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        vRim=abs(dot(n,normalize(-mv.xyz)));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uFade, uTime; varying vec2 vUv; varying float vRim;
      void main(){
        float helix=0.55+0.45*sin(vUv.y*34.-uTime*36.+vUv.x*12.566);
        float pulse=0.72+0.28*sin(vUv.y*12.-uTime*22.);
        float core=pow(clamp(vRim,0.,1.),1.8);
        vec3 col=mix(uColor,vec3(1.),core*0.78);
        float endFade=smoothstep(0.,0.06,vUv.y)*smoothstep(1.,0.92,vUv.y);
        gl_FragColor=vec4(col,(core*0.95+helix*0.42)*pulse*endFade*uFade);
      }`
  })
  m.customProgramCacheKey = () => 'sig-beam-v1'
  return m
}
function makeOrbMat(color) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    toneMapped: false,
    uniforms: { uColor: { value: new T.Color(color) }, uTime: { value: 0 } },
    vertexShader: `varying float vRim;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        vRim=1.-clamp(abs(dot(n,normalize(-mv.xyz))),0.,1.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uTime; varying float vRim;
      void main(){
        float pulse=0.88+0.12*sin(uTime*24.);
        vec3 col=mix(vec3(1.),uColor,smoothstep(0.05,0.85,vRim));
        gl_FragColor=vec4(col*pulse,0.92-vRim*0.3);
      }`
  })
  m.customProgramCacheKey = () => 'sig-orb-v1'
  return m
}
const addMat = (color, opacity = 0.9) => new T.MeshBasicMaterial({
  color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
})

export function createSignatures(scene, hooks) {
  const root = new T.Group()
  root.name = 'Signature Move FX'
  scene.add(root)

  const ringGeo = new T.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2)
  const orbGeo = new T.IcosahedronGeometry(1, 2)
  const shardGeo = new T.OctahedronGeometry(0.18, 1)
  const podGeo = new T.CylinderGeometry(1.1, 1.45, 3.8, 12)
  const podFlareGeo = new T.ConeGeometry(2.6, 8.5, 16, 1, true).rotateX(Math.PI)
  const boltGeo = new T.CylinderGeometry(0.06, 0.06, 1, 8, 1, true)
  const podMat = new T.MeshStandardMaterial({ color: 0x9b1818, metalness: 0.82, roughness: 0.25, emissive: 0x451008, emissiveIntensity: 0.45 })

  const active = []
  const ringPool = [], beamPool = [], orbPool = []
  let cooldown = 0, maxCD = 10, activeName = '', activeTimer = 0

  // Pre-warm signature GLSL shaders during Home hangar preflight so first cast never hitches!
  const warmGroup = new T.Group()
  const warmRing = new T.Mesh(ringGeo, makeRingMat(0x45dcff))
  const warmBeam = new T.Mesh(boltGeo, makeBeamMat(0x45dcff))
  const warmOrb = new T.Mesh(orbGeo, makeOrbMat(0x45dcff))
  warmGroup.add(warmRing, warmBeam, warmOrb)
  ;(scene.userData.flightPrograms ??= []).push(warmGroup)

  function acquireRing(color) {
    const m = ringPool.pop() || new T.Mesh(ringGeo, makeRingMat(color))
    m.material.uniforms.uColor.value.set(color)
    m.material.uniforms.uFade.value = 1
    m.visible = true
    return m
  }
  function acquireBeam(color) {
    const m = beamPool.pop() || new T.Mesh(boltGeo, makeBeamMat(color))
    m.material.uniforms.uColor.value.set(color)
    m.material.uniforms.uFade.value = 1
    m.visible = true
    return m
  }
  function acquireOrb(color) {
    const m = orbPool.pop() || new T.Mesh(orbGeo, makeOrbMat(color))
    m.material.uniforms.uColor.value.set(color)
    m.visible = true
    return m
  }
  function releasePooled(pool, m, cap) {
    m.visible = false
    root.remove(m)
    if (pool.length < cap) pool.push(m)
    else m.material.dispose()
  }

  function spawnRing(pos, color, startR, endR, life, tiltX = 0, tiltZ = 0) {
    const m = acquireRing(color)
    m.position.copy(pos)
    m.rotation.set(tiltX, 0, tiltZ)
    m.scale.setScalar(startR)
    root.add(m)
    active.push({ type: 'ring', mesh: m, age: 0, life, startR, endR })
  }

  function spawnBeam(a, b, color, radius = 0.16, life = 0.55) {
    const dir = tmp.subVectors(b, a)
    const len = dir.length()
    if (len < 0.05) return
    const m = acquireBeam(color)
    m.position.copy(a).lerp(b, 0.5)
    m.scale.set(radius / 0.06, len, radius / 0.06)
    m.quaternion.setFromUnitVectors(up, dir.normalize())
    root.add(m)
    active.push({ type: 'fade', mesh: m, age: 0, life })
  }

  function spawnBolt(a, b, color, segs = 6, spread = 0.85, life = 0.45) {
    let prev = a.clone()
    for (let i = 1; i <= segs; i++) {
      const f = i / segs
      const nxt = a.clone().lerp(b, f)
      if (i < segs) {
        nxt.x += (Math.random() - 0.5) * spread
        nxt.y += (Math.random() - 0.5) * spread
        nxt.z += (Math.random() - 0.5) * spread
      }
      // Dual-layer lightning: crisp outer energy sheath + hot white inner arc
      spawnBeam(prev, nxt, color, 0.18, life)
      spawnBeam(prev, nxt, 0xffffff, 0.065, life * 0.78)
      prev = nxt
    }
  }

  function spawnOrb(pos, vel, color, radius, damage, blastR, life = 1.8, homing = false, gravity = 0) {
    const m = acquireOrb(color)
    m.position.copy(pos)
    m.scale.setScalar(radius)
    root.add(m)
    active.push({ type: 'proj', mesh: m, pos: pos.clone(), vel: vel.clone(), color, radius, damage, blastR, age: 0, life, homing, gravity })
  }

  function spawnPod(dropX, dropZ, targetY, color, radius, damage) {
    const group = new T.Group()
    const body = new T.Mesh(podGeo, podMat)
    const flare = new T.Mesh(podFlareGeo, makeBeamMat(0xff922e))
    flare.position.y = -2.2
    group.add(body, flare)
    group.position.set(dropX, targetY + 135, dropZ)
    root.add(group)
    active.push({ type: 'pod', mesh: group, flare, targetY, color, radius, damage, age: 0, life: 4.5, landed: false })
  }

  function spawnOrbitRing(count, radius, color, duration, fireBeams = false) {
    const nodes = []
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(shardGeo, addMat(color, 0.95))
      root.add(m)
      nodes.push(m)
    }
    active.push({ type: 'orbit', nodes, radius, color, fireBeams, age: 0, life: duration, tick: 0 })
  }

  function trigger(kit, ctx) {
    const sig = kit?.signature
    if (!sig) return false
    if (cooldown > 0) {
      hooks.notify?.(`${sig.name} recharging (${cooldown.toFixed(1)} s)`, 1.0)
      return false
    }
    const { pos, vel, heading, eye, yaw, underwater } = ctx
    const dmgScale = kit.damage || 1
    const c = sig.color ?? kit.color ?? 0x45dcff
    const origin = eye()
    const fwd = heading.clone().normalize()
    const aimHit = hooks.trace?.(origin, fwd, 260, 0.1, true)
    const targetPt = aimHit?.point ?? origin.clone().addScaledVector(fwd, 95)

    cooldown = sig.cooldown || 11
    maxCD = cooldown
    activeName = sig.name
    activeTimer = sig.duration || 1.2
    hooks.notify?.(`SIGNATURE  ·  ${sig.name.toUpperCase()}`, 1.9)
    hooks.sound?.('chest')
    hooks.shake?.(0.24, 0.45)

    switch (sig.kind) {
      case 'lightning_burst': { // Mk LXXXV — Nano Lightning Refocuser
        spawnRing(origin, c, 0.8, 22, 1.1)
        spawnRing(origin, 0xffffff, 0.5, 16, 0.9, 0.5, -0.4)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2
          const end = origin.clone().add(new V(Math.cos(a) * 28, (Math.random() - 0.3) * 14, Math.sin(a) * 28))
          spawnBolt(origin, end, i % 2 ? c : 0xdff8ff, 7, 1.5, 1.05)
        }
        spawnBolt(origin, targetPt, c, 9, 1.8, 1.15)
        hooks.blast?.(origin, 20, 95 * dmgScale, fwd)
        hooks.blast?.(targetPt, 12, 115 * dmgScale, fwd)
        break
      }
      case 'sonic_dash': { // Shotgun — Mach-5 Sonic Cleave
        vel.copy(fwd).multiplyScalar(175)
        spawnRing(origin, c, 1.2, 18, 0.55, Math.PI * 0.5, 0)
        spawnRing(origin.clone().addScaledVector(fwd, 6), 0xffe8b0, 0.8, 12, 0.45, Math.PI * 0.4, 0.2)
        hooks.blast?.(origin.clone().addScaledVector(fwd, 12), 18, 82 * dmgScale, fwd)
        break
      }
      case 'veronica_drop': { // Hulkbuster — Articulated Veronica Cage + 6 attachable Overdrive modules (30 s)
        if (hooks.veronica) {
          hooks.veronica(pos, fwd, dmgScale)
        } else {
          const dropPt = targetPt.clone()
          if (dropPt.distanceTo(pos) > 70) dropPt.copy(pos).addScaledVector(fwd, 18)
          spawnPod(dropPt.x, dropPt.z, dropPt.y, c, 28, 175 * dmgScale)
          spawnRing(new V(dropPt.x, dropPt.y + 0.3, dropPt.z), c, 1.5, 22, 0.9)
          hooks.heal?.(0.45)
          hooks.resetPower?.()
        }
        break
      }
      case 'missile_storm': { // Mk VII — Pod Missile Storm
        spawnRing(origin, 0xffaa44, 0.5, 6, 0.35)
        for (let i = 0; i < 10; i++) {
          const s = (i % 2 ? 1 : -1), spread = (Math.floor(i / 2) - 2) * 0.16
          const dir = fwd.clone().add(new V(Math.cos(yaw) * spread + s * 0.14, 0.08 + (i % 3) * 0.07, -Math.sin(yaw) * spread)).normalize()
          spawnOrb(origin.clone().add(new V(s * 0.55, 0.3, 0)), dir.multiplyScalar(68 + i * 3), i % 3 ? 0xff9230 : c, 0.28, 48 * dmgScale, 8, 2.6, true)
        }
        break
      }
      case 'orbital_slam': { // Starboost — Sub-Orbital Meteor Slam
        vel.set(fwd.x * 26, -78, fwd.z * 26)
        spawnRing(origin, c, 1.0, 26, 0.8)
        spawnRing(origin, 0xffffff, 1.2, 20, 0.65, 0.6, 0.3)
        hooks.blast?.(origin, 22, 92 * dmgScale, new V(0, -1, 0))
        break
      }
      case 'range_salvo': { // Python — Long-Range Salvo Sweep
        for (let i = 0; i < 6; i++) {
          const s = i % 2 ? 1 : -1
          const dir = targetPt.clone().sub(origin).normalize().add(new V((Math.random() - 0.5) * 0.12, 0.05 + i * 0.015, (Math.random() - 0.5) * 0.12)).normalize()
          spawnOrb(origin.clone().add(new V(s * 0.6, 0.1, 0)), dir.multiplyScalar(110), c, 0.32, 62 * dmgScale, 9.5, 2.8, false)
        }
        break
      }
      case 'stealth_emp': { // Sneaky — Ghost Phase EMP
        hooks.cloak?.()
        spawnRing(origin, c, 0.6, 30, 0.85)
        spawnRing(origin, 0x9ef5ff, 0.4, 24, 0.65, 0.3, -0.3)
        hooks.blast?.(origin, 26, 65 * dmgScale, fwd)
        hooks.alarm?.(origin, 48)
        break
      }
      case 'repair_shield': { // Mk V — Briefcase Emergency Plate
        hooks.heal?.(0.35)
        hooks.shield?.(false)
        hooks.resetPower?.()
        spawnRing(origin, c, 0.5, 11, 0.65)
        spawnRing(origin, 0xffd278, 0.8, 14, 0.75, Math.PI * 0.5, 0)
        break
      }
      case 'furnace_blast': { // Mk I — Furnace Flare & Shrapnel
        spawnRing(origin, 0xff6218, 0.6, 17, 0.65)
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2
          const d = new V(Math.cos(a), (Math.random() - 0.1) * 0.35, Math.sin(a)).normalize()
          spawnOrb(origin, d.multiplyScalar(42), i % 2 ? 0xff7b22 : 0xffcc68, 0.34, 44 * dmgScale, 6.5, 1.1, false, -14)
        }
        hooks.blast?.(origin, 16, 88 * dmgScale, fwd)
        break
      }
      case 'drone_halo': { // Rescue — Sentry Drone Halo
        spawnOrbitRing(6, 2.75, c, 4.5, true)
        spawnRing(origin, c, 0.8, 16, 0.6)
        break
      }
      case 'blade_cyclone': { // Silver Centurion — Heated Blade Cyclone
        for (let k = 0; k < 3; k++) spawnRing(origin.clone().add(new V(0, k * 0.35 - 0.2, 0)), c, 0.9, 19 + k * 4, 0.65, 0.18 * (k - 1), 0.15)
        hooks.blast?.(origin, 19, 110 * dmgScale, fwd)
        break
      }
      case 'artillery_nova': { // Heartbreaker — Artillery RT Nova
        spawnBeam(origin, targetPt, c, 1.15, 0.75)
        spawnRing(origin.clone().addScaledVector(fwd, 3), 0xffffff, 0.8, 15, 0.55, Math.PI * 0.5, 0)
        spawnRing(targetPt, c, 1.0, 26, 0.85)
        hooks.blast?.(targetPt, 24, 150 * dmgScale, fwd)
        break
      }
      case 'seismic_crush': { // Igor — Hydraulic Faultline
        vel.y = Math.min(vel.y, -48)
        spawnRing(pos.clone().add(new V(0, 0.4, 0)), c, 1.2, 32, 0.85)
        spawnRing(pos.clone().add(new V(0, 0.6, 0)), 0xffffff, 0.8, 22, 0.65)
        hooks.blast?.(pos, 26, 130 * dmgScale, new V(0, -1, 0))
        break
      }
      case 'cobalt_arc': { // Blue Steel — Arc Blade Overdrive
        spawnBeam(origin, targetPt, c, 0.68, 0.58)
        spawnRing(origin.clone().addScaledVector(fwd, 8), c, 1.0, 14, 0.5, Math.PI * 0.5, 0.4)
        hooks.blast?.(targetPt, 15, 110 * dmgScale, fwd)
        break
      }
      case 'jackhammer': { // Gamma — Pneumatic Jackhammer
        for (let i = 0; i < 3; i++) {
          const p = pos.clone().addScaledVector(fwd, i * 4.5)
          spawnRing(p.add(new V(0, 0.5, 0)), i % 2 ? 0xffbb33 : c, 0.9, 18 + i * 5, 0.75 + i * 0.15)
          hooks.blast?.(p, 16 + i * 3, 72 * dmgScale, new V(0, -1, 0))
        }
        break
      }
      case 'cryo_vent': { // Mk II — Icing Purge Vent
        hooks.clearIce?.()
        hooks.resetPower?.()
        spawnRing(origin, 0xa8f2ff, 0.8, 24, 0.75)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2
          spawnOrb(origin, new V(Math.cos(a) * 44, 2, Math.sin(a) * 44), 0xcff8ff, 0.3, 35 * dmgScale, 5.5, 0.95)
        }
        hooks.blast?.(origin, 18, 65 * dmgScale, fwd)
        break
      }
      case 'modular_swarm': { // Bones — Modular Swarm Strike
        spawnOrbitRing(8, 5.5, c, 3.6, false)
        spawnRing(origin, c, 0.8, 22, 0.7)
        hooks.blast?.(origin, 22, 95 * dmgScale, fwd)
        break
      }
      case 'solar_flare': { // Midas — Solar Corona Flare
        spawnRing(origin, 0xffd35e, 1.0, 32, 0.85)
        spawnRing(origin, 0xffffff, 0.7, 20, 0.6, 0.45, -0.35)
        hooks.blast?.(origin, 24, 108 * dmgScale, fwd)
        hooks.shake?.(0.32, 0.85)
        break
      }
      case 'torpedo_salvo': { // Hammerhead — Abyssal Torpedo Salvo
        const spd = underwater ? 115 : 74
        for (let i = 0; i < 6; i++) {
          const s = i % 2 ? 1 : -1
          const d = fwd.clone().add(new V(s * 0.08 + (i - 2.5) * 0.04, (i % 3 - 1) * 0.04, 0)).normalize()
          spawnOrb(origin.clone().add(new V(s * 0.6, 0, 0)), d.multiplyScalar(spd), c, 0.32, (underwater ? 92 : 66) * dmgScale, 10, 2.8, true)
        }
        spawnRing(origin, 0x8ef5ff, 0.6, 12, 0.5)
        break
      }
      case 'pincer_crush': { // Red Snapper — Hydraulic Pincer Crush
        for (const s of [-1, 1]) {
          spawnBeam(origin.clone().add(new V(s * 0.75, 0, 0)), targetPt, c, 0.42, 0.6)
        }
        spawnRing(targetPt, 0xff9438, 0.8, 17, 0.65)
        hooks.blast?.(targetPt, 16, 125 * dmgScale, fwd)
        break
      }
      case 'flare_dash': { // Tiger — Afterburn Flare Dash
        vel.copy(fwd).multiplyScalar(168)
        for (let i = 0; i < 6; i++) {
          const off = new V((Math.random() - 0.5) * 4, (Math.random() - 0.3) * 3, (Math.random() - 0.5) * 4)
          spawnOrb(pos.clone().add(off), new V((Math.random() - 0.5) * 14, 10, (Math.random() - 0.5) * 14), 0xffb84a, 0.36, 38 * dmgScale, 7, 1.4, false, -18)
        }
        spawnRing(origin, c, 0.9, 15, 0.55)
        break
      }
      case 'gulmira_lock': { // Mk III — Gulmira Pop-Up Volley
        for (let i = 0; i < 4; i++) {
          const s = i % 2 ? 1 : -1
          const d = targetPt.clone().sub(origin).normalize().add(new V(s * 0.03, (i < 2 ? 0.04 : -0.02), 0)).normalize()
          spawnOrb(origin.clone().add(new V(s * 0.5, 0.45, 0)), d.multiplyScalar(105), 0xffe488, 0.28, 72 * dmgScale, 8.5, 2.2, true)
        }
        break
      }
      case 'sentry_link': { // Mk XLVII — Sentry Link Repulsors
        const droneA = targetPt.clone().add(new V(-16, 22, -8))
        const droneB = targetPt.clone().add(new V(16, 22, 8))
        spawnBeam(droneA, targetPt, c, 0.55, 0.72)
        spawnBeam(droneB, targetPt, c, 0.55, 0.72)
        spawnBeam(origin, targetPt, 0xffffff, 0.35, 0.55)
        spawnRing(targetPt, c, 1.0, 20, 0.7)
        hooks.blast?.(targetPt, 18, 128 * dmgScale, fwd)
        break
      }
      case 'prehensile_strike': { // Mk XLII — Prehensile Recall Slam
        for (let i = 0; i < 6; i++) {
          const d = fwd.clone().add(new V((Math.random() - 0.5) * 0.38, (Math.random() - 0.3) * 0.25, (Math.random() - 0.5) * 0.38)).normalize()
          spawnOrb(origin, d.multiplyScalar(84), c, 0.36, 54 * dmgScale, 7.5, 1.9, true)
        }
        spawnRing(origin, 0xffdc78, 0.6, 13, 0.55)
        break
      }
      case 'blackout_cloak': { // Nightclub — Blackout Cloak Surge
        hooks.cloak?.()
        hooks.resetPower?.()
        spawnRing(origin, c, 0.8, 28, 0.9)
        hooks.alarm?.(origin, 42)
        break
      }
      case 'zero_cannon': { // Mk L — Zero-Cannon Cryo & Hex
        hooks.shield?.(false)
        spawnBeam(origin, targetPt, 0x7ef2ff, 1.05, 0.82)
        spawnRing(origin.clone().addScaledVector(fwd, 2.5), c, 0.6, 10, 0.55, Math.PI * 0.5, 0)
        spawnRing(targetPt, 0xcff8ff, 1.2, 24, 0.82)
        hooks.blast?.(targetPt, 22, 142 * dmgScale, fwd)
        break
      }
      case 'ex_wife_barrage': { // War Machine Mk I — Ex-Wife Full Barrage
        const d = targetPt.clone().sub(origin).normalize()
        spawnOrb(origin.clone().add(new V(0.55, 0.45, 0)), d.multiplyScalar(92), 0xff4422, 0.48, 185 * dmgScale, 19, 3.0, false)
        for (let i = 0; i < 8; i++) {
          const sd = d.clone().add(new V((Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.14)).normalize()
          spawnOrb(origin.clone().add(new V(-0.55, 0.45, 0)), sd.multiplyScalar(125), 0xffdf7a, 0.22, 26 * dmgScale, 5.5, 1.8, false)
        }
        spawnRing(origin, 0xffaa38, 0.7, 13, 0.45)
        break
      }
      default: {
        spawnRing(origin, c, 0.8, 18, 0.65)
        hooks.blast?.(origin, 16, 85 * dmgScale, fwd)
      }
    }
    return true
  }

  function update(dt, ctx) {
    if (cooldown > 0) cooldown = Math.max(0, cooldown - dt)
    if (activeTimer > 0) activeTimer = Math.max(0, activeTimer - dt)
    const { pos, time } = ctx

    for (let i = active.length - 1; i >= 0; i--) {
      const a = active[i]
      a.age += dt
      const t = Math.min(1, a.age / a.life)

      if (a.type === 'ring') {
        a.mesh.scale.setScalar(T.MathUtils.lerp(a.startR, a.endR, 1 - (1 - t) * (1 - t)))
        a.mesh.material.uniforms.uFade.value = (1 - t) * 0.96
        a.mesh.material.uniforms.uTime.value = time
        if (t >= 1) { releasePooled(ringPool, a.mesh, 24); active.splice(i, 1) }
      } else if (a.type === 'fade') {
        a.mesh.material.uniforms.uFade.value = 1 - t
        a.mesh.material.uniforms.uTime.value = time
        if (t >= 1) { releasePooled(beamPool, a.mesh, 128); active.splice(i, 1) }
      } else if (a.type === 'proj') {
        if (a.mesh.material.uniforms) a.mesh.material.uniforms.uTime.value = time
        a.vel.y += a.gravity * dt
        const step = a.vel.length() * dt
        const dir = tmp.copy(a.vel).normalize()
        const hit = hooks.trace?.(a.pos, dir, step + 0.35, a.radius, true)
        if (hit || a.age >= a.life) {
          const pt = hit?.point ?? a.pos
          hooks.blast?.(pt, a.blastR, a.damage, dir)
          spawnRing(pt, a.color, 0.5, a.blastR * 0.9, 0.48)
          releasePooled(orbPool, a.mesh, 32); active.splice(i, 1)
          continue
        }
        a.pos.addScaledVector(a.vel, dt)
        a.mesh.position.copy(a.pos)
      } else if (a.type === 'pod') {
        if (a.flare?.material?.uniforms) a.flare.material.uniforms.uTime.value = time
        if (!a.landed) {
          a.mesh.position.y -= 135 * dt
          if (a.mesh.position.y <= a.targetY + 1.9) {
            a.mesh.position.y = a.targetY + 1.9
            a.landed = true
            if (a.flare) a.flare.visible = false
            hooks.blast?.(new V(a.mesh.position.x, a.targetY + 0.5, a.mesh.position.z), a.radius, a.damage, new V(0, -1, 0))
            spawnRing(new V(a.mesh.position.x, a.targetY + 0.4, a.mesh.position.z), a.color, 2, a.radius * 1.15, 0.9)
            spawnRing(new V(a.mesh.position.x, a.targetY + 0.6, a.mesh.position.z), 0xffffff, 1, a.radius * 0.75, 0.6)
            hooks.shake?.(0.42, 0.7)
            hooks.sound?.('salvo')
          }
        } else if (a.age >= a.life) {
          if (a.flare) a.flare.material.dispose()
          root.remove(a.mesh); active.splice(i, 1)
        }
      } else if (a.type === 'orbit') {
        a.tick -= dt
        for (let k = 0; k < a.nodes.length; k++) {
          const ang = time * 3.2 + (k / a.nodes.length) * Math.PI * 2
          a.nodes[k].position.set(pos.x + Math.cos(ang) * a.radius, pos.y + 3.1 + Math.sin(ang * 2) * 0.35, pos.z + Math.sin(ang) * a.radius)
          a.nodes[k].rotation.y = ang
        }
        if (a.fireBeams && a.tick <= 0) {
          a.tick = 0.55
          const target = tmp2.copy(pos).add(new V(Math.cos(time * 5) * 18, 0.5, Math.sin(time * 5) * 18))
          for (const n of a.nodes) spawnBeam(n.position, target, a.color, 0.048, 0.32)
          hooks.blast?.(target, 9, 28, up)
        }
        if (a.age >= a.life) {
          for (const n of a.nodes) { root.remove(n); n.material.dispose() }
          active.splice(i, 1)
        }
      }
    }
  }

  function reset() {
    while (active.length) {
      const a = active.pop()
      if (a.type === 'ring') releasePooled(ringPool, a.mesh, 24)
      else if (a.type === 'fade') releasePooled(beamPool, a.mesh, 128)
      else if (a.type === 'proj') releasePooled(orbPool, a.mesh, 32)
      else {
        if (a.flare) a.flare.material.dispose()
        if (a.mesh) { root.remove(a.mesh); if (a.mesh.material && a.mesh.material !== podMat) a.mesh.material.dispose() }
        if (a.nodes) for (const n of a.nodes) { root.remove(n); n.material.dispose() }
      }
    }
    cooldown = activeTimer = 0
    activeName = ''
  }

  return {
    trigger, update, reset,
    get cooldown() { return cooldown },
    get maxCooldown() { return maxCD },
    get active() { return activeTimer > 0 },
    get activeName() { return activeName },
    get count() { return active.length }
  }
}
