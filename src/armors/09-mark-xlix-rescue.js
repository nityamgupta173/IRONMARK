import {
  makeBuilder, assemblyOffset,
  sin, cos, PI, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = PI * 2
const clip = x => (x < 0 ? 0 : x > 1 ? 1 : x)

// Small recessed circular micro-reactor (Rescue distributes ~20 across its exostructure).
function microNode(b, x, y, z, r = 10.5, axis = 0, dir = -1) {
  const step = dir * 4.5
  b.cyl(GOLD, x, y, z, r * 1.18, r * 0.98, 7, 12, axis)
  if (axis === 0) {
    b.torus(BRASS, x, y, z + step * 0.72, r * 0.88, r * 0.19, 12, 6, 0)
    b.cyl(LIGHT, x, y, z + step, r * 0.68, r * 0.68, 4, 10, 0)
    b.cyl(CORE, x, y, z + dir * 6.0, r * 0.36, r * 0.36, 2.5, 8, 0)
  } else if (axis === 1) {
    b.torus(BRASS, x + step * 0.72, y, z, r * 0.88, r * 0.19, 12, 6, 1)
    b.cyl(LIGHT, x + step, y, z, r * 0.68, r * 0.68, 4, 10, 1)
    b.cyl(CORE, x + dir * 6.0, y, z, r * 0.36, r * 0.36, 2.5, 8, 1)
  } else {
    b.torus(BRASS, x, y + step * 0.72, z, r * 0.88, r * 0.19, 12, 6, 2)
    b.cyl(LIGHT, x, y + step, z, r * 0.68, r * 0.68, 4, 10, 2)
    b.cyl(CORE, x, y + dir * 6.0, z, r * 0.36, r * 0.36, 2.5, 8, 2)
  }
}

// Compact chamfered triangular-shield / hex Arc Reactor tailored for Mark XLIX Rescue.
function buildRescueReactor(kit, spine) {
  const b = makeBuilder(kit, spine, 1, [0, 370, -202], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 370, -202], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Outer silver mounting cradle tucked into chest sternum
  b.polyDisc(DARK, 0, 2, -2, 72, 6, PI / 2)
  b.lathe(EDGE, 0, 2, 0, [[0, 74, DARK], [-10, 72, EDGE], [-20, 64, GOLD], [-26, 56, DARK]], 6, 0, true, false)
  // Rounded triangular Rescue core shroud (inverted shield silhouette)
  b.plate(GOLD, [[0, -68], [76, 46], [56, 62], [-56, 62], [-76, 46]], -23, -16, BRASS, 0, 0, DARK)
  b.polyRing(EDGE, 0, 4, -29, 60, 44, 11, 6, PI / 6, DARK)
  b.polyRing(GOLD, 0, 4, -27, 66, 58, 9, 6, PI / 6, BRASS)
  // Recessed glowing inner cyan/white chamber + radial stabilizers
  b.torus(LIGHT, 0, 4, -27.5, 39, 2.6, 24, 6, 0)
  b.polyDisc(LIGHT, 0, 4, -27, 43, 6, PI / 6)
  b.polyDisc(CORE, 0, 4, -29.5, 24, 6, PI / 6)
  b.polyDisc(CORE, 0, 4, -30.5, 14, 16, 0)
  for (let i = 0; i < 6; i++) {
    const a = PI / 6 + i * TAU / 6
    b.rod(i % 2 === 0 ? EDGE : DARK, [cos(a) * 20, 4 + sin(a) * 20, -30.5], [cos(a) * 46, 4 + sin(a) * 46, -30.5], 2.5, 2.1, 6)
  }
  b.done()
}

function buildRescueHelmet(kit, head, s) {
  const b = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
  })
  // Sweeping contoured champagne-gold cheek/temple trim wrapping flush along the sleek helmet
  const cheekRows = [
    [[54, 178, -68], [76, 174, -44], [94, 166, -12], [96, 158, 22]],
    [[64, 142, -74], [88, 138, -46], [103, 132, -10], [101, 126, 28]],
    [[58, 108, -72], [82, 104, -46], [96, 100, -10], [92, 98, 26]]
  ]
  b.surf(GOLD, cheekRows, false, false)
  // Sleek tapered metallic silver temple fin sweeping back toward the rear crown
  const finRows = [
    [[14, 224, -44], [28, 221, -24], [34, 214, 16], [28, 200, 62]],
    [[4, 232, -38], [14, 231, -18], [18, 225, 20], [14, 212, 68]],
    [[0, 234, -34], [0, 234, -14], [0, 229, 24], [0, 216, 72]]
  ]
  b.surf(SHELL, finRows, false, true)
  b.rod(GOLD, [18, 223, -36], [26, 206, 66], 3.2, 2.4, 8)
  // Collapsible crown seam bevel & forehead crest micro-node
  b.rod(EDGE, [34, 208, -68], [74, 184, -18], 3.0, 2.6, 8)
  // Stepped circular ear sensor hub with glowing cyan ring & swept aerodynamic winglet
  b.lathe(GOLD, 92, 124, 2, [[-10, 26, DARK], [-2, 25, GOLD], [6, 22, EDGE], [13, 18, DARK]], 18, 1, false, true)
  b.torus(BRASS, 100, 124, 2, 19, 2.6, 18, 6, 1)
  b.cyl(LIGHT, 105, 124, 2, 10, 9.5, 5, 14, 1)
  b.cyl(CORE, 107.5, 124, 2, 5.2, 5.2, 2.5, 10, 1)
  b.rbox(EDGE, 98, 134, 34, 10, 18, 46, 3, GOLD, -0.18, 0.22, -0.12, UNDER)
  // Collapsible rear neck collar shroud hugging helmet base
  b.rbox(SHELL, 34, 54, 86, 48, 42, 24, 7, EDGE, 0.26, 0.34, -0.08, DARK)
  b.rod(LIGHT, [14, 62, 96], [52, 48, 84], 2.4, 2.2, 6)
  b.done()
}

