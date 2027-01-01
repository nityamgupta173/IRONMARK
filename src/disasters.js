import * as T from 'three'

// Unique non-nuke blow-up-able industrial disaster landmarks for the other 3 cities:
//  - harbor-bay:      LNG & Fuel Refinery Terminal (6 Horton spheres -> domino BLEVE + swirling oil fire!)
//  - manhattan:       Midtown High-Voltage Substation & Steam Towers (arc lightning + feathered steam geysers + blackout flicker!)
//  - victoria-harbor: Kowloon Container Gantry Cranes & Fuel Tank Farm (toppling 56m cranes + fuel silo chain!)
//  - tokyo-bay:       Upgraded East Spillway Dam + Hydro Powerhouse (managed by hydro30.js)
//
// All explosions/smoke/steam use ONE single InstancedMesh camera-facing volumetric GLSL
// billboard pool (1 draw call total, zero faceted polygon spheres, zero runtime allocations!).

const V = T.Vector3
const { sin, cos, max, min, abs, PI } = Math

function makeSoftPuffInstanced(parent, count = 160) {
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec4 vData;
      attribute vec4 aData;
      void main() {
        vUv = uv * 2. - 1.;
        vData = aData;
        vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
        float sc = length(instanceMatrix[0].xyz);
        // Subtle per-particle swirl rotation
        float ca = cos(aData.w), sa = sin(aData.w);
        vec2 off = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca) * sc;
        mvCenter.xy += off;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec4 vData; // x=alpha, y=kind (0=fire,1=smoke,2=steam,3=arc), z=age01, w=seed
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        return noise(p) * 0.55 + noise(p * 2.1 + 1.7) * 0.3 + noise(p * 4.2 - 0.8) * 0.15;
      }
      void main() {
        float r = length(vUv);
        if (r > 1.) discard;
        float n = fbm(vUv * 2.2 + vData.w * 7.3);
        float blob = smoothstep(1.0, 0.18, r + (n - 0.5) * 0.42);
        float kind = vData.y;
        float age = vData.z;
        vec3 col;
        float a = blob * vData.x;
        if (kind < 0.5) {
          // Volumetric fiery fireball: white-hot core -> bright amber -> deep crimson soot
          float hot = clamp((1. - r) * 1.15 + n * 0.4 - age * 0.72, 0., 1.);
          col = mix(vec3(0.28, 0.05, 0.02), vec3(1.0, 0.36, 0.05), smoothstep(0.0, 0.42, hot));
          col = mix(col, vec3(1.0, 0.88, 0.46), smoothstep(0.45, 0.85, hot));
          col = mix(col, vec3(1.0, 0.99, 0.92), smoothstep(0.86, 1.0, hot));
          a *= (0.85 - age * 0.3);
        } else if (kind < 1.5) {
          // Soft billowing soot smoke
          float lit = 0.25 + 0.55 * clamp(0.65 - vUv.y * 0.45 + n * 0.35, 0., 1.);
          col = mix(vec3(0.07, 0.08, 0.1), vec3(0.28, 0.29, 0.32), lit);
          a *= 0.68;
        } else if (kind < 2.5) {
          // Soft pressurized white-cyan steam cloud
          float lit = 0.7 + 0.3 * n;
          col = vec3(0.86, 0.94, 1.0) * lit;
          a *= 0.55;
        } else {
          // Electric cyan-white plasma arc burst
          float core = smoothstep(0.95, 0.0, r + (n - 0.5) * 0.25);
          col = mix(vec3(0.18, 0.78, 1.0), vec3(0.96, 0.99, 1.0), core * core);
          a *= 0.92;
        }
        gl_FragColor = vec4(col, clamp(a, 0., 0.95));
      }
    `
  })
  const geo = new T.PlaneGeometry(2, 2)
  const dataArr = new Float32Array(count * 4)
  geo.setAttribute('aData', new T.InstancedBufferAttribute(dataArr, 4).setUsage(T.DynamicDrawUsage))
  const mesh = new T.InstancedMesh(geo, mat, count)
  mesh.name = 'Disaster Volumetric Puffs'
  mesh.frustumCulled = false
  mesh.count = 0
  mesh.renderOrder = 4
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  return { mesh, dataArr, count }
}

export function createDisasters(scene, cityProfile, hooks = {}) {
  const id = cityProfile?.id || 'harbor-bay'
  const root = new T.Group()
  root.name = 'City Disaster · ' + id
  scene.add(root)

  const targets = []
  const activePuffs = []
  const geysers = []
  const arcs = []
  const ray = new T.Ray(), boxTmp = new T.Box3(), hitV = new V(), tmp = new V(), mTmp = new T.Matrix4()

  const concMat = new T.MeshStandardMaterial({ color: 0x868c92, roughness: 0.85 })
  const steelMat = new T.MeshStandardMaterial({ color: 0x3b4854, metalness: 0.72, roughness: 0.42 })
  const steelLight = new T.MeshStandardMaterial({ color: 0x9aa7b4, metalness: 0.8, roughness: 0.3 })
  const whiteMat = new T.MeshStandardMaterial({ color: 0xe6ebf0, metalness: 0.32, roughness: 0.36 })
  const redMat = new T.MeshStandardMaterial({ color: 0xc92a22, metalness: 0.38, roughness: 0.38 })
  const goldMat = new T.MeshStandardMaterial({ color: 0xe6a820, metalness: 0.5, roughness: 0.36 })
  const darkMat = new T.MeshStandardMaterial({ color: 0x1e252d, metalness: 0.68, roughness: 0.48 })
  const ceramicMat = new T.MeshStandardMaterial({ color: 0xd0dde8, roughness: 0.3 })
  const flameGlow = new T.MeshBasicMaterial({ color: 0xff8a24, toneMapped: false })
  const cyanGlow = new T.MeshBasicMaterial({ color: 0x45e8ff, toneMapped: false })
  const redGlow = new T.MeshBasicMaterial({ color: 0xff3b28, toneMapped: false })

  // ONE single instanced billboard puff pool (replaces 120 icosahedron draw calls!)
  const puffMax = 160
  const puffs = makeSoftPuffInstanced(root, puffMax)
  const puffSlots = Array.from({ length: puffMax }, () => ({
    pos: new V(), vel: new V(), age: 0, life: 0, s0: 1, s1: 10, kind: 0, seed: 0, active: false
  }))
  let puffCursor = 0

  const boltGeo = new T.CylinderGeometry(0.18, 0.18, 1, 6, 1, true)
  const arcPool = Array.from({ length: 16 }, () => {
    const mat = new T.MeshBasicMaterial({
      color: 0x7ef0ff, transparent: true, opacity: 0, depthWrite: false,
      blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
    })
    const m = new T.Mesh(boltGeo, mat)
    m.visible = false
    root.add(m)
    return { mesh: m, age: 0, life: 0 }
  })
  let arcCursor = 0

  // Feathered animated swirling oil-slick fire shader (no hard flat red circle!)
  const slickMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime, uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main(){
        float r=length(vUv);
        float n=noise(vUv*3.8+vec2(uTime*0.6,-uTime*0.4))*0.6+noise(vUv*8.2-uTime*0.9)*0.4;
        float rim=smoothstep(1.0,0.12,r+(n-0.5)*0.55);
        float fire=smoothstep(0.32,0.88,n*rim*1.45);
        vec3 col=mix(vec3(0.42,0.08,0.02),vec3(1.0,0.42,0.06),fire);
        col=mix(col,vec3(1.0,0.86,0.38),smoothstep(0.72,1.0,fire));
        gl_FragColor=vec4(col,rim*uOpacity*(0.38+0.62*fire));
      }`
  })
  const slickMesh = new T.Mesh(new T.PlaneGeometry(2.2, 2.2).rotateX(-PI / 2), slickMat)
  slickMesh.visible = false
  root.add(slickMesh)

  // Soft volumetric billowing pressurized steam column shader
  const geyserMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying float vRim;
      void main(){
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        vRim=clamp(abs(dot(n,normalize(-mv.xyz))),0.,1.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `varying vec2 vUv; varying float vRim; uniform float uTime,uAlpha;
      void main(){
        float billow=0.55+0.45*sin(vUv.y*22.-uTime*18.+vUv.x*12.566)*cos(vUv.y*11.-uTime*9.);
        float softEdge=pow(max(vRim,0.0001),1.45);
        float fade=smoothstep(0.,0.09,vUv.y)*smoothstep(1.,0.52,vUv.y);
        gl_FragColor=vec4(vec3(0.88,0.95,1.),clamp(softEdge*fade*billow*uAlpha,0.,0.72));
      }`
  })
  const geyserGeo = new T.CylinderGeometry(5.6, 1.8, 1, 18, 1, true)

  const flares = []
  let label = 'East Spillway Dam', anchor = new V(858, 24, -1116)
  let triggered = false, blackout = 0, oilIntensity = 0, time = 0

  function addBox(parent, mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz)
    parent.add(m); return m
  }
  function addCyl(parent, mat, rt, rb, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat)
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz)
    parent.add(m); return m
  }

  function spawnPuff(x, y, z, vx, vy, vz, s0, s1, life, kind = 'fire') {
    const p = puffSlots[puffCursor = (puffCursor + 1) % puffMax]
    p.kind = kind === 'smoke' ? 1 : kind === 'steam' ? 2 : kind === 'arc' ? 3 : 0
    p.seed = Math.random() * 10
    p.pos.set(x, y, z); p.vel.set(vx, vy, vz); p.age = 0; p.life = life; p.s0 = s0; p.s1 = s1
    if (!p.active) { p.active = true; activePuffs.push(p) }
  }

  function spawnArc(a, b, color = 0x7ef0ff, life = 0.3) {
    const slot = arcPool[arcCursor = (arcCursor + 1) % arcPool.length]
    const dir = tmp.subVectors(b, a)
    const len = dir.length()
    if (len < 0.1) return
    slot.mesh.position.copy(a).lerp(b, 0.5)
    slot.mesh.scale.set(1, len, 1)
    slot.mesh.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize())
    slot.mesh.material.color.setHex(color)
    slot.mesh.material.opacity = 0.95
    slot.mesh.visible = true
    slot.age = 0; slot.life = life
    arcs.push(slot)
  }

  // ── 1. HARBOR BAY: Offshore LNG & Fuel Refinery Terminal ──────────────────
  if (id === 'harbor-bay') {
    label = 'LNG Refinery Terminal'
    const ox = 208, oz = -64
    anchor.set(ox, 20, oz)

    addBox(root, concMat, 104, 3.2, 42, ox, -0.4, oz)
    addBox(root, goldMat, 105, 0.8, 43, ox, 0.75, oz) // Hazard quay coping edge trim
    for (let px = -44; px <= 44; px += 22) {
      for (let pz = -16; pz <= 16; pz += 32) {
        addCyl(root, steelMat, 1.8, 2.2, 16, 8, ox + px, -8.5, oz + pz)
      }
    }
    addBox(root, darkMat, 18, 9, 14, ox - 38, 5.5, oz - 6)
    addBox(root, redGlow, 14, 1.1, 1.2, ox - 38, 8.8, oz + 1.2)
    addBox(root, steelLight, 74, 1.4, 2.6, ox + 6, 13.5, oz)

    for (let i = 0; i < 6; i++) {
      const gx = ox - 18 + (i % 3) * 20
      const gz = oz + (i < 3 ? -10 : 10)
      const g = new T.Group(); g.position.set(gx, 0, gz)
      const sphere = new T.Mesh(new T.SphereGeometry(7.2, 18, 12), i % 2 ? whiteMat : redMat)
      sphere.position.y = 10.2; sphere.castShadow = true; g.add(sphere)
      const band = new T.Mesh(new T.TorusGeometry(7.35, 0.42, 8, 24).rotateX(PI / 2), i % 2 ? redMat : whiteMat)
      band.position.y = 10.2; g.add(band)
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * PI * 2
        addCyl(g, steelMat, 0.42, 0.52, 10.5, 6, cos(a) * 5.8, 5.2, sin(a) * 5.8)
      }
      root.add(g)
      targets.push({
        group: g, pos: new V(gx, 10.2, gz), kind: 'lng',
        hp: 40, maxHp: 40, fuse: -1, dead: false,
        box: new T.Box3().setFromCenterAndSize(new V(gx, 9.5, gz), new V(15, 16.5, 15))
      })
    }

    for (const sx of [-42, 42]) {
      addCyl(root, steelMat, 1.1, 2.2, 56, 10, ox + sx, 28, oz - 14)
      addCyl(root, redMat, 1.5, 1.3, 4.5, 10, ox + sx, 56, oz - 14)
      const fl = new T.Mesh(new T.ConeGeometry(3.0, 9.5, 10), flameGlow)
      fl.position.set(ox + sx, 62, oz - 14)
      root.add(fl); flares.push(fl)
    }
    slickMesh.position.set(ox, -4.85, oz + 24)
  }

  // ── 2. MIDTOWN HARBOR (NYC): Power Substation & Pressurized Steam Grid ────
  if (id === 'manhattan') {
    label = 'Midtown Power Substation'
    const ox = -208, oz = -66
    anchor.set(ox, 26, oz)

    addBox(root, concMat, 128, 3.2, 48, ox, -0.4, oz)
    addBox(root, goldMat, 129, 0.8, 49, ox, 0.75, oz)
    // Overhead steel gantry busbar frame across all 3 Tesla coils!
    for (const sx of [-28, 0, 28]) {
      addCyl(root, steelMat, 0.8, 1.05, 27, 8, ox + sx, 13.5, oz + 8)
    }
    addBox(root, steelLight, 60, 1.4, 1.4, ox, 26.2, oz + 8)

    // Twin 62 m Cooling Stacks spaced wide (+/-44m) so ALL 3 Tesla coils shine clearly in courtyard!
    for (const s of [-1, 1]) {
      const tx = ox + s * 44, tz = oz - 8
      const g = new T.Group(); g.position.set(tx, 0, tz)
      addCyl(g, concMat, 9.0, 14.2, 34, 16, 0, 17, 0)
      addCyl(g, whiteMat, 11.0, 9.0, 26, 16, 0, 47, 0)
      addCyl(g, redMat, 11.4, 11.1, 3.5, 16, 0, 58.5, 0)
      root.add(g)
      targets.push({
        group: g, pos: new V(tx, 28, tz), kind: 'steam_tower',
        hp: 58, maxHp: 58, fuse: -1, dead: false,
        box: new T.Box3().setFromCenterAndSize(new V(tx, 30, tz), new V(26, 60, 26))
      })
      const jet = new T.Mesh(geyserGeo, geyserMat)
      jet.position.set(tx, 58, tz); jet.scale.set(2.4, 1, 2.4); jet.visible = false
      root.add(jet)
      geysers.push({ mesh: jet, pos: new V(tx, 58, tz), active: false, height: 1, timer: 0 })
    }

    // 3 High-Voltage Arc Coils + Transformer Banks clearly framed in center courtyard
    for (let i = 0; i < 3; i++) {
      const cx = ox + (i - 1) * 16, cz = oz + 8
      const g = new T.Group(); g.position.set(cx, 0, cz)
      addBox(g, darkMat, 9.5, 8.8, 12.5, 0, 4.4, 0)
      addCyl(g, ceramicMat, 1.0, 1.5, 13.5, 10, 0, 15.2, 0)
      const torus = new T.Mesh(new T.TorusGeometry(2.6, 0.52, 8, 20).rotateX(PI / 2), cyanGlow)
      torus.position.y = 22.8; g.add(torus)
      const beacon = new T.Mesh(new T.SphereGeometry(0.95, 10, 8), cyanGlow)
      beacon.position.y = 25.4; g.add(beacon)
      root.add(g)
      targets.push({
        group: g, pos: new V(cx, 12, cz), kind: 'transformer',
        hp: 36, maxHp: 36, fuse: -1, dead: false,
        box: new T.Box3().setFromCenterAndSize(new V(cx, 12, cz), new V(11, 26, 13))
      })
    }
  }

  // ── 3. VICTORIA HARBOR (HKG): Container Gantry Cranes & Fuel Tank Farm ───
  if (id === 'victoria-harbor') {
    label = 'Port Cranes & Tank Farm'
    const ox = 208, oz = -62
    anchor.set(ox, 22, oz)

    addBox(root, concMat, 124, 3.2, 42, ox, -0.4, oz)
    addBox(root, goldMat, 125, 0.8, 43, ox, 0.75, oz)
    const cColors = [0xc93a2b, 0x1c6fa0, 0xe09622, 0x1c7a5b]
    for (let i = 0; i < 10; i++) {
      const m = new T.MeshStandardMaterial({ color: cColors[i % 4], roughness: 0.65 })
      addBox(root, m, 9.5, 4.2, 4.4, ox - 50 + (i % 5) * 11, 3.2 + Math.floor(i / 5) * 4.3, oz - 12)
    }

    for (let i = 0; i < 3; i++) {
      const cx = ox - 32 + i * 24, cz = oz + 8
      const g = new T.Group(); g.position.set(cx, 0, cz)
      for (const sx of [-5.2, 5.2]) {
        addBox(g, redMat, 1.8, 52, 2.2, sx, 26, -4)
        addBox(g, redMat, 1.8, 52, 2.2, sx, 26, 4)
        addBox(g, goldMat, 1.2, 2, 10, sx, 34, 0)
        addBox(g, steelMat, 1.0, 1.2, 10, sx, 16, 0)
      }
      addBox(g, goldMat, 14, 3.6, 12, 0, 52.5, 0)
      addBox(g, redMat, 3.2, 2.4, 48, 0, 44, 16)
      addBox(g, goldMat, 1.6, 1.6, 22, 0, 56, 2, 0.35, 0, 0)
      addBox(g, darkMat, 4.2, 3.2, 4.2, 0, 41, 14)
      const b = new T.Mesh(new T.SphereGeometry(0.95, 8, 6), redGlow)
      b.position.set(0, 58, 0); g.add(b)
      root.add(g)
      targets.push({
        group: g, pos: new V(cx, 28, cz), kind: 'crane',
        hp: 42, maxHp: 42, fuse: -1, dead: false, falling: false, angle: 0,
        box: new T.Box3().setFromCenterAndSize(new V(cx, 26, cz), new V(14, 54, 14))
      })
    }

    for (let i = 0; i < 4; i++) {
      const fx = ox + 30 + (i % 2) * 18, fz = oz - 10 + Math.floor(i / 2) * 18
      const g = new T.Group(); g.position.set(fx, 0, fz)
      addCyl(g, whiteMat, 6.8, 6.8, 16, 16, 0, 8, 0)
      addCyl(g, goldMat, 6.9, 6.9, 1.6, 16, 0, 14.5, 0)
      addCyl(g, steelLight, 4.2, 6.9, 2.4, 16, 0, 17.2, 0)
      root.add(g)
      targets.push({
        group: g, pos: new V(fx, 8.5, fz), kind: 'fuel',
        hp: 34, maxHp: 34, fuse: -1, dead: false,
        box: new T.Box3().setFromCenterAndSize(new V(fx, 9, fz), new V(14.5, 19, 14.5))
      })
    }
  }

  if (id === 'tokyo-bay') label = 'East Spillway Dam & Powerhouse'

  function triggerTarget(t) {
    if (t.dead) return
    t.dead = true; t.fuse = -1
    const first = !triggered
    triggered = true

    if (t.kind === 'crane') {
      t.falling = true; t.angle = 0
      hooks.onExplosion?.(t.pos, 26, 1.2)
      for (let i = 0; i < 10; i++) {
        spawnPuff(t.pos.x + (Math.random() - 0.5) * 10, 6 + i * 3, t.pos.z, (Math.random() - 0.5) * 12, 10 + Math.random() * 14, 6, 4, 18, 1.8, 'fire')
      }
      for (const o of targets) if (!o.dead && o.fuse < 0 && o.pos.distanceTo(t.pos) < 58) o.fuse = 0.75 + Math.random() * 0.65
    } else if (t.kind === 'lng' || t.kind === 'fuel') {
      t.group.visible = false
      const big = t.kind === 'lng'
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * PI * 2
        spawnPuff(t.pos.x + cos(a) * 3, t.pos.y + 1, t.pos.z + sin(a) * 3, cos(a) * (big ? 18 : 13), 12 + Math.random() * 22, sin(a) * (big ? 18 : 13), 5, big ? 24 : 18, 1.7 + Math.random() * 0.9, 'fire')
      }
      for (let i = 0; i < 12; i++) {
        spawnPuff(t.pos.x + (Math.random() - 0.5) * 10, t.pos.y + 5, t.pos.z + (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, 16 + Math.random() * 20, (Math.random() - 0.5) * 8, 7, 28, 3.8 + Math.random() * 1.6, 'smoke')
      }
      if (big) { oilIntensity = min(1, oilIntensity + 0.35); slickMesh.visible = true }
      hooks.onExplosion?.(t.pos, big ? 36 : 28, big ? 1.5 : 1.2)
      for (const o of targets) if (!o.dead && o.fuse < 0 && o.pos.distanceTo(t.pos) < 42) o.fuse = 0.45 + Math.random() * 0.5
    } else if (t.kind === 'transformer' || t.kind === 'steam_tower') {
      t.group.visible = t.kind === 'steam_tower'
      blackout = 2.6
      if (t.kind === 'steam_tower') {
        const geyser = geysers.find(g => abs(g.pos.x - t.pos.x) < 4)
        if (geyser) { geyser.active = true; geyser.mesh.visible = true; geyser.timer = 22 }
        for (let i = 0; i < 16; i++) {
          spawnPuff(t.pos.x + (Math.random() - 0.5) * 12, 54 + Math.random() * 10, t.pos.z + (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, 22 + Math.random() * 24, (Math.random() - 0.5) * 12, 7, 26, 2.8 + Math.random() * 1.4, 'steam')
        }
      } else {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * PI * 2
          spawnPuff(t.pos.x + cos(a) * 2, t.pos.y + 4, t.pos.z + sin(a) * 2, cos(a) * 18, 10 + Math.random() * 14, sin(a) * 18, 4, 15, 0.9 + Math.random() * 0.4, 'arc')
        }
        for (const o of targets) {
          if (o !== t) spawnArc(t.pos.clone().add(new V(0, 8, 0)), o.pos.clone().add(new V(0, 8, 0)), 0x7ef0ff, 0.48)
        }
      }
      hooks.onExplosion?.(t.pos, 32, 1.35)
      for (const o of targets) if (!o.dead && o.fuse < 0 && o.pos.distanceTo(t.pos) < 46) o.fuse = 0.55 + Math.random() * 0.55
    }

    if (first) hooks.onDisaster?.(label, id)
  }

  function damage(p, r) {
    if (!targets.length || r <= 0) return 0
    let hits = 0
    for (const t of targets) {
      if (t.dead || t.box.distanceToPoint(p) > r + 0.6) continue
      t.hp -= r * r * 1.8
      hits++
      if (t.hp <= 0) triggerTarget(t)
    }
    return hits
  }

  function cast(o, d, limit, r = 0) {
    if (!targets.length) return null
    ray.set(o, d)
    let hit = null
    for (const t of targets) {
      if (t.dead) continue
      boxTmp.copy(t.box).expandByScalar(r)
      if (!ray.intersectBox(boxTmp, hitV)) continue
      const dist = hitV.distanceTo(o)
      if (dist >= limit) continue
      hit = { point: hitV.clone(), distance: dist, normal: new V(0, 1, 0), disaster: t.kind }
      limit = dist
    }
    return hit
  }

  function update(dt) {
    time += dt
    for (let i = 0; i < flares.length; i++) {
      const f = flares[i]
      const s = 0.85 + 0.25 * sin(time * 14 + i * 2.1)
      f.scale.set(s, 0.9 + 0.35 * sin(time * 21 + i), s)
    }
    for (const t of targets) {
      if (!t.dead && t.fuse >= 0) {
        t.fuse -= dt
        if (t.fuse <= 0) triggerTarget(t)
      }
      if (t.falling && t.angle < PI * 0.49) {
        t.angle = min(PI * 0.5, t.angle + dt * (0.45 + t.angle * 0.9))
        t.group.rotation.x = t.angle
        if (t.angle >= PI * 0.48) {
          t.falling = false
          const splashPos = new V(t.pos.x, -4.8, t.pos.z + 36)
          hooks.onSplash?.(splashPos, 18)
          for (let i = 0; i < 12; i++) {
            spawnPuff(splashPos.x + (Math.random() - 0.5) * 16, -2, splashPos.z + (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, 16 + Math.random() * 18, (Math.random() - 0.5) * 12, 5, 22, 2.2, 'steam')
          }
        }
      }
    }
    geyserMat.uniforms.uTime.value = time
    let geyserOn = false
    for (const g of geysers) {
      if (!g.active) continue
      geyserOn = true
      g.timer -= dt
      g.height = min(115, g.height + dt * 95)
      g.mesh.scale.set(2.4 + sin(time * 12) * 0.3, g.height, 2.4)
      g.mesh.position.y = 58 + g.height * 0.5
      if (g.timer <= 0) { g.active = false; g.mesh.visible = false }
    }
    geyserMat.uniforms.uAlpha.value = geyserOn ? 0.65 : 0

    if (blackout > 0) {
      blackout = max(0, blackout - dt)
      scene.userData.blackout = (sin(time * 38) > -0.25 ? 0.35 : 0.85) * min(1, blackout)
      if (blackout === 0) scene.userData.blackout = 0
    }
    if (oilIntensity > 0) {
      oilIntensity = max(0, oilIntensity - dt * 0.025)
      slickMesh.scale.setScalar(22 + (1 - oilIntensity) * 16)
      slickMat.uniforms.uTime.value = time
      slickMat.uniforms.uOpacity.value = oilIntensity * 0.92
      if (Math.random() < dt * 8 * oilIntensity) {
        spawnPuff(slickMesh.position.x + (Math.random() - 0.5) * 28, -3.5, slickMesh.position.z + (Math.random() - 0.5) * 24, 0, 11 + Math.random() * 14, 0, 4, 16, 1.9, 'smoke')
      }
    }
    // Single-draw-call InstancedMesh volumetric puff update!
    let pn = 0
    for (let i = activePuffs.length - 1; i >= 0; i--) {
      const p = activePuffs[i]
      p.age += dt
      const u = p.age / p.life
      if (u >= 1) { p.active = false; activePuffs.splice(i, 1); continue }
      p.pos.addScaledVector(p.vel, dt)
      if (p.kind === 1 || p.kind === 2) p.vel.y += dt * 4
      else p.vel.multiplyScalar(1 - min(0.9, dt * 1.1))
      const sc = p.s0 + (p.s1 - p.s0) * (1 - (1 - u) * (1 - u))
      mTmp.makeScale(sc, sc, sc).setPosition(p.pos)
      puffs.mesh.setMatrixAt(pn, mTmp)
      const k = pn * 4
      puffs.dataArr[k] = 1 - u
      puffs.dataArr[k + 1] = p.kind
      puffs.dataArr[k + 2] = u
      puffs.dataArr[k + 3] = p.seed + time * 0.45
      pn++
    }
    puffs.mesh.count = pn
    puffs.mesh.visible = pn > 0
    if (pn > 0) {
      puffs.mesh.instanceMatrix.needsUpdate = true
      puffs.mesh.geometry.attributes.aData.needsUpdate = true
    }
    for (let i = arcs.length - 1; i >= 0; i--) {
      const a = arcs[i]
      a.age += dt
      const u = a.age / a.life
      if (u >= 1) { a.mesh.visible = false; arcs.splice(i, 1); continue }
      a.mesh.material.opacity = 1 - u
    }
  }

  function reset() {
    triggered = false; blackout = 0; oilIntensity = 0; scene.userData.blackout = 0
    slickMesh.visible = false; slickMat.uniforms.uOpacity.value = 0
    for (const t of targets) {
      t.dead = false; t.hp = t.maxHp; t.fuse = -1; t.falling = false; t.angle = 0
      t.group.visible = true; t.group.rotation.set(0, 0, 0)
    }
    for (const g of geysers) { g.active = false; g.height = 1; g.timer = 0; g.mesh.visible = false }
    for (const p of puffSlots) p.active = false
    for (const a of arcs) { a.mesh.visible = false; a.age = 0 }
    activePuffs.length = 0; arcs.length = 0
    puffs.mesh.count = 0; puffs.mesh.visible = false
  }

  return { ray: cast, damage, update, reset, label, get targetPos() { return anchor.clone() }, get triggered() { return triggered } }
}
