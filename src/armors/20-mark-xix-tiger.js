import {
  makeBuilder, assemblyOffset, buildArcReactor,
  cos, sin, PI, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Mark XIX · Tiger (Iron Man 3 · Prototype High-Velocity Suit)
// Predecessor to Mark XL Shotgun: crimson/silver plates with gold speed highlights,
// Mark X-inspired chest with circular Arc Reactor, leg micro-missiles, dorsal air-brakes,
// and external CometTurbine calf pods (preserves userData.attachment23 = 'CometTurbine').
export default {
  index: 20,
  slug: "mark-xix-tiger",
  title: "Mark XIX · Tiger",
  spec: "High-Velocity · Prototype",
  mark: "MK 19",
  codename: "Tiger",
  film: "Iron Man 3",
  group: "flight",
  cruise: 44,
  boost: 174,
  damage: 0.79,
  charge: 0.247,
  jet: [0.67, 1.78, 2.38],
  scale: 1,
  throttle: 7.8,
  run: 5.4,
  sprint: 9.45,
  carry: 0,
  gauntlet: 1,
  guard: 0.18,
  tip: "Prototype high-velocity frame: reaches full thrust faster. Ground sprint speed is 25% lower.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x0e0b0d, // 0 RUBBER  - dark matte joint undersuit
    0x2a2c33, // 1 DARK    - titanium gunmetal chassis
    0xad141c, // 2 SHELL   - hot-rod metallic crimson
    0xcfd6df, // 3 EDGE    - aerospace silver plating & bevels
    0xdca63c, // 4 ACCENT  - anodized gold speed highlights
    0x521016, // 5 UNDER   - deep crimson inner return
    0x090708, // 6 VENT    - black intake louvers
    0xff9a38, // 7 LIGHT   - amber-orange drive glow (UNCHANGED)
    0xffe8c2, // 8 CORE    - hot amber-white reactor core
    0xc49236, // 9 BRASS   - brushed bronze-gold hardware
    0xebc058, // 10 GOLD   - bright gold brow/stripe/knee caps
    0x7c8490  // 11 ALLOY  - satin silver-steel alloy
  ],
  // Zones: 0=spine/abs, 1=chest, 2=guard, 3=thigh, 4=arm, 5=head, 6=back flaps,
  //        7=hip/belt, 8=wrist/hand, 9=boot, 10=elbow/forearm, 11=knee/shin
  zonePalette: [
    [0xc8d0d8, 1], // 0 back/abs silver
    0,             // 1 chest crimson
    0,             // 2 pauldrons crimson (gold blade trim sculpted)
    [0xcbd3dc, 2], // 3 thighs silver
    [0xcbd3dc, 2], // 4 upper arms silver
    0,             // 5 helmet crimson (gold brow/mask sculpted)
    [0xcbd3dc, 1], // 6 dorsal flaps silver
    [0xcbd3dc, 1], // 7 hip/waist silver
    0,             // 8 wrists/hands crimson
    [0xcbd3dc, 1], // 9 boots silver
    0,             // 10 forearms crimson
    0              // 11 shins crimson (gold knee guard sculpted)
  ],
  loadout: {
    flight: "hyper",
    lmb: "Mach Repulsor",
    rmb: null,
    s1: "Hyper Unibeam",
    s2: "Leg Micro-Missiles",
    s3: "Afterburn Flares",
    s4: null,
    s5: null,
    q: "Sonic Boom",
    x: null,
    lmbMode: "repulsor",
    rmbMode: null,
    s1Mult: 1,
    s2Count: 6,
    qRadius: 15,
    flameMult: 0.9
  },
  signature: {
    name: "Afterburn Flare Dash",
    kind: "flare_dash",
    cooldown: 9,
    duration: 0.9,
    color: 0xff9a38,
    desc: "Fires Comet calf turbines into a dash dropping 6 IR decoy flares."
  },
  build(bones, kit) {
    const { head, spine, limbs } = bones

    // Canonical Mark XIX circular Arc Reactor Mark II (Mark X-derived chest frame)
    buildArcReactor(kit, spine, 'circle')

    // Center dorsal spine aero-ridge & flare countermeasure dispenser (built once)
    const sp = makeBuilder(kit, spine, 1, [0, 396, 178], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 396, 178], st.assembly, 1.18, 0, 0.08, 0.24)
    })
    // Tapered jet spine keel fairing
    const keelRows = [
      [[-28, 128, -14], [-14, 134, 14], [14, 134, 14], [28, 128, -14]],
      [[-42,  66, -12], [-18,  72, 34], [18,  72, 34], [42,  66, -12]],
      [[-38, -28, -10], [-16, -24, 30], [16, -24, 30], [38, -28, -10]],
      [[-28,-112, -10], [-12,-108, 16], [12,-108, 16], [28,-112, -10]]
    ]
    sp.surf(EDGE, keelRows, false, false)
    sp.rbox(GOLD, 0, 48, 28, 18, 128, 16, 4, BRASS, -0.06, 0, 0, DARK)
    // Lower dorsal IR flare dispenser bank (6 recessed brass tubes)
    sp.rbox(DARK, 0, -138, 8, 92, 38, 34, 6, EDGE, 0.08, 0, 0, RUBBER)
    for (let i = -2; i <= 2; i++) {
      sp.lathe(BRASS, i * 16, -156, 14, [[-8, 5.2, DARK], [6, 4.8, BRASS]], 10, 2, true, false)
      sp.polyDisc(VENT, i * 16, -163, 14, 3.6, 8)
    }
    sp.done()

    for (const limb of limbs) {
      const s = limb.s
      const { guard, arm, elbow, thigh, knee, boot } = limb

      // ── HELMET: aerodynamic crimson shell, gold brow/cheek mask, silver chin & fin ──
      const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
      })
      // Swept gold forehead brow wing sweeping down along cheek ridge
      hd.rbox(GOLD, 28, 198, -88, 58, 22, 64, 6, BRASS, 0.34, -0.26, -0.18, DARK)
      hd.rbox(GOLD, 64, 152, -74, 24, 52, 64, 5, BRASS, 0.16, -0.44, -0.1, DARK)
      // Silver aerodynamic chin bar plate
      hd.rbox(EDGE, 30, 56, -104, 58, 18, 26, 4, ALLOY, 0.24, -0.18, 0.08, DARK)
      // Swept supersonic dorsal crown crest fin (thin keel tapering aft)
      hd.rbox(SHELL, 0, 228, 24, 18, 18, 128, 5, EDGE, -0.08, 0, 0, DARK)
      hd.rbox(GOLD, 0, 237, 26, 7, 6, 102, 2, BRASS, -0.08, 0, 0, DARK)
      // Machined jet ear turbine hub with recessed rim
      hd.lathe(DARK, 96, 122, 4, [[-8, 24, EDGE], [0, 22, DARK], [12, 17, EDGE], [16, 12, DARK]], 18, 1, false, true)
      hd.torus(GOLD, 108, 122, 4, 16, 2.8, 18, 6, 1)
      hd.polyDisc(LIGHT, 111, 122, 4, 6.5, 10, 0)
      // Subtle cheek intake louver stripe
      hd.rbox(VENT, 82, 92, -52, 14, 10, 38, 2, DARK, 0.08, -0.35, 0, RUBBER)
      hd.done()

      // ── TORSO: Mark X-inspired collar yoke, tiger oblique chevrons & silver belt trim ──
      const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      })
      // Forward-swept gold/silver clavicle strakes framing the circular Arc Reactor
      tr.rod(GOLD, [68, 466, -158], [162, 502, -96], 8.5, 6, 10)
      tr.rod(EDGE, [74, 482, -148], [156, 514, -84], 5.5, 4.5, 8)
      // Sharp crimson chest accent lip & velocity intake vane
      tr.rbox(EDGE, 124, 434, -148, 62, 16, 24, 4, ALLOY, -0.18, -0.44, 0.24, DARK)
      tr.rbox(VENT, 130, 418, -148, 52, 10, 16, 2, DARK, -0.18, -0.44, 0.24, RUBBER)
      // Layered "Tiger" speed chevrons hugging the oblique ribcage
      for (let i = 0; i < 3; i++) {
        const y0 = 286 - i * 34
        const z0 = -156 + i * 7
        tr.rod(i === 1 ? GOLD : EDGE, [64 + i * 6, y0, z0], [140 - i * 4, y0 + 28, -118 + i * 6], 5.8, 4.2, 8)
      }
      // Reinforced silver/gunmetal neck collar half-ring
      tr.torus(DARK, 0, 506, -4, 124, 10.5, 22, 8, 2, 0.12, PI * 0.72)
      tr.torus(GOLD, 0, 514, -4, 122, 4.5, 20, 6, 2, 0.18, PI * 0.6)
      // Crisp lower waist aero belt link
      tr.rbox(EDGE, 88, 122, -144, 78, 18, 24, 4, ALLOY, 0.1, -0.34, 0.16, DARK)
      tr.done()

      // ── PAULDRON: swept delta aerodynamic shoulder fairing (no balloon!) ──
      const sh = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.42)
        m.position.y += k.hit * 0.016
        m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
      })
      // Curved aero shield wrapping cleanly over deltoid
      const pRows = [
        [[46, 86, -54], [78, 88, -12], [82, 84, 34], [52, 76, 62]],
        [[92, 44, -76], [118, 46, -14], [118, 40, 42], [88, 32, 76]],
        [[112, -14, -68], [130, -12, -10], [126, -16, 40], [98, -22, 68]],
        [[98, -58, -46], [112, -56, -4], [108, -56, 30], [88, -54, 48]]
      ]
      sh.surf(SHELL, pRows, false, true)
      // Silver inner collar lip & swept gold leading-edge tiger stripe
      sh.rbox(EDGE, 78, 72, 2, 28, 16, 108, 4, ALLOY, 0, 0, -0.48, DARK)
      sh.rbox(GOLD, 120, 12, -26, 16, 78, 44, 4, BRASS, 0.14, -0.26, -0.18, DARK)
      sh.rbox(EDGE, 122, -6, 14, 14, 62, 34, 3, ALLOY, -0.1, 0.22, -0.14, DARK)
      // Machined rear micro-stabilizer vent
      sh.lathe(DARK, 94, -18, 56, [[-10, 15, EDGE], [8, 11, DARK]], 14, 0, false, true)
      sh.torus(BRASS, 94, -18, 62, 11, 2.2, 12, 6, 0)
      sh.done()

      // ── UPPER ARM: silver sleeve brace & recessed elbow pivot cap ──
      const ba = makeBuilder(kit, arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
      })
      ba.rbox(SHELL, 76, -148, -6, 20, 116, 56, 5, GOLD, 0, 0, 0.06, DARK)
      ba.rod(DARK, [82, -94, -18], [80, -242, -16], 6.5, 5.5, 8)
      ba.torus(EDGE, 4, -274, 0, 62, 5.5, 18, 6, 2)
      ba.lathe(DARK, 76, -318, 0, [[-8, 22, EDGE], [8, 18, DARK]], 14, 1, false, true)
      ba.torus(GOLD, 84, -318, 0, 16, 2.5, 14, 6, 1)
      ba.done()

      // ── FOREARM GAUNTLET: crimson aero blade, silver wrist ring, gold dorsal fin ──
      const el = makeBuilder(kit, elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
        m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
      })
      // Tapered outer crimson gauntlet fairing
      const gRows = [
        [[64, 88, -34], [82, 86, 0], [66, 82, 34]],
        [[78, 12, -38], [98, 10, 0], [82, 8, 38]],
        [[64, -76, -28], [80, -78, 0], [68, -76, 28]]
      ]
      el.surf(SHELL, gRows, false, true)
      // Sharp gold dorsal tiger stabilizer fin
      el.rbox(GOLD, 94, 4, 8, 12, 134, 24, 3, BRASS, 0.06, 0, -0.06, DARK)
      // Sleek silver wrist cuff stabilizer collar
      el.torus(EDGE, 4, -84, 0, 68, 6.2, 22, 6, 2)
      el.torus(GOLD, 4, -70, 0, 70, 3.2, 20, 6, 2)
      // Compact flush attitude-control nozzle on outer-rear forearm
      el.lathe(DARK, 78, 10, 26, [[-56, 12, BRASS], [-36, 16, DARK], [38, 14, DARK], [58, 9, EDGE]], 16, 2, true, true)
      el.cyl(LIGHT, 78, -48, 26, 8.5, 6.5, 6, 12, 2)
      el.done()

      // ── THIGH: silver aero shell + recessed air-to-ground leg micro-missile pod ──
      const th = makeBuilder(kit, thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.1, -0.05, 0.08)
      })
      // Lateral crimson/dark micro-missile bay (MCU Mark XIX canon leg micro-missiles)
      th.rbox(SHELL, 94, 22, 4, 32, 134, 72, 8, EDGE, 0.04, 0, 0.04, DARK)
      th.rbox(DARK, 106, 20, 4, 14, 102, 52, 4, EDGE, 0.04, 0, 0.04, RUBBER)
      for (const my of [-16, 18, 52]) {
        th.lathe(BRASS, 110, my, -14, [[-8, 6.5, DARK], [8, 5.2, BRASS]], 10, 0, true, false)
        th.lathe(BRASS, 110, my, 20, [[-8, 6.5, DARK], [8, 5.2, BRASS]], 10, 0, true, false)
      }
      // Diagonal gold thigh speed stripe + machined knee flank hub
      th.rod(GOLD, [64, 138, -56], [96, 62, -48], 5.5, 4.5, 8)
      th.lathe(DARK, 86, -182, 0, [[-8, 28, EDGE], [8, 24, DARK]], 16, 1, false, true)
      th.torus(GOLD, 95, -182, 0, 21, 3, 14, 6, 1)
      th.done()

      // ── SHIN / CALF: CRITICAL userData.attachment23 = 'CometTurbine' preserved! ──
      const kn = makeBuilder(kit, knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
        m.rotation.x = -0.05 * k.glide
      }, 'CometTurbine')
      // Iconic Mark XIX bright gold armored knee guard
      kn.rbox(GOLD, 0, 152, -74, 82, 62, 34, 9, BRASS, -0.16, 0, 0, DARK)
      kn.rbox(EDGE, 0, 154, -92, 46, 28, 12, 3, ALLOY, -0.16, 0, 0, DARK)
      // Tapered crimson shin aero strake wrapping outer side
      const sRows = [
        [[62, 108, -32], [86, 104, 12], [62, 96, 46]],
        [[66,  14, -36], [92,  10, 14], [66,  4, 48]],
        [[58, -94, -28], [80, -98, 12], [58,-96, 40]]
      ]
      kn.surf(SHELL, sRows, false, true)
      kn.rod(GOLD, [64, 92, -32], [58, -88, -28], 5, 4, 8)
      // External Comet/Tiger calf ram-turbine pod (centered at x=94, z=48-54 for hero.js plume!)
      kn.lathe(DARK, 94, 4, 48, [
        [-118, 28, BRASS], [-104, 38, EDGE], [-72, 44, SHELL],
        [46, 46, SHELL], [88, 38, DARK], [116, 24, EDGE]
      ], 22, 2, false, true)
      kn.torus(BRASS, 94, -106, 48, 35, 6.8, 22, 8, 2)
      kn.torus(GOLD, 94, -24, 48, 46, 5.2, 22, 6, 2)
      kn.torus(EDGE, 94, 58, 48, 44, 5.0, 22, 6, 2)
      kn.cyl(LIGHT, 94, -120, 48, 22, 18, 12, 18, 2)
      kn.rbox(EDGE, 134, 8, 48, 10, 128, 26, 3, ALLOY, 0, 0, 0, DARK)
      // Fitted ankle collar ring
      kn.torus(EDGE, 4, -162, 0, 62, 6, 20, 6, 2)
      kn.done()

      // ── BOOT: sleek silver/crimson heel aero stabilizer fins ──
      const bt = makeBuilder(kit, boot, s, [0, -28, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
        m.rotation.x = 0.08 * k.glide
      })
      bt.rbox(SHELL, 0, -14, -104, 82, 28, 56, 7, EDGE, 0.2, 0, 0, DARK)
      bt.rbox(GOLD, 54, -8, -12, 16, 26, 98, 4, BRASS, 0.04, -0.08, 0, DARK)
      bt.rbox(EDGE, 0, -6, 86, 68, 34, 38, 6, ALLOY, -0.22, 0, 0, DARK)
      bt.lathe(DARK, 62, -4, 4, [[-8, 20, EDGE], [8, 16, DARK]], 14, 1, false, true)
      bt.done()

      // ── DORSAL PACK: twin vertical ram-thruster pods + 2 layered swept aero-wings ──
      const pod = makeBuilder(kit, spine, s, [112, 396, 194], (m, side, k, st) => {
        assemblyOffset(m, side, [112, 396, 194], st.assembly, 1.18, 0.14, 0.08, 0.26)
        m.rotation.set(0.12 + 0.28 * k.glide + 0.18 * k.boost, -side * 0.06, side * -0.04)
      })
      pod.lathe(SHELL, 0, 0, 16, [
        [-138, 34, DARK], [-116, 46, BRASS], [-88, 54, EDGE],
        [-22, 60, SHELL], [58, 56, SHELL], [108, 44, EDGE], [134, 24, DARK]
      ], 22, 2, false, true)
      pod.torus(GOLD, 0, 74, 16, 52, 6, 20, 6, 2)
      pod.torus(DARK, 0, -6, 16, 60, 5.5, 20, 6, 2)
      pod.torus(EDGE, 0, -108, 16, 44, 6, 20, 6, 2)
      pod.cyl(LIGHT, 0, -142, 16, 27, 22, 10, 18, 2)
      pod.done()

      // Dual layered swept-back hyper-velocity air-brake wings (flare on glide & boost!)
      for (let j = 0; j < 2; j++) {
        const f = j
        const wing = makeBuilder(kit, spine, s, [104 + j * 18, 408 - j * 30, 198 + j * 14], (m, side, k, st) => {
          assemblyOffset(m, side, [104 + j * 18, 408 - j * 30, 198 + j * 14], st.assembly, 1.16, 0.14, 0.08, 0.26)
          m.rotation.set(-0.2 * k.glide + 0.36 * k.boost, -side * (0.64 - 0.18 * k.glide), side * (-0.3 - f * 0.32 - 0.34 * k.glide))
        })
        const span = j === 0 ? 276 : 214
        const h = j === 0 ? 132 : 98
        // Contoured thick beveled delta wing foil
        const wFront = [[-22, -46, 0], [span * 0.36, -68, 8], [span * 0.88, -14, 4], [span, 92, 0]]
        const wBack = [[-22, 112, 2], [span * 0.34, 128, 10], [span * 0.78, h, 6], [span, 112, 0]]
        wing.surf(j === 0 ? SHELL : EDGE, [wFront, wBack], false, false)
        // Underside closing shell
        const uFront = wFront.map(([x, y, z]) => [x, y, z - 16])
        const uBack = wBack.map(([x, y, z]) => [x, y, z - 14])
        wing.surf(DARK, [uFront, uBack], false, true)
        // Swept gold leading-edge speed stripe & glowing amber vector strip
        wing.rod(GOLD, [10, 116, 10], [span * 0.94, 112, 8], 6.5, 4.2, 8)
        wing.rbox(LIGHT, span * 0.44, 52, 10, span * 0.56, 10, 5, 1, CORE, 0, 0, 0.18, LIGHT)
        wing.done()
      }
    }

    return kit.modules
  }
}