function buildRescueTorso(kit, spine, s) {
  const b = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
  })
  // Sculpted lavender-blue pectoral contour plate hugging outer/upper chest (no slab!)
  const pecRows = [
    [[58, 476, -158], [108, 474, -156], [156, 464, -138], [198, 444, -108]],
    [[64, 426, -196], [122, 422, -184], [174, 412, -154], [216, 396, -110]],
    [[62, 368, -206], [120, 366, -188], [168, 358, -156], [206, 346, -112]],
    [[48, 314, -190], [98, 312, -176], [142, 306, -148], [178, 296, -112]]
  ]
  b.surf(SHELL, pecRows, false, false)
  // Crisp champagne-gold collar arch & silver clavicle frame strut
  b.torus(GOLD, 0, 502, -4, 118, 7.2, 24, 8, 2, 0.14, PI * 0.68)
  b.rod(EDGE, [54, 476, -156], [186, 448, -112], 5.2, 4.4, 8)
  b.rod(GOLD, [64, 456, -174], [198, 424, -124], 4.8, 3.8, 8)
  b.rod(EDGE, [52, 314, -192], [170, 298, -116], 4.2, 3.6, 8)
  // Subtle luminous chest conduit lines branching from reactor to outer ribs
  b.rod(LIGHT, [66, 384, -199], [148, 404, -168], 2.5, 2.0, 6)
  b.rod(LIGHT, [62, 352, -199], [132, 336, -174], 2.3, 1.9, 6)
  // Oblique contoured waist rib chevrons (silver/champagne accents)
  for (let i = 0; i < 3; i++) {
    const y = 262 - i * 42
    const xOut = 166 - i * 10
    const zF = -152 + i * 7
    b.rbox(i === 1 ? EDGE : GOLD, xOut * 0.72, y, zF * 0.76, 82, 18, 28, 5, BRASS, 0.08, -0.58, 0.16, UNDER)
    b.rod(DARK, [xOut * 0.45, y - 6, zF - 6], [xOut * 0.96, y + 8, zF + 48], 3.2, 2.8, 6)
  }
  // 5 micro-reactors per side on torso (4 front/flank + 1 rear clavicle = 10 on torso total)
  microNode(b, 102, 434, -195, 10.5, 0, -1)
  microNode(b, 152, 392, -175, 10.0, 0, -1)
  microNode(b, 120, 326, -187, 9.5, 0, -1)
  microNode(b, 86, 252, -169, 8.8, 0, -1)
  microNode(b, 106, 514, 126, 9.2, 0, 1)
  // Rear curved shoulder-blade harness strake into backpack cradle
  b.rbox(EDGE, 88, 466, 138, 64, 34, 48, 8, GOLD, -0.22, 0.34, 0.18, DARK)
  b.done()
}

