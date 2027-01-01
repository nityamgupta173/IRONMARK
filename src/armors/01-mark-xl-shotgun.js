import {
  makeBuilder, assemblyOffset, buildArcReactor,
  cos, sin, PI,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Mark XL · Shotgun (Iron Man 3 · Mach 5+ Hyper-Velocity Traveling Suit)
// Perfected successor to Mark XIX Tiger: dark slate blue-grey & machined silver-chrome
// lifting-body plating, chamfered rectangular Arc Reactor, collarbone Mach 5 ram-air intakes,
// razor-thin forearm aero-cutter blades, and twin swept delta supersonic wings & ramjets.
export default {
  index: 1,
  slug: "mark-xl-shotgun",
  title: "Mark XL · Shotgun",
  spec: "Hypervelocity · Mach 5",
  mark: "MK 40",
  codename: "Shotgun",
  film: "Iron Man 3",
  group: "flight",
  cruise: 50,
  boost: 178,
  damage: 0.83,
  charge: 0.19,
  jet: [0.75, 1.48, 1.72],
  scale: 1,
  throttle: 6.4,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1,
  guard: 0.18,
  tip: "Mach 5+ hypervelocity frame: top cruise & boost speed. Coast above 115 km/h to recharge faster.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x0c1018, // 0 RUBBER  - dark charcoal-navy undersuit
    0x232a34, // 1 DARK    - gunmetal titanium chassis
    0x344254, // 2 SHELL   - metallic slate blue-grey plating
    0xb8c4d2, // 3 EDGE    - machined silver-chrome trim & bevels
    0xd4dde8, // 4 ACCENT  - bright aerospace silver panels
    0x1b232e, // 5 UNDER   - deep slate inner return
    0x080c12, // 6 VENT    - black Mach ram-intake louvers
    0x46d8ff, // 7 LIGHT   - icy cyan-blue drive glow (UNCHANGED)
    0xd8f8ff, // 8 CORE    - white-cyan reactor core
    0x7e8d9e, // 9 BRASS   - brushed titanium collar hardware
    0xd2dce6, // 10 GOLD   - bright satin silver-chrome highlight
    0x506074  // 11 ALLOY  - satin blue-steel alloy
  ],
  // Zones: 0=spine/abs, 1=chest, 2=guard, 3=thigh, 4=arm, 5=head, 6=back flaps,
  //        7=hip/belt, 8=wrist/hand, 9=boot, 10=elbow/forearm, 11=knee/shin
  zonePalette: [
    0,             // 0 back/abs slate blue-grey
    [0xbcc6d2, 1], // 1 chest machined silver
    [0xbcc6d2, 2], // 2 pauldrons silver
    0,             // 3 thighs slate blue-grey
    0,             // 4 upper arms slate blue-grey
    0,             // 5 helmet slate blue-grey (silver brow/mask sculpted)
    0,             // 6 dorsal flaps slate blue-grey
    0,             // 7 hip/waist slate blue-grey
    0,             // 8 wrists/hands slate blue-grey
    0,             // 9 boots slate blue-grey
    [0xbcc6d2, 1], // 10 forearms machined silver
    [0xbcc6d2, 1]  // 11 shins machined silver
  ],
  loadout: {
    flight: "hyper",
    lmb: "Sonic Repulsor",
    rmb: null,
    s1: "Aero Unibeam",
    s2: null,
    s3: null,
    s4: "Mach Blade Sweep",
    s5: null,
    q: "Sonic Boom",
    x: null,
    lmbMode: "repulsor",
    rmbMode: null,
    s1Mult: 1,
    s2Count: 0,
    qRadius: 18,
    flameMult: 0
  },
  signature: {
    name: "Mach-5 Sonic Cleave",
    kind: "sonic_dash",
    cooldown: 9,
    duration: 0.9,
    color: 0xffd068,
    desc: "Hypervelocity forward surge blasting dual sonic shock-cones."
  },
  build(bones, kit) {
    const { head, spine, limbs } = bones

    // Canonical Mark XL rectangular/slit Arc Reactor (Hot Toys MMS309 chest node)
    buildArcReactor(kit, spine, 'slit')

    // Lifting-body center spine stabilizer fairing & interlocking Mach vertebral keel (built once)
    const sp = makeBuilder(kit, spine, 1, [0, 400, 178], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 400, 178], st.assembly, 1.18, 0, 0.08, 0.24)
    })
    const spineRows = [
      [[-32, 134, -14], [-14, 142, 18], [14, 142, 18], [32, 134, -14]],
      [[-46,  64, -12], [-18,  70, 38], [18,  70, 38], [46,  64, -12]],
      [[-40, -34, -10], [-16, -30, 32], [16, -30, 32], [40, -34, -10]],
      [[-28,-122, -10], [-12,-118, 16], [12,-118, 16], [28,-122, -10]]
    ]
    sp.surf(SHELL, spineRows, false, false)
    for (let i = 0; i < 4; i++) {
      sp.rbox(ACCENT, 0, 86 - i * 50, 26 - i * 2, 22, 34, 14, 4, EDGE, -0.08, 0, 0, DARK)
    }
    sp.rbox(LIGHT, 0, 118, 22, 10, 22, 6, 1, CORE, -0.06, 0, 0, LIGHT)
    sp.done()

    for (const limb of limbs) {
      const s = limb.s
      const { guard, arm, elbow, thigh, knee, boot } = limb

      // ── HELMET: sleek interceptor slate dome, silver swept faceplate & splitter fin ──
      const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
      })
      // Narrow silver-trimmed faceplate brow & swept cheek air-splitters
      hd.rbox(EDGE, 30, 196, -88, 54, 18, 60, 5, GOLD, 0.34, -0.26, -0.16, DARK)
      hd.rbox(ACCENT, 66, 144, -68, 22, 48, 66, 5, EDGE, 0.14, -0.44, -0.08, DARK)
      hd.rbox(EDGE, 24, 58, -104, 52, 20, 26, 4, ALLOY, 0.24, -0.18, 0.06, DARK)
      // Flush swept dorsal Mach splitter fin running into neck fairing
      hd.rbox(SHELL, 0, 228, 22, 16, 18, 134, 4, EDGE, -0.07, 0, 0, DARK)
      hd.rbox(ACCENT, 0, 237, 26, 6, 6, 108, 2, EDGE, -0.07, 0, 0, DARK)
      // Low-drag swept ear intake hub
      hd.lathe(DARK, 94, 122, 4, [[-8, 22, EDGE], [2, 19, SHELL], [14, 13, DARK]], 16, 1, false, true)
      hd.torus(ACCENT, 105, 122, 4, 15, 2.5, 16, 6, 1)
      hd.polyDisc(LIGHT, 108, 122, 4, 5.5, 10, 0)
      hd.done()

      // ── TORSO: large collarbone ram-air intakes flanking rectangular RT & oblique louvers ──
      const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      })
      // Signature Mark XL large recessed collarbone Mach 5 air intake scoops
      tr.rbox(EDGE, 114, 466, -138, 68, 42, 46, 8, GOLD, -0.22, -0.34, -0.18, DARK)
      tr.rbox(VENT, 116, 466, -156, 48, 24, 18, 3, DARK, -0.22, -0.34, -0.18, RUBBER)
      tr.rod(ACCENT, [116, 474, -162], [116, 458, -162], 2.5, 2.5, 6)
      // Sleek chest bevel rails framing the rectangular Arc Reactor
      tr.rod(BRASS, [68, 424, -172], [144, 378, -152], 6.5, 5, 8)
      tr.rod(EDGE, [72, 344, -178], [132, 318, -148], 5, 4, 8)
      // Aerodynamic oblique cooling louver strakes along ribs
      for (let i = 0; i < 3; i++) {
        const y0 = 282 - i * 32
        tr.rbox(i === 1 ? EDGE : SHELL, 90, y0, -148 + i * 6, 80, 14, 22, 3, ALLOY, 0.06, -0.32, 0.16, DARK)
        tr.rbox(VENT, 96, y0 - 8, -146 + i * 6, 62, 6, 12, 1, DARK, 0.06, -0.32, 0.16, RUBBER)
      }
      // Sculpted neck collar fairing ring & sleek waist aero belt
      tr.torus(DARK, 0, 506, -4, 124, 10.5, 22, 8, 2, 0.12, PI * 0.72)
      tr.torus(EDGE, 0, 514, -4, 122, 4.5, 20, 6, 2, 0.18, PI * 0.6)
      tr.rbox(EDGE, 88, 122, -142, 76, 16, 22, 4, ALLOY, 0.1, -0.34, 0.16, DARK)
      tr.done()

      // ── PAULDRON: razor-thin swept interceptor shoulder blade (no balloons!) ──
      const sh = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.44)
        m.position.y += k.hit * 0.016
        m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
      })
      const pRows = [
        [[46, 84, -64], [82, 88, -12], [86, 82, 42], [54, 72, 70]],
        [[92, 42, -78], [122, 46, -12], [124, 38, 48], [92, 28, 82]],
        [[110, -14, -66], [130, -10, -6], [128, -16, 44], [98, -22, 70]],
        [[94, -56, -44], [110, -54, -2], [108, -56, 32], [88, -52, 48]]
      ]
      sh.surf(EDGE, pRows, false, true)
      // Sharp swept metallic fin along outer-upper leading edge
      sh.rbox(ACCENT, 114, 46, 4, 18, 48, 118, 4, GOLD, -0.1, 0, -0.46, DARK)
      sh.rbox(SHELL, 126, 2, 16, 16, 72, 48, 4, EDGE, -0.12, 0.16, -0.12, DARK)
      // Rear micro exhaust slot
      sh.rbox(VENT, 96, -12, 62, 24, 28, 12, 2, DARK, 0, 0.28, 0, RUBBER)
      sh.done()

      // ── UPPER ARM: low-drag slate sleeve + silver lateral aero strake ──
      const ba = makeBuilder(kit, arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
      })
      ba.rbox(EDGE, 76, -148, -4, 18, 122, 50, 4, ALLOY, 0, 0, 0.06, DARK)
      ba.torus(DARK, 4, -274, 0, 62, 5, 18, 6, 2)
      ba.lathe(DARK, 76, -318, 0, [[-8, 22, EDGE], [8, 18, SHELL]], 14, 1, false, true)
      ba.done()

      // ── FOREARM: streamlined silver gauntlet + razor-thin aero-cutter vane & micro-jet ──
      const el = makeBuilder(kit, elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
        m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
      })
      const gRows = [
        [[64, 90, -32], [84, 88, 0], [66, 84, 34]],
        [[78, 12, -38], [100, 10, 0], [82, 8, 38]],
        [[64, -76, -28], [82, -78, 0], [68, -76, 28]]
      ]
      el.surf(EDGE, gRows, false, true)
      // Razor-thin retractable cutting aero-panel curving cleanly off outer forearm
      const vane = [
        [[92, 72, -16], [108, 72, 0], [92, 72, 16]],
        [[96, -18, -18], [116, -20, 0], [96, -18, 18]],
        [[90, -126, -10], [104, -132, 0], [90, -126, 10]]
      ]
      el.surf(GOLD, vane, false, true)
      el.surf(DARK, vane.map(row => row.map(([x, y, z]) => [x - 6, y, z])), false, false)
      // Flush rear attitude-control jet pod
      el.lathe(DARK, 78, 14, 26, [[-68, 12, BRASS], [-44, 17, DARK], [42, 14, DARK], [66, 9, EDGE]], 16, 2, true, true)
      el.cyl(LIGHT, 78, -56, 26, 9, 7, 7, 14, 2)
      el.torus(ACCENT, 4, -84, 0, 68, 5.5, 20, 6, 2)
      el.done()

      // ── THIGH: lean blue-slate armor with silver speed panel & low-profile hinge ──
      const th = makeBuilder(kit, thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.1, -0.05, 0.08)
      })
      th.rbox(EDGE, 88, 22, -4, 20, 178, 54, 5, ALLOY, 0, 0, 0.04, DARK)
      th.rod(ACCENT, [98, 102, -12], [92, -62, -12], 3.5, 2.8, 6)
      th.lathe(DARK, 86, -182, 0, [[-8, 27, EDGE], [8, 23, SHELL]], 16, 1, false, true)
      th.done()

      // ── SHIN / CALF: tall silver aero greave + angled knee intake & calf ram-stabilizer ──
      const kn = makeBuilder(kit, knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
        m.rotation.x = -0.05 * k.glide
      })
      // Angled Mach knee guard with dark intake recess
      kn.rbox(EDGE, 0, 154, -74, 80, 64, 30, 8, GOLD, -0.16, 0, 0, DARK)
      kn.rbox(VENT, 0, 148, -90, 44, 18, 10, 2, DARK, -0.16, 0, 0, RUBBER)
      // Tall swept outer shin aero fairing
      const sRows = [
        [[62, 108, -32], [86, 104, 12], [62, 96, 48]],
        [[68,  14, -36], [94,  10, 16], [68,  4, 52]],
        [[58, -96, -28], [82, -100, 14], [58,-96, 42]]
      ]
      kn.surf(EDGE, sRows, false, true)
      kn.rbox(SHELL, 88, 6, 44, 16, 128, 36, 4, ACCENT, 0.04, 0, 0, DARK)
      kn.cyl(LIGHT, 88, -62, 46, 10, 8, 8, 12, 2)
      kn.torus(ACCENT, 4, -162, 0, 62, 5.5, 20, 6, 2)
      kn.done()

      // ── BOOT: low-drag interceptor heel flap & tapered toe cone ──
      const bt = makeBuilder(kit, boot, s, [0, -28, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
        m.rotation.x = 0.08 * k.glide
      })
      bt.rbox(EDGE, 0, -14, -104, 76, 26, 56, 7, GOLD, 0.22, 0, 0, DARK)
      bt.rbox(ACCENT, 54, -8, -10, 14, 24, 98, 4, EDGE, 0.04, -0.08, 0, DARK)
      bt.rbox(SHELL, 0, -6, 86, 68, 34, 42, 6, EDGE, -0.24, 0, 0, DARK)
      bt.lathe(DARK, 62, -4, 4, [[-8, 20, EDGE], [8, 16, SHELL]], 14, 1, false, true)
      bt.done()

      // ── DORSAL PACK: twin supersonic ramjet pods + wide swept delta Mach 5 wing ──
      const pod = makeBuilder(kit, spine, s, [110, 364, 200], (m, side, k, st) => {
        assemblyOffset(m, side, [110, 364, 200], st.assembly, 1.18, 0.14, 0.08, 0.26)
        m.rotation.set(0.1 + 0.26 * k.glide + 0.14 * k.boost, -side * 0.05, side * -0.04)
      })
      // Tapered inlet-cone Mach 5 ramjet housing
      pod.lathe(SHELL, 0, 4, 18, [
        [-138, 30, DARK], [-116, 44, EDGE], [-84, 52, DARK],
        [-16, 58, SHELL], [68, 52, SHELL], [116, 36, EDGE], [142, 18, BRASS]
      ], 22, 2, false, true)
      pod.torus(EDGE, 0, 82, 18, 47, 5.5, 20, 6, 2)
      pod.torus(DARK, 0, -14, 18, 58, 5.5, 20, 6, 2)
      pod.torus(ACCENT, 0, -110, 18, 43, 5.5, 20, 6, 2)
      pod.cyl(LIGHT, 0, -142, 18, 26, 21, 10, 18, 2)
      pod.done()

      // Wide sleek single-piece swept delta wing per side (distinct from Tiger's dual blades!)
      const wing = makeBuilder(kit, spine, s, [104, 404, 198], (m, side, k, st) => {
        assemblyOffset(m, side, [104, 404, 198], st.assembly, 1.16, 0.14, 0.08, 0.26)
        m.rotation.set(-0.24 * k.glide + 0.2 * k.boost, -side * (0.62 - 0.22 * k.glide), side * (-0.32 - 0.38 * k.glide))
      })
      const wFront = [[-28, -56, 0], [92, -88, 10], [238, -28, 6], [326, 86, 0]]
      const wBack  = [[-24, 128, 2], [96, 146, 12], [248, 134, 8], [326, 114, 0]]
      wing.surf(SHELL, [wFront, wBack], false, false)
      wing.surf(DARK, [wFront.map(([x, y, z]) => [x, y, z - 18]), wBack.map(([x, y, z]) => [x, y, z - 16])], false, true)
      // Machined silver leading-edge wing spar & flap split line
      wing.rod(GOLD, [6, 132, 12], [322, 114, 6], 7, 4.5, 8)
      wing.rbox(EDGE, 144, 18, 10, 184, 16, 6, 2, ALLOY, 0, 0, 0.22, DARK)
      // Icy cyan vector glow slot along trailing chord
      wing.rbox(LIGHT, 152, 58, 12, 196, 10, 5, 1, CORE, 0, 0, 0.16, LIGHT)
      wing.done()
    }

    return kit.modules
  }
}
