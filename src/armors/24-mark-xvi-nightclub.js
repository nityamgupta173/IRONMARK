import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Helper: smooth-faceted low-drag obsidian aero loft around Y axis (sleeker than Sneaky!).
function aeroLoft(b, cIdx, specs, sides = 12, xBias = 0, zBias = 0) {
  const rows = specs.map(([y, rx, rzF, rzB = rzF, ox = xBias, oz = zBias]) => {
    const row = []
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU
      const ca = cos(a), sa = sin(a)
      // Subtle aerodynamic bevel pinch along diagonals without boxy corners
      const bevel = 1 - 0.025 * cos(4 * a)
      const rz = sa < 0 ? rzF : rzB
      row.push([ox + ca * rx * bevel, y, oz + sa * rz * bevel])
    }
    return row
  })
  b.surf(cIdx, rows, true, true)
}

// Reference-accurate Mark XVI · Nightclub (Iron Man 3, ZD Toys, MCU/Iron Man Wiki):
//   - Slim, streamlined black-ops evolution of Mark XV (Sneaky), built for full optical cloaking
//   - Pitch matte obsidian armor with deep burgundy-crimson trim & muted antique gold accents
//   - Distinct CIRCULAR Arc Reactor recessed in low-glare black bezel with fine radial fins
//   - Symmetrical, UNARMED recon forearms (no weapon pods or bulky sensor housings!)
//   - Tight tapered aerodynamic greaves (no bell-bottom flare!) + twin swept shadow aero-blades
function buildNightclub(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. LOW-SIGNATURE CIRCULAR ARC REACTOR (ZD Toys / Iron Man 3 — circular RT) ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Sleek low-profile circular obsidian collar with subtle crimson ring inlay
  rt.lathe(UNDER, 0, 0, 4, [[0, 82, UNDER], [-10, 79, DARK], [-22, 72, UNDER], [-28, 62, DARK]], 30, 0, true, false)
  rt.torus(ACCENT, 0, 0, -21, 70, 3.6, 30, 8, 0)
  rt.torus(BRASS, 0, 0, -28, 60, 5.2, 30, 8, 0)
  rt.polyRing(EDGE, 0, 0, -31, 56, 43, 8, 28, 0, DARK)
  rt.torus(LIGHT, 0, 0, -30, 42, 2.2, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -29.5, 43, 24, 0)
  rt.polyDisc(CORE, 0, 0, -32.2, 22, 20, 0)
  // 12 ultra-fine dark thermal shutter vanes across low-glare lens
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    rt.rod(DARK, [cos(a) * 20, sin(a) * 20, -33.2], [cos(a) * 55, sin(a) * 55, -33.2], 2.2, 1.8, 6)
  }
  rt.done()

  // ── 2. STREAMLINED BLACK-OPS CHEST, COLLAR, HIP & DORSAL CHASSIS ──
  for (const limb of limbs) {
    const s = limb.s

    // Slim hip belt & low-drag flank plates with crimson accent piping
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.05, -0.04, 0)
    })
    hp.rbox(UNDER, 114, 42, -104, 88, 20, 20, 5, EDGE, 0.14, -0.42, 0.24, DARK)
    hp.rbox(ACCENT, 116, 48, -112, 62, 5.5, 6, 1, DARK, 0.14, -0.42, 0.24, DARK)
    hp.rbox(SHELL, 160, -2, -10, 26, 78, 122, 7, EDGE, 0, 0.04, 0.22, DARK)
    hp.rbox(DARK, 78, 34, 114, 98, 38, 22, 5, EDGE, -0.1, 0.22, -0.12, RUBBER)
    hp.done()

    // Sleek low-bulk obsidian chest carapace hugging torso tightly clear of RT
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.12, 0.05, -0.14, 0, -0.1)
    })
    tr.surf(SHELL, [
      [[80, 486, -138], [142, 494, -120], [212, 472, -82], [236, 456, -24]],
      [[84, 422, -178], [158, 434, -154], [228, 412, -96], [244, 398, -26]],
      [[76, 348, -182], [148, 360, -158], [214, 344, -100], [230, 328, -28]],
      [[52, 276, -162], [120, 288, -142], [178, 276, -94], [194, 262, -30]]
    ], false, false)
    // Subtle dark crimson-burgundy chevron trim & antique gold clavicle strip
    tr.rod(ACCENT, [76, 466, -154], [174, 488, -100], 5.5, 4.2, 8)
    tr.rod(BRASS, [72, 474, -146], [164, 496, -94], 3.8, 3.0, 8)
    tr.rod(ACCENT, [72, 294, -166], [168, 322, -124], 5.0, 3.8, 8)
    // Ultra-flush suppressed oblique heat-dissipation gills (minimal IR signature)
    for (let i = 0; i < 3; i++) {
      const ly = 248 - i * 30
      const lx = 112 - i * 9
      const lz = -144 + i * 7
      tr.rbox(UNDER, lx, ly, lz, 72, 13, 16, 3, EDGE, 0.2, -0.44, 0.26, VENT)
      tr.rbox(DARK, lx + 2, ly, lz - 8, 52, 4, 5, 1, VENT, 0.2, -0.44, 0.26, VENT)
    }
    // Abdominal stealth segmented flank strips
    tr.rbox(ALLOY, 108, 178, -122, 94, 28, 18, 5, EDGE, 0.08, -0.44, 0.22, DARK)
    tr.rbox(UNDER, 98, 134, -118, 84, 30, 18, 5, DARK, 0.1, -0.46, 0.2, RUBBER)
    // Low-drag swept obsidian collar cowl
    tr.rbox(SHELL, 106, 520, -30, 44, 40, 118, 9, EDGE, 0.1, -0.22, -0.36, DARK)
    tr.rbox(ACCENT, 98, 536, -42, 10, 26, 76, 3, DARK, 0.1, -0.22, -0.36, DARK)
    // Compact suppressed dorsal acoustic-baffle spine shroud (NO bulky backpack!)
    tr.rbox(UNDER, 68, 392, 162, 96, 232, 54, 12, EDGE, 0.05, 0.12, -0.04, DARK)
    tr.rbox(ACCENT, 76, 412, 186, 12, 148, 12, 3, DARK, 0.07, 0.12, -0.04, DARK)
    tr.rbox(DARK, 64, 248, 174, 68, 48, 42, 6, EDGE, 0.22, 0.06, 0, VENT)
    tr.rbox(LIGHT, 64, 230, 186, 40, 4.5, 6, 1, CORE, 0.22, 0.06, 0, LIGHT)
    tr.done()

    // ── 3. SLEEK OBSIDIAN STEALTH HELMET (slim aero ridge, crimson cheek accents) ──
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.07, 0.12, 0.05, -0.04, 0)
    })
    // Smooth low-profile aerodynamic crown ridge sweeping back into collar
    hd.surf(SHELL, [
      [[0, 234, -64], [24, 224, -58], [48, 206, -44]],
      [[0, 256, -12], [28, 244, -8],  [60, 218, 2]],
      [[0, 254, 52],  [30, 240, 56],  [64, 212, 56]],
      [[0, 224, 106], [24, 214, 102], [54, 190, 90]]
    ], false, false)
    // Slim dark-crimson dorsal hair-line trim + antique gold brow pin
    hd.rbox(ACCENT, 8, 250, 22, 10, 10, 124, 3, DARK, -0.05, 0, -0.18, DARK)
    hd.rbox(BRASS, 38, 192, -104, 54, 10, 34, 3, EDGE, 0.18, -0.38, -0.14, DARK)
    // Sleek sculpted obsidian temple & cheek plates (zero bulky flares!)
    hd.rbox(ALLOY, 84, 148, -22, 24, 68, 104, 6, EDGE, 0.06, -0.22, 0.16, DARK)
    hd.rbox(ACCENT, 88, 114, -46, 12, 10, 54, 2, DARK, 0.14, -0.34, 0.22, DARK)
    // Recessed circular dark-gunmetal ear hub with subtle crimson micro-optic
    hd.cyl(DARK, 94, 122, 4, 19, 16, 14, 16, 1)
    hd.torus(BRASS, 101, 122, 4, 15, 2.5, 16, 6, 1)
    hd.cyl(LIGHT, 103, 122, 4, 6.2, 6.2, 4, 12, 1)
    // Smooth rear occipital aero tail tapering flush into collar
    hd.rbox(UNDER, 38, 154, 108, 66, 78, 34, 9, EDGE, -0.22, 0.22, -0.1, DARK)
    hd.done()

    // ── 4. SLIM LOW-DRAG STEALTH PAULDRONS (zero balloon spheres!) ──
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.2, 0.12, 0.04, 0, -0.42)
      m.position.y += k.hit * 0.015
      m.rotation.z += side * (0.03 * k.glide + 0.06 * k.hit)
    })
    sh.surf(SHELL, [
      [[18, 78, -78],  [62, 84, -72],  [88, 50, -80],  [88, -12, -70]],
      [[22, 98, -32],  [82, 96, -24],  [114, 52, -28], [108, -22, -22]],
      [[22, 94, 34],   [82, 92, 32],   [116, 48, 34],  [108, -20, 30]],
      [[18, 72, 82],   [60, 76, 76],   [88, 44, 80],   [86, -8, 68]]
    ], false, false)
    // Crimson trim chevron + antique gold edge bevel
    sh.plate(ACCENT, [[-56, -8], [-22, 48], [38, 52], [64, 10], [44, -24], [-38, -20]], 98, 12, BRASS, 0.05, 1, DARK)
    sh.rbox(UNDER, 104, 18, 54, 22, 54, 48, 6, EDGE, -0.16, 0.24, -0.2, DARK)
    sh.cyl(DARK, 106, -12, -2, 16, 14, 10, 12, 1)
    sh.cyl(LIGHT, 111, -12, -2, 4.5, 4.5, 4, 10, 1)
    sh.done()

    // ── 5. SYMMETRICAL UNARMED STEALTH ARMS & GAUNTLETS (zero weapon pods!) ──
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    aeroLoft(ba, SHELL, [
      [-128, 66, 68, 70],
      [-170, 74, 76, 78],
      [-228, 68, 70, 72]
    ], 12, 7, 0)
    ba.rbox(ACCENT, 76, -172, 0, 12, 92, 14, 3, DARK, 0, 0, 0.06, DARK)
    ba.rbox(BRASS, 70, -120, 0, 16, 14, 62, 4, EDGE, 0, 0, 0.06, DARK)
    ba.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.13, -0.04, 0.14, 0, 0.22)
      m.rotation.z += side * (0.04 * k.glide + 0.06 * k.hit)
    })
    // Slimmer, clean symmetrical unarmed black-ops forearm fairing
    aeroLoft(el, SHELL, [
      [110, 62, 62, 64],
      [60,  71, 70, 72],
      [-16, 72, 68, 72],
      [-84, 62, 56, 60],
      [-112, 54, 48, 52]
    ], 12, 6, 0)
    // Sleek low-drag dorsal ridge blade (symmetric — NO missile/laser/sensor bulk!)
    el.plate(ALLOY, [[-18, 72], [16, 68], [22, -74], [-18, -68]], 76, 11, EDGE, 0.04, 1, DARK)
    el.rbox(ACCENT, 80, 0, 0, 9, 108, 11, 2, DARK, 0, 0, 0.04, DARK)
    // Flush crimson micro-status LED line along wrist cuff
    el.rbox(LIGHT, 76, -68, -6, 6, 18, 5, 1, CORE, 0, 0, 0.04, LIGHT)
    el.torus(BRASS, 6, -98, 0, 56, 4.5, 18, 6, 2)
    el.rbox(UNDER, 6, -146, 32, 82, 40, 20, 5, EDGE, 0.14, 0, 0, DARK)
    el.done()

    // ── 6. STREAMLINED THIGHS, TAPERED GREAVES (NOT bell-bottom!) & SLEEK BOOTS ──
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.09, -0.05, 0.08)
    })
    aeroLoft(th, SHELL, [
      [162, 84, 92, 92, 16, 0],
      [76,  92, 102, 102, 14, 0],
      [-28, 86, 92, 92, 10, 0],
      [-136, 74, 80, 80, 6, 0]
    ], 12)
    // Crimson flank inlay strip & brushed gunmetal front thigh crest
    th.rbox(ALLOY, 94, 68, 2, 18, 144, 64, 5, EDGE, 0, 0, 0.08, DARK)
    th.rbox(ACCENT, 102, 68, 2, 8, 114, 14, 2, DARK, 0, 0, 0.08, DARK)
    th.rbox(UNDER, 22, 42, -92, 34, 186, 20, 5, EDGE, 0.06, -0.1, 0, DARK)
    th.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.09, 0.12)
      m.rotation.x = -0.04 * k.glide
    })
    // Sleek sculpted kneecap shield with crimson chevron bar
    kn.rbox(ALLOY, 8, 178, -80, 78, 76, 36, 8, EDGE, -0.16, 0, 0, DARK)
    kn.rbox(ACCENT, 8, 192, -98, 48, 10, 12, 2, DARK, -0.16, 0, 0, DARK)
    // Tight TAPERED aerodynamic shin greaves (clearly distinct from Sneaky's bell-bottoms!)
    aeroLoft(kn, SHELL, [
      [130, 72, 78, 78, 5, 0],
      [48,  78, 84, 88, 6, 2],
      [-48, 72, 78, 86, 6, 4],
      [-146, 64, 68, 78, 6, 6],
      [-202, 58, 62, 72, 5, 6]
    ], 12)
    kn.rbox(ACCENT, 12, -22, -80, 12, 250, 12, 3, DARK, 0.06, 0, 0, DARK)
    // Flush whisper-silent calf thermal louver grilles
    kn.rbox(UNDER, 72, -16, 40, 22, 168, 52, 6, EDGE, 0.12, 0.1, -0.06, DARK)
    kn.rbox(LIGHT, 76, -86, 54, 12, 8, 10, 1, CORE, 0.12, 0.1, -0.06, LIGHT)
    kn.done()

    // Sleek sharp-toed zero-signature stealth boot fairing
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 8, 12, -40, 106, 36, 142, 9, EDGE, 0.2, 0, 0, DARK)
    bt.rbox(ACCENT, 8, 22, -52, 64, 8, 76, 2, DARK, 0.2, 0, 0, DARK)
    bt.rbox(DARK, 8, 2, 70, 72, 38, 44, 6, EDGE, -0.14, 0, 0, VENT)
    bt.rbox(LIGHT, 8, -8, 92, 42, 5.5, 7, 1, CORE, -0.14, 0, 0, LIGHT)
    bt.done()

    // ── 7. TWIN SWEPT SHADOW-OPS AERO-BLADES (2 sleek blades/side, distinct from Sneaky's 3!) ──
    const blades = [
      [88,  432, 188, 392, 52, 34, 0.06, 0.68],
      [118, 394, 202, 294, 42, 28, 0.22, 0.78]
    ]
    for (let j = 0; j < blades.length; j++) {
      const [wx, wy, wz, l, cw, cb, baseAng, spread] = blades[j]
      const wp = makeBuilder(kit, spine, s, [wx, wy, wz], (m, side, k, st) => {
        assemblyOffset(m, side, [wx, wy, wz], st.assembly, 1.15, 0.12, 0.06, 0.24)
        const flare = st.showcase ? 0.3 : k.glide
        m.rotation.set(
          -0.2 - 0.42 * flare - 0.22 * k.brake,
          -side * (0.2 + 0.14 * k.brake),
          side * (baseAng + spread * flare + 0.2 * k.boost)
        )
      })
      wp.plate(SHELL, [[-24, 24], [14, -l], [cw, -l + 112], [cb, -10], [0, 44]], 10, 14, EDGE, 0.04, 0, DARK)
      wp.plate(ACCENT, [[6, -l + 124], [cw * 0.85, -l + 150], [cb * 0.78, -32], [8, -42]], 15, 5, DARK, 0.03, 0, DARK)
      wp.plate(LIGHT, [[14, -l + 144], [24, -l + 160], [18, -94], [10, -112]], 17, 3.5, LIGHT, 0, 0, LIGHT)
      wp.lathe(DARK, 4, -14, 10, [[-14, 11, BRASS], [0, 13, DARK], [14, 10, BRASS]], 10, 2, true, true)
      wp.done()
    }
  }

  return kit.modules
}

