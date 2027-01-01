import {
  sin, cos, PI, max, abs,
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Reference-accurate Mark XLIV · Hulkbuster (Avengers: Age of Ultron, Veronica Exo-Armor).
// Preserves the approved silhouette (downward-swept crimson pauldrons w/ gold V-band,
// sunken gold-crowned helmet between sloped trap humps, rounded barrel chest & belly w/
// white chest reactor, 2 pairs of vertical gold collar latches, diagonal oblique piston gills,
// swept gold outer forearm blades, big white knee Arc Reactors + small outer lower-shin
// reactors, wide stomper boots w/ silver toe vents & gold ankle discs) with upgraded
// curve smoothness and high-fidelity mechanical detail (no spheres, no outer shoulder bulbs).
function buildHulkbusterBespoke(bones, kit) {
  const {head, spine, hip, limbs} = bones
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.08, -0.18)
  })

  // Recessed dark mechanical inner chassis (conceals inner Mark XLIII cleanly)
  tr.lathe(RUBBER, 0, 310, 4, [[-212, 188, RUBBER], [-80, 214, RUBBER], [70, 250, RUBBER], [178, 224, RUBBER]], 14, 2, false, false)

  // Smooth rounded crimson barrel chest carapace (higher tessellation, exact silhouette)
  const chestRows = []
  for (let ri = 0; ri <= 10; ri++) {
    const t = ri / 10
    const y = 248 + t * 290
    const rx = 252 + sin(t * PI * 0.85) * 62 - t * t * 38
    const rzF = 216 + sin(t * PI * 0.9) * 44 - (t > 0.7 ? (t - 0.7) * 125 : 0)
    const rzB = 205 + sin(t * PI * 0.8) * 32
    const row = []
    for (let ci = 0; ci < 24; ci++) {
      const a = ci * TAU / 24
      const ca = cos(a), sa = sin(a)
      const zRad = sa < 0 ? rzF : rzB
      const yLift = t > 0.75 && abs(ca) > 0.35 ? 32 * (t - 0.75) * 4 * abs(ca) : 0
      // Subtle sculpted pectoral bevel across upper front breastplate
      const pec = sa < -0.2 && t > 0.25 && t < 0.82 ? sin((t - 0.25) / 0.57 * PI) * 8 * (1 - abs(ca) * 0.45) : 0
      row.push([ca * rx, y + yLift, sa * (zRad + pec) - 18])
    }
    chestRows.push(row)
  }
  tr.surf(SHELL, chestRows, true, false)

  // Rounded dark-crimson armored belly dome tucked seamlessly beneath chest
  const bellyRows = []
  for (let ri = 0; ri <= 6; ri++) {
    const t = ri / 6
    const y = 86 + t * 185
    const rx = 188 + sin(t * PI * 0.85) * 44
    const rz = 168 + sin(t * PI * 0.85) * 56
    const row = []
    for (let ci = 0; ci < 20; ci++) {
      const a = ci * TAU / 20
      row.push([cos(a) * rx, y, sin(a) * rz - 18])
    }
    bellyRows.push(row)
  }
  tr.surf(SHELL, bellyRows, true, false)

  // Recessed dark upper collar cavity ring framing the sunken helmet
  tr.torus(DARK, 0, 520, -4, 152, 20, 18, 6, 2)
  tr.torus(ALLOY, 0, 530, -6, 138, 10, 18, 5, 2)

  // High rear hunched gold/crimson neck cowl + central hinged Veronica spine clamshell hatch
  tr.rbox(GOLD, 0, 566, 98, 188, 96, 136, 20, BRASS, 0.28, 0, 0, UNDER)
  tr.rbox(DARK, 0, 558, 146, 128, 54, 48, 8, EDGE, 0.24, 0, 0, RUBBER)
  // Articulated dorsal spine hatch (split clamshell seam for suit-over-suit entry)
  for (let i = 0; i < 4; i++) {
    const sy = 456 - i * 82
    const sz = 204 - i * 8
    const sw = 152 - i * 10
    tr.rbox(i === 0 ? SHELL : ALLOY, 0, sy, sz, sw, 68, 56, 12, DARK, -0.06 + i * 0.04, 0, 0, RUBBER)
    tr.rbox(DARK, 0, sy, sz + 26, 12, 66, 14, 2, VENT, -0.06 + i * 0.04, 0, 0, RUBBER) // central clamshell seam
    tr.rbox(GOLD, 0, sy + 18, sz + 27, sw * 0.56, 12, 10, 2, BRASS, -0.06 + i * 0.04, 0, 0, DARK)
  }
  // Auxiliary upper-back glowing white Arc Reactor node (Veronica multi-reactor array)
  tr.lathe(EDGE, 0, 482, 214, [[0, 44, DARK], [18, 40, EDGE], [28, 32, GOLD]], 20, 0, false, true)
  tr.polyDisc(LIGHT, 0, 482, 243, 25, 16, 0)
  tr.polyDisc(CORE,  0, 482, 245, 15, 12, 0)
  tr.torus(DARK, 0, 482, 242, 31, 4.5, 18, 6, 0)

  // Center sternum latch bar with recessed bolt pins
  tr.rbox(GOLD, 0, 446, -268, 46, 66, 36, 8, BRASS, -0.32, 0, 0, DARK)
  tr.rbox(DARK, 0, 446, -284, 22, 34, 10, 2, EDGE, -0.32, 0, 0, RUBBER)
  tr.cyl(ALLOY, 0, 468, -282, 4.5, 4.5, 8, 6, 0)
  tr.cyl(ALLOY, 0, 424, -278, 4.5, 4.5, 8, 6, 0)

  // Bilateral torso armor, latches, oblique piston gills, rear booster pods & vernier ports
  for (const s of [-1, 1]) {
    // High sloped crimson/gold trapezius collar humps engulfing the sunken helmet
    tr.rbox(SHELL, s * 168, 534, 18, 138, 108, 224, 24, UNDER, 0.16, s * 0.24, -s * 0.38, UNDER)
    tr.rbox(GOLD,  s * 144, 578, 36, 56, 48, 168, 12, BRASS, 0.18, s * 0.22, -s * 0.32, UNDER)
    // Recessed cooling vent grille tucked into outer trap ridge
    tr.rbox(VENT,  s * 188, 558, 12, 46, 22, 92, 4, DARK, 0.16, s * 0.24, -s * 0.38, RUBBER)
    // Twin hydraulic neck damper struts linking collar to inner skull frame
    tr.rod(DARK,  [s * 102, 540, -14], [s * 142, 520, -28], 13, 12, 8)
    tr.rod(EDGE,  [s * 102, 540, -14], [s * 82,  548, -10], 7.5, 7, 8)

    // Iconic 2 pairs of vertical gold collar latch bars flanking the sunken collar
    for (const [lx, lz, lh, ry] of [[66, -246, 62, -0.12], [124, -236, 66, -0.22]]) {
      tr.rbox(GOLD, s * lx, lx === 66 ? 496 : 486, lz, 26, lh, 34, 5, BRASS, -0.34, s * ry, 0, DARK)
      tr.rbox(DARK, s * lx, lx === 66 ? 496 : 486, lz - 15, 10, lh * 0.56, 9, 2, EDGE, -0.34, s * ry, 0, RUBBER)
      tr.cyl(EDGE,  s * lx, (lx === 66 ? 496 : 486) + lh * 0.34, lz - 14, 3.8, 3.8, 7, 6, 0)
      tr.cyl(EDGE,  s * lx, (lx === 66 ? 496 : 486) - lh * 0.34, lz - 14, 3.8, 3.8, 7, 6, 0)
    }

    // Subtle chest pectoral accent line & side framing hydraulic strut
    tr.rod(GOLD, [s * 204, 412, -214], [s * 246, 272, -182], 14, 12, 8)
    tr.cyl(DARK, s * 224, 342, -198, 17, 17, 46, 10, 2)
    tr.cyl(ALLOY, s * 204, 412, -214, 18, 16, 16, 8, 1)

    // Recessed diagonal oblique hydraulic piston gills (dark louver bay + chrome sleeve + gold rod)
    for (let k = 0; k < 3; k++) {
      const ky = 264 - k * 34
      tr.rbox(VENT, s * 158, ky - 2, -206, 94, 20, 22, 3, DARK, 0.08, -s * 0.42, s * 0.46, RUBBER)
      tr.rod(EDGE,  [s * 118, ky - 22, -228], [s * 198, ky + 18, -190], 10, 10, 8)
      tr.rod(DARK,  [s * 118, ky - 22, -228], [s * 150, ky - 6,  -213], 13, 12, 8) // piston barrel collar
      tr.rod(GOLD,  [s * 118, ky - 14, -230], [s * 196, ky + 24, -192], 5.8, 5.8, 6)
    }

    // Lower waist gold belt framing strip + mechanical side latch
    tr.rbox(GOLD, s * 98, 92, -168, 134, 26, 48, 7, BRASS, 0.14, -s * 0.34, s * 0.22, DARK)
    tr.rbox(ALLOY, s * 188, 102, -62, 48, 32, 108, 7, DARK, 0.05, 0, s * 0.12, RUBBER)
    // Lower abdominal center seam bar
    tr.rbox(DARK, s * 52, 146, -210, 48, 14, 26, 3, EDGE, 0.08, -s * 0.22, 0, RUBBER)

    // HIGH-DETAIL DORSAL TWIN THRUSTER BOOSTER PODS (smooth cowling, fins, recessed bell nozzles!)
    tr.lathe(SHELL, s * 158, 412, 212, [
      [-152, 74, DARK], [-134, 60, EDGE], [-116, 84, SHELL],
      [36, 98, SHELL], [116, 86, GOLD], [148, 62, DARK]
    ], 16, 2, false, true)
    // Stepped armor rings & cooling bands on booster pod
    tr.torus(GOLD,  s * 158, 502, 212, 88, 9.5, 16, 6, 2)
    tr.torus(DARK,  s * 158, 396, 212, 98, 8.5, 16, 5, 2)
    tr.torus(BRASS, s * 158, 304, 212, 82, 8.0, 16, 5, 2)
    // Recessed bell thruster nozzle w/ inner glow & turbine vane bars
    tr.lathe(DARK, s * 158, 250, 212, [
      [-26, 68, DARK], [-14, 58, ALLOY], [6, 48, EDGE], [16, 40, DARK]
    ], 14, 2, false, false)
    tr.torus(EDGE, s * 158, 224, 212, 66, 6.5, 14, 5, 2)
    tr.cyl(LIGHT, s * 158, 244, 212, 42, 34, 10, 14, 2)
    for (let v = 0; v < 4; v++) {
      const a = v * PI / 2 + PI / 4
      tr.rod(DARK, [s * 158 + cos(a) * 16, 232, 212 + sin(a) * 16], [s * 158 + cos(a) * 58, 232, 212 + sin(a) * 58], 3.5, 3.0, 5)
    }
    // Exterior heat-sink armor fins along rear booster pod
    for (let f = 0; f < 3; f++) {
      const a = (f - 1) * 0.55 + PI * 0.5
      tr.rbox(f === 1 ? GOLD : ALLOY, s * 158 + cos(a) * 96, 412, 212 + sin(a) * 96, 14, 152, 30, 3, DARK, 0, -a + PI * 0.5, 0, DARK)
    }
    // Upper hydraulic ram tying hunched neck cowl to dorsal pod
    tr.rod(DARK, [s * 88, 542, 148], [s * 144, 518, 198], 13, 12, 8)
    tr.rod(EDGE, [s * 96, 540, 156], [s * 140, 520, 194], 7.5, 7.5, 6)
    // Secondary lower scapular glowing stabilizer node
    tr.cyl(EDGE,  s * 148, 232, 186, 22, 20, 16, 12, 0)
    tr.cyl(LIGHT, s * 148, 232, 195, 13, 13, 6, 10, 0)
    // Lower lumbar angled vernier thruster port
    tr.lathe(ALLOY, s * 124, 152, 182, [[-18, 34, DARK], [4, 30, EDGE], [22, 24, DARK]], 14, 0, false, true)
    tr.cyl(VENT,  s * 124, 146, 198, 22, 18, 10, 12, 2)
    tr.cyl(LIGHT, s * 124, 142, 198, 12, 10, 6, 10, 2)
  }

  // Upgraded stepped glowing WHITE circular CHEST Arc Reactor (bezel + turbine vanes + bolts)
  tr.lathe(DARK, 0, 358, -264, [
    [0, 84, DARK], [-14, 80, ALLOY], [-26, 74, EDGE], [-38, 62, DARK]
  ], 26, 0, true, false)
  tr.torus(EDGE, 0, 358, -300, 60, 8.5, 26, 8, 0)
  tr.torus(GOLD, 0, 358, -290, 72, 6.0, 26, 7, 0)
  tr.polyDisc(LIGHT, 0, 358, -297, 52, 22, 0)
  tr.polyDisc(CORE,  0, 358, -302, 32, 20, 0)
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8
    tr.rod(DARK,  [cos(a) * 28, 358 + sin(a) * 28, -303], [cos(a) * 56, 358 + sin(a) * 56, -303], 3.6, 3.0, 6)
    tr.cyl(BRASS, cos(a) * 72, 358 + sin(a) * 72, -295, 3.6, 3.6, 6, 6, 0)
  }
  tr.done()

  // Heavy curved crimson pelvis & V-shaped codpiece w/ hip piston housings & rear lumbar grille
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.lathe(DARK, 0, 0, -6, [[-98, 168, DARK], [12, 198, SHELL], [72, 194, GOLD]], 20, 2, false, false)
  hp.rbox(SHELL, 0, -24, -138, 134, 152, 92, 22, UNDER, 0.16, 0, 0, UNDER)
  hp.rbox(ALLOY, 0, -42, -172, 74, 86, 34, 10, DARK, 0.18, 0, 0, RUBBER) // center codpiece reinforcement rib
  hp.rbox(GOLD,  0, 54, -134, 182, 34, 62, 9, BRASS, 0.1, 0, 0, DARK)
  hp.rbox(EDGE,  0, 54, -164, 58, 28, 14, 4, DARK, 0.1, 0, 0, RUBBER) // belt buckle lock
  hp.rbox(SHELL, 0, -22, 134, 248, 128, 78, 22, UNDER, -0.14, 0, 0, UNDER)
  hp.rbox(DARK,  0, -26, 172, 146, 72, 18, 4, EDGE, -0.14, 0, 0, RUBBER) // rear armored lumbar panel
  for (const s of [-1, 1]) {
    hp.rbox(GOLD,  s * 194, -18, -14, 52, 108, 168, 14, BRASS, 0, 0, s * 0.22, DARK)
    hp.rbox(DARK,  s * 218, -18, -14, 16, 68, 92, 4, EDGE, 0, 0, s * 0.22, RUBBER)
    hp.cyl(EDGE,   s * 196, -54, -14, 22, 20, 22, 12, 1) // hip actuator pivot disc
    hp.rbox(VENT,  s * 72, -32, 170, 54, 22, 16, 3, DARK, -0.14, 0, 0, RUBBER) // rear cooling grille
    hp.rod(DARK,   [s * 124, -12, -112], [s * 168, -68, -62], 14, 13, 8)
  }
  hp.done()

  // Sunken, hunched, mostly-GOLD dome helmet framed by crimson cheek cowls & flush ear hubs
  const hd = makeBuilder(kit, head, 1, [0, -34, -8], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, -34, -8], st.assembly, 1.9, 0, 0.12, 0.04)
  })
  hd.dome(SHELL, 0, 96, 12, 136, 114, 148, 0, TAU, 0, PI * 0.64, 22, 9)
  hd.dome(GOLD,  0, 108, -16, 118, 102, 138, -PI * 0.85, PI * 0.7, 0.06, PI * 0.44, 20, 8)
  hd.rbox(GOLD,  0, 82, -108, 168, 86, 86, 18, BRASS, -0.06, 0, 0, DARK)
  hd.rbox(GOLD,  0, 42, -112, 114, 38, 66, 12, BRASS, 0.24, 0, 0, DARK)
  hd.rbox(DARK,  0, 54, -142, 82, 10, 14, 2, VENT, 0.14, 0, 0, RUBBER) // sculpted chin-mouth seam
  hd.rbox(RUBBER,0, 108, -144, 136, 18, 20, 3, DARK, 0, 0, 0, RUBBER)
  hd.rbox(SHELL, 0, 206, 22, 48, 18, 112, 5, GOLD, -0.08, 0, 0, UNDER) // low recessed crown ridge
  for (const s of [-1, 1]) {
    hd.rbox(LIGHT, s * 42, 106, -154, 42, 9, 8, 2, CORE, 0, -s * 0.14, -s * 0.14, CORE)
    hd.rbox(SHELL, s * 116, 84, -4, 44, 88, 132, 12, UNDER, 0, 0, s * 0.14, UNDER)
    // Flush recessed rotary ear-hub discs (no glowing outer bulbs!)
    hd.cyl(GOLD,  s * 136, 94, -4, 26, 22, 18, 14, 1)
    hd.cyl(DARK,  s * 145, 94, -4, 15, 14, 8, 12, 1)
    hd.cyl(ALLOY, s * 148, 94, -4, 8, 8, 6, 8, 1)
    hd.rod(DARK,  [s * 74, 32, 44], [s * 88, -18, 62], 12, 11, 6) // rear neck stabilizer strut
  }
  hd.done()

  // Limbs: exact approved pauldrons (ZERO spheres/bulbs!), gauntlets, knuckle fists, inner thigh pistons,
  // big knee Arc Reactor + detailed knee bib + lower outer-shin reactor + wide stomper boots!
  for (const limb of limbs) {
    const s = limb.s

    // Downward-swept curved-triangular crimson & gold pauldron shield hugging the deltoid
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.24, 0.12, 0.04, 0, -0.34)
      m.position.y += k.hit * 0.014
      m.rotation.z += side * (0.025 * k.glide + 0.06 * k.hit)
    })
    sh.cyl(RUBBER, 44, -24, 0, 84, 80, 92, 14, 1) // dark compact inner shoulder socket
    const pRows = []
    const pSpecs = [
      [  62, 142,  74, 24],
      [  86, 122,  98, 29],
      [ 112,  96, 118, 34],
      [ 136,  56, 130, 38],
      [ 152,  14, 136, 40],
      [ 150, -28, 128, 37],
      [ 144, -68, 114, 34],
      [ 124,-118,  72, 24]
    ]
    for (const [cx, cy, halfZ, thick] of pSpecs) {
      const row = []
      for (let ci = 0; ci < 18; ci++) {
        const a = ci * TAU / 18
        const z = sin(a) * halfZ
        const arch = -Math.pow(abs(z) / max(1, halfZ), 1.6) * 28
        const x = cx + cos(a) * thick + arch
        row.push([x, cy + (cos(a) > 0 ? 8 : 0), z])
      }
      pRows.push(row)
    }
    sh.surf(SHELL, pRows, true, true)
    // Swept horizontal gold chevron V-band + dark upper/lower bevel rims
    const bRow0 = [], bRow1 = [], bTrim = []
    for (let ci = 0; ci < 11; ci++) {
      const u = (ci / 10) * 2 - 1
      const z = u * 116
      const bulge = (1 - u * u) * 22
      bRow0.push([180 + bulge - abs(u) * 32, -26 + abs(u) * 26, z])
      bRow1.push([172 + bulge - abs(u) * 32, -52 + abs(u) * 24, z])
      bTrim.push([179 + bulge - abs(u) * 32, -18 + abs(u) * 26, z])
    }
    sh.surf(BRASS, [bTrim, bRow0], false, false)
    sh.surf(GOLD, [bRow0, bRow1], false, false)
    sh.rbox(GOLD, 84, 108, 0, 48, 22, 132, 6, BRASS, 0, 0, -0.58, DARK)
    sh.rbox(VENT, 96, 86, 0, 26, 12, 92, 2, DARK, 0, 0, -0.52, RUBBER) // subtle recessed vent slit
    sh.rod(DARK,  [66, -78, -56], [108, -110, -48], 10, 9, 6) // inner deltoid hydraulic link
    sh.rod(EDGE,  [66, -78,  56], [108, -110,  48], 10, 9, 6)
    sh.done()

    // Compact curved crimson bicep cup + gold strap ring + twin inner hydraulic damper rods
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.lathe(RUBBER, 32, -162, 0, [[-98, 72, RUBBER], [0, 82, RUBBER], [86, 76, RUBBER]], 16, 2, false, false)
    ba.lathe(SHELL,  32, -158, 0, [[-76, 94, UNDER], [-14, 106, SHELL], [34, 105, SHELL], [68, 102, SHELL]], 20, 2, false, false)
    ba.torus(GOLD, 32, -124, 0, 104, 11, 20, 7, 2)
    ba.torus(DARK, 32, -196, 0, 96, 7.5, 18, 6, 2) // lower bicep flex ring
    ba.rod(DARK,  [-54, -92, -32], [-50, -234, -30], 11, 10, 8)
    ba.rod(EDGE,  [-54, -126, -32], [-50, -212, -30], 6.5, 6.5, 6)
    ba.done()

    // Heavy contoured curved crimson forearm + swept gold dorsal fin + articulated knuckle fist + palm repulsor
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.05, 0.16, 0, 0.18)
      m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
    })
    el.cyl(RUBBER, 38, 112, 0, 74, 72, 98, 14, 1)
    el.lathe(SHELL, 40, -10, 0, [
      [-118, 92, GOLD], [-96, 108, SHELL], [-24, 118, SHELL], [72, 104, SHELL], [116, 86, UNDER]
    ], 20, 2, true, true, RUBBER)
    el.torus(GOLD, 40, -98, 0, 96, 12, 20, 7, 2)
    el.torus(BRASS, 40, -112, 0, 90, 6.5, 18, 6, 2) // stepped wrist collar cuff
    // Swept sculpted GOLD dorsal outer gauntlet armor fin w/ crimson inlay & wrist hydraulic piston
    el.rbox(GOLD,  148, 8, 0, 42, 224, 124, 14, BRASS, 0, 0, 0.14, DARK)
    el.rbox(SHELL, 166, -18, 0, 22, 148, 82, 8, UNDER, 0, 0, 0.14, DARK)
    el.rbox(VENT,  156, 76, 0, 28, 36, 72, 4, DARK, 0, 0, 0.14, RUBBER) // elbow vent louver
    el.rod(DARK,   [118, 88, -56], [112, -88, -54], 10, 9, 8) // outer forearm hydraulic cylinder
    el.rod(EDGE,   [118, 42, -56], [112, -74, -54], 5.8, 5.8, 6)
    // Heavy articulated crimson/gold knuckle fist (2-phalanx fingers + gold knuckle caps + inner palm repulsor!)
    el.rbox(SHELL, 44, -148, -10, 118, 68, 124, 16, UNDER, 0, 0, 0, RUBBER)
    el.rbox(GOLD,  44, -138, -68, 108, 20, 20, 4, BRASS, 0.18, 0, 0, DARK) // armored knuckle ridge bar
    for (let f = 0; f < 4; f++) {
      const fx = 44 + (f - 1.5) * 28
      el.rbox(GOLD, fx, -142, -74, 21, 18, 16, 4, BRASS, 0.22, 0, 0, DARK) // knuckle cap
      el.rbox(SHELL, fx, -162, -76, 22, 34, 40, 5, RUBBER, 0.32, 0, 0, RUBBER) // proximal phalanx
      el.rbox(DARK,  fx, -186, -62, 20, 28, 32, 4, ALLOY, 0.85, 0, 0, RUBBER) // distal curled phalanx
    }
    // Articulated armored thumb w/ joint pin
    el.cyl(ALLOY, 102, -136, -16, 12, 12, 16, 8, 0)
    el.rbox(SHELL, 108, -152, -24, 36, 42, 46, 8, UNDER, 0.18, 0, 0.28, RUBBER)
    el.rbox(DARK,  106, -176, -34, 30, 30, 36, 6, ALLOY, 0.42, 0, 0.12, RUBBER)
    // Recessed Repulsion Mark III white palm repulsor on inner palm face (-X)
    el.cyl(DARK,  -15, -148, -10, 26, 24, 10, 14, 1)
    el.torus(GOLD, -19, -148, -10, 22, 3.8, 14, 6, 1)
    el.cyl(LIGHT, -20, -148, -10, 15, 15, 5, 12, 1)
    el.done()

    // Heavy rounded crimson thigh + gold vent louver + INNER THIGH PISTONS + hamstring damper + exposed knee block
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.lathe(SHELL, 48, 28, 0, [
      [-136, 114, UNDER], [-46, 138, SHELL], [72, 144, SHELL], [148, 132, SHELL]
    ], 22, 2, false, false)
    th.rbox(GOLD,  156, 38, -22, 54, 198, 104, 14, BRASS, 0, 0, 0.08, DARK)
    th.rbox(VENT,  176, 38, -32, 22, 142, 48, 5, DARK, 0, 0, 0.08, RUBBER)
    for (let lv = 0; lv < 4; lv++) {
      th.rbox(EDGE, 185, 86 - lv * 32, -32, 8, 10, 42, 2, DARK, 0.18, 0, 0.08, RUBBER)
    }
    // DUAL INNER THIGH TELESCOPIC HYDRAULIC PISTONS (visible inner leg engineering!)
    for (const pz of [-42, 26]) {
      th.rod(DARK,  [-68, 132, pz], [-64, 24, pz], 18, 16, 10)   // upper heavy cylinder barrel
      th.rod(EDGE,  [-64, 30,  pz], [-60, -108, pz], 11, 10, 8) // telescoping chrome piston shaft
      th.cyl(GOLD,  -68, 132, pz, 20, 20, 14, 8, 1)        // upper clevis mount
      th.cyl(GOLD,  -60, -108, pz, 16, 16, 14, 8, 1)       // lower clevis mount
    }
    // Rear hamstring hydraulic damper strut
    th.rod(DARK,  [48, 118, 118], [48, -10, 120], 16, 15, 8)
    th.rod(EDGE,  [48, -6, 120],  [48, -124, 114], 9.5, 9, 8)
    // Prominent exposed ribbed GOLD/DARK mechanical inner-knee hinge block
    th.rbox(GOLD,  44, -142, -52, 142, 118, 128, 14, BRASS, 0.06, 0, 0, DARK)
    th.rbox(DARK,  44, -142, -108, 92, 96, 32, 6, EDGE, 0.06, 0, 0, RUBBER)
    for (let kr = 0; kr < 3; kr++) {
      th.rbox(ALLOY, 44, -114 - kr * 26, -122, 82, 12, 10, 2, DARK, 0.06, 0, 0, RUBBER)
    }
    th.cyl(ALLOY, 122, -142, -46, 34, 30, 18, 14, 1) // outer knee pivot axle disc
    th.cyl(GOLD,  132, -142, -46, 18, 16, 10, 12, 1)
    th.done()

    // Swept crimson shin greave + BIG WHITE KNEE REACTOR + detailed knee bib + lower outer-shin reactor
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.1, -0.1, 0.14)
      m.rotation.x = -0.04 * k.glide
    })
    const sRows = []
    const sSpecs = [
      [158,  118, 112, -12],
      [118,  127, 122, -18],
      [ 72,  134, 132, -22],
      [ 14,  139, 139, -20],
      [-48,  144, 146, -18],
      [-104, 148, 151, -12],
      [-148, 152, 156,  -8]
    ]
    for (const [y, rx, rz, zOff] of sSpecs) {
      const row = []
      for (let ci = 0; ci < 22; ci++) {
        const a = ci * TAU / 22
        row.push([46 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      sRows.push(row)
    }
    kn.surf(SHELL, sRows, true, false)

    // BIG iconic glowing WHITE circular KNEE Arc Reactor (stepped multi-ring bezel + struts!)
    kn.lathe(EDGE, 46, 116, -116, [
      [0, 78, DARK], [-14, 74, EDGE], [-26, 68, GOLD], [-38, 56, DARK]
    ], 26, 0, true, false)
    kn.torus(GOLD, 46, 116, -142, 66, 6.5, 24, 6, 0)
    kn.polyDisc(LIGHT, 46, 116, -153, 52, 22, 0)
    kn.polyDisc(CORE,  46, 116, -157, 34, 20, 0)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      kn.rod(DARK, [46 + cos(a) * 28, 116 + sin(a) * 28, -158], [46 + cos(a) * 56, 116 + sin(a) * 56, -158], 3.2, 2.8, 5)
    }

    // DETAILED KNEE BIB directly beneath knee reactor (layered hinged titanium/gold + vent louvers + flank pistons)
    kn.rbox(EDGE, 46, 16, -138, 114, 78, 38, 10, DARK, -0.14, 0, 0, DARK)
    kn.rbox(GOLD, 46, 32, -152, 86, 30, 24, 6, BRASS, -0.16, 0, 0, DARK)
    kn.rbox(ALLOY, 46, -6, -150, 96, 26, 22, 5, DARK, -0.12, 0, 0, DARK)
    kn.rbox(VENT, 46, 12, -158, 72, 10, 10, 2, DARK, -0.14, 0, 0, RUBBER) // knee bib vent slot
    kn.rod(DARK,  [-12, 42, -136], [-22, -26, -128], 8.5, 8, 6)
    kn.rod(EDGE,  [104, 42, -136], [114, -26, -128], 8.5, 8, 6)
    kn.cyl(BRASS, 10, 32, -162, 3.6, 3.6, 6, 5, 0)
    kn.cyl(BRASS, 82, 32, -162, 3.6, 3.6, 6, 5, 0)

    // Small iconic glowing WHITE circular outer lower-shin calf reactor (right above ankle!)
    kn.lathe(EDGE, 140, -68, -118, [[0, 38, DARK], [-12, 36, EDGE], [-20, 32, GOLD], [-26, 26, DARK]], 18, 0, true, false)
    kn.polyDisc(LIGHT, 140, -68, -142, 24, 16, 0)
    kn.polyDisc(CORE,  140, -68, -145, 14, 14, 0)

    // Outer shin telescopic gold/chrome hydraulic strut + bracket caps
    kn.rod(GOLD, [176, 98, -28], [179, -24, -26], 16, 15, 8)
    kn.rod(EDGE, [179, -18, -26], [182, -136, -24], 10.5, 10, 8)
    kn.cyl(DARK, 176, 98, -28, 20, 18, 18, 8, 2)
    kn.cyl(DARK, 182, -136, -24, 18, 18, 16, 8, 2)

    // Rear calf hydraulic stabilizer & twin subtle lower-calf vernier vent ports
    kn.rod(DARK,  [46, 128, 118], [46, -12, 134], 17, 16, 8)
    kn.rod(EDGE,  [46, -6, 134], [46, -128, 146], 10.5, 10, 8)
    kn.cyl(ALLOY, 118, -108, 118, 18, 15, 22, 10, 2)
    kn.cyl(LIGHT, 118, -120, 118, 10, 8, 6, 8, 2)
    kn.done()

    // Wide crimson/gold flared stomper boot w/ silver toe vents, gold ankle disc & sole thruster rings
    const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.08, -0.08, 0.1)
    })
    bt.rbox(SHELL, 46, -16, -26, 212, 86, 256, 24, UNDER, 0.08, 0, 0, RUBBER)
    bt.rbox(GOLD,  46, 14, -104, 154, 24, 86, 7, BRASS, 0.24, 0, 0, DARK) // gold instep bridge strap
    bt.rbox(SHELL, 46, -42, -162, 224, 64, 112, 20, UNDER, 0.14, 0, 0, RUBBER)
    // Front silver-grey trapezoidal bumper toe intake vents w/ recessed dark louver slats
    for (const [tx, ry] of [[-2, 0.08], [94, -0.08]]) {
      bt.rbox(EDGE, tx, -46, -214, 68, 42, 26, 6, DARK, 0.22, ry, 0, RUBBER)
      bt.rbox(VENT, tx, -46, -225, 50, 24, 10, 2, DARK, 0.22, ry, 0, RUBBER)
    }
    bt.rbox(SHELL, 46, -30, 116, 178, 70, 96, 18, UNDER, -0.1, 0, 0, RUBBER)
    bt.rbox(GOLD,  46, -46, 160, 128, 30, 22, 6, BRASS, -0.14, 0, 0, DARK) // heel spur stabilizer guard
    // Iconic round GOLD circular outer ankle hinge disc w/ titanium inner ring & dark hub
    bt.cyl(GOLD,  152, -26, 24, 48, 44, 24, 20, 1)
    bt.cyl(EDGE,  166, -26, 24, 30, 28, 12, 16, 1)
    bt.cyl(DARK,  172, -26, 24, 14, 12, 8, 12, 1)
    for (let b = 0; b < 6; b++) {
      const a = b * TAU / 6
      bt.cyl(ALLOY, 164, -26 + sin(a) * 36, 24 + cos(a) * 36, 3.6, 3.6, 6, 5, 1)
    }
    // Heavy treaded sole + twin recessed boot repulsor thruster nozzles underneath
    bt.rbox(DARK, 46, -74, -36, 224, 24, 344, 6, RUBBER, 0, 0, 0, RUBBER)
    for (const bz of [-114, 38]) {
      bt.cyl(ALLOY, 46, -86, bz, 36, 32, 8, 14, 2)
      bt.cyl(LIGHT, 46, -88, bz, 22, 20, 5, 12, 2)
    }
    bt.done()
  }
  return kit.modules
}

