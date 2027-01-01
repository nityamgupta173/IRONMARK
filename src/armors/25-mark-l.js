import {
  makeBuilder, assemblyOffset,
  sin, cos, PI,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = PI * 2
const clip = x => (x < 0 ? 0 : x > 1 ? 1 : x)

// Iconic Mark L detachable hexagonal/pentagonal nanotech chest Arc Reactor housing.
function buildMk50Reactor(kit, spine) {
  const b = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Brushed silver nanite docking bezel flush on sternum
  b.lathe(DARK, 0, 2, 0, [[0, 84, DARK], [-11, 80, EDGE], [-22, 74, BRASS], [-27, 68, DARK]], 6, 0, true, false)
  // Crisp pentagon-styled inner shield rim nested inside hexagonal gold outer collar
  b.polyRing(GOLD, 0, 2, -28, 72, 53, 12, 6, 0, BRASS)
  b.polyRing(EDGE, 0, 2, -26, 77, 70, 9, 6, 0, DARK)
  b.polyRing(BRASS, 0, 2, -30, 52, 41, 8, 5, -PI / 2, DARK)
  // Glowing cyan-white recessed nanotech core + radial conduits
  b.torus(LIGHT, 0, 2, -28, 39, 2.8, 24, 6, 0)
  b.polyDisc(LIGHT, 0, 2, -27.5, 42, 5, -PI / 2)
  b.polyDisc(CORE, 0, 2, -30, 24, 18, 0)
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + PI / 6
    b.rod(DARK, [cos(a) * 24, 2 + sin(a) * 24, -30.5], [cos(a) * 51, 2 + sin(a) * 51, -30.5], 2.5, 2.2, 6)
    b.cyl(GOLD, cos(a) * 63, 2 + sin(a) * 63, -29.5, 3.1, 3.1, 5, 6, 0)
  }
  b.done()
}

function buildMk50Helmet(kit, head, s) {
  const b = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
  })
  // Sleek organic liquid-nanotech cheek/temple sweep (flush, zero blocky hinges!)
  const cheekRows = [
    [[56, 182, -62], [78, 178, -38], [94, 170, -6], [94, 160, 28]],
    [[64, 144, -68], [88, 140, -40], [101, 134, -4], [98, 128, 30]],
    [[56, 108, -68], [80, 104, -42], [94, 100, -6], [88, 96, 26]]
  ]
  b.surf(GOLD, cheekRows, false, false)
  // Smooth swept crimson crown aero-ridge hugging top of skull
  const crownRows = [
    [[16, 224, -40], [28, 220, -14], [30, 212, 22], [22, 198, 66]],
    [[4, 232, -34], [12, 231, -8], [14, 223, 26], [10, 210, 72]],
    [[0, 234, -30], [0, 234, -4], [0, 227, 30], [0, 214, 76]]
  ]
  b.surf(SHELL, crownRows, false, true)
  // Silver nano-seam fillet + subtle recessed ear hub with thin cyan LED ring
  b.rod(EDGE, [36, 206, -64], [76, 182, -16], 2.8, 2.4, 6)
  b.lathe(DARK, 92, 122, 4, [[-8, 23, DARK], [2, 21, GOLD], [9, 17, EDGE]], 16, 1, false, true)
  b.torus(BRASS, 99, 122, 4, 17, 2.6, 16, 6, 1)
  b.cyl(LIGHT, 102, 122, 4, 8, 8, 4, 12, 1)
  b.cyl(CORE, 104, 122, 4, 4.2, 4.2, 2, 8, 1)
  // Organic nanite flow collar framing rear jaw
  b.rbox(SHELL, 34, 52, 82, 46, 36, 20, 6, EDGE, 0.24, 0.34, -0.06, DARK)
  b.done()
}