function buildRescueHip(kit, hip) {
  const b = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  // Sleek layered champagne-gold & silver pelvic belt ring (no bulky box!)
  b.torus(GOLD, 0, 42, -6, 174, 10, 24, 8, 2, 0.25, PI - 0.5)
  b.torus(EDGE, 0, 42, 6, 166, 9, 24, 8, 2, PI + 0.25, PI - 0.5)
  // Sculpted front center shield buckle + cyan micro-trim
  b.plate(SHELL, [[-44, 52], [44, 52], [28, -56], [0, -82], [-28, -56]], -132, -24, GOLD, 0, 0, UNDER)
  b.plate(GOLD, [[-26, 36], [26, 36], [14, -36], [0, -52], [-14, -36]], -138, -9, BRASS, 0, 0, UNDER)
  b.polyDisc(LIGHT, 0, 12, -142, 9.5, 6, PI / 6)
  for (const s of [-1, 1]) {
    b.rbox(EDGE, s * 168, 24, -12, 26, 62, 128, 7, GOLD, 0, 0, s * 0.22, UNDER)
    b.rod(SHELL, [s * 96, 36, -122], [s * 162, 12, -62], 6.5, 5.5, 8)
  }
  b.done()
}

function buildRescueShoulder(kit, guard, s) {
  const b = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
    m.position.y += k.hit * 0.016
    m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
  })
  // Sleek aerodynamic 2-piece curved Rescue pauldron hugging the deltoid (NO balloon sphere!)
  const capRows = [
    [[26, 76, -54], [52, 82, -24], [58, 82, 18], [32, 74, 54]],
    [[64, 50, -76], [96, 56, -34], [100, 56, 26], [68, 48, 72]],
    [[96, 2, -84], [122, 4, -36], [124, 4, 30], [98, -2, 78]],
    [[102, -46, -68], [120, -48, -26], [122, -48, 24], [100, -46, 64]]
  ]
  b.surf(SHELL, capRows, false, false)
  // Secondary champagne-gold lower flared cuff & silver leading-edge strake
  const cuffRows = [
    [[98, -30, -74], [126, -30, -28], [128, -30, 26], [100, -30, 70]],
    [[104, -74, -60], [124, -74, -22], [124, -74, 22], [102, -74, 56]]
  ]
  b.surf(GOLD, cuffRows, false, false)
  b.rbox(EDGE, 62, 68, -6, 38, 16, 108, 4, GOLD, 0, 0, -0.58, DARK)
  b.torus(EDGE, 98, -18, 0, 50, 5.2, 20, 6, 1, -0.5, PI * 0.72)
  b.rod(LIGHT, [98, 26, -68], [124, 14, -20], 2.4, 2.2, 6)
  // Shoulder micro-reactor node (1 per side = 2 total)
  microNode(b, 108, 18, -50, 8.8, 0, -1)
  b.done()
}

