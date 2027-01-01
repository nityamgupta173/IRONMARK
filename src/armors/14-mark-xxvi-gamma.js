import {
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, makeBuilder, assemblyOffset
} from './helpers.js'

const TAU = 2 * PI

// Alternating diagonal green/black industrial hazard stripe panel in local mm.
function hazardStrip(b, cx, cy, cz, totalW, h, d, count, rx = 0, ry = 0, rz = 0, skew = 0.24) {
  const step = totalW / count
  const barW = step * 0.56
  b.rbox(DARK, cx, cy, cz, totalW + 6, h + 5, d * 0.72, 2, EDGE, rx, ry, rz, DARK)
  for (let i = 0; i < count; i++) {
    const u = -totalW * 0.5 + (i + 0.5) * step
    const col = i % 2 === 0 ? ACCENT : RUBBER
    // Rotate stripe offset roughly in panel plane using local offset along X
    const ox = cos(ry) * u
    const oz = -sin(ry) * u
    b.rbox(col, cx + ox, cy, cz + oz, barW, h, d, 0.8, col, rx, ry, rz + skew, DARK)
  }
}

function buildGammaArmor(bones, kit) {
  const {head, spine, hip, limbs} = bones

  // 1. Rectangular Heavy-Duty Construction Arc Reactor (Hot Toys MMS332 style)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -206], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -206], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  // Heavy bolted industrial housing
  rt.rbox(DARK, 0, 0, -6, 178, 122, 34, 9, EDGE, 0, 0, 0, DARK)
  rt.rbox(EDGE, 0, 0, -24, 162, 106, 18, 6, ALLOY, 0, 0, 0, DARK)
  rt.rbox(VENT, 0, 0, -32, 134, 80, 12, 4, DARK, 0, 0, 0, RUBBER)
  // Glowing wide rectangular lime-white emitter + vertical radiator dividers
  rt.rbox(LIGHT, 0, 0, -36, 118, 62, 8, 2.5, LIGHT, 0, 0, 0, LIGHT)
  rt.rbox(CORE, 0, 0, -39, 96, 36, 5, 1.5, CORE, 0, 0, 0, CORE)
  for (const dx of [-32, 0, 32]) {
    rt.rbox(DARK, dx, 0, -40, 7, 74, 9, 1.5, EDGE, 0, 0, 0, DARK)
  }
  rt.rbox(DARK, 0, 0, -40, 124, 7, 9, 1.5, EDGE, 0, 0, 0, DARK)
  // 4 corner hex-style mounting bolts & upper/lower clamp brackets
  for (const sx of [-72, 72]) {
    for (const sy of [-46, 46]) {
      rt.cyl(BRASS, sx, sy, -33, 6.5, 5.5, 8, 6, 0)
    }
  }
  rt.rbox(ACCENT, 0, 62, -22, 132, 14, 24, 4, DARK, -0.18, 0, 0, DARK)
  rt.rbox(ACCENT, 0, -62, -22, 132, 14, 24, 4, DARK, 0.18, 0, 0, DARK)
  rt.done()

  // Center dorsal heat-sink spine bridge & collar yoke (single copy)
  const spC = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  spC.rbox(DARK, 0, 492, 128, 178, 72, 92, 14, EDGE, 0.22, 0, 0, DARK)
  spC.rbox(ACCENT, 0, 405, 182, 118, 224, 62, 12, DARK, 0.04, 0, 0, DARK)
  for (let i = 0; i < 4; i++) {
    spC.rbox(i % 2 === 0 ? EDGE : RUBBER, 0, 465 - i * 38, 214, 92, 14, 14, 2.5, DARK, 0, 0, 0, DARK)
  }
  spC.rbox(LIGHT, 0, 326, 216, 68, 12, 8, 2, CORE, 0, 0, 0, LIGHT)
  spC.rbox(DARK, 0, 182, -166, 144, 66, 46, 10, EDGE, 0.12, 0, 0, DARK)
  hazardStrip(spC, 0, 182, -190, 112, 26, 8, 6, 0.12, 0, 0, 0.28)
  spC.done()

  // Heavy pelvis belt armor (single copy)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(SHELL, 0, 56, -128, 198, 42, 66, 10, EDGE, 0.08, 0, 0, DARK)
  hp.rbox(ACCENT, 0, 56, -158, 92, 26, 20, 5, DARK, 0.08, 0, 0, DARK)
  hp.rbox(DARK, 0, -16, -126, 118, 116, 62, 14, EDGE, 0.16, 0, 0, DARK)
  hp.rbox(ACCENT, 0, -10, 118, 196, 84, 52, 12, DARK, -0.1, 0, 0, DARK)
  hp.done()

  // Helmet crown & brow lamp center unit (single copy)
  const hdC = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  // Industrial protective brow visor crest + central heat-vent fin
  hdC.rbox(DARK, 0, 204, -56, 152, 28, 86, 7, EDGE, 0.24, 0, 0, DARK)
  hdC.rbox(ACCENT, 0, 224, 4, 48, 22, 154, 6, DARK, 0.04, 0, 0, DARK)
  hdC.rbox(EDGE, 0, 232, 8, 16, 14, 148, 3, DARK, 0.04, 0, 0, DARK)
  // Rear occipital radiation-shield collar cowl
  hdC.rbox(SHELL, 0, 124, 102, 168, 118, 48, 12, DARK, -0.12, 0, 0, DARK)
  hdC.done()

  for (const limb of limbs) {
    const s = limb.s

    // 2. Helmet mirrored cheek guards, work-lamps & heavy ear hubs
    const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
    })
    hd.rbox(DARK, 64, 202, -92, 34, 24, 34, 5, EDGE, 0.16, -0.24, 0, DARK)
    hd.cyl(LIGHT, 64, 200, -110, 10, 9, 8, 12, 0)
    hd.torus(EDGE, 64, 200, -108, 11, 2.2, 12, 6, 0)
    hd.rbox(ACCENT, 88, 92, -46, 36, 62, 86, 8, DARK, 0.14, -0.28, -0.14, DARK)
    hd.lathe(DARK, 96, 120, 4, [[0, 32, DARK], [12, 28, EDGE], [22, 22, BRASS]], 18, 1, false, true)
    hd.torus(ACCENT, 114, 120, 4, 20, 4, 18, 6, 1)
    hd.cyl(LIGHT, 119, 120, 4, 8, 8, 5, 12, 1)
    hd.done()

    // 3. Heavy Construction Torso Collar, Chest Carapace & Hazard Striping
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Raised armored trapezius collar bumper & roll-cage handle
    tr.rbox(ACCENT, 138, 514, -22, 92, 54, 178, 12, DARK, 0.12, -0.14, -0.22, DARK)
    tr.rbox(EDGE, 146, 544, -18, 36, 14, 126, 4, DARK, 0.12, -0.14, -0.22, DARK)
    tr.rod(EDGE, [96, 536, -98], [164, 526, -116], 7, 7, 8)
    // Sculpted curved pectoral carapace flanking rectangular RT
    const pecRows = [
      [[86, 466, -188], [148, 462, -168], [198, 444, -124], [218, 412, -62]],
      [[88, 396, -214], [156, 394, -196], [208, 384, -142], [228, 366, -68]],
      [[80, 314, -206], [144, 312, -186], [192, 306, -138], [212, 302, -66]]
    ]
    tr.surf(ACCENT, pecRows, false, false)
    // Chest hazard bumper strip & silver lift-hook frame
    hazardStrip(tr, 144, 318, -194, 92, 24, 12, 5, 0.12, -0.32, 0.06, 0.28)
    tr.rbox(DARK, 152, 434, -182, 72, 26, 26, 5, EDGE, -0.18, -0.32, -0.1, DARK)
    tr.cyl(LIGHT, 152, 434, -196, 7.5, 7.5, 6, 10, 0)
    // Exposed clavicle hydraulic damper piston connecting shoulder collar to rib flange
    tr.rod(DARK, [166, 492, -142], [192, 344, -132], 14, 13, 10)
    tr.rod(EDGE, [168, 468, -146], [188, 364, -136], 8, 8, 8)
    // Ribbed side abdominal hazard panels
    tr.rbox(SHELL, 148, 224, -112, 64, 118, 132, 12, DARK, 0.04, -0.28, 0.1, DARK)
    tr.rbox(EDGE, 166, 224, -138, 16, 98, 22, 4, DARK, 0.04, -0.28, 0.1, DARK)
    // Hip side utility holster/bumpers
    tr.rbox(DARK, 174, 108, -28, 48, 88, 138, 10, EDGE, 0, -0.1, 0.16, DARK)
    tr.done()

    // 4. Industrial Dual-Thruster Dorsal Construction Pack (replaces silly shoulder wheels)
    const pk = makeBuilder(kit, spine, s, [118, 398, 206], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 398, 206], st.assembly, 1.18, 0.16, 0.08, 0.28)
      m.rotation.x = 0.08 + 0.16 * k.glide
    })
    // Armored chamfered housing + sloped upper heat-exchanger hood
    pk.rbox(SHELL, 0, 12, 32, 118, 246, 104, 16, DARK, 0.06, 0, 0, DARK)
    pk.rbox(ACCENT, 0, 58, 72, 98, 116, 36, 10, DARK, 0.06, 0, 0, DARK)
    pk.rbox(DARK, 0, -34, 78, 92, 68, 28, 7, EDGE, 0.06, 0, 0, DARK)
    hazardStrip(pk, 0, -34, 94, 76, 24, 9, 5, 0.06, 0, 0, 0.26)
    // Upper hydraulic roll-bar & vent exhaust stacks
    pk.rod(EDGE, [-32, 124, 24], [32, 168, 54], 10, 9, 10)
    pk.rod(EDGE, [32, 124, 24], [32, 168, 54], 10, 9, 10)
    pk.cyl(DARK, 28, 134, 58, 20, 18, 52, 14, 2)
    pk.torus(BRASS, 28, 160, 58, 18, 3.5, 14, 6, 2)
    // Heavy vertical thruster bell nozzle (20-seg lathe!)
    pk.lathe(DARK, 0, -138, 30, [
      [-48, 56, DARK], [-26, 44, EDGE], [8, 50, DARK], [34, 46, EDGE]
    ], 20, 2, false, true)
    pk.torus(BRASS, 0, -162, 30, 48, 6, 20, 6, 2)
    pk.cyl(LIGHT, 0, -184, 30, 34, 28, 10, 16, 2)
    // Subtle angled dorsal stabilizer finlet
    pk.rbox(EDGE, 64, 44, 66, 20, 152, 68, 6, DARK, -0.14, 0.26, -0.18, DARK)
    pk.done()

    // 5. Flared Bulky Industrial Pauldrons (curved surf shield + hazard strip + roll bar)
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
      m.position.y += k.hit * 0.018
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    const shRows = [
      [[ 48, 102, -68], [ 76, 108, -22], [ 84, 108, 28], [ 52,  98, 72]],
      [[102,  68, -102],[132,  72, -38], [136,  72, 38], [102,  66, 104]],
      [[136,   2, -118],[156,   4, -44], [158,   4, 44], [134,   2, 118]],
      [[124, -76, -98], [142, -78, -36], [144, -78, 36], [122, -74, 98]]
    ]
    sh.surf(ACCENT, shRows, false, false)
    // Inner structural dark armor rim & top heavy lifting lug
    sh.rbox(DARK, 94, 98, 0, 86, 26, 134, 8, EDGE, 0, 0, -0.44, DARK)
    sh.rbox(EDGE, 104, 118, 0, 32, 22, 82, 5, DARK, 0, 0, -0.44, DARK)
    sh.rod(EDGE, [122, 46, -92], [146, -54, -84], 7.5, 7, 8)
    sh.rod(EDGE, [122, 46,  92], [146, -54,  84], 7.5, 7, 8)
    // Hazard stripes facing front/outer shoulder
    hazardStrip(sh, 145, -26, -78, 72, 24, 10, 4, 0.08, -0.78, 0.08, 0.28)
    // Outer hydraulic pivot hub
    sh.lathe(DARK, 152, -8, 0, [[0, 46, DARK], [12, 42, EDGE], [22, 30, BRASS]], 18, 1, false, true)
    sh.torus(EDGE, 166, -8, 0, 36, 5.5, 18, 6, 1)
    sh.cyl(LIGHT, 174, -8, 0, 12, 12, 6, 12, 1)
    sh.done()

    // 6. Upper Arm Hydraulic Sleeve
    const ua = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ua.lathe(SHELL, 14, -158, 0, [
      [-86, 78, DARK], [-56, 92, SHELL], [24, 96, ACCENT], [74, 88, DARK]
    ], 16, 2, false, false)
    ua.rod(DARK, [104, -76, -28], [100, -252, -28], 13, 12, 10)
    ua.rod(EDGE, [104, -108, -28], [100, -228, -28], 7.5, 7.5, 8)
    ua.rod(DARK, [104, -76,  28], [100, -252,  28], 13, 12, 10)
    ua.rod(EDGE, [104, -108,  28], [100, -228,  28], 7.5, 7.5, 8)
    ua.done()

    // 7. ICONIC HEAVY HYDRAULIC PNEUMATIC JACKHAMMER FOREARMS (Mark XXV / XXVI signature!)
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.05, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Tapered heavy armored cylindrical sleeve wrapping the forearm cleanly (no ballooning!)
    el.lathe(SHELL, 16, 0, 0, [
      [-136, 86, DARK], [-112, 100, EDGE], [-74, 108, ACCENT],
      [18, 112, SHELL], [84, 106, ACCENT], [114, 92, DARK]
    ], 20, 2, false, false)
    // Heavy clamp rings & rubber shock gaskets
    el.torus(EDGE, 16, 92, 0, 100, 9.5, 20, 6, 2)
    el.torus(RUBBER, 16, 44, 0, 110, 8, 20, 6, 2)
    el.torus(EDGE, 16, -78, 0, 106, 9.5, 20, 6, 2)
    el.torus(DARK, 16, -126, 0, 90, 9, 20, 6, 2)
    // Outer reinforced striker cage & industrial cowling + bold green/black hazard stripes!
    el.rbox(ACCENT, 118, -10, 0, 44, 198, 134, 12, DARK, 0, 0, 0.05, DARK)
    el.rbox(EDGE, 136, 62, 0, 22, 44, 122, 5, DARK, 0, 0, 0.05, DARK)
    hazardStrip(el, 142, -16, 0, 102, 32, 12, 5, 0, PI * 0.5, 0, 0.26)
    // Front armored shield plate
    el.rbox(SHELL, 26, -18, -104, 116, 174, 40, 10, DARK, 0.03, 0, 0, DARK)
    hazardStrip(el, 26, -54, -125, 88, 26, 9, 5, 0.03, 0, 0, 0.26)
    // Twin massive flanking external pneumatic piston cylinders + gleaming steel rams
    for (const pz of [-58, 58]) {
      el.rod(DARK, [104, 116, pz], [104, -52, pz], 20, 19, 12)
      el.torus(BRASS, 104, -50, pz, 20, 4.5, 14, 6, 2)
      el.rod(EDGE, [104, -50, pz], [104, -206, pz], 12.5, 12.5, 12)
      // Coiled spring shock rings on exposed hydraulic shaft
      for (const sy of [-96, -122, -148, -174]) {
        el.torus(DARK, 104, sy, pz, 16, 3.6, 14, 5, 2)
      }
    }
    el.done()

    // Reciprocating spring-loaded jackhammer anvil ram head (punches along -Y on hit!)
    const ram = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.05, 0.16, 0, 0.24)
      m.position.y -= k.hit * 0.042
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    // Heavy chamfered steel pile-driver yoke wrapping around & past the fist
    ram.rbox(DARK, 28, -210, -2, 168, 58, 162, 14, EDGE, 0, 0, 0, DARK)
    ram.rbox(ACCENT, 28, -234, -2, 148, 30, 142, 10, DARK, 0, 0, 0, DARK)
    ram.rbox(EDGE, 28, -250, -2, 126, 20, 118, 6, ALLOY, 0, 0, 0, DARK)
    // Heavy impact chisel teeth + recessed white/lime LED work-light emitter face (MMS332 feature!)
    for (const dx of [-38, 38]) {
      for (const dz of [-34, 34]) {
        ram.cyl(DARK, 28 + dx, -258, -2 + dz, 13, 10, 18, 8, 2)
      }
    }
    ram.polyRing(DARK, 28, -220, -84, 34, 24, 14, 12, 0, DARK)
    ram.polyDisc(LIGHT, 28, -220, -90, 24, 12, 0)
    ram.polyDisc(CORE, 28, -220, -93, 13, 10, 0)
    // Top lateral linkage collars connecting ram back to twin piston rods
    for (const pz of [-58, 58]) {
      ram.rbox(BRASS, 96, -206, pz, 46, 34, 42, 6, DARK, 0, 0, 0, DARK)
    }
    ram.done()

    // 8. Heavy Thigh Armor & Hydraulic Strut
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.rbox(SHELL, 88, 26, -18, 66, 242, 148, 16, DARK, 0, 0.08, 0.04, DARK)
    th.rbox(ACCENT, 118, 54, -24, 26, 152, 112, 8, DARK, 0, 0.08, 0.04, DARK)
    hazardStrip(th, 132, -26, -24, 86, 24, 10, 5, 0, PI * 0.5, 0, 0.26)
    th.rod(DARK, [118, 134, 44], [114, -148, 36], 15, 13, 10)
    th.rod(EDGE, [118, 86, 44], [114, -118, 36], 8.5, 8.5, 8)
    th.done()

    // 9. Reinforced Industrial Knee Poleyn, Heavy Greaves & Stomper Boots
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    // Chunky forward knee bumper guard with hazard strip
    kn.rbox(EDGE, 4, 186, -124, 126, 104, 52, 14, DARK, -0.14, 0, 0, DARK)
    kn.rbox(ACCENT, 4, 188, -148, 92, 54, 20, 7, DARK, -0.14, 0, 0, DARK)
    kn.rbox(DARK, 4, 198, -158, 72, 14, 10, 3, EDGE, -0.14, 0, 0, DARK)
    // Contoured heavy outer shin greave wrapping toward ankle
    const shinRows = [
      [[66,  112, -88], [98,  112, -22], [96,  112, 48], [62,  112, 98]],
      [[72,   12, -98], [108,  12, -24], [106,  12, 58], [68,   12, 112]],
      [[78, -112, -94], [116, -112, -22], [114, -112, 52], [72, -112, 98]]
    ]
    kn.surf(EDGE, shinRows, false, false)
    hazardStrip(kn, 108, 12, -32, 78, 24, 10, 4, 0, PI * 0.45, 0, 0.28)
    // Twin rear calf dampers & fitted ankle collar
    kn.rod(DARK, [86, 108, 74], [84, -128, 66], 12, 11, 10)
    kn.rod(EDGE, [86, 62, 74], [84, -92, 66], 6.5, 6.5, 8)
    kn.torus(DARK, 4, -148, 0, 78, 10, 20, 6, 2)
    kn.torus(ACCENT, 4, -134, 0, 82, 6, 20, 6, 2)
    kn.done()

    // Heavy steel-toed construction stomper boot fairing (bottom stays cleanly at y ≈ -112 relative to offset -28 -> -140 mm!)
    const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(EDGE, 0, -56, -54, 148, 62, 232, 16, DARK, 0.06, 0, 0, DARK)
    bt.rbox(ACCENT, 0, -68, -156, 142, 42, 86, 12, DARK, 0.14, 0, 0, DARK)
    bt.rbox(DARK, 0, -96, -52, 156, 26, 258, 6, RUBBER, 0, 0, 0, RUBBER)
    bt.cyl(BRASS, 82, -32, 12, 22, 18, 14, 12, 1)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 14,
  slug: "mark-xxvi-gamma",
  title: "Mark XXVI · Gamma",
  spec: "Radiation · Construction",
  mark: "MK 26",
  codename: "Gamma",
  film: "Iron Man 3",
  group: "heavy",
  cruise: 41,
  boost: 158,
  damage: 0.92,
  charge: 0.24,
  jet: [1.27,1.18,2.6],
  scale: 1.06,
  throttle: 4.1,
  run: 6.7,
  sprint: 12.2,
  carry: 0,
  gauntlet: 1.38,
  guard: 0.24,
  tip: "Heavy construction & gamma-shielded suit with dual pneumatic jackhammers.",
  underwater: false,
  waterLimit: 60,
  finish: [
    0x0c0f0c, // 0 RUBBER  deep charcoal hazard black
    0x191f1a, // 1 DARK    heavy gunmetal frame
    0x222923, // 2 SHELL   industrial dark olive-charcoal
    0xa4b0b4, // 3 EDGE    brushed steel / silver trim
    0x3d8b3b, // 4 ACCENT  Gamma industrial jade green
    0x131d13, // 5 UNDER   recessed forest-charcoal plate
    0x080a08, // 6 VENT    deep radiator intake
    0xa8ff4f, // 7 LIGHT   emissive lime (UNCHANGED)
    0xecffcf, // 8 CORE    pale hot lime-white core
    0x7c8a7b, // 9 BRASS   weathered olive-steel fittings
    0x96a694, // 10 GOLD   muted brushed steel-green
    0x404c41  // 11 ALLOY  weathered dark steel
  ],
  zonePalette: [
    0,               // 0 spine/back: dark olive-charcoal
    [0x367d36, 2],   // 1 chest: Gamma green
    [0x367d36, 2],   // 2 shoulder guard: Gamma green
    0,               // 3 thigh: dark olive-charcoal
    [0x2f6d30, 1],   // 4 upper arm: deep Gamma green
    0,               // 5 head/helmet: dark olive-charcoal
    0,               // 6 dorsal scoops: dark olive-charcoal
    0,               // 7 hip/pelvis: dark olive-charcoal
    [0x9aa6aa, 1],   // 8 wrist/hand: brushed steel
    [0x929ea2, 1],   // 9 boot: brushed steel stomper
    [0x3b863a, 2],   // 10 forearm: Gamma green under jackhammer
    [0x8e9b9f, 1]    // 11 shin/knee: brushed steel
  ],
  loadout: {
    flight: "heavy",
    lmb: "Gamma Repulsor",
    rmb: "Unibeam",
    s1: "Unibeam Surge",
    s2: null,
    s3: null,
    s4: "Jackhammer Slam",
    s5: "Hazmat Shield",
    q: "Seismic Wave",
    x: "Core Overload",
    lmbMode: "heavy",
    rmbMode: "laser",
    s4Mode: "slam",
    s1Mult: 1.05,
    qRadius: 21
  },
  signature: {
    name: "Pneumatic Jackhammer",
    kind: "jackhammer",
    cooldown: 11,
    duration: 1.4,
    color: 0xffc830,
    desc: "Rapid triple pneumatic piston strikes with hazard dust blasts."
  },
  build(bones, kit) {
    return buildGammaArmor(bones, kit)
  }
}
