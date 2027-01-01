import {
  makeBuilder, assemblyOffset, sin, cos, PI, max,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Helper: thin curved contoured armor shell spanning angles a0..a1 around Y axis.
// surf() normal = dc x dr; ascending Y & descending angle faces outward.
function buildPanelArc(b, cIdx, yRows, rxFn, rzFn, a0, a1, segs, cx = 0, cz = 0, thick = 0, edgeC = BRASS, backC = DARK) {
  const outer = [], inner = []
  for (let ri = 0; ri < yRows.length; ri++) {
    const t = ri / max(1, yRows.length - 1)
    const y = yRows[ri]
    const rO = [], rI = []
    for (let ci = 0; ci <= segs; ci++) {
      const u = ci / segs
      const a = a1 + (a0 - a1) * u
      const rx = rxFn(t, u), rz = rzFn(t, u)
      rO.push([cx + cos(a) * rx, y, cz + sin(a) * rz])
      if (thick > 0) rI.push([cx + cos(a) * max(4, rx - thick), y, cz + sin(a) * max(4, rz - thick)])
    }
    outer.push(rO)
    if (thick > 0) inner.push(rI)
  }
  b.surf(cIdx, outer, false, false)
  if (thick > 0) {
    const R = yRows.length - 1
    b.surf(backC, inner, false, true)
    b.surf(edgeC, [outer[R], inner[R]], false, false)
    b.surf(edgeC, [inner[0], outer[0]], false, false)
    b.surf(edgeC, outer.map((r, i) => [inner[i][0], r[0]]), false, false)
    b.surf(edgeC, outer.map((r, i) => [r[segs], inner[i][segs]]), false, false)
  }
}

// Bespoke MCU Mark III (2008 Iron Man — Gold-Titanium Alloy, Hot-Rod Red & Gold Classic!)
// Features: circular Arc Reactor, gold temple/ear trim, shoulder-mounted Gulmira micro-gun pods,
// deployable hip countermeasure flare dispensers, right forearm anti-tank missile bay,
// left forearm retractable shield fairing, red codpiece/belt framing, articulated dorsal & calf flaps.
// Base Titan provides the sculpted gold faceplate, cyan eye slits, and gold thighs/biceps.
function buildMark3(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // ── 1. CLASSIC MARK III CIRCULAR ARC REACTOR ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.polyDisc(DARK, 0, 0, -2, 82, 28, 0)
  rt.lathe(DARK, 0, 0, 0, [
    [0, 88, DARK], [-11, 86, BRASS], [-21, 81, EDGE], [-30, 74, GOLD], [-34, 62, DARK]
  ], 32, 0, true, false)
  rt.torus(EDGE, 0, 0, -29, 71, 7.5, 32, 9, 0)
  rt.torus(GOLD, 0, 0, -23, 81, 4.2, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -28.5, 55, 28, 0)
  rt.torus(CORE, 0, 0, -30.5, 33, 2.5, 24, 6, 0)
  rt.polyDisc(CORE, 0, 0, -31.5, 27, 24, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    rt.rod(DARK, [cos(a) * 28, sin(a) * 28, -32.2], [cos(a) * 65, sin(a) * 65, -32.2], 3.1, 2.6, 6)
    rt.cyl(BRASS, cos(a) * 71, sin(a) * 71, -33.2, 2.2, 2.2, 4, 5, 0)
  }
  rt.done()

  // ── 2. HELMET HARDWARE (hugs Titan's sculpted red crown + gold faceplate without occluding eyes!) ──
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  // Sleek classic red/gold cranial ridge & rear seam cap
  hd.rbox(SHELL, 0, 232, 30, 26, 12, 128, 4, BRASS, -0.18, 0, 0, DARK)
  hd.rbox(GOLD, 0, 236, 26, 12, 8, 94, 2, BRASS, -0.18, 0, 0, DARK)
  buildPanelArc(
    hd, SHELL,
    [104, 146, 192],
    (t) => 94 - t * 14,
    (t) => 112 - t * 18,
    PI * 0.22, PI * 0.78, 8, 0, -4, 7, BRASS, DARK
  )
  for (const s of [-1, 1]) {
    // Stepped circular gold/dark ear hinge hub
    hd.lathe(DARK, s * 91, 120, 4, [
      [0, 25, DARK], [s * 7, 23, BRASS], [s * 13, 19, GOLD], [s * 16, 12, EDGE]
    ], 22, 1, false, true, DARK)
    hd.torus(BRASS, s * 101, 120, 4, 19, 3.0, 20, 6, 1)
    // Jaw cheek vent edge bevel flanking faceplate
    hd.rbox(BRASS, s * 84, 142, -20, 8, 12, 46, 2, GOLD, 0, -s * 0.18, 0, DARK)
    hd.rbox(DARK, s * 80, 74, -46, 8, 18, 34, 2, BRASS, 0.14, -s * 0.24, 0, DARK)
  }
  hd.done()

  // ── 3. TORSO: Gold-Titanium Collar, Pectoral Framing, Spine Rail & Shoulder Micro-Gun Pods ──
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Classic Mark III collar ring & gold neck trim
  tr.torus(GOLD, 0, 504, -6, 114, 7.2, 28, 7, 2, 0.14, PI - 0.28)
  tr.torus(DARK, 0, 496, -8, 120, 4.8, 28, 6, 2, 0.2, PI - 0.4)
  // Upper sternum red bevel panel
  tr.rbox(SHELL, 0, 474, -162, 110, 40, 18, 5, GOLD, -0.32, 0, 0, DARK)
  // Central dorsal armored vertebra spine rail (aligns cleanly with Titan rear spine at z=225)
  tr.rbox(DARK, 0, 314, 166, 54, 326, 26, 6, BRASS, -0.04, 0, 0, DARK)
  for (let i = 0; i < 6; i++) {
    const ry = 180 + i * 48
    tr.rbox(i % 2 ? SHELL : BRASS, 0, ry, 178, 44, 26, 12, 3, GOLD, -0.04, 0, 0, DARK)
  }
  // Upper circular dorsal service hatch bezel (cleanly covers Titan diamond rear aperture at z=215)
  tr.lathe(DARK, 0, 491, 206, [[0, 62, DARK], [16, 56, BRASS], [32, 46, SHELL], [38, 36, DARK]], 24, 0, true, true, DARK)
  tr.torus(GOLD, 0, 491, 238, 44, 5.2, 24, 6, 0)
  tr.polyDisc(LIGHT, 0, 491, 236, 28, 18, 0)
  tr.polyDisc(CORE, 0, 491, 239, 15, 14, 0)

  for (const s of [-1, 1]) {
    // Swept gold-titanium clavicle straps & lower pectoral framing bevels
    tr.rod(GOLD, [s * 68, 468, -154], [s * 160, 494, -84], 8.0, 6.5, 8)
    tr.rod(BRASS, [s * 74, 456, -158], [s * 158, 482, -88], 4.2, 3.6, 6)
    // Oblique abdominal side armor accent framing red chest -> gold waist
    for (let i = 0; i < 3; i++) {
      const y = 266 - i * 48
      tr.rbox(i === 1 ? SHELL : GOLD, s * 102, y, -142 + i * 8, 66, 24, 14, 4, BRASS, 0.08, -s * 0.42, s * 0.22, DARK)
    }
    // Lower back scapula mounting brackets for dorsal flaps
    tr.rbox(DARK, s * 106, 412, 170, 48, 86, 28, 5, BRASS, 0.08, s * 0.24, 0, DARK)
  }
  tr.done()

  // Iconic Gulmira SHOULDER-MOUNTED MICRO-GUN / MISSILE PODS (deploy slightly on weapon fire!)
  for (const s of [-1, 1]) {
    const pod = makeBuilder(kit, spine, s, [132, 520, -68], (m, _side, k, st) => {
      assemblyOffset(m, s, [132, 520, -68], st.assembly, 1.32, 0.1, 0.08, -0.06)
      m.position.y += 0.018 * k.hit
      m.rotation.x = -0.08 - 0.16 * k.hit
    })
    pod.rbox(DARK, 0, 0, 0, 50, 32, 74, 6, EDGE, 0, 0, 0, DARK)
    pod.rbox(SHELL, 0, 18, 6, 48, 8, 62, 2, GOLD, -0.22 - 0.08, 0, 0, DARK) // raised armored bay cover
    // Triple micro-gun / smart-dart barrel clusters + laser rangefinder lens
    for (let i = -1; i <= 1; i++) {
      pod.cyl(EDGE, i * 12, 2, -38, 4.8, 4.2, 22, 8, 0)
      pod.cyl(GOLD, i * 12, 2, -48, 5.2, 5.2, 5, 8, 0)
    }
    pod.cyl(LIGHT, 0, -10, -39, 4.2, 4.2, 5, 8, 0)
    pod.done()
  }

  // ── 4. HIP / PELVIS: Hot-Rod Red Codpiece/Belt + Deployable Side Flare Countermeasure Pods! ──
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  // Hot-rod RED sculpted front codpiece & rear belt plate contrasting the gold base hip zone
  hp.rbox(SHELL, 0, -18, -148, 92, 118, 36, 10, BRASS, 0.16, 0, 0, DARK)
  hp.rbox(ACCENT, 0, 44, -150, 126, 30, 26, 6, GOLD, 0.1, 0, 0, DARK)
  hp.rbox(SHELL, 0, 22, 152, 182, 76, 32, 9, BRASS, -0.1, 0, 0, DARK)
  for (const s of [-1, 1]) {
    // Classic red waist belt trim bar
    hp.rbox(SHELL, s * 108, 62, -118, 86, 26, 20, 5, GOLD, 0.08, -s * 0.42, s * 0.14, DARK)
    // ICONIC MARK III SIDE HIP FLARE COUNTERMEASURE DISPENSER POD (F-22 dogfight!)
    hp.rbox(DARK, s * 172, 24, -10, 32, 76, 118, 7, BRASS, 0, 0, s * 0.16, DARK)
    hp.rbox(GOLD, s * 188, 56, -10, 10, 22, 108, 3, BRASS, 0, 0, s * 0.34, DARK) // hinged flare lid tilted open
    // 6 recessed brass thermal flare tubes (2 rows of 3)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const fy = 4 + r * 26
        const fz = -40 + c * 30
        hp.cyl(BRASS, s * 186, fy, fz, 8.2, 7.6, 12, 10, 1)
        hp.cyl(VENT, s * 192, fy, fz, 5.2, 5.2, 4, 8, 1)
      }
    }
  }
  hp.done()

  // ── 5. LIMBS: Red/Gold Pauldrons, Tank Missile Bay, Shield Fairing, Calf Flaps & Boots ──
  for (const limb of limbs) {
    const s = limb.s

    // Contoured hot-rod RED & GOLD trimmed shoulder pauldron
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    sh.torus(BRASS, 100, -16, 0, 52, 6.2, 24, 8, 1)
    sh.torus(GOLD, 96, 6, 0, 54, 4.0, 22, 6, 1, -0.6, PI * 0.68)
    sh.lathe(SHELL, 108, -16, 0, [[0, 32, DARK], [7, 29, GOLD], [12, 21, DARK]], 20, 1, false, true, BRASS)
    sh.rbox(SHELL, 76, 48, 0, 42, 16, 98, 5, GOLD, 0, 0, -0.58, DARK)
    sh.done()

    // Upper Arm (gold base zone + dark elbow hinge discs & trim band)
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.torus(BRASS, 16, -172, 0, 73, 4.8, 20, 6, 2)
    ba.cyl(DARK, 68, -310, 0, 16, 14, 14, 12, 1)
    ba.cyl(GOLD, 76, -310, 0, 8, 8, 6, 10, 1)
    ba.done()

    // Forearm: Right (s<0) = Gulmira Anti-Tank Missile Bay; Left (s>0) = Retractable Shield Fairing!
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    buildPanelArc(
      el, SHELL,
      [-74, -8, 66],
      (t) => 78 + t * 5,
      (t) => 72 + t * 5,
      -PI * 0.34, PI * 0.34, 8, 8, 0, 9, GOLD, DARK
    )
    el.torus(BRASS, 4, -84, 0, 66, 5.2, 22, 6, 2)
    el.rbox(GOLD, 86, -4, 0, 12, 118, 24, 3, BRASS, 0, 0, 0, DARK)
    if (s < 0) {
      // Right forearm (s < 0): hinged anti-tank micro-missile launcher bay w/ exposed warhead!
      el.rbox(DARK, 94, 4, -22, 22, 92, 34, 4, EDGE, 0, 0, 0, DARK)
      el.rbox(SHELL, 106, 16, -22, 10, 74, 30, 2, GOLD, 0, 0, 0.18, DARK) // raised cover flap
      el.cyl(EDGE, 98, -32, -22, 7.5, 6.5, 58, 10, 2) // missile body
      el.lathe(ACCENT, 98, -68, -22, [[-12, 7.2, GOLD], [6, 1.5, EDGE]], 10, 2, true, false) // warhead tip
    } else {
      // Left forearm (s > 0): streamlined retractable forearm shield plate
      el.rbox(SHELL, 94, -4, 0, 14, 126, 62, 4, GOLD, 0, 0, 0, DARK)
      el.rbox(BRASS, 102, -4, 0, 8, 88, 30, 2, EDGE, 0, 0, 0, DARK)
      el.rbox(LIGHT, 106, -44, 0, 5, 22, 8, 1, CORE, 0, 0, 0, LIGHT)
    }
    el.done()

    // Thigh (gold base zone + side mechanical vent trim & knee hinge boss)
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(GOLD, 104, 16, -6, 18, 206, 48, 5, BRASS, 0, 0, 0.04, DARK)
    th.rbox(DARK, 114, 24, -6, 6, 112, 18, 2, EDGE, 0, 0, 0.04, DARK)
    th.cyl(BRASS, 96, -212, 0, 18, 16, 16, 12, 1)
    th.done()

    // Shin / Calf Greave: hot-rod RED crest + GOLD knee-cap chevron + glowing calf vent
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    kn.rbox(SHELL, 78, -6, -8, 14, 198, 42, 4, BRASS, 0, 0, 0.03, DARK)
    kn.rbox(GOLD, 12, 152, -72, 74, 34, 22, 6, BRASS, -0.18, 0, 0, DARK) // gold knee chevron bezel
    kn.torus(GOLD, 4, -138, 0, 62, 5.5, 22, 6, 2)
    kn.done()

    // Articulated Mark III CALF AIR-BRAKE FLAP (flares during braking/flight + LED calf accent!)
    const cFlap = makeBuilder(kit, limb.knee, s, [12, -148, 74], (m, side, k, st) => {
      assemblyOffset(m, side, [12, -148, 74], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = 0.08 + 0.42 * k.brake + 0.16 * k.glide
      m.rotation.y = side * (0.06 + 0.12 * k.brake)
    })
    cFlap.rbox(SHELL, 0, -56, 16, 68, 126, 16, 4, GOLD, -0.08, 0, 0, DARK)
    cFlap.rbox(DARK, 0, -48, 8, 42, 86, 10, 2, BRASS, -0.08, 0, 0, DARK)
    cFlap.rod(EDGE, [0, -4, 4], [0, -78, 14], 4.2, 3.6, 6)
    cFlap.rbox(LIGHT, 0, -96, 23, 30, 8, 4, 1, CORE, -0.08, 0, 0, LIGHT)
    cFlap.done()

    // Boot: hot-rod red toe fairing + twin gold outer ankle hinge discs
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 0, -20, -104, 114, 34, 88, 9, GOLD, 0.16, 0, 0, DARK)
    bt.cyl(GOLD, 64, -10, 6, 18, 16, 12, 14, 1)
    bt.cyl(DARK, 71, -10, 6, 7, 7, 5, 8, 1)
    bt.done()

    // ── 6. DORSAL AIR-BRAKE FLAPS & TWIN INTEGRATED BOOSTERS ──
    const dFlap = makeBuilder(kit, spine, s, [100, 408, 170], (m, side, k, st) => {
      assemblyOffset(m, side, [100, 408, 170], st.assembly, 1.15, 0.12, 0.06, 0.24)
      m.rotation.set(-0.26 * k.glide - 0.44 * k.brake, -side * (0.14 + 0.22 * k.brake), side * (-0.12 - 0.38 * k.glide))
    })
    dFlap.plate(SHELL, [[-40, -116], [-28, 108], [50, 124], [64, -84], [18, -124]], 22, 26, GOLD, 0.12, 0, DARK)
    dFlap.plate(BRASS, [[-18, -68], [-10, 74], [36, 86], [42, -52]], 26, 8, GOLD, 0.12, 0, DARK)
    dFlap.rod(DARK, [-8, 12, 10], [26, 48, 22], 5.5, 4.8, 6)
    dFlap.lathe(DARK, 12, -120, 18, [[-24, 22, BRASS], [-8, 26, DARK], [20, 23, SHELL]], 18, 2, false, true)
    dFlap.torus(GOLD, 12, -138, 18, 22, 3.8, 18, 6, 2)
    dFlap.cyl(LIGHT, 12, -144, 18, 15, 13, 9, 14, 2)
    dFlap.done()

    // Lower lumbar winglet stabilizer flaps
    const lFlap = makeBuilder(kit, spine, s, [76, 224, 154], (m, side, k, st) => {
      assemblyOffset(m, side, [76, 224, 154], st.assembly, 1.15, 0.1, 0.04, 0.2)
      m.rotation.set(-0.18 * k.glide - 0.42 * k.brake, -side * (0.12 + 0.18 * k.brake), side * (-0.08 - 0.24 * k.glide))
    })
    lFlap.plate(SHELL, [[-24, -56], [-18, 46], [38, 56], [44, -42]], 18, 16, BRASS, 0.08, 0, DARK)
    lFlap.done()
  }
  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 21,
  slug: "mark-iii",
  title: "Mark III",
  spec: "Gold-Titanium · Classic",
  mark: "MK 03",
  codename: "III",
  film: "Iron Man",
  group: "core",
  cruise: 36,
  boost: 116,
  damage: 1.13,
  charge: 0.101,
  jet: [0.94,1.11,1.42],
  scale: 1,
  throttle: 4.1,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1,
  guard: 0.18,
  tip: "Gold-titanium alloy solves high-altitude icing. Shoulder micro-guns, forearm anti-tank missile, hip flares.",
  underwater: false,
  waterLimit: 25,
  finish: [0x0a0709,0x2d2b30,0xb50a14,0x86817e,0xe01c26,0x5e050a,0x060406,0x63e8ff,0xdffbff,0xc79538,0xf0c455,0x8c6829],
  zonePalette: [0,0,0,[0xdfb24c,2],[0xdfb24c,2],0,0,[0xdfb24c,1],0,0,0,0],
  loadout: {"flight":"standard","lmb":"Palm Repulsor","rmb":"Twin Beam","s1":"Chest Unibeam","s2":"Shoulder Missiles","s3":"Thermal Flare","s4":null,"s5":null,"q":"Repulsor Slam","x":null,"lmbMode":"repulsor","rmbMode":"laser","s1Mult":1,"s2Count":4,"qRadius":17,"flameMult":1},
  signature: {
    name: "Gulmira Pop-Up Volley",
    kind: "gulmira_lock",
    cooldown: 11,
    duration: 1.2,
    color: 0xffe488,
    desc: "Precision 4-dart shoulder anti-armor lock-on micro-barrage."
  },
  build(bones, kit) {
    return buildMark3(bones, kit)
  }
}
