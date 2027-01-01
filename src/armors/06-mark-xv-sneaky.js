import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI
} from './helpers.js'

const TAU = 2 * PI

// Helper: faceted lofted sleeve around Y axis with crisp dihedral normals for F-117 stealth armor.
function stealthLoft(b, cIdx, specs, sides = 8, rotOffset = PI / 8, xBias = 0, zBias = 0) {
  const rows = specs.map(([y, rx, rzF, rzB = rzF, ox = xBias, oz = zBias]) => {
    const row = []
    for (let i = 0; i < sides; i++) {
      const a = rotOffset + (i / sides) * TAU
      const ca = cos(a), sa = sin(a)
      // Angular stealth crease along diagonals + flat front/side facets
      const facet = 1 + 0.04 * cos(4 * a)
      const rz = sa < 0 ? rzF : rzB
      row.push([ox + ca * rx * facet, y, oz + sa * rz * facet])
    }
    return row
  })
  b.surf(cIdx, rows, true, true)
}

// Reference-accurate Mark XV · Sneaky (Iron Man 3, Hot Toys MMS 348, Phil Saunders ArtStation):
//   - F-117 Nighthawk faceted bluish-black stealth armor with dark brushed silver-steel trim
//   - Distinct CIRCULAR Arc Reactor in stepped faceted stealth bezel (NOT a slit!)
//   - Asymmetrical forearms: left (s>0) sensor/countermeasure LED pod, right (s<0) covert emitter rail
//   - Iconic flared "bell-bottom" angular calf/shin greaves with seam-split acoustic louvers
//   - 3-pair foldable delta stealth dorsal wing flaps + twin flat low-IR vector exhaust nozzles
function buildSneaky(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // ── 1. CIRCULAR STEALTH ARC REACTOR (Hot Toys MMS 348 — recessed circular RT, NOT slit) ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Faceted octagonal outer armor shroud framing the circular RT
  rt.polyRing(UNDER, 0, 0, 2, 92, 70, -18, 8, PI / 8, DARK)
  rt.polyRing(EDGE, 0, 0, -16, 86, 72, -10, 8, PI / 8, DARK)
  // Recessed dark turbine drum + brushed dark-silver beveled ring
  rt.lathe(DARK, 0, 0, 4, [[0, 74, DARK], [-12, 72, SHELL], [-24, 66, DARK], [-30, 58, EDGE]], 28, 0, true, false)
  rt.torus(GOLD, 0, 0, -29, 60, 6.2, 28, 8, 0)
  rt.polyRing(EDGE, 0, 0, -33, 56, 42, 8, 24, 0, DARK)
  rt.torus(LIGHT, 0, 0, -31.5, 41, 2.4, 24, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -30.5, 42, 24, 0)
  rt.polyDisc(CORE, 0, 0, -33.5, 24, 20, 0)
  // 10 crisp radial stator fins + 8 perimeter micro-fasteners
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU
    rt.rod(DARK, [cos(a) * 23, sin(a) * 23, -34.5], [cos(a) * 55, sin(a) * 55, -34.5], 2.7, 2.2, 6)
  }
  for (let i = 0; i < 8; i++) {
    const a = PI / 8 + (i / 8) * TAU
    rt.cyl(GOLD, cos(a) * 78, sin(a) * 78, -22, 3.0, 2.8, 7, 6, 0)
  }
  rt.done()

  // ── 2. STEALTH CHEST, COLLAR, ABDOMINAL CHEVRONS & CENTRAL SPINE KEEL (mirrored) ──
  for (const limb of limbs) {
    const s = limb.s
    // Faceted stealth hip belt & side tasset armor plates on hip bone
    const hp = makeBuilder(kit, hip, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 0.85, 0.06, -0.04, 0)
    })
    hp.rbox(GOLD, 118, 42, -108, 92, 24, 24, 5, EDGE, 0.14, -0.42, 0.24, DARK)
    hp.rbox(SHELL, 168, -4, -12, 34, 86, 134, 7, EDGE, 0, 0.04, 0.22, DARK)
    hp.rbox(UNDER, 84, 34, 118, 108, 42, 26, 5, EDGE, -0.1, 0.22, -0.12, DARK)
    hp.done()

    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Crisp F-117 dihedral faceted pectoral armor plate hugging torso clear of central RT
    tr.surf(SHELL, [
      [[84, 488, -142], [148, 496, -122], [220, 474, -84], [244, 456, -24]],
      [[88, 422, -184], [166, 434, -158], [238, 412, -98], [254, 398, -28]],
      [[78, 344, -188], [156, 356, -162], [222, 342, -104], [240, 326, -30]],
      [[54, 274, -166], [126, 286, -146], [186, 272, -98], [204, 258, -32]]
    ], false, false)
    // Secondary brushed-silver upper bevel trim panel across clavicle
    tr.rbox(GOLD, 140, 468, -138, 128, 28, 34, 6, EDGE, -0.22, -0.34, 0.24, UNDER)
    tr.rbox(ACCENT, 168, 398, -154, 118, 56, 26, 6, EDGE, -0.06, -0.44, 0.14, DARK)
    // Angled stealth intake louvers tucked beneath pec crease
    for (let i = 0; i < 3; i++) {
      const ly = 266 - i * 32
      const lx = 120 - i * 10
      const lz = -150 + i * 7
      tr.rbox(DARK, lx, ly, lz, 78, 16, 24, 3, EDGE, 0.22, -0.42, 0.28, VENT)
      tr.rbox(GOLD, lx + 4, ly + 4, lz - 11, 56, 5, 6, 1, EDGE, 0.22, -0.42, 0.28, DARK)
    }
    // Lower abdominal chevron flank plate
    tr.rbox(UNDER, 108, 148, -124, 98, 46, 26, 6, EDGE, 0.1, -0.46, 0.2, DARK)
    tr.rbox(ALLOY, 118, 198, -130, 112, 34, 24, 5, EDGE, 0.08, -0.44, 0.22, DARK)
    // High angular neck stealth collar cowling shielding sides & nape
    tr.rbox(SHELL, 112, 526, -34, 52, 48, 126, 8, EDGE, 0.12, -0.22, -0.38, DARK)
    tr.rbox(GOLD, 102, 542, -52, 18, 38, 78, 4, EDGE, 0.12, -0.22, -0.38, DARK)
    // Tactical recessed chest sensor micro-node
    tr.cyl(DARK, 134, 444, -172, 10, 9, 10, 6, 0)
    tr.cyl(LIGHT, 134, 444, -177, 5.5, 5.5, 4, 6, 0)

    // Rear low-IR dorsal spine chassis housing & F-22/F-117 flat rectangular vector exhaust nozzle
    tr.rbox(UNDER, 76, 386, 168, 114, 258, 74, 10, EDGE, 0.05, 0.12, -0.05, DARK)
    tr.rbox(SHELL, 82, 424, 196, 84, 164, 38, 8, GOLD, 0.08, 0.14, -0.04, DARK)
    // Flat angular stealth exhaust shroud (low-IR rectangular diffuser)
    tr.rbox(DARK, 72, 232, 186, 84, 62, 58, 6, EDGE, 0.26, 0.06, 0, VENT)
    tr.rbox(VENT, 72, 206, 196, 66, 20, 44, 3, DARK, 0.26, 0.06, 0, VENT)
    tr.rbox(LIGHT, 72, 210, 198, 48, 6, 8, 1, CORE, 0.26, 0.06, 0, LIGHT)
    // Vertical acoustic baffle fins inside exhaust slot
    for (const bx of [54, 72, 90]) {
      tr.rbox(EDGE, bx, 210, 194, 5, 22, 34, 1, DARK, 0.26, 0.06, 0, DARK)
    }
    tr.done()

    // ── 3. FACETED F-117 STEALTH HELMET (sharp angular planes, NO blocking face!) ──
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    // Razor stealth crown ridge sweeping cleanly front-to-back along top centerline
    hd.surf(SHELL, [
      [[0, 236, -68], [26, 224, -64], [52, 202, -48]],
      [[0, 260, -14], [32, 244, -10], [66, 214, 2]],
      [[0, 258, 52],  [34, 240, 56],  [70, 208, 58]],
      [[0, 226, 108], [28, 212, 104], [60, 184, 92]]
    ], false, false)
    // Brushed-silver stealth crest trim stripe along top ridge
    hd.rbox(GOLD, 12, 251, 20, 18, 14, 118, 3, EDGE, -0.06, 0, -0.2, DARK)
    // Angular brow deflector fin above eyes (kept well clear of eye slits!)
    hd.rbox(UNDER, 44, 194, -104, 62, 16, 46, 4, EDGE, 0.18, -0.38, -0.14, DARK)
    // Swept faceted temple & cheek stealth fairings
    hd.rbox(ACCENT, 88, 152, -26, 30, 74, 112, 6, EDGE, 0.08, -0.22, 0.18, DARK)
    hd.rbox(SHELL, 82, 86, -44, 24, 62, 82, 5, EDGE, 0.16, -0.36, 0.24, DARK)
    // Hexagonal faceted ear-hub sensor pod with tiny cyan telemetry dot
    hd.cyl(DARK, 96, 122, 4, 21, 17, 18, 6, 1)
    hd.polyRing(GOLD, 105, 122, 4, 18, 12, -4, 6, PI / 6, DARK)
    hd.cyl(LIGHT, 107, 122, 4, 7.5, 7.5, 5, 6, 1)
    // Rear stealth occipital wedge crest tapering into collar
    hd.rbox(UNDER, 42, 150, 112, 74, 88, 42, 8, EDGE, -0.22, 0.24, -0.1, DARK)
    hd.rbox(GOLD, 14, 178, 126, 20, 62, 22, 4, EDGE, -0.28, 0.1, 0, DARK)
    hd.done()

    // ── 4. FACETED STEALTH PAULDRONS (zero balloon spheres!) ──
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.016
      m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
    })
    // Crisp 3-plane swept stealth shoulder carapace wrapping front -> outer -> back
    sh.surf(SHELL, [
      [[18, 84, -84],  [66, 90, -76],  [96, 56, -86],  [94, -14, -76]],
      [[24, 104, -36], [88, 102, -26], [126, 58, -32], [116, -24, -26]],
      [[24, 100, 38],  [88, 98, 34],   [128, 54, 38],  [118, -22, 34]],
      [[18, 76, 88],   [64, 80, 82],   [98, 48, 88],   [92, -10, 74]]
    ], false, false)
    // Dark brushed-silver layered stealth outer fin & crest bevel
    sh.plate(GOLD, [[-68, -6], [-24, 62], [44, 66], [76, 12], [52, -32], [-46, -26]], 104, 16, EDGE, 0.06, 1, DARK)
    sh.rbox(UNDER, 114, 24, 62, 32, 64, 58, 6, EDGE, -0.18, 0.26, -0.22, DARK)
    // Recessed 6-sided stealth lateral micro-thruster port
    sh.cyl(DARK, 114, -12, -4, 20, 17, 14, 6, 1)
    sh.cyl(VENT, 120, -12, -4, 13, 12, 8, 6, 1)
    sh.cyl(LIGHT, 119, -12, -4, 5.5, 5.5, 5, 6, 1)
    sh.done()

    // ── 5. UPPER ARM CUFF & ASYMMETRICAL FOREARM GAUNTLETS (MMS 348 exact asymmetry!) ──
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
    })
    stealthLoft(ba, ALLOY, [
      [-126, 70, 72, 74],
      [-168, 78, 80, 82],
      [-228, 72, 74, 76]
    ], 8, PI / 8, 8, 0)
    ba.rbox(UNDER, 78, -172, 0, 22, 108, 64, 5, EDGE, 0, 0, 0.08, DARK)
    ba.rbox(GOLD, 72, -118, 0, 24, 20, 74, 4, EDGE, 0, 0, 0.08, DARK)
    ba.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
    })
    // Crisp faceted angular stealth forearm shell
    stealthLoft(el, SHELL, [
      [112, 66, 66, 68],
      [62,  76, 76, 78],
      [-18, 78, 74, 78],
      [-86, 68, 62, 66],
      [-114, 58, 52, 56]
    ], 8, PI / 8, 6, 0)
    // Sharp angular elbow spur shield
    el.rbox(GOLD, 64, 118, 38, 34, 78, 48, 6, EDGE, -0.22, 0.1, -0.14, DARK)
    // Faceted 8-sided wrist stabilization collar
    el.polyRing(GOLD, 6, -98, 0, 62, 52, 14, 8, PI / 8, DARK)
    if (s > 0) {
      // LEFT FOREARM (MMS 348 iconic asymmetry): specialized sensor / LED countermeasure tech pod!
      el.rbox(UNDER, 84, -8, -4, 34, 152, 72, 6, EDGE, 0, 0, 0.04, DARK)
      el.rbox(ACCENT, 98, 4, -4, 14, 118, 54, 3, GOLD, 0, 0, 0.04, DARK)
      // 3 crisp cyan recessed LED stealth telemetry indicators matching Hot Toys left-arm lights
      for (const dy of [-32, 0, 32]) {
        el.rbox(DARK, 104, dy + 4, -14, 8, 18, 18, 2, EDGE, 0, 0, 0.04, DARK)
        el.rbox(LIGHT, 107, dy + 4, -14, 4, 10, 10, 1, CORE, 0, 0, 0.04, LIGHT)
      }
      // Twin optical sensor apertures at wrist edge of left pod
      el.cyl(DARK, 96, -78, 14, 10, 9, 26, 8, 2)
      el.cyl(LIGHT, 96, -92, 14, 5.5, 5.5, 4, 8, 2)
      el.cyl(DARK, 96, -74, -16, 8, 7, 22, 8, 2)
    } else {
      // RIGHT FOREARM: sleek faceted covert emitter rail & swept low-profile stabilizer blade
      el.plate(GOLD, [[-26, 78], [20, 74], [30, -82], [-22, -74]], 82, 14, EDGE, 0.05, 1, DARK)
      el.rbox(DARK, 86, -24, 12, 22, 102, 26, 4, EDGE, 0, 0, 0.04, DARK)
      el.cyl(EDGE, 88, -68, 12, 9, 7, 42, 8, 2)
      el.cyl(LIGHT, 88, -90, 12, 5.2, 5.2, 4, 8, 2)
    }
    // Knuckle/hand back stealth wedge plate
    el.rbox(UNDER, 8, -148, 36, 86, 44, 24, 5, EDGE, 0.14, 0, 0, DARK)
    el.done()

    // ── 6. STEALTH THIGHS, ICONIC FLARED "BELL-BOTTOM" SHINS & WEDGE BOOTS ──
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.1, -0.05, 0.08)
    })
    // Crisp faceted angular thigh armor (kept slim on inner -X side to avoid leg clipping!)
    stealthLoft(th, SHELL, [
      [164, 88, 98, 98, 18, 0],
      [78,  96, 108, 108, 16, 0],
      [-28, 90, 98, 98, 12, 0],
      [-136, 78, 86, 86, 8, 0]
    ], 8, PI / 8)
    // Outer hip-pocket stealth dihedral fairing & sharp front crease blade
    th.rbox(GOLD, 102, 74, 4, 26, 152, 74, 6, EDGE, 0, 0, 0.09, DARK)
    th.rbox(ACCENT, 26, 44, -98, 42, 198, 26, 5, EDGE, 0.06, -0.1, 0, DARK)
    th.rbox(DARK, 94, -84, 8, 24, 64, 62, 5, EDGE, 0, 0, -0.08, RUBBER)
    th.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Sharp faceted angular kneecap wedge shield
    kn.rbox(GOLD, 10, 178, -86, 86, 84, 42, 8, EDGE, -0.18, 0, 0, DARK)
    kn.rbox(SHELL, 10, 184, -104, 52, 56, 22, 5, EDGE, -0.18, 0, 0, DARK)
    // Signature Mark XV FLARED "BELL-BOTTOM" angular stealth shin greaves (MMS 348 silhouette!)
    stealthLoft(kn, SHELL, [
      [132, 74, 82, 82, 6, 0],
      [48,  78, 84, 88, 8, 2],
      [-48, 92, 96, 104, 12, 8],
      [-146, 106, 108, 120, 16, 14],
      [-202, 98, 96, 110, 14, 12]
    ], 8, PI / 8)
    // Front split shin-guard seam line + dark recessed mechanical interior rod
    kn.rbox(GOLD, 16, -24, -98, 22, 276, 18, 4, EDGE, -0.09, 0, 0, DARK)
    kn.rbox(DARK, 16, -34, -92, 46, 240, 12, 3, VENT, -0.09, 0, 0, RUBBER)
    kn.rod(EDGE, [54, 72, -62], [68, -148, -76], 6.5, 5.5, 6)
    // Outer & rear swept acoustic-dampening calf thruster pods with cyan vent slits
    kn.rbox(UNDER, 88, -32, 44, 34, 198, 72, 7, EDGE, 0.14, 0.12, -0.08, DARK)
    kn.rbox(LIGHT, 94, -112, 58, 18, 12, 18, 2, CORE, 0.14, 0.12, -0.08, LIGHT)
    kn.rbox(DARK, 18, -126, 98, 66, 62, 46, 6, EDGE, 0.22, 0, 0, VENT)
    kn.done()

    // Wedge-shaped low-profile stealth boot cuff & rear vector-exhaust heel diffuser
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(UNDER, 10, 14, -42, 118, 42, 152, 9, EDGE, 0.2, 0, 0, DARK)
    bt.rbox(GOLD, 10, 4, -118, 92, 34, 92, 8, EDGE, 0.24, 0, 0, DARK)
    bt.rbox(DARK, 10, 4, 76, 86, 46, 56, 6, EDGE, -0.14, 0, 0, VENT)
    bt.rbox(LIGHT, 10, -8, 102, 52, 8, 10, 1, CORE, -0.14, 0, 0, LIGHT)
    bt.done()

    // ── 7. 3-PAIR FOLDABLE F-117 STEALTH DELTA WING PACK (dynamic glide/boost/brake sweep!) ──
    const wingSpecs = [
      // [xOff, yOff, zOff, spanLen, chordTop, chordBot, angleBase, spreadK]
      [82,  436, 198, 410, 62, 44,  0.08, 0.62],
      [114, 404, 212, 326, 54, 38,  0.24, 0.72],
      [138, 368, 224, 238, 44, 32,  0.40, 0.80]
    ]
    for (let j = 0; j < wingSpecs.length; j++) {
      const [wx, wy, wz, l, cw, cb, baseAng, spread] = wingSpecs[j]
      const wp = makeBuilder(kit, spine, s, [wx, wy, wz], (m, side, k, st) => {
        assemblyOffset(m, side, [wx, wy, wz], st.assembly, 1.16, 0.12, 0.06, 0.24)
        const flare = st.showcase ? 0.34 : k.glide
        m.rotation.set(
          -0.18 - 0.38 * flare - 0.24 * k.brake,
          -side * (0.24 + 0.14 * k.brake),
          side * (baseAng + spread * flare + 0.18 * k.boost)
        )
      })
      // Sharp faceted beveled stealth delta fin
      wp.plate(SHELL, [[-28, 26], [12, -l], [cw, -l + 96], [cb, -14], [0, 48]], 14, 18, EDGE, 0.05, 0, DARK)
      wp.plate(UNDER, [[4, -36], [cw * 0.85, -l + 118], [cb * 0.72, -48]], 18, 7, GOLD, 0.04, 0, DARK)
      wp.plate(LIGHT, [[14, -l + 132], [28, -l + 150], [20, -96], [10, -118]], 20, 4, LIGHT, 0, 0, LIGHT)
      // Hinge knuckle pin connecting cleanly into dorsal chassis
      wp.lathe(DARK, 4, -18, 12, [[-18, 12, EDGE], [0, 15, DARK], [18, 11, EDGE]], 10, 2, true, true)
      wp.done()
    }
  }

  return kit.modules
}

