import {
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, makeBuilder, assemblyOffset
} from './helpers.js'

const TAU = 2 * PI

// Segmented curved skeletal exoskeleton rib arc following torso curve (in mm).
function ribArc(b, cIdx, yIn, yOut, xIn, xOut, zIn, zOut, r0, r1, segs = 3) {
  let px = xIn, py = yIn, pz = zIn
  for (let i = 1; i <= segs; i++) {
    const t = i / segs
    const bulge = sin(t * PI) * 14
    const nx = xIn + (xOut - xIn) * t
    const ny = yIn + (yOut - yIn) * t
    const nz = zIn + (zOut - zIn) * t - bulge
    const ra = r0 + (r1 - r0) * ((i - 1) / segs)
    const rb = r0 + (r1 - r0) * t
    b.rod(cIdx, [px, py, pz], [nx, ny, nz], ra, rb, 8)
    px = nx; py = ny; pz = nz
  }
}

function buildBonesArmor(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // 1. Sleek Circular Skeletal Arc Reactor (Hot Toys MMS251 style)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -205], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -205], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.lathe(DARK, 0, 0, 0, [[0, 74, DARK], [-12, 70, GOLD], [-24, 62, DARK]], 24, 0, true, false)
  rt.torus(GOLD, 0, 0, -25, 62, 6.5, 24, 8, 0)
  rt.torus(EDGE, 0, 0, -27, 49, 2.8, 24, 6, 0)
  rt.polyDisc(VENT, 0, 0, -22, 48, 24, 0)
  rt.polyDisc(LIGHT, 0, 0, -25, 46, 24, 0)
  rt.polyDisc(CORE, 0, 0, -28, 26, 20, 0)
  // Skeletal clamp spokes & 3 magnetic lock lugs
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6
    rt.rod(DARK, [cos(a) * 24, sin(a) * 24, -29], [cos(a) * 58, sin(a) * 58, -29], 2.8, 2.4, 6)
    if (i % 2 === 0) {
      rt.rbox(GOLD, cos(a) * 66, sin(a) * 66, -24, 16, 12, 16, 2.5, DARK, 0, 0, a, DARK)
    }
  }
  rt.done()

  // Center skeletal spine vertebrae column & sternum keel (single copy)
  const spC = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Central sternum spine strut connecting RT to pelvic snap-ring
  spC.rod(GOLD, [0, 304, -184], [0, 128, -162], 11, 9, 8)
  for (let i = 0; i < 4; i++) {
    const y = 264 - i * 38
    spC.rbox(i % 2 === 0 ? GOLD : DARK, 0, y, -178 + i * 5, 46, 14, 22, 3, EDGE, 0.1, 0, 0, DARK)
  }
  // Exposed segmented mechanical vertebrae column on dorsal (+Z) back
  spC.rod(DARK, [0, 502, 124], [0, 114, 108], 13, 12, 8)
  for (let i = 0; i < 7; i++) {
    const vy = 478 - i * 56
    const vz = 148 + (i < 4 ? i * 7 : (6 - i) * 7)
    spC.rbox(i % 2 === 0 ? GOLD : SHELL, 0, vy, vz, 62 - i * 2, 22, 38, 5, DARK, 0.12, 0, 0, DARK)
    spC.rod(EDGE, [-38, vy, vz - 6], [38, vy, vz - 6], 4.5, 4.5, 6)
  }
  // Exposed skeletal neck magnetic collar ring
  spC.torus(GOLD, 0, 514, -4, 112, 8, 22, 6, 2)
  spC.done()

  // Skeletal iliac pelvic bone frame & central snap-ring (single copy)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.torus(GOLD, 0, 68, -6, 152, 8.5, 22, 6, 2)
  hp.rbox(SHELL, 0, 4, -126, 92, 92, 42, 10, GOLD, 0.14, 0, 0, DARK)
  hp.rbox(DARK, 0, -14, 112, 162, 58, 36, 8, GOLD, -0.1, 0, 0, DARK)
  hp.done()

  // Lightweight skeletal helmet crown ridge & occipital frame (single copy)
  const hdC = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  hdC.rbox(GOLD, 0, 224, 6, 20, 14, 148, 3.5, DARK, 0.06, 0, 0, DARK)
  hdC.rbox(DARK, 0, 142, 108, 42, 112, 22, 4, GOLD, -0.1, 0, 0, DARK)
  hdC.rbox(GOLD, 0, 186, -104, 72, 12, 18, 2.5, DARK, 0.2, 0, 0, DARK)
  hdC.done()

  for (const limb of limbs) {
    const s = limb.s

    // 2. Helmet exposed gold cheekbone frame & open magnetic ear ring
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.rod(GOLD, [32, 112, -98], [86, 118, -32], 5.5, 5, 8)
    hd.rod(GOLD, [46, 68, -86], [86, 88, -12], 5, 4.5, 8)
    hd.torus(GOLD, 96, 122, 2, 23, 5, 20, 6, 1)
    hd.cyl(DARK, 94, 122, 2, 14, 14, 12, 14, 1)
    hd.cyl(LIGHT, 101, 122, 2, 5.5, 5.5, 4, 10, 1)
    hd.done()

    // 3. Exposed Skeletal Ribcage Torso & Magnetic Clavicle Collar Struts
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      m.position.x += side * k.hit * 0.008 // subtle modular flex!
    })
    // 4 curved gold exoskeleton ribs wrapping across chest/abdomen
    ribArc(tr, GOLD, 444, 422, 72, 198, -196, -86, 8.5, 7.5, 3)
    ribArc(tr, GOLD, 342, 326, 68, 192, -194, -84, 7.5, 6.5, 3)
    ribArc(tr, BRASS, 258, 252, 42, 166, -172, -78, 6.5, 5.5, 3)
    ribArc(tr, GOLD, 186, 192, 36, 152, -162, -76, 6.0, 5.2, 3)
    // Exposed clavicle bridge bar & outer vertical scapula strut
    tr.rod(GOLD, [64, 496, -126], [164, 488, -28], 10, 9, 8)
    tr.rod(DARK, [164, 488, -28], [168, 224, -46], 9, 8, 8)
    // Sleek slim black outer chest rib armor slat
    tr.rbox(SHELL, 134, 404, -172, 62, 118, 22, 6, DARK, -0.14, -0.32, -0.12, DARK)
    tr.rbox(LIGHT, 138, 412, -184, 26, 5, 5, 1.2, CORE, -0.14, -0.32, -0.12, LIGHT)
    // Magnetic seam indicator discs at chest/shoulder & hip junctions
    tr.cyl(GOLD, 168, 466, -108, 13, 12, 10, 12, 0)
    tr.cyl(LIGHT, 168, 466, -114, 5.5, 5.5, 4, 10, 0)
    tr.done()

    // 4. Open-Truss Modular Twin Thruster Pack (agile stripped-down skeleton harness!)
    const pk = makeBuilder(kit, spine, s, [112, 414, 188], (m, side, k, st) => {
      assemblyOffset(m, side, [112, 414, 188], st.assembly, 1.14, 0.12, 0.06, 0.24)
      m.rotation.set(-0.18 * k.glide, -side * 0.18 * k.glide, side * (-0.18 - 0.36 * k.glide))
    })
    // Exposed triangulated gold & gunmetal tubular truss frame
    pk.rod(GOLD, [-48, 84, -22], [116, 132, 44], 9.5, 7.5, 8)
    pk.rod(GOLD, [-44, -14, -22], [112, -26, 42], 9.5, 7.5, 8)
    pk.rod(DARK, [116, 132, 44], [112, -26, 42], 8.5, 8, 8)
    pk.rod(BRASS, [-22, 74, -6], [112, -26, 42], 6.0, 5.5, 8)
    // Sleek minimal black aero vane attached to outer truss
    pk.plate(SHELL, [[28, 106], [164, 122], [148, 62], [44, 24]], 40, 10, GOLD, 0.04, 0, DARK)
    // Compact high-efficiency micro-thruster pod & glowing gold nozzle
    pk.lathe(DARK, 112, -52, 42, [
      [-42, 26, DARK], [-26, 20, GOLD], [18, 22, SHELL], [34, 16, DARK]
    ], 16, 2, false, true)
    pk.torus(GOLD, 112, -74, 42, 22, 3.5, 16, 6, 2)
    pk.cyl(LIGHT, 112, -94, 42, 16, 12, 8, 12, 2)
    pk.done()

    // 5. Open-Frame Modular Skeleton Pauldrons (zero heavy domes!)
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.x += side * k.hit * 0.012
      m.position.y += k.hit * 0.014
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Exposed gold magnetic snap-ring shoulder collar
    sh.torus(GOLD, 84, -12, 0, 58, 7, 20, 6, 1, -0.9, PI * 1.45)
    sh.rod(GOLD, [64, 68, -48], [116, -24, 0], 6.5, 5.5, 8)
    sh.rod(GOLD, [64, 68,  48], [116, -24, 0], 6.5, 5.5, 8)
    // Narrow hovering matte-black armor slat suspended over skeleton arch
    const capRows = [
      [[ 78, 76, -54], [ 96, 82, 0], [ 78, 76, 54]],
      [[118, 24, -68], [134, 28, 0], [118, 24, 68]],
      [[112, -26, -52], [126, -24, 0], [112, -26, 52]]
    ]
    sh.surf(SHELL, capRows, false, false)
    sh.cyl(DARK, 118, -14, 0, 22, 20, 12, 12, 1)
    sh.cyl(LIGHT, 125, -14, 0, 7, 7, 5, 10, 1)
    sh.done()

    // 6. Upper Arm Modular Snap-Rings & Humerus Struts
    const ua = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ua.torus(GOLD, 6, -86, 0, 78, 6.5, 18, 6, 2)
    ua.torus(GOLD, 6, -226, 0, 72, 6.0, 18, 6, 2)
    ua.rod(GOLD, [84, -86, -18], [80, -226, -18], 6.5, 5.5, 8)
    ua.rod(GOLD, [84, -86,  18], [80, -226,  18], 6.5, 5.5, 8)
    ua.rbox(SHELL, 88, -156, 0, 14, 108, 42, 4, DARK, 0, 0, 0.04, DARK)
    ua.done()

    // 7. Open-Truss Modular Skeletal Forearm Gauntlets (subtle float pulse on k.hit!)
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.position.x += side * k.hit * 0.014
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // 3 segmented gold magnetic snap-rings along the bare skeletal forearm
    el.torus(GOLD, 4, 66, 0, 78, 6.5, 18, 6, 2)
    el.torus(DARK, 4, 6, 0, 74, 5.5, 18, 6, 2)
    el.torus(GOLD, 4, -68, 0, 66, 6.0, 18, 6, 2)
    // Twin exposed radius/ulna exoskeleton rails & glowing energy conduit
    el.rod(GOLD, [84, 72, -22], [74, -76, -22], 6.5, 5.2, 8)
    el.rod(GOLD, [84, 72,  22], [74, -76,  22], 6.5, 5.2, 8)
    el.rod(LIGHT, [82, 54, 0], [74, -56, 0], 3.2, 2.8, 8)
    // Slim modular matte-black dorsal armor fin
    el.rbox(SHELL, 88, 10, 0, 16, 126, 36, 4.5, GOLD, 0, 0, 0.04, DARK)
    el.done()

    // 8. Skeletal Thigh Truss & Magnetic Hip/Knee Snap-Rings
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.torus(GOLD, 4, 118, 0, 104, 7.5, 20, 6, 2)
    th.torus(GOLD, 4, -92, 0, 92, 6.5, 20, 6, 2)
    th.rod(GOLD, [108, 118, -22], [96, -92, -20], 8, 6.5, 8)
    th.rod(GOLD, [108, 118,  22], [96, -92,  20], 7.5, 6, 8)
    th.rbox(SHELL, 106, 16, -22, 20, 168, 72, 6, DARK, 0, 0.1, 0.04, DARK)
    th.done()

    // 9. Skeletal Patella Knee Ring, Twin Fibula/Tibia Struts & Agile Boot
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Exposed circular gold knee hinge rings & slim black patella blade
    kn.torus(GOLD, 82, 195, 0, 32, 5.5, 18, 6, 1)
    kn.rbox(SHELL, 0, 192, -118, 86, 82, 26, 8, GOLD, -0.14, 0, 0, DARK)
    // Exposed outer gold tibia/fibula exoskeleton struts
    kn.rod(GOLD, [88, 134, -20], [82, -124, -18], 7, 5.8, 8)
    kn.rod(BRASS, [88, 134,  24], [82, -124,  20], 6.5, 5.5, 8)
    kn.rbox(SHELL, 92, 10, -2, 16, 168, 38, 4.5, DARK, 0, 0, 0.02, DARK)
    kn.rbox(LIGHT, 99, 28, -2, 4, 62, 6, 1, CORE, 0, 0, 0, LIGHT)
    // Crisp gold ankle snap-ring
    kn.torus(GOLD, 4, -142, 0, 68, 6.5, 18, 6, 2)
    kn.done()

    // Lightweight agile skeleton boot fairing (stays cleanly above sole y = -112)
    const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 0, -68, -50, 114, 38, 212, 10, GOLD, 0.06, 0, 0, DARK)
    for (const rx of [-26, 0, 26]) {
      bt.rod(GOLD, [rx, -44, -108], [rx, -64, -188], 4.5, 3.8, 6)
    }
    bt.rbox(DARK, 0, -48, 84, 58, 34, 68, 6, GOLD, -0.14, 0, 0, DARK)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 16,
  slug: "mark-xli-bones",
  title: "Mark XLI · Bones",
  spec: "Skeleton · Modular",
  mark: "MK 41",
  codename: "Bones",
  film: "Iron Man 3",
  group: "stealth",
  cruise: 48,
  boost: 162,
  damage: 0.96,
  charge: 0.23,
  jet: [1.34,0.9,0.72],
  scale: 0.985,
  throttle: 4.9,
  run: 7.8,
  sprint: 14.5,
  carry: 0.12,
  gauntlet: 1.0,
  guard: 0.12,
  tip: "Stripped-down agile black/gold skeleton prototype built for speed & modular strikes.",
  underwater: false,
  waterLimit: 6,
  finish: [
    0x09090c, // 0 RUBBER  obsidian joints
    0x25262e, // 1 DARK    gunmetal internal struts
    0x16171d, // 2 SHELL   matte stealth black plating
    0x7c7e88, // 3 EDGE    brushed titanium fasteners
    0xcfa042, // 4 ACCENT  warm champagne gold trim
    0x0d0e13, // 5 UNDER   recessed matte black core
    0x050507, // 6 VENT    deep shadow gap
    0xffd268, // 7 LIGHT   emissive amber-gold (UNCHANGED)
    0xfff6d2, // 8 CORE    pale gold-white hot core
    0xc4933b, // 9 BRASS   anodized bronze-gold ribs
    0xe2bd60, // 10 GOLD   polished modular skeleton gold
    0x5e4d2d  // 11 ALLOY  dark oiled bronze-steel
  ],
  zonePalette: [
    0,               // 0 spine/back: matte black
    0,               // 1 chest: matte black (gold ribs sculpted over it)
    0,               // 2 shoulder guard: matte black (gold cage sculpted over it)
    0,               // 3 thigh: matte black (gold struts sculpted over it)
    0,               // 4 upper arm: matte black (gold struts sculpted over it)
    0,               // 5 head/helmet: matte black (gold crest/cheekbones sculpted)
    [0x2a2c35, 1],   // 6 dorsal scoops: gunmetal frame flaps
    0,               // 7 hip/pelvis: matte black (gold iliac bars sculpted)
    [0xcfa042, 1],   // 8 wrist/hand: gold skeletal gauntlets
    0,               // 9 boot: matte black (gold metatarsal ribs sculpted)
    0,               // 10 forearm: matte black (gold rails sculpted)
    0                // 11 shin/knee: matte black (gold struts sculpted)
  ],
  loadout: {
    flight: "standard",
    lmb: "Repulsor Bolt",
    rmb: "Split Unibeam",
    s1: "Skeleton Unibeam",
    s2: null,
    s3: null,
    s4: "Modular Sweep",
    s5: null,
    q: "Pulse Disperse",
    x: null,
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 0.95,
    qRadius: 16
  },
  signature: {
    name: "Modular Swarm Strike",
    kind: "modular_swarm",
    cooldown: 13,
    duration: 3.6,
    color: 0xf0be48,
    desc: "Splits gold skeletal plates into an orbiting strike perimeter."
  },
  build(bones, kit) {
    return buildBonesArmor(bones, kit)
  }
}
