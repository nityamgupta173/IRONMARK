import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Iron Man Mark VII (The Avengers, 2012).
// Fully loaded pod-deploy combat suit: classic red/gold-titanium with prominent silver/gunmetal
// structural framing, circular New Element Arc Reactor, boxy upper-shoulder & thigh missile pods,
// hip flare dispensers, forearm cutting lasers, and signature twin vertical dorsal thruster pods.
function buildMarkVII(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. Circular New Element Arc Reactor (classic Avengers 2012 RT) ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.polyDisc(DARK, 0, 0, -2, 78, 28, 0)
  rt.lathe(DARK, 0, 0, 0, [
    [0, 88, DARK], [-10, 86, EDGE], [-18, 82, DARK], [-30, 74, EDGE]
  ], 32, 0, true, false)
  rt.torus(EDGE, 0, 0, -30, 70, 8.2, 32, 10, 0)
  rt.torus(BRASS, 0, 0, -22, 82, 4.4, 32, 8, 0)
  rt.polyRing(SHELL, 0, 0, -31.5, 64, 52, 8, 28, 0, DARK)
  rt.torus(LIGHT, 0, 0, -31, 50, 2.6, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -30.5, 51, 28, 0)
  rt.polyDisc(CORE, 0, 0, -33, 29, 24, 0)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12
    rt.rod(DARK, [cos(a) * 28, sin(a) * 28, -33.6], [cos(a) * 63, sin(a) * 63, -33.6], 3.3, 2.7, 8)
    if (i % 3 === 0) rt.cyl(GOLD, cos(a) * 78, sin(a) * 78, -28, 3.0, 3.0, 5, 6, 0)
  }
  rt.done()

  // ── 2. Centerline Helmet Crown Crest & Chin Plate (built once, s = 1) ──
  const hdc = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.05, 0)
  })
  const crownRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -44 + t * 144
    const y = 216 + sin(t * PI) * 14 - t * 6
    const w = 15 - t * 3
    crownRows.push([
      [-w, y - 4, z],
      [-w * 0.65, y + 7, z],
      [w * 0.65, y + 7, z],
      [w, y - 4, z]
    ])
  }
  hdc.surf(SHELL, crownRows, false, false)
  hdc.rbox(GOLD, 0, 226, 16, 10, 6, 98, 2, BRASS, -0.04, 0, 0, DARK)
  hdc.rbox(GOLD, 0, 58, -118, 56, 10, 12, 2.5, BRASS, 0.22, 0, 0, DARK)
  hdc.done()

  // ── 3. Centerline Spine Bridge & Pelvis Buckle (built once, s = 1) ──
  const spc = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Chunky upper spine armor bridge connecting the twin vertical thruster pods
  spc.rbox(DARK, 0, 408, 178, 146, 152, 46, 10, EDGE, 0.04, 0, 0, RUBBER)
  spc.rbox(SHELL, 0, 456, 198, 92, 68, 28, 7, EDGE, 0.06, 0, 0, DARK)
  spc.rbox(EDGE, 0, 344, 196, 74, 54, 24, 6, DARK, -0.06, 0, 0, DARK)
  // Segmented lower spine plates
  for (let i = 0; i < 3; i++) {
    spc.rbox(i % 2 ? EDGE : SHELL, 0, 266 - i * 44, 162 - i * 6, 76 - i * 6, 28, 22, 5, DARK, -0.08, 0, 0, DARK)
  }
  spc.rbox(EDGE, 0, 494, -126, 48, 22, 26, 5, GOLD, -0.35, 0, 0, DARK)
  spc.done()

  const hpc = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hpc.rbox(GOLD, 0, 56, -120, 78, 28, 20, 5, BRASS, 0.08, 0, 0, DARK)
  hpc.rbox(SHELL, 0, 56, -129, 34, 14, 12, 3, EDGE, 0.08, 0, 0, DARK)
  hpc.done()

  // ── 4. Mirrored Assemblies ──
  for (const limb of limbs) {
    const s = limb.s

    // 4a. Helmet machined ear hubs & cheek armor vents
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.lathe(DARK, 88, 120, 2, [
      [0, 26, DARK], [6, 25, EDGE], [13, 21, DARK], [17, 15, GOLD]
    ], 22, 1, true, true)
    hd.torus(BRASS, 100, 120, 2, 19, 3.8, 22, 8, 1)
    hd.cyl(EDGE, 104, 120, 2, 11, 11, 5, 16, 1)
    hd.rbox(EDGE, 78, 112, -60, 14, 24, 48, 3, DARK, -0.08, -0.45, 0.12, DARK)
    hd.rbox(SHELL, 58, 206, 16, 16, 11, 92, 3, GOLD, -0.06, 0.18, -0.35, DARK)
    hd.done()

    // 4b. Torso: militarized red breastplates, silver collarbone missile vents, obliques
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Heavy silver/gunmetal upper-clavicle pod housing & exhaust port
    tr.rbox(EDGE, 126, 512, -52, 58, 42, 112, 9, DARK, 0.08, 0.14, -0.2, DARK)
    tr.cyl(VENT, 126, 512, -108, 18, 14, 14, 18, 0)
    tr.torus(GOLD, 126, 512, -110, 16, 3.2, 18, 6, 0)
    tr.torus(GOLD, 0, 504, -4, 130, 8.8, 24, 8, 2, 0.18, PI * 0.62)
    // Broad sculpted crimson pectoral plate with brushed-silver vent slats beneath collarbone
    const pecRows = [
      [[78, 452, -182], [134, 458, -172], [176, 446, -134]],
      [[82, 392, -198], [142, 398, -182], [186, 386, -136]],
      [[76, 336, -196], [130, 340, -176], [166, 326, -142]]
    ]
    tr.surf(SHELL, pecRows, false, true)
    // Signature Mark VII brushed-silver chest vent accents & deployment seam ribs
    tr.rbox(EDGE, 126, 434, -182, 68, 16, 18, 3.5, DARK, -0.18, 0.28, -0.16, DARK)
    tr.rbox(DARK, 126, 434, -190, 48, 8, 8, 1.5, EDGE, -0.18, 0.28, -0.16, VENT)
    tr.rbox(EDGE, 118, 314, -172, 62, 16, 16, 3.5, DARK, 0.14, 0.32, 0.12, DARK)
    // Segmented gold/red abdominal armor bands & silver oblique actuators
    for (let i = 0; i < 3; i++) {
      const y = 266 - i * 40
      tr.rbox(i === 1 ? GOLD : SHELL, 68 + i * 4, y, -158 + i * 6, 76, 22, 16, 4, BRASS, 0.08, 0.34, 0.14, DARK)
      tr.rod(EDGE, [126, y + 12, -108], [142, y - 20, -68], 6.5, 5.5, 8)
    }
    tr.done()

    // 4c. Iconic Twin Vertical Dorsal Jetpack Thruster Pods (+Z)
    const pk = makeBuilder(kit, spine, s, [118, 412, 206], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 412, 206], st.assembly, 1.18, 0.14, 0.08, 0.28)
      m.rotation.x = 0.14 + 0.24 * k.glide
    })
    pk.lathe(SHELL, 0, 0, 24, [
      [-160, 64, DARK], [-134, 48, EDGE], [-116, 58, GOLD], [-72, 70, SHELL],
      [0, 76, SHELL], [72, 70, SHELL], [116, 60, GOLD], [136, 46, DARK]
    ], 24, 2, false, true)
    pk.torus(GOLD, 0, 108, 24, 63, 7.8, 24, 8, 2)
    pk.torus(DARK, 0, 32, 24, 75, 7.2, 24, 8, 2)
    pk.torus(DARK, 0, -48, 24, 70, 7.2, 24, 8, 2)
    pk.torus(EDGE, 0, -124, 24, 54, 6.8, 24, 8, 2)
    pk.cyl(LIGHT, 0, -162, 24, 40, 31, 11, 20, 2)
    // 4 radial heat-sink fins + inner support arm joining pod to spine bridge
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4
      pk.rod(EDGE, [cos(a) * 70, -60, 24 + sin(a) * 70], [cos(a) * 74, 64, 24 + sin(a) * 74], 5.2, 4.2, 6)
    }
    pk.rbox(DARK, -52, 8, -4, 52, 128, 36, 7, EDGE, 0, 0, 0, RUBBER)
    // Brushed-silver upper maneuvering airbrake vane
    const vaneRows = [
      [[24, 84, 14], [74, 118, 22], [112, 148, 12]],
      [[36, 44, 18], [90, 74, 26], [128, 112, 14]]
    ]
    pk.surf(EDGE, vaneRows, false, false)
    pk.rbox(GOLD, 72, 108, 22, 64, 12, 16, 3, BRASS, 0.1, -0.2, 0.56, DARK)
    pk.done()

    // 4d. Iconic Hip Countermeasure Flare Dispenser Pods (brushed silver cylinders!)
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.12, -0.04, 0)
    })
    hp.rbox(SHELL, 146, 26, -16, 32, 62, 122, 7, DARK, 0.08, 0.06, 0.16, DARK)
    hp.lathe(EDGE, 162, 26, -18, [
      [-52, 20, DARK], [-38, 24, EDGE], [38, 24, EDGE], [52, 18, DARK]
    ], 16, 0, true, true)
    hp.torus(GOLD, 162, 26, -54, 22, 3.2, 16, 6, 0)
    // 6 micro-flare decoy cells visible on forward face of hip pod
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      hp.cyl(BRASS, 162 + cos(a) * 11, 26 + sin(a) * 11, -72, 3.8, 3.8, 6, 8, 0)
    }
    hp.done()

    // 4e. Shoulder Pauldrons: broad RED curved shields + boxy MICRO-MISSILE PODS!
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    const shRows = []
    const shSpecs = [
      [34, 92, 68, 16],
      [82, 58, 96, 20],
      [112, 4, 102, 22],
      [104, -50, 82, 16]
    ]
    for (const [cx, cy, halfZ, thick] of shSpecs) {
      const row = []
      for (let ci = 0; ci < 9; ci++) {
        const u = (ci / 8) * 2 - 1
        const z = u * halfZ
        const arch = -u * u * 28
        row.push([cx + thick + arch, cy, z])
      }
      shRows.push(row)
    }
    sh.surf(SHELL, shRows, false, true)
    // Boxy upper shoulder missile pod housing (gunmetal bay + hinged red lid + 3 gold warheads)
    sh.rbox(EDGE, 90, 62, 0, 56, 48, 118, 8, DARK, 0, 0, -0.18, DARK)
    sh.rbox(SHELL, 94, 88, 12, 50, 12, 98, 3.5, GOLD, -0.22, 0, -0.18, DARK)
    for (let i = 0; i < 3; i++) {
      const mz = -32 + i * 32
      sh.cyl(DARK, 90, 66, mz, 12.5, 12.5, 14, 12, 0)
      sh.cyl(GOLD, 90, 66, mz - 12, 9.8, 6.2, 22, 12, 0)
    }
    sh.torus(GOLD, 108, -22, 0, 56, 7.2, 22, 8, 1, -0.6, PI * 0.72)
    sh.torus(EDGE, 102, 22, 0, 58, 5.2, 20, 6, 1, -0.5, PI * 0.65)
    sh.done()

    // 4f. Upper Arm (bicep — gold base via zonePalette[4]) + silver/gunmetal mechanical seams
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    ba.torus(EDGE, 6, -124, 0, 72, 5.5, 22, 6, 2, -0.8, PI * 1.15)
    ba.rbox(DARK, 72, -162, 0, 18, 112, 46, 4.5, EDGE, 0, 0, 0.05, DARK)
    ba.cyl(EDGE, 78, -214, 0, 14, 14, 10, 12, 1)
    ba.done()

    // 4g. Forearm Gauntlet: twin tri-barreled cutting LASER module + heavy wrist rocket lip
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.rbox(SHELL, 76, 4, 0, 26, 162, 70, 6.5, EDGE, 0, 0, 0.06, DARK)
    el.rbox(GOLD, 88, 12, 0, 14, 122, 44, 4, BRASS, 0, 0, 0.06, DARK)
    // Tri-barreled cutting laser housing on outer/forward wrist
    el.rbox(DARK, 84, -36, -24, 24, 72, 34, 5, EDGE, 0, 0, 0.06, DARK)
    for (let i = 0; i < 3; i++) {
      el.cyl(EDGE, 88, -74, -34 + i * 10, 4.4, 4.0, 14, 10, 2)
      el.cyl(LIGHT, 88, -82, -34 + i * 10, 3.0, 2.8, 5, 8, 2)
    }
    el.torus(GOLD, 4, -84, 0, 64, 5.2, 22, 6, 2)
    el.done()

    // 4h. Thigh: muscular gold thigh + signature deployable RED/SILVER MICRO-MISSILE RACK!
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(SHELL, 102, 22, -10, 28, 168, 96, 7, EDGE, 0.06, 0.08, 0.08, DARK)
    th.rbox(DARK, 114, 22, -10, 14, 134, 74, 4, EDGE, 0.06, 0.08, 0.08, DARK)
    // 3x2 recessed micro-missile warhead grid inside thigh pod
    for (let ry = -1; ry <= 1; ry++) {
      for (let rz = 0; rz < 2; rz++) {
        th.cyl(GOLD, 120, 22 + ry * 36, -28 + rz * 36, 9.5, 6.2, 12, 10, 1)
      }
    }
    th.rbox(EDGE, 0, -144, -98, 72, 48, 20, 5.5, GOLD, -0.14, 0, 0, DARK) // heavy silver/gold knee flange
    th.done()

    // 4i. Shin / Calf: beefy contoured red front shin + silver hinged calf air flaps
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    const shinRows = [
      [[56, 114, -44], [78, 110, 0], [60, 104, 48]],
      [[64, 0, -52], [86, 0, 0], [66, 0, 52]],
      [[54, -112, -38], [74, -112, 0], [56, -112, 40]]
    ]
    kn.surf(SHELL, shinRows, false, true)
    // Outer calf silver hydraulic strut & upper calf louver vents
    kn.rod(EDGE, [82, 86, 26], [78, -94, 24], 7.5, 6.5, 8)
    kn.rbox(EDGE, 76, 66, 28, 18, 42, 48, 4, DARK, 0.1, -0.15, -0.06, DARK)
    kn.torus(GOLD, 4, 138, -4, 70, 5.8, 20, 8, 2, -0.6, PI * 1.1)
    kn.torus(EDGE, 4, -138, 0, 66, 6.5, 22, 6, 2)
    kn.done()

    // 4j. Boot: heavy pod-deploy armored instep cap, silver ankle hinge & thruster sole rim
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 4, -12, -96, 104, 22, 92, 6, EDGE, 0.14, 0, 0, DARK)
    bt.rbox(GOLD, 4, -8, -138, 72, 14, 26, 4, BRASS, 0.24, 0, 0, DARK)
    bt.cyl(EDGE, 70, 4, -10, 22, 19, 12, 16, 1)
    bt.cyl(DARK, 77, 4, -10, 10, 10, 6, 10, 1)
    bt.torus(EDGE, 4, -44, -12, 36, 4.8, 16, 6, 2)
    bt.done()
  }

  return kit.modules
}

