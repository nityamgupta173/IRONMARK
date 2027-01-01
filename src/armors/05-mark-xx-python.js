import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Helper: smooth contoured endurance alloy loft around Y axis (muscular, heavier-gauge than Sneaky/Nightclub).
function enduranceLoft(b, cIdx, specs, sides = 14, xBias = 0, zBias = 0) {
  const rows = specs.map(([y, rx, rzF, rzB = rzF, ox = xBias, oz = zBias]) => {
    const row = []
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU
      const ca = cos(a), sa = sin(a)
      const sculpt = 1 + 0.03 * cos(4 * a)
      const rz = sa < 0 ? rzF : rzB
      row.push([ox + ca * rx * sculpt, y, oz + sa * rz * sculpt])
    }
    return row
  })
  b.surf(cIdx, rows, true, true)
}

// Reference-accurate Mark XX · Python (Iron Man 3, Hot Toys MMS 248, MCU/Iron Man Wiki):
//   - "Fully Loaded" Long-Distance Prototype: obsidian black & regal gold color scheme
//   - Gold: faceplate trims, shoulders, biceps, thighs, stomach chevron ribs, collar & rocket bands
//   - Black: helmet dome, chest carapace, outer forearms, shin greaves, boots & endurance pods
//   - Distinct CIRCULAR Arc Reactor (NOT a slit!) with gold stator ring & white-blue LED core
//   - Interchangeable shoulder-blade micro-missile bays + detachable forearm rocket pods
//   - Twin dorsal long-distance propellant/capacitor cylinders + fully deployed articulated air flaps
function buildPython(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. CIRCULAR ENDURANCE ARC REACTOR (Hot Toys MMS 248 — circular RT, NOT slit) ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.lathe(DARK, 0, 0, 4, [[0, 86, DARK], [-12, 82, BRASS], [-24, 76, DARK], [-30, 66, GOLD]], 32, 0, true, false)
  rt.torus(GOLD, 0, 0, -29, 64, 7.5, 32, 10, 0)
  rt.polyRing(EDGE, 0, 0, -33, 59, 44, 10, 28, 0, DARK)
  rt.torus(LIGHT, 0, 0, -31.5, 43, 2.5, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -30.5, 44, 24, 0)
  rt.polyDisc(CORE, 0, 0, -33.5, 25, 22, 0)
  // 12 radial cooling/stator vanes + 6 perimeter collar bolts
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    rt.rod(DARK, [cos(a) * 24, sin(a) * 24, -34.5], [cos(a) * 58, sin(a) * 58, -34.5], 2.9, 2.3, 6)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + PI / 6
    rt.cyl(BRASS, cos(a) * 74, sin(a) * 74, -24, 3.6, 3.2, 7, 6, 0)
  }
  rt.done()

  // ── 2. BLACK/GOLD CHEST, GOLD STOMACH RIBS, COLLAR, HIP & LONG-RANGE BACK PACK ──
  for (const limb of limbs) {
    const s = limb.s

    // Hip belt & black/gold flank tassets (matching MMS 248 waist articulation)
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.06, -0.04, 0)
    })
    hp.rbox(ACCENT, 118, 44, -108, 94, 24, 24, 6, BRASS, 0.14, -0.4, 0.22, DARK)
    hp.rbox(SHELL, 170, -4, -12, 34, 88, 138, 8, EDGE, 0, 0.04, 0.2, DARK)
    hp.rbox(GOLD, 184, 16, -12, 12, 48, 82, 3, BRASS, 0, 0.04, 0.2, DARK)
    hp.rbox(ALLOY, 84, 36, 118, 108, 44, 26, 6, EDGE, -0.1, 0.22, -0.12, DARK)
    hp.done()

    // Heavy-gauge sculpted BLACK breastplate + GOLD clavicle & stomach chevron plates
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    tr.surf(SHELL, [
      [[86, 492, -144], [150, 500, -124], [224, 476, -86], [248, 458, -24]],
      [[90, 424, -188], [168, 438, -162], [242, 416, -102], [258, 400, -28]],
      [[80, 346, -192], [158, 360, -166], [226, 344, -106], [244, 328, -30]],
      [[56, 274, -170], [128, 286, -148], [188, 274, -98], [206, 260, -32]]
    ], false, false)
    // Iconic gold clavicle trim strap + pectoral accent bar
    tr.rbox(GOLD, 146, 472, -138, 134, 28, 34, 7, BRASS, -0.22, -0.34, 0.24, DARK)
    tr.rod(BRASS, [84, 418, -188], [204, 436, -132], 6.5, 5.2, 8)
    // Canon GOLD abdominal/stomach segmented armor ribs (MCU Wiki: "gold plating on stomach")!
    for (let i = 0; i < 3; i++) {
      const ly = 258 - i * 44
      const lx = 104 - i * 6
      const lz = -146 + i * 7
      tr.rbox(i === 1 ? GOLD : ACCENT, lx, ly, lz, 108 - i * 10, 26, 26, 6, BRASS, 0.14, -0.44, 0.22, DARK)
      tr.rbox(DARK, lx + 2, ly - 10, lz - 11, 74 - i * 6, 7, 7, 2, EDGE, 0.14, -0.44, 0.22, VENT)
    }
    // Reinforced high-altitude gold neck collar rim
    tr.rbox(SHELL, 114, 526, -34, 52, 46, 128, 9, EDGE, 0.12, -0.22, -0.36, DARK)
    tr.rbox(GOLD, 106, 542, -48, 20, 34, 86, 5, BRASS, 0.12, -0.22, -0.36, DARK)
    // Dorsal energy conduit bridge connecting spine core into long-range propellant cylinders
    tr.rod(BRASS, [48, 444, 152], [116, 432, 198], 10, 9, 8)
    tr.rod(EDGE, [54, 326, 148], [116, 336, 198], 8.5, 7.5, 8)
    tr.done()

    // ── 3. CLASSIC-SLEEK BLACK/GOLD HELMET (gold faceplate trims, white-blue eyes) ──
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    // Contoured obsidian outer skull ridge (classic Mark VII/XX rounded-crisp silhouette)
    hd.surf(SHELL, [
      [[0, 238, -66], [28, 228, -60], [56, 206, -46]],
      [[0, 258, -12], [32, 246, -8],  [66, 220, 2]],
      [[0, 256, 50],  [32, 244, 54],  [68, 214, 56]],
      [[0, 226, 106], [26, 216, 102], [58, 190, 90]]
    ], false, false)
    // Gold brow crest stripe & temple/jaw framing plates (matches MMS 248 gold faceplate!)
    hd.rbox(GOLD, 12, 248, 20, 18, 12, 114, 3, BRASS, -0.05, 0, -0.18, DARK)
    hd.rbox(GOLD, 42, 192, -104, 58, 14, 38, 4, BRASS, 0.18, -0.36, -0.14, DARK)
    hd.rbox(ACCENT, 84, 150, -24, 24, 70, 104, 6, BRASS, 0.06, -0.22, 0.16, DARK)
    hd.rbox(GOLD, 80, 88, -46, 22, 58, 76, 5, BRASS, 0.16, -0.36, 0.24, DARK)
    // Classic circular ear-hub bezel with bright cyan-white optic lens
    hd.cyl(DARK, 94, 122, 2, 22, 19, 16, 18, 1)
    hd.torus(GOLD, 102, 122, 2, 17, 3.2, 18, 6, 1)
    hd.cyl(LIGHT, 104, 122, 2, 7.5, 7.5, 5, 14, 1)
    // Rear black/gold occipital stabilizer plate
    hd.rbox(ALLOY, 40, 152, 110, 72, 84, 38, 9, EDGE, -0.2, 0.22, -0.1, DARK)
    hd.rbox(GOLD, 14, 176, 124, 16, 54, 18, 4, BRASS, -0.24, 0.1, 0, DARK)
    hd.done()

    // ── 4. GOLD PAULDRONS + SHOULDER-BLADE MISSILE LAUNCHER PODS (MMS 248!) ──
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.017
      m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
    })
    // Contoured multi-plane gold endurance shoulder shield (NO balloon sphere!)
    sh.surf(GOLD, [
      [[18, 86, -86],  [66, 94, -76],  [98, 56, -86],  [96, -16, -76]],
      [[24, 106, -36], [88, 104, -26], [128, 56, -32], [118, -26, -26]],
      [[24, 102, 38],  [88, 100, 34],  [130, 52, 38],  [120, -24, 34]],
      [[18, 78, 90],   [64, 82, 82],   [100, 46, 88],  [94, -12, 74]]
    ], false, false)
    // Black lower pauldron trim band & recessed circular shoulder joint ring
    sh.plate(SHELL, [[-62, -16], [-14, 38], [56, 36], [66, -22], [-48, -28]], 108, 14, EDGE, 0.06, 1, DARK)
    sh.torus(BRASS, 108, -16, 0, 50, 6.2, 20, 8, 1)
    sh.cyl(DARK, 110, -16, 0, 28, 26, 12, 14, 1)
    // MMS 248 interchangeable top-rear shoulder-blade micro-missile launcher bay!
    sh.rbox(DARK, 86, 88, 12, 48, 38, 96, 7, EDGE, -0.06, 0, -0.14, RUBBER)
    sh.rbox(GOLD, 86, 108, 18, 44, 10, 84, 3, BRASS, -0.18, 0, -0.14, DARK)
    for (let i = 0; i < 3; i++) {
      sh.cyl(GOLD, 86, 88, -20 + i * 24, 8.5, 5.5, 22, 10, 0)
      sh.cyl(DARK, 86, 88, -8 + i * 24, 10, 10, 7, 10, 0)
    }
    sh.done()

    // ── 5. GOLD BICEPS & BLACK FOREARMS WITH DETACHABLE ROCKET PODS (MMS 248!) ──
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    enduranceLoft(ba, GOLD, [
      [-126, 72, 74, 76],
      [-170, 80, 82, 84],
      [-230, 72, 74, 76]
    ], 14, 8, 0)
    ba.rbox(SHELL, 82, -172, 0, 20, 108, 54, 5, EDGE, 0, 0, 0.07, DARK)
    ba.torus(BRASS, 8, -118, 0, 72, 5, 18, 6, 2)
    ba.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
    })
    // Contoured glossy black forearm armor with gold wrist stabilizer ring
    enduranceLoft(el, SHELL, [
      [112, 68, 68, 70],
      [62,  78, 78, 80],
      [-16, 80, 76, 80],
      [-86, 68, 62, 66],
      [-114, 58, 54, 56]
    ], 14, 6, 0)
    el.torus(GOLD, 6, -98, 0, 62, 5.8, 20, 8, 2)
    el.rbox(GOLD, 64, 118, 38, 34, 72, 46, 7, BRASS, -0.2, 0.08, -0.14, DARK)
    // MMS 248 iconic DETACHABLE FOREARM ROCKET POD (twin tubes + gold clamp rings + targeting diode!)
    el.rbox(DARK, 86, -6, 0, 32, 152, 54, 7, EDGE, 0, 0, 0.04, RUBBER)
    el.rbox(GOLD, 98, 42, 0, 14, 24, 58, 4, BRASS, 0, 0, 0.04, DARK)
    el.rbox(GOLD, 98, -42, 0, 14, 24, 58, 4, BRASS, 0, 0, 0.04, DARK)
    for (const dz of [-14, 14]) {
      el.cyl(EDGE, 94, -84, dz, 9.5, 8.2, 44, 12, 2)
      el.cyl(GOLD, 94, -110, dz, 8.0, 4.0, 16, 10, 2)
    }
    el.cyl(LIGHT, 104, 0, -18, 6.2, 6.2, 5, 10, 1)
    el.rbox(ALLOY, 8, -148, 34, 88, 44, 24, 6, EDGE, 0.14, 0, 0, DARK)
    el.done()

    // ── 6. GOLD THIGHS (w/ energy capacitor pods), BLACK SHINS & ENDURANCE BOOTS ──
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.1, -0.05, 0.08)
    })
    enduranceLoft(th, GOLD, [
      [164, 90, 100, 100, 18, 0],
      [78,  98, 110, 110, 16, 0],
      [-28, 92, 100, 100, 12, 0],
      [-136, 80, 88, 88, 8, 0]
    ], 14)
    // Black outer structural strake + cylindrical long-range energy capacitor cell!
    th.rbox(SHELL, 104, 72, 4, 28, 162, 74, 7, EDGE, 0, 0, 0.08, DARK)
    th.lathe(DARK, 118, 52, 4, [[-56, 14, BRASS], [-44, 18, DARK], [44, 18, DARK], [56, 14, BRASS]], 12, 2, true, true)
    th.cyl(LIGHT, 128, 52, 4, 7.5, 7.5, 10, 10, 1)
    th.rbox(UNDER, 24, 42, -100, 40, 198, 22, 6, EDGE, 0.06, -0.1, 0, DARK)
    th.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.04 * k.glide
    })
    // Reinforced black/gold endurance kneecap shield
    kn.rbox(SHELL, 10, 178, -86, 88, 82, 42, 9, EDGE, -0.18, 0, 0, DARK)
    kn.rbox(GOLD, 10, 184, -104, 54, 46, 18, 5, BRASS, -0.18, 0, 0, DARK)
    // Contoured glossy BLACK high-altitude shin greaves with gold collar bands
    enduranceLoft(kn, SHELL, [
      [132, 76, 84, 84, 6, 0],
      [48,  84, 92, 96, 8, 2],
      [-48, 80, 86, 94, 8, 4],
      [-146, 72, 76, 86, 8, 6],
      [-202, 66, 70, 80, 6, 6]
    ], 14)
    kn.torus(GOLD, 7, 118, 2, 78, 6.2, 20, 8, 2)
    kn.torus(BRASS, 7, -158, 6, 74, 6.2, 20, 8, 2)
    kn.rbox(GOLD, 16, -18, -86, 18, 242, 16, 4, BRASS, -0.04, 0, 0, DARK)
    // Calf high-altitude thrust stabilizer pods
    kn.rbox(ALLOY, 84, -18, 42, 28, 178, 58, 7, EDGE, 0.12, 0.1, -0.06, DARK)
    kn.rbox(LIGHT, 88, -94, 56, 14, 10, 14, 2, CORE, 0.12, 0.1, -0.06, LIGHT)
    kn.done()

    // Heavy-gauge black endurance boots with gold ankle hinges & twin heel nozzles
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 10, 14, -42, 116, 42, 150, 10, EDGE, 0.18, 0, 0, DARK)
    bt.rbox(GOLD, 10, 4, -118, 92, 32, 88, 8, BRASS, 0.22, 0, 0, DARK)
    bt.cyl(GOLD, 68, 8, 14, 20, 18, 14, 14, 1)
    bt.rbox(DARK, 10, 2, 76, 84, 42, 50, 6, EDGE, -0.14, 0, 0, VENT)
    bt.cyl(LIGHT, -12, -8, 102, 11, 11, 6, 12, 0)
    bt.cyl(LIGHT, 32, -8, 102, 11, 11, 6, 12, 0)
    bt.done()

    // ── 7. TWIN LONG-RANGE ENDURANCE PROPELLANT CYLINDERS + DEPLOYED AIR FLAPS (MMS 248!) ──
    const pod = makeBuilder(kit, spine, s, [118, 396, 212], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 396, 212], st.assembly, 1.15, 0.14, 0.08, 0.26)
      m.rotation.x = 0.08 + 0.18 * k.glide
    })
    pod.lathe(SHELL, 0, 10, 18, [
      [-164, 58, DARK], [-140, 44, GOLD], [-102, 70, SHELL],
      [152, 70, SHELL], [184, 42, GOLD], [198, 0, GOLD]
    ], 24, 2, false, false)
    pod.torus(GOLD, 0, 108, 18, 70, 7.5, 24, 8, 2)
    pod.torus(BRASS, 0, 10, 18, 72, 6.5, 24, 8, 2)
    pod.torus(GOLD, 0, -90, 18, 68, 7.5, 24, 8, 2)
    pod.cyl(LIGHT, 0, -170, 18, 36, 28, 10, 18, 2)
    pod.done()

    // Fully deployed articulated black/gold aero air flaps flanking the cylinders!
    for (let j = 0; j < 2; j++) {
      const fy = 452 - j * 94
      const fl = makeBuilder(kit, spine, s, [158, fy, 206], (m, side, k, st) => {
        assemblyOffset(m, side, [158, fy, 206], st.assembly, 1.16, 0.14, 0.08, 0.28)
        const open = st.showcase ? 0.55 : k.glide
        m.rotation.set(
          -0.22 - 0.34 * open - 0.38 * k.brake,
          -side * (0.28 + 0.2 * k.brake),
          side * (-0.18 - j * 0.16 - 0.42 * open)
        )
      })
      const span = 216 - j * 44
      fl.plate(SHELL, [[-20, -34], [-8, 76], [span, 92], [span * 0.78, -24], [14, -52]], 14, 18, GOLD, 0.05, 0, DARK)
      fl.plate(GOLD, [[16, 12], [span * 0.72, 54], [span * 0.62, 26], [16, -8]], 20, 6, BRASS, 0.04, 0, DARK)
      fl.plate(LIGHT, [[24, 40], [span * 0.66, 70], [span * 0.58, 56], [24, 28]], 23, 3.5, LIGHT, 0, 0, LIGHT)
      fl.done()
    }
  }

  return kit.modules
}