// Isolated armor module (owned by Armor Specialist 3).
export default {
  index: 6,
  slug: "mark-xv-sneaky",
  title: "Mark XV · Sneaky",
  spec: "Stealth · Adaptive Camouflage",
  mark: "MK 15",
  codename: "Sneaky",
  film: "Iron Man 3",
  group: "stealth",
  cruise: 44,
  boost: 134,
  damage: 0.85,
  charge: 0.118,
  jet: [0.6,1.16,0.5],
  scale: 1,
  throttle: 4.2,
  run: 7.2,
  sprint: 13.2,
  carry: 0,
  gauntlet: 0.95,
  guard: 0.15,
  tip: "Radar-evading stealth armor with circular RT. Press [5] for Optical Cloak.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x070a0f, // 0 RUBBER  - matte obsidian undersuit
    0x1b222c, // 1 DARK    - bluish-black stealth gunmetal frame
    0x2d3744, // 2 SHELL   - midnight bluish-slate primary (MMS 348)
    0x8c98a6, // 3 EDGE    - brushed stealth steel bevel trim
    0x596675, // 4 ACCENT  - medium gunmetal-steel stealth contrast panels
    0x161c24, // 5 UNDER   - deep shadowed charcoal-blue under-armor
    0x05070a, // 6 VENT    - low-IR louver black
    0x38b8e0, // 7 LIGHT   - UNCHANGED canonical cyan-blue LED glow
    0xe8f9ff, // 8 CORE    - crisp white-blue LED core (MMS 348)
    0x63707f, // 9 BRASS   - muted titanium collar/fastener alloy
    0x9aa6b4, // 10 GOLD   - satin brushed dark-silver accent panels
    0x394452  // 11 ALLOY  - secondary bluish-gunmetal plates
  ],
  zonePalette: [
    0,                 // 0 spine/torso (midnight bluish-slate)
    0,                 // 1 faceplate/inner
    [0x6f7c8c, 1],     // 2 guard/shoulders (brushed dark silver-steel)
    [0x3c4756, 1],     // 3 thigh (darker slate-steel)
    0,                 // 4 arm/bicep
    0,                 // 5 head/helmet
    [0x242c37, 1],     // 6 back flaps (matte dark stealth)
    0,                 // 7 hip/pelvis
    [0x242d38, 1],     // 8 hands/wrist
    [0x232b36, 1],     // 9 boot (dark wedge stealth)
    [0x6c7a89, 1],     // 10 elbow/forearm (dark silver asymmetric plates)
    [0x6d7b8a, 1]      // 11 knee/shin (dark silver flared greaves)
  ],
  loadout: {
    "flight": "stealth",
    "lmb": "Silent Pulse",
    "rmb": "Covert Beam",
    "s1": "Tight Unibeam",
    "s2": null,
    "s3": null,
    "s4": null,
    "s5": "Optical Cloak",
    "q": "Repulsor Slam",
    "x": null,
    "lmbMode": "repulsor",
    "rmbMode": "laser",
    "cloak": true,
    "s1Mult": 0.9,
    "s2Count": 0,
    "qRadius": 13,
    "flameMult": 0
  },
  signature: {
    name: "Ghost Phase EMP",
    kind: "stealth_emp",
    cooldown: 12,
    duration: 1.5,
    color: 0x52c8ff,
    desc: "Triggers stealth cloak alongside an electric EMP shock ring."
  },
  build(bones, kit) {
    return buildSneaky(bones, kit)
  }
}
