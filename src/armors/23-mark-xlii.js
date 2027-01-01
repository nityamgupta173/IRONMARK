import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Iron Man Mark XLII ("Prodigal Son", Iron Man 3).
// Autonomous Prehensile Propulsion prototype featuring inverted champagne-gold & crimson
// modular armor plating, circular Arc Reactor, snap-seam panel framing, forearm micro-missile
// hatch, and signature twin spinning dorsal turbine fan thrusters.
function buildMarkXLII(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. Circular Arc Reactor with champagne-gold & crimson aperture bezel ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.polyDisc(DARK, 0, 0, -2, 74, 24, 0)
  rt.lathe(DARK, 0, 0, 0, [
    [0, 86, DARK], [-10, 84, ACCENT], [-20, 78, DARK], [-30, 70, SHELL]
  ], 32, 0, true, false)
  rt.torus(GOLD, 0, 0, -29.5, 68, 7.6, 32, 10, 0)
  rt.torus(ACCENT, 0, 0, -22, 80, 4.5, 32, 8, 0)
  rt.polyRing(EDGE, 0, 0, -31, 61, 49, 9, 28, 0, DARK)
  rt.torus(LIGHT, 0, 0, -30.5, 48, 2.5, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -30, 49, 28, 0)
  rt.polyDisc(CORE, 0, 0, -32.5, 27, 24, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    rt.rod(DARK, [cos(a) * 26, sin(a) * 26, -33.2], [cos(a) * 60, sin(a) * 60, -33.2], 3.1, 2.6, 8)
    if (i % 2 === 0) rt.cyl(BRASS, cos(a) * 76, sin(a) * 76, -27, 2.8, 2.8, 5, 6, 0)
  }
  rt.done()

  // ── 2. Centerline Helmet Crown Crest & Chin Trim (built once, s = 1) ──
  const hdc = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.05, 0)
  })
  const crownRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -42 + t * 142
    const y = 216 + sin(t * PI) * 14 - t * 6
    const w = 14 - t * 3
    crownRows.push([
      [-w, y - 4, z],
      [-w * 0.65, y + 6.5, z],
      [w * 0.65, y + 6.5, z],
      [w, y - 4, z]
    ])
  }
  hdc.surf(SHELL, crownRows, false, false)
  hdc.rbox(ACCENT, 0, 226, 18, 9, 5.5, 96, 1.8, BRASS, -0.04, 0, 0, DARK)
  hdc.rbox(ACCENT, 0, 58, -118, 54, 9, 12, 2, EDGE, 0.22, 0, 0, DARK)
  hdc.done()

  // ── 3. Centerline Spine Modular Dock & Belt Buckle (built once, s = 1) ──
  const spc = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  spc.rbox(DARK, 0, 412, 168, 124, 136, 36, 8, ALLOY, 0.04, 0, 0, RUBBER)
  spc.rbox(ACCENT, 0, 456, 184, 72, 48, 22, 6, GOLD, 0.06, 0, 0, DARK)
  for (let i = 0; i < 4; i++) {
    spc.rbox(i % 2 ? SHELL : ACCENT, 0, 326 - i * 44, 158 - i * 5, 68 - i * 5, 24, 18, 4.5, BRASS, -0.08, 0, 0, DARK)
  }
  spc.rbox(ACCENT, 0, 492, -126, 44, 20, 24, 4.5, GOLD, -0.35, 0, 0, DARK)
  spc.done()

  const hpc = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hpc.rbox(GOLD, 0, 56, -118, 72, 26, 18, 4.5, BRASS, 0.08, 0, 0, DARK)
  hpc.rbox(ACCENT, 0, 56, -127, 30, 12, 10, 2.5, EDGE, 0.08, 0, 0, DARK)
  hpc.done()

  // ── 4. Mirrored Modular Prehensile Assemblies ──
  for (const limb of limbs) {
    const s = limb.s

    // 4a. Helmet machined ear hub & sleek crimson cheek accents
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.lathe(DARK, 88, 120, 2, [
      [0, 24, DARK], [6, 23, BRASS], [12, 20, SHELL], [16, 14, ACCENT]
    ], 22, 1, true, true)
    hd.torus(BRASS, 100, 120, 2, 18, 3.5, 22, 8, 1)
    hd.cyl(GOLD, 104, 120, 2, 10.5, 10.5, 5, 16, 1)
    // Sleek crimson brow/cheek modular panel edges
    hd.rbox(ACCENT, 76, 110, -60, 12, 22, 50, 2.5, EDGE, -0.08, -0.45, 0.12, DARK)
    hd.rbox(ACCENT, 58, 206, 18, 14, 10, 88, 2.5, GOLD, -0.06, 0.18, -0.35, DARK)
    hd.done()

    // 4b. Torso: champagne-gold pectorals framed by crimson modular border panels
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Collarbone modular latch & crimson shoulder rail
    tr.torus(BRASS, 0, 502, -4, 126, 7.6, 24, 8, 2, 0.2, PI * 0.6)
    tr.rbox(GOLD, 116, 498, -50, 38, 20, 74, 5, BRASS, 0.08, 0.14, -0.2, DARK)
    tr.rod(ACCENT, [70, 464, -154], [148, 494, -104], 8.2, 6.2, 10)
    // Sculpted champagne-gold breastplate panel
    const pecRows = [
      [[76, 448, -182], [130, 456, -172], [172, 444, -136]],
      [[80, 392, -198], [138, 398, -182], [182, 386, -138]],
      [[74, 336, -196], [128, 340, -176], [164, 326, -142]]
    ]
    tr.surf(SHELL, pecRows, false, true)
    // Crimson lower pectoral & sternum border framing (signature Mark 42 contrast!)
    tr.rod(ACCENT, [74, 336, -200], [162, 328, -148], 6.5, 5.2, 8)
    tr.rbox(ACCENT, 124, 434, -184, 58, 13, 14, 3, BRASS, -0.18, 0.28, -0.16, DARK)
    // Segmented gold/crimson abdominal side ribs & flank hinges
    for (let i = 0; i < 3; i++) {
      const y = 266 - i * 40
      tr.rbox(i === 1 ? SHELL : ACCENT, 70 + i * 3, y, -158 + i * 6, 72, 19, 14, 3.5, BRASS, 0.08, 0.34, 0.14, DARK)
      tr.rod(GOLD, [126, y + 10, -108], [140, y - 18, -68], 5.8, 4.8, 8)
    }
    tr.done()

    // 4c. Signature Dorsal Twin Prehensile Spinning Rotor Fan Thrusters (+Z)
    const casing = makeBuilder(kit, spine, s, [126, 406, 196], (m, side, k, st) => {
      assemblyOffset(m, side, [126, 406, 196], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.x = 0.2 + 0.34 * k.glide
    })
    casing.lathe(SHELL, 0, 0, 26, [
      [-18, 76, DARK], [-8, 88, SHELL], [14, 88, GOLD], [26, 78, ACCENT]
    ], 30, 0, false, false)
    casing.torus(SHELL, 0, 0, 42, 86, 15, 30, 10, 0)
    casing.torus(LIGHT, 0, 0, 46, 72, 6.2, 28, 8, 0)
    casing.rbox(ACCENT, -52, 0, 16, 48, 66, 26, 6, BRASS, 0, 0, 0, DARK) // strut linking rotor to spine dock
    casing.done()

    const fan = makeBuilder(kit, spine, s, [126, 406, 196], (m, side, k, st) => {
      assemblyOffset(m, side, [126, 406, 196], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.set(0.2 + 0.34 * k.glide, 0, k.rotor * side)
    })
    for (let j = 0; j < 8; j++) {
      const a = j * PI / 4
      const c = j % 2 ? ACCENT : BRASS
      fan.rbox(c, cos(a) * 42, sin(a) * 42, 42, 44, 15, 6, 1.8, DARK, 0.28, 0, a, DARK)
    }
    fan.cyl(LIGHT, 0, 0, 46, 16, 16, 10, 18, 0)
    fan.done()

    // Sleek crimson upper dorsal air-flap blades framing the rotor packs
    const flap = makeBuilder(kit, spine, s, [104, 488, 174], (m, side, k, st) => {
      assemblyOffset(m, side, [104, 488, 174], st.assembly, 1.15, 0.12, 0.08, 0.24)
      m.rotation.set(-0.24 * k.glide - 0.3 * k.brake, -side * 0.14, side * (-0.1 - 0.3 * k.glide))
    })
    flap.surf(ACCENT, [
      [[-24, -18, 10], [28, -22, 16], [56, 8, 10]],
      [[-18, 48, 12], [38, 62, 18], [62, 46, 12]]
    ], false, false)
    flap.rbox(GOLD, 18, 18, 20, 48, 10, 8, 2, BRASS, 0, -0.1, 0.22, DARK)
    flap.done()

    // 4d. Hip modular champagne-gold side clasps over crimson pelvis
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.1, -0.04, 0)
    })
    hp.rbox(SHELL, 144, 28, -16, 24, 48, 104, 5.5, BRASS, 0.06, 0.06, 0.16, DARK)
    hp.rbox(GOLD, 154, 28, -16, 10, 22, 64, 2.5, BRASS, 0.06, 0.06, 0.16, DARK)
    hp.done()

    // 4e. Shoulder Pauldron: sleek champagne-gold curved shield with crimson trim ribs
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    const shRows = []
    const shSpecs = [
      [34, 88, 64, 14],
      [80, 56, 92, 18],
      [108, 4, 96, 20],
      [100, -48, 78, 15]
    ]
    for (const [cx, cy, halfZ, thick] of shSpecs) {
      const row = []
      for (let ci = 0; ci < 9; ci++) {
        const u = (ci / 8) * 2 - 1
        const z = u * halfZ
        const arch = -u * u * 26
        row.push([cx + thick + arch, cy, z])
      }
      shRows.push(row)
    }
    sh.surf(SHELL, shRows, false, true)
    sh.torus(ACCENT, 104, -18, 0, 54, 6.8, 22, 8, 1, -0.58, PI * 0.72)
    sh.rbox(ACCENT, 76, 68, 0, 28, 12, 88, 3, BRASS, 0, 0, -0.55, DARK)
    sh.torus(GOLD, 106, 18, 0, 56, 4.4, 20, 6, 1, -0.5, PI * 0.62)
    sh.done()

    // 4f. Upper Arm (bicep — champagne gold via zonePalette[4]=0) + crimson modular latch band
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    ba.torus(ACCENT, 6, -124, 0, 70, 5.2, 22, 6, 2, -0.8, PI * 1.15)
    ba.rbox(ALLOY, 72, -164, 0, 14, 98, 36, 4, BRASS, 0, 0, 0.05, DARK)
    ba.cyl(GOLD, 76, -214, 0, 13, 13, 9, 12, 1)
    ba.done()

    // 4g. Forearm Gauntlet: crimson base (zonePalette[10]) + gold dorsal blade strip & micro-missile hatch
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.rbox(GOLD, 78, 8, 0, 18, 138, 42, 4.5, BRASS, 0, 0, 0.06, DARK)
    el.rbox(ACCENT, 84, 8, 0, 10, 96, 24, 2.8, EDGE, 0, 0, 0.06, DARK)
    // Compact dorsal micro-missile hatch panel (single prototype wrist dart cell)
    el.rbox(DARK, 82, -46, -18, 18, 44, 28, 4, BRASS, 0, 0, 0.06, DARK)
    el.cyl(GOLD, 84, -70, -18, 5.5, 4.5, 10, 10, 2)
    el.torus(GOLD, 4, -84, 0, 62, 5.0, 22, 6, 2)
    el.done()

    // 4h. Thigh: champagne gold base + crimson outer modular seam plate & knee hinge
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(ACCENT, 98, 22, -10, 18, 162, 74, 5.5, BRASS, 0.06, 0.08, 0.08, DARK)
    th.rbox(SHELL, 106, 22, -10, 10, 118, 46, 3, EDGE, 0.06, 0.08, 0.08, DARK)
    th.rbox(ACCENT, 0, -142, -96, 68, 46, 18, 5, GOLD, -0.14, 0, 0, DARK)
    th.done()

    // 4i. Shin / Calf: sleek champagne-gold outer shin plate + crimson lower-calf trim & actuator rod
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    const shinRows = [
      [[54, 112, -42], [76, 108, 0], [58, 102, 46]],
      [[62, 0, -50], [82, 0, 0], [64, 0, 50]],
      [[52, -110, -36], [72, -110, 0], [54, -110, 38]]
    ]
    kn.surf(SHELL, shinRows, false, true)
    kn.rbox(ACCENT, 76, -34, 24, 16, 112, 42, 4, BRASS, 0.06, -0.14, -0.06, DARK)
    kn.rod(ALLOY, [80, 86, 26], [76, -94, 24], 6.5, 5.5, 8)
    kn.torus(ACCENT, 4, 136, -4, 68, 5.4, 20, 8, 2, -0.6, PI * 1.1)
    kn.torus(GOLD, 4, -138, 0, 64, 6.0, 22, 6, 2)
    kn.done()

    // 4j. Boot: crimson footplate (zonePalette[9]) + champagne-gold ankle disc & sole trim
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(GOLD, 4, -14, -92, 98, 17, 86, 4.5, BRASS, 0.14, 0, 0, DARK)
    bt.cyl(GOLD, 68, 3, -10, 20, 18, 11, 16, 1)
    bt.cyl(ACCENT, 75, 3, -10, 9, 9, 6, 10, 1)
    bt.torus(BRASS, 4, -42, -12, 34, 4.4, 16, 6, 2)
    bt.done()
  }

  return kit.modules
}