function buildMk50Torso(kit, spine, s) {
  const b = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
  })
  // Sleek organic contoured crimson pectoral fairing hugging the chest muscle
  const pecRows = [
    [[64, 476, -156], [114, 474, -154], [164, 464, -134], [204, 444, -104]],
    [[72, 424, -195], [126, 420, -184], [178, 410, -152], [218, 394, -108]],
    [[66, 368, -206], [124, 366, -188], [172, 358, -154], [208, 344, -110]],
    [[52, 314, -190], [102, 312, -176], [146, 304, -146], [180, 294, -110]]
  ]
  b.surf(SHELL, pecRows, false, false)
  // Bleeding Edge luminous gold clavicle collar arches & brushed silver under-seams
  b.rod(GOLD, [60, 468, -158], [154, 496, -108], 7.0, 5.2, 8)
  b.rod(EDGE, [66, 456, -172], [176, 468, -124], 4.2, 3.6, 8)
  b.rod(GOLD, [54, 312, -192], [168, 298, -118], 5.0, 3.8, 8)
  // Signature MMS473D23 cyan LED nano-seam lines across chest & flanks
  b.rod(LIGHT, [78, 404, -196], [164, 434, -158], 3.0, 2.4, 6)
  b.rod(LIGHT, [68, 326, -192], [142, 342, -160], 2.8, 2.2, 6)
  b.rod(LIGHT, [72, 246, -166], [134, 266, -138], 2.5, 2.0, 6)
  // Sculpted abdominal/oblique interlocking crimson & gold armor ribs
  for (let i = 0; i < 3; i++) {
    const y = 264 - i * 44
    const xOut = 166 - i * 10
    const zF = -152 + i * 7
    b.rbox(i === 0 ? GOLD : SHELL, xOut * 0.72, y, zF * 0.76, 80, 19, 24, 5, i === 0 ? BRASS : EDGE, 0.08, -0.58, 0.16, UNDER)
  }
  // Stowed upper-trapezius nano-missile launcher ridge seams
  b.rbox(EDGE, 98, 502, 86, 56, 22, 74, 6, GOLD, -0.22, 0.24, -0.14, DARK)
  b.cyl(DARK, 100, 502, 50, 7, 7, 8, 8, 0)
  b.cyl(LIGHT, 100, 502, 46, 4.2, 4.2, 3, 8, 0)
  // Dorsal scapula nano-seam LED strip
  b.rod(LIGHT, [66, 456, 152], [132, 424, 156], 2.6, 2.2, 6)
  b.done()
}

function buildMk50Hip(kit, hip) {
  const b = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  // Sleek crimson/gold V-taper belt frame + silver hip seam trims
  b.torus(SHELL, 0, 44, -6, 174, 9.5, 24, 8, 2, 0.28, PI - 0.56)
  b.torus(EDGE, 0, 44, 6, 166, 8.5, 24, 8, 2, PI + 0.28, PI - 0.56)
  b.plate(GOLD, [[-48, 54], [48, 54], [30, -58], [0, -86], [-30, -58]], -132, -24, BRASS, 0, 0, UNDER)
  b.plate(SHELL, [[-30, 38], [30, 38], [16, -34], [0, -54], [-16, -34]], -138, -8, GOLD, 0, 0, UNDER)
  for (const s of [-1, 1]) {
    b.rbox(GOLD, s * 168, 24, -12, 24, 58, 122, 6, BRASS, 0, 0, s * 0.2, UNDER)
    b.rod(LIGHT, [s * 84, 38, -128], [s * 158, 12, -70], 2.4, 2.0, 6)
  }
  b.done()
}

function buildMk50Shoulder(kit, guard, s) {
  const b = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
    m.position.y += k.hit * 0.018
    m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
  })
  // Sleek liquid-formed crimson pauldron shell hugging deltoid (NOT gold, matching Infinity War Mk 50!)
  const capRows = [
    [[26, 78, -54], [54, 84, -22], [58, 84, 20], [30, 74, 56]],
    [[66, 50, -76], [98, 56, -34], [100, 56, 26], [68, 48, 72]],
    [[96, 2, -82], [122, 4, -36], [124, 4, 30], [98, -2, 76]],
    [[102, -46, -66], [118, -48, -26], [120, -48, 24], [100, -46, 62]]
  ]
  b.surf(SHELL, capRows, false, false)
  // Razor-clean gold collar edge trim + brushed silver lower strake + cyan seam glow
  b.rod(GOLD, [50, 74, -52], [108, 14, -4], 6.5, 5.2, 8)
  b.rod(EDGE, [98, -40, -64], [120, -42, 0], 4.8, 4.0, 8)
  b.rod(LIGHT, [62, 56, -62], [116, -2, -14], 3.2, 2.6, 6)
  b.torus(GOLD, 98, -18, 0, 49, 4.6, 18, 6, 1, -0.45, PI * 0.7)
  b.done()
}

