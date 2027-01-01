import {
  sin, cos, PI,
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Bespoke Mark XLVII (Spider-Man: Homecoming) high-fidelity addon architecture layered cleanly
// over the Titan base body (which renders the iconic brushed-silver abdomen/pelvis/thighs via
// zonePalette [0,3,7]=0 while keeping chest/helmet/pauldrons/arms/shins/boots/dorsal flaps red).
// Explicitly uses ACCENT=crimson, SHELL=brushed silver, EDGE=cool silver-titanium, GOLD/BRASS=gold.
function buildMark47Addons(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // 1. Iconic angular trapezoidal Mark XLVI/XLVII chest Arc Reactor + flanking pectoral micro-LEDs
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Outer dark recessed trapezoidal housing matching Homecoming Mk47 reactor silhouette
  rt.plate(DARK,  [[-74, 34], [74, 34], [52, -48], [-52, -48]], -2, -24, EDGE, 0, 0, DARK)
  rt.plate(EDGE,  [[-68, 29], [68, 29], [48, -42], [-48, -42]], -25, -9, ALLOY, 0, 0, DARK)
  rt.plate(GOLD,  [[-56, 20], [56, 20], [39, -33], [-39, -33]], -27, -6, BRASS, 0, 0, DARK)
  rt.plate(VENT,  [[-48, 14], [48, 14], [33, -27], [-33, -27]], -28.5, -5, DARK, 0, 0, DARK)
  rt.plate(LIGHT, [[-43, 10], [43, 10], [29, -23], [-29, -23]], -29.5, -4, LIGHT, 0, 0, LIGHT)
  rt.plate(CORE,  [[-26, 4],  [26, 4],  [17, -14], [-17, -14]], -31, -3, CORE, 0, 0, CORE)
  // Internal angular frame bars & outer bezel bolts
  for (const s of [-1, 1]) {
    rt.rod(DARK, [s * 22, 12, -31.5], [s * 42, -22, -31.5], 3.2, 2.8, 6)
    rt.rod(DARK, [s * 12, 12, -31.5], [s * 22, -22, -31.5], 2.6, 2.4, 6)
    rt.cyl(BRASS, s * 60, 22, -28, 3.2, 3.2, 5, 6, 0)
    rt.cyl(BRASS, s * 42, -36, -28, 3.2, 3.2, 5, 6, 0)
  }
  rt.rod(DARK, [-38, -2, -31.5], [38, -2, -31.5], 2.8, 2.8, 6)
  // Central interlocking dorsal spinal ridge (+Z) bridging upper back cleanly
  for (let i = 0; i < 5; i++) {
    const sy = 104 - i * 68
    const sz = 362 - i * 9
    const w = 54 - i * 4
    rt.rbox(i % 2 ? EDGE : SHELL, 0, sy, sz, w, 52, 26, 7, DARK, -0.04, 0, 0, RUBBER)
    rt.rbox(i % 2 ? GOLD : ACCENT, 0, sy, sz + 11, w * 0.56, 30, 10, 3, BRASS, -0.04, 0, 0, DARK)
  }
  rt.done()

  // 2. Sculpted silver pelvis/hip belt buckle & side trim hugging Titan hip geometry
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(GOLD,  0, 42, -138, 66, 24, 20, 5, BRASS, 0.1, 0, 0, DARK)
  hp.rbox(EDGE,  0, 42, -148, 38, 12, 8, 2, ALLOY, 0.1, 0, 0, DARK)
  for (const s of [-1, 1]) {
    hp.rbox(SHELL, s * 116, 34, -108, 92, 22, 28, 5, EDGE, 0.08, -s * 0.42, s * 0.14, DARK)
    hp.rbox(SHELL, s * 158, 10, 0, 26, 56, 122, 7, EDGE, 0, 0, s * 0.18, DARK)
    hp.rbox(VENT,  s * 170, 12, 0, 10, 32, 74, 2, DARK, 0, 0, s * 0.18, RUBBER)
    hp.cyl(DARK,   s * 164, 24, -44, 9, 8, 8, 10, 1)
    hp.cyl(LIGHT,  s * 168, 24, -44, 5, 5, 4, 8, 1) // subtle Mk46/47 hip sensor node
    hp.rbox(SHELL, s * 86, 26, 118, 96, 22, 28, 5, EDGE, -0.08, s * 0.34, 0, DARK)
  }
  hp.done()

  // 3. Bilateral sleek Homecoming armor accents, dual wrist lasers & multi-segment dorsal flaps
  for (const limb of limbs) {
    const s = limb.s

    // Refined sleek helmet crown crest, cheek lines & flush rotary ear-hub discs
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.rbox(ACCENT, 0, 222, 10, 28, 12, 92, 3, EDGE, -0.06, 0, 0, UNDER)
    hd.rbox(GOLD,   0, 227, 4, 10, 6, 72, 1, BRASS, -0.06, 0, 0, DARK)
    hd.plate(EDGE, [[78, 134], [102, 162], [100, 114], [80, 96]], 12, 11, ALLOY, 0.06, 1, DARK)
    hd.cyl(DARK,  93, 122, 2, 22, 20, 14, 18, 1)
    hd.torus(GOLD, 100, 122, 2, 18, 3.4, 18, 7, 1)
    hd.cyl(EDGE,  102, 122, 2, 11, 10, 5, 14, 1)
    hd.cyl(LIGHT, 104, 122, -12, 3.6, 3.6, 4, 8, 1) // crisp ear-hub micro-LED
    hd.rbox(VENT, 0, 106, 102, 38, 16, 14, 2, DARK, 0.18, 0, 0, RUBBER) // occipital micro-vent
    hd.done()

    // Upper torso collar yoke, low-profile shoulder micro-missile pods & silver abdominal rib bands
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    tr.rod(ACCENT, [70, 464, -156], [154, 496, -104], 9.5, 7.5, 10)
    tr.rod(GOLD,   [74, 456, -160], [148, 486, -110], 4.2, 3.6, 8)
    // Low-profile retractable shoulder micro-missile pod fairing on trapezius ridge
    tr.rbox(ACCENT, 118, 505, -48, 42, 24, 84, 6, EDGE, 0.04, 0, -0.12, DARK)
    tr.rbox(DARK,   118, 506, -88, 34, 16, 14, 2, VENT, 0.04, 0, -0.12, RUBBER)
    for (const dx of [-10, 0, 10]) {
      tr.cyl(ALLOY, 118 + dx, 506, -94, 3.6, 2.5, 8, 8, 0)
    }
    // Signature Mk46/47 recessed glowing pectoral seam micro-LED nodes
    for (const [mx, my, mz] of [[104, 434, -182], [146, 394, -158]]) {
      tr.cyl(DARK,  mx, my, mz, 8.5, 7.5, 7, 12, 0)
      tr.cyl(LIGHT, mx, my, mz - 3.5, 4.8, 4.8, 4, 10, 0)
    }
    // Brushed-silver abdominal flank contour ribs reinforcing Homecoming silver midsection
    for (let k = 0; k < 3; k++) {
      const y = 264 - k * 34
      tr.rbox(SHELL, 114 - k * 6, y, -138 + k * 4, 68, 18, 22, 4, EDGE, 0.06, -0.44, 0.14, DARK)
      tr.rbox(VENT,  148 - k * 6, y, -98, 22, 12, 54, 2, DARK, 0.04, -0.18, 0.1, RUBBER)
    }
    tr.done()

    // Sleek crimson deltoid pauldron trim band w/ brushed-silver bevel & gold micro-stripe
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    sh.torus(ACCENT, 100, -18, 0, 51, 6.8, 20, 7, 1, -0.55, PI * 0.72)
    sh.torus(EDGE,   104, -14, 0, 54, 3.6, 20, 6, 1, -0.52, PI * 0.68)
    sh.rbox(GOLD,    98, 34, -8, 16, 12, 74, 3, BRASS, 0.06, 0, -0.34, DARK)
    sh.cyl(DARK,     112, -16, 0, 12, 10, 10, 12, 1)
    sh.cyl(LIGHT,    117, -16, 0, 5.2, 5.2, 4, 10, 1)
    sh.done()

    // Crimson contoured outer forearm shield + DUAL WRIST CUTTING LASER cartridge housing
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.plate(ACCENT, [[-24, 66], [24, 66], [28, -62], [-24, -62]], 83, 13, EDGE, 0.04, 1, UNDER)
    el.plate(GOLD,   [[-8, 52],  [8, 52],  [10, -48], [-8, -48]],  89, 5, BRASS, 0.02, 1, DARK)
    el.torus(EDGE,   4, -82, 0, 67, 5.0, 20, 6, 2)
    el.torus(GOLD,   4, -92, 0, 64, 3.5, 18, 6, 2)
    // Compact dorsal wrist cutting laser pod (dual recessed emitters + glowing cyan charge strip)
    el.rbox(DARK,  86, -10, -14, 24, 92, 34, 5, EDGE, 0, 0, 0, RUBBER)
    el.rbox(LIGHT, 99, -8, -14, 5, 58, 7, 1, CORE, 0, 0, 0, CORE)
    for (const dz of [-22, -6]) {
      el.cyl(ALLOY, 91, -66, dz, 6.5, 5.2, 22, 10, 2)
      el.cyl(DARK,  91, -78, dz, 7.2, 7.2, 6, 10, 2)
    }
    el.cyl(LIGHT, 94, 42, 12, 4.2, 4.2, 4, 8, 1) // forearm micro-LED seam node
    el.done()

    // Iconic BRUSHED-SILVER thigh armor panel strap & dark vertical vent seam
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.plate(SHELL, [[-26, 86], [28, 94], [32, -88], [-24, -82]], 82, 14, EDGE, 0.05, 1, DARK)
    th.rbox(VENT,   90, 6, -6, 9, 114, 14, 2, DARK, 0, 0, 0.04, RUBBER)
    th.rbox(GOLD,   86, -98, -16, 18, 24, 54, 4, BRASS, 0.06, 0, 0, DARK) // knee-top gold hinge collar
    th.done()

    // Crimson sculpted shin/calf greave crest w/ silver bevel, gold accent & micro-LED vent
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    kn.plate(ACCENT, [[-32, 86], [24, 98], [34, -98], [-30, -84]], 77, 15, EDGE, 0.06, 1, UNDER)
    kn.plate(GOLD,   [[-10, 68], [10, 74], [14, -70], [-10, -64]], 83, 6, BRASS, 0.04, 1, DARK)
    kn.rbox(VENT,    84, 10, 26, 12, 86, 20, 2, DARK, 0, 0, 0.05, RUBBER)
    kn.cyl(LIGHT,    88, 66, -18, 4.4, 4.4, 4, 8, 1) // shin micro-LED node
    kn.torus(EDGE,   4, -128, 0, 66, 5.5, 18, 6, 2) // snug fitted ankle collar ring
    kn.done()

    // Multi-segment articulating CRIMSON dorsal air-brake flaps + brushed-silver inner frames + thruster pod
    const flap = makeBuilder(kit, spine, s, [104, 405, 170], (m, side, k, st) => {
      assemblyOffset(m, side, [104, 405, 170], st.assembly, 1.15, 0.12, 0.06, 0.24)
      m.rotation.set(-0.28 * k.glide - 0.35 * k.brake, -side * (0.14 + 0.2 * k.brake), side * (-0.12 - 0.38 * k.glide))
    })
    // Main swept upper crimson air-brake winglet
    flap.plate(ACCENT, [[-38, -110], [-28, 104], [52, 122], [68, -76]], 24, 24, EDGE, 0.12, 0, UNDER)
    flap.plate(EDGE,   [[-22, -74],  [-14, 72],  [34, 86],  [42, -52]], 28, 10, ALLOY, 0.12, 0, DARK)
    flap.plate(GOLD,   [[-8, 16],    [26, 62],   [36, 22],  [4, -26]],  32, 6, BRASS, 0.1, 0, DARK)
    // Secondary inner layered cooling shutter flap
    flap.plate(ACCENT, [[-44, -68],  [-40, 48],  [-4, 62],  [-10, -82]], 10, 14, DARK, 0.08, 0, UNDER)
    // Hinge knuckle & deployment hydraulic actuator ram
    flap.cyl(GOLD, -24, 42, 10, 12, 11, 24, 12, 2)
    flap.rod(DARK, [-24, -18, 2], [28, -42, 14], 7.5, 6.5, 8)
    // Recessed dorsal stabilizer thruster bell nozzle
    flap.lathe(ACCENT, 14, -116, 18, [
      [-28, 24, DARK], [-14, 28, EDGE], [8, 26, ACCENT], [24, 22, DARK]
    ], 18, 2, false, true)
    flap.torus(EDGE, 14, -142, 18, 24, 3.8, 16, 6, 2)
    flap.cyl(LIGHT, 14, -138, 18, 14, 12, 8, 14, 2)
    for (let v = 0; v < 4; v++) {
      const a = v * PI / 2
      flap.rod(DARK, [14 + cos(a) * 6, -140, 18 + sin(a) * 6], [14 + cos(a) * 20, -140, 18 + sin(a) * 20], 2.2, 2.0, 5)
    }
    flap.done()
  }
  return kit.modules
}

// Isolated armor module (owned by Armor Specialist 8).
export default {
  index: 22,
  slug: "mark-xlvii",
  title: "Mark XLVII",
  spec: "Remote Ops · Homecoming",
  mark: "MK 47",
  codename: "XLVII",
  film: "Spider-Man: Homecoming",
  group: "core",
  cruise: 41,
  boost: 131,
  damage: 1.04,
  charge: 0.154,
  jet: [1.12,1.33,1.16],
  scale: 1,
  throttle: 4.2,
  run: 6.9,
  sprint: 12.6,
  carry: 0.08,
  gauntlet: 1,
  guard: 0.18,
  tip: "Remote-ops Homecoming Mk46 evolution with brushed-silver abdomen/pelvis/thighs, dual wrist lasers, and sealed lake rescue.",
  underwater: true,
  waterLimit: Infinity,
  finish: [0x0c0b0e,0x2e3239,0xcfd6e0,0x9aa4b2,0xbe1620,0x6c0f16,0x08080a,0x8cf2ff,0xe8fdff,0xc89a40,0xe8c96c,0x7c828c],
  zonePalette: [0,[0xbe1620,2],[0xbe1620,2],0,[0xbe1620,2],[0xbe1620,2],[0xbe1620,2],0,[0xbe1620,2],[0xbe1620,2],[0xbe1620,2],[0xbe1620,2]],
  loadout: {"flight":"standard","lmb":"Remote Repulsor","rmb":"Dual Laser","s1":"Arc Unibeam","s2":"Micro-Missiles","s3":null,"s4":"Twin Sweep","s5":null,"q":"Repulsor Slam","x":"Overload","lmbMode":"repulsor","rmbMode":"laser","s1Mult":1.05,"s2Count":6,"qRadius":17,"flameMult":1},
  signature: {
    name: "Sentry Link Repulsors",
    kind: "sentry_link",
    cooldown: 12,
    duration: 1.1,
    color: 0x58e2ff,
    desc: "Calls dual remote drone laser triangulation onto target."
  },
  build(bones, kit) {
    return buildMark47Addons(bones, kit)
  }
}
