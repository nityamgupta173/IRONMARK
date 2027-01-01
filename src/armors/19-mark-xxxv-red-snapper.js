import {
  makeBuilder, assemblyOffset,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  sin, cos, PI, abs, max
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module — Mark XXXV · Red Snapper (Disaster Rescue Suit, Iron Man 3).
// Reference synthesis: Hot Toys PPS001 + MCU Wiki:
// - Stocky, heavy-duty metallic rescue-red & gunmetal-silver chassis with champagne-gold trim
// - Oversized Heartbreaker-style hexagonal/trapezoidal chest Arc Reactor with amber glow
// - Heavy debris roll-cage collar & twin temple/shoulder LED rescue searchlights
// - Signature extended twin-jaw articulated hydraulic/pneumatic pincer claws w/ claw-base repulsors
// - Reinforced industrial twin dorsal hydraulic power-packs, cooling louvers & extraction grab bars
export default {
  index: 19,
  slug: "mark-xxxv-red-snapper",
  title: "Mark XXXV · Red Snapper",
  spec: "Disaster Rescue · Claws",
  mark: "MK 35",
  codename: "Red Snapper",
  film: "Iron Man 3",
  group: "heavy",
  cruise: 29,
  boost: 94,
  damage: 1.48,
  charge: 0.145,
  jet: [1.46, 0.92, 0.62],
  scale: 1.07,
  throttle: 4.1,
  run: 6.8,
  sprint: 12.4,
  carry: 0,
  gauntlet: 1.55,
  guard: 0.08,
  tip: "Twin hydraulic pincer claws + claw-base repulsors (+55% melee, blocks 92%). No missile pods.",
  underwater: false,
  waterLimit: 25,
  // 0 RUBBER, 1 DARK, 2 SHELL, 3 EDGE, 4 ACCENT, 5 UNDER, 6 VENT, 7 LIGHT (kept!), 8 CORE, 9 BRASS, 10 GOLD, 11 ALLOY
  finish: [
    0x110c0b, 0x343a42, 0xc41e17, 0xb8c0c8,
    0xdce2e8, 0x5e100d, 0x0a0808, 0xffc04d,
    0xfff5d4, 0xc49532, 0xe8bd54, 0x6b727a
  ],
  // Zones: 0 spine, 2 guard/sh, 3 thigh, 4 bicep, 5 head, 6 dorsal, 7 hip, 8 hand, 9 boot, 10 elbow/forearm, 11 knee/shin
  zonePalette: [
    0, 0, 0, 0,
    [0x8d96a0, 1], 0, [0x8f98a2, 1], [0x8b949e, 1],
    [0x7d8690, 1], [0xb81e18, 1], [0xaa1b16, 1], [0x929ba5, 1]
  ],
  loadout: {
    flight: "heavy",
    lmb: "Claw Repulsor",
    rmb: "Thermal Cutter",
    s1: "Rescue Unibeam",
    s2: null,
    s3: "Plasma Torch",
    s4: "Pincer Slam",
    s5: "Arc Shield",
    q: "Claw Concussion",
    x: "Overload",
    lmbMode: "heavy",
    rmbMode: "laser",
    s4Mode: "slam",
    s1Mult: 1.22,
    s2Count: 0,
    qRadius: 20,
    flameMult: 1.05
  },
  signature: {
    name: "Hydraulic Pincer Crush",
    kind: "pincer_crush",
    cooldown: 11,
    duration: 1,
    color: 0xff8a2b,
    desc: "Twin articulated rescue claw beams snap a plasma shear wave."
  },
  build(bones, kit) {
    const { head, spine, hip, limbs } = bones

    // ── 1. Oversized Heartbreaker-style Hex/Trapezoidal Rescue Arc Reactor (spine) ──
    const rt = makeBuilder(kit, spine, 1, [0, 369, -206], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 369, -206], st.assembly, 1.35, 0, 0.04, -0.22)
    })
    rt.plate(DARK, [[-98, 36], [98, 36], [76, -54], [0, -78], [-76, -54]], 0, -28, EDGE, 0, 0, RUBBER)
    rt.plate(EDGE, [[-82, 26], [82, 26], [62, -44], [0, -64], [-62, -44]], -24, -14, GOLD, 0, 0, DARK)
    rt.plate(DARK, [[-68, 18], [68, 18], [50, -35], [0, -52], [-50, -35]], -31, -8, DARK, 0, 0, RUBBER)
    rt.plate(LIGHT, [[-56, 12], [56, 12], [40, -28], [0, -42], [-40, -28]], -34, -5, LIGHT, 0, 0, LIGHT)
    rt.plate(CORE, [[-30, 5], [30, 5], [22, -14], [0, -22], [-22, -14]], -37, -3, CORE, 0, 0, CORE)
    rt.polyRing(GOLD, 0, -6, -34, 44, 34, 9, 6, PI / 6, DARK)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + PI / 6
      rt.rod(DARK, [cos(a) * 24, -6 + sin(a) * 24, -38.5], [cos(a) * 58, -6 + sin(a) * 54, -36], 3.2, 2.8, 6)
      rt.cyl(EDGE, cos(a) * 70, -6 + sin(a) * 56, -32, 3.8, 3.8, 8, 6, 0)
    }
    // Steel guard chin bumper beneath reactor
    rt.rbox(EDGE, 0, -76, -16, 118, 18, 30, 4, DARK, 0.22, 0, 0, RUBBER)
    rt.done()

    // ── 2. Center Torso Collar Frame & Back Spine Bridge (spine) ──
    const tc = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
    })
    // Rear protective neck shroud cowling
    tc.rbox(SHELL, 0, 514, 94, 178, 72, 118, 16, EDGE, 0.26, 0, 0, DARK)
    tc.rbox(DARK, 0, 528, 134, 132, 40, 58, 8, EDGE, 0.34, 0, 0, RUBBER)
    // Heavy upper sternum truss bar
    tc.rbox(EDGE, 0, 474, -172, 152, 26, 48, 6, GOLD, -0.34, 0, 0, DARK)
    // Curved rear dorsal central extraction spine bar & cross grab handle
    tc.rbox(ALLOY, 0, 366, 168, 92, 276, 56, 12, DARK, 0.05, 0, 0, RUBBER)
    tc.rod(GOLD, [-74, 486, 206], [74, 486, 206], 10, 10, 8)
    tc.rod(EDGE, [-74, 456, 182], [-74, 486, 206], 9, 9, 6)
    tc.rod(EDGE, [74, 456, 182], [74, 486, 206], 9, 9, 6)
    tc.done()

    // ── 3. Heavy Waist Belt Reinforcement (hip) ──
    const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
    })
    hp.rbox(SHELL, 0, -18, -118, 104, 108, 48, 14, EDGE, 0.14, 0, 0, DARK)
    hp.rbox(GOLD, 0, 44, -122, 152, 24, 38, 6, BRASS, 0.08, 0, 0, DARK)
    for (const s of [-1, 1]) {
      hp.rbox(EDGE, s * 134, 36, -68, 96, 28, 108, 8, DARK, 0.05, -s * 0.25, 0, RUBBER)
      hp.rbox(DARK, s * 168, 18, 6, 38, 72, 134, 9, EDGE, 0, 0, s * 0.16, RUBBER)
      hp.cyl(GOLD, s * 184, 24, -18, 14, 12, 12, 10, 1)
    }
    hp.done()

    // ── 4. Mirrored Left/Right Assemblies (s = ±1) ──
    for (const limb of limbs) {
      const s = limb.s

      // 4A. Red Snapper Helmet — silver temple stripes, gold crest, side searchlight pods
      const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
      })
      // Aggressive chamfered gold center forehead/crown crest (split in half along X=0)
      hd.rbox(GOLD, 14, 224, 4, 28, 22, 118, 5, EDGE, 0.04, 0, 0, DARK)
      hd.rbox(SHELL, 34, 212, 16, 26, 20, 114, 6, DARK, 0.08, 0.12, -0.18, UNDER)
      // Distinct brushed-silver cheek & temple racing stripes (Hot Toys PPS001!)
      hd.plate(ACCENT, [[64, 168], [104, 184], [102, 124], [74, 98], [62, 118]], 14, 14, EDGE, 0.08, 1, DARK)
      hd.rbox(GOLD, 42, 48, -96, 62, 24, 34, 6, BRASS, 0.18, -0.34, 0.12, DARK)
      // Side tactical rescue headlamp pods aimed forward along -Z
      hd.lathe(EDGE, 106, 148, -22, [
        [24, 18, DARK], [6, 22, EDGE], [-16, 21, DARK], [-26, 18, BRASS]
      ], 14, 0, true, false)
      hd.torus(DARK, 106, 148, -46, 17, 3.2, 14, 6, 0)
      hd.cyl(LIGHT, 106, 148, -47, 13, 13, 6, 12, 0)
      hd.cyl(CORE, 106, 148, -49.5, 7, 7, 3, 10, 0)
      // Heavy bolted ear hub beneath headlamp
      hd.cyl(DARK, 98, 114, 4, 24, 20, 18, 14, 1)
      hd.torus(EDGE, 108, 114, 4, 18, 3, 14, 6, 1)
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2 + PI / 4
        hd.cyl(BRASS, 110, 114 + sin(a) * 18, 4 + cos(a) * 18, 2.8, 2.8, 5, 6, 1)
      }
      hd.done()

      // 4B. Bulky Rescue Torso Carapace, Roll-Cage Collar, Searchlights & Dorsal Hydraulic Packs
      const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      })
      // Heavy curved upper trapezius/roll-cage collar shroud
      tr.torus(EDGE, 0, 508, -6, 152, 16, 18, 7, 2, 0, PI)
      tr.rbox(SHELL, 136, 492, -32, 92, 64, 156, 16, DARK, 0.16, 0.22, -0.28, UNDER)
      tr.rbox(GOLD, 118, 514, -76, 48, 22, 84, 6, BRASS, 0.22, 0.2, -0.25, DARK)
      // Twin upper-chest curved pectoral carapace plate (hugging outside Arc Reactor)
      const pecRows = []
      for (let ri = 0; ri <= 3; ri++) {
        const t = ri / 3
        const y = 328 + t * 144
        const row = []
        for (let ci = 0; ci <= 4; ci++) {
          const u = ci / 4
          const x = 86 + u * 124
          const z = -194 + u * u * 72 + t * 18 - sin(t * PI) * 16
          row.push([x, y, z])
        }
        pecRows.push(row)
      }
      tr.surf(SHELL, pecRows, false, false)
      // Forward chest-clavicle rescue floodlight pod
      tr.lathe(DARK, 128, 480, -138, [
        [24, 16, EDGE], [-4, 19, DARK], [-20, 17, EDGE]
      ], 14, 0, true, false)
      tr.torus(GOLD, 128, 480, -158, 15, 2.8, 14, 6, 0)
      tr.cyl(LIGHT, 128, 480, -159, 12, 12, 6, 12, 0)
      // Exposed diagonal chrome hydraulic stabilizer strut across oblique side
      tr.rod(EDGE, [126, 456, -156], [174, 294, -132], 10, 9, 8)
      tr.rod(DARK, [138, 418, -150], [164, 328, -138], 14, 13, 8)
      tr.rod(BRASS, [154, 316, -142], [182, 248, -118], 8, 8, 6)
      // Contoured crimson & silver side rib hazard plates
      tr.rbox(EDGE, 168, 292, -62, 46, 84, 118, 10, DARK, 0.08, -0.24, -0.1, RUBBER)
      tr.rbox(SHELL, 156, 206, -56, 42, 64, 104, 9, EDGE, 0.08, -0.22, -0.08, DARK)
      tr.rbox(GOLD, 142, 162, -108, 72, 22, 34, 5, BRASS, 0.14, -0.34, 0.14, DARK)
      tr.done()

      // Heavy Industrial Dorsal Hydraulic Power-Packs & Bell Thrusters (spine, +Z back)
      const pk = makeBuilder(kit, spine, s, [126, 408, 198], (m, side, k, st) => {
        assemblyOffset(m, side, [126, 408, 198], st.assembly, 1.16, 0.14, 0.08, 0.26)
        m.rotation.x = 0.08 + 0.18 * k.glide
      })
      // Sculpted rounded-chamfer vertical hydraulic casing (NOT a plain box!)
      pk.lathe(SHELL, 0, 8, 28, [
        [-126, 56, DARK], [-98, 74, EDGE], [-24, 78, SHELL],
        [72, 76, SHELL], [116, 66, EDGE], [134, 46, DARK]
      ], 16, 2, false, true)
      // Ribbed horizontal armor louver bands + side roll-cage guard rail
      for (const yBand of [-74, -22, 32, 82]) {
        pk.torus(yBand === 82 ? GOLD : DARK, 0, yBand, 28, 77, 7, 16, 6, 2)
      }
      pk.rbox(DARK, 54, 8, 52, 28, 148, 44, 6, EDGE, 0, 0, 0.08, RUBBER)
      pk.rod(EDGE, [-32, 134, 28], [44, 134, 56], 8, 8, 6)
      // Upper hazard beacon work-light
      pk.cyl(DARK, 0, 146, 28, 26, 24, 16, 12, 2)
      pk.cyl(LIGHT, 0, 162, 28, 18, 14, 18, 12, 2)
      pk.torus(GOLD, 0, 154, 28, 20, 3.5, 12, 6, 2)
      // Lower angled dorsal thruster bell nozzle
      pk.lathe(DARK, 0, -142, 32, [
        [-36, 48, DARK], [-18, 42, EDGE], [6, 36, BRASS], [24, 46, DARK]
      ], 16, 2, false, true)
      pk.cyl(LIGHT, 0, -172, 32, 34, 26, 10, 14, 2)
      // Outer stabilizer fin stub
      pk.plate(EDGE, [[46, 52], [118, 92], [126, 44], [62, -46]], 32, 20, DARK, 0.06, 0, RUBBER)
      pk.done()

      // 4C. Reinforced Heavy Rescue Pauldron (guard) — contoured curved shield + crash cage (NO balloon!)
      const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
        m.position.y += k.hit * 0.016
        m.rotation.z += side * (0.03 * k.glide + 0.07 * k.hit)
      })
      sh.cyl(RUBBER, 34, -18, 0, 74, 70, 78, 10, 1)
      const shRows = []
      const shSpecs = [
        [44, 104, 62, 20],
        [86, 68, 104, 30],
        [124, 4, 118, 34],
        [118, -58, 98, 28],
        [98, -98, 64, 20]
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
      sh.surf(SHELL, shRows, true, true)
      // Raised gunmetal roll-cage crash arch wrapping over top of shoulder
      sh.torus(EDGE, 96, 36, 0, 84, 10, 16, 7, 1, -PI * 0.45, PI * 0.9)
      sh.rbox(GOLD, 102, 74, 0, 44, 20, 116, 6, BRASS, 0, 0, -0.42, DARK)
      // Forward shoulder LED searchlight pod
      sh.lathe(EDGE, 116, 46, -62, [
        [20, 18, DARK], [-4, 20, EDGE], [-22, 18, DARK]
      ], 14, 0, true, false)
      sh.torus(DARK, 116, 46, -82, 15, 2.8, 14, 6, 0)
      sh.cyl(LIGHT, 116, 46, -84, 12, 12, 6, 12, 0)
      // Side circular hydraulic pivot bearing hub
      sh.cyl(DARK, 144, -14, 0, 42, 38, 18, 14, 1)
      sh.torus(EDGE, 150, -14, 0, 36, 6, 14, 6, 1)
      sh.cyl(GOLD, 154, -14, 0, 18, 16, 8, 12, 1)
      sh.done()

      // 4D. Armored Silver Bicep Sleeve + Twin Hydraulic Linkage Rods (arm)
      const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
      })
      ba.lathe(RUBBER, 20, -162, 0, [[-86, 62, RUBBER], [0, 72, RUBBER], [78, 66, RUBBER]], 12, 2, false, false)
      ba.lathe(EDGE, 20, -158, 0, [[-64, 78, DARK], [-8, 88, EDGE], [58, 84, ACCENT]], 14, 2, false, false)
      ba.torus(GOLD, 20, -108, 0, 84, 9, 14, 6, 2)
      ba.rbox(SHELL, 88, -158, 0, 28, 118, 72, 7, UNDER, 0, 0, 0.08, DARK)
      ba.rod(ACCENT, [88, -82, -32], [84, -242, -28], 8.5, 8, 8)
      ba.rod(DARK, [88, -112, 32], [84, -222, 28], 10, 9.5, 8)
      ba.done()

      // 4E. HERO FEATURE: Extended Twin-Jaw Hydraulic Rescue Pincer Claws (elbow)
      const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
        m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
      })
      // Dark heavy elbow pivot drum + crimson forearm outer carapace fairing
      el.cyl(RUBBER, 22, 108, 0, 68, 66, 86, 12, 1)
      el.lathe(SHELL, 26, -8, 0, [
        [-114, 88, GOLD], [-88, 106, SHELL], [-24, 110, SHELL],
        [58, 98, EDGE], [102, 82, DARK]
      ], 16, 2, true, true, RUBBER)
      // Outer reinforced brushed-steel gauntlet armor shield
      el.plate(EDGE, [[-50, 88], [50, 88], [58, -96], [-58, -96]], 104, 24, SHELL, 0.04, 1, DARK)
      el.rbox(GOLD, 116, -24, 0, 18, 134, 42, 4, BRASS, 0, 0, 0.06, DARK)
      // Heavy double swivel wrist collar ring feeding the claws
      el.torus(GOLD, 28, -110, 0, 94, 12, 18, 7, 2)
      el.torus(DARK, 28, -126, 0, 88, 9, 16, 6, 2)
      // Dual lateral exposed pneumatic hydraulic cylinders driving the pincer jaws
      for (const zSign of [-1, 1]) {
        el.lathe(DARK, 94, 10, zSign * 56, [
          [-64, 16, EDGE], [-36, 19, DARK], [46, 19, DARK], [68, 16, BRASS]
        ], 12, 2, true, true)
        el.rod(ACCENT, [94, -52, zSign * 56], [84, -184, zSign * 64], 10, 9.5, 8)
        // Heavy knuckle hinge axle + brass bushing
        el.cyl(EDGE, 64, -138, zSign * 52, 22, 20, 24, 12, 1)
        el.cyl(BRASS, 74, -138, zSign * 52, 12, 12, 8, 10, 1)
      }
      // Internal glowing CLAW-BASE REPULSOR NODE right between the jaws (MCU canon!)
      el.lathe(DARK, 28, -128, 0, [
        [-22, 34, EDGE], [-8, 38, DARK], [12, 30, GOLD]
      ], 14, 2, true, false)
      el.torus(GOLD, 28, -150, 0, 29, 4.5, 14, 6, 2)
      el.cyl(LIGHT, 28, -152, 0, 24, 20, 8, 14, 2)
      el.cyl(CORE, 28, -156, 0, 12, 10, 4, 10, 2)

      // Twin articulated curved serrated lobster/snapper pincer jaws!
      for (const jSign of [-1, 1]) {
        // Upper curved jaw root segment (red outer carapace shell)
        const jawRows = []
        const jawSteps = [
          [0.0, 42, -136, jSign * 54, 46, 20],
          [0.32, 62, -196, jSign * 78, 52, 22],
          [0.64, 66, -262, jSign * 74, 44, 18],
          [0.86, 52, -314, jSign * 42, 30, 13],
          [1.0, 38, -342, jSign * 16, 16, 8]
        ]
        for (const [_f, jx, jy, jz, wX, tZ] of jawSteps) {
          jawRows.push([
            [jx - wX, jy, jz - jSign * tZ * 0.6],
            [jx - wX * 0.5, jy, jz + jSign * tZ],
            [jx + wX * 0.5, jy, jz + jSign * tZ],
            [jx + wX, jy, jz - jSign * tZ * 0.5],
            [jx + wX * 0.4, jy, jz - jSign * tZ * 1.1],
            [jx - wX * 0.4, jy, jz - jSign * tZ * 1.1]
          ])
        }
        el.surf(SHELL, jawRows, true, jSign > 0)
        // Brushed-steel inner clamping spine & curved tip hook
        el.rod(EDGE, [54, -148, jSign * 42], [62, -256, jSign * 54], 13, 10, 8)
        el.rod(EDGE, [62, -256, jSign * 54], [38, -338, jSign * 16], 10, 5.5, 8)
        // Serrated gripping teeth along inner clamping jaw face
        for (let k = 0; k < 4; k++) {
          const ty = -182 - k * 34
          const tz = jSign * (52 - k * 7)
          el.rbox(ACCENT, 52 - k * 3, ty, tz, 34 - k * 4, 14, 18, 3, DARK, jSign * 0.35, 0, 0, DARK)
        }
        // Subtle glowing repulsor channel inlay inside throat of each claw
        el.rbox(LIGHT, 48, -220, jSign * 48, 8, 92, 6, 1, CORE, -jSign * 0.08, 0, 0, CORE)
        // Actuating inner bronze micro-strut connecting root collar to mid-jaw
        el.rod(BRASS, [28, -142, jSign * 28], [52, -206, jSign * 64], 6.5, 5.5, 6)
      }
      el.done()

      // 4F. Reinforced Thigh Carapace & Side Hydraulic Stabilizers (thigh)
      const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
      })
      th.lathe(SHELL, 26, 22, 0, [
        [-118, 94, UNDER], [-34, 114, SHELL], [68, 118, SHELL], [126, 108, DARK]
      ], 14, 2, false, false)
      th.rbox(EDGE, 126, 30, -14, 34, 178, 76, 10, DARK, 0, 0, 0.06, RUBBER)
      th.rbox(GOLD, 138, 92, -16, 18, 36, 62, 5, BRASS, 0, 0, 0.06, DARK)
      th.rod(ACCENT, [132, 112, 30], [130, -118, 28], 9, 8.5, 8)
      th.rod(DARK, [132, 62, 30], [130, -68, 28], 13, 13, 8)
      th.done()

      // 4G. Heavy Rescue Shin Greaves, Knee Bumper Guard & Calf Cooling Fins (knee)
      const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
        m.rotation.x = -0.05 * k.glide
      })
      // Angled heavy knee crash bumper in brushed silver & crimson trim
      kn.rbox(EDGE, 18, 146, -78, 112, 82, 56, 14, DARK, -0.18, 0, 0, RUBBER)
      kn.rbox(SHELL, 18, 152, -104, 72, 42, 22, 6, GOLD, -0.22, 0, 0, DARK)
      // Curved shin outer carapace shield
      kn.plate(SHELL, [[-38, 92], [38, 104], [46, -98], [-36, -88]], 88, 22, EDGE, 0.06, 1, DARK)
      // Rear calf thruster-vent cooling block
      kn.rbox(DARK, 18, 22, 84, 86, 134, 48, 10, EDGE, 0.12, 0, 0, RUBBER)
      kn.cyl(VENT, 18, -32, 108, 24, 18, 16, 12, 2)
      kn.cyl(LIGHT, 18, -42, 108, 14, 12, 6, 10, 2)
      // Dual lateral knee-to-ankle stabilizer pistons
      kn.rod(ACCENT, [94, 104, -24], [94, -124, -22], 9.5, 9, 8)
      kn.rod(DARK, [94, 104, 24], [94, -124, 22], 10, 9.5, 8)
      kn.torus(GOLD, 12, -134, 0, 74, 9.5, 16, 6, 2)
      kn.done()

      // 4H. Industrial Heavy Rescue Boots (boot)
      const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
      })
      bt.rbox(SHELL, 14, -18, -22, 152, 64, 212, 16, DARK, 0.06, 0, 0, RUBBER)
      bt.rbox(EDGE, 14, -34, -138, 162, 52, 84, 14, DARK, 0.12, 0, 0, RUBBER)
      bt.cyl(GOLD, 96, -18, 14, 34, 30, 18, 12, 1)
      bt.cyl(DARK, 106, -18, 14, 18, 16, 8, 10, 1)
      bt.rbox(DARK, 14, -56, -34, 166, 20, 286, 5, RUBBER, 0, 0, 0, RUBBER)
      bt.done()
    }

    return kit.modules
  }
}
