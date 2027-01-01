import {
  makeBuilder, assemblyOffset, sin, cos, PI, max,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Helper: thin curved aircraft-panel shell spanning angles a0..a1 around Y axis.
// surf() normal = dc x dr; ascending Y & descending angle faces outward.
function buildPanelArc(b, cIdx, yRows, rxFn, rzFn, a0, a1, segs, cx = 0, cz = 0, thick = 0, edgeC = EDGE, backC = DARK) {
  const outer = [], inner = []
  for (let ri = 0; ri < yRows.length; ri++) {
    const t = ri / max(1, yRows.length - 1)
    const y = yRows[ri]
    const rO = [], rI = []
    for (let ci = 0; ci <= segs; ci++) {
      const u = ci / segs
      const a = a1 + (a0 - a1) * u
      const rx = rxFn(t, u), rz = rzFn(t, u)
      rO.push([cx + cos(a) * rx, y, cz + sin(a) * rz])
      if (thick > 0) rI.push([cx + cos(a) * max(4, rx - thick), y, cz + sin(a) * max(4, rz - thick)])
    }
    outer.push(rO)
    if (thick > 0) inner.push(rI)
  }
  b.surf(cIdx, outer, false, false)
  if (thick > 0) {
    const R = yRows.length - 1
    b.surf(backC, inner, false, true)
    b.surf(edgeC, [outer[R], inner[R]], false, false)
    b.surf(edgeC, [inner[0], outer[0]], false, false)
    b.surf(edgeC, outer.map((r, i) => [inner[i][0], r[0]]), false, false)
    b.surf(edgeC, outer.map((r, i) => [r[segs], inner[i][segs]]), false, false)
  }
}

function rivetArc(b, cIdx, cx, cy, cz, rx, rz, a0, a1, count, r = 2.8, h = 4.5, axis = 0) {
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1)
    const a = a0 + (a1 - a0) * f
    b.cyl(cIdx, cx + cos(a) * rx, cy, cz + sin(a) * rz, r, r * 0.8, h, 6, axis)
  }
}

function rivetLine(b, cIdx, p0, p1, count, r = 2.8, h = 4.5, axis = 0) {
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1)
    b.cyl(
      cIdx,
      p0[0] + (p1[0] - p0[0]) * f,
      p0[1] + (p1[1] - p0[1]) * f,
      p0[2] + (p1[2] - p0[2]) * f,
      r, r * 0.8, h, 6, axis
    )
  }
}

