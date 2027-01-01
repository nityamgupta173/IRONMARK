import * as T from 'three'

// Phase 2 underwater riverbed/seabed environment, diving/swimming physics,
// rising bubble trail, caustic surface ceiling, and non-sealed water-breach timer.
const { sin, cos, max, min, abs, sqrt } = Math
const clamp = T.MathUtils.clamp

export function createUnderwater(scene, land, cityProfile, hooks = {}) {
  const waterLevel = cityProfile?.waterLevel ?? -5.02
  const maxDepth = cityProfile?.seabedDepth ?? -28
  const waterFogColor = new T.Color(cityProfile?.waterFog ?? 0x072d3d)
  const surfaceColor = new T.Color(cityProfile?.waterColor ?? 0x0b4b60)

  // Continuous bathymetry profile across the central river (|z|<72) & surrounding sea.
  function seabedAt(x, z) {
    const ax = abs(x), az = abs(z)
    let bankDist = 0
    if (az < 72 && ax <= 832) bankDist = 72 - az
    else {
      const dx = max(0, ax - 832)
      const dz = z > 820 ? z - 820 : z < -1236 ? -1236 - z : 0
      bankDist = sqrt(dx * dx + dz * dz)
    }
    const slope = clamp(bankDist / 44, 0, 1)
    const ripple = sin(x * 0.045) * cos(z * 0.055) * 1.4 + sin(x * 0.13 + z * 0.09) * 0.55
    return min(waterLevel - 2.2, -7.2 + slope * slope * (maxDepth + 7.2) + ripple * slope)
  }

  const group = new T.Group()
  group.name = 'Underwater World'
  scene.add(group)

  // 1. Continuous sloped sandy/silty riverbed + outer harbor seabed mesh (high-res 120x120 matching seabedAt!)
  const bedGeo = new T.PlaneGeometry(2400, 2600, 120, 120).rotateX(-Math.PI / 2)
  const bp = bedGeo.attributes.position
  const bc = new Float32Array(bp.count * 3)
  const cShallow = new T.Color(0x4b5c58), cDeep = new T.Color(cityProfile?.waterFog ?? 0x0f323c), tmp = new T.Color()
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), z = bp.getZ(i) - 200
    bp.setZ(i, z)
    const isW = land.ground.isWater(x, z)
    const y = isW ? seabedAt(x, z) : -7.25
    bp.setY(i, y)
    const depthF = clamp((y - (-7.2)) / (maxDepth + 7.2), 0, 1)
    tmp.copy(cShallow).lerp(cDeep, depthF).multiplyScalar(0.85 + 0.18 * sin(x * 0.07 + z * 0.05))
    bc[i * 3] = tmp.r; bc[i * 3 + 1] = tmp.g; bc[i * 3 + 2] = tmp.b
  }
  bedGeo.setAttribute('color', new T.BufferAttribute(bc, 3))
  bedGeo.computeVertexNormals()
  const bedMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.04 })
  const bedMesh = new T.Mesh(bedGeo, bedMat)
  bedMesh.name = 'Riverbed and Seabed'
  bedMesh.receiveShadow = true
  group.add(bedMesh)

  // 2. Underside water ceiling with animated caustic shimmer (seen looking UP while diving)
  const ceilUniforms = { clock: { value: 0 }, tint: { value: surfaceColor.clone().lerp(new T.Color(0x1dbcd4), 0.55) } }
  const ceilGeo = new T.PlaneGeometry(2400, 2600, 1, 1).rotateX(Math.PI / 2)
  ceilGeo.translate(0, waterLevel, -200)
  const ceilMat = new T.ShaderMaterial({
    uniforms: ceilUniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float clock; uniform vec3 tint; varying vec2 vW;
      void main(){
        float a=sin(vW.x*.18+clock*1.5)*cos(vW.y*.16-clock*1.2);
        float b=sin((vW.x*1.1-vW.y*.9)*.27-clock*2.1)*.5+.5;
        float net=abs(sin(vW.x*.22+a*1.4)+cos(vW.y*.22+b*1.6));
        float caustic=pow(clamp(1.-net*.45,0.,1.),3.);
        vec3 col=mix(tint*.48, vec3(.65,.98,1.), caustic*.95);
        gl_FragColor=vec4(col, .54+.34*caustic);
      }`
  })
  const ceilMesh = new T.Mesh(ceilGeo, ceilMat)
  ceilMesh.name = 'Underwater Surface Ceiling'
  ceilMesh.renderOrder = 3
  ceilMesh.visible = false
  group.add(ceilMesh)

  // 3. Instanced submerged landmarks & reef props (boulders, bridge pilings, sunken steel beams, kelp)
  let seed = (cityProfile?.id?.length || 7) * 97813 + 1337
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const obj = new T.Object3D()

  // Solid collision shapes for submerged boulders, containers & steel pilings (no phasing!)
  const rockColliders = []
  const boxColliders = []

  const rockCount = 190
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ roughness: 0.94, flatShading: true }), rockCount)
  rocks.name = 'Submerged Rocks'
  let ri = 0
  for (let tries = 0; tries < 900 && ri < rockCount; tries++) {
    const x = (rand() - 0.5) * 1950
    const z = (rand() < 0.55 ? (rand() - 0.5) * 164 : (rand() - 0.5) * 2350 - 200)
    if (!land.ground.isWater(x, z)) continue
    const y = seabedAt(x, z)
    const sx = 2.4 + rand() * 6.5, sy = min(1.4 + rand() * 4.5, max(0.8, waterLevel - y - 1.4)), sz = 2.4 + rand() * 6.5
    if (waterLevel - y < 2.4) continue
    const cy = y + sy * 0.35
    obj.position.set(x, cy, z)
    obj.rotation.set(rand() * 0.6, rand() * 6.28, rand() * 0.6)
    obj.scale.set(sx, sy, sz)
    obj.updateMatrix()
    rocks.setMatrixAt(ri, obj.matrix)
    rocks.setColorAt(ri, tmp.setHex(ri % 3 ? 0x3b4d4d : 0x50615d).multiplyScalar(0.75 + rand() * 0.45))
    rockColliders.push({ x, y: cy, z, rx: sx * 0.88, ry: sy * 0.85, rz: sz * 0.88 })
    ri++
  }
  rocks.count = ri
  rocks.instanceMatrix.needsUpdate = rocks.instanceColor.needsUpdate = true
  group.add(rocks)

  const wreckCount = 72
  const beams = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.65, metalness: 0.52 }), wreckCount)
  beams.name = 'Sunken Debris and Pilings'
  let bi = 0
  for (let tries = 0; tries < 500 && bi < wreckCount; tries++) {
    const x = (rand() - 0.5) * 1650
    const z = (rand() < 0.6 ? (rand() - 0.5) * 150 : (rand() - 0.5) * 2000 - 200)
    if (!land.ground.isWater(x, z)) continue
    const y = seabedAt(x, z)
    const avail = waterLevel - y - 1.2
    if (avail < 3.0) continue
    const container = bi % 3 === 0
    const beamH = container ? min(3.0, avail) : min(12 + rand() * 8, avail)
    const sx = container ? 3.2 : 1.1, sz = container ? 8.5 + rand() * 3.5 : 1.1
    const cy = y + (container ? beamH * 0.45 : beamH * 0.42)
    const yaw = rand() * 6.28
    obj.position.set(x, cy, z)
    obj.rotation.set((rand() - 0.5) * 0.4, yaw, container ? (rand() - 0.5) * 0.3 : (rand() - 0.5) * 0.14)
    obj.scale.set(sx, beamH, sz)
    obj.updateMatrix()
    beams.setMatrixAt(bi, obj.matrix)
    beams.setColorAt(bi, tmp.setHex(container ? (bi % 2 ? 0x6f3626 : 0x26485a) : 0x454e54))
    boxColliders.push({ x, y: cy, z, hx: sx * 0.5, hy: beamH * 0.5, hz: sz * 0.5, cos: cos(yaw), sin: sin(yaw), maxR: max(sx, sz) * 0.62 })
    bi++
  }
  beams.count = bi
  beams.instanceMatrix.needsUpdate = beams.instanceColor.needsUpdate = true
  group.add(beams)

  // Solid collision solver: keeps player & camera cleanly outside seabed, boulders, containers & pilings!
  function collide(pos, vel = null, radius = 0.55) {
    let hit = false
    const isSea = land.ground.isSea ? land.ground.isSea(pos.x, pos.z) : land.ground.isWater(pos.x, pos.z)
    if (isSea) {
      const bed = seabedAt(pos.x, pos.z) + (vel ? 0.025 : radius)
      if (pos.y < bed) {
        pos.y = bed
        if (vel && vel.y < 0) vel.y = 0
        hit = true
      }
    } else if (land.ground.solid) {
      // Never let armor dive beneath flooded solid street asphalt / terrain!
      const road = land.ground.solid(pos.x, pos.z) + (vel ? 0.021 : radius)
      if (pos.y < road) {
        pos.y = road
        if (vel && vel.y < 0) vel.y = 0
        hit = true
      }
    }
    if (pos.y > waterLevel + 2) return hit
    // Ellipsoid boulders
    for (let i = 0; i < rockColliders.length; i++) {
      const c = rockColliders[i]
      const rx = c.rx + radius, ry = c.ry + radius, rz = c.rz + radius
      const dx = pos.x - c.x, dy = (pos.y + (vel ? 0.85 : 0)) - c.y, dz = pos.z - c.z
      if (abs(dx) > rx || abs(dy) > ry || abs(dz) > rz) continue
      const nx = dx / rx, ny = dy / ry, nz = dz / rz
      const d2 = nx * nx + ny * ny + nz * nz
      if (d2 >= 1) continue
      const d = sqrt(d2) || 0.001
      const scale = (1 - d) / d
      pos.x += dx * scale; pos.y += dy * scale; pos.z += dz * scale
      if (vel) {
        const len = sqrt(nx * nx + ny * ny + nz * nz) || 1
        const ux = nx / len, uy = ny / len, uz = nz / len
        const into = vel.x * ux + vel.y * uy + vel.z * uz
        if (into < 0) { vel.x -= into * ux; vel.y -= into * uy; vel.z -= into * uz }
      }
      hit = true
    }
    // Yawed sunken containers & vertical steel pilings (oriented boxes)
    for (let i = 0; i < boxColliders.length; i++) {
      const b = boxColliders[i]
      if (abs(pos.x - b.x) > b.maxR + radius || abs(pos.z - b.z) > b.maxR + radius) continue
      const py = pos.y + (vel ? 0.85 : 0)
      if (py < b.y - b.hy - radius || py > b.y + b.hy + radius) continue
      const dx = pos.x - b.x, dz = pos.z - b.z
      const lx = dx * b.cos + dz * b.sin
      const lz = -dx * b.sin + dz * b.cos
      const ex = b.hx + radius, ez = b.hz + radius, ey = b.hy + radius
      if (abs(lx) >= ex || abs(lz) >= ez) continue
      const ox = ex - abs(lx), oz = ez - abs(lz), oy = ey - abs(py - b.y)
      if (oy <= ox && oy <= oz) {
        const sy = py >= b.y ? 1 : -1
        pos.y += sy * oy
        if (vel && vel.y * sy < 0) vel.y = 0
      } else if (ox <= oz) {
        const slx = lx >= 0 ? ox : -ox
        pos.x += slx * b.cos; pos.z += slx * b.sin
        if (vel) {
          const ux = (lx >= 0 ? 1 : -1) * b.cos, uz = (lx >= 0 ? 1 : -1) * b.sin
          const into = vel.x * ux + vel.z * uz
          if (into < 0) { vel.x -= into * ux; vel.z -= into * uz }
        }
      } else {
        const slz = lz >= 0 ? oz : -oz
        pos.x -= slz * b.sin; pos.z += slz * b.cos
        if (vel) {
          const ux = -(lz >= 0 ? 1 : -1) * b.sin, uz = (lz >= 0 ? 1 : -1) * b.cos
          const into = vel.x * ux + vel.z * uz
          if (into < 0) { vel.x -= into * ux; vel.z -= into * uz }
        }
      }
      hit = true
    }
    return hit
  }

  // Fast raycast against underwater seabed, rocks & sunken containers/pilings for weapons/explosions
  function ray(origin, dir, maxDist = 200, radius = 0.1) {
    if (origin.y > waterLevel + 2 && dir.y >= 0) return null
    let best = null
    // Check submerged rocks (bounding sphere)
    for (let i = 0; i < rockColliders.length; i++) {
      const c = rockColliders[i]
      const r = max(c.rx, c.ry, c.rz) + radius
      const ox = c.x - origin.x, oy = c.y - origin.y, oz = c.z - origin.z
      const t = ox * dir.x + oy * dir.y + oz * dir.z
      if (t < 0 || t > (best?.distance ?? maxDist) + r) continue
      const d2 = ox * ox + oy * oy + oz * oz - t * t
      if (d2 > r * r) continue
      const hitT = max(0, t - sqrt(r * r - d2))
      if (hitT < (best?.distance ?? maxDist)) {
        const pt = origin.clone().addScaledVector(dir, hitT)
        const n = pt.clone().sub(new T.Vector3(c.x, c.y, c.z)).normalize()
        best = { distance: hitT, point: pt, normal: n, underwaterProp: true }
      }
    }
    // Sample seabed slope if pointing downward inside actual sea/river column
    if (dir.y < -0.01) {
      const end = min(best?.distance ?? maxDist, 180)
      for (let t = 0.5; t <= end; t += 1.5) {
        const px = origin.x + dir.x * t, py = origin.y + dir.y * t, pz = origin.z + dir.z * t
        const seaHere = land.ground.isSea ? land.ground.isSea(px, pz) : land.ground.isWater(px, pz)
        if (seaHere && py <= seabedAt(px, pz) + radius) {
          best = { distance: t, point: new T.Vector3(px, seabedAt(px, pz), pz), normal: new T.Vector3(0, 1, 0), ground: true }
          break
        }
      }
    }
    return best
  }

  const kelpCount = 120
  const kelp = new T.InstancedMesh(new T.CylinderGeometry(0.18, 0.36, 1, 5), new T.MeshStandardMaterial({ color: 0x22684c, roughness: 0.9 }), kelpCount)
  kelp.name = 'Submerged Kelp'
  let ki = 0
  for (let tries = 0; tries < 600 && ki < kelpCount; tries++) {
    const x = (rand() - 0.5) * 1850
    const z = (rand() < 0.55 ? (rand() - 0.5) * 155 : (rand() - 0.5) * 2200 - 200)
    if (!land.ground.isWater(x, z)) continue
    const y = seabedAt(x, z)
    const avail = waterLevel - y - 1.2
    if (avail < 3.5) continue
    const h = min(4.5 + rand() * 8.5, avail)
    obj.position.set(x, y + h * 0.48, z)
    obj.rotation.set((rand() - 0.5) * 0.16, rand() * 6.28, (rand() - 0.5) * 0.16)
    obj.scale.set(1, h, 1)
    obj.updateMatrix()
    kelp.setMatrixAt(ki++, obj.matrix)
  }
  kelp.count = ki
  kelp.instanceMatrix.needsUpdate = true
  group.add(kelp)

  // 4. Rising 3D bubble trail pool when pilot moves underwater
  const bubbleMax = 96
  const bubbles = new T.InstancedMesh(
    new T.SphereGeometry(0.14, 14, 10),
    new T.MeshStandardMaterial({ color: 0xc2f6ff, emissive: 0x2e9ab8, emissiveIntensity: 0.45, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.36, depthWrite: false }),
    bubbleMax
  )
  bubbles.name = 'Dive Bubbles'
  bubbles.frustumCulled = false
  bubbles.count = 0
  group.add(bubbles)
  const bubbleList = []

  // Saved above-water fog state
  const origFogColor = new T.Color()
  let origFogDensity = 0.00138, savedFog = false
  let submerged = false, camSub = false, sealRemaining = Infinity, sealLimit = Infinity
  let breachWarned = false, shortTick = 0, bubbleTick = 0, faultPulse = 0, time = 0

  const banner = typeof document !== 'undefined' ? document.getElementById('waterBanner') : null
  const tintEl = typeof document !== 'undefined' ? document.getElementById('waterTint') : null

  function emitBubble(pos, spread = 0.9) {
    if (bubbleList.length >= bubbleMax) bubbleList.shift()
    bubbleList.push({
      x: pos.x + (Math.random() - 0.5) * spread,
      y: pos.y + 0.4 + Math.random() * 0.6,
      z: pos.z + (Math.random() - 0.5) * spread,
      vy: 3.2 + Math.random() * 3.8,
      s: 0.4 + Math.random() * 1.1,
      age: 0,
      life: 1.4 + Math.random() * 1.4
    })
  }

  function reset() {
    submerged = camSub = breachWarned = false
    sealRemaining = sealLimit = Infinity
    shortTick = bubbleTick = faultPulse = 0
    bubbleList.length = 0
    bubbles.count = 0
    if (savedFog && scene.fog) {
      scene.fog.color.copy(origFogColor)
      scene.fog.density = origFogDensity
      savedFog = false
    }
    scene.userData.underwaterFog = false
    ceilMesh.visible = false
    if (banner) { banner.hidden = true; banner.textContent = '' }
    if (tintEl) tintEl.style.opacity = '0'
  }

  function localSurface(x, z) {
    if (land.ground.waterAt) {
      const w = land.ground.waterAt(x, z)
      if (w > -Infinity) return w
    }
    const f = scene.userData.flood
    return f?.open > 0 ? max(waterLevel, f.level) : waterLevel
  }
  function update(dt, pos, camera, vel, kit) {
    time += dt
    ceilUniforms.clock.value = time
    const surf = localSurface(pos.x, pos.z)
    ceilMesh.position.y = (scene.userData.flood?.open > 0 ? max(waterLevel, scene.userData.flood.level) : waterLevel) - waterLevel

    const inWater = land.ground.isWater(pos.x, pos.z) && pos.y < surf
    const wasSub = submerged
    submerged = inWater
    const sealed = !!kit.underwater
    const limit = sealed ? Infinity : (kit.waterLimit || 20)
    if (sealLimit !== limit) {
      sealLimit = limit
      sealRemaining = Math.min(sealRemaining, limit)
      if (sealed) sealRemaining = Infinity
    }

    if (submerged && !wasSub) {
      hooks.splash?.(pos, Math.abs(vel.y))
      if (!sealed && !breachWarned) {
        breachWarned = true
        hooks.notify?.(`${kit.title} · Water seal timer: ${limit.toFixed(0)} s`, 2.4)
      } else if (sealed && kit.loadout?.flight === 'hydro') {
        hooks.notify?.('Hammerhead · Deep-sea hydro drive engaged', 1.8)
      }
    }

    // Seal malfunction timer (non-sealed suits only)
    let malfunctioning = false, dmgTick = 0
    if (submerged) {
      if (!sealed) {
        sealRemaining = max(0, sealRemaining - dt)
        if (sealRemaining <= 0) {
          malfunctioning = true
          shortTick -= dt
          if (shortTick <= 0) {
            shortTick = 0.72
            dmgTick = 7
            faultPulse = 1
            hooks.spark?.(pos)
          }
        } else if (sealRemaining < min(4.5, limit * 0.45)) {
          faultPulse = max(faultPulse, 0.45 + 0.35 * sin(time * 14))
          if (Math.random() < dt * 2.4) hooks.spark?.(pos)
        }
      }
      // Bubbles trail
      bubbleTick -= dt
      if (bubbleTick <= 0) {
        bubbleTick = vel.lengthSq() > 4 ? 0.045 : 0.14
        emitBubble(pos, vel.lengthSq() > 4 ? 1.3 : 0.7)
      }
    } else {
      breachWarned = false
      if (!sealed && sealRemaining < limit) {
        sealRemaining = min(limit, sealRemaining + dt * 2.2)
      }
      faultPulse = max(0, faultPulse - dt * 2.5)
    }

    // Animate rising bubble pool
    for (let i = bubbleList.length - 1; i >= 0; i--) {
      const b = bubbleList[i]
      b.age += dt
      b.y += b.vy * dt
      b.x += sin(time * 3 + i) * dt * 0.65
      if (b.age >= b.life || b.y >= surf) bubbleList.splice(i, 1)
    }
    for (let i = 0; i < bubbleList.length; i++) {
      const b = bubbleList[i]
      obj.position.set(b.x, b.y, b.z)
      obj.rotation.set(0, 0, 0)
      obj.scale.setScalar(b.s * (0.7 + 0.6 * b.age / b.life))
      obj.updateMatrix()
      bubbles.setMatrixAt(i, obj.matrix)
    }
    bubbles.count = bubbleList.length
    bubbles.instanceMatrix.needsUpdate = true

    // Camera underwater fog & subtle caustic tint vignette
    const camSurf = camera ? localSurface(camera.position.x, camera.position.z) : waterLevel
    const camIn = camera && land.ground.isWater(camera.position.x, camera.position.z) && camera.position.y < camSurf
    ceilMesh.visible = !!camIn
    scene.userData.underwaterFog = !!camIn
    if (camIn && !camSub && scene.fog) {
      origFogColor.copy(scene.fog.color)
      origFogDensity = scene.fog.density
      savedFog = true
      scene.fog.color.copy(waterFogColor)
      scene.fog.density = 0.0175
    } else if (camIn && scene.fog) {
      scene.fog.color.copy(waterFogColor)
      scene.fog.density = 0.0175
    } else if (!camIn && camSub && savedFog && scene.fog) {
      scene.fog.color.copy(origFogColor)
      scene.fog.density = origFogDensity
      savedFog = false
    }
    camSub = !!camIn

    if (tintEl) {
      const depthAlpha = camIn ? clamp(0.32 + (camSurf - camera.position.y) * 0.016, 0.28, 0.68) : 0
      tintEl.style.opacity = depthAlpha.toFixed(3)
    }
    if (banner) {
      if (submerged) {
        banner.hidden = false
        const depth = max(0, surf - pos.y).toFixed(1)
        if (sealed) {
          banner.classList.remove('breach')
          banner.textContent = kit.loadout?.flight === 'hydro'
            ? `HYDRO DIVE  ·  ${depth} m  ·  PRESSURE SEALED`
            : `SUBMERGED  ·  ${depth} m  ·  SEALED`
        } else if (malfunctioning) {
          banner.classList.add('breach')
          banner.textContent = `WATER FAILURE  ·  ${depth} m  ·  SURFACE NOW`
        } else {
          banner.classList.add('breach')
          banner.textContent = `SEAL BREACH  ·  ${sealRemaining.toFixed(1)} s  ·  ${depth} m`
        }
      } else {
        banner.hidden = true
      }
    }

    return {
      submerged,
      sealed,
      hydro: kit.loadout?.flight === 'hydro',
      malfunctioning,
      damage: dmgTick,
      sealRemaining,
      faultPulse,
      seabedY: seabedAt(pos.x, pos.z)
    }
  }

  return {
    group,
    waterLevel,
    localSurface,
    seabedAt,
    collide,
    ray,
    get colliderCount() { return rockColliders.length + boxColliders.length },
    get sampleRock() { return rockColliders[0] || null },
    get sampleBox() { return boxColliders[0] || null },
    update,
    reset,
    get submerged() { return submerged },
    get state() { return { submerged, sealRemaining, sealLimit } }
  }
}
