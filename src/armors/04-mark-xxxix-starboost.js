import {
  makeBuilder, assemblyOffset,
  sin, cos, PI, max, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Mark XXXIX · Starboost (Gemini) — Sub-Orbital / Deep-Space Suit (Iron Man 3).
// Bespoke NASA-shuttle-inspired sculpt: inverted triangle white-LED chest RT, solid gold visor
// astronaut helmet inside a pressurized EVA collar ring, white/carbon-black/Kapton-gold armor
// plates, and a heavy twin-thruster sub-orbital booster pack with O2 core & RCS nozzles
// (NO spinning halo ring!).
function buildStarboost(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // 1) Iconic Inverted-Triangle Sub-Orbital Chest Arc Reactor (white LED triangle!)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Heavy recessed dark hexagonal seat anchoring the triangle RT into white breastplate
  rt.polyDisc(DARK, 0, 2, -2, 86, 6, PI / 2)
  rt.plate(ACCENT, [[0, -80], [92, 58], [-92, 58]], -22, -24, ALLOY)
  rt.polyRing(GOLD, 0, 3, -25, 78, 69, 12, 3, -PI / 2, BRASS)
  rt.polyRing(EDGE, 0, 3, -29, 71, 51, 14, 3, -PI / 2, DARK)
  rt.polyDisc(VENT, 0, 3, -24, 54, 3, -PI / 2)
  rt.polyDisc(LIGHT, 0, 3, -28, 53, 3, -PI / 2)
  rt.polyDisc(CORE, 0, 3, -30.5, 30, 3, -PI / 2)
  for (let i = 0; i < 3; i++) {
    const a = -PI / 2 + i * TAU / 3
    rt.cyl(GOLD, cos(a) * 64, 3 + sin(a) * 64, -31.5, 4.2, 4.2, 6, 8, 0)
  }
  rt.done()

  // 2) Pelvis / Pressurized Thermal Waist Belt
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(SHELL, 0, 12, -116, 88, 114, 38, 12, ACCENT, 0.14, 0, 0, UNDER)
  hp.rbox(ACCENT, 0, 76, -112, 118, 28, 30, 7, EDGE, 0.08, 0, 0, DARK)
  hp.rbox(GOLD, 0, 78, -124, 46, 20, 12, 4, BRASS, 0.08, 0, 0, DARK)
  hp.rbox(ACCENT, 0, 18, 132, 132, 96, 34, 12, EDGE, -0.1, 0, 0, DARK)
  for (const side of [-1, 1]) {
    hp.rbox(SHELL, side * 106, 72, -90, 88, 28, 38, 7, ACCENT, 0.08, -side * 0.42, side * 0.12, DARK)
    hp.rbox(ACCENT, side * 154, 16, -8, 38, 92, 128, 12, SHELL, 0, side * 0.08, side * 0.18, DARK)
    hp.rbox(GOLD, side * 168, 18, -12, 14, 52, 68, 4, BRASS, 0, side * 0.08, side * 0.18, DARK)
  }
  hp.done()

  // 3) Starboost Astronaut Helmet with Iconic Solid Gold Visor Mask
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.04, 0)
  })
  // Solid glossy gold full-face astronaut sun visor contoured smoothly over the front mask
  const visorRows = []
  for (let r = 0; r <= 5; r++) {
    const v = r / 5
    const y = 78 + v * 124
    const row = []
    for (let c = 0; c <= 8; c++) {
      const u = (c / 8) * 2 - 1 // -1..+1
      const rx = 74 - abs(v - 0.5) * 18
      const zBulge = (1 - u * u * 0.78) * (1 - Math.pow((v - 0.46) * 1.65, 2) * 0.55)
      const z = -98 - zBulge * 34
      row.push([u * rx, y, z])
    }
    visorRows.push(row)
  }
  hd.surf(GOLD, visorRows, false, false)
  // Crisp narrow eye-slot accent glow behind/on visor + white brow telemetry hood
  for (const side of [-1, 1]) {
    hd.rbox(LIGHT, side * 28, 146, -129, 28, 6.5, 5, 1, CORE, 0, -side * 0.22, -side * 0.1, LIGHT)
    hd.rbox(SHELL, side * 78, 114, -46, 30, 86, 86, 9, ACCENT, 0.06, -side * 0.34, side * 0.14, UNDER)
    hd.rbox(ALLOY, side * 88, 116, -64, 14, 52, 42, 4, EDGE, 0.08, -side * 0.36, side * 0.14, DARK)
    // Stepped EVA radio/comms ear hubs
    hd.cyl(ACCENT, side * 90, 124, 2, 27, 24, 18, 22, 1)
    hd.torus(EDGE, side * 99, 124, 2, 22, 3.8, 22, 8, 1)
    hd.cyl(GOLD, side * 101, 124, 2, 14, 12, 7, 18, 1)
  }
  // White overhead helmet telemetry ridge & pressurized chin seal
  const ridgeRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -88 + t * 188
    const y = 218 + sin(t * PI) * 34 - t * 12
    const w = 22 + (1 - abs(t - 0.35)) * 12
    ridgeRows.push([[-w, y - 8, z], [-w * 0.5, y + 6, z], [0, y + 10, z], [w * 0.5, y + 6, z], [w, y - 8, z]])
  }
  hd.surf(SHELL, ridgeRows, false, false)
  hd.rbox(ACCENT, 0, 228, -26, 26, 10, 62, 3, EDGE, 0.18, 0, 0, DARK)
  hd.rbox(SHELL, 0, 60, -104, 82, 32, 32, 8, ACCENT, 0.18, 0, 0, DARK)
  hd.done()

  // 4) Central Pressurized O2 / Life-Support Core mounted on the back spine
  const o2 = makeBuilder(kit, spine, 1, [0, 392, 186], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 392, 186], st.assembly, 1.18, 0, 0.08, 0.26)
  })
  o2.rbox(SHELL, 0, 12, 22, 152, 268, 92, 16, ACCENT, -0.04, 0, 0, DARK)
  o2.rbox(ACCENT, 0, 18, 66, 112, 206, 24, 7, EDGE, -0.04, 0, 0, DARK)
  o2.rbox(GOLD, 0, 102, 74, 86, 36, 14, 4, BRASS, -0.04, 0, 0, DARK)
  o2.rbox(LIGHT, 0, -24, 78, 18, 108, 8, 2, CORE, -0.04, 0, 0, LIGHT)
  o2.rbox(EDGE, 0, -112, 58, 118, 34, 34, 6, ALLOY, 0.08, 0, 0, DARK)
  o2.done()

  // 5) Symmetric Left/Right Sub-Orbital Modules
  for (const limb of limbs) {
    const s = limb.s

    // 5a) White Heat-Shield Chest Carapace, Pressurized Collar Ring & Black Abdomen Ribs
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    const pecRows = []
    for (let r = 0; r <= 4; r++) {
      const v = r / 4
      const y = 274 + v * 206
      const row = []
      for (let c = 0; c <= 4; c++) {
        const u = c / 4
        const x = 86 + u * 132 - v * 12
        const arch = -sin(u * PI * 0.72) * 26 - sin(v * PI) * 22
        const z = -176 + arch + u * u * 74 + (v > 0.7 ? (v - 0.7) * 135 : 0)
        row.push([x, y, z])
      }
      pecRows.push(row)
    }
    tr.surf(SHELL, pecRows, false, false)
    // Kapton-gold thermal trim seam & carbon-black lower breastplate border
    tr.rod(GOLD, [88, 456, -192], [188, 492, -124], 9.0, 7.5, 10)
    tr.rod(ACCENT, [94, 294, -196], [198, 318, -142], 8.5, 7.5, 10)
    tr.rbox(ACCENT, 126, 488, -124, 62, 30, 52, 8, EDGE, -0.26, -0.22, -0.24, DARK)
    // Heavy pressurized EVA collar lock ring surrounding the helmet base
    tr.torus(ACCENT, 0, 508, -8, 134, 15.0, 24, 10, 2, 0.18, PI * 0.64)
    tr.torus(GOLD, 0, 522, -8, 126, 7.5, 24, 8, 2, 0.2, PI * 0.6)
    // RCS micro-thruster attitude port on upper-side chest rib
    tr.cyl(ALLOY, 166, 378, -162, 12, 10, 14, 14, 0)
    tr.cyl(LIGHT, 166, 378, -170, 5.5, 5.5, 4, 10, 0)
    // Carbon-black abdominal segments with silver side pressure pipes
    tr.rod(EDGE, [126, 294, -154], [112, 144, -144], 7.0, 6.0, 8)
    for (let i = 0; i < 3; i++) {
      tr.rbox(i === 1 ? SHELL : ACCENT, 58, 224 - i * 44, -162 + i * 5, 92, 24, 26, 6, ALLOY, 0.08, -0.16, 0.06, DARK)
    }
    tr.done()

    // 5b) Iconic Heavy Sub-Orbital Twin Rocket Booster Pack (replaces fake halo ring!)
    const pack = makeBuilder(kit, spine, s, [136, 412, 226], (m, side, k, st) => {
      assemblyOffset(m, side, [136, 412, 226], st.assembly, 1.18, 0.16, 0.08, 0.3)
      m.rotation.x = 0.08 + 0.2 * k.glide
    })
    // Main white vertical orbital rocket tank cylinder
    pack.lathe(SHELL, 0, 18, 28, [
      [-172, 68, DARK], [-146, 52, ALLOY], [-126, 68, ACCENT], [-74, 78, SHELL],
      [62, 80, SHELL], [122, 72, ACCENT], [156, 54, GOLD], [176, 36, EDGE]
    ], 24, 2, false, true)
    // Black carbon bands, Kapton-gold thermal rings & side pressure line
    pack.torus(GOLD, 0, 134, 28, 70, 8.0, 24, 8, 2)
    pack.torus(ACCENT, 0, 28, 28, 80, 9.0, 24, 8, 2)
    pack.torus(EDGE, 0, -96, 28, 74, 8.0, 24, 8, 2)
    pack.rod(ALLOY, [82, 126, 20], [82, -108, 20], 7.5, 7.5, 10)
    // Flared dark engine thruster bell + glowing white-cyan orbital plasma throat
    pack.lathe(DARK, 0, -172, 28, [
      [-42, 74, ALLOY], [-16, 62, DARK], [18, 48, EDGE]
    ], 24, 2, false, false)
    pack.cyl(LIGHT, 0, -198, 28, 46, 36, 12, 20, 2)
    pack.cyl(CORE, 0, -204, 28, 24, 20, 6, 16, 2)
    // Upper swept shoulder stabilization pylon & RCS thruster nozzle
    pack.rbox(SHELL, 34, 178, 12, 92, 104, 58, 12, ACCENT, -0.22, -0.26, -0.34, DARK)
    pack.rbox(GOLD, 54, 198, 36, 32, 76, 16, 4, BRASS, -0.22, -0.26, -0.34, DARK)
    pack.cyl(ALLOY, 78, 192, -14, 15, 12, 22, 14, 0)
    pack.cyl(LIGHT, 78, 192, -26, 8, 8, 5, 12, 0)
    // Lower maneuvering fin stabilizing the booster pack
    pack.rbox(ACCENT, 64, -108, 38, 68, 92, 18, 5, SHELL, 0.14, -0.45, -0.2, DARK)
    pack.rbox(LIGHT, 84, -124, 46, 12, 42, 6, 2, CORE, 0.14, -0.45, -0.2, LIGHT)
    pack.done()

    // 5c) Layered White/Black/Gold Orbital Pauldrons
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.42)
      m.position.y += k.hit * 0.016
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    const shRows = []
    const shSpecs = [
      [42, 110, 74, 18],
      [88, 70, 106, 26],
      [120, 4, 116, 28],
      [110, -54, 96, 24],
      [92, -92, 64, 18]
    ]
    for (const [cx, cy, hz, tx] of shSpecs) {
      const row = []
      for (let ci = 0; ci < 14; ci++) {
        const a = ci * TAU / 14
        const z = sin(a) * hz
        const arch = -Math.pow(abs(z) / max(1, hz), 1.65) * 24
        row.push([cx + cos(a) * tx + arch, cy + (cos(a) > 0 ? 6 : 0), z])
      }
      shRows.push(row)
    }
    sh.surf(SHELL, shRows, true, true)
    // Kapton-gold upper stripe + black thermal-tile badge + orbital side locking ring
    sh.rbox(ACCENT, 64, 88, 0, 44, 20, 118, 5, GOLD, 0, 0, -0.48, DARK)
    sh.torus(GOLD, 114, -18, 0, 56, 7.5, 22, 8, 1)
    sh.cyl(ACCENT, 116, -18, 0, 34, 30, 14, 16, 1)
    sh.cyl(LIGHT, 124, -18, 0, 10, 10, 5, 12, 1)
    sh.done()

    // 5d) Black Carbon Bicep & White Orbital Gauntlet Forearm
    const ar = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ar.lathe(ACCENT, 8, -162, 0, [
      [-84, 60, DARK], [-34, 70, ACCENT], [30, 72, ACCENT], [76, 66, SHELL]
    ], 22, 2, false, false)
    ar.torus(EDGE, 8, -110, 0, 70, 6.5, 22, 8, 2)
    ar.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.lathe(SHELL, 8, 0, 0, [
      [-110, 58, EDGE], [-78, 70, SHELL], [-12, 78, SHELL], [66, 74, SHELL], [106, 64, ACCENT]
    ], 22, 2, false, false)
    // Kapton-gold instrument stripe + telemetry LED bar + silver EVA wrist locking ring
    el.rbox(ACCENT, 84, -4, 0, 24, 158, 66, 6, EDGE, 0, 0, 0.06, DARK)
    el.rbox(GOLD, 96, 26, 0, 12, 62, 34, 3, BRASS, 0, 0, 0.06, DARK)
    el.rbox(LIGHT, 97, -38, 0, 10, 38, 12, 2, CORE, 0, 0, 0.06, LIGHT)
    el.torus(EDGE, 8, -94, 0, 62, 7.0, 22, 8, 2)
    el.torus(ACCENT, 8, 86, 0, 68, 6.5, 22, 8, 2)
    el.done()

    // 5e) Heavy White EVA Thighs, Black/Gold Knee Caps, Shins & Re-entry Boots
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    const thRows = []
    const thSpecs = [
      [150, 90, 92, 0],
      [66, 100, 102, -8],
      [-46, 94, 96, -6],
      [-146, 84, 84, 0]
    ]
    for (const [y, rx, rz, zOff] of thSpecs) {
      const row = []
      for (let ci = 0; ci < 18; ci++) {
        const a = ci * TAU / 18
        row.push([16 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      thRows.push(row)
    }
    th.surf(SHELL, thRows, true, false)
    th.rbox(ACCENT, 112, 16, -10, 26, 178, 68, 7, EDGE, 0, 0, 0.06, DARK)
    th.rbox(GOLD, 124, 16, -14, 12, 112, 26, 3, BRASS, 0, 0, 0.06, DARK)
    th.cyl(ALLOY, 118, -42, 18, 12, 10, 14, 14, 1)
    th.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    const sRows = []
    const sSpecs = [
      [146, 82, 84, -10],
      [64, 90, 94, -16],
      [-52, 84, 90, -10],
      [-148, 76, 80, -2]
    ]
    for (const [y, rx, rz, zOff] of sSpecs) {
      const row = []
      for (let ci = 0; ci < 18; ci++) {
        const a = ci * TAU / 18
        row.push([16 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      sRows.push(row)
    }
    kn.surf(SHELL, sRows, true, false)
    // Black/gold armored orbital knee cap & rear maneuvering thruster pod
    kn.rbox(ACCENT, 16, 148, -96, 94, 92, 44, 12, EDGE, -0.12, 0, 0, DARK)
    kn.rbox(GOLD, 16, 152, -114, 58, 48, 18, 5, BRASS, -0.14, 0, 0, DARK)
    kn.rbox(ACCENT, 16, 22, 88, 62, 132, 34, 8, EDGE, 0.12, 0, 0, DARK)
    kn.cyl(LIGHT, 16, -44, 102, 12, 10, 8, 14, 2)
    kn.torus(EDGE, 16, -140, 0, 72, 8.5, 22, 8, 2)
    kn.done()

    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 12, 2, -74, 98, 54, 122, 13, ACCENT, 0.16, 0, 0, DARK)
    bt.rbox(ACCENT, 12, -26, -156, 110, 46, 90, 12, EDGE, 0.14, 0, 0, DARK)
    bt.rbox(GOLD, 12, 14, -104, 62, 16, 48, 4, BRASS, 0.24, 0, 0, DARK)
    bt.cyl(ALLOY, 88, -4, 12, 24, 22, 18, 18, 1)
    bt.rbox(EDGE, 12, -14, 84, 84, 46, 62, 10, ALLOY, -0.1, 0, 0, DARK)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 4,
  slug: "mark-xxxix-starboost",
  title: "Mark XXXIX · Starboost",
  spec: "Sub-Orbital · Gemini",
  mark: "MK 39",
  codename: "Starboost",
  film: "Iron Man 3",
  group: "orbital",
  cruise: 46,
  boost: 168,
  damage: 1.09,
  charge: 0.12,
  jet: [1.12, 0.8, 1.23],
  scale: 1.02,
  throttle: 4.5,
  run: 6.8,
  sprint: 12.2,
  carry: 0,
  gauntlet: 1.05,
  guard: 0.22,
  tip: "Pressurized sub-orbital EVA suit with onboard O2 (sealed for vacuum & water) and heavy twin rocket boosters.",
  underwater: true,
  waterLimit: Infinity,
  finish: [0x0e1014, 0x22262f, 0xeef1f5, 0x9aa3b0, 0x1c2029, 0x2d333e, 0x090b0f, 0x9ceeff, 0xf4feff, 0xc29534, 0xeec85b, 0x646c78],
  zonePalette: [[0x20242d, 2], [0xeef1f5, 1], [0xeef1f5, 1], [0xeef1f5, 1], [0x20242d, 2], [0xeef1f5, 1], [0x20242d, 2], [0x20242d, 2], 0, [0xeef1f5, 1], [0xeef1f5, 1], [0xeef1f5, 1]],
  loadout: {
    "flight": "orbital",
    "lmb": "Orbital Repulsor",
    "rmb": "Orbital Beam",
    "s1": "Gemini Unibeam",
    "s2": null,
    "s3": null,
    "s4": "Orbital Sweep",
    "s5": null,
    "q": "Concussive Blast",
    "x": null,
    "lmbMode": "repulsor",
    "rmbMode": "laser",
    "s1Mult": 1.25,
    "qRadius": 19
  },
  signature: {
    name: "Sub-Orbital Meteor Slam",
    kind: "orbital_slam",
    cooldown: 13,
    duration: 1.3,
    color: 0x9fe6ff,
    desc: "Cold-gas dive slam unleashing orbital impact shock rings."
  },
  build(bones, kit) {
    return buildStarboost(bones, kit)
  }
}
