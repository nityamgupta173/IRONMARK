import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, abs, max
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module — Mark XXXVII · Hammerhead (Deep-Sea Submersible Suit, Iron Man 3).
// Reference synthesis: Phil Saunders concept art + MCU Wiki:
// - Hard-shell sea-green/marine-teal atmospheric diving hull with gold-titanium pressure bulkheads
// - Bolted porthole-style chest Arc Reactor with triangular-in-circle reinforcement frame
// - Heavy diving helmet lock-collar, cyclops forehead searchlight & infrared cheek lamps
// - Twin dorsal streamlined ballast buoyancy tanks + spinning shrouded bronze hydro-turbine propellers
// - 4 hull-integrated shoulder mini-torpedo ports (2 per shoulder), hydro-wings & calf propulsion jets
export default {
  index: 18,
  slug: "mark-xxxvii-hammerhead",
  title: "Mark XXXVII · Hammerhead",
  spec: "Deep-Sea · Submersible",
  mark: "MK 37",
  codename: "Hammerhead",
  film: "Iron Man 3",
  group: "heavy",
  cruise: 34,
  boost: 102,
  damage: 1.15,
  charge: 0.12,
  jet: [1.17, 1.03, 0.86],
  scale: 1.08,
  throttle: 4.3,
  run: 6.7,
  sprint: 12.2,
  carry: 0,
  gauntlet: 1.12,
  guard: 0.10,
  tip: "Sealed deep-sea hull (unlimited dive). Blocks 90%, 4 mini-torpedoes, electric shock field.",
  underwater: true,
  waterLimit: Infinity,
  // 0 RUBBER, 1 DARK, 2 SHELL, 3 EDGE, 4 ACCENT, 5 UNDER, 6 VENT, 7 LIGHT (kept!), 8 CORE, 9 BRASS, 10 GOLD, 11 ALLOY
  finish: [
    0x081210, 0x1d2e2a, 0x2e6456, 0x90a29a,
    0xd1a740, 0x16332c, 0x050b0a, 0x56f5e8,
    0xe2fffc, 0xb88f32, 0xe3c058, 0x4c6b61
  ],
  // Zones: 0 spine, 2 guard/sh, 3 thigh, 4 bicep, 5 head, 6 dorsal, 7 hip, 8 hand, 9 boot, 10 elbow/forearm, 11 knee/shin
  zonePalette: [
    0, 0, [0xc9a038, 2], 0,
    [0x4c6b61, 1], 0, [0x245046, 1], [0xc9a038, 1],
    [0x1d2e2a, 1], [0x285449, 1], [0x316658, 1], [0x285449, 1]
  ],
  loadout: {
    flight: "hydro",
    lmb: "Hydro Repulsor",
    rmb: "Pressure Laser",
    s1: "Hydro Unibeam",
    s2: "Mini-Torpedoes",
    s3: null,
    s4: "Hydro Sweep",
    s5: "Electro-Field",
    q: "Shock Pulse",
    x: "Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.15,
    s2Count: 4,
    qRadius: 21,
    flameMult: 0
  },
  signature: {
    name: "Abyssal Torpedo Salvo",
    kind: "torpedo_salvo",
    cooldown: 11,
    duration: 1.5,
    color: 0x38f0ff,
    desc: "Launches 6 hydro-guided mini-torpedoes (boosted underwater)."
  },
  build(bones, kit) {
    const { head, spine, hip, limbs } = bones

    // ── 1. Bolted Porthole-Style Deep-Sea Chest Arc Reactor (spine) ──
    const rt = makeBuilder(kit, spine, 1, [0, 369, -206], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 369, -206], st.assembly, 1.35, 0, 0.04, -0.22)
    })
    rt.lathe(DARK, 0, 0, 0, [
      [2, 92, DARK], [-12, 90, EDGE], [-24, 84, GOLD], [-34, 74, DARK]
    ], 24, 0, true, false)
    rt.torus(GOLD, 0, 0, -32, 74, 9.5, 24, 8, 0)
    rt.polyRing(EDGE, 0, 0, -36, 66, 52, 12, 20, 0, DARK)
    rt.polyDisc(LIGHT, 0, 0, -33, 53, 20, 0)
    rt.polyDisc(CORE, 0, 0, -36, 30, 18, 0)
    // Triangular-in-circle pressure viewport reinforcement bezel (New Element Mk II homage)
    rt.polyRing(DARK, 0, 2, -37.5, 50, 41, 6, 3, -PI / 2, DARK)
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10
      rt.cyl(EDGE, cos(a) * 81, sin(a) * 81, -33, 3.8, 3.8, 7, 6, 0)
    }
    rt.done()

    // ── 2. Diving Neck Bulkhead Ring, Forehead Lamp & Rear Conning Spine (spine/head) ──
    const tc = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
    })
    // Full 360° hard-shell atmospheric diving suit neck bulkhead lock-ring
    tc.torus(GOLD, 0, 506, -4, 138, 15, 24, 8, 2)
    tc.torus(EDGE, 0, 492, -4, 148, 10, 24, 7, 2)
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10
      tc.cyl(DARK, cos(a) * 144, 514, -4 + sin(a) * 144, 5.5, 5, 10, 6, 2)
    }
    // Streamlined rear ballast conning spine & bolted pressure hatch
    tc.rbox(SHELL, 0, 382, 168, 114, 294, 72, 18, EDGE, 0.06, 0, 0, UNDER)
    tc.plate(ALLOY, [[-22, 536], [22, 536], [16, 210], [-16, 210]], 208, 34, DARK, 0, 0, UNDER)
    tc.cyl(GOLD, 0, 388, 206, 46, 42, 16, 16, 0)
    tc.torus(DARK, 0, 388, 216, 30, 5, 14, 6, 0)
    tc.cyl(LIGHT, 0, 388, 214, 18, 18, 6, 12, 0)
    tc.done()

    // Center helmet cyclops pressure floodlight & hydro-keel crest (head)
    const hCenter = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.05, 0)
    })
    // Hooded steel cyclops forehead lamp aimed downrange (-Z)
    hCenter.lathe(BRASS, 0, 214, -44, [
      [26, 24, DARK], [4, 27, BRASS], [-24, 24, EDGE]
    ], 16, 0, true, false)
    hCenter.torus(DARK, 0, 214, -68, 20, 4, 16, 6, 0)
    hCenter.cyl(LIGHT, 0, 214, -70, 16, 16, 7, 14, 0)
    hCenter.cyl(CORE, 0, 214, -72.5, 9, 9, 3, 10, 0)
    hCenter.rod(DARK, [-18, 214, -73], [18, 214, -73], 2.5, 2.5, 5)
    // Streamlined rear dorsal helmet hydro-fin crest
    hCenter.rbox(SHELL, 0, 224, 34, 40, 28, 132, 8, GOLD, -0.14, 0, 0, UNDER)
    hCenter.rbox(GOLD, 0, 238, 26, 18, 16, 114, 4, BRASS, -0.14, 0, 0, DARK)
    hCenter.done()

    // Heavy Weighted Pressure-Belt Pelvis (hip)
    const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
    })
    hp.rbox(SHELL, 0, -18, -118, 116, 112, 54, 16, GOLD, 0.14, 0, 0, UNDER)
    hp.rbox(GOLD, 0, 46, -124, 168, 26, 40, 7, BRASS, 0.08, 0, 0, DARK)
    for (const s of [-1, 1]) {
      hp.rbox(ALLOY, s * 138, 38, -62, 88, 30, 112, 8, GOLD, 0.05, -s * 0.25, 0, DARK)
      hp.lathe(EDGE, s * 168, 18, 8, [[-22, 34, DARK], [22, 30, GOLD]], 12, 1, true, true)
    }
    hp.done()

    // ── 3. Mirrored Left/Right Submersible Assemblies (s = ±1) ──
    for (const limb of limbs) {
      const s = limb.s

      // 3A. Pressure-Sealed Helmet Cheek Lamps & Sonar Ear Domes (head)
      const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
      })
      hd.plate(GOLD, [[62, 162], [102, 182], [104, 120], [72, 92]], 14, 14, EDGE, 0.08, 1, DARK)
      // Heavy circular sonar ear bulkhead dome
      hd.lathe(EDGE, 98, 124, 0, [
        [-8, 30, DARK], [8, 32, GOLD], [20, 24, DARK]
      ], 16, 1, false, true)
      hd.cyl(LIGHT, 119, 124, 0, 11, 11, 6, 12, 1)
      // Forward auxiliary infrared/work-light cheek pod
      hd.lathe(DARK, 90, 96, -54, [[16, 13, EDGE], [-14, 14, DARK]], 12, 0, true, false)
      hd.cyl(LIGHT, 90, 96, -69, 9.5, 9.5, 5, 10, 0)
      hd.done()

      // 3B. Streamlined Sea-Green Pressure Breastplate, Dive Lamps & Ballast Hoses (spine)
      const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      })
      const hullRows = []
      for (let ri = 0; ri <= 3; ri++) {
        const t = ri / 3
        const y = 324 + t * 148
        const row = []
        for (let ci = 0; ci <= 4; ci++) {
          const u = ci / 4
          const x = 82 + u * 130
          const z = -196 + u * u * 78 + t * 16 - sin(t * PI) * 18
          row.push([x, y, z])
        }
        hullRows.push(row)
      }
      tr.surf(SHELL, hullRows, false, false)
      // Chest-mounted deep-sea floodlight pod + protective hood
      tr.lathe(DARK, 128, 474, -142, [
        [24, 17, GOLD], [-6, 20, DARK], [-22, 18, EDGE]
      ], 14, 0, true, false)
      tr.torus(GOLD, 128, 474, -162, 15, 3, 14, 6, 0)
      tr.cyl(LIGHT, 128, 474, -163, 12, 12, 6, 12, 0)
      // Side armored pressure-hose conduits wrapping from chest ribs to dorsal ballast tank
      tr.rod(RUBBER, [168, 392, -108], [188, 372, 118], 11, 11, 8)
      tr.rod(BRASS, [176, 362, -104], [192, 344, 112], 7.5, 7.5, 6)
      // Oblique gold bulkhead trim plates
      tr.rbox(GOLD, 166, 286, -64, 42, 74, 118, 10, BRASS, 0.08, -0.22, -0.1, DARK)
      tr.rbox(ALLOY, 154, 204, -56, 38, 62, 102, 8, EDGE, 0.08, -0.22, -0.08, DARK)
      tr.done()

      // 3C. HERO FEATURE: Dorsal Ballast Buoyancy Tanks & Swept Hydro-Wings (spine, +Z)
      const tank = makeBuilder(kit, spine, s, [132, 426, 212], (m, side, k, st) => {
        assemblyOffset(m, side, [132, 426, 212], st.assembly, 1.16, 0.14, 0.08, 0.26)
        m.rotation.x = 0.08 + 0.16 * k.glide
      })
      // Teardrop submarine ballast hull tank
      tank.lathe(SHELL, 0, 12, 24, [
        [-148, 22, DARK], [-112, 54, EDGE], [-48, 70, SHELL],
        [44, 72, SHELL], [116, 60, ALLOY], [156, 36, GOLD], [176, 12, BRASS]
      ], 18, 2, true, true)
      for (const yb of [-64, 18, 92]) {
        tank.torus(yb === 92 ? GOLD : EDGE, 0, yb, 24, 70, 6.5, 16, 6, 2)
      }
      tank.cyl(LIGHT, 0, 168, 24, 14, 12, 10, 12, 2)
      // Articulated lateral ballast dive-wing mounting collar
      tank.rbox(DARK, 54, 42, 14, 44, 92, 68, 8, EDGE, 0, 0, 0, RUBBER)
      tank.done()

      // Swept hydrodynamic ballast stabilizer wing (pivots with glide/brake!)
      const wing = makeBuilder(kit, spine, s, [162, 434, 198], (m, side, k, st) => {
        assemblyOffset(m, side, [162, 434, 198], st.assembly, 1.16, 0.14, 0.08, 0.26)
        const open = Math.max(0, Math.min(1, k.glide + 0.22 * k.hit))
        m.rotation.set(-0.18 - 0.24 * k.brake, -side * (0.42 - 0.24 * open), side * (-0.72 + 0.68 * open))
      })
      wing.plate(SHELL, [[-24, 44], [96, 104], [428, -28], [286, -86], [0, -64]], 24, 28, GOLD, 0.05, 0, UNDER)
      wing.plate(ALLOY, [[32, 34], [354, -22], [238, -54], [24, -36]], 30, 10, EDGE, 0.05, 0, DARK)
      wing.plate(LIGHT, [[58, -28], [326, -28], [184, -46]], 34, 6, LIGHT, 0, 0, LIGHT)
      wing.done()

      // Shrouded Kort-nozzle dorsal hydro-turbine housing (spine)
      const shroud = makeBuilder(kit, spine, s, [132, 312, 248], (m, side, k, st) => {
        assemblyOffset(m, side, [132, 312, 248], st.assembly, 1.16, 0.12, 0.06, 0.28)
        m.rotation.x = 0.14 + 0.26 * k.glide
      })
      shroud.lathe(EDGE, 0, 0, 26, [
        [-42, 62, DARK], [-26, 68, EDGE], [22, 68, SHELL], [40, 60, GOLD]
      ], 20, 0, false, false)
      shroud.torus(GOLD, 0, 0, 64, 60, 8, 20, 7, 0)
      shroud.torus(DARK, 0, 0, -14, 60, 7, 20, 7, 0)
      // Stator cross-vanes supporting rear propeller shaft
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2
        shroud.rod(DARK, [cos(a) * 16, sin(a) * 16, 2], [cos(a) * 60, sin(a) * 60, 2], 5, 4.5, 6)
      }
      shroud.cyl(LIGHT, 0, 0, 16, 36, 32, 6, 16, 0)
      shroud.done()

      // Spinning 6-blade marine-bronze hydro-propeller rotor (spine)
      const prop = makeBuilder(kit, spine, s, [132, 312, 248], (m, side, k, st) => {
        assemblyOffset(m, side, [132, 312, 248], st.assembly, 1.16, 0.12, 0.06, 0.28)
        m.rotation.set(0.14 + 0.26 * k.glide, 0, side * (k.t * 4.2 + k.boost * 3.0))
      })
      prop.lathe(DARK, 0, 0, 34, [[-26, 16, BRASS], [12, 18, DARK], [30, 8, BRASS]], 14, 0, true, true)
      for (let j = 0; j < 6; j++) {
        const a = j * TAU / 6
        prop.rbox(BRASS, cos(a) * 34, sin(a) * 34, 34, 18, 42, 6, 2, GOLD, 0.38, 0.18, a - PI / 2, DARK)
      }
      prop.done()

      // 3D. Hard-Shell Gold-Titanium Pauldron w/ Dual Mini-Torpedo Tubes (guard)
      const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
        m.position.y += k.hit * 0.016
        m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
      })
      sh.cyl(RUBBER, 32, -16, 0, 74, 70, 78, 10, 1)
      // Curved contoured gold-titanium hard-shell pauldron (NO balloon sphere!)
      const shRows = []
      const shSpecs = [
        [42, 106, 62, 20],
        [88, 68, 104, 32],
        [124, 6, 118, 36],
        [118, -56, 98, 28],
        [98, -94, 62, 18]
      ]
      for (const [cx, cy, hz, tx] of shSpecs) {
        const row = []
        for (let ci = 0; ci < 12; ci++) {
          const a = ci * TAU / 12
          const z = sin(a) * hz
          const arch = -Math.pow(abs(z) / max(1, hz), 1.6) * 24
          row.push([cx + cos(a) * tx + arch, cy + (cos(a) > 0 ? 6 : 0), z])
        }
        shRows.push(row)
      }
      sh.surf(GOLD, shRows, true, true)
      sh.torus(EDGE, 108, -16, 0, 56, 8, 18, 7, 1)
      sh.cyl(SHELL, 116, -16, 0, 36, 32, 14, 14, 1)
      // Dual hull-mounted forward Mini-Torpedo launch ports (2 per shoulder = 4 total matching s2Count: 4!)
      sh.rbox(DARK, 106, 56, -42, 68, 42, 82, 8, EDGE, 0, 0, 0, RUBBER)
      for (const tx of [88, 122]) {
        sh.cyl(EDGE, tx, 56, -84, 12.5, 11, 14, 12, 0)
        sh.cyl(BRASS, tx, 56, -89, 8, 6, 8, 10, 0)
      }
      sh.done()

      // 3E. Sealed Pressure Bicep Sleeve (arm)
      const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
      })
      ba.lathe(ALLOY, 20, -158, 0, [[-74, 72, DARK], [-8, 86, ALLOY], [64, 80, SHELL]], 14, 2, false, false)
      ba.torus(GOLD, 20, -106, 0, 82, 8.5, 14, 6, 2)
      ba.torus(EDGE, 20, -196, 0, 76, 7.5, 14, 6, 2)
      ba.rod(BRASS, [84, -84, 24], [80, -234, 22], 7.5, 7, 6)
      ba.done()

      // 3F. Hydrodynamic Forearm Gauntlet, Keel Fin & Wrist Hydro-Jets (elbow)
      const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.22)
        m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
      })
      el.lathe(SHELL, 20, -6, 0, [
        [-106, 76, GOLD], [-74, 90, SHELL], [10, 94, SHELL],
        [72, 86, ALLOY], [100, 72, DARK]
      ], 16, 2, true, true, RUBBER)
      // Outer swept gold hydrodynamic wrist keel fin
      el.plate(GOLD, [[-28, 76], [28, 86], [36, -86], [-24, -76]], 98, 22, BRASS, 0.05, 1, DARK)
      el.plate(LIGHT, [[-6, 46], [6, 50], [8, -56], [-6, -50]], 116, 6, LIGHT, 0, 1, LIGHT)
      // Dual wrist micro hydro-stabilizer thruster nozzles
      for (const dz of [-48, 48]) {
        el.lathe(DARK, 84, -18, dz, [[-34, 14, EDGE], [0, 18, DARK], [28, 12, BRASS]], 12, 2, true, true)
        el.cyl(LIGHT, 84, -52, dz, 9.5, 8, 6, 10, 2)
      }
      el.torus(GOLD, 20, -96, 0, 80, 9.5, 16, 6, 2)
      el.done()

      // 3G. Weighted Sea-Green Thigh Pressure Hull & Side Ballast Pod (thigh)
      const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
      })
      th.lathe(SHELL, 24, 24, 0, [
        [-116, 94, UNDER], [-32, 114, SHELL], [68, 118, SHELL], [128, 106, GOLD]
      ], 14, 2, false, false)
      th.rbox(ALLOY, 124, 24, -6, 36, 166, 86, 12, GOLD, 0, 0, 0.06, DARK)
      th.cyl(BRASS, 142, 62, -6, 12, 10, 10, 10, 1)
      th.cyl(EDGE, 142, -26, -6, 12, 10, 10, 10, 1)
      th.done()

      // 3H. Weighted Shin Greaves, Shrouded Calf Hydro-Jets & Stabilizer Fins (knee)
      const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
        m.rotation.x = -0.05 * k.glide
      })
      kn.rbox(GOLD, 16, 148, -74, 108, 78, 52, 14, BRASS, -0.18, 0, 0, DARK)
      kn.plate(SHELL, [[-34, 86], [34, 98], [42, -96], [-32, -84]], 84, 20, GOLD, 0.05, 1, DARK)
      // Lateral hydrodynamic stabilizer dive fin on calf
      kn.plate(ALLOY, [[44, 72], [118, -32], [84, -92], [32, -48]], 54, 16, GOLD, 0.04, 0, DARK)
      // Shrouded rear calf hydro-propulsion nozzle
      kn.lathe(DARK, 16, 6, 88, [
        [-64, 34, EDGE], [-24, 42, SHELL], [36, 40, DARK], [62, 26, GOLD]
      ], 16, 2, false, true)
      kn.torus(GOLD, 16, -54, 88, 34, 6.5, 16, 6, 2)
      kn.cyl(LIGHT, 16, -62, 88, 22, 18, 8, 12, 2)
      kn.torus(EDGE, 12, -134, 0, 74, 9, 16, 6, 2)
      kn.done()

      // 3I. Heavy Weighted Diver Boots w/ Magnetic Tread Sole & Heel Fin (boot)
      const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
      })
      bt.rbox(SHELL, 14, -18, -20, 152, 66, 212, 18, UNDER, 0.06, 0, 0, RUBBER)
      bt.rbox(EDGE, 14, -36, -138, 160, 52, 82, 16, GOLD, 0.12, 0, 0, RUBBER)
      bt.rbox(GOLD, 14, -22, 102, 114, 46, 56, 12, BRASS, -0.1, 0, 0, DARK)
      bt.cyl(GOLD, 96, -18, 14, 34, 30, 18, 12, 1)
      bt.cyl(EDGE, 106, -18, 14, 18, 16, 8, 10, 1)
      bt.rbox(DARK, 14, -56, -34, 168, 20, 290, 5, RUBBER, 0, 0, 0, RUBBER)
      bt.done()
    }

    return kit.modules
  }
}