function buildRescueLimbs(kit, limb, s) {
  // Upper arm trim ring & bicep micro-strake
  const ar = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
  })
  ar.torus(EDGE, 14, -124, 0, 68, 5.5, 18, 6, 2)
  ar.torus(GOLD, 12, -236, 0, 60, 5.0, 18, 6, 2)
  ar.rbox(SHELL, 78, -172, 0, 22, 118, 54, 6, EDGE, 0, 0, 0.06, UNDER)
  ar.rod(LIGHT, [90, -128, -10], [86, -214, -10], 2.2, 2.0, 6)
  ar.done()

  // Sleek contoured Rescue forearm gauntlet + repulsor vane fins + micro-reactor
  const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
    m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
  })
  const gauntRows = [
    [[48, 86, -42], [76, 86, -18], [76, 86, 22], [46, 82, 42]],
    [[54, 18, -48], [86, 18, -22], [86, 18, 24], [52, 14, 48]],
    [[48, -56, -42], [78, -56, -18], [78, -56, 20], [46, -54, 40]],
    [[40, -104, -32], [64, -104, -14], [64, -104, 16], [38, -102, 30]]
  ]
  el.surf(SHELL, gauntRows, false, false)
  el.rbox(GOLD, 84, -8, 0, 16, 152, 34, 4, BRASS, 0, 0, -0.06, UNDER)
  el.rod(LIGHT, [92, 64, -10], [80, -76, -10], 2.8, 2.4, 6)
  // Double stepped champagne-gold & silver wrist stabilizer collar
  el.torus(GOLD, 4, -84, 0, 68, 4.8, 20, 6, 2)
  el.torus(EDGE, 4, -104, 0, 62, 4.2, 20, 6, 2)
  // Sleek outer aerodynamic finlet for hovering flight trim
  el.plate(EDGE, [[68, 58], [108, 24], [96, -58], [64, -44]], 18, 10, GOLD, 0.05, 0, UNDER)
  // Forearm micro-reactor node (1 per side = 2 total)
  microNode(el, 88, -20, 0, 8.2, 1, 1)
  el.done()

  // Thigh outer aerodynamic fairing over silver thigh base + micro-reactor
  const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
  })
  const thighRows = [
    [[42, 148, -68], [86, 148, -32], [88, 148, 32], [44, 144, 68]],
    [[48, 44, -76], [96, 44, -36], [96, 44, 34], [48, 40, 74]],
    [[42, -72, -68], [86, -72, -32], [86, -72, 30], [42, -70, 64]],
    [[34, -148, -56], [70, -148, -26], [70, -148, 24], [34, -146, 52]]
  ]
  th.surf(SHELL, thighRows, false, false)
  th.rbox(GOLD, 92, 46, -18, 20, 188, 38, 6, BRASS, 0.04, -0.22, -0.06, UNDER)
  th.rod(LIGHT, [98, 118, -30], [90, -34, -26], 2.2, 2.0, 6)
  // Thigh micro-reactor node (1 per side = 2 total)
  microNode(th, 94, 16, 4, 9.0, 1, 1)
  th.done()

  // Sculpted trapezoidal knee guard + sleek contoured shin greave + twin ankle vents + 2 micro-reactors
  const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
    m.rotation.x = -0.05 * k.glide
  })
  // Contoured Rescue knee armor cap
  kn.plate(SHELL, [[-38, 178], [38, 178], [46, 122], [28, 86], [-28, 86], [-46, 122]], -88, -24, GOLD, 0, 0, UNDER)
  kn.plate(EDGE, [[-24, 162], [24, 162], [28, 124], [0, 102], [-28, 124]], -94, -8, GOLD, 0, 0, UNDER)
  // Knee micro-reactor node (1 per side = 2 total)
  microNode(kn, 0, 134, -98, 9.5, 0, -1)
  // Curved aerodynamic shin front greave
  const shinRows = [
    [[-34, 86, -84], [0, 90, -96], [38, 86, -82], [68, 78, -42]],
    [[-32, -8, -80], [0, -8, -92], [38, -8, -78], [66, -12, -38]],
    [[-28, -112, -74], [0, -112, -86], [34, -110, -72], [60, -112, -36]],
    [[-24, -172, -68], [0, -172, -78], [30, -170, -64], [52, -168, -32]]
  ]
  kn.surf(SHELL, shinRows, false, false)
  kn.rbox(GOLD, 0, -34, -92, 18, 198, 16, 4, BRASS, 0.04, 0, 0, UNDER)
  kn.plate(EDGE, [[40, 76], [74, 48], [68, -118], [36, -104]], 24, 14, GOLD, 0.08, 1, UNDER)
  kn.torus(GOLD, 4, -148, 0, 62, 5.2, 18, 6, 2)
  kn.torus(EDGE, 4, -172, 0, 58, 4.5, 18, 6, 2)
  // Calf/shin outer micro-reactor node (1 per side = 2 total -> grand total 20!)
  microNode(kn, 72, -52, 8, 8.2, 1, 1)
  kn.done()

  // Sleek metallic boot toe cap, outer champagne-gold ankle disc & rear heel stabilizer
  const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
  })
  bt.rbox(GOLD, 0, -48, -138, 118, 34, 72, 10, BRASS, 0.16, 0, 0, DARK)
  bt.rbox(EDGE, 0, -56, -162, 86, 20, 32, 6, GOLD, 0.22, 0, 0, DARK)
  bt.cyl(GOLD, 74, -22, 4, 24, 22, 14, 16, 1)
  bt.torus(EDGE, 81, -22, 4, 18, 2.8, 16, 6, 1)
  bt.cyl(LIGHT, 82, -22, 4, 8, 8, 4, 12, 1)
  bt.rbox(SHELL, 0, -34, 96, 84, 34, 46, 8, EDGE, -0.22, 0, 0, DARK)
  bt.done()
}

