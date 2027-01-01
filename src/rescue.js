import * as T from 'three'

// Heroic Rescue Encounter ([F6] / Rescue pill):
//  - Damaged Stark Transport Pod descending on failing thrusters (fly within 11 m to stabilize!)
//  - 3 stranded rooftop/skyline beacons (fly within 9 m to airlift/secure!)
// Awards a full reactor overcharge & repair on completion.

const V = T.Vector3
const up = new V(0, 1, 0)
const tmp = new V()

export function createRescue(scene, hooks = {}) {
  const root = new T.Group()
  root.name = 'Heroic Rescue Event'
  scene.add(root)

  const podGroup = new T.Group()
  const hull = new T.Mesh(new T.CylinderGeometry(1.55, 2.0, 4.4, 12), new T.MeshStandardMaterial({ color: 0xe6ebf0, metalness: 0.65, roughness: 0.3 }))
  const stripe = new T.Mesh(new T.CylinderGeometry(1.78, 1.88, 0.55, 12), new T.MeshBasicMaterial({ color: 0xff9a28 }))
  const flare = new T.Mesh(new T.TorusGeometry(2.6, 0.14, 8, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }))
  const beamPillar = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 120, 8, 1, true), new T.MeshBasicMaterial({ color: 0xffaa38, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }))
  beamPillar.position.y = 60
  podGroup.add(hull, stripe, flare, beamPillar)
  podGroup.visible = false
  root.add(podGroup)

  const tetherMat = new T.MeshBasicMaterial({ color: 0x45f2ff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false })
  const tetherMesh = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1, 6, 1, true), tetherMat)
  tetherMesh.visible = false
  root.add(tetherMesh)

  const padGeo = new T.TorusGeometry(2.4, 0.16, 8, 28).rotateX(Math.PI / 2)
  const colGeo = new T.CylinderGeometry(0.32, 0.32, 75, 8, 1, true)
  const civMeshes = []

  const hudEl = typeof document !== 'undefined' ? document.getElementById('rescueHud') : null
  const hudTitle = hudEl?.querySelector('.res-title')
  const hudBar = hudEl?.querySelector('.res-fill')
  const hudDist = hudEl?.querySelector('.res-dist')

  let active = false, podSaved = false, podProgress = 0, podPos = new V(), age = 0
  let civs = [] // { mesh, pos, saved }
  let savedTotal = 0

  function start(playerPos, yaw) {
    reset()
    active = true
    podSaved = false
    podProgress = 0
    age = 0
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw)
    const rx = Math.cos(yaw), rz = -Math.sin(yaw)

    podPos.set(playerPos.x + fx * 115, Math.max(92, playerPos.y + 38), playerPos.z + fz * 115)
    podGroup.position.copy(podPos)
    podGroup.visible = true

    const spots = [
      [rx * 64 + fx * 75, 42],
      [-rx * 58 + fx * 155, 58],
      [fx * 205, 48]
    ]
    for (const [ox, ozOff] of spots) {
      const p = new V(playerPos.x + ox, Math.max(24, ozOff + 14), playerPos.z + fz * Math.max(55, Math.abs(ox) * 0.6))
      p.y = Math.max(p.y, (hooks.ground?.(p.x, p.z) ?? 0) + 18)
      const g = new T.Group()
      const ring = new T.Mesh(padGeo, new T.MeshBasicMaterial({ color: 0x3ef5a8, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }))
      const col = new T.Mesh(colGeo, new T.MeshBasicMaterial({ color: 0x3ef5a8, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }))
      col.position.y = 37
      const beacon = new T.Mesh(new T.OctahedronGeometry(0.9, 1), new T.MeshBasicMaterial({ color: 0x9effd5, toneMapped: false }))
      beacon.position.y = 2.0
      g.add(ring, col, beacon)
      g.position.copy(p)
      root.add(g)
      civMeshes.push(g)
      civs.push({ mesh: g, pos: p, saved: false, ring })
    }

    if (hudEl) hudEl.hidden = false
    hooks.notify?.('RESCUE ALERT · STABILIZE POD + 3 BEACONS', 2.8)
    hooks.speak?.('Emergency beacon active. Failing transport pod detected ahead. Three civilians await evacuation.')
    hooks.sound?.('chirp')
  }

  function update(dt, playerPos) {
    if (!active) return
    age += dt

    // Update falling transport pod
    if (!podSaved) {
      const dist = playerPos.distanceTo(podPos)
      flare.rotation.z = age * 2.5
      flare.scale.setScalar(1 + 0.14 * Math.sin(age * 6))
      if (dist <= 13.5) {
        // Player stabilizes pod with repulsor tether beam!
        podProgress = Math.min(1, podProgress + dt * 0.36)
        const d = tmp.subVectors(podPos, playerPos)
        tetherMesh.visible = true
        tetherMesh.position.copy(playerPos).lerp(podPos, 0.5)
        tetherMesh.scale.set(1, Math.max(0.2, d.length()), 1)
        tetherMesh.quaternion.setFromUnitVectors(up, d.normalize())
        podPos.y -= 1.2 * dt // gentle arrest!
        if (podProgress >= 1) {
          podSaved = true
          savedTotal++
          tetherMesh.visible = false
          podGroup.visible = false
          hooks.sound?.('party')
          hooks.notify?.('TRANSPORT POD STABILIZED!', 2.2)
          hooks.speak?.('Transport pod secured. Thrusters stabilized.')
        }
      } else {
        tetherMesh.visible = false
        // Slow dramatic sink with emergency floor clamp so players can always save it
        podPos.y = Math.max((hooks.ground?.(podPos.x, podPos.z) ?? 0) + 18, podPos.y - 2.4 * dt)
      }
      podGroup.position.copy(podPos)
      podGroup.rotation.z = Math.sin(age * 3.1) * (1 - podProgress) * 0.22
    } else {
      tetherMesh.visible = false
    }

    // Update 3 stranded civilian distress beacons
    let rem = 0
    let nearest = podSaved ? Infinity : playerPos.distanceTo(podPos)
    for (const c of civs) {
      if (c.saved) continue
      rem++
      c.ring.scale.setScalar(1 + 0.18 * Math.sin(age * 5 + c.pos.x))
      const d = playerPos.distanceTo(c.pos)
      if (d < nearest) nearest = d
      if (d <= 10.5) {
        c.saved = true
        savedTotal++
        c.mesh.visible = false
        hooks.sound?.('lock')
        hooks.notify?.(`CIVILIAN AIRLIFTED · ${rem - 1} LEFT`, 1.8)
        if (rem - 1 > 0) hooks.speak?.(`Civilian secured. ${rem - 1} remaining.`)
      }
    }

    if (hudEl) {
      const done = (podSaved ? 1 : 0) + (civs.length - rem)
      const total = 1 + civs.length
      if (hudTitle) hudTitle.textContent = podSaved ? `RESCUE · ${rem} BEACON${rem === 1 ? '' : 'S'}` : `STABILIZE POD · ${Math.round(podProgress * 100)}%`
      if (hudBar) hudBar.style.transform = `scaleX(${podSaved ? done / total : Math.max(podProgress, done / total)})`
      if (hudDist) hudDist.textContent = Math.round(nearest) + ' M'
    }

    if (podSaved && rem === 0) {
      active = false
      if (hudEl) hudEl.hidden = true
      hooks.heal?.(1)
      hooks.sound?.('party')
      hooks.notify?.(`RESCUE COMPLETE · ${savedTotal} SAVED`, 3.2)
      hooks.speak?.('All civilians evacuated safely. Nice save, sir.')
    }
  }

  function reset() {
    active = false
    podSaved = false
    podProgress = 0
    podGroup.visible = false
    tetherMesh.visible = false
    if (hudEl) hudEl.hidden = true
    while (civMeshes.length) root.remove(civMeshes.pop())
    civs = []
  }

  return {
    start, update, reset,
    get active() { return active },
    get savedTotal() { return savedTotal }
  }
}
