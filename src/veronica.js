import * as T from 'three'

// Authentic Veronica Orbital Satellite Cage + 6 Flying Attachable Hulkbuster Upgrade Modules!
// Pod slams ahead of the player -> 6 armored clamshell petals hinge open -> spare gauntlets,
// dorsal overdrive thrusters, chest RT amplifier, and shoulder reactive plates rocket straight
// onto Hulkbuster's live rig bones and supercharge the suit for 30 full seconds.

const V = T.Vector3
const DURATION = 30.0
const PETAL_COUNT = 6

const crimsonMat = () => new T.MeshStandardMaterial({ color: 0x9e1515, metalness: 0.84, roughness: 0.28 })
const goldMat = () => new T.MeshStandardMaterial({ color: 0xe6b546, metalness: 0.9, roughness: 0.24 })
const darkMat = () => new T.MeshStandardMaterial({ color: 0x1c212a, metalness: 0.78, roughness: 0.42 })
const steelMat = () => new T.MeshStandardMaterial({ color: 0x98a4b2, metalness: 0.88, roughness: 0.26 })
const cyanGlow = () => new T.MeshBasicMaterial({ color: 0x5be8ff, toneMapped: false })
const whiteGlow = () => new T.MeshBasicMaterial({ color: 0xf2fdff, toneMapped: false })
const amberGlow = () => new T.MeshBasicMaterial({ color: 0xffa638, toneMapped: false })

