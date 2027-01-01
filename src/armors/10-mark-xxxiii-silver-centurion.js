import {
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, makeBuilder, assemblyOffset
} from './helpers.js'

const TAU = 2 * PI

// Beveled sharp dual-edge energy blade slab oriented along -Y in local mm.
function bladeFin(b, metalC, glowC, cx, yTop, yTip, cz, halfW, thick, rz = 0, ry = 0) {
  const c = b
  // Outer faceted cutting blade shell (sharp tapered diamond cross-section)
  const midY = yTop - (yTop - yTip) * 0.68
  const q1 = (dx, y, dz) => {
    const rx_ = dx * cos(ry) + dz * sin(ry)
    const rz_ = -dx * sin(ry) + dz * cos(ry)
    const fx = rx_ * cos(rz) - (y - yTop) * sin(rz)
    const fy = rx_ * sin(rz) + (y - yTop) * cos(rz)
    return [cx + fx, yTop + fy, cz + rz_]
  }
  const rows = [
    [q1(0, yTop, -halfW), q1(thick, yTop, 0), q1(0, yTop, halfW), q1(-thick * 0.45, yTop, 0)],
    [q1(0, midY, -halfW * 0.92), q1(thick * 0.88, midY, 0), q1(0, midY, halfW * 0.82), q1(-thick * 0.4, midY, 0)],
    [q1(0, yTip, -2), q1(thick * 0.25, yTip, 0), q1(0, yTip, 2), q1(-thick * 0.12, yTip, 0)]
  ]
  c.surf(metalC, rows, true, false)
  // Glowing superheated cutting edge along leading (-Z) spine
  const eRows = [
    [q1(0, yTop - 8, -halfW - 3.5), q1(thick * 0.35, yTop - 8, -halfW + 7), q1(-thick * 0.2, yTop - 8, -halfW + 7)],
    [q1(0, midY, -halfW * 0.92 - 4.0), q1(thick * 0.32, midY, -halfW * 0.92 + 6.5), q1(-thick * 0.18, midY, -halfW * 0.92 + 6.5)],
    [q1(0, yTip - 4, -2.5), q1(thick * 0.18, yTip - 4, 2.5), q1(-thick * 0.1, yTip - 4, 2.5)]
  ]
  c.surf(glowC, eRows, true, false)
}