// Isolated armor module (owned by Armor Specialist 3).
export default {
  index: 5,
  slug: "mark-xx-python",
  title: "Mark XX · Python",
  spec: "Long-Distance · Fully Loaded",
  mark: "MK 20",
  codename: "Python",
  film: "Iron Man 3",
  group: "stealth",
  cruise: 48,
  boost: 138,
  damage: 0.98,
  charge: 0.145,
  jet: [1.33,0.75,0.73],
  scale: 1,
  throttle: 4.3,
  run: 7.1,
  sprint: 13.0,
  carry: 0,
  gauntlet: 1.05,
  guard: 0.24,
  tip: "Long-distance endurance suit with circular RT & forearm rockets. Press [2] for Rockets, [5] for Arc Shield.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x08090c, // 0 RUBBER  - matte black under-frame
    0x1c1f27, // 1 DARK    - gunmetal titanium joints/vents
    0x14161c, // 2 SHELL   - glossy-satin black primary armor
    0x838a96, // 3 EDGE    - crisp brushed titanium steel bevel
    0xd9a437, // 4 ACCENT  - burnished gold inlay alloy
    0x0f1117, // 5 UNDER   - shadow charcoal black under-plating
    0x050608, // 6 VENT    - deep vent black
    0x68cfff, // 7 LIGHT   - UNCHANGED canonical sky-cyan LED glow
    0xf0fbff, // 8 CORE    - crisp white-blue LED core (MMS 248)
    0xb88628, // 9 BRASS   - antique dark gold structural trim
    0xedc256, // 10 GOLD   - bright specular gold plating
    0x222630  // 11 ALLOY  - satin charcoal-black secondary plate
  ],
  zonePalette: [
    0,                 // 0 spine/torso (black carapace w/ bespoke gold ribs)
    [0xdca83b, 1],     // 1 faceplate/inner (gold faceplate)
    [0xd8a336, 2],     // 2 guard/shoulders (gold pauldrons)
    [0xd4a036, 1],     // 3 thigh (gold thighs)
    [0xcfa038, 2],     // 4 arm/bicep (gold biceps)
    0,                 // 5 head/helmet (black outer dome)
    [0x181b22, 1],     // 6 back flaps (black air flaps)
    0,                 // 7 hip/pelvis (black pelvis)
    [0x161820, 1],     // 8 hands/wrist (black fists)
    [0x15171e, 1],     // 9 boot (black endurance boots)
    [0x1c1f28, 1],     // 10 elbow/forearm (black w/ gold rocket trim)
    [0x181a22, 1]      // 11 knee/shin (black w/ gold cuff bands)
  ],
  loadout: {
    "flight": "standard",
    "lmb": "Long-Range Bolt",
    "rmb": "Endurance Beam",
    "s1": "Focused Unibeam",
    "s2": "Forearm Rockets",
    "s3": null,
    "s4": "Horizon Sweep",
    "s5": "Arc Shield",
    "q": "Repulsor Slam",
    "x": "Overload",
    "lmbMode": "repulsor",
    "rmbMode": "laser",
    "cloak": false,
    "s1Mult": 1.05,
    "s2Count": 6,
    "qRadius": 16,
    "flameMult": 0
  },
  signature: {
    name: "Long-Range Salvo Sweep",
    kind: "range_salvo",
    cooldown: 11,
    duration: 1.4,
    color: 0xffbc42,
    desc: "Extended-range twin forearm propellant rocket barrage."
  },
  build(bones, kit) {
    return buildPython(bones, kit)
  }
}
