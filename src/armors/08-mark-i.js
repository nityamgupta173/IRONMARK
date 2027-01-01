import {
  makeBuilder, assemblyOffset, sin, cos, PI, max, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Helper: curved hammered plate shell spanning angles a0..a1 (around Y axis) with optional radius warp.
// Note: surf() normal = dc x dr; ascending Y (dr=+Y) & descending a (dc=-tan) faces outward.
function buildArcShell(b, cIdx, yRows, rxFn, rzFn, a0, a1, segs, cx = 0, cz = 0, thick = 0, edgeC = DARK, backC = RUBBER, seed = 0) {
  const outer = [], inner = []
  for (let ri = 0; ri < yRows.length; ri++) {
    const t = ri / max(1, yRows.length - 1)
    const y = yRows[ri]
    const rowO = [], rowI = []
    for (let ci = 0; ci <= segs; ci++) {
      // Sweep from a1 -> a0 so dc x dr points radially outward
      const u = ci / segs
      const a = a1 + (a0 - a1) * u
      const hammer = 2.2 * sin(ri * 3.7 + ci * 2.3 + seed) + 1.4 * cos(ci * 5.1 - ri * 1.9 + seed)
      const rx = rxFn(t, u) + hammer
      const rz = rzFn(t, u) + hammer
      const ox = cx + cos(a) * rx
      const oz = cz + sin(a) * rz
      rowO.push([ox, y, oz])
      if (thick > 0) {
        rowI.push([cx + cos(a) * max(4, rx - thick), y, cz + sin(a) * max(4, rz - thick)])
      }
    }
    outer.push(rowO)
    if (thick > 0) inner.push(rowI)
  }
  b.surf(cIdx, outer, false, false)
  if (thick > 0) {
    b.surf(backC, inner, false, true)
    // Rim caps (top, bottom, left, right)
    const R = yRows.length - 1
    b.surf(edgeC, [outer[R], inner[R]], false, false)
    b.surf(edgeC, [inner[0], outer[0]], false, false)
    b.surf(edgeC, outer.map((r, i) => [inner[i][0], r[0]]), false, false)
    b.surf(edgeC, outer.map((r, i) => [r[segs], inner[i][segs]]), false, false)
  }
}

// Helper: curved multi-segment cable/hose running through 3D control points (catmull-ish quadratic chain).
function buildCable(b, cIdx, pts, r, seg = 6) {
  for (let i = 0; i < pts.length - 1; i++) {
    b.rod(cIdx, pts[i], pts[i + 1], r, r * 0.98, seg)
  }
}

function buildHelix(b, cIdx, cx, cy, cz, radius, height, turns, tubeR, steps = 28) {
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const f = i / steps
    const a = f * turns * TAU
    pts.push([cx + cos(a) * radius, cy + (f - 0.5) * height, cz + sin(a) * radius])
  }
  buildCable(b, cIdx, pts, tubeR, 5)
}

function rivetLine(b, cIdx, p0, p1, count, r = 5.2, h = 8, axis = 0) {
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1)
    b.cyl(
      cIdx,
      p0[0] + (p1[0] - p0[0]) * f,
      p0[1] + (p1[1] - p0[1]) * f,
      p0[2] + (p1[2] - p0[2]) * f,
      r, r * 0.85, h, 6, axis
    )
  }
}

