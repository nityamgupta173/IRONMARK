import {
  makeBuilder, assemblyOffset,
  sin, cos, PI, max, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Mark XVII · Heartbreaker — Artillery-Level RT Suit (Iron Man 3).
// Bespoke sculpt: oversized chest artillery RT + clamp brackets, heavy layered crimson/gold/silver
// chest & collar armor, angular Heartbreaker faceplate & ear hubs, contoured heavy pauldrons,
// recoil-damped forearms & greaves, and twin articulated dorsal stabilization flaps (NO halo rings).
function buildHeartbreaker(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // 1) Oversized Artillery Chest Arc Reactor (defining silhouette feature of Mark XVII)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -206], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -206], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Deep stepped housing embedded into breastplate
  rt.lathe(DARK, 0, 0, 6, [
    [22, 114, DARK], [6, 112, ALLOY], [-8, 108, GOLD],
    [-20, 103, DARK], [-34, 96, GOLD], [-44, 86, EDGE]
  ], 36, 0, true, false)
  // Thick sculpted gold outer artillery collar & silver recessed lens bezel
  rt.torus(GOLD, 0, 0, -35, 91, 11.5, 36, 10, 0)
  rt.torus(BRASS, 0, 0, -14, 105, 7.5, 32, 8, 0)
  rt.polyRing(EDGE, 0, 0, -45, 86, 65, 18, 28, 0, DARK)
  rt.torus(ALLOY, 0, 0, -42, 65, 4.2, 32, 8, 0)
  // Bright recessed RT emitter aperture & turbine lattice
  rt.polyDisc(VENT, 0, 0, -33, 66, 32, 0)
  rt.torus(LIGHT, 0, 0, -40, 59, 3.8, 32, 8, 0)
  rt.polyDisc(LIGHT, 0, 0, -38, 60, 32, 0)
  rt.polyDisc(CORE, 0, 0, -42.5, 35, 28, 0)
  rt.torus(CORE, 0, 0, -43.5, 20, 2.2, 24, 6, 0)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12
    const ca = cos(a), sa = sin(a)
    rt.rod(DARK, [ca * 32, sa * 32, -43.5], [ca * 82, sa * 82, -45], 4.2, 3.1, 8)
    rt.cyl(BRASS, ca * 91, sa * 91, -45, 3.4, 3.4, 5, 8, 0)
  }
  // Four diagonal artillery clamp brackets locking the oversized RT to the chest armor
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.25 + i * PI * 0.5
    const ca = cos(a), sa = sin(a)
    rt.rbox(GOLD, ca * 102, sa * 102, -22, 34, 24, 34, 6, BRASS, -sa * 0.22, ca * 0.22, a, DARK)
    rt.rbox(EDGE, ca * 114, sa * 114, -10, 22, 18, 22, 4, ALLOY, -sa * 0.24, ca * 0.24, a, DARK)
  }
  rt.done()

  // 2) Heavy Pelvis / Belt Armor Frame (single centered module)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(SHELL, 0, 10, -118, 92, 118, 42, 12, GOLD, 0.14, 0, 0, UNDER)
  hp.rbox(EDGE, 0, 56, -124, 68, 26, 26, 6, ALLOY, 0.1, 0, 0, DARK)
  hp.rbox(GOLD, 0, 82, -112, 118, 28, 34, 7, BRASS, 0.08, 0, 0, DARK)
  hp.rbox(SHELL, 0, 18, 134, 136, 98, 36, 12, EDGE, -0.1, 0, 0, UNDER)
  for (const side of [-1, 1]) {
    hp.rbox(GOLD, side * 108, 74, -92, 92, 30, 42, 7, BRASS, 0.08, -side * 0.42, side * 0.14, DARK)
    hp.rbox(SHELL, side * 158, 16, -8, 42, 96, 136, 12, GOLD, 0, side * 0.08, side * 0.18, UNDER)
    hp.rbox(EDGE, side * 172, 18, -14, 18, 56, 78, 5, ALLOY, 0, side * 0.08, side * 0.18, DARK)
    hp.rbox(GOLD, side * 104, 68, 102, 86, 28, 38, 7, BRASS, -0.06, side * 0.45, -side * 0.1, DARK)
  }
  hp.done()

  // 3) Angular Mark XVII Heartbreaker Helmet (sharp brow, wide jaw cheekplates, stepped silver/gold ear hubs)
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.04, 0)
  })
  // Aggressive V-crested central crimson crown ridge
  const crownRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -96 + t * 198
    const y = 216 + sin(t * PI) * 34 - t * 14
    const w = 18 + (1 - abs(t - 0.35)) * 16
    crownRows.push([[-w, y - 10, z], [-w * 0.55, y + 6, z], [0, y + 11, z], [w * 0.55, y + 6, z], [w, y - 10, z]])
  }
  hd.surf(SHELL, crownRows, false, false)
  hd.rbox(GOLD, 0, 224, -46, 36, 12, 82, 3, BRASS, 0.24, 0, 0, DARK)
  // Angular stepped chin & jaw armor framing the faceplate
  hd.rbox(GOLD, 0, 62, -108, 92, 42, 36, 9, BRASS, 0.18, 0, 0, DARK)
  hd.rbox(ALLOY, 0, 48, -112, 58, 16, 20, 4, EDGE, 0.2, 0, 0, DARK)
  // Brow visor ridge giving Heartbreaker's narrow menacing glare
  for (const side of [-1, 1]) {
    hd.rbox(SHELL, side * 44, 176, -110, 62, 22, 32, 6, GOLD, 0.12, -side * 0.28, -side * 0.2, UNDER)
    hd.rbox(GOLD, side * 50, 160, -114, 52, 16, 22, 4, BRASS, 0.08, -side * 0.3, -side * 0.16, DARK)
    // Sharp angular cheek guards sweeping back to ear hubs
    hd.rbox(SHELL, side * 86, 108, -56, 34, 86, 92, 9, EDGE, 0.08, -side * 0.36, side * 0.14, UNDER)
    hd.rbox(EDGE, side * 96, 114, -68, 16, 56, 48, 4, ALLOY, 0.1, -side * 0.38, side * 0.14, DARK)
    // Stepped 22-seg ear hub with silver bezel & gold cap
    hd.cyl(DARK, side * 90, 124, 2, 26, 23, 18, 22, 1)
    hd.torus(EDGE, side * 99, 124, 2, 21, 4.0, 22, 8, 1)
    hd.cyl(GOLD, side * 101, 124, 2, 13, 11, 7, 18, 1)
    hd.rbox(ALLOY, side * 66, 186, 46, 32, 22, 76, 6, EDGE, -0.18, side * 0.24, side * 0.12, DARK)
  }
  hd.done()

  // 4) Symmetric Left/Right Heavy Artillery Modules
  for (const limb of limbs) {
    const s = limb.s

    // 4a) Heavy Torso Breastplate Cowls, Collar Damper, Abdominal Ribs & Articulated Back Flaps
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Curved heavy crimson pectoral cowl sweeping around the oversized RT
    const pecRows = []
    for (let r = 0; r <= 4; r++) {
      const v = r / 4
      const y = 266 + v * 214
      const row = []
      for (let c = 0; c <= 5; c++) {
        const u = c / 5
        const x = 92 + u * 136 - v * 12
        const arch = -sin(u * PI * 0.72) * 34 - sin(v * PI) * 28
        const z = -176 + arch + u * u * 78 + (v > 0.7 ? (v - 0.7) * 145 : 0)
        row.push([x, y, z])
      }
      pecRows.push(row)
    }
    tr.surf(SHELL, pecRows, false, false)
    // Gold geometric border frame along inner chest & upper clavicle
    tr.rod(GOLD, [96, 444, -206], [198, 488, -138], 10.5, 8.5, 10)
    tr.rod(GOLD, [104, 294, -202], [204, 316, -148], 8.5, 7.5, 10)
    tr.rbox(GOLD, 128, 480, -132, 68, 34, 52, 8, BRASS, -0.28, -0.24, -0.26, DARK)
    tr.rbox(EDGE, 148, 424, -196, 56, 22, 24, 5, ALLOY, -0.14, -0.34, -0.12, DARK)
    tr.cyl(LIGHT, 152, 424, -210, 7.5, 7.5, 5, 12, 0)
    // High reinforced artillery collar ring guarding the neck from heavy recoil
    tr.torus(GOLD, 0, 514, -8, 136, 13.5, 22, 10, 2, 0.22, PI * 0.56)
    tr.rbox(SHELL, 118, 524, 28, 72, 48, 136, 12, EDGE, 0.14, 0.2, -0.34, UNDER)
    // Heavy hydraulic oblique damper struts + gold rib segments
    tr.rod(ALLOY, [134, 302, -162], [116, 138, -148], 9.5, 8.5, 10)
    tr.rod(DARK, [134, 266, -162], [120, 174, -150], 13, 12, 10)
    for (let i = 0; i < 3; i++) {
      const ry = 224 - i * 44
      tr.rbox(i === 1 ? GOLD : SHELL, 62, ry, -164 + i * 6, 98, 28, 30, 6, BRASS, 0.08, -0.16, 0.08, UNDER)
    }
    // Back upper armor housing & recoil manifold (MCU Heartbreaker — NO giant halo rings!)
    tr.rbox(SHELL, 92, 422, 168, 128, 198, 68, 14, GOLD, -0.06, 0.16, -0.05, UNDER)
    tr.rbox(ALLOY, 46, 396, 184, 52, 232, 48, 8, EDGE, -0.04, 0, 0, DARK)
    for (let i = 0; i < 4; i++) {
      tr.rbox(EDGE, 98, 466 - i * 32, 206, 78, 10, 20, 2, DARK, -0.25, 0.12, 0, DARK)
    }
    // Twin angled dorsal artillery thruster pods hugging the mid-back
    tr.lathe(DARK, 118, 368, 214, [
      [-118, 44, DARK], [-92, 54, EDGE], [-40, 62, SHELL],
      [48, 64, SHELL], [98, 52, GOLD], [118, 36, DARK]
    ], 22, 2, false, true)
    tr.torus(GOLD, 118, 448, 214, 54, 7.5, 22, 8, 2)
    tr.torus(EDGE, 118, 294, 214, 52, 7.0, 22, 8, 2)
    tr.cyl(LIGHT, 118, 246, 214, 28, 22, 12, 18, 2)
    // Lower back stabilization vent fins
    tr.rbox(SHELL, 88, 196, 152, 78, 92, 42, 10, EDGE, 0.14, 0.18, 0.1, UNDER)
    tr.done()

    // Articulated upper & lower dorsal air-brake / recoil stabilization flaps (subtle flight/recoil motion!)
    const flapUp = makeBuilder(kit, spine, s, [118, 444, 194], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 444, 194], st.assembly, 1.15, 0.14, 0.08, 0.24)
      const open = st.statue ? 0.14 : st.showcase ? 0.22 : (k.glide * 0.45 + k.hit * 0.35 + k.brake * 0.55)
      m.rotation.set(-0.18 - open * 0.42, -side * (0.24 + open * 0.18), side * (-0.12 - open * 0.28))
    })
    flapUp.rbox(SHELL, 44, 72, 18, 96, 188, 24, 6, GOLD, 0, 0, -0.22, DARK)
    flapUp.rbox(EDGE, 54, 88, 30, 56, 124, 12, 3, ALLOY, 0, 0, -0.22, DARK)
    flapUp.rbox(GOLD, 36, 48, 32, 22, 92, 10, 3, BRASS, 0, 0, -0.22, DARK)
    flapUp.done()

    const flapLo = makeBuilder(kit, spine, s, [112, 268, 192], (m, side, k, st) => {
      assemblyOffset(m, side, [112, 268, 192], st.assembly, 1.15, 0.12, 0.06, 0.22)
      const open = st.statue ? 0.1 : (k.glide * 0.35 + k.brake * 0.48)
      m.rotation.set(0.18 + open * 0.35, -side * (0.2 + open * 0.14), side * (-0.08 - open * 0.18))
    })
    flapLo.rbox(ALLOY, 34, -36, 14, 72, 112, 20, 5, EDGE, 0, 0, -0.18, DARK)
    flapLo.rbox(LIGHT, 38, -58, 25, 30, 12, 6, 2, CORE, 0, 0, -0.18, LIGHT)
    flapLo.done()

    // 4b) Heavy Layered Contoured Pauldron (surf() shield — NO balloon dome!)
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.4)
      m.position.y += k.hit * 0.016
      m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
    })
    const shRows = []
    const shSpecs = [
      [42, 114, 76, 18],
      [88, 72, 108, 26],
      [122, 4, 118, 30],
      [112, -56, 98, 24],
      [94, -96, 66, 18]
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
    // Gold chevron trim band + silver vent frame + top artillery recoil damper blade
    const gBand0 = [], gBand1 = []
    for (let ci = 0; ci < 7; ci++) {
      const u = (ci / 6) * 2 - 1
      const z = u * 98
      const bulge = (1 - u * u) * 18
      gBand0.push([144 + bulge - abs(u) * 24, -18 + abs(u) * 22, z])
      gBand1.push([138 + bulge - abs(u) * 24, -42 + abs(u) * 20, z])
    }
    sh.surf(GOLD, [gBand0, gBand1], false, false)
    sh.rbox(GOLD, 66, 92, 0, 48, 22, 126, 6, BRASS, 0, 0, -0.5, DARK)
    sh.rbox(EDGE, 102, 26, -74, 34, 62, 26, 6, ALLOY, -0.14, -0.34, -0.22, DARK)
    sh.rbox(DARK, 106, 26, -86, 18, 42, 12, 3, VENT, -0.14, -0.34, -0.22, DARK)
    sh.done()

    // 4c) Contoured Bicep & Heavy Artillery Forearm Gauntlet
    const ar = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ar.lathe(GOLD, 10, -162, 0, [
      [-86, 62, BRASS], [-40, 74, GOLD], [26, 76, GOLD], [76, 68, BRASS]
    ], 22, 2, false, false)
    ar.torus(EDGE, 10, -112, 0, 74, 7.5, 22, 8, 2)
    ar.rbox(SHELL, 66, -158, 0, 32, 134, 78, 8, EDGE, 0, 0, 0.08, UNDER)
    ar.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.lathe(SHELL, 8, 0, 0, [
      [-112, 60, EDGE], [-82, 72, SHELL], [-18, 80, SHELL],
      [62, 78, SHELL], [108, 66, UNDER]
    ], 22, 2, false, false)
    // Heavy dorsal artillery gauntlet shield + twin recoil-stabilizer pistons + glowing cyan status node
    el.rbox(GOLD, 86, -4, 0, 26, 168, 74, 7, BRASS, 0, 0, 0.08, UNDER)
    el.rbox(EDGE, 98, 28, 0, 14, 62, 48, 4, ALLOY, 0, 0, 0.08, DARK)
    el.cyl(LIGHT, 100, -34, 0, 10, 10, 7, 16, 1)
    el.torus(DARK, 99, -34, 0, 11.5, 2.5, 16, 6, 1)
    el.rod(ALLOY, [64, 96, -34], [62, -92, -32], 7.5, 6.5, 10)
    el.rod(ALLOY, [64, 96, 34], [62, -92, 32], 7.5, 6.5, 10)
    el.torus(EDGE, 8, -96, 0, 62, 6.5, 22, 8, 2)
    el.torus(GOLD, 8, 86, 0, 70, 7.0, 22, 8, 2)
    el.done()

    // 4d) Chunky Armored Thigh, Heavy Knee Cap, Greave & Reinforced Boot
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    const thRows = []
    const thSpecs = [
      [152, 92, 94, 0],
      [68, 104, 104, -8],
      [-46, 98, 98, -6],
      [-148, 86, 86, 0]
    ]
    for (const [y, rx, rz, zOff] of thSpecs) {
      const row = []
      for (let ci = 0; ci < 18; ci++) {
        const a = ci * TAU / 18
        row.push([18 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      thRows.push(row)
    }
    th.surf(SHELL, thRows, true, false)
    th.rbox(GOLD, 114, 18, -14, 32, 188, 78, 9, BRASS, 0, 0, 0.06, DARK)
    th.rbox(EDGE, 128, 22, -18, 14, 128, 42, 4, ALLOY, 0, 0, 0.06, DARK)
    th.rbox(GOLD, 22, 22, -104, 72, 178, 26, 7, BRASS, 0.05, 0, 0, UNDER)
    th.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Contoured heavy shin greave wrapping around lower leg
    const sRows = []
    const sSpecs = [
      [148, 84, 86, -12],
      [64, 92, 96, -18],
      [-52, 86, 92, -12],
      [-148, 78, 82, -2]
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
    // Multi-layered angular knee cap shield
    kn.rbox(GOLD, 16, 152, -98, 98, 96, 48, 12, BRASS, -0.12, 0, 0, DARK)
    kn.rbox(EDGE, 16, 156, -118, 62, 54, 22, 6, ALLOY, -0.14, 0, 0, DARK)
    // Front gold shin crest & rear calf stabilizer fins
    kn.rbox(GOLD, 16, 4, -102, 54, 178, 28, 7, BRASS, -0.04, 0, 0, UNDER)
    kn.rbox(ALLOY, 16, 28, 92, 58, 134, 34, 8, EDGE, 0.12, 0, 0, DARK)
    kn.rod(EDGE, [98, 98, -22], [96, -126, -18], 8.5, 7.5, 10)
    kn.rod(DARK, [98, 64, 22], [96, -122, 20], 9.0, 8.0, 10)
    kn.torus(EDGE, 16, -142, 0, 74, 8.5, 22, 8, 2)
    kn.done()

    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(GOLD, 12, 2, -74, 102, 56, 126, 14, BRASS, 0.16, 0, 0, UNDER)
    bt.rbox(SHELL, 12, -26, -158, 114, 48, 92, 12, EDGE, 0.14, 0, 0, DARK)
    bt.rbox(EDGE, 12, -26, -200, 72, 28, 18, 5, ALLOY, 0.2, 0, 0, DARK)
    bt.cyl(GOLD, 92, -6, 12, 26, 24, 18, 18, 1)
    bt.rbox(EDGE, 12, -14, 86, 86, 48, 64, 10, ALLOY, -0.1, 0, 0, DARK)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 11,
  slug: "mark-xvii-heartbreaker",
  title: "Mark XVII · Heartbreaker",
  spec: "Artillery RT · Unibeam",
  mark: "MK 17",
  codename: "Heartbreaker",
  film: "Iron Man 3",
  group: "orbital",
  cruise: 36,
  boost: 150,
  damage: 1.12,
  charge: 0.24,
  jet: [1.04, 1.45, 1.85],
  scale: 1.03,
  throttle: 4.0,
  run: 6.8,
  sprint: 12.2,
  carry: 0,
  gauntlet: 1.12,
  guard: 0.24,
  tip: "Oversized artillery chest RT fires heavy Unibeams, wide-beam sweeps, and repulsor shields.",
  underwater: false,
  waterLimit: 20,
  finish: [0x0b080a, 0x26242c, 0xa3151a, 0x9ba2ab, 0xd9a844, 0x4a0b10, 0x070506, 0x40e8ff, 0xd6faff, 0xc2953c, 0xefc664, 0x595e68],
  zonePalette: [[0x7c1116, 1], 0, 0, 0, [0xcfa03b, 1], 0, [0x8a919b, 1], [0xcfa03b, 1], 0, 0, 0, 0],
  loadout: {
    "flight": "standard",
    "lmb": "Double-Pulse RT",
    "rmb": "Artillery Beam",
    "s1": "Artillery Unibeam",
    "s2": null,
    "s3": null,
    "s4": "Wide-Beam Sweep",
    "s5": "Repulsor Shield",
    "q": "Repulsor Slam",
    "x": "RT Overload",
    "lmbMode": "repulsor",
    "rmbMode": "laser",
    "s1Mult": 1.85,
    "qRadius": 21
  },
  signature: {
    name: "Artillery RT Nova",
    kind: "artillery_nova",
    cooldown: 13,
    duration: 1.3,
    color: 0xffb242,
    desc: "Overcharges the oversized chest RT into a heavy artillery beam."
  },
  build(bones, kit) {
    return buildHeartbreaker(bones, kit)
  }
}