function buildMk50Limbs(kit, limb, s) {
  // Upper arm: sleek crimson-trimmed gold bicep shell + silver nano-seam ring
  const ar = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
  })
  ar.torus(EDGE, 14, -120, 0, 68, 5.0, 18, 6, 2)
  ar.torus(SHELL, 12, -236, 0, 60, 5.0, 18, 6, 2)
  ar.rbox(SHELL, 78, -172, 0, 20, 114, 50, 6, GOLD, 0, 0, 0.05, UNDER)
  ar.rod(LIGHT, [89, -124, -12], [84, -216, -12], 2.4, 2.0, 6)
  ar.done()

  // Forearms: streamlined Mark L gauntlets with stowed morphing nanotech weapon profiles!
  // LEFT (s > 0): Shark Nano-Repulsor Cannon rails + hard-light shield buckler emitter!
  // RIGHT (s < 0): Twin-emitter hand cannon + retractable katar energy blade vane!
  const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
    m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
  })
  const gauntRows = [
    [[48, 86, -42], [78, 86, -18], [78, 86, 22], [46, 82, 42]],
    [[54, 18, -48], [88, 18, -22], [88, 18, 24], [52, 14, 48]],
    [[48, -56, -42], [78, -56, -18], [78, -56, 20], [46, -54, 40]],
    [[40, -104, -32], [64, -104, -14], [64, -104, 16], [38, -102, 30]]
  ]
  el.surf(SHELL, gauntRows, false, false)
  el.plate(GOLD, [[-16, 66], [16, 66], [20, -68], [-16, -68]], 86, 10, BRASS, 0.04, 1, UNDER)
  el.torus(GOLD, 4, -84, 0, 68, 4.8, 20, 6, 2)
  el.torus(EDGE, 4, -104, 0, 62, 4.0, 20, 6, 2)
  el.rod(LIGHT, [90, 62, -12], [80, -76, -12], 3.2, 2.6, 6)
  if (s > 0) {
    // Sleek stowed Shark Nano-Repulsor Cannon dorsal twin jaws + glowing aperture
    el.rbox(SHELL, 94, 4, -16, 18, 152, 26, 5, GOLD, 0, 0, 0.04, UNDER)
    el.rbox(SHELL, 94, 4, 16, 18, 152, 26, 5, GOLD, 0, 0, 0.04, UNDER)
    el.rbox(EDGE, 98, -24, 0, 12, 82, 18, 3, DARK, 0, 0, 0.04, UNDER)
    el.cyl(LIGHT, 94, -76, 0, 8.5, 6.5, 8, 12, 2)
    el.cyl(CORE, 94, -80, 0, 4.5, 4.0, 3, 10, 2)
  } else {
    // Twin-barrel hand-cannon ribs + sleek recessed nano-blade spine
    for (const dz of [-14, 14]) {
      el.cyl(EDGE, 92, -18, dz, 7.5, 6.5, 118, 12, 2)
      el.cyl(DARK, 92, -78, dz, 9.0, 8.5, 14, 10, 2)
      el.cyl(LIGHT, 92, -85, dz, 5.2, 4.8, 4, 10, 2)
    }
    el.plate(EDGE, [[84, 58], [108, 16], [102, -62], [80, -48]], 0, 8, LIGHT, 0, 1, GOLD)
  }
  el.done()

  // Deployable animated Hard-Light Shield Emitter (left, s > 0) / Katar Nano-Blade (right, s < 0)!
  const wp = makeBuilder(kit, limb.elbow, s, [96, -155, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [96, -155, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
    const active = st.statue ? 0 : st.showcase ? 0.25 : clip(k.hit * 1.15)
    if (side > 0) {
      // Expand compact hard-light buckler crest cleanly on hit/combat!
      const sc = 0.22 + 0.78 * active
      m.scale.set(1, sc, sc)
      m.position.x += active * 0.032
    } else {
      // Slide retracted katar nano-blade slightly forward past wrist during strikes!
      const sc = 0.35 + 0.65 * active
      m.scale.set(1, sc, 1)
      m.position.y -= active * 0.095
    }
  })
  if (s > 0) {
    wp.plate(LIGHT, [[0, 118], [88, 62], [116, -24], [62, -108], [0, -124], [-62, -108], [-116, -24], [-88, 62]], 22, 6, CORE, 0, 1, LIGHT)
    wp.torus(GOLD, 18, -4, 0, 96, 4.5, 6, 6, 1, 0, TAU)
  } else {
    wp.plate(EDGE, [[-18, 84], [18, 84], [24, -14], [0, -184], [-24, -14]], 8, 10, LIGHT, 0, 1, GOLD)
    wp.plate(LIGHT, [[-6, 18], [6, 18], [8, -118], [0, -162], [-8, -118]], 13, 4, CORE, 0, 1, LIGHT)
  }
  wp.done()

  // Thigh outer crimson sculpted strake framing the gold thigh zone + cyan LED seam
  const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
  })
  const thighRows = [
    [[42, 148, -68], [88, 148, -32], [90, 148, 32], [44, 144, 68]],
    [[48, 44, -76], [98, 44, -36], [98, 44, 34], [48, 40, 74]],
    [[42, -72, -68], [88, -72, -32], [88, -72, 30], [42, -70, 64]],
    [[34, -148, -56], [72, -148, -26], [72, -148, 24], [34, -146, 52]]
  ]
  th.surf(SHELL, thighRows, false, false)
  th.rbox(EDGE, 94, 42, -18, 16, 184, 30, 5, GOLD, 0.04, -0.22, -0.05, UNDER)
  th.rod(LIGHT, [98, 114, -32], [90, -44, -26], 2.8, 2.2, 6)
  th.done()

  // Knee cap + sleek contoured crimson shin greave + gold calf trim + cyan seam LED
  const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
    m.rotation.x = -0.05 * k.glide
  })
  kn.plate(SHELL, [[-38, 178], [38, 178], [46, 120], [26, 86], [-26, 86], [-46, 120]], -88, -24, GOLD, 0, 0, UNDER)
  kn.plate(GOLD, [[-22, 160], [22, 160], [26, 124], [0, 102], [-26, 124]], -94, -8, BRASS, 0, 0, UNDER)
  kn.rod(LIGHT, [-20, 128, -98], [20, 128, -98], 3.0, 3.0, 6)
  const shinRows = [
    [[-34, 86, -84], [0, 90, -96], [38, 86, -82], [68, 78, -42]],
    [[-32, -8, -80], [0, -8, -92], [38, -8, -78], [66, -12, -38]],
    [[-28, -112, -74], [0, -112, -86], [34, -110, -72], [60, -112, -36]],
    [[-24, -172, -68], [0, -172, -78], [30, -170, -64], [52, -168, -32]]
  ]
  kn.surf(SHELL, shinRows, false, false)
  kn.rbox(GOLD, 0, -34, -92, 16, 198, 14, 4, BRASS, 0.04, 0, 0, UNDER)
  kn.plate(GOLD, [[40, 74], [74, 46], [68, -118], [36, -104]], 24, 14, BRASS, 0.08, 1, UNDER)
  kn.rod(LIGHT, [74, 34, -4], [64, -98, -2], 2.5, 2.0, 6)
  kn.torus(GOLD, 4, -148, 0, 62, 4.8, 18, 6, 2)
  kn.torus(EDGE, 4, -172, 0, 58, 4.0, 18, 6, 2)
  kn.done()

  // Armored boot with Mark L magnetic nanotech foot clamps (retract smoothly into aero fins in flight!)
  const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
  })
  bt.rbox(SHELL, 0, -48, -138, 118, 34, 72, 10, GOLD, 0.16, 0, 0, DARK)
  bt.rbox(GOLD, 0, -56, -162, 86, 20, 32, 6, BRASS, 0.22, 0, 0, DARK)
  bt.cyl(GOLD, 74, -22, 4, 23, 21, 12, 14, 1)
  bt.cyl(EDGE, 80, -22, 4, 14, 14, 5, 12, 1)
  bt.done()

  const clamp = makeBuilder(kit, limb.boot, s, [0, -78, -68], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -78, -68], st.assembly, 0.45, 0.05, -0.06, 0.08)
    const lock = st.statue ? 0 : clip(1 - k.glide * 1.4)
    m.rotation.x = 0.08 - 0.18 * (1 - lock)
    m.position.y -= lock * 0.012
  })
  for (const side of [-1, 1]) {
    // Articulated magnetic foot-clamp jaws hugging front toe & ankle sides (Q-Ship clamp silhouette!)
    clamp.rbox(EDGE, side * 66, 0, -34, 18, 22, 74, 4, DARK, 0.18, -side * 0.18, 0, DARK)
    clamp.rbox(GOLD, side * 62, -16, -68, 14, 18, 38, 3, BRASS, 0.36, -side * 0.22, 0, DARK)
    clamp.rbox(EDGE, side * 56, 2, 112, 18, 26, 46, 4, DARK, -0.24, side * 0.16, 0, DARK)
  }
  clamp.done()
}