// Isolated armor module (owned by Armor Specialist 3).
export default {
  index: 24,
  slug: "mark-xvi-nightclub",
  title: "Mark XVI · Nightclub",
  spec: "Black-Ops · Full Cloaking",
  mark: "MK 16",
  codename: "Nightclub",
  film: "Iron Man 3",
  group: "stealth",
  cruise: 45,
  boost: 152,
  damage: 0.72,
  charge: 0.21,
  jet: [0.87,1.55,0.93],
  scale: 1,
  throttle: 4.4,
  run: 7.4,
  sprint: 13.8,
  carry: 0,
  gauntlet: 0.85,
  guard: 0.12,
  tip: "Unarmed black-ops cloaking suit (repulsors + low-sig unibeam). Press [5] for Optical Cloak.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x07070a, // 0 RUBBER  - deep matte void undersuit
    0x1b1d24, // 1 DARK    - gunmetal-black stealth frame
    0x12141a, // 2 SHELL   - pitch matte obsidian primary
    0x68707d, // 3 EDGE    - muted dark-steel edge highlight
    0x8e1922, // 4 ACCENT  - deep crimson-burgundy stealth inlays
    0x0c0d12, // 5 UNDER   - shadow charcoal under-armor
    0x040406, // 6 VENT    - low-IR black louver recess
    0xff3852, // 7 LIGHT   - UNCHANGED canonical crimson LED glow
    0xffd2da, // 8 CORE    - crisp rose-white LED core
    0x9c8248, // 9 BRASS   - muted antique champagne-gold trim
    0x2c303a, // 10 GOLD   - satin dark gunmetal secondary accent
    0x242730  // 11 ALLOY  - charcoal secondary armor panels
  ],
  zonePalette: [
    0,                 // 0 spine/torso (obsidian primary)
    0,                 // 1 faceplate/inner
    [0x2a2e38, 1],     // 2 guard/shoulders (gunmetal-charcoal)
    [0x191b22, 1],     // 3 thigh (obsidian-charcoal)
    0,                 // 4 arm/bicep
    0,                 // 5 head/helmet
    [0x14161c, 1],     // 6 back flaps (matte black)
    0,                 // 7 hip/pelvis
    [0x15171d, 1],     // 8 hands/wrist
    [0x14161c, 1],     // 9 boot (sleek black)
    [0x282c36, 1],     // 10 elbow/forearm (gunmetal-black)
    [0x2d242a, 1]      // 11 knee/shin (subtle charcoal-burgundy tint)
  ],
  loadout: {
    "flight": "stealth",
    "lmb": "Dark Pulse",
    "rmb": null,
    "s1": "Low-Sig Beam",
    "s2": null,
    "s3": null,
    "s4": null,
    "s5": "Optical Cloak",
    "q": null,
    "x": null,
    "lmbMode": "repulsor",
    "rmbMode": null,
    "cloak": true,
    "s1Mult": 0.78,
    "s2Count": 0,
    "qRadius": 0,
    "flameMult": 0
  },
  signature: {
    name: "Blackout Cloak Surge",
    kind: "blackout_cloak",
    cooldown: 12,
    duration: 1.4,
    color: 0x8d52ff,
    desc: "Full-spectrum optical stealth pulse & silent power recharge."
  },
  build(bones, kit) {
    return buildNightclub(bones, kit)
  }
}