// Isolated armor module (owned by Armor Specialist 8).
export default {
  index: 2,
  slug: "mark-xliv-hulkbuster",
  title: "Mark XLIV · Hulkbuster",
  spec: "Heavy Assault · Orbital",
  mark: "MK 44",
  codename: "Hulkbuster",
  film: "Avengers: Age of Ultron",
  group: "heavy",
  cruise: 30,
  boost: 86,
  damage: 1.38,
  charge: 0.12,
  jet: [1.52,0.83,0.68],
  scale: 1.78,
  throttle: 3.3,
  run: 6.2,
  sprint: 11.4,
  carry: 0,
  gauntlet: 1.65,
  guard: 0.08,
  tip: "Enormous 11-ft (1.78x) Veronica mech. Heavy landings send huge shockwaves; inner Mk43 grants 30s submersion.",
  underwater: false,
  waterLimit: 30,
  finish: [0x140909,0x4a4e56,0x8f0d12,0x8e939c,0xcfa648,0x450608,0x101216,0xdceeff,0xffffff,0xb88f38,0xdcb452,0x646870],
  zonePalette: [0,0,[0xd9a845,2],0,[0xd9a845,2],0,0,[0xd9a845,2],0,[0xd9a845,2],[0xd9a845,1],0],
  loadout: {"flight":"heavy","lmb":"Concussion Blast","rmb":"Siege Beam","s1":"Heavy RT Surge","s2":"Veronica Pods","s3":null,"s4":"Seismic Slam","s5":null,"q":"Jackhammer Quake","x":"Overload","lmbMode":"heavy","rmbMode":"laser","s4Mode":"slam","s1Mult":1.45,"s2Count":6,"qRadius":26,"flameMult":1},
  signature: {
    name: "Veronica Pod Drop",
    kind: "veronica_drop",
    cooldown: 18,
    duration: 2.2,
    color: 0xff5a28,
    desc: "Orbital replacement pod slam with crater shockwave and 45% repair."
  },
  build(bones, kit) {
    return buildHulkbusterBespoke(bones, kit)
  }
}