// Bespoke MCU Mark II (2008 Iron Man — Unpainted Riveted Silver Flight Prototype)
// Features: circular Arc Reactor w/ bolt flange, riveted aircraft panel seams, machined ear discs,
// articulated dorsal air-brake flaps + booster pods, lower lumbar flaps, and calf stabilizer flaps.
// Zero offensive ordnance (missiles/guns/flares/shields omitted per 2008 flight prototype lore).
function buildMark2(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // ── 1. CIRCULAR PROTOTYPE ARC REACTOR (replaces Titan diamond bezel) ──
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.polyDisc(DARK, 0, 0, -2, 82, 28, 0)
  rt.lathe(DARK, 0, 0, 0, [
    [0, 88, DARK], [-10, 86, SHELL], [-20, 82, EDGE], [-30, 74, DARK], [-34, 62, UNDER]
  ], 32, 0, true, false)
  rt.torus(EDGE, 0, 0, -29, 71, 7.5, 32, 9, 0)
  rt.torus(DARK, 0, 0, -28, 56, 4.2, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -28.5, 55, 28, 0)
  rt.torus(CORE, 0, 0, -30.5, 34, 2.5, 24, 6, 0)
  rt.polyDisc(CORE, 0, 0, -31.5, 27, 24, 0)
  // 10 radial palladium stator ribs & 12 outer flange rivets
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    rt.rod(DARK, [cos(a) * 28, sin(a) * 28, -32.2], [cos(a) * 65, sin(a) * 65, -32.2], 3.1, 2.6, 6)
    rt.cyl(EDGE, cos(a) * 53, sin(a) * 53, -32.8, 2.4, 2.4, 4, 5, 0)
  }
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12
    rt.cyl(EDGE, cos(a) * 80, sin(a) * 80, -21, 3.0, 2.6, 5, 6, 0)
  }
  rt.done()

  // ── 2. HELMET: Machined Riveted Silver Ear Hubs, Cranial Seam Crest & Brow Rivets ──
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  // Sleek center cranial spine plate hugging head crown (y=252..155, back +Z)
  hd.rbox(SHELL, 0, 232, 34, 26, 12, 132, 4, EDGE, -0.18, 0, 0, DARK)
  hd.rbox(ACCENT, 0, 212, 92, 24, 12, 54, 3, EDGE, -0.78, 0, 0, DARK)
  // Subtle forehead rivet rows tracing aircraft panel seam around faceplate crown
  rivetArc(hd, DARK, 0, 218, -28, 72, 66, -PI * 0.85, -PI * 0.15, 7, 2.5, 4, 0)
  rivetArc(hd, DARK, 0, 178, -28, 86, 82, -PI * 0.82, -PI * 0.18, 6, 2.4, 4, 0)
  // Rear occipital panel cap covering seam
  buildPanelArc(
    hd, SHELL,
    [106, 148, 192],
    (t) => 94 - t * 14,
    (t) => 112 - t * 18,
    PI * 0.22, PI * 0.78, 8, 0, -4, 7, EDGE, DARK
  )
  for (const s of [-1, 1]) {
    // Stepped machined circular ear hub (iconic Mark II bolted disc!)
    hd.lathe(EDGE, s * 91, 120, 4, [
      [0, 26, DARK], [s * 8, 24, EDGE], [s * 14, 20, SHELL], [s * 17, 13, ACCENT]
    ], 22, 1, false, true, SHELL)
    hd.torus(DARK, s * 102, 120, 4, 20, 2.6, 20, 6, 1)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      hd.cyl(DARK, s * 105, 120 + sin(a) * 16, 4 + cos(a) * 16, 2.2, 2.2, 4, 6, 1)
    }
    // Jaw cheek seam rivet pairs & temple trim
    rivetLine(hd, DARK, [s * 76, 114, -76], [s * 82, 56, -64], 4, 2.2, 4, 1)
    hd.rbox(EDGE, s * 86, 144, -22, 8, 12, 46, 2, DARK, 0, -s * 0.18, 0, DARK)
  }
  hd.done()

  // ── 3. TORSO: Clavicle Yokes, Collar Ring, Chest Rivet Seams & Central Spine Rail ──
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Machined neck collar gasket ring
  tr.torus(EDGE, 0, 504, -6, 114, 7.5, 28, 7, 2, 0.12, PI - 0.24)
  tr.torus(DARK, 0, 496, -8, 120, 5.0, 28, 6, 2, 0.18, PI - 0.36)
  // Upper sternum trapezoidal panel + rivets
  tr.rbox(SHELL, 0, 474, -162, 112, 44, 18, 5, EDGE, -0.32, 0, 0, DARK)
  rivetLine(tr, DARK, [-42, 480, -172], [42, 480, -172], 4, 2.5, 4, 0)
  // Central dorsal riveted spine rail (cleanly covers Titan rear seam & houses dorsal hatch cap)
  tr.rbox(ALLOY, 0, 314, 162, 56, 336, 28, 6, EDGE, -0.04, 0, 0, DARK)
  for (let i = 0; i < 7; i++) {
    const ry = 172 + i * 44
    tr.rbox(i % 2 ? EDGE : SHELL, 0, ry, 174, 44, 24, 12, 3, DARK, -0.04, 0, 0, DARK)
    tr.cyl(DARK, -15, ry, 180, 2.4, 2.4, 4, 6, 0)
    tr.cyl(DARK, 15, ry, 180, 2.4, 2.4, 4, 6, 0)
  }
  // Upper circular dorsal service aperture bezel (frames/covers Titan diamond rear hatch at z=215)
  tr.lathe(DARK, 0, 491, 206, [[0, 62, DARK], [16, 56, EDGE], [32, 46, SHELL], [38, 36, DARK]], 24, 0, true, true, DARK)
  tr.torus(EDGE, 0, 491, 238, 44, 5.5, 24, 6, 0)
  tr.polyDisc(LIGHT, 0, 491, 236, 30, 18, 0)
  tr.polyDisc(CORE, 0, 491, 239, 16, 16, 0)

  for (const s of [-1, 1]) {
    // Sleek clavicle armor yoke strap with aircraft rivets
    tr.rod(EDGE, [s * 68, 468, -154], [s * 162, 494, -84], 7.5, 6.2, 8)
    tr.rod(DARK, [s * 74, 456, -158], [s * 160, 482, -88], 3.8, 3.2, 6)
    rivetLine(tr, DARK, [s * 82, 474, -148], [s * 150, 494, -92], 5, 2.5, 4, 0)
    // Lower chest / ribcage horizontal riveted seam fillets framing the core
    for (let i = 0; i < 3; i++) {
      const y = 266 - i * 48
      tr.rod(EDGE, [s * 54, y, -162 + i * 6], [s * 124, y + 16, -134 + i * 10], 4.2, 3.6, 6)
      rivetLine(tr, DARK, [s * 66, y + 6, -160 + i * 6], [s * 116, y + 18, -138 + i * 10], 3, 2.2, 4, 0)
    }
    // Pectoral outer shoulder seam arc rivets
    rivetLine(tr, DARK, [s * 128, 434, -164], [s * 172, 336, -142], 5, 2.6, 4, 0)
    // Rear shoulder blade hinge anchor bracket
    tr.rbox(DARK, s * 104, 412, 166, 46, 86, 28, 5, EDGE, 0.08, s * 0.24, 0, DARK)
  }
  tr.done()

  // ── 4. HIP / PELVIS: Riveted Aircraft Belt Seam & Side Hip Fairings ──
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  for (const s of [-1, 1]) {
    hp.rbox(SHELL, s * 112, 62, -118, 86, 28, 20, 5, EDGE, 0.08, -s * 0.42, s * 0.14, DARK)
    rivetLine(hp, DARK, [s * 84, 58, -132], [s * 140, 70, -104], 4, 2.4, 4, 0)
    // Outer upper thigh-joint fairing cap + circular hinge stud
    hp.rbox(ALLOY, s * 168, 24, -10, 22, 68, 128, 6, EDGE, 0, 0, s * 0.16, DARK)
    hp.cyl(EDGE, s * 178, 24, -10, 20, 18, 10, 14, 1)
    hp.cyl(DARK, s * 184, 24, -10, 8, 8, 6, 8, 1)
  }
  hp.done()

  // ── 5. LIMBS: Pauldrons, Forearm Seam Plates, Articulated Dorsal & Calf Air-Brake Flaps, Boots ──
  for (const limb of limbs) {
    const s = limb.s

    // Shoulder / Pauldron: contoured riveted deltoid shell + circular machined maintenance cap
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    sh.torus(EDGE, 98, -16, 0, 54, 6.2, 24, 8, 1)
    sh.torus(DARK, 94, 4, 0, 56, 4.0, 22, 6, 1, -0.65, PI * 0.72)
    // Outer riveted shoulder hub disc
    sh.lathe(SHELL, 106, -16, 0, [[0, 34, DARK], [8, 30, EDGE], [13, 22, ALLOY]], 20, 1, false, true, SHELL)
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8
      sh.cyl(DARK, 109, -16 + sin(a) * 46, cos(a) * 46, 2.8, 2.8, 5, 6, 1)
    }
    sh.rbox(SHELL, 76, 46, 0, 42, 16, 102, 5, EDGE, 0, 0, -0.58, DARK)
    rivetLine(sh, DARK, [90, 38, -36], [90, 38, 36], 4, 2.4, 4, 1)
    sh.done()

    // Upper Arm (bicep): machined cuff band & exposed elbow hinge pins
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.torus(EDGE, 16, -172, 0, 74, 5.2, 20, 6, 2)
    ba.cyl(EDGE, 68, -310, 0, 16, 14, 14, 12, 1)
    ba.cyl(DARK, 76, -310, 0, 7, 7, 6, 8, 1)
    rivetLine(ba, DARK, [88, -116, -14], [88, -228, -14], 4, 2.4, 4, 1)
    ba.done()

    // Forearm (elbow offset [0, -135, 0]): curved riveted vambrace seam, wrist collar & dorsal thruster vent
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    buildPanelArc(
      el, SHELL,
      [-74, -8, 66],
      (t) => 78 + t * 5,
      (t) => 72 + t * 5,
      -PI * 0.34, PI * 0.34, 8, 8, 0, 9, EDGE, DARK
    )
    rivetLine(el, DARK, [82, 54, -26], [78, -62, -26], 4, 2.4, 4, 1)
    rivetLine(el, DARK, [82, 54, 26], [78, -62, 26], 4, 2.4, 4, 1)
    // Sleek recessed outer forearm panel crease & twin machined bolts
    el.rbox(EDGE, 88, 0, 0, 10, 118, 22, 3, DARK, 0, 0, 0, DARK)
    el.cyl(DARK, 94, 42, 0, 3.2, 3.2, 4, 6, 1)
    el.cyl(DARK, 94, -42, 0, 3.2, 3.2, 4, 6, 1)
    // Wrist stabilizer collar ring & tiny cyan repulsor capacitor slit
    el.torus(EDGE, 4, -84, 0, 66, 5.2, 22, 6, 2)
    el.rbox(LIGHT, 74, -52, 0, 6, 24, 10, 1, CORE, 0, 0, 0, LIGHT)
    el.done()

    // Thigh: riveted outer panel strip & subtle side vent seam
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(ALLOY, 102, 16, -6, 18, 212, 48, 5, EDGE, 0, 0, 0.04, DARK)
    rivetLine(th, DARK, [112, 98, -20], [108, -72, -20], 5, 2.5, 4, 1)
    th.cyl(EDGE, 96, -212, 0, 18, 16, 16, 12, 1) // knee hinge disc
    th.done()

    // Shin / Greave (knee offset [0, -195, 0]): sleek front riveted crease + ankle collar
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    kn.rbox(EDGE, 78, -6, -8, 14, 198, 42, 4, DARK, 0, 0, 0.03, DARK)
    rivetLine(kn, DARK, [86, 78, -22], [82, -88, -22], 5, 2.4, 4, 1)
    kn.torus(EDGE, 4, -138, 0, 62, 5.5, 22, 6, 2)
    kn.done()

    // Iconic Mark II ARTICULATED CALF AIR-BRAKE FLAP (flares during flight braking!)
    const cFlap = makeBuilder(kit, limb.knee, s, [12, -148, 74], (m, side, k, st) => {
      assemblyOffset(m, side, [12, -148, 74], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = 0.08 + 0.42 * k.brake + 0.16 * k.glide
      m.rotation.y = side * (0.06 + 0.12 * k.brake)
    })
    cFlap.rbox(SHELL, 0, -56, 16, 68, 126, 16, 4, EDGE, -0.08, 0, 0, DARK)
    cFlap.rbox(DARK, 0, -48, 8, 44, 88, 10, 2, EDGE, -0.08, 0, 0, DARK)
    cFlap.rod(EDGE, [0, -4, 4], [0, -78, 14], 4.2, 3.6, 6) // actuator strut
    rivetLine(cFlap, DARK, [-24, -110, 24], [24, -110, 24], 4, 2.2, 4, 0)
    cFlap.done()

    // Boot: sleek aircraft toe fairing & twin machined ankle hinge discs
    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(SHELL, 0, -20, -104, 114, 34, 88, 9, EDGE, 0.16, 0, 0, DARK)
    rivetLine(bt, DARK, [-40, -6, -128], [40, -6, -128], 4, 2.4, 4, 2)
    bt.cyl(EDGE, 64, -10, 6, 18, 16, 12, 14, 1)
    bt.cyl(DARK, 71, -10, 6, 7, 7, 5, 8, 1)
    bt.done()

    // ── 6. SIGNATURE MARK II DORSAL AIR-BRAKE FLAPS & TWIN INTEGRATED THRUSTERS ──
    const dFlap = makeBuilder(kit, spine, s, [98, 412, 168], (m, side, k, st) => {
      assemblyOffset(m, side, [98, 412, 168], st.assembly, 1.15, 0.12, 0.06, 0.24)
      m.rotation.set(-0.22 * k.glide - 0.52 * k.brake, -side * (0.14 + 0.24 * k.brake), side * (-0.1 - 0.4 * k.glide))
    })
    // Cambered riveted airfoil dorsal flap + recessed hinge frame + glowing trailing vent
    dFlap.plate(SHELL, [[-40, -118], [-30, 108], [52, 124], [66, -86], [20, -128]], 22, 24, EDGE, 0.12, 0, DARK)
    dFlap.plate(ALLOY, [[-22, -74], [-14, 78], [38, 92], [44, -56]], 26, 8, EDGE, 0.12, 0, DARK)
    // Perimeter rivet lines along top & trailing flap edges
    rivetLine(dFlap, DARK, [-22, 96, 27], [44, 112, 27], 5, 2.6, 5, 0)
    rivetLine(dFlap, DARK, [46, 98, 25], [58, -74, 25], 6, 2.6, 5, 0)
    dFlap.rod(DARK, [-8, 12, 10], [26, 48, 22], 5.5, 4.8, 6) // hydraulic extension arm
    dFlap.lathe(DARK, 12, -124, 18, [[-24, 22, EDGE], [-8, 26, DARK], [20, 23, SHELL]], 18, 2, false, true)
    dFlap.torus(EDGE, 12, -142, 18, 22, 3.6, 18, 6, 2)
    dFlap.cyl(LIGHT, 12, -148, 18, 15, 13, 9, 14, 2)
    dFlap.done()

    // Secondary lower lumbar air-brake micro-flaps
    const lFlap = makeBuilder(kit, spine, s, [76, 226, 152], (m, side, k, st) => {
      assemblyOffset(m, side, [76, 226, 152], st.assembly, 1.15, 0.1, 0.04, 0.2)
      m.rotation.set(-0.18 * k.glide - 0.44 * k.brake, -side * (0.12 + 0.18 * k.brake), side * (-0.08 - 0.24 * k.glide))
    })
    lFlap.plate(SHELL, [[-24, -56], [-18, 48], [38, 56], [44, -44]], 18, 16, EDGE, 0.08, 0, DARK)
    rivetLine(lFlap, DARK, [30, 44, 21], [36, -34, 21], 4, 2.2, 4, 0)
    lFlap.done()
  }
  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 15,
  slug: "mark-ii",
  title: "Mark II",
  spec: "Flight Prototype · 2008",
  mark: "MK 02",
  codename: "II",
  film: "Iron Man",
  group: "core",
  cruise: 48,
  boost: 165,
  damage: 0.88,
  charge: 0.127,
  jet: [0.74,1.68,1.27],
  scale: 1,
  throttle: 4.1,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1,
  guard: 0.18,
  tip: "Unarmed riveted silver flight prototype. Icing warning above 140 m altitude; no shields or missiles.",
  underwater: false,
  waterLimit: 12,
  finish: [0x11151b,0x3e4652,0xd4dce6,0xf3f7fb,0x9aa6b6,0x667282,0x0b0e13,0xb8f4ff,0xf2fdff,0x96a3b2,0xe8eef5,0x768292],
  zonePalette: [0,0,0,[0xc6d0dc,1],[0xb9c4d2,1],0,0,[0xa6b2c2,1],0,[0x9aa7b8,1],[0xb9c4d2,1],[0xc6d0dc,1]],
  loadout: {"flight":"icing","lmb":"Thruster Test","rmb":"Stabilizer Beam","s1":"Test Flash","s2":null,"s3":null,"s4":null,"s5":null,"q":"Repulsor Slam","x":null,"lmbMode":"light","rmbMode":"laser","s1Mult":0.55,"s2Count":0,"qRadius":17,"flameMult":1},
  signature: {
    name: "Icing Purge Vent",
    kind: "cryo_vent",
    cooldown: 10,
    duration: 1,
    color: 0xb8f2ff,
    desc: "Shatters built-up icing in a frost ring, restoring flight power."
  },
  build(bones, kit) {
    return buildMark2(bones, kit)
  }
}