export default {
  index: 23,
  slug: "mark-xlii",
  title: "Mark XLII",
  spec: "Prehensile · Prodigal Son",
  mark: "MK 42",
  codename: "XLII",
  film: "Iron Man 3",
  group: "orbital",
  cruise: 35,
  boost: 120,
  damage: 0.94,
  charge: 0.14,
  jet: [1.39,1.16,1.94],
  scale: 1,
  throttle: 4.0,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1.0,
  guard: 0.14,
  tip: "Prehensile prototype: champagne-gold modular armor with repulsors, unibeam & limited micro-missiles; fragile seams, unsealed.",
  underwater: false,
  waterLimit: 18,
  finish: [0x100c09,0x342921,0xd4ab5c,0xebd08c,0x9e141c,0x6e4f22,0x0a0706,0x84eeff,0xe6fcff,0xba8d39,0xf2d47c,0x7d653c],
  zonePalette: [[0x9c131a,1],0,0,0,0,0,[0x9c131a,1],[0x9c131a,1],0,[0x9c131a,1],[0x9c131a,1],0],
  loadout: {"flight":"standard","lmb":"Prehensile Repulsor","rmb":null,"s1":"Core Unibeam","s2":"Micro-Missiles","s3":null,"s4":null,"s5":null,"q":"Repulsor Slam","x":null,"lmbMode":"repulsor","rmbMode":null,"s1Mult":0.95,"s2Count":4,"qRadius":16,"flameMult":1},
  signature: {
    name: "Prehensile Recall Slam",
    kind: "prehensile_strike",
    cooldown: 11,
    duration: 1.2,
    color: 0xffcf58,
    desc: "Launches golden homing armor shards forward from the frame."
  },
  build(bones, kit) {
    return buildMarkXLII(bones, kit)
  }
}