// Signature Bleeding Edge dorsal wing pack: sleek crimson/gold central spine dock,
// twin attachable MMS473D23 Nano-Boosters, & sweeping organic nano-wings with 6 integrated plasma nozzles!
function buildMk50Pack(kit, spine, s) {
  if (s > 0) {
    const hub = makeBuilder(kit, spine, 1, [0, 404, 178], (m, _side, k, st) => {
      assemblyOffset(m, 1, [0, 404, 178], st.assembly, 1.15, 0, 0.08, 0.24)
      m.rotation.x = 0.04 + 0.08 * k.glide
    })
    const packRows = [
      [[-72, 108, -10], [-36, 122, 18], [36, 122, 18], [72, 108, -10]],
      [[-92, 34, 2], [-44, 44, 44], [44, 44, 44], [92, 34, 2]],
      [[-78, -50, 6], [-36, -54, 40], [36, -54, 40], [78, -50, 6]],
      [[-50, -124, -6], [-22, -132, 18], [22, -132, 18], [50, -124, -6]]
    ]
    hub.surf(SHELL, packRows, false, true)
    hub.rbox(GOLD, 0, 8, 46, 42, 182, 18, 6, BRASS, 0, 0, 0, DARK)
    hub.rod(LIGHT, [0, -82, 56], [0, 92, 56], 3.8, 3.2, 8)
    for (const side of [-1, 1]) {
      hub.rbox(EDGE, side * 58, 34, 26, 22, 118, 22, 5, DARK, 0, side * 0.14, 0, DARK)
    }
    hub.done()
  }

  // Twin lower dorsal MMS473D23 Nano-Boosters angled cleanly below the sweeping wing roots
  const bst = makeBuilder(kit, spine, s, [72, 316, 212], (m, side, k, st) => {
    assemblyOffset(m, side, [72, 316, 212], st.assembly, 1.18, 0.12, 0.06, 0.28)
    m.rotation.set(0.16 + 0.34 * k.glide + 0.12 * k.boost, -side * 0.08, side * (-0.1 - 0.14 * k.glide))
  })
  bst.lathe(SHELL, 0, 0, 14, [
    [-108, 34, DARK], [-90, 26, GOLD], [-62, 38, SHELL], [12, 42, SHELL], [72, 32, GOLD], [94, 18, EDGE]
  ], 18, 2, false, true)
  bst.torus(GOLD, 0, 44, 14, 38, 4.5, 16, 6, 2)
  bst.torus(EDGE, 0, -76, 14, 34, 4.5, 16, 6, 2)
  bst.cyl(LIGHT, 0, -110, 14, 23, 17, 8, 14, 2)
  bst.cyl(CORE, 0, -112, 14, 12, 10, 4, 12, 2)
  bst.rbox(GOLD, 42, -16, 20, 12, 76, 36, 3, BRASS, 0.06, 0.22, -0.18, DARK)
  bst.done()

  // Sleek Bleeding Edge sweeping nano-wing with cambered airfoil surfaces & 6 integrated plasma nozzles!
  const pivot = makeBuilder(kit, spine, s, [104, 428, 184], (m, side, k, st) => {
    assemblyOffset(m, side, [104, 428, 184], st.assembly, 1.18, 0.14, 0.08, 0.28)
    const open = st.statue ? 0.24 : st.showcase ? 0.42 : clip(k.glide * 1.65 + 0.18 * k.boost)
    m.rotation.set(-0.26 * (1 - open) - 0.14 * k.boost, -side * (0.28 - 0.08 * open), side * (-1.12 + open * 1.22))
  })
  // Pivoting root knuckle collar
  pivot.cyl(DARK, 0, -8, 14, 22, 20, 32, 12, 0)
  pivot.torus(GOLD, 0, -8, 26, 18, 4.0, 14, 6, 0)
  // Cambered swept Bleeding Edge nano-wing primary blade (620mm span!)
  const wLow = [
    [6, -68, 4], [148, -42, 6], [326, -12, 8], [496, 18, 6], [620, 44, 4]
  ]
  const wMid = [
    [2, -8, 24], [156, 36, 26], [338, 48, 22], [504, 52, 16], [620, 44, 4]
  ]
  const wTop = [
    [6, 38, 6], [164, 124, 6], [352, 114, 6], [520, 88, 4], [620, 44, 4]
  ]
  pivot.surf(SHELL, [wLow, wMid, wTop], false, false)
  // Closed back surface so wing has clean volume from front & rear angles
  const wBack = [
    [4, -8, -6], [154, 34, -8], [336, 46, -6], [502, 50, -4], [620, 44, 4]
  ]
  pivot.surf(UNDER, [wTop, wBack, wLow], false, false)
  // Sweeping gold mid-wing vane, brushed silver leading spar & cyan plasma core strip
  pivot.rod(GOLD, [24, 36, 18], [588, 52, 10], 7.0, 3.0, 8)
  pivot.rod(EDGE, [12, 42, 10], [166, 124, 10], 5.5, 4.5, 8)
  pivot.rod(EDGE, [166, 124, 10], [612, 46, 6], 4.8, 2.4, 8)
  pivot.plate(GOLD, [[42, 12], [176, 102], [496, 74], [438, 34], [186, -2]], 25, 9, BRASS, 0, 0, UNDER)
  pivot.plate(LIGHT, [[64, 32], [498, 64], [468, 48], [84, 18]], 28, 5, CORE, 0, 0, LIGHT)
  // 6 integrated angled plasma thruster nozzles along the trailing chord!
  for (let j = 0; j < 6; j++) {
    const f = j / 5
    const x = 92 + f * 412
    const y = -36 + f * 58
    pivot.lathe(DARK, x, y, 16, [[-34, 13.5, BRASS], [-12, 17, DARK], [22, 14.5, EDGE]], 14, 2, false, true)
    pivot.cyl(LIGHT, x, y - 36, 16, 10.5, 8.5, 9, 12, 2)
    pivot.cyl(CORE, x, y - 39, 16, 5.5, 5.0, 3, 10, 2)
  }
  pivot.done()
}

