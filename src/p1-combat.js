import * as T from 'three'
import { makeThrusterPlumeMat } from './veronica.js'

// P1 Combat Suite:
//  1. Hold-to-charge Repulsors (LMB) — tap = snap shot, hold = overcharged blast.
//  2. Multi-Target Missile Painter (Hold 2, release to launch homing micro-missiles).
//  3. House Party Protocol ([9]) — summons 3 Hall of Armor wingman suits to engage hostiles.

const V = T.Vector3
const up = new V(0, 1, 0)
const tmp = new V(), tmp2 = new V(), tmp3 = new V(), proj = new V()
const PARTY_ORDER = [1, 3, 4, 10, 22, 21, 25, 17, 13, 11, 23, 0]
const PARTY_CD = 28
const PARTY_LIFE = 16
const MISSILE_CD = 4.8

export function createP1Combat(scene, hooks) {
  const root = new T.Group()
  root.name = 'P1 Combat FX'
  scene.add(root)

  const lockLayer = typeof document !== 'undefined' ? document.getElementById('lockLayer') : null
  const partyBtn = typeof document !== 'undefined' ? document.getElementById('partySkill') : null

  const boltGeo = new T.CylinderGeometry(0.06, 0.06, 1, 6, 1, true)
  const missileGeo = new T.ConeGeometry(0.11, 0.56, 6).rotateX(Math.PI / 2)
  // Feathered tapered thruster plumes anchored at their top throat (origin = nozzle lip / boot sole!)
  const bootPlumeGeo = new T.CylinderGeometry(0.088, 0.016, 0.88, 12, 1, true)
  bootPlumeGeo.translate(0, -0.44, 0)
  const bootCoreGeo = new T.CylinderGeometry(0.048, 0.008, 0.56, 10, 1, true)
  bootCoreGeo.translate(0, -0.28, 0)
  const palmPlumeGeo = new T.CylinderGeometry(0.052, 0.01, 0.52, 10, 1, true)
  palmPlumeGeo.translate(0, -0.26, 0)
  const orbGeo = new T.IcosahedronGeometry(1, 1)
  const ringGeo = new T.TorusGeometry(1, 0.06, 6, 36).rotateX(Math.PI / 2)

  const missileMat = new T.MeshBasicMaterial({ color: 0xffe4a0, toneMapped: false })

  function attachWingmanJets(suitMesh, color) {
    const outerMat = makeThrusterPlumeMat(color || 0x45e8ff)
    const coreMat = makeThrusterPlumeMat(0xffffff)
    const jets = new T.Group()
    const plumes = []
    // Twin boot repulsor plumes flush under both feet (local y = 0.02 -> -0.86)
    for (const sx of [-0.115, 0.115]) {
      const o = new T.Mesh(bootPlumeGeo, outerMat)
      o.position.set(sx, 0.02, 0.03)
      const c = new T.Mesh(bootCoreGeo, coreMat)
      c.position.set(sx, 0.02, 0.03)
      jets.add(o, c)
      plumes.push(o, c)
    }
    // Twin subtle palm stabilizer jets
    for (const sx of [-0.34, 0.34]) {
      const p = new T.Mesh(palmPlumeGeo, outerMat)
      p.position.set(sx, 0.68, 0.08)
      p.rotation.x = 0.25
      jets.add(p)
      plumes.push(p)
    }
    suitMesh.add(jets)
    return { jets, plumes, mats: [outerMat, coreMat] }
  }

  function addGlowMat(color, opacity = 0.92) {
    return new T.MeshBasicMaterial({
      color, transparent: true, opacity,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
    })
  }

  const beams = []
  const rings = []
  const beamPool = [], ringPool = []
  const missiles = []
  const wingmen = []

  // Multi-target painter state
  let painting = false
  let paintElapsed = 0
  let lockedTargets = [] // { pos: V, getPos: fn|null, unit, enemy, dist, label }
  let paintScanTick = 0
  let missileCD = 0
  let lockEls = []

  // House Party state
  let partyCD = 0
  let partyActive = false
  let partyRemaining = 0
  let hopIdx = 0
  let focusTarget = null // { point: V, getPos: fn|null, enemy, unit, boss, ttl }
  const hopBadge = typeof document !== 'undefined' ? document.getElementById('hopHint') : null

  function markTarget(point, hit = null) {
    if (!point) return
    const enemy = hit?.enemy || null
    const unit = hit?.unit || null
    const boss = hit?.boss ? hit.unit : (unit?.kind === 'boss' ? unit : null)
    const getPos = enemy
      ? () => (enemy.hp > 0 ? enemy.p.clone().add(new V(0, 1.15, 0)) : null)
      : unit?.pos
        ? () => (unit.hp > 0 ? unit.pos.clone().add(new V(0, (unit.height || 2) * 0.55, 0)) : null)
        : null
    focusTarget = {
      point: point.clone(),
      getPos,
      enemy,
      unit: boss ? boss : unit,
      boss: !!boss,
      ttl: 4.5
    }
  }

  function hopNextSuit(playerSuitIdx) {
    if (!partyActive || !wingmen.length || !hooks.cloneSuit) return null
    const w = wingmen[hopIdx % wingmen.length]
    const nextIdx = w.idx
    const oldIdx = playerSuitIdx
    // Replace wingman's mesh with the suit the player just hopped out of!
    const swapMesh = hooks.cloneSuit(oldIdx)
    if (swapMesh) {
      swapMesh.rotation.order = 'YXZ'
      swapMesh.position.copy(w.pos)
      if (w.plumeMats) for (const m of w.plumeMats) m.dispose()
      const rig = attachWingmanJets(swapMesh, hooks.suitColor?.(oldIdx) || 0x45e8ff)
      root.remove(w.mesh)
      root.add(swapMesh)
      w.mesh = swapMesh
      w.jetGroup = rig.jets
      w.plumes = rig.plumes
      w.plumeMats = rig.mats
    }
    w.idx = oldIdx
    w.color = hooks.suitColor?.(oldIdx) || 0x38e8ff
    hopIdx = (hopIdx + 1) % wingmen.length
    spawnRing(w.pos, w.color, 0.6, 8.5, 0.45)
    return nextIdx
  }

  function nextHopInfo() {
    if (!partyActive || !wingmen.length) return null
    return wingmen[hopIdx % wingmen.length].idx
  }

  function spawnBeam(a, b, color, radius = 0.14, life = 0.28) {
    const dir = tmp.subVectors(b, a)
    const len = dir.length()
    if (len < 0.05) return
    const m = beamPool.pop() || new T.Mesh(boltGeo, addGlowMat(color, 0.96))
    m.material.color.set(color)
    m.material.opacity = 0.96
    m.visible = true
    m.position.copy(a).lerp(b, 0.5)
    m.scale.set(radius / 0.06, len, radius / 0.06)
    m.quaternion.setFromUnitVectors(up, dir.normalize())
    root.add(m)
    beams.push({ mesh: m, age: 0, life })
  }

  function spawnRing(pos, color, startR, endR, life = 0.45, orientDir = null) {
    const m = ringPool.pop() || new T.Mesh(ringGeo, addGlowMat(color, 0.9))
    m.material.color.set(color)
    m.material.opacity = 0.9
    m.visible = true
    m.position.copy(pos)
    if (orientDir) m.quaternion.setFromUnitVectors(up, tmp.copy(orientDir).normalize())
    else m.quaternion.identity()
    m.scale.setScalar(startR)
    root.add(m)
    rings.push({ mesh: m, age: 0, life, startR, endR })
  }

  function ensureLockEls(n) {
    if (!lockLayer) return
    while (lockEls.length < n) {
      const el = document.createElement('div')
      el.className = 'lock-box'
      el.innerHTML = '<i></i><span>LOCK</span>'
      lockLayer.appendChild(el)
      lockEls.push(el)
    }
    for (let i = 0; i < lockEls.length; i++) lockEls[i].hidden = i >= n
  }

  function clearPaint() {
    painting = false
    paintElapsed = 0
    lockedTargets.length = 0
    ensureLockEls(0)
  }

  function collectCandidates(camera, maxRange = 260) {
    const out = []
    const camPos = camera.position
    const fwd = camera.getWorldDirection(tmp2)

    // Street Patrol enemies
    const patrolList = hooks.getPatrolEnemies?.() || []
    for (const e of patrolList) {
      if (!e || e.hp <= 0 || !e.p) continue
      const tp = e.p.clone().add(new V(0, 1.2, 0))
      const delta = tp.clone().sub(camPos)
      const dist = delta.length()
      if (dist > maxRange || dist < 3) continue
      const dot = delta.divideScalar(dist).dot(fwd)
      if (dot < 0.72) continue
      out.push({
        key: e,
        enemy: e,
        unit: null,
        dist,
        dot,
        label: 'HOSTILE',
        getPos: () => (e.hp > 0 ? e.p.clone().add(new V(0, 1.2, 0)) : null)
      })
    }

    // Breach Protocol (Invasion) units & relays
    const boss = hooks.getBoss?.()
    if (boss?.active && boss.hp > 0) {
      const tp = boss.pos.clone().add(new V(0, 2.2, 0))
      const delta = tp.clone().sub(camPos)
      const dist = delta.length()
      if (dist <= maxRange + 140 && dist >= 3) {
        const dot = delta.divideScalar(dist).dot(fwd)
        if (dot >= 0.62) {
          out.push({
            key: boss, enemy: null, unit: boss, boss: true, dist, dot,
            label: 'IRONCLAD',
            getPos: () => (boss.active && boss.hp > 0 ? boss.pos.clone().add(new V(0, 2.2, 0)) : null)
          })
        }
      }
    }
    const inv = hooks.getInvasion?.()
    if (inv?.active) {
      for (const u of inv.units || []) {
        if (!u || u.hp <= 0 || !u.pos) continue
        const tp = u.pos.clone().add(new V(0, (u.height || 2) * 0.45, 0))
        const delta = tp.clone().sub(camPos)
        const dist = delta.length()
        if (dist > maxRange + 90 || dist < 4) continue
        const dot = delta.divideScalar(dist).dot(fwd)
        if (dot < 0.68) continue
        out.push({
          key: u,
          enemy: null,
          unit: u,
          dist,
          dot,
          label: (u.kind || 'DRONE').toUpperCase(),
          getPos: () => (u.hp > 0 ? u.pos.clone().add(new V(0, (u.height || 2) * 0.45, 0)) : null)
        })
      }
      for (const t of inv.towers || []) {
        if (!t || t.hp <= 0 || t.flight) continue
        const tp = t.pos.clone().add(new V(0, t.height * 0.62, 0))
        const delta = tp.clone().sub(camPos)
        const dist = delta.length()
        if (dist > maxRange + 140 || dist < 5) continue
        const dot = delta.divideScalar(dist).dot(fwd)
        if (dot < 0.66) continue
        out.push({
          key: t,
          enemy: null,
          unit: t,
          dist,
          dot,
          label: (t.core ? 'CORE' : t.name || 'RELAY').toUpperCase(),
          getPos: () => (t.hp > 0 ? t.pos.clone().add(new V(0, t.height * 0.62, 0)) : null)
        })
      }
    }

    out.sort((a, b) => (b.dot - a.dot) * 40 + (a.dist - b.dist) * 0.08)
    return out
  }

  function startPaint(kit) {
    if (missileCD > 0) return false
    if (!kit?.loadout?.s2) {
      hooks.notify?.((kit?.title || 'Armor') + ' · Missiles offline', 1.0)
      return false
    }
    painting = true
    paintElapsed = 0
    paintScanTick = 0
    lockedTargets.length = 0
    return true
  }

  function releasePaint(ctx) {
    if (!painting) return 'none'
    const held = paintElapsed
    const targets = lockedTargets.slice()
    clearPaint()
    if (held < 0.18 && targets.length === 0) return 'tap'

    const { kit, camera, origin, fwd, right } = ctx
    const maxCount = Math.max(4, Math.min(8, kit?.loadout?.s2Count || 6))
    const dmgScale = kit?.damage || 1
    missileCD = MISSILE_CD

    // If no hostiles locked, paint the reticle impact point so Free Flight feels awesome too!
    const fallbackHit = hooks.trace?.(camera.position, fwd, 360, 0, true)
    const fallbackPt = fallbackHit?.point ?? camera.position.clone().addScaledVector(fwd, 180)
    const launchList = targets.length ? targets : [{ getPos: null, pos: fallbackPt.clone(), label: 'MARK' }]
    markTarget(launchList[0].pos, launchList[0])

    const count = Math.min(maxCount, Math.max(launchList.length, targets.length ? Math.max(targets.length, 4) : 4))
    for (let i = 0; i < count; i++) {
      const slot = launchList[i % launchList.length]
      const side = i % 2 === 0 ? -1 : 1
      const spawn = origin.clone()
        .addScaledVector(right, side * (0.42 + (i % 3) * 0.12))
        .addScaledVector(up, 0.35 + Math.floor(i / 2) * 0.08)
      const launchDir = fwd.clone()
        .addScaledVector(right, side * (0.45 + Math.random() * 0.25))
        .addScaledVector(up, 0.42 + Math.random() * 0.25)
        .normalize()

      const mesh = new T.Mesh(missileGeo, missileMat)
      const glow = new T.Mesh(orbGeo, addGlowMat(kit?.color || 0xff9a38, 0.92))
      glow.scale.setScalar(0.18)
      glow.position.z = -0.28
      mesh.add(glow)
      mesh.position.copy(spawn)
      root.add(mesh)

      missiles.push({
        mesh,
        pos: spawn,
        vel: launchDir.multiplyScalar(42 + i * 2),
        target: slot,
        color: kit?.color || 0xff9a38,
        damage: 44 * dmgScale,
        age: 0,
        life: 4.0,
        trailTick: 0
      })
    }

    hooks.notify?.(`MICRO-MISSILES · ${count} LAUNCHED`, 1.4)
    hooks.voice?.('lock_fire', targets.length || count, { cooldown: 1.5, priority: 1, duration: 2.2 })
    hooks.sound?.('salvo')
    hooks.shake?.(0.12, 0.18)
    return 'painted'
  }

  function fireChargedRepulsor(ctx, chargePct) {
    const { kit, origin, end, normal, hit, fwd } = ctx
    const c = Math.max(0, Math.min(1, chargePct))
    const color = c >= 0.92 ? 0xffd27a : (kit?.color || 0x38e8ff)
    const dmgScale = kit?.damage || 1
    const dmg = (42 + c * 96) * dmgScale
    const rad = 3.2 + c * 6.8

    spawnBeam(origin, end, color, 0.13 + c * 0.28, 0.34 + c * 0.2)
    spawnBeam(origin, end, 0xffffff, 0.05 + c * 0.1, 0.24 + c * 0.12)
    spawnRing(origin, color, 0.35, 2.2 + c * 2.8, 0.34, fwd)
    spawnRing(end, color, 0.6, rad * 0.95, 0.45, normal || up)

    hooks.blast?.(end, rad, dmg, fwd, hit)
    hooks.shake?.(0.08 + c * 0.18, 0.15 + c * 0.35)
    hooks.sound?.(c >= 0.8 ? 'chest' : 'pulse')
    if (c >= 0.9) hooks.notify?.('OVERCHARGED REPULSOR', 1.1)
  }

  function summonHouseParty(playerSuit, pos, yaw) {
    if (partyActive) {
      hooks.notify?.(`House Party active (${Math.ceil(partyRemaining)}s)`, 1.1)
      return false
    }
    if (partyCD > 0) {
      hooks.notify?.(`House Party recharging (${partyCD.toFixed(1)}s)`, 1.1)
      return false
    }
    if (!hooks.cloneSuit) return false

    const picks = []
    for (const idx of PARTY_ORDER) {
      if (idx === playerSuit) continue
      picks.push(idx)
      if (picks.length === 3) break
    }

    const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw)
    const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw)
    const offsets = [
      new V(-2.8, 0.55, 3.6),
      new V(3.1, 0.85, 3.9),
      new V(0.3, 2.35, 6.2)
    ]

    for (let i = 0; i < picks.length; i++) {
      const idx = picks[i]
      const mesh = hooks.cloneSuit(idx)
      if (!mesh) continue
      mesh.rotation.order = 'YXZ'
      // Drop in from above and ahead so all 3 companion suits swoop right into the camera frame
      const spawn = new V(
        pos.x + rightX * offsets[i].x + fwdX * (offsets[i].z + 8),
        pos.y + 15 + i * 4,
        pos.z + rightZ * offsets[i].x + fwdZ * (offsets[i].z + 8)
      )
      mesh.position.copy(spawn)
      const suitCol = hooks.suitColor?.(idx) || 0x45e8ff
      const rig = attachWingmanJets(mesh, suitCol)
      root.add(mesh)

      wingmen.push({
        idx,
        mesh,
        jetGroup: rig.jets,
        plumes: rig.plumes,
        plumeMats: rig.mats,
        pos: spawn,
        vel: new V(0, -24, 0),
        offset: offsets[i],
        age: 0,
        fireTick: 0.9 + i * 0.35,
        color: suitCol
      })
    }

    partyActive = wingmen.length > 0
    if (!partyActive) return false
    partyRemaining = PARTY_LIFE
    partyCD = PARTY_CD
    spawnRing(pos.clone().add(new V(0, 1, 0)), 0xf0b849, 1.5, 18, 0.7)
    hooks.notify?.('HOUSE PARTY PROTOCOL · 3 SUITS INBOUND', 2.4)
    hooks.voice?.('house_party', null, { cooldown: 4, priority: 2, duration: 3.4 })
    hooks.cue?.('party')
    hooks.shake?.(0.18, 0.28)
    return true
  }

  function findWingmanTarget(origin) {
    const boss = hooks.getBoss?.()
    if (boss?.active && boss.hp > 0) {
      const d2 = origin.distanceToSquared(boss.pos)
      if (d2 < 320 * 320) return { point: boss.pos.clone().add(new V(0, 2.2, 0)), enemy: null, unit: boss, boss: true }
    }
    let best = null, bestD2 = 220 * 220
    const patrolList = hooks.getPatrolEnemies?.() || []
    for (const e of patrolList) {
      if (!e || e.hp <= 0) continue
      const d2 = origin.distanceToSquared(e.p)
      if (d2 < bestD2) {
        bestD2 = d2
        best = { point: e.p.clone().add(new V(0, 1.15, 0)), enemy: e, unit: null }
      }
    }
    const inv = hooks.getInvasion?.()
    if (inv?.active) {
      for (const u of inv.units || []) {
        if (!u || u.hp <= 0) continue
        const d2 = origin.distanceToSquared(u.pos)
        if (d2 < bestD2) {
          bestD2 = d2
          best = { point: u.pos.clone().add(new V(0, (u.height || 2) * 0.45, 0)), enemy: null, unit: u }
        }
      }
      if (!best) {
        for (const t of inv.towers || []) {
          if (!t || t.hp <= 0 || t.flight) continue
          const d2 = origin.distanceToSquared(t.pos)
          if (d2 < 320 * 320) {
            bestD2 = d2
            best = { point: t.pos.clone().add(new V(0, t.height * 0.65, 0)), enemy: null, unit: t }
          }
        }
      }
    }
    return best
  }

  function update(dt, ctx) {
    const { pos, yaw, camera, kit, activePlay } = ctx
    if (missileCD > 0) missileCD = Math.max(0, missileCD - dt)
    if (partyCD > 0) partyCD = Math.max(0, partyCD - dt)

    // Update House Party HUD button + [Y] Suit-Hop badge
    if (partyBtn) {
      partyBtn.classList.toggle('hot', partyActive)
      partyBtn.classList.toggle('cooling', !partyActive && partyCD > 0)
      const label = partyActive ? Math.ceil(partyRemaining) + 's' : (partyCD > 0 ? Math.ceil(partyCD) + 's' : '9')
      if (partyBtn.lastElementChild.textContent !== label) partyBtn.lastElementChild.textContent = label
    }
    if (hopBadge) {
      const nxt = nextHopInfo()
      hopBadge.hidden = nxt === null
      if (nxt !== null) {
        const mark = hooks.suitMark?.(nxt) || ('SUIT ' + (nxt + 1))
        hopBadge.textContent = `Y · HOP → ${mark}`
      }
    }
    if (focusTarget) {
      focusTarget.ttl -= dt
      if (focusTarget.ttl <= 0) focusTarget = null
      else if (focusTarget.getPos) {
        const p = focusTarget.getPos()
        if (p) focusTarget.point.copy(p)
        else focusTarget = null
      }
    }

    // 1. Multi-target paint scanning & screen projection
    if (painting && activePlay && camera) {
      paintElapsed += dt
      paintScanTick -= dt
      const maxLocks = Math.max(4, Math.min(8, kit?.loadout?.s2Count || 6))
      if (paintElapsed >= 0.14 && paintScanTick <= 0 && lockedTargets.length < maxLocks) {
        paintScanTick = 0.13
        const cands = collectCandidates(camera)
        const pick = cands.find(c => !lockedTargets.some(l => l.key === c.key)) || cands[0]
        if (pick) {
          lockedTargets.push(pick)
          hooks.cue?.('lock', lockedTargets.length)
        }
      }
      // Refresh lock positions & project onto viewport
      const w = innerWidth * 0.5, h = innerHeight * 0.5
      let visibleCount = 0
      for (let i = lockedTargets.length - 1; i >= 0; i--) {
        const lt = lockedTargets[i]
        const wp = lt.getPos ? lt.getPos() : lt.pos
        if (!wp) { lockedTargets.splice(i, 1); continue }
        lt.pos = wp
      }
      ensureLockEls(lockedTargets.length)
      for (let i = 0; i < lockedTargets.length; i++) {
        const el = lockEls[i]
        if (!el) continue
        proj.copy(lockedTargets[i].pos).project(camera)
        if (proj.z > 1 || !Number.isFinite(proj.x + proj.y)) { el.hidden = true; continue }
        el.hidden = false
        el.style.left = (w + proj.x * w) + 'px'
        el.style.top = (h - proj.y * h) + 'px'
        const dist = Math.round(camera.position.distanceTo(lockedTargets[i].pos))
        el.lastElementChild.textContent = `${lockedTargets[i].label} · ${dist}M`
        visibleCount++
      }
      void visibleCount
    } else if (lockEls.length) {
      ensureLockEls(0)
    }

    // 2. Update homing micro-missiles
    for (let i = missiles.length - 1; i >= 0; i--) {
      const m = missiles[i]
      m.age += dt
      const goal = m.target?.getPos?.() || m.target?.pos
      if (goal) {
        const desired = tmp.subVectors(goal, m.pos)
        const dist = desired.length()
        if (dist < 2.2) {
          hooks.blast?.(goal, 6.2, m.damage, desired.normalize(), null)
          spawnRing(goal, m.color, 0.5, 6.8, 0.42)
          hooks.sound?.('impact')
          root.remove(m.mesh)
          missiles.splice(i, 1)
          continue
        }
        desired.divideScalar(dist).multiplyScalar(118)
        m.vel.lerp(desired, 1 - Math.exp(-dt * (m.age < 0.25 ? 2.5 : 8.5)))
      }
      const step = m.vel.length() * dt
      const dir = tmp2.copy(m.vel).normalize()
      const hit = hooks.trace?.(m.pos, dir, step + 0.35, 0.22, true)
      if (hit || m.age >= m.life) {
        const pt = hit?.point ?? m.pos
        hooks.blast?.(pt, 6.2, m.damage, dir, hit)
        spawnRing(pt, m.color, 0.5, 6.8, 0.42, hit?.normal)
        hooks.sound?.('impact')
        root.remove(m.mesh)
        missiles.splice(i, 1)
        continue
      }
      const prev = tmp3.copy(m.pos)
      m.pos.addScaledVector(m.vel, dt)
      m.mesh.position.copy(m.pos)
      m.mesh.lookAt(m.pos.x + m.vel.x, m.pos.y + m.vel.y, m.pos.z + m.vel.z)
      m.trailTick -= dt
      if (m.trailTick <= 0) {
        m.trailTick = 0.035
        spawnBeam(prev, m.pos, 0xffaa44, 0.08, 0.24)
      }
    }

    // 3. Update House Party wingman suits
    if (partyActive) {
      partyRemaining -= dt
      const exiting = partyRemaining <= 0
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw)
      const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw)

      for (let i = wingmen.length - 1; i >= 0; i--) {
        const w = wingmen[i]
        w.age += dt
        if (w.plumeMats) {
          for (const pm of w.plumeMats) pm.uniforms.uTime.value = w.age
        }
        if (w.plumes) {
          const thr = exiting ? 1.55 : (0.9 + 0.16 * Math.sin(w.age * 36 + i * 2.1))
          for (const pl of w.plumes) pl.scale.set(1, thr, 1)
        }
        if (exiting) {
          w.vel.y += 95 * dt
          w.pos.addScaledVector(w.vel, dt)
          w.mesh.position.copy(w.pos)
          w.mesh.rotation.x = -0.35
          if (w.age > PARTY_LIFE + 2.4) {
            if (w.plumeMats) for (const pm of w.plumeMats) pm.dispose()
            root.remove(w.mesh)
            wingmen.splice(i, 1)
          }
          continue
        }
        const bob = Math.sin(w.age * 2.8 + i * 2.1) * 0.65
        // Prioritize whatever YOU are shooting or locking, else nearest hostile!
        const foe = focusTarget
          ? { point: focusTarget.point, enemy: focusTarget.enemy, unit: focusTarget.unit, boss: focusTarget.boss }
          : findWingmanTarget(w.pos)
        // Dynamic flanking: shift slightly forward & wide when engaging a target
        const engageFwd = foe ? 2.6 : 0
        const engageSide = foe ? (i === 0 ? -1.4 : i === 1 ? 1.4 : 0) : 0
        const target = tmp.set(
          pos.x + rightX * (w.offset.x + engageSide) + fwdX * (w.offset.z + engageFwd),
          pos.y + w.offset.y + bob,
          pos.z + rightZ * (w.offset.x + engageSide) + fwdZ * (w.offset.z + engageFwd)
        )
        const pull = tmp2.subVectors(target, w.pos).multiplyScalar(6.5)
        w.vel.lerp(pull, 1 - Math.exp(-dt * 4.5))
        if (w.vel.lengthSq() > 140 * 140) w.vel.setLength(140)
        w.pos.addScaledVector(w.vel, dt)
        w.mesh.position.copy(w.pos)

        // Synchronized focus-fire at YOUR target or nearest hostile!
        if (foe) {
          const aimYaw = Math.atan2(foe.point.x - w.pos.x, foe.point.z - w.pos.z)
          w.mesh.rotation.y = aimYaw + Math.PI
          w.fireTick -= dt
          if (w.fireTick <= 0) {
            w.fireTick = focusTarget ? (0.48 + Math.random() * 0.25) : (0.85 + Math.random() * 0.4)
            const muzzle = tmp3.copy(w.pos).add(new V(0, 1.1, 0))
            spawnBeam(muzzle, foe.point, w.color, 0.16, 0.26)
            spawnRing(foe.point, w.color, 0.35, 3.4, 0.32)
            const shotDir = foe.point.clone().sub(muzzle).normalize()
            hooks.blast?.(foe.point, 4.2, 36, shotDir, { enemy: foe.enemy, unit: foe.unit, boss: foe.boss })
            hooks.sound?.('pulse')
          }
        } else {
          w.mesh.rotation.y = yaw
        }
        w.mesh.rotation.x = Math.min(0.45, Math.max(-0.45, -w.vel.y * 0.015))
      }

      if (exiting && wingmen.length === 0) {
        partyActive = false
        partyRemaining = 0
        hooks.voice?.('house_party_end', null, { cooldown: 3, priority: 0, duration: 2.2 })
      }
    }

    // 4. Fade additive beams & rings (pooled — zero Material churn!)
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i]
      b.age += dt
      const t = b.age / b.life
      if (t >= 1) {
        b.mesh.visible = false
        root.remove(b.mesh)
        if (beamPool.length < 96) beamPool.push(b.mesh)
        else b.mesh.material.dispose()
        beams.splice(i, 1)
      } else {
        b.mesh.material.opacity = (1 - t) * 0.94
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      r.age += dt
      const t = r.age / r.life
      if (t >= 1) {
        r.mesh.visible = false
        root.remove(r.mesh)
        if (ringPool.length < 32) ringPool.push(r.mesh)
        else r.mesh.material.dispose()
        rings.splice(i, 1)
      } else {
        const s = T.MathUtils.lerp(r.startR, r.endR, 1 - (1 - t) * (1 - t))
        r.mesh.scale.setScalar(s)
        r.mesh.material.opacity = (1 - t) * 0.9
      }
    }
  }

  function reset() {
    clearPaint()
    while (missiles.length) root.remove(missiles.pop().mesh)
    while (wingmen.length) {
      const w = wingmen.pop()
      if (w.plumeMats) for (const pm of w.plumeMats) pm.dispose()
      root.remove(w.mesh)
    }
    while (beams.length) {
      const b = beams.pop(); b.mesh.visible = false; root.remove(b.mesh)
      if (beamPool.length < 96) beamPool.push(b.mesh); else b.mesh.material.dispose()
    }
    while (rings.length) {
      const r = rings.pop(); r.mesh.visible = false; root.remove(r.mesh)
      if (ringPool.length < 32) ringPool.push(r.mesh); else r.mesh.material.dispose()
    }
    missileCD = partyCD = partyRemaining = hopIdx = 0
    focusTarget = null
    partyActive = false
    if (hopBadge) hopBadge.hidden = true
  }

  return {
    startPaint,
    releasePaint,
    clearPaint,
    fireChargedRepulsor,
    summonHouseParty,
    markTarget,
    hopNextSuit,
    nextHopInfo,
    update,
    reset,
    get painting() { return painting && paintElapsed >= 0.14 },
    get lockCount() { return lockedTargets.length },
    get partyActive() { return partyActive },
    get missileCooldown() { return missileCD },
    get partyCooldown() { return partyCD }
  }
}
