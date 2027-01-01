import {
  makeBuilder, assemblyOffset, buildArcReactor,
  cos, sin, PI,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY
} from './helpers.js'

const TAU = 2 * PI

// Isolated armor module: Mark XXX · Blue Steel (Iron Man 3 · Enhanced Energy Prototype)
// Predecessor to Mark XXXIII Silver Centurion: metallic cobalt-blue & brushed silver-steel
// polygonal plating, triangular Arc Reactor Unibeam, elevated Centurion collar, retractable
// energy-edged forearm blades, and layered cobalt/silver dorsal air-brake wings.
export default {
  index: 13,
  slug: "mark-xxx-blue-steel",
  title: "Mark XXX · Blue Steel",
  spec: "Enhanced Energy · Agile",
  mark: "MK 30",
  codename: "Blue Steel",
  film: "Iron Man 3",
  group: "flight",
  cruise: 45,
  boost: 134,
  damage: 0.97,
  charge: 0.175,
  jet: [0.77, 1.42, 1.49],
  scale: 1,
  throttle: 4.1,
  run: 6.9,
  sprint: 12.6,
  carry: 0,
  gauntlet: 1.3,
  guard: 0.18,
  tip: "Enhanced energy efficiency & triangular Unibeam + retractable forearm blades.",
  underwater: false,
  waterLimit: 20,
  finish: [
    0x090f18, // 0 RUBBER  - dark slate-blue joint undersuit
    0x243040, // 1 DARK    - gunmetal blue-steel chassis
    0xc0cad6, // 2 SHELL   - brushed silver-steel plating
    0x7aa6d8, // 3 EDGE    - icy steel-blue bevel highlight
    0x1b50a4, // 4 ACCENT  - deep metallic cobalt blue
    0x142c54, // 5 UNDER   - deep navy inner return
    0x060b12, // 6 VENT    - black intake louvers
    0x52c4ff, // 7 LIGHT   - cyan-blue arc glow (UNCHANGED)
    0xdcf4ff, // 8 CORE    - hot ice-white reactor core
    0x3e6ca8, // 9 BRASS   - anodized slate-blue collar hardware
    0xe2eaf4, // 10 GOLD   - bright polished chrome-silver trim
    0x4a688a  // 11 ALLOY  - satin steel-blue alloy
  ],
  // Zones: 0=spine/abs, 1=chest, 2=guard, 3=thigh, 4=arm, 5=head, 6=back flaps,
  //        7=hip/belt, 8=wrist/hand, 9=boot, 10=elbow/forearm, 11=knee/shin
  zonePalette: [
    0,             // 0 back/abs silver
    [0x1b50a4, 1], // 1 chest cobalt blue
    [0x1b50a4, 2], // 2 pauldrons cobalt blue
    0,             // 3 thighs silver
    0,             // 4 upper arms silver
    [0x1b50a4, 1], // 5 helmet cobalt blue (silver faceplate sculpted)
    [0x1b50a4, 2], // 6 dorsal flaps cobalt blue
    0,             // 7 hip/waist silver
    0,             // 8 wrists/hands silver
    [0x1b50a4, 1], // 9 boots cobalt blue
    [0x1b50a4, 1], // 10 forearms cobalt blue
    [0x1b50a4, 1]  // 11 shins cobalt blue
  ],
  loadout: {
    flight: "standard",
    lmb: "Energy Bolt",
    rmb: "Cobalt Beam",
    s1: "Enhanced Unibeam",
    s2: null,
    s3: null,
    s4: "Wrist Blade Sweep",
    s5: null,
    q: "Energy Discharge",
    x: "Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.2,
    s2Count: 0,
    qRadius: 18,
    flameMult: 0
  },
  signature: {
    name: "Arc Blade Overdrive",
    kind: "cobalt_arc",
    cooldown: 10,
    duration: 1,
    color: 0x45baff,
    desc: "Fires a piercing cobalt-blue crescent blade wave."
  },
  build(bones, kit) {
    const { head, spine, limbs } = bones

    // Canonical Mark XXX triangular Arc Reactor Unibeam (Silver Centurion lineage!)
    buildArcReactor(kit, spine, 'triangle')

    // Center interlocking vertebral spine armor & rear energy capacitor bus (built once)
    const sp = makeBuilder(kit, spine, 1, [0, 398, 178], (m, _s, _k, st) => {
      assemblyOffset(m, 1, [0, 398, 178], st.assembly, 1.18, 0, 0.08, 0.24)
    })
    for (let i = 0; i < 6; i++) {
      const y = 104 - i * 44
      const w = 72 - i * 5
      sp.rbox(i % 2 ? ACCENT : ALLOY, 0, y, 8 - i * 1.5, w, 32, 30, 6, EDGE, -0.1, 0, 0, DARK)
      sp.rbox(GOLD, 0, y + 4, 22 - i * 1.5, w * 0.48, 10, 8, 2, EDGE, -0.1, 0, 0, DARK)
    }
    sp.cyl(LIGHT, 0, 128, 18, 11, 11, 10, 12, 0)
    sp.done()

    for (const limb of limbs) {
      const s = limb.s
      const { guard, arm, elbow, thigh, knee, boot } = limb

      // ── HELMET: angular cobalt Centurion dome + faceted silver faceplate & brow ridge ──
      const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
      })
      // Chiseled silver faceplate cheek/brow accents matching Hot Toys MMS391
      hd.rbox(SHELL, 34, 152, -96, 52, 74, 34, 6, GOLD, 0.06, -0.32, -0.06, DARK)
      hd.rbox(SHELL, 26, 62, -104, 54, 26, 28, 5, GOLD, 0.26, -0.18, 0.08, DARK)
      // Sharp cobalt center crest & chrome cheek-fin plates
      hd.rbox(ACCENT, 0, 226, 10, 26, 18, 124, 4, EDGE, -0.05, 0, 0, DARK)
      hd.rbox(GOLD, 0, 236, 6, 8, 6, 98, 2, EDGE, -0.05, 0, 0, DARK)
      hd.rbox(GOLD, 84, 138, -28, 18, 68, 56, 4, EDGE, 0.08, -0.26, 0.12, DARK)
      // Machined polygonal ear sensor hub with icy cyan indicator
      hd.lathe(DARK, 96, 122, 4, [[-8, 24, EDGE], [2, 21, ACCENT], [14, 15, GOLD]], 6, 1, false, true)
      hd.polyDisc(LIGHT, 111, 122, 4, 6.5, 6, 0)
      hd.done()

      // ── TORSO: polygonal Centurion collar yoke & angled energy-redirect chest armor ──
      const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
      })
      // Elevated angular cobalt/silver trapezius collar fairing (signature Centurion silhouette)
      tr.rbox(ACCENT, 124, 508, -42, 66, 34, 114, 8, EDGE, -0.08, -0.18, -0.22, DARK)
      tr.rbox(SHELL, 118, 524, -46, 42, 12, 92, 3, GOLD, -0.08, -0.18, -0.22, DARK)
      // Faceted chevron pectoral ribs angled tightly around the triangular Unibeam
      tr.rod(EDGE, [66, 464, -158], [164, 500, -98], 9.5, 7, 6)
      tr.rod(GOLD, [64, 434, -172], [148, 368, -152], 6.5, 5, 6)
      tr.rbox(ACCENT, 128, 392, -152, 74, 52, 26, 6, EDGE, -0.12, -0.46, 0.18, UNDER)
      // Energy conduit ribs radiating cleanly across upper abdomen
      for (let i = 0; i < 3; i++) {
        const y0 = 282 - i * 32
        tr.rbox(i === 0 ? ACCENT : SHELL, 92, y0, -148 + i * 6, 84, 18, 22, 4, EDGE, 0.06, -0.32, 0.16, DARK)
        tr.rod(LIGHT, [54, y0 + 2, -162 + i * 5], [116, y0 + 16, -138 + i * 5], 2.2, 1.8, 6)
      }
      // Neck collar half-ring
      tr.torus(DARK, 0, 504, -6, 124, 11, 22, 8, 2, 0.12, PI * 0.72)
      tr.torus(EDGE, 0, 514, -6, 124, 4.5, 18, 6, 2, 0.2, PI * 0.56)
      // Angular cobalt waist belt plate
      tr.rbox(ACCENT, 88, 118, -142, 84, 24, 24, 5, EDGE, 0.12, -0.34, 0.14, DARK)
      tr.done()

      // ── PAULDRON: layered angular Centurion shoulder armor blades (no balloons!) ──
      const sh = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.44)
        m.position.y += k.hit * 0.018
        m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
      })
      // Outer faceted cobalt armor shell
      const pRows = [
        [[46, 92, -62], [86, 102, -14], [86, 96, 40], [50, 82, 68]],
        [[92, 46, -80], [128, 56, -12], [126, 48, 46], [90, 34, 78]],
        [[108, -14, -70], [134, -10, -8], [130, -14, 42], [96, -22, 70]],
        [[96, -56, -46], [114, -54, -4], [108, -56, 30], [86, -52, 46]]
      ]
      sh.surf(ACCENT, pRows, false, true)
      // Elevated swept silver Centurion shoulder crest blade
      sh.rbox(GOLD, 106, 78, -2, 34, 26, 126, 5, EDGE, 0, 0, -0.52, DARK)
      sh.rbox(SHELL, 124, 18, 0, 18, 72, 92, 4, EDGE, 0, 0, -0.14, DARK)
      // Circular machined outer shoulder energy cap
      sh.lathe(DARK, 118, -18, 0, [[-8, 36, EDGE], [6, 32, ACCENT], [12, 22, DARK]], 6, 1, false, true)
      sh.polyDisc(LIGHT, 131, -18, 0, 9.5, 6, 0)
      sh.done()

      // ── UPPER ARM: brushed silver sleeve with cobalt armor strap & elbow disc ──
      const ba = makeBuilder(kit, arm, s, [0, 0, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.14, 0.02, 0.04)
      })
      ba.rbox(ACCENT, 76, -146, -4, 20, 108, 62, 5, EDGE, 0, 0, 0.06, DARK)
      ba.torus(DARK, 4, -274, 0, 62, 5.5, 18, 6, 2)
      ba.lathe(DARK, 76, -318, 0, [[-8, 22, EDGE], [8, 18, ACCENT]], 6, 1, false, true)
      ba.done()

      // ── FOREARM: cobalt polygonal gauntlet + RETRACTABLE VIBRANIUM/ENERGY WRIST BLADES ──
      const el = makeBuilder(kit, elbow, s, [0, -135, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
        m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
      })
      // Faceted cobalt gauntlet housing
      el.rbox(ACCENT, 76, 6, 0, 26, 148, 72, 6, EDGE, 0, 0, 0.04, UNDER)
      el.rbox(DARK, 88, 38, 0, 22, 74, 52, 5, EDGE, 0, 0, 0, RUBBER) // emitter clamp housing
      for (const ry of [18, 56]) el.cyl(GOLD, 100, ry, 0, 4.8, 4.8, 7, 6, 1)
      // Retractable beveled steel-silver & glowing cyan forearm blade (signature Blue Steel weapon!)
      const bOut = [
        [[92, 68, -24], [104, 68, 0], [92, 68, 24]],
        [[95, -62, -26], [108, -62, 0], [95, -62, 26]],
        [[92, -162, -16], [101, -162, 0], [92, -162, 16]],
        [[90, -242, -2], [93, -242, 0], [90, -242, 2]]
      ]
      el.surf(GOLD, bOut, false, true)
      el.surf(DARK, bOut.map(row => row.map(([x, y, z]) => [x - 8, y, z])), false, false)
      // Glowing cyan plasma edge inlaid down center blade spine
      el.rbox(LIGHT, 104, -108, 0, 5, 198, 12, 1, CORE, 0, 0, 0, LIGHT)
      el.torus(GOLD, 4, -84, 0, 68, 5.5, 20, 6, 2)
      el.done()

      // ── THIGH: silver plating with cobalt vertical energy track & hex knee hub ──
      const th = makeBuilder(kit, thigh, s, [0, -210, 0], (m, side, _k, st) => {
        assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.1, -0.05, 0.08)
      })
      th.rbox(ACCENT, 90, 24, -6, 22, 186, 56, 6, EDGE, 0, 0, 0.04, DARK)
      th.rod(LIGHT, [102, 102, -6], [96, -54, -6], 2.4, 2.0, 6)
      th.lathe(DARK, 86, -182, 0, [[-8, 28, EDGE], [8, 24, ACCENT]], 6, 1, false, true)
      th.polyDisc(GOLD, 95, -182, 0, 14, 6, 0)
      th.done()

      // ── SHIN / KNEE: angular Centurion diamond knee guard & cobalt energy greave ──
      const kn = makeBuilder(kit, knee, s, [0, -195, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
        m.rotation.x = -0.05 * k.glide
      })
      // Polygonal knee cap shield
      kn.rbox(ACCENT, 0, 154, -74, 84, 68, 32, 9, EDGE, -0.14, 0, 0, DARK)
      kn.rbox(GOLD, 0, 158, -90, 42, 34, 12, 3, EDGE, -0.14, 0, 0, DARK)
      // Angular cobalt outer shin plate with icy cyan energy inlay
      const sRows = [
        [[64, 104, -34], [88, 100, 10], [64, 92, 46]],
        [[68,  10, -38], [94,   6, 12], [68,  2, 48]],
        [[58, -96, -28], [80,-100, 10], [58,-98, 40]]
      ]
      kn.surf(ACCENT, sRows, false, true)
      kn.rod(GOLD, [66, 90, -32], [60, -90, -28], 5, 4, 6)
      kn.rod(LIGHT, [78, 76, -12], [72, -74, -12], 2.2, 1.8, 6)
      kn.torus(GOLD, 4, -162, 0, 62, 6, 20, 6, 2)
      kn.done()

      // ── BOOT: cobalt armored foot shell with silver instep chevron & ankle disc ──
      const bt = makeBuilder(kit, boot, s, [0, -28, 0], (m, side, k, st) => {
        assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
        m.rotation.x = 0.08 * k.glide
      })
      bt.rbox(GOLD, 0, -10, -100, 74, 24, 54, 6, EDGE, 0.2, 0, 0, DARK)
      bt.rbox(ACCENT, 54, -8, -10, 16, 26, 98, 4, EDGE, 0.04, -0.08, 0, DARK)
      bt.lathe(DARK, 62, -4, 4, [[-8, 20, EDGE], [8, 16, ACCENT]], 6, 1, false, true)
      bt.done()

      // ── DORSAL PACK: twin capacitor thruster pods + 3 layered angular air-brake wings ──
      const pod = makeBuilder(kit, spine, s, [110, 398, 192], (m, side, k, st) => {
        assemblyOffset(m, side, [110, 398, 192], st.assembly, 1.18, 0.14, 0.08, 0.26)
        m.rotation.set(0.14 + 0.22 * k.glide, -side * 0.05, side * -0.04)
      })
      pod.lathe(ACCENT, 0, 0, 16, [
        [-132, 32, DARK], [-110, 44, EDGE], [-74, 54, ACCENT],
        [44, 56, ACCENT], [94, 44, GOLD], [122, 26, DARK]
      ], 6, 2, false, true)
      pod.torus(GOLD, 0, 62, 16, 52, 5.5, 6, 6, 2)
      pod.torus(EDGE, 0, -98, 16, 44, 5.5, 6, 6, 2)
      pod.cyl(LIGHT, 0, -134, 16, 25, 20, 10, 16, 2)
      pod.done()

      // Triple layered polygonal Blue Steel air-brake flaps (signature stacked profile!)
      for (let j = 0; j < 3; j++) {
        const f = j / 2
        const flap = makeBuilder(kit, spine, s, [104 + j * 16, 408 - j * 28, 198 + j * 14], (m, side, k, st) => {
          assemblyOffset(m, side, [104 + j * 16, 408 - j * 28, 198 + j * 14], st.assembly, 1.16, 0.14, 0.08, 0.26)
          m.rotation.set(-0.22 * k.glide, -side * (0.62 - 0.16 * k.glide), side * (-0.32 - f * 0.34 - 0.34 * k.glide))
        })
        const span = 248 * (1 - f * 0.18)
        const h = 128 * (1 - f * 0.15)
        const top = [[-22, -48, 0], [span * 0.32, -74, 8], [span * 0.86, -18, 4], [span, 92, 0]]
        const bot = [[-22, 114, 2], [span * 0.32, 126, 10], [span * 0.78, h, 6], [span, 110, 0]]
        flap.surf(j === 1 ? GOLD : ACCENT, [top, bot], false, false)
        flap.surf(DARK, [top.map(([x, y, z]) => [x, y, z - 14]), bot.map(([x, y, z]) => [x, y, z - 12])], false, true)
        flap.rbox(LIGHT, span * 0.44, 52, 10, span * 0.54, 10, 5, 1, CORE, 0, 0, 0.18, LIGHT)
        flap.done()
      }
    }

    return kit.modules
  }
}