export default {
  index: 25,
  slug: "mark-l",
  title: "Mark L",
  spec: "Bleeding Edge · Nano",
  mark: "MK 50",
  codename: "Bleeding Edge",
  film: "Avengers: Infinity War",
  group: "flight",
  cruise: 46,
  boost: 146,
  damage: 0.95,
  charge: 0.135,
  jet: [0.88, 1.39, 0.83],
  scale: 1,
  throttle: 4.5,
  run: 7.4,
  sprint: 13.4,
  carry: 0.93,
  gauntlet: 1,
  guard: 0.22,
  tip: "Sweeping nano-wings & twin boosters. Shape-shifted blades, shield & cannons.",
  underwater: true,
  waterLimit: Infinity,
  // Hot-rod Infinity War crimson, luminous Bleeding Edge gold, brushed silver nano-underlayer (finish[7] locked!).
  finish: [
    0x09080d, 0x2d2b36, 0xcc121f, 0xc6ced9,
    0xf0c658, 0x640b15, 0x060508, 0x68edff,
    0xecfeff, 0xd4a440, 0xf8d774, 0x9c7632
  ],
  zonePalette: [
    0, 0, 0, [0xebbf54, 1],
    [0xebbf54, 1], 0, 0, 0,
    0, 0, 0, 0
  ],
  loadout: {
    flight: "nano",
    lmb: "Nano-Cannon",
    rmb: "Focus Lasers",
    s1: "Max Unibeam",
    s2: "Nano-Missiles",
    s3: null,
    s4: "Blade Sweep",
    s5: "Hard-Light Shield",
    q: "Repulsor Slam",
    x: "Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.3,
    s2Count: 6,
    qRadius: 18,
    flameMult: 0
  },
  signature: {
    name: "Zero-Cannon Cryo & Hex",
    kind: "zero_cannon",
    cooldown: 12,
    duration: 1.3,
    color: 0x7ef2ff,
    desc: "Dorsal nano-cannon cryo beam paired with a forward hex shield."
  },
  build(bones, kit) {
    const {head, spine, hip, limbs} = bones
    buildMk50Reactor(kit, spine)
    buildMk50Hip(kit, hip)
    for (const limb of limbs) {
      const s = limb.s
      buildMk50Helmet(kit, head, s)
      buildMk50Torso(kit, spine, s)
      buildMk50Shoulder(kit, limb.guard, s)
      buildMk50Limbs(kit, limb, s)
      buildMk50Pack(kit, spine, s)
    }
    return kit.modules
  }
}