export default {
  index: 3,
  slug: "mark-vii",
  title: "Mark VII",
  spec: "Pod-Deploy · Combat",
  mark: "MK 07",
  codename: "VII",
  film: "The Avengers",
  group: "core",
  cruise: 43,
  boost: 138,
  damage: 0.96,
  charge: 0.17,
  jet: [0.84,1.35,1.58],
  scale: 1,
  throttle: 4.3,
  run: 6.8,
  sprint: 12.4,
  carry: 0,
  gauntlet: 1.05,
  guard: 0.22,
  tip: "Hermetically sealed pod-deploy armor: heavy twin dorsal boosters, shoulder/thigh micro-missiles, wrist lasers & hip flares.",
  underwater: true,
  waterLimit: Infinity,
  finish: [0x0a090d,0x2e3138,0xaf0b16,0xaeb7c2,0xd41a24,0x52080f,0x070609,0x55d0ff,0xd4f8ff,0xb98d36,0xebc865,0x6e582b],
  zonePalette: [0,0,0,[0xddb552,2],[0xddb552,2],0,[0x9aa4b0,1],0,0,0,0,0],
  loadout: {"flight":"heavy","lmb":"Heavy Repulsor","rmb":"Wrist Laser","s1":"Arc Unibeam","s2":"Pod Missiles","s3":"Hip Flares","s4":"Twin Laser Sweep","s5":null,"q":"Repulsor Slam","x":"Overload","lmbMode":"repulsor","rmbMode":"laser","s1Mult":1.15,"s2Count":6,"qRadius":18,"flameMult":1},
  signature: {
    name: "Pod Missile Storm",
    kind: "missile_storm",
    cooldown: 12,
    duration: 1.5,
    color: 0xff9230,
    desc: "Deploys 10 rapid homing micro-rockets from shoulder & thigh pods."
  },
  build(bones, kit) {
    return buildMarkVII(bones, kit)
  }
}
