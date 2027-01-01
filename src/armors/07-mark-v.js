import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Iron Man Mark V ("Suitcase Armor" / Monaco, Iron Man 2).
// Slim form-fitting racing-red & brushed-silver interlocking scale architecture designed
// to fold completely flat into Tony Stark's portable briefcase.
function buildMarkV(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. Circular Palladium Arc Reactor (pre-Mark VI) with briefcase latch bezel ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.polyDisc(DARK, 0, 0, -2, 74, 24, 0)
  rt.lathe(DARK, 0, 0, 0, [
    [0, 84, DARK], [-10, 82, EDGE], [-18, 78, DARK], [-28, 71, EDGE]
  ], 32, 0, true, false)
  rt.torus(ACCENT, 0, 0, -28, 69, 7.2, 32, 10, 0)
  rt.torus(ALLOY, 0, 0, -24, 79, 3.6, 32, 8, 0)
  rt.polyRing(EDGE, 0, 0, -30, 62, 48, 9, 28, 0, DARK)
  rt.torus(LIGHT, 0, 0, -29.5, 48, 2.4, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -29, 49, 28, 0)
  rt.polyDisc(CORE, 0, 0, -31.5, 27, 24, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    rt.rod(DARK, [cos(a) * 26, sin(a) * 26, -32.2], [cos(a) * 60, sin(a) * 60, -32.2], 3.1, 2.6, 8)
    if (i % 2 === 0) rt.cyl(ALLOY, cos(a) * 76, sin(a) * 76, -27, 2.8, 2.8, 5, 6, 0)
  }
  // 4 corner folding clamshell latches framing the reactor aperture
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      rt.rbox(ACCENT, sx * 68, sy * 62, -18, 22, 10, 14, 2.5, EDGE, 0, sx * 0.25, sx * sy * 0.78, DARK)
    }
  }
  rt.done()

  // ── 2. Centerline Helmet Crown Crest & Chin Seam (built once, s = 1) ──
  const hdc = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.05, 0)
  })
  // Sleek racing-red center crown crest rail + hairline seam strips
  const crestRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -42 + t * 140
    const y = 216 + sin(t * PI) * 14 - t * 6
    const w = 13 - t * 3.5
    crestRows.push([
      [-w, y - 4, z],
      [-w * 0.65, y + 6, z],
      [w * 0.65, y + 6, z],
      [w, y - 4, z]
    ])
  }
  hdc.surf(SHELL, crestRows, false, false)
  hdc.rbox(EDGE, 0, 226, 22, 8, 6, 104, 1.8, ACCENT, -0.04, 0, 0, DARK)
  hdc.rbox(ACCENT, 0, 58, -118, 52, 8, 12, 2, EDGE, 0.2, 0, 0, DARK)
  hdc.done()

  // ── 3. Centerline Sternum & Spine Briefcase Seam (built once, s = 1) ──
  const spc = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Rear spine folding central hinge rail
  for (let i = 0; i < 6; i++) {
    const y = 178 + i * 54
    const z = 148 + sin((i / 5) * PI) * 20
    spc.rbox(i % 2 ? ACCENT : ALLOY, 0, y, z, 38 - i * 1.4, 34, 18, 4.5, EDGE, -0.08, 0, 0, DARK)
    spc.cyl(DARK, 0, y, z + 10, 6.5, 6.5, 6, 10, 0)
  }
  // Front collar V-latch notch
  spc.rbox(ACCENT, 0, 488, -128, 36, 18, 22, 4, EDGE, -0.35, 0, 0, DARK)
  spc.done()

  // ── 4. Centerline Pelvis Front Belt Latch (built once, s = 1) ──
  const hpc = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hpc.rbox(EDGE, 0, 56, -118, 62, 24, 18, 4, ACCENT, 0.08, 0, 0, DARK)
  hpc.rbox(SHELL, 0, 56, -126, 26, 12, 10, 2.5, EDGE, 0.08, 0, 0, DARK)
  hpc.done()

  // ── 5. Mirrored Limb, Torso, Helmet & Dorsal Folding Assemblies ──
  for (const limb of limbs) {
    const s = limb.s

    // 5a. Helmet side ear pivot hub & folding cheek louvers
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.lathe(DARK, 88, 120, 2, [
      [0, 25, DARK], [6, 24, ALLOY], [12, 21, ACCENT], [16, 16, EDGE]
    ], 22, 1, true, true)
    hd.torus(ACCENT, 100, 120, 2, 19, 3.4, 22, 8, 1)
    hd.cyl(SHELL, 104, 120, 2, 10.5, 10.5, 5, 16, 1)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      hd.cyl(DARK, 104, 120 + sin(a) * 15, 2 + cos(a) * 15, 2.1, 2.1, 4, 6, 1)
    }
    // 3 angled folding cheek/temple suitcase slats
    for (let i = 0; i < 3; i++) {
      hd.rbox(i === 1 ? SHELL : ACCENT, 80 - i * 4, 92 + i * 24, -56 - i * 6, 14, 12, 54, 2.5, EDGE, -0.1, -0.45, 0.12, DARK)
    }
    hd.rbox(ACCENT, 58, 206, 20, 12, 9, 88, 2.5, EDGE, -0.06, 0.18, -0.35, DARK)
    hd.done()

    // 5b. Torso: layered briefcase pectoral flaps, 5 folding abdominal scales & collar hinge
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Collar hinge bridge & clavicle latch strap
    tr.torus(ALLOY, 0, 502, -4, 122, 7.5, 24, 8, 2, 0.18, PI * 0.56)
    tr.rbox(EDGE, 114, 502, -48, 36, 18, 72, 4.5, ACCENT, 0.1, 0.15, -0.22, DARK)
    tr.rod(ACCENT, [68, 468, -154], [146, 492, -104], 6.2, 4.8, 10)
    // Angled red/silver upper pectoral folding panel trim flanking the Arc Reactor
    const pecRows = []
    for (let ri = 0; ri <= 2; ri++) {
      const f = ri / 2
      const y = 336 + f * 96
      pecRows.push([
        [72 + f * 8, y, -196 + f * 10],
        [124 + f * 10, y + 6, -184 + f * 12],
        [164 + f * 6, y + 2, -148 + f * 18]
      ])
    }
    tr.surf(SHELL, pecRows, false, true)
    // Diagonal silver briefcase seam trim framing the pectoral flap
    tr.rod(ACCENT, [74, 434, -188], [164, 422, -138], 5.0, 4.4, 8)
    tr.rod(EDGE, [72, 336, -198], [156, 330, -154], 5.0, 4.4, 8)
    // 5 signature stacked horizontal folding briefcase slats across ribs/abs/obliques
    for (let i = 0; i < 5; i++) {
      const f = i / 4
      const y = 162 + i * 32
      const w = 88 + f * 26
      const zMid = -152 - f * 12
      const c = i % 2 === 0 ? ACCENT : EDGE
      tr.rbox(c, 74 + f * 14, y, zMid, w, 19, 14, 3.5, ALLOY, 0.08, 0.42, 0.14 + f * 0.05, DARK)
      // Side oblique interlocking hinge segment
      tr.rbox(i % 2 === 0 ? SHELL : ALLOY, 136 + f * 16, y + 6, -78 + f * 4, 18, 18, 76, 3.5, EDGE, 0, -0.22, -0.06, DARK)
      tr.cyl(DARK, 128 + f * 12, y + 4, -118, 4.5, 4.5, 8, 8, 1)
    }
    tr.done()

    // 5c. Compact Dorsal Briefcase Folding Flaps & Slim Micro-Thrusters (+Z)
    const pk = makeBuilder(kit, spine, s, [96, 404, 168], (m, side, k, st) => {
      assemblyOffset(m, side, [96, 404, 168], st.assembly, 1.15, 0.12, 0.06, 0.24)
      m.rotation.set(-0.22 * k.glide - 0.30 * k.brake, -side * (0.10 + 0.18 * k.brake), side * (-0.08 - 0.30 * k.glide))
    })
    // Slim articulated 3-slat folding back flap (no heavy Mark VII jetpack pods!)
    const backRows = [
      [[-32, -96, 12], [18, -104, 16], [52, -78, 10]],
      [[-30, 0, 22], [24, -4, 26], [58, 12, 16]],
      [[-24, 96, 14], [32, 108, 18], [52, 86, 10]]
    ]
    pk.surf(SHELL, backRows, false, false)
    for (let i = 0; i < 3; i++) {
      pk.rbox(i === 1 ? ACCENT : EDGE, 12, -52 + i * 54, 26, 70, 20, 12, 3, ALLOY, -0.06, -0.14, 0.08, DARK)
    }
    // Compact recessed twin thruster vent nozzle
    pk.lathe(DARK, 12, -104, 16, [
      [-18, 16, ALLOY], [-6, 20, DARK], [14, 18, EDGE]
    ], 16, 2, false, true)
    pk.cyl(LIGHT, 12, -122, 16, 11, 10, 7, 14, 2)
    pk.done()

    // 5d. Hip side suitcase clasp panels
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.1, -0.04, 0)
    })
    hp.rbox(SHELL, 142, 34, -22, 22, 36, 98, 5, EDGE, 0.06, 0.08, 0.18, DARK)
    hp.rbox(ACCENT, 150, 34, -22, 10, 18, 62, 2.5, ALLOY, 0.06, 0.08, 0.18, DARK)
    hp.done()

    // 5e. Shoulder Pauldron: hugging curved multi-lame racing-red & silver chevron slats
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    // Curved overlapping deltoid shield (built via surf(), zero balloon dome!)
    const shRows = []
    const shSpecs = [
      [34, 86, 62, 12],
      [78, 54, 88, 16],
      [104, 2, 92, 18],
      [98, -46, 76, 14]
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
    // 3 crisp stacked silver chevron folding ribs across the pauldron
    sh.torus(ACCENT, 98, 22, 0, 56, 5.8, 20, 8, 1, -0.58, PI * 0.68)
    sh.torus(EDGE, 106, -4, 0, 53, 5.4, 20, 8, 1, -0.52, PI * 0.64)
    sh.torus(ALLOY, 104, -28, 0, 50, 4.8, 20, 8, 1, -0.48, PI * 0.60)
    sh.rbox(ACCENT, 76, 66, 0, 26, 12, 86, 3, EDGE, 0, 0, -0.55, DARK)
    sh.done()

    // 5f. Upper Arm (bicep): 3 interlocking silver folding ribs + vertical hinge rail
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    for (let i = 0; i < 3; i++) {
      ba.torus(i % 2 === 0 ? ACCENT : ALLOY, 6, -118 - i * 44, 0, 68 - i * 2, 4.6, 20, 6, 2, -0.8, PI * 1.1)
    }
    ba.rod(EDGE, [74, -84, -14], [68, -242, -14], 6.5, 5.5, 8)
    ba.cyl(DARK, 74, -162, -14, 9, 9, 8, 10, 1)
    ba.done()

    // 5g. Forearm Gauntlet: signature Mark V 5-slat accordion folding cuff + sleek wrist ring
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Outer forearm red trim spine + twin hinge pins
    el.rbox(SHELL, 76, 4, 0, 18, 152, 58, 5, EDGE, 0, 0, 0.08, DARK)
    // 5 crisp alternating silver/gunmetal briefcase folding louvers across the outer forearm
    for (let i = 0; i < 5; i++) {
      const y = 66 - i * 32
      el.rbox(i % 2 === 0 ? ACCENT : ALLOY, 82, y, 0, 12, 13, 66 - i * 2, 2.6, EDGE, 0, 0, 0.08, DARK)
      el.cyl(DARK, 86, y, -32 + i * 1, 3.6, 3.6, 6, 8, 1)
    }
    el.torus(ACCENT, 4, -82, 0, 60, 4.8, 22, 6, 2)
    el.cyl(DARK, 78, 86, 0, 14, 14, 12, 12, 1)
    el.done()

    // 5h. Thigh: sleek silver briefcase seam rail + 3 diagonal interlocking scale bands
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rod(ALLOY, [96, 118, -14], [92, -138, -10], 7.5, 6.2, 10)
    for (let i = 0; i < 3; i++) {
      const y = 78 - i * 68
      th.rbox(i % 2 === 0 ? ACCENT : SHELL, 94, y, -12, 14, 24, 92 - i * 6, 3.5, EDGE, 0.12, 0.08, 0.08, DARK)
    }
    th.rbox(ACCENT, 0, -142, -96, 64, 42, 16, 4.5, EDGE, -0.14, 0, 0, DARK) // sleek knee-hinge guard lip
    th.done()

    // 5i. Shin / Calf: red shin spine + 4 articulated Hot Toys folding silver calf flaps!
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Crisp beveled racing-red outer shin plate
    const shinRows = [
      [[54, 106, -42], [74, 102, 0], [58, 96, 46]],
      [[60, 0, -48], [80, 0, 0], [64, 0, 48]],
      [[52, -108, -36], [70, -108, 0], [54, -108, 38]]
    ]
    kn.surf(SHELL, shinRows, false, true)
    // 4 signature articulated horizontal folding calf armor slats
    for (let i = 0; i < 4; i++) {
      const y = 72 - i * 48
      kn.rbox(i % 2 === 0 ? ACCENT : EDGE, 78 - i * 2, y, 8, 12, 22, 82 - i * 6, 3, ALLOY, 0.06, -0.08, -0.04, DARK)
    }
    // Segmented silver knee collar + snug fitted ankle collar ring
    kn.torus(ACCENT, 4, 134, -4, 68, 5.2, 20, 8, 2, -0.6, PI * 1.1)
    kn.torus(ACCENT, 4, -138, 0, 62, 5.8, 22, 6, 2)
    kn.done()

    // 5j. Boot: sleek racing trim cap & recessed thruster ankle pivot
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(ACCENT, 4, -14, -92, 96, 16, 86, 4.5, EDGE, 0.14, 0, 0, DARK)
    bt.cyl(ALLOY, 66, 2, -10, 18, 16, 10, 14, 1)
    bt.cyl(DARK, 72, 2, -10, 8, 8, 6, 10, 1)
    bt.torus(EDGE, 4, -42, -12, 34, 4.2, 16, 6, 2)
    bt.done()
  }

  return kit.modules
}