// Bespoke museum-grade Mark I (2008 Iron Man cave prototype)
// Bulky, hand-hammered, asymmetrical raw iron plates, brown leather harness straps,
// open exposed back with rotary motor, dual fuel tanks, twin uneven smokestacks & wiring.
function buildMark1(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // ── 1. TORSO, BREASTPLATE, COLLAR, FIRST-GEN ARC REACTOR & OPEN BACK ──
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })

  // Dark oiled-leather / soot undersuit chassis tucked behind incomplete iron sheets
  tr.lathe(RUBBER, 0, 326, -18, [
    [-216, 174, RUBBER], [-90, 186, DARK], [40, 206, RUBBER], [150, 198, DARK], [216, 152, RUBBER]
  ], 14, 2, true, true, RUBBER)

  // Curved asymmetrical hand-hammered chest carapace (left & right overlapping sheets!)
  // Pilot's left (+X) sits slightly proud of right (-X) with a welded center seam.
  // Angles around Y: -PI/2 is straight front (-Z), -PI is right (-X), 0 is left (+X).
  buildArcShell(
    tr, SHELL,
    [258, 304, 356, 408, 456, 496],
    (t) => 206 + (t > 0.7 ? (t - 0.7) * -60 : t * 28),
    (t) => 192 + (t > 0.72 ? (t - 0.72) * -85 : t * 38),
    -PI * 0.56, -PI * 0.06, 8, 12, -26, 18, EDGE, DARK, 1.2
  )
  buildArcShell(
    tr, ALLOY,
    [252, 298, 352, 402, 450, 490],
    (t) => 202 + (t > 0.7 ? (t - 0.7) * -56 : t * 24),
    (t) => 186 + (t > 0.72 ? (t - 0.72) * -80 : t * 32),
    -PI * 0.94, -PI * 0.45, 8, -10, -24, 18, EDGE, DARK, 3.7
  )
  // Overlapping bolted patch plates on upper chest flanks & sternum collar lip
  tr.rbox(UNDER, 118, 428, -198, 126, 98, 22, 6, EDGE, -0.18, -0.44, -0.06, DARK)
  tr.rbox(ACCENT, -114, 412, -194, 114, 88, 22, 6, DARK, -0.14, 0.42, 0.08, DARK)
  tr.rbox(EDGE, 4, 486, -158, 236, 44, 52, 8, DARK, -0.28, 0.02, 0.02, DARK)
  // Welded center seam bead above & below reactor
  tr.rod(EDGE, [-3, 476, -214], [2, 446, -222], 6.5, 6, 6)
  tr.rod(EDGE, [2, 298, -228], [-4, 248, -214], 7, 6.5, 6)

  // Curved overlapping abdominal hammered louver bands (3 stepped iron apron ribs)
  for (let i = 0; i < 3; i++) {
    const y0 = 104 + i * 52
    const mat = i === 1 ? ALLOY : i === 2 ? SHELL : ACCENT
    buildArcShell(
      tr, mat,
      [y0, y0 + 28, y0 + 58],
      (t) => 192 + i * 8 + (1 - t) * 6,
      (t) => 164 + i * 11 + (1 - t) * 14,
      -PI * 0.88, -PI * 0.12, 10, (i % 2 ? 4 : -4), -18, 14, DARK, RUBBER, i * 2.1
    )
    rivetLine(tr, EDGE, [-138, y0 + 44, -158 - i * 8], [-42, y0 + 44, -192 - i * 10], 4, 4.8, 10, 0)
    rivetLine(tr, EDGE, [42, y0 + 44, -192 - i * 10], [138, y0 + 44, -158 - i * 8], 4, 4.8, 10, 0)
  }

  // Heavy forged iron gorget / neck collar framing the chunky cave helmet
  buildArcShell(
    tr, SHELL,
    [486, 526, 560],
    (t) => 152 - t * 14,
    (t) => 148 - t * 18,
    -PI * 0.96, -PI * 0.04, 10, 0, -18, 18, EDGE, DARK, 5.2
  )
  buildArcShell(
    tr, ALLOY,
    [492, 536, 574],
    (t) => 158 - t * 10,
    (t) => 150 - t * 14,
    PI * 0.14, PI * 0.86, 8, 0, 8, 16, DARK, RUBBER, 7.1
  )
  // Collar rivet arcs
  for (let i = 0; i < 9; i++) {
    const a = -PI * 0.88 + (i / 8) * PI * 0.76
    tr.cyl(EDGE, cos(a) * 150, 522, -18 + sin(a) * 144, 5.2, 5.2, 10, 6, 0)
  }

  // Rivets along breastplate vertical seams and shoulder rims
  rivetLine(tr, EDGE, [186, 466, -158], [198, 286, -148], 6, 5.6, 10, 0)
  rivetLine(tr, EDGE, [-182, 462, -154], [-194, 282, -146], 6, 5.6, 10, 0)
  rivetLine(tr, EDGE, [96, 488, -172], [176, 476, -138], 5, 5.2, 10, 2)
  rivetLine(tr, EDGE, [-96, 486, -168], [-174, 472, -136], 5, 5.2, 10, 2)

  // Asymmetrical dark oiled-leather harness straps & heavy brass buckles
  for (const s of [-1, 1]) {
    const xOff = s * (126 + (s > 0 ? 4 : -4))
    buildCable(tr, RUBBER, [
      [xOff, 514, 96], [xOff, 540, -18], [xOff, 516, -144], [xOff * 0.96, 422, -214], [xOff * 0.92, 260, -218], [xOff * 0.96, 128, -196]
    ], 16, 6)
    tr.rbox(RUBBER, xOff * 0.94, 344, -220, 42, 276, 16, 3, DARK, -0.02, -s * 0.16, -s * 0.04, RUBBER)
    tr.rbox(BRASS, xOff * 0.95, s > 0 ? 318 : 292, -230, 54, 36, 14, 3, GOLD, -0.02, -s * 0.16, -s * 0.04, DARK)
    tr.rbox(DARK, xOff * 0.95, s > 0 ? 318 : 292, -234, 30, 18, 8, 2, BRASS, -0.02, -s * 0.16, -s * 0.04, DARK)
    // Cross-side rib leather retention straps
    tr.rbox(RUBBER, s * 196, 294, -18, 20, 32, 224, 3, DARK, 0, 0, s * 0.08, RUBBER)
    tr.rbox(BRASS, s * 208, 294, -46, 12, 38, 30, 2, GOLD, 0, 0, s * 0.08, DARK)
  }

  // First-generation Miniature Arc Reactor (oversized iron bezel, copper coils, glowing core + leads)
  const rY = 374, rZ = -216
  tr.lathe(DARK, 0, rY, rZ + 12, [
    [0, 108, DARK], [-14, 106, SHELL], [-24, 100, EDGE], [-36, 94, DARK], [-42, 78, UNDER]
  ], 24, 0, true, false)
  tr.torus(EDGE, 0, rY, rZ - 26, 86, 10.5, 24, 8, 0)
  tr.torus(DARK, 0, rY, rZ - 24, 68, 5.5, 22, 6, 0)
  tr.polyDisc(LIGHT, 0, rY, rZ - 24, 67, 22, 0)
  tr.polyDisc(CORE, 0, rY, rZ - 27, 36, 20, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    // Wound copper induction coil blocks around ring
    tr.rod(BRASS, [cos(a) * 34, rY + sin(a) * 34, rZ - 29], [cos(a) * 80, rY + sin(a) * 80, rZ - 29], 5.6, 4.8, 6)
    tr.cyl(GOLD, cos(a) * 62, rY + sin(a) * 62, rZ - 32, 3.6, 3.6, 5, 6, 0)
    // Outer retaining flange bolts
    tr.cyl(EDGE, cos(a) * 95, rY + sin(a) * 95, rZ - 21, 5.2, 5.2, 9, 6, 0)
  }
  // Exposed reactor power jumper wires emerging from bottom bezel
  buildCable(tr, BRASS, [[-44, rY - 82, rZ - 14], [-86, rY - 118, rZ + 16], [-134, rY - 134, -148]], 6.5, 6)
  buildCable(tr, RUBBER, [[38, rY - 84, rZ - 16], [78, rY - 112, rZ + 14], [142, rY - 122, -138]], 7.5, 6)

  // ── EXPOSED OPEN BACK (+Z): Iron Cage, Rotary Engine, Twin Tanks, Uneven Smokestacks & Wiring ──
  // Open rectangular welded angle-iron frame (leaving center open to see engine & hoses)
  for (const s of [-1, 1]) {
    tr.rbox(DARK, s * 162, 326, 94, 24, 344, 28, 3, EDGE, 0, 0, -s * 0.04, RUBBER)
    rivetLine(tr, EDGE, [s * 162, 476, 110], [s * 162, 178, 110], 6, 4.5, 7, 0)
  }
  for (let i = 0; i < 4; i++) {
    const ry = 176 + i * 102
    tr.rbox(i % 2 ? ALLOY : DARK, 0, ry, 96, 336, 22, 24, 3, EDGE, 0, 0, i % 2 ? 0.02 : -0.02, RUBBER)
  }
  tr.rod(EDGE, [-152, 478, 102], [148, 182, 102], 9, 9, 6)
  tr.rod(DARK, [152, 478, 104], [-148, 220, 104], 8.5, 8.5, 6)

  // Central exposed rotary motor / engine casing (inspired by Hot Toys USB engine)
  tr.lathe(DARK, 0, 328, 136, [
    [-38, 66, EDGE], [-24, 78, DARK], [24, 78, ALLOY], [42, 62, EDGE], [56, 38, DARK]
  ], 18, 0, true, true, DARK)
  tr.torus(BRASS, 0, 328, 172, 48, 7.5, 18, 7, 0)
  // Drive pulley wheels & rubber serpentine belt
  tr.cyl(EDGE, -62, 412, 152, 26, 26, 22, 14, 0)
  tr.cyl(DARK, -62, 412, 164, 10, 10, 8, 8, 0)
  tr.rod(RUBBER, [-48, 344, 174], [-86, 408, 158], 6.5, 6.5, 5)
  tr.rod(RUBBER, [44, 356, 174], [-40, 424, 158], 6.5, 6.5, 5)

  // Exposed ECU / battery box + brass analog pressure gauge + copper cooling coil
  tr.rbox(UNDER, 18, 206, 134, 138, 88, 68, 6, EDGE, 0.04, -0.05, 0.02, DARK)
  tr.rbox(DARK, -26, 226, 170, 34, 24, 14, 2, BRASS, 0.04, -0.05, 0.02, DARK)
  for (let i = 0; i < 4; i++) {
    tr.cyl(i % 2 ? BRASS : EDGE, 6 + i * 18, 198, 172, 4.5, 4.5, 10, 6, 0) // toggle switches
  }
  // Analog dial pressure gauge on left-upper tank feed
  tr.cyl(BRASS, -52, 294, 168, 26, 24, 18, 14, 0)
  tr.polyDisc(ALLOY, -52, 294, 178, 19, 12, 0)
  tr.rod(DARK, [-52, 294, 179.5], [-40, 304, 179.5], 2.2, 1.5, 4)
  // Copper spiral condenser coil behind right spine rail
  buildHelix(tr, BRASS, -38, 444, 146, 22, 92, 5, 4.8, 30)

  // Left back (+X): TALL primary steel fuel/exhaust cylinder + tall crooked smokestack
  tr.lathe(SHELL, 126, 386, 200, [
    [-168, 48, DARK], [-146, 82, SHELL], [-126, 86, ALLOY], [122, 86, SHELL], [148, 80, EDGE], [174, 48, DARK]
  ], 18, 2, true, true, DARK)
  tr.torus(DARK, 126, 466, 200, 88, 10, 18, 7, 2)
  tr.torus(DARK, 126, 314, 200, 88, 10, 18, 7, 2)
  tr.torus(BRASS, 126, 390, 200, 87, 5, 18, 6, 2)
  // Primary tall smokestack + perforated heat collar + top lip ring
  tr.lathe(EDGE, 148, 594, 194, [
    [-98, 28, DARK], [-82, 25, EDGE], [72, 23, EDGE], [92, 28, DARK], [96, 21, VENT]
  ], 14, 2, false, true, VENT)
  tr.torus(DARK, 148, 686, 194, 26, 4.5, 14, 6, 2)
  tr.rod(DARK, [148, 688, 170], [166, 698, 194], 4, 3.5, 5) // rain flap hinge arm
  tr.cyl(DARK, 148, 694, 194, 24, 24, 4, 10, 2) // tilted soot flap lid
  // Bottom propellant manifold nozzle cap
  tr.lathe(DARK, 126, 196, 200, [[-26, 56, DARK], [-6, 42, EDGE], [22, 34, BRASS]], 14, 2, false, true)

  // Right back (-X): SHORTER mismatched scrap pressure tank + shorter stub exhaust stack
  tr.lathe(ACCENT, -118, 362, 194, [
    [-142, 42, DARK], [-122, 72, ACCENT], [-96, 76, UNDER], [98, 76, ACCENT], [122, 70, EDGE], [142, 42, DARK]
  ], 18, 2, true, true, DARK)
  tr.torus(DARK, -118, 434, 194, 78, 9, 16, 6, 2)
  tr.torus(DARK, -118, 294, 194, 78, 9, 16, 6, 2)
  tr.cyl(BRASS, -118, 514, 194, 20, 14, 24, 12, 2) // brass pressure valve
  tr.lathe(EDGE, -142, 548, 186, [[-76, 22, DARK], [-52, 19, EDGE], [64, 18, DARK], [74, 23, VENT]], 12, 2, false, true, VENT)
  tr.lathe(DARK, -118, 204, 194, [[-22, 46, DARK], [0, 36, EDGE], [20, 28, DARK]], 12, 2, false, true)

  // Dynamic chaotic wiring harness snaking across open back (black rubber, copper, braided steel)
  buildCable(tr, BRASS, [[122, 496, 160], [64, 520, 152], [-18, 488, 174], [-96, 456, 160]], 8, 6)
  buildCable(tr, RUBBER, [[132, 452, 134], [88, 412, 172], [38, 368, 176], [-24, 294, 178]], 9.5, 6)
  buildCable(tr, EDGE, [[-118, 444, 132], [-78, 384, 176], [-18, 344, 186], [56, 286, 174]], 6.8, 6)
  buildCable(tr, BRASS, [[118, 242, 166], [76, 188, 178], [-8, 148, 170], [-88, 166, 154]], 7.5, 6)
  buildCable(tr, RUBBER, [[-134, 304, 148], [-152, 214, 142], [-126, 124, 128]], 8.5, 6)
  buildCable(tr, RUBBER, [[146, 308, 152], [162, 208, 146], [134, 118, 132]], 8.5, 6)
  buildCable(tr, BRASS, [[0, 250, 166], [16, 176, 168], [8, 118, 144]], 6, 5)
  tr.done()

  // Animated spinning flywheel / rotary engine core on the open back
  const rotor = makeBuilder(kit, spine, 1, [0, 328, 176], (m, _s, k, st) => {
    assemblyOffset(m, 1, [0, 328, 176], st.assembly, 1.38, 0, 0.06, -0.14)
    m.rotation.z = k.t * (0.8 + k.glide * 3.5 + k.boost * 5.0)
  })
  rotor.cyl(EDGE, 0, 0, 0, 18, 14, 24, 12, 0)
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6
    rotor.rbox(i % 2 ? ALLOY : DARK, cos(a) * 32, sin(a) * 32, 4, 28, 11, 10, 2, EDGE, 0, 0, a, DARK)
  }
  rotor.torus(DARK, 0, 0, 6, 42, 4.5, 16, 6, 0)
  rotor.done()

  // ── 2. PELVIS, LEATHER UTILITY BELT & HANGING HIP TASSETS ──
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.lathe(RUBBER, 0, -10, -8, [[-98, 154, RUBBER], [-20, 174, DARK], [66, 182, RUBBER]], 14, 2, true, true, RUBBER)
  // Thick oiled-leather utility belt + brass buckle + bolted pouches
  hp.torus(RUBBER, 0, 56, -8, 188, 22, 20, 7, 2)
  hp.rbox(BRASS, 0, 56, -206, 62, 46, 18, 4, GOLD, 0, 0, 0, DARK)
  hp.rbox(DARK, 0, 56, -214, 34, 22, 10, 2, BRASS, 0, 0, 0, DARK)
  for (const s of [-1, 1]) {
    hp.rbox(DARK, s * 188, 44, -92, 42, 64, 62, 5, RUBBER, 0.04, s * 0.3, s * 0.06, RUBBER)
    hp.rbox(BRASS, s * 204, 62, -92, 12, 18, 18, 2, GOLD, 0.04, s * 0.3, 0, DARK)
    // Hanging asymmetrical curved hammered hip tasset plates
    buildArcShell(
      hp, s > 0 ? ALLOY : ACCENT,
      [-108, -46, 20],
      (t) => 198 - t * 14,
      (t) => 168 - t * 12,
      s > 0 ? -0.35 : -PI + 0.35, s > 0 ? 0.52 : -PI - 0.52, 6, 0, -8, 14, DARK, RUBBER, s + 4
    )
    rivetLine(hp, EDGE, [s * 198, -8, -68], [s * 198, -8, 66], 4, 4.4, 8, 1)
  }
  // Curved front hammered codpiece apron
  buildArcShell(
    hp, SHELL,
    [-124, -64, 18],
    (t) => 92 + t * 28,
    (t) => 116 + t * 38,
    -PI * 0.72, -PI * 0.28, 7, 0, -14, 15, EDGE, DARK, 2.5
  )
  rivetLine(hp, EDGE, [-44, 4, -158], [44, 4, -158], 4, 4.2, 8, 0)
  // Exposed rear leather belt strap + iron cross-plate
  hp.rbox(UNDER, 0, 26, 134, 248, 64, 28, 7, DARK, -0.06, 0, 0.02, RUBBER)
  hp.done()

  // ── 3. HELMET (Hand-Hammered 2008 Faceted Iron Welding Mask) ──
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  // Faceted cylindrical-oval hammered dome (12 sides = rugged beaten steel, NOT sleek sphere!)
  hd.lathe(SHELL, 0, 126, 8, [
    [-110, 118, DARK], [-68, 128, SHELL], [12, 132, ALLOY], [68, 128, SHELL], [104, 118, EDGE], [134, 92, ALLOY], [148, 42, SHELL], [150, 0, EDGE]
  ], 12, 2, false, false)
  // Central welded crest seam & brow plate over deep horizontal eye-slit visor
  hd.rbox(EDGE, 0, 248, 12, 22, 18, 198, 4, DARK, 0.04, 0, 0, DARK)
  hd.rbox(ALLOY, 0, 266, 8, 134, 16, 146, 5, DARK, 0.02, 0, -0.01, DARK)
  // Overlapping riveted brow strip jutting past faceplate
  buildArcShell(
    hd, ALLOY,
    [148, 174, 196],
    (t) => 136 - t * 6,
    (t) => 148 - t * 8,
    -PI * 0.82, -PI * 0.18, 8, 0, -8, 16, EDGE, DARK, 6.3
  )
  // Deep recessed dark eye slit + narrow incandescent/amber internal slit lamps + nose bridge
  hd.rbox(VENT, 0, 136, -138, 146, 28, 22, 2, DARK, 0, 0, 0, VENT)
  hd.rbox(DARK, 0, 136, -146, 18, 30, 16, 2, EDGE, 0, 0, 0, DARK)
  hd.rbox(LIGHT, -42, 136, -146, 46, 9, 6, 1, CORE, 0, 0.08, 0.04, CORE)
  hd.rbox(LIGHT, 42, 136, -146, 46, 9, 6, 1, CORE, 0, -0.08, -0.03, CORE)
  // Hand-hammered lower jaw mask & cheek bevel flanges
  buildArcShell(
    hd, SHELL,
    [18, 66, 118],
    (t) => 128 + (t - 0.5) * 14,
    (t) => 138 + t * 8,
    -PI * 0.84, -PI * 0.16, 8, 0, -10, 16, EDGE, DARK, 8.8
  )
  rivetLine(hd, EDGE, [-82, 180, -112], [82, 180, -112], 6, 4.4, 8, 0)
  rivetLine(hd, EDGE, [-72, 34, -104], [72, 34, -104], 5, 4.2, 8, 0)
  // Jaw breather grille slots
  for (let i = -2; i <= 2; i++) {
    hd.rbox(VENT, i * 18, 62, -142, 9, 28, 12, 1, DARK, 0.08, 0, 0, VENT)
  }
  // Machined ear hinge drums, brass hubs, cheek plates & riveted nape flap
  for (const s of [-1, 1]) {
    hd.rbox(ALLOY, s * 116, 122, -6, 42, 148, 122, 8, EDGE, 0, s * 0.1, s * 0.05, DARK)
    hd.cyl(EDGE, s * 138, 122, -2, 30, 26, 22, 12, 1)
    hd.cyl(BRASS, s * 150, 122, -2, 14, 14, 10, 10, 1)
    rivetLine(hd, EDGE, [s * 136, 182, -52], [s * 136, 68, -52], 4, 4.2, 8, 1)
    // Back of neck riveted curved guard flap
    buildArcShell(
      hd, UNDER,
      [-6, 48, 102],
      () => 122, () => 122,
      s > 0 ? 0.25 : PI * 0.54, s > 0 ? PI * 0.46 : PI - 0.25, 4, 0, 8, 12, DARK, RUBBER, s + 9
    )
  }
  hd.done()

  // ── 4. LIMBS: Asymmetric Pauldrons, Flamethrowers + Left Rocket Pod, Exoskeleton Braces & Boots ──
  for (const limb of limbs) {
    const s = limb.s
    const asym = s > 0 ? 14 : 0

    // Curved hand-hammered multi-lame shoulder pauldron (hugging deltoid — NO balloon sphere!)
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.24, 0.14, 0.05, 0, -0.42)
      m.position.y += k.hit * 0.015
    })
    sh.cyl(RUBBER, 42, -18, 0, 78, 74, 86, 10, 1) // dark compact socket
    // Outer curved pauldron bell (surf arc around X, tilted down over deltoid)
    const pOuter = [], pInner = []
    for (let ri = 0; ri < 5; ri++) {
      const t = ri / 4
      const cy = 96 - t * 196
      const rad = 112 + asym * 0.6 + Math.sin(t * PI) * 42
      const xBase = 56 + t * 92 + asym * 0.3 - (t > 0.65 ? (t - 0.65) * 32 : 0)
      const rO = [], rI = []
      for (let ci = 0; ci <= 8; ci++) {
        const a = -PI * 0.68 + (ci / 8) * PI * 1.36
        const hmr = 2.0 * sin(ri * 2.9 + ci * 3.1 + s)
        const ox = xBase + cos(a) * 18 - (1 - cos(a)) * 58 + hmr
        const oz = sin(a) * rad + hmr
        rO.push([ox, cy, oz])
        rI.push([ox - 16, cy, oz * 0.92])
      }
      pOuter.push(rO); pInner.push(rI)
    }
    sh.surf(s > 0 ? SHELL : ALLOY, pOuter, false, true)
    sh.surf(DARK, pInner, false, false)
    sh.surf(EDGE, [pOuter[0], pInner[0]], false, false)
    sh.surf(EDGE, [pInner[4], pOuter[4]], false, false)
    // Secondary overlapping lower pauldron band + bolted leather anchor strap
    sh.rbox(s > 0 ? ALLOY : UNDER, 128 + asym * 0.3, -44, -6, 28, 76, 178, 7, DARK, 0, 0, -0.24, DARK)
    sh.rbox(RUBBER, 134 + asym * 0.3, -2, -4, 24, 28, 198, 3, DARK, 0, 0, -0.22, RUBBER)
    rivetLine(sh, EDGE, [146 + asym * 0.3, -28, -74], [146 + asym * 0.3, -28, 66], 5, 4.8, 10, 1)
    sh.rbox(BRASS, 148 + asym * 0.3, 18, -32, 16, 36, 32, 3, GOLD, 0, 0, -0.24, DARK)
    sh.done()

    // Upper arm: padded undersuit + curved scrap bicep cuff + exposed actuator piston + copper fuel hose
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.cyl(RUBBER, 24, -168, 0, 74, 70, 200, 12, 2)
    buildArcShell(
      ba, s > 0 ? ALLOY : SHELL,
      [-236, -172, -110],
      () => 86, () => 82,
      -PI * 0.72, PI * 0.42, 8, 28, 0, 14, DARK, RUBBER, s + 3.3
    )
    ba.rbox(RUBBER, 28, -214, 0, 166, 20, 160, 3, DARK, 0, 0, 0, RUBBER)
    // External chrome hydraulic cylinder & piston bridging shoulder -> elbow
    ba.cyl(DARK, 118, -116, -32, 16, 15, 76, 10, 2)
    ba.rod(EDGE, [118, -74, -32], [114, -264, -30], 9.5, 9, 8)
    ba.cyl(EDGE, 114, -264, -30, 18, 16, 22, 10, 1) // elbow pivot clevis
    // Braided copper propellant hose feeding down arm to wrist flamethrower
    buildCable(ba, BRASS, [[86, -42, 54], [118, -128, 48], [122, -236, 36], [108, -306, 22]], 6.8, 6)
    ba.done()

    // Forearm: Curved vambrace + knuckle fist + DUAL WRIST FLAMETHROWERS + LEFT (s>0) ROCKET POD
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.04, 0.16, 0, 0.22)
    })
    el.cyl(RUBBER, 26, 0, 0, 82, 76, 218, 12, 2)
    // Curved riveted outer forearm vambrace shield
    buildArcShell(
      el, s > 0 ? SHELL : ALLOY,
      [-98, -16, 76],
      (t) => 94 + t * 8,
      (t) => 88 + t * 8,
      -PI * 0.68, PI * 0.46, 9, 28, 0, 15, EDGE, DARK, s * 2.1
    )
    rivetLine(el, EDGE, [112, 56, -54], [108, -74, -52], 4, 4.4, 9, 0)
    // Double leather wrist strap + brass buckle
    el.torus(RUBBER, 26, -68, 0, 92, 11, 16, 6, 2)
    el.rbox(BRASS, 120, -68, -22, 14, 24, 26, 2, GOLD, 0, 0, 0, DARK)
    // Heavy hammered iron gauntlet fist backing & knuckle bar (wrist is at y = -152 in elbow space, knuckles at -251)
    el.rbox(DARK, 28, -184, 24, 114, 72, 34, 8, EDGE, 0.06, 0, 0, RUBBER)
    el.rbox(ALLOY, 28, -230, 26, 118, 32, 38, 7, DARK, 0.14, 0, 0, RUBBER)
    for (let f = 0; f < 4; f++) {
      el.cyl(EDGE, -12 + f * 26, -236, 44, 8.5, 8.5, 14, 6, 0) // knuckle rivets facing back (+Z)
    }

    // Both forearms: underslung MCU twin flamethrower tube + brass igniter nozzle + side gas canister
    el.cyl(EDGE, 96, -24, -76, 15, 13, 214, 12, 2)
    el.lathe(BRASS, 96, -142, -76, [[-26, 22, DARK], [-8, 17, BRASS], [18, 14, EDGE]], 12, 2, true, false)
    el.rod(DARK, [96, -142, -56], [96, -170, -66], 3.5, 2.5, 5) // pilot igniter spark wand
    el.cyl(DARK, 128, 30, 28, 22, 20, 124, 12, 2) // small fuel canister
    el.torus(BRASS, 128, -24, 28, 22, 4, 12, 5, 2)
    el.torus(BRASS, 128, 74, 28, 22, 4, 12, 5, 2)

    // Left forearm (s > 0 in local coords: +X = pilot's left): riveted manual single-shot rocket pod!
    if (s > 0) {
      el.rbox(DARK, 134, -8, -12, 56, 198, 62, 6, EDGE, 0, 0, 0, RUBBER)
      el.rbox(ALLOY, 158, 14, -12, 16, 146, 48, 3, DARK, 0, 0, 0, DARK)
      rivetLine(el, EDGE, [166, 68, -28], [166, -46, -28], 4, 3.8, 6, 1)
      rivetLine(el, EDGE, [166, 68, 4], [166, -46, 4], 4, 3.8, 6, 1)
      // Exposed copper-warhead tip peeking out of launch tube
      el.lathe(ACCENT, 134, -126, -12, [[-22, 19, BRASS], [-4, 17, ACCENT], [24, 4, EDGE]], 12, 2, true, false)
      el.rbox(BRASS, 134, 82, -46, 26, 20, 14, 2, GOLD, 0, 0, 0, DARK) // manual trigger pull pin
    }
    el.done()

    // Thigh: dark undersuit + curved faceted iron sleeve + leather straps + exoskeleton damper rail
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.cyl(RUBBER, 34, 6, 0, 98, 88, 304, 12, 2)
    th.lathe(SHELL, 34, 12, 0, [
      [-124, 108, DARK], [-52, 124, ALLOY], [48, 128, SHELL], [116, 118, UNDER]
    ], 10, 2, false, false)
    for (const sy of [78, -42]) {
      th.torus(RUBBER, 34, sy, 0, 128 - (sy < 0 ? 4 : 0), 12, 16, 6, 2)
      th.rbox(BRASS, 158, sy, -30, 16, 26, 30, 2, GOLD, 0, 0, 0, DARK)
    }
    // Outer steel brace bar + hydraulic thigh actuator piston
    th.rod(EDGE, [148, 134, -18], [148, -188, -18], 13, 12, 8)
    th.cyl(DARK, 148, 22, -18, 21, 19, 112, 10, 2)
    th.cyl(BRASS, 148, 134, -18, 24, 22, 26, 10, 1)
    th.done()

    // Knee / Shin Greave: bolted side hinge discs, curved hammered kneecap & riveted shin plates
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.1, -0.1, 0.14)
    })
    kn.cyl(RUBBER, 30, -8, 0, 92, 88, 294, 12, 2)
    // Heavy outer + inner bolted knee hinge drums
    kn.cyl(EDGE, 148, 146, -6, 34, 30, 28, 12, 1)
    kn.cyl(BRASS, 162, 146, -6, 16, 14, 10, 10, 1)
    kn.cyl(DARK, -56, 146, -6, 26, 24, 22, 10, 1)
    // Curved cup-shaped hammered iron kneecap shield
    buildArcShell(
      kn, ALLOY,
      [96, 138, 182],
      (t) => 94 - abs(t - 0.5) * 14,
      (t) => 116 - abs(t - 0.5) * 12,
      -PI * 0.78, -PI * 0.22, 8, 30, -12, 16, EDGE, DARK, s * 4.2
    )
    rivetLine(kn, EDGE, [-22, 168, -104], [82, 168, -104], 4, 4.4, 8, 0)
    // Segmented hammered iron shin wrap (faceted 10-sided tapered bell)
    kn.lathe(ALLOY, 30, -24, 0, [
      [-136, 126, DARK], [-78, 118, SHELL], [18, 116, ALLOY], [108, 122, SHELL]
    ], 10, 2, true, false, DARK)
    kn.torus(RUBBER, 30, -86, 0, 124, 11, 16, 6, 2)
    kn.rbox(BRASS, 152, -86, -24, 14, 24, 28, 2, GOLD, 0, 0, 0, DARK)
    // Outer calf exoskeleton rail + copper jump-boot fuel line running down rear calf
    kn.rod(EDGE, [148, 134, 10], [150, -148, 12], 12, 11, 8)
    buildCable(kn, BRASS, [[118, 124, 88], [134, 12, 108], [116, -122, 98]], 8, 6)
    kn.done()

    // Heavy riveted steel diver boot + rear jump-jet exhaust nozzle!
    const bt = makeBuilder(kit, limb.boot, s, [0, -26, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -26, 0], st.assembly, 0.45, 0.06, -0.06, 0.08)
    })
    bt.rbox(ALLOY, 30, -14, -18, 174, 84, 242, 14, DARK, 0.05, 0, 0, RUBBER)
    // Curved bolted steel toe-cap bumper
    buildArcShell(
      bt, SHELL,
      [-58, -26, 10],
      (t) => 94 - t * 14,
      (t) => 112 - t * 24,
      -PI * 0.92, -PI * 0.08, 8, 30, -96, 14, EDGE, DARK, s * 1.7
    )
    bt.rbox(RUBBER, 30, 8, -72, 184, 20, 128, 3, DARK, 0.28, 0, 0, RUBBER) // instep strap
    bt.rbox(BRASS, 118, 8, -72, 14, 22, 26, 2, GOLD, 0.28, 0, 0, DARK)
    // Thick lugged heavy iron sole
    bt.rbox(DARK, 30, -64, -32, 192, 24, 326, 5, RUBBER, 0, 0, 0, RUBBER)
    for (let i = 0; i < 4; i++) {
      bt.rbox(RUBBER, 30, -76, -148 + i * 76, 178, 10, 28, 2, DARK, 0, 0, 0, RUBBER)
    }
    // Rear crude boot-thruster nozzle housing (clear behind heel block at z=152)
    bt.lathe(DARK, 30, -8, 152, [
      [-48, 38, DARK], [-26, 30, EDGE], [16, 26, DARK], [28, 32, BRASS]
    ], 12, 2, false, true)
    bt.cyl(VENT, 30, -58, 152, 32, 26, 6, 10, 2)
    bt.cyl(LIGHT, 30, -61, 152, 19, 19, 4, 10, 2)
    bt.done()
  }
  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 8,
  slug: "mark-i",
  title: "Mark I",
  spec: "Cave Prototype · 2008",
  mark: "MK 01",
  codename: "I",
  film: "Iron Man",
  group: "heavy",
  cruise: 28,
  boost: 93,
  damage: 1.44,
  charge: 0.207,
  jet: [1.44,1.22,0.78],
  scale: 1.14,
  throttle: 4.1,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1.25,
  guard: 0.14,
  tip: "Unsealed cave prototype: jump-jet bursts only. Dual flamethrowers + wrist rocket; no shields or unibeam.",
  underwater: false,
  waterLimit: 6,
  finish: [0x2b2019,0x252321,0x5e5c57,0x8b8880,0x504b44,0x302d2a,0x0c0b0a,0xffb454,0xfff2cf,0x8c6844,0xa3855c,0x4c4a46],
  zonePalette: [[0x322f2b,1],[0x302d29,1],[0x46413b,1],[0x35322e,1],[0x322e2a,1],[0x2b2723,1],0,[0x38332e,1],[0x2c2620,1],[0x383430,1],[0x423e39,1],[0x423e39,1]],
  loadout: {"flight":"jump","lmb":"Wrist Rocket","rmb":"Flamethrower","s1":null,"s2":"Scrap Missile","s3":"Napalm Jet","s4":"Iron Haymaker","s5":null,"q":"Scrap Stomp","x":null,"lmbMode":"rocket","rmbMode":"flame","s4Mode":"slam","s1Mult":1,"s2Count":1,"qRadius":14,"flameMult":1.35},
  signature: {
    name: "Furnace Flare & Shrapnel",
    kind: "furnace_blast",
    cooldown: 10,
    duration: 1.1,
    color: 0xff6e18,
    desc: "Vents a scorching flamer ring with improvised iron shrapnel."
  },
  build(bones, kit) {
    return buildMark1(bones, kit)
  }
}
