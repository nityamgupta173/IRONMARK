import {
  makeBuilder, assemblyOffset,
  sin, cos, PI, max, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Mark XXI · Midas — High-Altitude Suit (Iron Man 3).
// Shares the Mark VII heavy-duty airframe rendered in multi-tone chrome gold, champagne gold,
// antique bronze, and satin titanium-silver. Features twin vertical dorsal thruster pods,
// deployable back/thigh/calf air flaps, shoulder & forearm micro-missile bays, and a crisp
// circular white-gold chest Arc Reactor.
function buildMidas(bones, kit) {
  const { head, spine, hip, limbs } = bones

  // 1) Mark VII Circular Chest Arc Reactor (warm white-gold LED core + silver/gold bezel)
  const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  rt.lathe(DARK, 0, 0, 4, [
    [16, 86, DARK], [2, 85, ALLOY], [-12, 81, BRASS], [-24, 76, EDGE], [-30, 68, GOLD]
  ], 32, 0, true, false)
  rt.torus(EDGE, 0, 0, -28, 72, 7.5, 32, 10, 0)
  rt.torus(GOLD, 0, 0, -24, 80, 5.0, 32, 8, 0)
  rt.polyRing(ALLOY, 0, 0, -31, 66, 51, 12, 24, 0, DARK)
  rt.polyDisc(VENT, 0, 0, -24, 53, 28, 0)
  rt.torus(LIGHT, 0, 0, -29.5, 48, 2.8, 28, 6, 0)
  rt.polyDisc(LIGHT, 0, 0, -28.5, 50, 28, 0)
  rt.polyDisc(CORE, 0, 0, -31.5, 29, 24, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    rt.rod(BRASS, [cos(a) * 27, sin(a) * 27, -32.5], [cos(a) * 65, sin(a) * 65, -32.5], 3.2, 2.5, 8)
    rt.cyl(EDGE, cos(a) * 73, sin(a) * 73, -32, 2.6, 2.6, 4, 6, 0)
  }
  rt.done()

  // 2) Pelvis / Belt Armor Frame (bronze-gold + silver clasps)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(BRASS, 0, 12, -114, 84, 112, 36, 11, GOLD, 0.14, 0, 0, UNDER)
  hp.rbox(GOLD, 0, 76, -110, 114, 24, 28, 6, EDGE, 0.08, 0, 0, DARK)
  hp.rbox(SHELL, 0, 20, 130, 126, 92, 32, 11, EDGE, -0.1, 0, 0, UNDER)
  for (const side of [-1, 1]) {
    hp.rbox(GOLD, side * 102, 72, -88, 86, 26, 36, 6, BRASS, 0.08, -side * 0.42, side * 0.12, DARK)
    hp.rbox(EDGE, side * 138, 68, -42, 36, 22, 28, 5, ALLOY, 0.04, -side * 0.35, 0, DARK)
    hp.rbox(ACCENT, side * 150, 14, -8, 34, 88, 124, 11, GOLD, 0, side * 0.08, side * 0.18, UNDER)
    hp.rbox(ALLOY, side * 164, 16, -10, 12, 48, 64, 4, EDGE, 0, side * 0.08, side * 0.18, DARK)
  }
  hp.done()

  // 3) Classic Mark VII / Midas Helmet (champagne gold crown, bronze cheek trim, silver ear hubs)
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06, -0.04, 0)
  })
  const ridgeRows = []
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    const z = -88 + t * 184
    const y = 216 + sin(t * PI) * 33 - t * 12
    const w = 13 + (1 - abs(t - 0.38)) * 9
    ridgeRows.push([[-w, y - 6, z], [0, y + 7, z], [w, y - 6, z]])
  }
  hd.surf(GOLD, ridgeRows, false, false)
  hd.rbox(BRASS, 0, 226, 8, 14, 10, 92, 3, EDGE, 0.08, 0, 0, DARK)
  hd.rbox(GOLD, 0, 56, -104, 72, 28, 28, 7, BRASS, 0.18, 0, 0, DARK)
  for (const side of [-1, 1]) {
    hd.rbox(SHELL, side * 80, 112, -52, 22, 68, 74, 6, EDGE, 0.06, -side * 0.35, side * 0.12, UNDER)
    hd.cyl(DARK, side * 88, 122, 2, 23, 21, 16, 22, 1)
    hd.torus(EDGE, side * 96, 122, 2, 18.5, 3.6, 22, 8, 1)
    hd.cyl(ACCENT, side * 98, 122, 2, 11.5, 10, 6, 18, 1)
  }
  hd.done()

  // 4) Symmetric Left/Right Mark VII High-Altitude Assemblies
  for (const limb of limbs) {
    const s = limb.s

    // 4a) Torso Breastplate, High-Altitude Collar, Clavicle Flare/Countermeasure Pods & Back Frame
    const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
    })
    // Contoured layered chrome-gold pectoral panel hugging the Titan chest
    const pecRows = []
    for (let r = 0; r <= 4; r++) {
      const v = r / 4
      const y = 278 + v * 198
      const row = []
      for (let c = 0; c <= 4; c++) {
        const u = c / 4
        const x = 76 + u * 136 - v * 10
        const arch = -sin(u * PI * 0.7) * 24 - sin(v * PI) * 20
        const z = -176 + arch + u * u * 72 + (v > 0.7 ? (v - 0.7) * 130 : 0)
        row.push([x, y, z])
      }
      pecRows.push(row)
    }
    tr.surf(GOLD, pecRows, false, false)
    // Multi-tone bronze & silver collarbone accents
    tr.torus(ALLOY, 0, 506, -6, 128, 9.5, 22, 8, 2, 0.18, PI * 0.64)
    tr.rod(BRASS, [74, 466, -162], [174, 496, -108], 9.0, 7.5, 10)
    // Mark VII upper-chest deployable countermeasure/intake pod bays (hinged covers)
    tr.rbox(EDGE, 128, 512, -52, 52, 38, 104, 9, ALLOY, 0.06, 0.1, -0.06, DARK)
    tr.rbox(GOLD, 128, 532, -52, 42, 10, 88, 3, BRASS, 0.06, 0.1, -0.06, DARK)
    tr.cyl(VENT, 128, 512, -104, 17, 13, 12, 16, 0)
    tr.torus(GOLD, 128, 512, -106, 15.5, 3.0, 16, 6, 0)
    // Abdominal bronze/silver oblique paneling
    tr.rod(ALLOY, [120, 294, -152], [108, 156, -142], 6.5, 5.5, 8)
    for (let i = 0; i < 2; i++) {
      tr.rbox(i ? BRASS : GOLD, 56, 212 - i * 48, -160 + i * 5, 86, 24, 24, 5, EDGE, 0.06, -0.16, 0.06, UNDER)
    }
    // Silver heat-sink dorsal bridge between the Mark VII jet pods
    tr.rbox(ALLOY, 44, 408, 176, 48, 210, 42, 8, EDGE, -0.04, 0, 0, DARK)
    tr.done()

    // Mark VII Twin Vertical High-Altitude Dorsal Booster Pods (replaces old floating discs!)
    const pod = makeBuilder(kit, spine, s, [118, 412, 198], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 412, 198], st.assembly, 1.18, 0.14, 0.08, 0.28)
      m.rotation.x = 0.12 + 0.24 * k.glide
    })
    pod.lathe(SHELL, 0, 0, 24, [
      [-158, 60, DARK], [-134, 46, EDGE], [-116, 56, GOLD], [-70, 66, SHELL],
      [0, 72, GOLD], [72, 68, SHELL], [116, 56, BRASS], [136, 42, ALLOY]
    ], 24, 2, false, true)
    pod.torus(GOLD, 0, 108, 24, 62, 7.5, 24, 8, 2)
    pod.torus(EDGE, 0, 32, 24, 72, 6.5, 24, 8, 2)
    pod.torus(BRASS, 0, -48, 24, 68, 6.5, 24, 8, 2)
    pod.torus(ALLOY, 0, -122, 24, 52, 6.5, 24, 8, 2)
    pod.cyl(LIGHT, 0, -160, 24, 38, 30, 10, 20, 2)
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4
      pod.rod(EDGE, [cos(a) * 67, -56, 24 + sin(a) * 67], [cos(a) * 71, 60, 24 + sin(a) * 71], 4.8, 3.8, 6)
    }
    pod.done()

    // Deployable upper & lower back air flaps (signature MMS586 / Mark VII feature!)
    const flapUp = makeBuilder(kit, spine, s, [118, 448, 206], (m, side, k, st) => {
      assemblyOffset(m, side, [118, 448, 206], st.assembly, 1.15, 0.14, 0.08, 0.24)
      const open = st.statue ? 0.16 : st.showcase ? 0.28 : (k.glide * 0.42 + k.brake * 0.65)
      m.rotation.set(-0.2 - open * 0.48, -side * (0.22 + open * 0.18), side * (-0.1 - open * 0.34))
    })
    flapUp.rbox(GOLD, 42, 74, 24, 92, 182, 22, 6, EDGE, 0, 0, -0.24, DARK)
    flapUp.rbox(ALLOY, 52, 86, 36, 52, 120, 10, 3, BRASS, 0, 0, -0.24, DARK)
    flapUp.rbox(ACCENT, 28, 46, 36, 18, 86, 8, 2, GOLD, 0, 0, -0.24, DARK)
    flapUp.done()

    const flapLo = makeBuilder(kit, spine, s, [104, 256, 192], (m, side, k, st) => {
      assemblyOffset(m, side, [104, 256, 192], st.assembly, 1.15, 0.12, 0.06, 0.22)
      const open = st.statue ? 0.1 : (k.glide * 0.35 + k.brake * 0.5)
      m.rotation.set(0.16 + open * 0.38, -side * (0.2 + open * 0.15), side * (-0.08 - open * 0.22))
    })
    flapLo.rbox(EDGE, 30, -34, 16, 66, 106, 18, 5, GOLD, 0, 0, -0.18, DARK)
    flapLo.rbox(BRASS, 32, -34, 26, 32, 62, 8, 2, ALLOY, 0, 0, -0.18, DARK)
    flapLo.done()

    // 4b) Mark VII Shoulder Pauldron + Hinged Micro-Missile Bay Pod
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.42)
      m.position.y += k.hit * 0.016
      m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
    })
    const shRows = []
    const shSpecs = [
      [38, 104, 70, 16],
      [82, 66, 100, 22],
      [112, 2, 110, 26],
      [104, -52, 92, 22],
      [88, -88, 62, 16]
    ]
    for (const [cx, cy, hz, tx] of shSpecs) {
      const row = []
      for (let ci = 0; ci < 14; ci++) {
        const a = ci * TAU / 14
        const z = sin(a) * hz
        const arch = -Math.pow(abs(z) / max(1, hz), 1.6) * 22
        row.push([cx + cos(a) * tx + arch, cy + (cos(a) > 0 ? 5 : 0), z])
      }
      shRows.push(row)
    }
    sh.surf(GOLD, shRows, true, true)
    // Mark VII hinged shoulder missile pod bay (3 silver/bronze micro-missile tips)
    sh.rbox(EDGE, 88, 62, 0, 48, 42, 108, 8, ALLOY, 0, 0, -0.14, DARK)
    sh.rbox(GOLD, 90, 84, 8, 42, 10, 88, 3, BRASS, 0, 0, -0.26, DARK)
    for (let i = 0; i < 3; i++) {
      sh.cyl(BRASS, 88, 68, -28 + i * 28, 9.0, 5.8, 22, 12, 0)
      sh.cyl(DARK, 88, 68, -14 + i * 28, 10.5, 10.5, 8, 12, 0)
    }
    sh.torus(BRASS, 104, -18, 0, 54, 7.0, 22, 8, 1)
    sh.cyl(ALLOY, 106, -18, 0, 32, 28, 12, 16, 1)
    sh.done()

    // 4c) Multi-tone Bronze Bicep & Mark VII Forearm Micro-Missile / Laser Gauntlet
    const ar = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ar.lathe(ACCENT, 8, -162, 0, [
      [-84, 58, BRASS], [-34, 68, ACCENT], [30, 70, ACCENT], [74, 64, GOLD]
    ], 22, 2, false, false)
    ar.torus(EDGE, 8, -110, 0, 68, 6.0, 20, 8, 2)
    ar.done()

    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
      m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
    })
    el.lathe(SHELL, 6, 0, 0, [
      [-108, 56, ALLOY], [-76, 66, SHELL], [-12, 74, GOLD], [64, 72, SHELL], [104, 62, UNDER]
    ], 22, 2, false, false)
    // Pop-out Mark VII forearm micro-missile bay + silver laser-emitter shroud
    el.rbox(EDGE, 82, 4, 0, 24, 152, 62, 6, ALLOY, 0, 0, 0.06, DARK)
    el.rbox(GOLD, 94, 4, -14, 12, 124, 24, 3, BRASS, 0, 0, 0.06, DARK)
    for (let i = 0; i < 3; i++) {
      el.cyl(BRASS, 94, 36 - i * 32, 16, 6.5, 4.5, 16, 10, 2)
    }
    el.cyl(LIGHT, 94, -42, -14, 5.5, 5.5, 6, 12, 1)
    el.torus(EDGE, 6, -92, 0, 58, 5.5, 22, 8, 2)
    el.done()

    // 4d) High-Altitude Thighs with Deployable Air Flaps, Knee Caps, Calf Flaps & Boots
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    const thRows = []
    const thSpecs = [
      [146, 86, 88, 0],
      [62, 96, 96, -8],
      [-48, 90, 90, -6],
      [-146, 80, 80, 0]
    ]
    for (const [y, rx, rz, zOff] of thSpecs) {
      const row = []
      for (let ci = 0; ci < 18; ci++) {
        const a = ci * TAU / 18
        row.push([14 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      thRows.push(row)
    }
    th.surf(SHELL, thRows, true, false)
    th.rbox(GOLD, 16, 22, -96, 64, 174, 22, 6, EDGE, 0.04, 0, 0, UNDER)
    th.done()

    // Deployable MMS586 / Mark VII outer thigh aerodynamic flaps
    const thFlap = makeBuilder(kit, limb.thigh, s, [108, -196, 14], (m, side, k, st) => {
      assemblyOffset(m, side, [108, -196, 14], st.assembly, 0.72, 0.14, -0.06, 0.08)
      const open = st.statue ? 0.08 : (k.glide * 0.25 + k.brake * 0.55)
      m.rotation.set(0.06, -side * (0.12 + open * 0.35), side * (0.04 + open * 0.3))
    })
    thFlap.rbox(ACCENT, 12, 0, 0, 18, 162, 68, 5, GOLD, 0, 0, 0, DARK)
    thFlap.rbox(EDGE, 21, 0, 0, 8, 114, 34, 2, ALLOY, 0, 0, 0, DARK)
    thFlap.done()

    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
      m.rotation.x = -0.05 * k.glide
    })
    kn.rbox(GOLD, 14, 148, -90, 86, 86, 40, 11, EDGE, -0.12, 0, 0, DARK)
    kn.rbox(ALLOY, 14, 152, -108, 48, 46, 16, 5, BRASS, -0.14, 0, 0, DARK)
    kn.rbox(GOLD, 14, 0, -88, 50, 174, 24, 6, BRASS, -0.04, 0, 0, UNDER)
    kn.rod(EDGE, [88, 92, -18], [86, -124, -14], 7.0, 6.0, 10)
    kn.torus(ALLOY, 14, -138, 0, 68, 7.0, 22, 8, 2)
    kn.done()

    // Articulated MMS586 / Mark VII rear calf air-brake flap
    const calfFlap = makeBuilder(kit, limb.knee, s, [14, -168, 86], (m, side, k, st) => {
      assemblyOffset(m, side, [14, -168, 86], st.assembly, 0.56, 0.08, -0.1, 0.16)
      const open = st.statue ? 0.06 : (k.glide * 0.2 + k.brake * 0.52)
      m.rotation.x = 0.08 + open * 0.48
    })
    calfFlap.rbox(EDGE, 0, -24, 10, 62, 134, 18, 5, GOLD, 0, 0, 0, DARK)
    calfFlap.rbox(BRASS, 0, -24, 20, 34, 88, 8, 2, ALLOY, 0, 0, 0, DARK)
    calfFlap.done()

    const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.rbox(GOLD, 10, 2, -72, 94, 52, 118, 12, BRASS, 0.16, 0, 0, UNDER)
    bt.rbox(EDGE, 10, -24, -152, 102, 42, 82, 10, ALLOY, 0.14, 0, 0, DARK)
    bt.cyl(GOLD, 84, -4, 12, 22, 20, 16, 18, 1)
    bt.rbox(ACCENT, 10, -14, 82, 78, 42, 56, 9, EDGE, -0.1, 0, 0, DARK)
    bt.done()
  }

  return kit.modules
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 17,
  slug: "mark-xxi-midas",
  title: "Mark XXI · Midas",
  spec: "High-Altitude · Gold",
  mark: "MK 21",
  codename: "Midas",
  film: "Iron Man 3",
  group: "orbital",
  cruise: 44,
  boost: 146,
  damage: 1.07,
  charge: 0.148,
  jet: [1.02, 1.39, 1.29],
  scale: 1,
  throttle: 4.3,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1,
  guard: 0.2,
  tip: "Enriched gold-titanium anti-icing alloy for extreme high-altitude flight. Mark VII missile and laser payload.",
  underwater: false,
  waterLimit: 45,
  finish: [0x161412, 0x2f2b27, 0xd9a838, 0xd2d6dc, 0xc48b48, 0x7d581c, 0x0e0c0a, 0xffe07d, 0xfff9dd, 0xb57b2a, 0xf4d678, 0x9fa3aa],
  zonePalette: [[0xaa7b26, 1], 0, [0xe9c968, 1], [0xc99630, 1], [0xb98532, 2], [0xecd074, 1], [0x8e9299, 1], [0xa87826, 1], 0, [0xc48e2c, 1], 0, [0xebd076, 1]],
  loadout: {
    "flight": "orbital",
    "lmb": "Gold Repulsor",
    "rmb": "Cutting Laser",
    "s1": "Altitude Unibeam",
    "s2": "Micro-Missiles",
    "s3": null,
    "s4": "Laser Sweep",
    "s5": null,
    "q": "Repulsor Slam",
    "x": null,
    "lmbMode": "repulsor",
    "rmbMode": "laser",
    "s1Mult": 1.2,
    "s2Count": 6,
    "qRadius": 17
  },
  signature: {
    name: "Solar Corona Flare",
    kind: "solar_flare",
    cooldown: 11,
    duration: 1.1,
    color: 0xffd248,
    desc: "High-altitude gold alloy unleashes a blinding plasma corona."
  },
  build(bones, kit) {
    return buildMidas(bones, kit)
  }
}
