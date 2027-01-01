import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, abs, max
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module — Mark XXXVIII · Igor (Heavy Lifting Suit, Iron Man 3).
// Reference synthesis: Hot Toys MMS215 + MCU Wiki:
// - Colossal 7.5+ ft hunched industrial loader mech in weathered cobalt-blue, silver & white steel
// - Signature sunken helmet nested between towering trapezius crane-support humps
// - Distinctive RECTANGULAR stark white-LED chest Arc Reactor framed by bolted steel guard bars
// - Massive dorsal girder hump, wound-cable winch thruster drums, hydraulic rams & air-brake flaps
// - Oversized flared silver-steel loader gauntlets, articulated heavy fists & stomper diver boots
export default {
  index: 12,
  slug: "mark-xxxviii-igor",
  title: "Mark XXXVIII · Igor",
  spec: "Heavy Lifting · 100 Tons",
  mark: "MK 38",
  codename: "Igor",
  film: "Iron Man 3",
  group: "heavy",
  cruise: 24,
  boost: 78,
  damage: 1.60,
  charge: 0.145,
  jet: [1.63, 0.69, 0.55],
  scale: 1.32,
  throttle: 3.6,
  run: 5.8,
  sprint: 10.6,
  carry: 0,
  gauntlet: 1.70,
  guard: 0.07,
  tip: "7.5-ft heavy lifter (+70% melee, blocks 93%, seismic slam). No missiles or torch jets.",
  underwater: false,
  waterLimit: 20,
  // 0 RUBBER, 1 DARK, 2 SHELL, 3 EDGE, 4 ACCENT, 5 UNDER, 6 VENT, 7 LIGHT (kept!), 8 CORE, 9 BRASS, 10 GOLD (brushed white-alu), 11 ALLOY
  finish: [
    0x0a0f16, 0x26323f, 0x29568d, 0xc2cbd4,
    0xe3e9ef, 0x162d4c, 0x070a0f, 0x9be6ff,
    0xf2fdff, 0x8c97a3, 0xd8dfe6, 0x4c627c
  ],
  // Zones: 0 spine, 2 guard/sh, 3 thigh, 4 bicep, 5 head, 6 dorsal, 7 hip, 8 hand, 9 boot, 10 elbow/forearm, 11 knee/shin
  zonePalette: [
    0, 0, [0xc2cbd4, 2], [0x24497a, 1],
    [0x4c627c, 1], [0x24497a, 1], [0x4c627c, 1], [0x24497a, 1],
    [0x26323f, 1], [0x1d3a60, 1], [0xc2cbd4, 1], [0xc2cbd4, 1]
  ],
  loadout: {
    flight: "heavy",
    lmb: "Hydraulic Repulsor",
    rmb: "Weld Beam",
    s1: "Heavy RT Unibeam",
    s2: null,
    s3: null,
    s4: "Crane Slam",
    s5: "Arc Shield",
    q: "Seismic Quake",
    x: "Overload",
    lmbMode: "heavy",
    rmbMode: "laser",
    s4Mode: "slam",
    s1Mult: 1.15,
    s2Count: 0,
    qRadius: 24,
    flameMult: 0
  },
  signature: {
    name: "Hydraulic Faultline",
    kind: "seismic_crush",
    cooldown: 12,
    duration: 1.2,
    color: 0x4caeff,
    desc: "Drives heavy cobalt gauntlets down to shatter the ground."
  },
  build(bones, kit) {
    const { head, spine, hip, limbs } = bones

    // ── 1. Full Enclosing Hunched Barrel Exoskeleton Torso (spine) ──
    const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.08, -0.18)
    })
    // Dark recessed mechanical inner chassis concealing the slim Titan torso
    tr.lathe(RUBBER, 0, 304, 6, [
      [-196, 174, RUBBER], [-68, 200, RUBBER], [78, 232, RUBBER], [178, 208, RUBBER]
    ], 14, 2, false, false)

    // Sweeping hunched cobalt-blue barrel chest carapace (canted slightly forward -Z!)
    const chestRows = []
    for (let ri = 0; ri <= 5; ri++) {
      const t = ri / 5
      const y = 242 + t * 288
      const rx = 228 + sin(t * PI * 0.85) * 56 - t * t * 34
      const rzF = 198 + sin(t * PI * 0.9) * 38 - (t > 0.7 ? (t - 0.7) * 90 : 0)
      const rzB = 196 + sin(t * PI * 0.8) * 36
      const zShift = -16 - t * 24 + (t > 0.65 ? (t - 0.65) * 18 : 0)
      const row = []
      for (let ci = 0; ci < 16; ci++) {
        const a = ci * TAU / 16
        const ca = cos(a), sa = sin(a)
        const zRad = sa < 0 ? rzF : rzB
        const yLift = t > 0.7 && abs(ca) > 0.35 ? 36 * (t - 0.7) * 3.3 * abs(ca) : 0
        row.push([ca * rx, y + yLift, sa * zRad + zShift])
      }
      chestRows.push(row)
    }
    tr.surf(SHELL, chestRows, true, true)

    // Rounded lower armored abdomen dome tucked beneath chest
    const bellyRows = []
    for (let ri = 0; ri <= 4; ri++) {
      const t = ri / 4
      const y = 84 + t * 176
      const rx = 174 + sin(t * PI * 0.85) * 40
      const rz = 158 + sin(t * PI * 0.85) * 46
      const row = []
      for (let ci = 0; ci < 14; ci++) {
        const a = ci * TAU / 14
        row.push([cos(a) * rx, y, sin(a) * rz - 14])
      }
      bellyRows.push(row)
    }
    tr.surf(ALLOY, bellyRows, true, true)

    // Signature RECTANGULAR stark white-LED chest Arc Reactor (Hot Toys MMS215!)
    tr.rbox(DARK, 0, 366, -242, 168, 98, 52, 10, EDGE, -0.06, 0, 0, RUBBER)
    tr.rbox(EDGE, 0, 366, -264, 148, 78, 22, 6, ACCENT, -0.06, 0, 0, DARK)
    tr.rbox(VENT, 0, 366, -271, 126, 56, 12, 3, DARK, -0.06, 0, 0, RUBBER)
    tr.rbox(LIGHT, 0, 366, -274, 114, 46, 8, 2, CORE, -0.06, 0, 0, LIGHT)
    tr.rbox(CORE, 0, 366, -277, 86, 28, 4, 1, CORE, -0.06, 0, 0, CORE)
    // Flanking heavy industrial reactor guard vertical bars & bolts
    for (const sx of [-1, 1]) {
      tr.rbox(EDGE, sx * 76, 366, -268, 18, 92, 24, 4, DARK, -0.06, 0, 0, RUBBER)
      for (const sy of [-32, 32]) {
        tr.cyl(BRASS, sx * 76, 366 + sy, -280, 4.5, 4.5, 8, 6, 0)
      }
    }
    // Lower chest cross-beam & industrial belly girder belt
    tr.rbox(ACCENT, 0, 294, -222, 198, 26, 38, 6, EDGE, 0.14, 0, 0, DARK)
    tr.rbox(EDGE, 0, 128, -172, 174, 34, 44, 7, DARK, 0.12, 0, 0, RUBBER)

    // Towering hunched rear dorsal neck/back crane-support hump!
    tr.rbox(SHELL, 0, 562, 76, 212, 118, 164, 24, EDGE, 0.28, 0, 0, UNDER)
    tr.rbox(ACCENT, 0, 616, 88, 134, 38, 118, 10, EDGE, 0.28, 0, 0, DARK)
    tr.rbox(DARK, 0, 442, 188, 146, 276, 76, 16, EDGE, 0.12, 0, 0, RUBBER)

    // Mirrored upper trapezius crane humps, chest latch struts, hydraulic oblique rams & back ribs
    for (const s of [-1, 1]) {
      tr.rbox(SHELL, s * 158, 536, 14, 132, 118, 218, 24, UNDER, 0.18, s * 0.22, -s * 0.34, UNDER)
      tr.rbox(ACCENT, s * 140, 582, 26, 62, 46, 162, 12, EDGE, 0.22, s * 0.2, -s * 0.28, DARK)
      // Upper chest white-silver latch plate bars
      tr.rbox(ACCENT, s * 106, 488, -224, 58, 34, 42, 7, EDGE, -0.32, -s * 0.18, 0, DARK)
      tr.rbox(SHELL, s * 172, 456, -196, 68, 72, 58, 12, EDGE, -0.22, -s * 0.34, -s * 0.12, DARK)
      // Diagonal heavy chest-to-rib hydraulic lift shock absorbers
      tr.rod(BRASS, [s * 184, 452, -184], [s * 224, 264, -158], 16, 14, 8)
      tr.rod(DARK, [s * 194, 408, -178], [s * 214, 310, -166], 20, 19, 8)
      // Rear waist-to-hump load-bearing hydraulic piston rams
      tr.rod(EDGE, [s * 112, 176, 166], [s * 148, 496, 152], 14, 13, 8)
      tr.rod(DARK, [s * 124, 266, 162], [s * 138, 386, 158], 19, 18, 8)
    }
    tr.done()

    // ── 2. Heavy Dorsal Wound-Cable Winch Drums & Deployed Air-Brake Flaps (spine, +Z) ──
    for (const limb of limbs) {
      const s = limb.s

      // Heavy cylindrical winch/thruster drum pod
      const pk = makeBuilder(kit, spine, s, [142, 412, 206], (m, side, k, st) => {
        assemblyOffset(m, side, [142, 412, 206], st.assembly, 1.18, 0.16, 0.08, 0.28)
        m.rotation.x = 0.08 + 0.16 * k.glide
      })
      pk.lathe(EDGE, 0, 16, 24, [
        [-128, 60, DARK], [-98, 76, EDGE], [0, 80, SHELL], [98, 76, EDGE], [124, 58, DARK]
      ], 18, 2, true, true)
      for (let j = -2; j <= 2; j++) {
        pk.torus(j === 0 ? ACCENT : DARK, 0, j * 34, 24, 80, 6, 18, 6, 2)
      }
      pk.rod(SHELL, [0, 118, 12], [-78, 198, -42], 20, 17, 10)
      pk.lathe(DARK, 0, -138, 24, [[-34, 58, DARK], [24, 42, EDGE]], 16, 2, false, true)
      pk.cyl(LIGHT, 0, -168, 24, 34, 28, 10, 14, 2)
      pk.done()

      // Deployed mechanical air-brake flaps (Hot Toys MMS215 signature back detail!)
      const flap = makeBuilder(kit, spine, s, [118, 504, 224], (m, side, k, st) => {
        assemblyOffset(m, side, [118, 504, 224], st.assembly, 1.18, 0.14, 0.08, 0.26)
        const open = 0.28 + 0.45 * k.brake + 0.32 * k.glide
        m.rotation.set(-0.22 - 0.3 * open, -side * (0.2 + 0.18 * open), side * (-0.16 - 0.26 * open))
      })
      flap.plate(SHELL, [[-44, -92], [-28, 96], [88, 116], [104, -56]], 20, 26, EDGE, 0.08, 0, DARK)
      flap.plate(ACCENT, [[-18, -32], [-6, 72], [68, 86], [76, -18]], 26, 10, EDGE, 0.08, 0, DARK)
      flap.rbox(DARK, 28, -82, 16, 68, 18, 24, 4, BRASS, 0, 0, 0, RUBBER)
      flap.done()
    }

    // ── 3. Compact Heavy Cobalt-Blue & Silver Pelvis (hip) ──
    const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
    })
    hp.lathe(DARK, 0, 0, -6, [[-94, 158, DARK], [12, 184, SHELL], [68, 180, EDGE]], 14, 2, false, false)
    hp.rbox(SHELL, 0, -24, -128, 128, 146, 86, 20, UNDER, 0.16, 0, 0, UNDER)
    hp.rbox(ACCENT, 0, 50, -126, 174, 34, 56, 8, EDGE, 0.1, 0, 0, DARK)
    hp.rbox(SHELL, 0, -22, 124, 234, 124, 74, 20, UNDER, -0.14, 0, 0, UNDER)
    for (const s of [-1, 1]) {
      hp.rbox(EDGE, s * 182, -16, -12, 48, 104, 158, 12, DARK, 0, 0, s * 0.2, RUBBER)
    }
    hp.done()

    // ── 4. Sunken Broad-Browed Hunched Industrial Helmet (head, lowered & forward!) ──
    const hd = makeBuilder(kit, head, 1, [0, -40, -34], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, -40, -34], st.assembly, 1.9, 0, 0.12, 0.04)
    })
    hd.dome(SHELL, 0, 96, 12, 126, 108, 138, 0, TAU, 0, PI * 0.62, 16, 6)
    hd.rbox(ACCENT, 0, 176, -18, 92, 46, 148, 12, EDGE, -0.14, 0, 0, DARK)
    hd.rbox(EDGE, 0, 82, -102, 158, 82, 82, 16, DARK, -0.06, 0, 0, RUBBER)
    hd.rbox(ACCENT, 0, 40, -108, 108, 36, 62, 10, EDGE, 0.24, 0, 0, DARK)
    hd.rbox(RUBBER, 0, 108, -138, 132, 18, 18, 3, DARK, 0, 0, 0, RUBBER)
    for (const s of [-1, 1]) {
      hd.rbox(LIGHT, s * 40, 108, -148, 40, 9, 7, 2, CORE, 0, -s * 0.14, -s * 0.1, CORE)
      hd.rbox(SHELL, s * 112, 86, -2, 40, 84, 124, 10, UNDER, 0, 0, s * 0.12, UNDER)
      hd.cyl(BRASS, s * 124, 108, -4, 24, 20, 18, 12, 1)
      hd.cyl(LIGHT, s * 134, 108, -4, 9.5, 9.5, 6, 10, 1)
    }
    hd.done()

    // ── 5. Mirrored Heavy-Lifter Limbs (s = ±1) ──
    for (const limb of limbs) {
      const s = limb.s

      // 5A. Colossal Curved Hugging Silver & Blue Pauldron (guard — ZERO balloon sphere!)
      const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.24, 0.12, 0.04, 0, -0.34)
        m.position.y += k.hit * 0.014
        m.rotation.z += side * (0.02 * k.glide + 0.06 * k.hit)
      })
      sh.cyl(RUBBER, 40, -22, 0, 78, 74, 88, 10, 1)
      const pRows = []
      const pSpecs = [
        [56, 134, 72, 24],
        [106, 90, 114, 34],
        [144, 12, 130, 38],
        [136, -64, 108, 32],
        [118, -110, 70, 22]
      ]
      for (const [cx, cy, halfZ, thick] of pSpecs) {
        const row = []
        for (let ci = 0; ci < 12; ci++) {
          const a = ci * TAU / 12
          const z = sin(a) * halfZ
          const arch = -Math.pow(abs(z) / max(1, halfZ), 1.6) * 26
          row.push([cx + cos(a) * thick + arch, cy + (cos(a) > 0 ? 8 : 0), z])
        }
        pRows.push(row)
      }
      sh.surf(SHELL, pRows, true, true)
      // Bold silver/white industrial crane-brace shoulder crest & side collar
      sh.rbox(ACCENT, 84, 106, 0, 56, 28, 132, 8, EDGE, 0, 0, -0.52, DARK)
      sh.cyl(DARK, 152, -20, 0, 48, 44, 22, 14, 1)
      sh.torus(EDGE, 158, -20, 0, 42, 7, 14, 6, 1)
      sh.cyl(BRASS, 162, -20, 0, 20, 18, 8, 12, 1)
      sh.done()

      // 5B. Thick Cobalt-Blue Bicep w/ Twin Hydraulic Lift Pistons (arm)
      const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
      })
      ba.lathe(RUBBER, 28, -162, 0, [[-94, 68, RUBBER], [0, 78, RUBBER], [82, 72, RUBBER]], 12, 2, false, false)
      ba.lathe(SHELL, 28, -158, 0, [[-74, 88, UNDER], [-14, 100, SHELL], [64, 96, ALLOY]], 14, 2, false, false)
      ba.torus(EDGE, 28, -118, 0, 98, 11, 14, 6, 2)
      ba.rod(ACCENT, [104, -84, -30], [100, -242, -28], 10, 9.5, 8)
      ba.rod(DARK, [104, -124, 30], [100, -224, 28], 13, 12.5, 8)
      ba.done()

      // 5C. HERO FEATURE: Massive Silver-Steel Forearm Braces & Loader Fists (elbow)
      const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.05, 0.16, 0, 0.18)
        m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
      })
      el.cyl(RUBBER, 34, 108, 0, 70, 68, 92, 10, 1)
      el.lathe(EDGE, 36, -12, 0, [
        [-118, 90, DARK], [-92, 106, EDGE], [-24, 114, SHELL],
        [68, 100, EDGE], [112, 82, DARK]
      ], 16, 2, true, true, RUBBER)
      // Outer heavy white-silver shock-brace shield plate
      el.rbox(ACCENT, 142, 4, 0, 38, 214, 118, 12, EDGE, 0, 0, 0.12, DARK)
      el.rbox(SHELL, 158, -18, 0, 20, 140, 76, 7, UNDER, 0, 0, 0.12, DARK)
      // Exposed twin chrome hydraulic wrist-stabilizer pistons
      el.rod(ACCENT, [108, 92, -48], [102, -108, -48], 10.5, 9.5, 8)
      el.rod(ACCENT, [108, 92, 48], [102, -108, 48], 10.5, 9.5, 8)
      el.torus(DARK, 36, -98, 0, 96, 12, 16, 6, 2)
      // Colossal articulated heavy-loader knuckle fist + icy-white palm repulsor emitter!
      el.rbox(SHELL, 40, -148, -8, 114, 68, 120, 16, EDGE, 0, 0, 0, RUBBER)
      el.cyl(LIGHT, 40, -162, 0, 18, 16, 8, 12, 2)
      for (let f = 0; f < 4; f++) {
        el.rbox(f % 2 ? EDGE : DARK, 40 + (f - 1.5) * 26, -166, -72, 22, 58, 46, 6, RUBBER, 0.28, 0, 0, RUBBER)
      }
      el.rbox(EDGE, 102, -152, -22, 36, 60, 48, 8, DARK, 0.18, 0, 0.28, RUBBER)
      el.done()

      // 5D. Bulky Industrial Thighs w/ Outer Femur Brace & Ribbed Knee Hinge (thigh)
      const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
      })
      th.lathe(SHELL, 42, 26, 0, [
        [-132, 108, UNDER], [-44, 132, SHELL], [68, 138, SHELL], [142, 126, EDGE]
      ], 14, 2, false, false)
      th.rbox(EDGE, 148, 36, -18, 48, 192, 98, 12, DARK, 0, 0, 0.08, RUBBER)
      th.rod(ACCENT, [168, 118, -32], [164, -122, -28], 11, 10, 8)
      // Prominent exposed mechanical knee-hinge girder block
      th.rbox(EDGE, 40, -140, -48, 136, 112, 122, 14, DARK, 0.06, 0, 0, RUBBER)
      th.rbox(DARK, 40, -140, -102, 86, 90, 28, 6, BRASS, 0.06, 0, 0, RUBBER)
      th.done()

      // 5E. Sweeping Braced Silver-Steel Shin Greaves & Hydraulic Pistons (knee)
      const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.1, -0.1, 0.14)
        m.rotation.x = -0.04 * k.glide
      })
      const sRows = []
      const sSpecs = [
        [152, 112, 108, -10],
        [68, 128, 126, -20],
        [-48, 138, 140, -16],
        [-144, 146, 148, -6]
      ]
      for (const [y, rx, rz, zOff] of sSpecs) {
        const row = []
        for (let ci = 0; ci < 14; ci++) {
          const a = ci * TAU / 14
          row.push([42 + cos(a) * rx, y, zOff + sin(a) * rz])
        }
        sRows.push(row)
      }
      kn.surf(EDGE, sRows, true, true)
      // Heavy angled white-silver crane-brace kneecap shield
      kn.rbox(ACCENT, 42, 122, -124, 126, 92, 48, 12, EDGE, -0.14, 0, 0, DARK)
      kn.rbox(SHELL, 42, 22, -142, 110, 82, 34, 9, EDGE, -0.16, 0, 0, DARK)
      // External twin knee-to-ankle stabilizer pistons
      kn.rod(ACCENT, [168, 98, -28], [174, -134, -24], 12, 11, 8)
      kn.rod(BRASS, [168, 98, 28], [174, -134, 24], 10.5, 10, 8)
      // Rear calf thruster stabilizer vent block
      kn.lathe(DARK, 42, -26, 124, [[-48, 36, EDGE], [0, 42, DARK], [42, 32, SHELL]], 14, 2, false, true)
      kn.cyl(LIGHT, 42, -76, 124, 22, 18, 8, 12, 2)
      kn.done()

      // 5F. Colossal Industrial Stomper Boots (boot)
      const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.08, -0.08, 0.1)
      })
      bt.rbox(SHELL, 42, -16, -24, 206, 84, 250, 22, UNDER, 0.08, 0, 0, RUBBER)
      bt.rbox(EDGE, 42, -40, -158, 218, 62, 108, 18, DARK, 0.14, 0, 0, RUBBER)
      bt.rbox(ACCENT, -4, -44, -206, 66, 38, 24, 6, DARK, 0.2, 0.08, 0, RUBBER)
      bt.rbox(ACCENT, 88, -44, -206, 66, 38, 24, 6, DARK, 0.2, -0.08, 0, RUBBER)
      bt.rbox(SHELL, 42, -28, 114, 174, 68, 94, 16, UNDER, -0.1, 0, 0, RUBBER)
      bt.cyl(EDGE, 146, -26, 22, 46, 42, 22, 14, 1)
      bt.cyl(DARK, 158, -26, 22, 26, 24, 10, 12, 1)
      bt.rbox(DARK, 42, -72, -34, 218, 24, 336, 6, RUBBER, 0, 0, 0, RUBBER)
      bt.done()
    }

    return kit.modules
  }
}