// Iconic Mark XLIX Rescue dorsal backpack: central power carapace, twin thruster nacelles,
// 6 articulated layered airfoil wing-feathers per side, and stowed/hovering sentry drones!
function buildRescuePack(kit, spine, s) {
  // Build central streamlined dorsal backpack carapace once
  if (s > 0) {
    const core = makeBuilder(kit, spine, 1, [0, 398, 180], (m, _side, k, st) => {
      assemblyOffset(m, 1, [0, 398, 180], st.assembly, 1.15, 0, 0.08, 0.24)
      m.rotation.x = 0.04 + 0.08 * k.glide
    })
    // Tapered central spine housing in lavender-blue, silver & champagne gold
    const packRows = [
      [[-76, 108, -10], [-42, 122, 22], [42, 122, 22], [76, 108, -10]],
      [[-98, 36, 4], [-52, 44, 52], [52, 44, 52], [98, 36, 4]],
      [[-86, -48, 8], [-44, -52, 46], [44, -52, 46], [86, -48, 8]],
      [[-58, -124, -6], [-26, -132, 22], [26, -132, 22], [58, -124, -6]]
    ]
    core.surf(SHELL, packRows, false, true)
    core.rbox(EDGE, 0, 12, 54, 52, 186, 22, 8, GOLD, 0, 0, 0, DARK)
    core.polyRing(GOLD, 0, 32, 66, 24, 15, 7, 6, PI / 6, BRASS)
    core.polyDisc(LIGHT, 0, 32, 68, 15, 6, PI / 6)
    core.polyDisc(CORE, 0, 32, 69.5, 8.5, 10, 0)
    // Vertical spine energy bus & stabilizer fins
    core.rod(LIGHT, [0, -104, 62], [0, 10, 62], 3.8, 3.2, 8)
    for (const side of [-1, 1]) {
      core.rod(GOLD, [side * 56, 98, 22], [side * 42, -110, 26], 6.5, 5.0, 8)
      core.rbox(DARK, side * 78, 18, 24, 34, 148, 36, 6, EDGE, 0, side * 0.16, 0, DARK)
    }
    core.done()
  }

  // Per-side auxiliary thruster pod & airbrake vane (MMS538D32 backpack thruster silhouette)
  const pod = makeBuilder(kit, spine, s, [86, 336, 212], (m, side, k, st) => {
    assemblyOffset(m, side, [86, 336, 212], st.assembly, 1.16, 0.12, 0.06, 0.26)
    m.rotation.set(0.14 + 0.28 * k.glide, -side * 0.08, side * (-0.06 - 0.14 * k.glide))
  })
  pod.lathe(SHELL, 0, 0, 16, [
    [-98, 34, DARK], [-82, 28, GOLD], [-58, 38, EDGE], [8, 42, SHELL], [68, 36, SHELL], [90, 22, GOLD]
  ], 18, 2, false, true)
  pod.torus(GOLD, 0, 42, 16, 39, 4.5, 18, 6, 2)
  pod.torus(EDGE, 0, -68, 16, 36, 4.8, 18, 6, 2)
  pod.cyl(LIGHT, 0, -100, 16, 22, 16, 8, 14, 2)
  pod.cyl(CORE, 0, -102, 16, 12, 10, 4, 12, 2)
  pod.done()

  // Articulated 6-feather wing backpack (3 pairs x 2 layered airfoil feathers per side!)
  for (let j = 0; j < 6; j++) {
    const f = j / 5
    const anchor = [92 + j * 4, 448 - j * 24, 198 + j * 13]
    const w = makeBuilder(kit, spine, s, anchor, (m, side, k, st) => {
      assemblyOffset(m, side, anchor, st.assembly, 1.16, 0.14, 0.08, 0.25)
      const open = st.statue ? 0.18 : st.showcase ? 0.34 : clip(k.glide * 1.15 + 0.22 * k.hit)
      m.rotation.set(
        -0.18 * open - 0.06 * k.boost,
        -side * (0.42 - 0.26 * open),
        side * (0.94 - f * 1.24 - 0.30 * open + 0.04 * sin(k.t * 3.4 + j * 0.5))
      )
    })
    const len = 468 - f * 142
    const chord = 40 - f * 9
    // Pivoting mechanical root knuckle
    w.cyl(DARK, 0, 0, 0, 16, 15, 24, 12, 0)
    w.torus(GOLD, 0, 0, 11, 13, 3.0, 12, 6, 0)
    // Cambered airfoil outer shell (top & bottom surfaces)
    const upper = [
      [8, -chord * 0.45, -4], [len * 0.42, -chord * 0.85, -3], [len * 0.84, -chord * 0.35, -1], [len, 0, 0]
    ]
    const ridge = [
      [4, 0, 10], [len * 0.42, 0, 13], [len * 0.84, 0, 8], [len, 0, 0]
    ]
    const lower = [
      [8, chord * 0.48, -4], [len * 0.42, chord * 0.88, -3], [len * 0.84, chord * 0.38, -1], [len, 0, 0]
    ]
    w.surf(SHELL, [upper, ridge, lower], false, false)
    // Back side close sheet so wing feathers look solid from every angle
    const backMid = [
      [6, 0, -9], [len * 0.42, 0, -10], [len * 0.84, 0, -6], [len, 0, 0]
    ]
    w.surf(UNDER, [lower, backMid, upper], false, false)
    // Champagne-gold leading-edge spar & center energy displacer strip
    w.rod(GOLD, [10, chord * 0.44, 2], [len * 0.94, 4, 2], 4.2, 2.2, 6)
    w.rod(EDGE, [12, -chord * 0.42, 0], [len * 0.92, -3, 0], 3.2, 1.8, 6)
    w.plate(LIGHT, [[28, -5], [len * 0.78, -4], [len * 0.90, 0], [len * 0.78, 4], [28, 5]], 12.5, 4, CORE, 0, 0, LIGHT)
    w.cyl(CORE, len * 0.90, 0, 10, 5.2, 4.2, 4, 10, 0)
    w.done()
  }

  // Autonomous Energy Displacer Sentry Drone pod stowed above the wing roots (hovers gently in glide!)
  const dr = makeBuilder(kit, spine, s, [126, 524, 224], (m, side, k, st) => {
    assemblyOffset(m, side, [126, 524, 224], st.assembly, 1.18, 0.18, 0.14, 0.28)
    const active = st.statue ? 0 : st.showcase ? 0.35 : clip(k.glide * 1.2 + k.hit)
    m.position.x += side * active * 0.095
    m.position.y += active * (0.065 + 0.025 * sin(k.t * 4.2 + side))
    m.position.z += active * 0.04
    m.rotation.set(-0.22 * active, -side * (0.18 + 0.14 * sin(k.t * 1.8)), side * (-0.12 * active))
  })
  // Sleek hex-ring autonomous drone housing + central cyan displacer emitter + 3 finlets
  dr.lathe(SHELL, 0, 0, 0, [[-22, 34, DARK], [-8, 46, SHELL], [8, 46, GOLD], [20, 32, EDGE]], 6, 0, true, true)
  dr.polyRing(GOLD, 0, 0, -21, 38, 25, 6, 6, 0, BRASS)
  dr.polyDisc(LIGHT, 0, 0, -22, 23, 6, 0)
  dr.polyDisc(CORE, 0, 0, -23.5, 12, 10, 0)
  dr.polyDisc(LIGHT, 0, 0, 21, 18, 6, 0)
  for (let i = 0; i < 3; i++) {
    const a = PI / 2 + i * TAU / 3
    dr.rbox(EDGE, cos(a) * 52, sin(a) * 52, 2, 12, 34, 22, 3, GOLD, 0, 0, a - PI / 2, UNDER)
  }
  dr.done()
}

