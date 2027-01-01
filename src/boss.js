import * as T from 'three'

// IRONCLAD MK-0 — 3-Phase Rival Armored Exo-Suit Boss Encounter ([F4] / Boss button).
// Features a glowing Chest Reactor weak spot (2.2x crit, 2.5x in Phase 3 Meltdown),
// telegraphed autocannon bursts, crimson unibeam charge sweep, and jet-ram dashes.

const V = T.Vector3
const up = new V(0, 1, 0)
const tmp = new V(), tmp2 = new V()
const MAX_HP = 1800

export function createBoss(scene, hooks = {}) {
  const root = new T.Group()
  root.name = 'IRONCLAD MK-0 Boss'
  scene.add(root)

  const body = new T.Group()
  root.add(body)
  body.visible = false

  // Dark gunmetal heavy chassis with industrial amber trim
  const hullMat = new T.MeshStandardMaterial({ color: 0x262a31, metalness: 0.85, roughness: 0.34 })
  const trimMat = new T.MeshStandardMaterial({ color: 0x9b5a14, metalness: 0.78, roughness: 0.32 })
  const darkMat = new T.MeshStandardMaterial({ color: 0x111419, metalness: 0.72, roughness: 0.55 })
  const reactorMat = new T.MeshBasicMaterial({ color: 0xff5428, toneMapped: false })
  const ventMat = new T.MeshBasicMaterial({ color: 0xffa638, toneMapped: false })
  const boltGeo = new T.SphereGeometry(0.32, 8, 6)
  const beamGeo = new T.CylinderGeometry(0.28, 0.28, 1, 10, 1, true)
  const ringGeo = new T.TorusGeometry(1, 0.08, 8, 36).rotateX(Math.PI / 2)

  // Towering 3.4 m silhouette
  const addPart = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz)
    body.add(m)
    return m
  }
  // Torso barrel + collar armor
  addPart(new T.BoxGeometry(2.1, 1.9, 1.45), hullMat, 0, 2.2, 0)
  addPart(new T.BoxGeometry(1.7, 0.45, 1.5), trimMat, 0, 3.05, 0.05)
  addPart(new T.CylinderGeometry(0.6, 0.78, 0.75, 10), hullMat, 0, 3.5, 0)
  // Visor slit
  addPart(new T.BoxGeometry(0.88, 0.14, 0.16), reactorMat, 0, 3.52, -0.62)
  // Broad pauldrons + arm cannons
  for (const s of [-1, 1]) {
    addPart(new T.BoxGeometry(0.95, 0.85, 1.25), trimMat, s * 1.48, 2.8, 0, 0, 0, s * -0.18)
    addPart(new T.CylinderGeometry(0.36, 0.42, 1.5, 10), hullMat, s * 1.55, 1.75, -0.15, 0.35, 0, 0)
    addPart(new T.CylinderGeometry(0.16, 0.16, 1.15, 8), darkMat, s * 1.55, 1.55, -0.95, Math.PI * 0.5, 0, 0)
    // Dorsal jet vents
    addPart(new T.CylinderGeometry(0.28, 0.36, 0.9, 8), darkMat, s * 0.72, 2.55, 0.95, 0.25, 0, 0)
    addPart(new T.CircleGeometry(0.25, 10), ventMat, s * 0.72, 2.08, 1.08, Math.PI * 0.5 + 0.25, 0, 0)
    // Heavy hydraulic legs + jet boots
    addPart(new T.BoxGeometry(0.68, 1.45, 0.78), hullMat, s * 0.62, 0.82, 0)
    addPart(new T.BoxGeometry(0.84, 0.38, 1.15), trimMat, s * 0.62, 0.08, -0.18)
  }
  // Glowing Chest Reactor Weak Spot (local -Z faces the player!)
  const reactorMesh = addPart(new T.CylinderGeometry(0.46, 0.46, 0.22, 18), reactorMat, 0, 2.38, -0.78, Math.PI * 0.5, 0, 0)
  const reactorLight = new T.PointLight(0xff4a24, 6, 16)
  reactorLight.position.set(0, 2.38, -1.2)
  body.add(reactorLight)

  // Telegraph beam mesh (warning laser -> full sweeping unibeam)
  const beamMat = new T.MeshBasicMaterial({ color: 0xff2b20, transparent: true, opacity: 0.92, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide })
  const beamMesh = new T.Mesh(beamGeo, beamMat)
  beamMesh.visible = false
  root.add(beamMesh)

  const hudEl = typeof document !== 'undefined' ? document.getElementById('bossHud') : null
  const hudBar = hudEl?.querySelector('.boss-hp-fill')
  const hudPhase = hudEl?.querySelector('.boss-phase')
  const hudDist = hudEl?.querySelector('.boss-dist')
  const hudWarn = hudEl?.querySelector('.boss-warn')

  const bolts = []
  const rings = []
  const ringPool = []
  const pos = new V(0, 88, 180)
  const vel = new V()
  let active = false, hp = MAX_HP, phase = 1
  let age = 0, attackTick = 2.0, flash = 0
  let beamState = 'off', beamTimer = 0
  const beamAim = new V(0, 0, -1)

  function spawnRing(at, color, r0, r1, life = 0.55) {
    const m = ringPool.pop() || new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide }))
    m.material.color.set(color)
    m.material.opacity = 0.92
    m.visible = true
    m.position.copy(at)
    m.scale.setScalar(r0)
    root.add(m)
    rings.push({ mesh: m, age: 0, life, r0, r1 })
  }

  function start(playerPos, yaw) {
    reset()
    active = true
    hp = MAX_HP
    phase = 1
    age = 0
    attackTick = 1.6
    // Spawn boldly ahead in open air!
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw)
    pos.set(playerPos.x + fx * 64, Math.max(64, playerPos.y + 10), playerPos.z + fz * 64)
    vel.set(0, 0, 0)
    body.visible = true
    body.position.copy(pos)
    reactorMat.color.setHex(0xff5428)
    spawnRing(pos.clone().add(new V(0, 2, 0)), 0xff5a28, 2, 22, 0.85)
    hooks.notify?.('RIVAL CONTACT · IRONCLAD MK-0', 2.6)
    hooks.speak?.('Warning. Heavy unauthorized exo-suit detected. Target its chest reactor.')
    hooks.sound?.('party')
    if (hudEl) hudEl.hidden = false
  }

  function reactorWorldPos(out = new V()) {
    return reactorMesh.getWorldPosition(out)
  }

  function ray(o, d, limit = Infinity, r = 0) {
    if (!active || hp <= 0) return null
    const center = tmp.copy(pos).add(new V(0, 2.0, 0))
    const toC = tmp2.subVectors(center, o)
    const proj = toC.dot(d)
    if (proj < 0 || proj > limit + 3) return null
    const perp2 = toC.lengthSq() - proj * proj
    const radius = 2.15 + r
    if (perp2 > radius * radius) return null
    const hitDist = Math.max(0, proj - Math.sqrt(Math.max(0, radius * radius - perp2)))
    if (hitDist > limit) return null
    const pt = o.clone().addScaledVector(d, hitDist)
    const rp = reactorWorldPos(new V())
    const crit = pt.distanceTo(rp) < 0.95 + r
    return {
      distance: hitDist,
      point: pt,
      normal: pt.clone().sub(center).normalize(),
      boss: true,
      crit,
      unit: bossRef
    }
  }

  function applyDamage(rawDmg, hitPoint = null) {
    if (!active || hp <= 0) return 0
    const rp = reactorWorldPos(tmp)
    const isCrit = hitPoint ? hitPoint.distanceTo(rp) < 1.15 : false
    const mult = isCrit ? (phase === 3 ? 2.5 : 2.2) : 1.0
    const loss = rawDmg * mult
    hp = Math.max(0, hp - loss)
    flash = 0.25
    if (isCrit) {
      hooks.notify?.(`REACTOR CRIT ×${mult.toFixed(1)}`, 0.7)
      hooks.fxFlash?.(rp, 0xffe880, 2.6, 0.14)
    }
    if (phase === 1 && hp <= MAX_HP * 0.66) {
      phase = 2
      reactorMat.color.setHex(0xff2020)
      ventMat.color.setHex(0xff4220)
      spawnRing(pos.clone().add(new V(0, 2, 0)), 0xff2820, 1.5, 20, 0.7)
      hooks.notify?.('IRONCLAD · PHASE 2 OVERDRIVE', 2.0)
      hooks.speak?.('Boss reactor surging. Watch for its chest beam.')
    } else if (phase === 2 && hp <= MAX_HP * 0.33) {
      phase = 3
      reactorMat.color.setHex(0xffdc48)
      spawnRing(pos.clone().add(new V(0, 2, 0)), 0xffdc48, 2, 26, 0.8)
      hooks.notify?.('IRONCLAD · PHASE 3 MELTDOWN', 2.2)
      hooks.speak?.('Boss containment failing. Exposed reactor critical.')
    }
    if (hp <= 0) {
      active = false
      body.visible = false
      beamMesh.visible = false
      if (hudEl) hudEl.hidden = true
      spawnRing(pos.clone().add(new V(0, 2, 0)), 0xffaa38, 2, 34, 1.1)
      spawnRing(pos.clone().add(new V(0, 2, 0)), 0xffffff, 1, 22, 0.75)
      hooks.boom?.(pos.clone().add(new V(0, 2, 0)))
      hooks.heal?.(1)
      hooks.notify?.('IRONCLAD MK-0 NEUTRALIZED · FULL REPAIR', 3.0)
      hooks.speak?.('Target reactor neutralized. Hostile exo-suit is down.')
    }
    return loss
  }

  function damageArea(point, radius, rawDmg) {
    if (!active || hp <= 0) return 0
    const center = tmp.copy(pos).add(new V(0, 2.0, 0))
    const d = center.distanceTo(point)
    if (d > radius + 2.4) return 0
    const falloff = Math.max(0.35, 1 - d / (radius + 3.2))
    return applyDamage(rawDmg * falloff, point)
  }

  function fireBolts(targetPos, count = 2, speed = 78) {
    const startBase = pos.clone().add(new V(0, 2.1, 0))
    const right = new V(Math.cos(body.rotation.y), 0, -Math.sin(body.rotation.y))
    for (let i = 0; i < count; i++) {
      const s = i % 2 === 0 ? -1 : 1
      const origin = startBase.clone().addScaledVector(right, s * 1.55)
      const dir = targetPos.clone().add(new V(0, 1.0, 0)).sub(origin).normalize()
      if (count > 2) dir.x += (Math.random() - 0.5) * 0.08, dir.y += (Math.random() - 0.5) * 0.06
      dir.normalize()
      const m = new T.Mesh(boltGeo, new T.MeshBasicMaterial({ color: i % 2 ? 0xff4022 : 0xffb838, toneMapped: false }))
      m.position.copy(origin)
      root.add(m)
      bolts.push({ mesh: m, pos: origin, vel: dir.multiplyScalar(speed), age: 0, life: 3.4, dmg: phase === 3 ? 11 : 8 })
    }
    hooks.sound?.('salvo')
  }

  function update(dt, playerPos) {
    // Fade decorative rings even after kill
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      r.age += dt
      const t = r.age / r.life
      if (t >= 1) { r.mesh.visible = false; root.remove(r.mesh); if (ringPool.length < 24) ringPool.push(r.mesh); else r.mesh.material.dispose(); rings.splice(i, 1) }
      else {
        r.mesh.scale.setScalar(T.MathUtils.lerp(r.r0, r.r1, 1 - (1 - t) * (1 - t)))
        r.mesh.material.opacity = (1 - t) * 0.9
      }
    }

    if (!active || hp <= 0) {
      if (hudEl && !hudEl.hidden) hudEl.hidden = true
      return
    }
    age += dt
    flash = Math.max(0, flash - dt)
    hullMat.emissive.setHex(flash > 0 ? 0x6b2810 : 0x000000)

    // Smooth airborne orbit/strafe around player
    const orbitAng = age * (phase === 3 ? 0.62 : 0.42)
    const wantDist = phase === 2 ? 46 : phase === 3 ? 38 : 54
    const goal = tmp.set(
      playerPos.x + Math.cos(orbitAng) * wantDist,
      Math.max(24, playerPos.y + 4 + Math.sin(age * 1.4) * 5.5),
      playerPos.z + Math.sin(orbitAng) * wantDist
    )
    const pull = tmp2.subVectors(goal, pos).multiplyScalar(1.8)
    vel.lerp(pull, 1 - Math.exp(-dt * 2.5))
    pos.addScaledVector(vel, dt)
    body.position.copy(pos)
    // Face player (-Z is front of boss)
    body.rotation.y = Math.atan2(pos.x - playerPos.x, pos.z - playerPos.z)
    body.rotation.x = Math.sin(age * 2.1) * 0.06

    // Reactor flicker in meltdown
    reactorLight.intensity = phase === 3 ? (5 + Math.sin(age * 38) * 3.5) : 6
    reactorLight.color.setHex(phase === 3 ? 0xffdc48 : phase === 2 ? 0xff2420 : 0xff5428)

    // Attack state machine
    attackTick -= dt
    if (beamState === 'off' && attackTick <= 0) {
      if (phase >= 2 && Math.random() < (phase === 3 ? 0.48 : 0.35)) {
        beamState = 'charge'
        beamTimer = 1.05
        beamAim.copy(playerPos).add(new V(0, 1.0, 0))
        hooks.sound?.('charge')
      } else {
        fireBolts(playerPos, phase === 3 ? 4 : 2, phase === 3 ? 96 : 78)
        attackTick = phase === 3 ? 1.55 : phase === 2 ? 2.15 : 2.55
      }
    }

    // Telegraphed Unibeam charge -> fire
    if (beamState !== 'off') {
      beamTimer -= dt
      const origin = reactorWorldPos(tmp)
      if (beamState === 'charge') {
        beamAim.lerp(tmp2.copy(playerPos).add(new V(0, 1.0, 0)), 1 - Math.exp(-dt * 2.8))
        beamMat.color.setHex(0xffaa55)
        beamMat.opacity = 0.25 + 0.4 * Math.abs(Math.sin(age * 28))
        const d = tmp2.subVectors(beamAim, origin)
        const len = Math.max(1, d.length())
        beamMesh.visible = true
        beamMesh.position.copy(origin).lerp(beamAim, 0.5)
        beamMesh.scale.set(0.32, len, 0.32)
        beamMesh.quaternion.setFromUnitVectors(up, d.normalize())
        if (beamTimer <= 0) {
          beamState = 'fire'
          beamTimer = 0.55
          hooks.sound?.('chest')
        }
      } else {
        beamMat.color.setHex(0xff2020)
        beamMat.opacity = 0.96
        const d = tmp2.subVectors(beamAim, origin)
        const len = Math.max(1, d.length() + 18)
        const endPt = origin.clone().addScaledVector(d.normalize(), len)
        beamMesh.position.copy(origin).lerp(endPt, 0.5)
        beamMesh.scale.set(2.4, len, 2.4)
        beamMesh.quaternion.setFromUnitVectors(up, d)
        // Check beam hit against player
        const toP = tmp2.subVectors(playerPos, origin)
        const pDot = toP.dot(d)
        if (pDot > 0 && pDot < len) {
          const perp = Math.sqrt(Math.max(0, toP.lengthSq() - pDot * pDot))
          if (perp < 2.2) hooks.hurt?.(22 * dt, d.clone())
        }
        if (beamTimer <= 0) {
          beamState = 'off'
          beamMesh.visible = false
          attackTick = phase === 3 ? 1.8 : 2.6
        }
      }
    }

    // Move boss bolts & check hit on player
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]
      b.age += dt
      b.pos.addScaledVector(b.vel, dt)
      b.mesh.position.copy(b.pos)
      if (b.pos.distanceTo(playerPos.clone().add(new V(0, 1.0, 0))) < 2.2) {
        hooks.hurt?.(b.dmg, b.vel.clone().normalize())
        spawnRing(b.pos, 0xff5a28, 0.3, 3.2, 0.25)
        root.remove(b.mesh); b.mesh.material.dispose(); bolts.splice(i, 1)
        continue
      }
      if (b.age >= b.life) {
        root.remove(b.mesh); b.mesh.material.dispose(); bolts.splice(i, 1)
      }
    }

    // Update Boss HUD
    if (hudEl) {
      hudEl.hidden = false
      if (hudBar) hudBar.style.transform = `scaleX(${hp / MAX_HP})`
      if (hudPhase) hudPhase.textContent = phase === 3 ? 'PHASE 3 · MELTDOWN' : phase === 2 ? 'PHASE 2 · OVERDRIVE' : 'PHASE 1 · ENGAGED'
      if (hudDist) hudDist.textContent = Math.round(pos.distanceTo(playerPos)) + ' M'
      if (hudWarn) hudWarn.hidden = beamState !== 'charge'
    }
  }

  function reset() {
    active = false
    hp = MAX_HP
    phase = 1
    beamState = 'off'
    body.visible = false
    beamMesh.visible = false
    if (hudEl) hudEl.hidden = true
    while (bolts.length) {
      const b = bolts.pop(); root.remove(b.mesh); b.mesh.material.dispose()
    }
    while (rings.length) {
      const r = rings.pop(); r.mesh.visible = false; root.remove(r.mesh)
      if (ringPool.length < 24) ringPool.push(r.mesh); else r.mesh.material.dispose()
    }
  }

  const bossRef = {
    start, update, ray, damageArea, applyDamage, reset,
    get active() { return active },
    get hp() { return hp },
    get maxHp() { return MAX_HP },
    get phase() { return phase },
    get pos() { return pos },
    get height() { return 3.6 },
    get kind() { return 'boss' }
  }
  return bossRef
}
