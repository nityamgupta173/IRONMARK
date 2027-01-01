import * as T from 'three'

// Diegetic Suit Wear & Environmental VFX (zero-churn pooled materials & vectors!):
//  - Mark II frost crystal aura & drifting ice mist above 140 m (driven by icing 0..1)
//  - Electrical arc sparks & smoke wisps when Armor Integrity drops below 50%
//  - Flickering red/amber Arc Reactor emergency light below 30% HP
//  - Subtle tinted rim glow reflecting active Reactor Power Triangle mode

export function createSuitFx(scene, hero) {
  const root = new T.Group()
  root.name = 'Suit Wear FX'
  scene.add(root)

  const frostMat = new T.MeshBasicMaterial({
    color: 0xc2f2ff, transparent: true, opacity: 0,
    wireframe: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
  })
  const frostShell = new T.Mesh(new T.IcosahedronGeometry(0.95, 1), frostMat)
  frostShell.scale.set(0.68, 1.15, 0.56)
  frostShell.visible = false
  root.add(frostShell)

  const mistMat = new T.MeshBasicMaterial({
    color: 0x8de2ff, transparent: true, opacity: 0,
    depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide
  })
  const mistGeo = new T.IcosahedronGeometry(0.11, 0)
  const sparkGeo = new T.OctahedronGeometry(0.06, 0)
  const smokeGeo = new T.SphereGeometry(0.18, 6, 5)
  const smokeMatBase = new T.MeshBasicMaterial({ color: 0x1a1e24, transparent: true, opacity: 0.42, depthWrite: false })

  const auraLight = new T.PointLight(0x38e8ff, 0, 5.5)
  root.add(auraLight)

  // Pre-allocated particle pools (zero Mesh/Material/Vector3 churn per frame!)
  const pool = []
  const makePool = (geo, mat, count, kind) => {
    const arr = []
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(geo, kind === 'spark' ? new T.MeshBasicMaterial({
        color: i % 2 ? 0xffdf7a : 0xff7838, transparent: true, opacity: 0.95,
        depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
      }) : mat)
      m.visible = false
      root.add(m)
      arr.push({ mesh: m, vel: new T.Vector3(), age: 0, life: 0, scale0: 1, scale1: 0.1, kind, active: false })
    }
    return arr
  }
  const mistPool = makePool(mistGeo, mistMat, 16, 'mist')
  const sparkPool = makePool(sparkGeo, null, 18, 'spark')
  const smokePool = makePool(smokeGeo, smokeMatBase, 14, 'smoke')
  const allPools = [mistPool, sparkPool, smokePool]
  let mistIdx = 0, sparkIdx = 0, smokeIdx = 0

  function emit(arr, idx, px, py, pz, vx, vy, vz, life, scale0, scale1) {
    const pt = arr[idx % arr.length]
    pt.active = true
    pt.age = 0
    pt.life = life
    pt.scale0 = scale0
    pt.scale1 = scale1
    pt.vel.set(vx, vy, vz)
    pt.mesh.position.set(px, py, pz)
    pt.mesh.scale.setScalar(scale0)
    pt.mesh.visible = true
    if (pt.kind === 'spark') pt.mesh.material.opacity = 0.95
    if (!pool.includes(pt)) pool.push(pt)
  }

  let sparkTick = 0, smokeTick = 0, frostTick = 0

  function update(dt, state) {
    const { pos, hp, icing, powerColor, visible, time } = state
    frostShell.position.set(pos.x, pos.y + 0.96, pos.z)
    auraLight.position.set(pos.x, pos.y + 1.15, pos.z)

    const ice = Math.max(0, Math.min(1, icing || 0))
    frostShell.visible = visible && ice > 0.12
    if (frostShell.visible) {
      frostMat.opacity = Math.min(0.42, (ice - 0.12) * 0.52)
      frostShell.rotation.y = time * 0.35
      frostTick -= dt
      if (frostTick <= 0) {
        frostTick = 0.09
        mistMat.opacity = Math.min(0.62, ice * 0.68)
        emit(
          mistPool, mistIdx++,
          pos.x + (Math.random() - 0.5) * 1.1, pos.y + 0.6 + Math.random() * 1.2, pos.z + (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * 0.8, -1.6 - Math.random() * 1.2, (Math.random() - 0.5) * 0.8,
          0.55, 0.7, 0.08
        )
      }
    }

    if (hp <= 30 && visible) {
      const flick = Math.sin(time * 34) * Math.sin(time * 13) > -0.1
      auraLight.color.setHex(flick ? 0xff4028 : 0x551208)
      auraLight.intensity = flick ? 2.4 : 0.35
    } else if (visible && powerColor) {
      auraLight.color.set(powerColor)
      auraLight.intensity = powerColor === '#38e8ff' ? 0 : 1.35
    } else {
      auraLight.intensity = 0
    }

    if (visible && hp < 55 && hp > 0) {
      const sev = (55 - hp) / 55
      sparkTick -= dt
      if (sparkTick <= 0) {
        sparkTick = Math.max(0.08, 0.42 - sev * 0.32)
        emit(
          sparkPool, sparkIdx++,
          pos.x + (Math.random() - 0.5) * 0.75, pos.y + 0.85 + Math.random() * 0.65, pos.z + (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 4.5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4.5,
          0.28 + Math.random() * 0.16, 1.0, 0.1
        )
      }
      smokeTick -= dt
      if (smokeTick <= 0 && hp < 42) {
        smokeTick = 0.16
        emit(
          smokePool, smokeIdx++,
          pos.x + (Math.random() - 0.5) * 0.55, pos.y + 1.0 + Math.random() * 0.45, pos.z + (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.6, 1.8 + Math.random() * 1.1, (Math.random() - 0.5) * 0.6,
          0.85, 0.55, 1.8
        )
      }
    }

    for (let i = pool.length - 1; i >= 0; i--) {
      const pt = pool[i]
      pt.age += dt
      const t = pt.age / pt.life
      if (t >= 1) {
        pt.active = false
        pt.mesh.visible = false
        pool.splice(i, 1)
      } else {
        pt.mesh.position.addScaledVector(pt.vel, dt)
        if (pt.kind === 'spark') {
          pt.vel.y -= 9.5 * dt
          pt.mesh.material.opacity = 1 - t
        }
        pt.mesh.scale.setScalar(pt.scale0 + (pt.scale1 - pt.scale0) * t)
      }
    }
  }

  function reset() {
    frostShell.visible = false
    auraLight.intensity = 0
    for (const arr of allPools) for (const pt of arr) { pt.active = false; pt.mesh.visible = false }
    pool.length = 0
    void hero
  }

  return { update, reset }
}