export default {
  index: 9,
  slug: "mark-xlix-rescue",
  title: "Mark XLIX · Rescue",
  spec: "Field Support · Repulsor",
  mark: "MK 49",
  codename: "Rescue",
  film: "Avengers: Endgame",
  group: "flight",
  cruise: 42,
  boost: 132,
  damage: 0.88,
  charge: 0.118,
  jet: [0.89, 1.53, 0.61],
  scale: 0.97,
  throttle: 4.3,
  run: 7.2,
  sprint: 13.0,
  carry: 0,
  gauntlet: 1,
  guard: 0.22,
  tip: "20 micro-reactors power 6 articulated displacer wings & sentry drone barrages.",
  underwater: true,
  waterLimit: Infinity,
  // Metallic lavender-royal blue, champagne gold, crisp silver titanium (finish[7] locked!).
  finish: [
    0x0a0d17, 0x243052, 0x2c4a9c, 0xd2d8e6,
    0xe0c482, 0x162452, 0x070b15, 0x75e4ff,
    0xebfcff, 0xbca060, 0xecd8a0, 0x687bb0
  ],
  zonePalette: [
    [0xdfc486, 1], 0, [0xd0d7e6, 2], [0xd0d7e6, 2],
    [0xdcc288, 1], 0, 0, [0xdfc486, 1],
    0, 0, 0, 0
  ],
  loadout: {
    flight: "standard",
    lmb: "Rapid Repulsor",
    rmb: "Precision Beam",
    s1: "Convergent RT",
    s2: "Sentry Drones",
    s3: null,
    s4: "Wing Fan Sweep",
    s5: "Aegis Dome",
    q: "Repulsor Slam",
    x: "Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.25,
    s2Count: 6,
    qRadius: 18,
    flameMult: 0
  },
  signature: {
    name: "Sentry Drone Halo",
    kind: "drone_halo",
    cooldown: 14,
    duration: 4.5,
    color: 0x5be8ff,
    desc: "Deploys 6 orbiting cyan sentry drones firing convergent beams."
  },
  build(bones, kit) {
    const {head, spine, hip, limbs} = bones
    buildRescueReactor(kit, spine)
    buildRescueHip(kit, hip)
    for (const limb of limbs) {
      const s = limb.s
      buildRescueHelmet(kit, head, s)
      buildRescueTorso(kit, spine, s)
      buildRescueShoulder(kit, limb.guard, s)
      buildRescueLimbs(kit, limb, s)
      buildRescuePack(kit, spine, s)
    }
    return kit.modules
  }
}