function buildCenturionArmor(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // 1. Iconic Inverted-Triangle Silver Centurion Arc Reactor (on spine)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -206], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -206], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Layered inverted-triangle bezel housing
  rt.plate(DARK, [[0, -82], [96, 62], [-96, 62]], -2, -26, EDGE, 0, 0, DARK)
  rt.polyRing(EDGE, 0, 14, -28, 78, 54, 16, 3, -PI / 2, DARK)
  rt.polyRing(GOLD, 0, 14, -25, 84, 74, 12, 3, -PI / 2, ALLOY)
  rt.polyDisc(VENT, 0, 14, -23, 54, 3, -PI / 2)
  // Glowing triangular plasma emitter & hot core
  rt.polyDisc(LIGHT, 0, 14, -27, 52, 3, -PI / 2)
  rt.polyDisc(CORE, 0, 14, -30, 30, 3, -PI / 2)
  // 3 precision emitter truss struts & corner hex fasteners
  for (let i = 0; i < 3; i++) {
    const a = -PI / 2 + i * TAU / 3
    rt.rod(DARK, [cos(a) * 26, 14 + sin(a) * 26, -31], [cos(a) * 66, 14 + sin(a) * 66, -31], 3.8, 3.2, 8)
    rt.cyl(EDGE, cos(a) * 72, 14 + sin(a) * 72, -30, 4.5, 4.5, 7, 6, 0)
  }
  rt.done()

  // Center dorsal spine fin & abdominal sternum chevron (single copy)
  const spC = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Central silver neck-back collar wedge & sleek ribbed spine spine-blade
  spC.rbox(EDGE, 0, 498, 124, 152, 52, 84, 12, SHELL, 0.24, 0, 0, DARK)
  spC.rbox(SHELL, 0, 392, 184, 84, 212, 48, 12, EDGE, 0.04, 0, 0, DARK)
  for (let i = 0; i < 4; i++) {
    spC.rbox(i % 2 === 0 ? EDGE : DARK, 0, 456 - i * 42, 208, 56, 12, 14, 3, DARK, 0.08, 0, 0, DARK)
  }
  // Sharp angular lower sternum V-chevron beneath the triangle RT
  spC.plate(EDGE, [[0, 266], [74, 312], [58, 250], [0, 214], [-58, 250], [-74, 312]], -198, -18, DARK, 0, 0, DARK)
  spC.plate(SHELL, [[0, 256], [48, 286], [0, 232], [-48, 286]], -208, -8, EDGE, 0, 0, DARK)
  spC.done()

  // Sleek angular silver waist belt & crimson center chevron (single copy)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(EDGE, 0, 58, -126, 206, 36, 54, 10, SHELL, 0.1, 0, 0, DARK)
  hp.rbox(SHELL, 0, 12, -134, 108, 86, 48, 12, EDGE, 0.18, 0, 0, DARK)
  hp.rbox(EDGE, 0, -18, 114, 188, 66, 42, 10, DARK, -0.1, 0, 0, DARK)
  hp.done()

  // Sleek helmet dorsal fin & angular silver forehead wedge (single copy)
  const hdC = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  // Iconic razor-sharp Silver Centurion crest fin
  hdC.rbox(EDGE, 0, 226, 8, 26, 26, 152, 5, SHELL, 0.08, 0, 0, DARK)
  hdC.rbox(SHELL, 0, 236, 24, 12, 16, 112, 3, EDGE, 0.08, 0, 0, DARK)
  // Angular silver faceplate brow crest
  hdC.plate(EDGE, [[0, 198], [66, 182], [54, 158], [0, 170], [-54, 158], [-66, 182]], -106, -18, SHELL, 0, 0, DARK)
  hdC.done()

  for (const limb of limbs) {
    const s = limb.s

    // 2. Helmet mirrored silver cheek faceplate & angular ear hubs
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    // Crisp sculpted silver cheek/jaw faceplate flange
    hd.plate(EDGE, [[22, 128], [76, 148], [82, 82], [38, 62], [14, 88]], -96, -18, SHELL, 0.04, 0, DARK)
    // Sleek hexagonal swept ear-hub pod
    hd.rbox(SHELL, 86, 124, 6, 22, 68, 86, 6, EDGE, 0.08, -0.14, -0.08, DARK)
    hd.lathe(EDGE, 96, 122, 4, [[0, 24, EDGE], [10, 22, DARK], [18, 16, EDGE]], 6, 1, false, true)
    hd.cyl(LIGHT, 112, 122, 4, 7.5, 7.5, 5, 10, 1)
    hd.done()

    // 3. Sleek Crimson & Silver Layered Chest Armor Chevrons
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Broad sculpted silver diagonal collar-to-chest fascia sweeping cleanly around torso
    const chestRows = [
      [[ 84, 486, -162], [148, 492, -124], [188, 486, -68]],
      [[ 96, 412, -206], [162, 412, -172], [206, 398, -104]],
      [[ 78, 326, -198], [136, 326, -168], [182, 314, -104]]
    ]
    tr.surf(EDGE, chestRows, false, false)
    // Crisp crimson inset facet breaking up the silver shoulder-chest armor
    tr.rbox(SHELL, 148, 434, -168, 66, 74, 24, 6, EDGE, -0.18, -0.34, -0.22, DARK)
    tr.rbox(LIGHT, 152, 456, -178, 34, 6, 6, 1.5, CORE, -0.18, -0.34, -0.22, LIGHT)
    // Raised angular silver trapezius collar wing
    tr.rbox(EDGE, 126, 514, -26, 86, 38, 168, 10, SHELL, 0.12, -0.16, -0.26, DARK)
    // Sleek angled waist oblique vents
    for (let i = 0; i < 2; i++) {
      tr.rbox(EDGE, 126 + i * 10, 242 - i * 38, -158 + i * 16, 76, 18, 22, 4, DARK, 0.1, -0.36, 0.24, DARK)
    }
    tr.done()

    // 4. Swept Angular Dorsal Aero-Flap & Thruster Wing Pack
    const pk = makeBuilder(kit, spine, s, [104, 408, 194], (m, side, k, st) => {
      assemblyOffset(m, side, [104, 408, 194], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.set(
        -0.18 * k.glide - 0.26 * k.brake,
        -side * (0.42 + 0.14 * k.brake),
        side * (-0.28 - 0.36 * k.glide)
      )
    })
    // Main swept crimson/silver dorsal aero blade
    pk.plate(SHELL, [[-26, -68], [-8, 128], [218, 118], [168, -18], [28, -94]], 18, 24, EDGE, 0.06, 0, DARK)
    pk.plate(EDGE, [[10, 28], [198, 98], [166, 32], [28, -16]], 24, 10, SHELL, 0.04, 0, DARK)
    pk.plate(LIGHT, [[38, 52], [176, 84], [164, 68], [38, 34]], 28, 5, CORE, 0, 0, LIGHT)
    // Compact lower secondary trim flap
    pk.plate(EDGE, [[-18, -82], [24, -18], [134, -44], [84, -98]], 16, 16, DARK, 0.05, 0, DARK)
    // Integrated vertical thruster pod with glowing cyan nozzle
    pk.lathe(DARK, 6, -98, 26, [
      [-58, 38, DARK], [-38, 30, EDGE], [8, 36, SHELL], [34, 28, DARK]
    ], 18, 2, false, true)
    pk.torus(EDGE, 6, -124, 26, 32, 4.5, 18, 6, 2)
    pk.cyl(LIGHT, 6, -148, 26, 24, 18, 10, 14, 2)
    pk.done()

    // 5. ICONIC Winged Angular Silver Pauldrons (hallmark Silver Centurion silhouette!)
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.04 * k.glide + 0.09 * k.hit)
    })
    // Contoured angular silver main shoulder shell (wrapping cleanly over deltoid)
    const shRows = [
      [[ 52,  92, -62], [ 76, 108, -16], [ 76, 108, 22], [ 52,  90, 62]],
      [[102,  56, -98], [132,  68, -28], [132,  68, 28], [100,  54, 98]],
      [[128, -12, -104],[146,  -8, -32], [146,  -8, 32], [126, -12, 104]],
      [[108, -62, -78], [126, -64, -22], [126, -64, 22], [106, -60, 78]]
    ]
    sh.surf(EDGE, shRows, false, false)
    // Sharp iconic winged crimson & silver crest flaring up at shoulder tip
    sh.plate(EDGE, [[-64, 34], [-10, 108], [68, 104], [82, 42], [44, -20], [-52, -16]], 124, 18, SHELL, 0.12, 1, DARK)
    sh.plate(SHELL, [[-40, 32], [-4, 82], [48, 78], [52, 26]], 132, 8, EDGE, 0.12, 1, DARK)
    sh.rbox(LIGHT, 134, 48, -6, 6, 8, 62, 1.5, CORE, 0, 0, -0.22, LIGHT)
    // Stepped outer pivot ring
    sh.torus(SHELL, 128, -16, 0, 44, 6, 20, 6, 1)
    sh.cyl(DARK, 132, -16, 0, 26, 22, 12, 14, 1)
    sh.done()

    // 6. Upper Arm Sleek Silver Sleeve Guard
    const ua = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ua.lathe(EDGE, 10, -158, 0, [
      [-74, 72, DARK], [-46, 86, EDGE], [22, 90, EDGE], [66, 82, SHELL]
    ], 16, 2, false, false)
    ua.rbox(SHELL, 92, -158, -8, 16, 118, 52, 5, EDGE, 0, 0, 0.04, DARK)
    ua.done()

    // 7. Forearm Bracer & Twin Retractable Vibratory Energy Blades!
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Tapered angular crimson/silver gauntlet casing wrapping forearm
    el.lathe(SHELL, 8, 0, 0, [
      [-118, 66, EDGE], [-84, 80, SHELL], [-12, 92, SHELL], [68, 86, EDGE], [98, 74, DARK]
    ], 16, 2, false, false)
    el.torus(EDGE, 8, -104, 0, 70, 6.5, 18, 6, 2)
    // Heavy precision blade emitter rail housing along outer (+X) gauntlet
    el.rbox(DARK, 94, 18, 0, 32, 134, 74, 7, EDGE, 0, 0, 0.04, DARK)
    el.rbox(EDGE, 108, 28, 0, 14, 104, 62, 4, SHELL, 0, 0, 0.04, DARK)
    for (const y of [-24, 24, 66]) {
      el.cyl(BRASS, 116, y, -20, 4.5, 4.5, 6, 6, 1)
      el.cyl(BRASS, 116, y,  20, 4.5, 4.5, 6, 6, 1)
    }
    el.rbox(LIGHT, 116, 4, 0, 6, 56, 8, 1.5, CORE, 0, 0, 0, LIGHT)
    el.done()

    // Retractable Twin Forearm Energy Blades (slide dynamically along -Y on strike/action!)
    const bl = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.position.y -= k.hit * 0.068
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Primary long razor-sharp silver energy blade (-Z forward edge glowing cyan!)
    bladeFin(bl, EDGE, LIGHT, 108, -20, -276, -14, 24, 7, 0.02, 0.06)
    // Secondary shorter parallel inner cutter blade (iconic twin-blade look!)
    bladeFin(bl, ALLOY, CORE, 104, -36, -214, 20, 16, 5.5, 0.01, -0.08)
    // Sleek glowing emitter bridge bar between twin blades
    bl.rbox(LIGHT, 106, -42, 3, 10, 46, 28, 2, CORE, 0, 0, 0, LIGHT)
    bl.done()

    // 8. Sculpted Thighs with Silver Upper Chevron
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(EDGE, 88, 66, -16, 36, 138, 118, 12, SHELL, 0, 0.08, 0.06, DARK)
    th.rbox(SHELL, 84, -44, -18, 32, 92, 108, 10, EDGE, 0, 0.08, 0.04, DARK)
    th.rbox(EDGE, 98, 28, -68, 22, 128, 22, 5, DARK, 0, 0.24, 0.04, DARK)
    th.done()

    // 9. Pointed Angular Silver Poleyn Knee Cap & Sleek Aero Calf Greaves
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Pointed angular silver poleyn knee armor matching Hot Toys MMS213
    kn.plate(EDGE, [[0, 266], [56, 214], [48, 142], [0, 122], [-48, 142], [-56, 214]], -124, -26, SHELL, 0, 0, DARK)
    kn.plate(SHELL, [[0, 242], [30, 198], [0, 146], [-30, 198]], -136, -10, EDGE, 0, 0, DARK)
    // Contoured crimson & silver outer shin greave
    const shinRows = [
      [[64,  106, -78], [92,  106, -14], [88,  106, 48], [58,  106, 86]],
      [[68,   12, -88], [98,   12, -16], [96,   12, 52], [64,   12, 98]],
      [[66, -108, -82], [96, -108, -16], [92, -108, 44], [60, -108, 84]]
    ]
    kn.surf(SHELL, shinRows, false, false)
    // Swept angular silver lateral shin aero-fin
    kn.plate(EDGE, [[-26, 98], [26, 114], [38, -96], [-22, -82]], 94, 16, SHELL, 0.06, 1, DARK)
    kn.rbox(LIGHT, 102, 24, 18, 6, 72, 10, 1.5, CORE, 0, 0, 0, LIGHT)
    kn.torus(EDGE, 4, -144, 0, 72, 7.5, 18, 6, 2)
    kn.done()

    // 10. Sleek Faceted Crimson/Silver Boot Fairings (above sole y = -112)
    const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 0, -64, -52, 128, 48, 224, 14, EDGE, 0.06, 0, 0, DARK)
    bt.rbox(EDGE, 0, -76, -148, 122, 34, 84, 10, SHELL, 0.14, 0, 0, DARK)
    bt.rbox(EDGE, 72, -32, 14, 16, 46, 86, 5, DARK, -0.08, 0.1, 0, DARK)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 10,
  slug: "mark-xxxiii-silver-centurion",
  title: "Mark XXXIII · Silver Centurion",
  spec: "Enhanced Energy · Blades",
  mark: "MK 33",
  codename: "Centurion",
  film: "Iron Man 3",
  group: "core",
  cruise: 42,
  boost: 142,
  damage: 1.24,
  charge: 0.21,
  jet: [0.72,0.96,2.3],
  scale: 1.0,
  throttle: 4.3,
  run: 7.2,
  sprint: 13.0,
  carry: 0,
  gauntlet: 1.42,
  guard: 0.22,
  tip: "Enhanced energy suit with triangle RT, magnetic shield & twin retractable forearm blades.",
  underwater: false,
  waterLimit: 25,
  finish: [
    0x0b0a0e, // 0 RUBBER  obsidian undersuit
    0x24262e, // 1 DARK    gunmetal mechanical frame
    0x9c0e18, // 2 SHELL   metallic crimson red
    0xd8dfe6, // 3 EDGE    mirror-brushed silver plating
    0xe4eaf0, // 4 ACCENT  bright silver highlights
    0x4a0810, // 5 UNDER   deep anodized crimson recess
    0x08070a, // 6 VENT    recessed dark intake
    0x72f5ff, // 7 LIGHT   emissive cyan (UNCHANGED)
    0xe2fdff, // 8 CORE    white-cyan hot core
    0xaeb6c0, // 9 BRASS   cool titanium fasteners
    0xcbd4de, // 10 GOLD   secondary brushed chrome-silver
    0x747c86  // 11 ALLOY  mid-tone steel blade core
  ],
  zonePalette: [
    0,               // 0 spine/back: crimson
    0,               // 1 chest: crimson (overlaid by sculpted silver chevrons)
    [0xd8dfe6, 2],   // 2 shoulder guard: silver
    0,               // 3 thigh: crimson
    [0xd8dfe6, 2],   // 4 upper arm: silver
    0,               // 5 head/helmet: crimson (silver faceplate sculpted)
    [0xd8dfe6, 2],   // 6 dorsal scoops: silver
    [0xd4dce4, 2],   // 7 hip/pelvis: silver
    0,               // 8 wrist/hand: crimson
    0,               // 9 boot: crimson
    0,               // 10 forearm: crimson (silver blade rails sculpted)
    0                // 11 shin/knee: crimson (silver poleyn & aero-fin sculpted)
  ],
  loadout: {
    flight: "standard",
    lmb: "Pulse Repulsor",
    rmb: "Energy Unibeam",
    s1: "Tri-Core Unibeam",
    s2: null,
    s3: null,
    s4: "Blade Sweep",
    s5: "Magnetic Field",
    q: "Pulse Wave",
    x: "Core Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.25,
    qRadius: 19
  },
  signature: {
    name: "Heated Blade Cyclone",
    kind: "blade_cyclone",
    cooldown: 10,
    duration: 0.9,
    color: 0xff3b28,
    desc: "Extends twin superheated blades in a 360° thermal slash wave."
  },
  build(bones, kit) {
    return buildCenturionArmor(bones, kit)
  }
}