// Volumetric feathered plasma jet shader: white-hot throat at vUv.y=1 (flush with nozzle lip),
// Mach-diamond shimmer, soft Fresnel edge fade (no hard polygonal cone edges!), fading tail at vUv.y=0.
export function makeThrusterPlumeMat(color = 0x4aeaff) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    toneMapped: false, side: T.DoubleSide,
    uniforms: { uColor: { value: new T.Color(color) }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying float vRim;
      void main(){
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        vRim=clamp(abs(dot(n,normalize(-mv.xyz))),0.,1.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uTime; varying vec2 vUv; varying float vRim;
      void main(){
        float t=clamp(vUv.y,0.,1.);
        float rim=clamp(vRim,0.,1.);
        float diamond=0.72+0.28*sin(t*26.+uTime*44.);
        float core=pow(max(rim,0.0001),1.55);
        float tipFade=pow(max(t,0.0001),1.25)*smoothstep(0.,0.18,t);
        float throatFade=smoothstep(1.,0.92,t)*0.9+0.1;
        float hot=smoothstep(0.62,0.98,t)*0.85+core*0.45;
        vec3 col=max(vec3(0.),mix(uColor,vec3(0.95,0.99,1.),clamp(hot,0.,1.)));
        float alpha=clamp(core*tipFade*throatFade*diamond*0.88,0.,1.);
        gl_FragColor=vec4(col,alpha);
      }`
  })
}

function box(g, m, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
  mesh.position.set(x, y, z)
  mesh.rotation.set(rx, ry, rz)
  g.add(mesh)
  return mesh
}

function cyl(g, m, rt, rb, h, seg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m)
  mesh.position.set(x, y, z)
  mesh.rotation.set(rx, ry, rz)
  g.add(mesh)
  return mesh
}

// Build the full articulated Veronica Orbital Drop Pod (zero bare cylinder!)
function buildVeronicaPod(mats) {
  const pod = new T.Group()
  pod.name = 'Veronica Orbital Cage'

  // Stepped ceramic heat-shield base + octagonal frame
  cyl(pod, mats.dark, 2.25, 1.55, 0.7, 8, 0, -2.05, 0)
  cyl(pod, mats.steel, 2.42, 2.25, 0.34, 8, 0, -1.62, 0)
  cyl(pod, mats.gold, 2.1, 2.1, 0.16, 8, 0, -1.42, 0)

  // 4 corner landing thruster bells around base skirt
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const nx = Math.cos(a) * 1.95, nz = Math.sin(a) * 1.95
    cyl(pod, mats.dark, 0.24, 0.42, 0.65, 10, nx, -2.25, nz)
    cyl(pod, mats.amber, 0.2, 0.3, 0.08, 10, nx, -2.56, nz)
  }

  // Interior golden-lit orbital rack core (revealed as petals blow open!)
  cyl(pod, mats.dark, 1.05, 1.15, 3.0, 8, 0, 0.1, 0)
  const coreLight = new T.PointLight(0x5be8ff, 0, 14)
  coreLight.position.set(0, 0.3, 0)
  pod.add(coreLight)

  // 6 glowing rack module silhouettes sitting inside the bay
  const bayCores = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const c = box(pod, mats.cyan, 0.38, 0.72, 0.38, Math.cos(a) * 1.12, (i % 2 ? 0.5 : -0.3), Math.sin(a) * 1.12, 0, -a, 0)
    bayCores.push(c)
  }

  // Top orbital satellite cap ring + 4 stabilization fins + beacon LEDs
  cyl(pod, mats.dark, 1.6, 2.05, 0.52, 8, 0, 1.92, 0)
  cyl(pod, mats.gold, 1.72, 1.72, 0.16, 8, 0, 2.18, 0)
  const beacon = new T.Mesh(new T.TorusGeometry(1.15, 0.09, 8, 24).rotateX(Math.PI / 2), mats.cyan)
  beacon.position.y = 2.32
  pod.add(beacon)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    const fin = new T.Group()
    fin.rotation.y = a
    box(fin, mats.crimson, 0.16, 1.3, 0.9, 0, 2.1, 1.85, -0.35, 0, 0)
    box(fin, mats.gold, 0.19, 0.25, 0.72, 0, 2.6, 1.95, -0.35, 0, 0)
    pod.add(fin)
  }

  // 6 hinged armored clamshell petal doors (blow open 0° -> 104° on landing!)
  const petals = []
  for (let i = 0; i < PETAL_COUNT; i++) {
    const a = (i / PETAL_COUNT) * Math.PI * 2
    const holder = new T.Group()
    holder.rotation.y = a
    const pivot = new T.Group()
    pivot.position.set(0, -1.45, 1.82)
    // Outer crimson armor plate + titanium ribs + gold chevron + inner cyan strip
    box(pivot, mats.crimson, 1.56, 3.25, 0.34, 0, 1.62, 0.14)
    box(pivot, mats.gold, 1.32, 0.34, 0.42, 0, 2.68, 0.18)
    box(pivot, mats.gold, 1.18, 0.28, 0.42, 0, 0.58, 0.18)
    box(pivot, mats.steel, 0.22, 2.95, 0.4, -0.58, 1.62, 0.17)
    box(pivot, mats.steel, 0.22, 2.95, 0.4, 0.58, 1.62, 0.17)
    box(pivot, mats.dark, 1.24, 2.65, 0.18, 0, 1.62, -0.08)
    box(pivot, mats.cyan, 0.16, 2.1, 0.22, 0, 1.62, -0.1)
    holder.add(pivot)
    pod.add(holder)
    petals.push(pivot)
  }

  // Re-entry plasma cone (visible only during supersonic descent)
  const flare = new T.Mesh(
    new T.ConeGeometry(3.2, 9.5, 16, 1, true).rotateX(Math.PI),
    new T.MeshBasicMaterial({
      color: 0xff8c28, transparent: true, opacity: 0.72,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
    })
  )
  flare.position.y = -3.8
  pod.add(flare)

  return { pod, petals, bayCores, flare, coreLight, beacon }
}

// Build each of the 6 physical reinforcement modules sized for Hulkbuster's local bone frames!
function buildAttachmentPart(kind, mats) {
  const g = new T.Group()
  g.name = 'Veronica_' + kind

  if (kind === 'gauntletL' || kind === 'gauntletR') {
    const s = kind === 'gauntletR' ? 1 : -1
    // Massive heavy jackhammer piston cuff wrapping Hulkbuster's forearm
    box(g, mats.crimson, 0.25, 0.28, 0.27, 0, 0, 0)
    box(g, mats.gold, 0.28, 0.08, 0.3, 0, -0.12, -0.02)
    box(g, mats.gold, 0.28, 0.07, 0.28, 0, 0.11, 0)
    // Chrome hydraulic battering pistons along outer & inner edges
    for (const side of [-1, 1]) {
      cyl(g, mats.steel, 0.032, 0.032, 0.34, 8, side * 0.135, 0.02, -0.02)
      cyl(g, mats.dark, 0.045, 0.045, 0.14, 8, side * 0.135, -0.08, -0.02)
    }
    // Forward titanium knuckle ramming guard + glowing arc knuckle emitter
    box(g, mats.steel, 0.24, 0.11, 0.14, 0, -0.16, -0.12)
    box(g, mats.cyan, 0.16, 0.04, 0.05, 0, -0.16, -0.195)
    // Outer forearm ramming fin blade
    box(g, mats.gold, 0.045, 0.26, 0.18, s * 0.145, 0.03, 0.05, 0.15, 0, 0)
    return g
  }

  if (kind === 'thrusterL' || kind === 'thrusterR') {
    const s = kind === 'thrusterR' ? 1 : -1
    // Single rotated sub-group so housing, nozzle lip, and volumetric plasma plume stay 100% coaxial & flush!
    const pod = new T.Group()
    pod.rotation.set(0.42, 0, s * -0.10)
    g.add(pod)
    cyl(pod, mats.crimson, 0.095, 0.125, 0.36, 12, 0, 0, 0)
    cyl(pod, mats.gold, 0.118, 0.128, 0.08, 12, 0, 0.14, 0)
    cyl(pod, mats.dark, 0.115, 0.132, 0.12, 12, 0, -0.15, 0)
    cyl(pod, mats.cyan, 0.082, 0.092, 0.04, 12, 0, -0.205, 0)
    // Swept stabilizer winglet
    box(pod, mats.gold, 0.17, 0.026, 0.17, s * 0.125, 0.06, 0, 0, 0, s * 0.28)
    // Dual-layer feathered plasma jet flush out of nozzle lip y = -0.21
    const outerGeo = new T.CylinderGeometry(0.082, 0.016, 0.56, 12, 1, true)
    outerGeo.translate(0, -0.28, 0) // origin at top throat!
    const innerGeo = new T.CylinderGeometry(0.046, 0.008, 0.36, 10, 1, true)
    innerGeo.translate(0, -0.18, 0)
    const pMat = makeThrusterPlumeMat(0x45e8ff)
    const iMat = makeThrusterPlumeMat(0xffffff)
    const outerPlume = new T.Mesh(outerGeo, pMat)
    outerPlume.position.y = -0.21
    const innerPlume = new T.Mesh(innerGeo, iMat)
    innerPlume.position.y = -0.21
    pod.add(outerPlume, innerPlume)
    g.userData.plumes = [outerPlume, innerPlume]
    g.userData.plumeMats = [pMat, iMat]
    return g
  }

  if (kind === 'chest') {
    // Octagonal Gold/Titanium Overdrive RT Amplifier Collar framing Hulkbuster's chest reactor
    const outer = new T.Mesh(new T.TorusGeometry(0.115, 0.022, 8, 8), mats.gold)
    const inner = new T.Mesh(new T.TorusGeometry(0.088, 0.014, 8, 16), mats.cyan)
    const core = new T.Mesh(new T.CircleGeometry(0.068, 16), mats.white)
    core.position.z = -0.008
    core.rotation.y = Math.PI
    g.add(outer, inner, core)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      box(g, mats.crimson, 0.036, 0.085, 0.036, Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.015, 0, 0, a + Math.PI / 2)
    }
    return g
  }

  // pauldron: Twin reactive shoulder armor braces locking over the collar humps
  for (const s of [-1, 1]) {
    box(g, mats.crimson, 0.24, 0.11, 0.26, s * 0.25, 0, 0.02, 0.12, 0, s * -0.24)
    box(g, mats.gold, 0.26, 0.04, 0.2, s * 0.26, 0.055, -0.01, 0.12, 0, s * -0.24)
    box(g, mats.cyan, 0.14, 0.025, 0.04, s * 0.26, 0.01, -0.11, 0.12, 0, s * -0.24)
  }
  return g
}

export function createVeronica(scene, hero, hooks = {}) {
  const root = new T.Group()
  root.name = 'Veronica System'
  scene.add(root)

  const mats = {
    crimson: crimsonMat(), gold: goldMat(), dark: darkMat(), steel: steelMat(),
    cyan: cyanGlow(), white: whiteGlow(), amber: amberGlow()
  }
  const hudEl = typeof document !== 'undefined' ? document.getElementById('veronicaHud') : null
  const hudFill = hudEl?.querySelector('.ver-fill')
  const hudTime = hudEl?.querySelector('.ver-time')
  const ringGeo = new T.TorusGeometry(1, 0.07, 8, 36).rotateX(Math.PI / 2)

  let podState = null // { rig, targetY, age, landed, openT, firedCount }
  let flyingParts = [] // { mesh, slot, parent, offset, age, startPos, dur }
  let attached = []    // { mesh, parent, slot }
  let rings = []
  let active = false
  let remaining = 0

  function spawnRing(at, color, r0, r1, life = 0.6) {
    const m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({
      color, transparent: true, opacity: 0.92,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
    }))
    m.position.copy(at)
    m.scale.setScalar(r0)
    root.add(m)
    rings.push({ mesh: m, age: 0, life, r0, r1 })
  }

  const sockets = () => [
    { slot: 'gauntletL', parent: hero?.limbs?.[0]?.elbow, offset: new V(-0.01, -0.21, -0.02) },
    { slot: 'gauntletR', parent: hero?.limbs?.[1]?.elbow, offset: new V(0.01, -0.21, -0.02) },
    { slot: 'thrusterL', parent: hero?.spine, offset: new V(-0.22, 0.50, 0.25) },
    { slot: 'thrusterR', parent: hero?.spine, offset: new V(0.22, 0.50, 0.25) },
    { slot: 'chest', parent: hero?.spine, offset: new V(0, 0.37, -0.295) },
    { slot: 'pauldron', parent: hero?.spine, offset: new V(0, 0.58, 0.01) }
  ]

  function clearAttachments() {
    for (const a of attached) {
      if (a.mesh.userData?.plumeMats) for (const pm of a.mesh.userData.plumeMats) pm.dispose()
      a.parent?.remove(a.mesh)
    }
    attached = []
    for (const f of flyingParts) {
      if (f.mesh.userData?.plumeMats) for (const pm of f.mesh.userData.plumeMats) pm.dispose()
      root.remove(f.mesh)
    }
    flyingParts = []
  }

  function deploy(playerPos, heading, dmgScale = 1) {
    // Clear any previous drop/attachments cleanly before fresh deployment
    if (podState) { root.remove(podState.rig.pod); podState = null }
    clearAttachments()

    // Drop Veronica right in front of the player so the cage slam & petal blow-open are front-row cinema!
    const fwd = heading.clone().setY(0)
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1)
    fwd.normalize()
    const dropX = playerPos.x + fwd.x * 16
    const dropZ = playerPos.z + fwd.z * 16
    const gY = hooks.ground?.(dropX, dropZ) ?? 0
    // If soaring high above the bay, halt the cage at mid-air altitude beside Hulkbuster so parts visibly shoot out!
    const targetY = playerPos.y - gY > 28 ? Math.max(gY + 2.5, playerPos.y - 4.5) : gY + 2.4

    const rig = buildVeronicaPod(mats)
    rig.pod.position.set(dropX, targetY + 95, dropZ)
    root.add(rig.pod)
    podState = { rig, targetY, age: 0, landed: false, openT: 0, firedCount: 0, dmgScale }

    active = true
    remaining = DURATION
    hooks.heal?.(0.45)
    hooks.resetPower?.()
    hooks.notify?.('VERONICA ORBITAL CAGE INBOUND', 2.2)
    hooks.speak?.('Veronica cage incoming. Brace for orbital deployment.')
    if (hudEl) hudEl.hidden = false
  }

  function launchModule(index) {
    const sk = sockets()[index]
    if (!sk || !sk.parent || !podState) return
    const part = buildAttachmentPart(sk.slot, mats)
    const startPos = podState.rig.pod.position.clone().add(new V(0, 0.5, 0))
    part.position.copy(startPos)
    part.scale.setScalar(1.35)
    root.add(part)
    if (podState.rig.bayCores[index]) podState.rig.bayCores[index].visible = false
    flyingParts.push({ mesh: part, slot: sk.slot, parent: sk.parent, offset: sk.offset, age: 0, startPos, dur: 0.42 })
    spawnRing(startPos, 0x5be8ff, 0.4, 3.6, 0.35)
    hooks.sound?.('lock')
  }

  function update(dt, time) {
    // 1. Expanding visual rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      r.age += dt
      const t = r.age / r.life
      if (t >= 1) { root.remove(r.mesh); r.mesh.material.dispose(); rings.splice(i, 1) }
      else {
        r.mesh.scale.setScalar(T.MathUtils.lerp(r.r0, r.r1, 1 - (1 - t) * (1 - t)))
        r.mesh.material.opacity = (1 - t) * 0.9
      }
    }

    // 2. Pod descent, impact, clamshell blow-open, & module launch sequence
    if (podState) {
      const ps = podState
      ps.age += dt
      ps.rig.beacon.rotation.z = time * 4
      if (!ps.landed) {
        ps.rig.pod.position.y -= 130 * dt
        if (ps.rig.pod.position.y <= ps.targetY) {
          ps.rig.pod.position.y = ps.targetY
          ps.landed = true
          ps.rig.flare.visible = false
          ps.rig.coreLight.intensity = 10
          const impactPt = ps.rig.pod.position.clone()
          spawnRing(impactPt, 0xffaa38, 1.8, 28, 0.95)
          spawnRing(impactPt, 0x5be8ff, 1.2, 20, 0.72)
          hooks.blast?.(impactPt, 28, 175 * ps.dmgScale, new V(0, -1, 0))
          hooks.shake?.(0.38, 0.65)
          hooks.sound?.('salvo')
          hooks.notify?.('VERONICA OPEN · ATTACHING OVERDRIVE MODULES', 2.2)
          hooks.speak?.('Veronica deployed. Attaching reinforcement modules for thirty seconds.')
        }
      } else {
        ps.openT = Math.min(1, ps.openT + dt * 3.4)
        const angle = (1 - (1 - ps.openT) ** 3) * (Math.PI * 0.58) // 104° wide open!
        for (const p of ps.rig.petals) p.rotation.x = angle
        // Fire 6 modules one-by-one rapidly into the air straight at Hulkbuster!
        const targetFired = Math.min(6, Math.floor((ps.openT > 0.35 ? ps.age - 0.1 : -1) / 0.13) + 1)
        while (ps.firedCount < 6 && ps.openT > 0.35 && ps.firedCount < targetFired) {
          launchModule(ps.firedCount++)
        }
        // Keep pod visible for 6.5s so player can admire the open cage before orbital cleanup
        if (ps.age > 6.8) {
          root.remove(ps.rig.pod)
          podState = null
        }
      }
    }

    // 3. Flying reinforcement modules arcing straight onto live Hulkbuster bones!
    for (let i = flyingParts.length - 1; i >= 0; i--) {
      const f = flyingParts[i]
      f.age += dt
      const t = Math.min(1, f.age / f.dur)
      const ease = 1 - (1 - t) ** 3
      const worldTarget = f.parent.localToWorld(f.offset.clone())
      f.mesh.position.copy(f.startPos).lerp(worldTarget, ease)
      f.mesh.position.y += Math.sin(t * Math.PI) * 3.4
      f.mesh.rotation.y += dt * 10
      if (t >= 1) {
        root.remove(f.mesh)
        f.mesh.position.copy(f.offset)
        f.mesh.rotation.set(0, 0, 0)
        f.mesh.scale.setScalar(1)
        f.parent.add(f.mesh)
        attached.push({ mesh: f.mesh, parent: f.parent, slot: f.slot })
        spawnRing(worldTarget, 0xffd27a, 0.3, 4.2, 0.38)
        hooks.fxFlash?.(worldTarget, 0x5be8ff, 2.4, 0.16)
        hooks.shake?.(0.08, 0.14)
        hooks.sound?.('latch')
        flyingParts.splice(i, 1)
      }
    }

    // 4. Animate attached volumetric thruster plumes & 30-second overdrive timer!
    if (active) {
      remaining = Math.max(0, remaining - dt)
      for (const a of attached) {
        const pls = a.mesh.userData?.plumes
        const pmats = a.mesh.userData?.plumeMats
        if (pls) {
          const pulse = 0.88 + 0.18 * Math.sin(time * 38)
          for (const pl of pls) pl.scale.set(1, pulse, 1)
        }
        if (pmats) {
          for (const pm of pmats) pm.uniforms.uTime.value = time
        }
      }
      if (hudEl) {
        hudEl.hidden = false
        if (hudFill) hudFill.style.transform = `scaleX(${remaining / DURATION})`
        if (hudTime) hudTime.textContent = Math.ceil(remaining) + 's'
      }
      if (remaining <= 0) {
        detach('Veronica reinforcement disengaging.')
      }
    }
  }

  function detach(voiceMsg = null) {
    if (!active && !attached.length && !flyingParts.length) return
    for (const a of attached) {
      const wp = a.parent.localToWorld(a.mesh.position.clone())
      spawnRing(wp, 0xffa638, 0.3, 3.8, 0.4)
    }
    clearAttachments()
    active = false
    remaining = 0
    if (hudEl) hudEl.hidden = true
    if (voiceMsg) {
      hooks.notify?.('VERONICA OVERDRIVE ENDED', 1.8)
      hooks.speak?.(voiceMsg)
    }
  }

  function reset() {
    if (podState) { root.remove(podState.rig.pod); podState = null }
    detach(null)
    while (rings.length) {
      const r = rings.pop(); root.remove(r.mesh); r.mesh.material.dispose()
    }
  }

  return {
    deploy, update, detach, reset,
    get active() { return active },
    get remaining() { return remaining },
    get attachedCount() { return attached.length },
    get podOpen() { return !!podState?.landed },
    get damageMult() { return active ? 1.85 : 1.0 },
    get speedMult() { return active ? 1.35 : 1.0 },
    get rechargeMult() { return active ? 1.70 : 1.0 },
    get takenMult() { return active ? 0.45 : 1.0 },
    get regenRate() { return active ? 0.025 : 0 }
  }
}