export default {
  index: 7,
  slug: "mark-v",
  title: "Mark V",
  spec: "Portable · Suitcase",
  mark: "MK 05",
  codename: "V",
  film: "Iron Man 2",
  group: "core",
  cruise: 34,
  boost: 92,
  damage: 0.78,
  charge: 0.13,
  jet: [0.9,1.24,2.1],
  scale: 1,
  throttle: 3.6,
  run: 7.2,
  sprint: 13.0,
  carry: 0,
  gauntlet: 0.9,
  guard: 0.12,
  tip: "Portable briefcase armor: agile light repulsors and compact unibeam; thin folding plates, unsealed, no heavy weapons.",
  underwater: false,
  waterLimit: 10,
  finish: [0x0d0c0e,0x2a2d33,0xb81119,0xd6dbe2,0xe4e8ee,0x640c12,0x080709,0x78f0ff,0xebfdff,0xadb5bf,0xe0e5ec,0x6e757f],
  zonePalette: [[0xd4dae2,2],0,0,[0xd4dae2,2],[0xd4dae2,2],0,[0xcbd2da,1],[0xd4dae2,2],0,0,0,0],
  loadout: {"flight":"light","lmb":"Light Repulsor","rmb":null,"s1":"Compact Unibeam","s2":null,"s3":null,"s4":null,"s5":null,"q":"Repulsor Blast","x":null,"lmbMode":"light","rmbMode":null,"s1Mult":0.72,"s2Count":0,"qRadius":13,"flameMult":1},
  signature: {
    name: "Briefcase Emergency Plate",
    kind: "repair_shield",
    cooldown: 14,
    duration: 1.2,
    color: 0xff5842,
    desc: "Locks folding suitcase plates for instant shield & 35% repair."
  },
  build(bones, kit) {
    return buildMarkV(bones, kit)
  }
}
