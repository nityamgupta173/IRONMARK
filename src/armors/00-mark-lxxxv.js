import {
  sin, cos, PI, abs,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  makeBuilder, assemblyOffset
} from './helpers.js'

const TAU = PI * 2

// Helper: build a crisp multi-layered Lightning-Refocuser emitter pod facing -Z (or angled via parent/offset).
function addRefocuserPod(b, cx, cy, cz, r, tiltY = 0) {
  // Stepped cylindrical housing angled slightly outward/rearward along the wing sweep
  const dirZ = -1
  b.lathe(DARK, cx, cy, cz, [
    [16, r * 0.62, DARK],
    [6, r * 0.88, EDGE],
    [-4, r * 1.0, GOLD],
    [-16, r * 0.96, DARK],
    [-22, r * 0.84, BRASS]
  ], 18, 0, true, false)
  // Rear glowing collector ring (visible from behind in 3rd-person flight camera!)
  b.polyRing(GOLD, cx, cy, cz + 18, r * 0.94, r * 0.68, -6, 6, PI / 6, BRASS)
  b.torus(BRASS, cx, cy, cz + 18, r * 0.68, 2.6, 18, 6, 0)
  b.torus(LIGHT, cx, cy, cz + 19, r * 0.56, 2.2, 18, 6, 0)
  b.polyDisc(LIGHT, cx, cy, cz + 17.5, r * 0.54, 16, 0)
  b.polyDisc(CORE, cx, cy, cz + 19.5, r * 0.28, 12, 0)
  // Front-facing aperture bezel (visible from front hero showcase camera!)
  b.polyRing(GOLD, cx, cy, cz - 22, r * 0.98, r * 0.68, 7, 6, PI / 6, BRASS)
  b.torus(LIGHT, cx, cy, cz - 22.5, r * 0.54, 2.0, 18, 6, 0)
  b.polyDisc(LIGHT, cx, cy, cz - 21.5, r * 0.52, 16, 0)
  b.polyDisc(CORE, cx, cy, cz - 23.2, r * 0.26, 12, 0)
  // 3 radial emitter stabilizing prongs around the rear & front lenses
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + PI / 6 + tiltY * 0.2
    const ox = cos(a) * r * 0.86, oy = sin(a) * r * 0.86
    const ix = cos(a) * r * 0.34, iy = sin(a) * r * 0.34
    b.rod(DARK, [cx + ox, cy + oy, cz + 20.5], [cx + ix, cy + iy, cz + 20.5], 2.4, 2.0, 6)
    b.rod(DARK, [cx + ox, cy + oy, cz + dirZ * 24], [cx + ix, cy + iy, cz + dirZ * 24], 2.4, 2.0, 6)
  }
}

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 0,
  slug: "mark-lxxxv",
  title: "Mark LXXXV",
  spec: "Nanotech · Final Armor",
  mark: "MK 85",
  codename: "LXXXV",
  film: "Avengers: Endgame",
  group: "core",
  cruise: 35,
  boost: 102,
  damage: 1,
  charge: 0.165,
  jet: [1,1,1],
  scale: 1,
  throttle: 4.1,
  run: 6.9,
  sprint: 12.6,
  carry: 0.88,
  gauntlet: 1,
  guard: 0.18,
  tip: "Final nanotech armor with lightning-refocused Unibeam.",
  underwater: true,
  waterLimit: Infinity,
  // Hotrod Endgame crimson, rich polished gold, charcoal-grey nanotech under-plating, brushed titanium trim.
  finish: [
    0x0a090e, // 0 RUBBER  - deep matte joint elastomer
    0x2f2d35, // 1 DARK    - Endgame charcoal-grey nanotech under-frame
    0xb50a14, // 2 SHELL   - vibrant metallic hotrod crimson
    0x9397a0, // 3 EDGE    - machined brushed titanium highlight/fasteners
    0xd91722, // 4 ACCENT  - high-gloss ruby crimson bevel plates
    0x5a070d, // 5 UNDER   - deep shaded crimson return walls
    0x07060b, // 6 VENT    - obsidian recessed vent cavity
    0x7ae2ff, // 7 LIGHT   - Arc cyan-blue glow (UNCHANGED)
    0xe0fcff, // 8 CORE    - crisp ice-white-cyan reactor core
    0xc89636, // 9 BRASS   - burnished antique gold trim
    0xeec254, // 10 GOLD   - polished Endgame gold plating
    0x8c6521  // 11 ALLOY  - deep shaded bronze-gold
  ],
  // Classic-comic Endgame color blocking: gold shoulders (2), thighs (3), and biceps (4).
  zonePalette: [0,0,[0xe0b24a,2],[0xe0b24a,2],[0xe0b24a,2],0,0,0,0,0,0,0],
  loadout: {
    flight: "nano",
    lmb: "Nano-Repulsor",
    rmb: "Focus Lasers",
    s1: "Lightning Unibeam",
    s2: "Nano-Missiles",
    s3: "Nano-Plasma Jet",
    s4: "Nano-Blade Sweep",
    s5: "Nano-Shield",
    q: "Energy Shock",
    x: "Overload",
    lmbMode: "repulsor",
    rmbMode: "laser",
    s1Mult: 1.35,
    s2Count: 6,
    qRadius: 17,
    flameMult: 1
  },
  signature: {
    name: "Nano Lightning Refocuser",
    kind: "lightning_burst",
    cooldown: 12,
    duration: 1.4,
    color: 0x5be8ff,
    desc: "Fans 6 dorsal emitters to discharge branching high-voltage arcs."
  },
  build(bones, kit) {
    const {head, spine, hip, limbs} = bones

    // ── 1. REFINED HEX-BEZEL ENDGAME ARC REACTOR (spine) ──
    {
      const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
      })
      // Recessed backing pad anchoring flush into chest recess
      rt.lathe(VENT, 0, 0, 4, [[2, 82, DARK], [-8, 84, DARK], [-20, 79, BRASS], [-27, 74, DARK]], 6, 0, true, false)
      // Outer chamfered gold hex housing with subtle titanium flange
      rt.polyRing(GOLD, 0, 0, -28, 74, 54, 13, 6, 0, BRASS)
      rt.polyRing(BRASS, 0, 0, -24, 79, 71, 11, 6, 0, DARK)
      rt.polyRing(DARK, 0, 0, -30, 56, 48, 8, 24, 0, VENT)
      // Smooth circular nanotech iris lens inside the hex frame
      rt.torus(BRASS, 0, 0, -29.5, 48, 5.2, 32, 8, 0)
      rt.torus(EDGE, 0, 0, -31.5, 43.5, 2.2, 32, 6, 0)
      rt.torus(LIGHT, 0, 0, -28.5, 41.5, 2.6, 32, 6, 0)
      rt.polyDisc(LIGHT, 0, 0, -27.5, 43, 30, 0)
      rt.polyDisc(CORE, 0, 0, -30.2, 23, 24, 0)
      // 6 precision turbine vanes + corner hex fasteners
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + PI / 6
        rt.rod(DARK, [cos(a) * 23, sin(a) * 23, -31.2], [cos(a) * 49, sin(a) * 49, -31.2], 2.8, 2.4, 8)
        rt.cyl(EDGE, cos(a) * 63, sin(a) * 63, -30.5, 3.2, 2.8, 5, 6, 0)
        // Outer vertex bevel lug tabs joining the hex to the red chest armor
        const va = i * TAU / 6
        rt.rbox(DARK, cos(va) * 77, sin(va) * 77, -14, 14, 12, 16, 2.5, BRASS, 0, 0, va, VENT)
      }
      // Flanking horizontal sternum tie conduits seating the RT seamlessly into the pecs
      for (const side of [-1, 1]) {
        rt.rod(GOLD, [side * 72, 18, -14], [side * 102, 28, -4], 5.5, 4.2, 8)
        rt.rod(DARK, [side * 72, -16, -12], [side * 96, -24, -2], 4.8, 3.8, 8)
      }
      rt.done()
    }

    // ── 2. CENTRAL DORSAL SPINE CRADLE (holds Nano Lightning Refocuser wings) ──
    {
      const cr = makeBuilder(kit, spine, 1, [0, 412, 182], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 412, 182], st.assembly, 1.18, 0, 0.08, 0.28)
      })
      // Contoured vertical dorsal spine fairing hugging the upper back
      const spineRows = []
      const specs = [
        [-152, 46, 22, 18],
        [-92, 62, 28, 26],
        [-18, 82, 34, 34],
        [46, 94, 32, 30],
        [98, 66, 24, 22]
      ]
      for (const [y, hw, zFront, zBack] of specs) {
        spineRows.push([
          [-hw, y, zFront],
          [-hw * 0.65, y, zBack],
          [0, y, zBack + 12],
          [hw * 0.65, y, zBack],
          [hw, y, zFront]
        ])
      }
      cr.surf(DARK, spineRows, false, false)
      // Crimson dorsal armor carapace with crisp gold bevel rails
      cr.rbox(SHELL, 0, 26, 36, 96, 128, 24, 8, GOLD, -0.06, 0, 0, UNDER)
      cr.rbox(GOLD, 0, 82, 32, 64, 24, 26, 6, BRASS, -0.18, 0, 0, DARK)
      cr.rbox(GOLD, 0, -96, 30, 56, 44, 24, 6, BRASS, 0.14, 0, 0, DARK)
      // Vertical glowing lightning capacitor spine busbar
      cr.rbox(VENT, 0, -14, 46, 24, 152, 10, 2.5, EDGE, 0, 0, 0, DARK)
      cr.rod(LIGHT, [0, 52, 50], [0, -78, 48], 5.2, 4.4, 10)
      cr.rod(CORE, [0, 48, 52.5], [0, -74, 50.5], 2.5, 2.2, 8)
      // Twin upper hex pivot hubs where the left/right Refocuser arms hinge
      for (const side of [-1, 1]) {
        cr.cyl(DARK, side * 86, 18, 18, 26, 22, 28, 6, 1)
        cr.torus(GOLD, side * 98, 18, 18, 20, 4.5, 16, 6, 1)
        cr.cyl(EDGE, side * 102, 18, 18, 10, 10, 8, 6, 1)
        // Lower spine anchor rods connecting down to the waist armor
        cr.rod(BRASS, [side * 34, -84, 24], [side * 52, -168, 12], 8.5, 6.5, 8)
      }
      cr.done()
    }

    // ── 3. SUBTLE HIP / ABDOMINAL ENDGAME BELT TRIM ──
    {
      const bt = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.90, 0, -0.02, -0.08)
      })
      for (const side of [-1, 1]) {
        // Sleek V-tapered gold hip accent panels framing the crimson codpiece
        bt.rbox(GOLD, side * 66, 64, -142, 74, 18, 16, 4.5, BRASS, 0.14, -side * 0.28, -side * 0.24, UNDER)
        bt.rbox(DARK, side * 138, 42, -96, 66, 24, 18, 4.5, EDGE, 0.08, -side * 0.85, -side * 0.16, RUBBER)
        bt.rbox(GOLD, side * 158, 24, -18, 18, 56, 76, 5, BRASS, 0, 0, side * 0.14, UNDER)
      }
      bt.rbox(GOLD, 0, 44, -154, 48, 20, 18, 5, BRASS, 0.18, 0, 0, UNDER)
      bt.rbox(DARK, 0, 50, 144, 118, 26, 20, 5, GOLD, -0.14, 0, 0, RUBBER)
      bt.done()
    }

    // ── 4. SYMMETRIC LEFT/RIGHT SCULPTED SUB-ASSEMBLIES ──
    for (const limb of limbs) {
      const s = limb.s

      // 4A. HELMET ENHANCEMENTS (sleek stepped ear hubs, crown crest, temple trim)
      {
        const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
        })
        // Multi-ring stepped Endgame ear actuator hub
        hd.lathe(DARK, 94, 120, 2, [[-8, 24, DARK], [2, 22, GOLD], [9, 18, BRASS], [13, 13, EDGE]], 20, 1, false, true)
        hd.torus(GOLD, 100, 120, 2, 19, 3.6, 22, 8, 1)
        hd.cyl(EDGE, 105, 120, 2, 9.5, 8.5, 6, 14, 1)
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6
          hd.cyl(BRASS, 103.5, 120 + sin(a) * 15, 2 + cos(a) * 15, 1.8, 1.8, 4, 6, 1)
        }
        // Aerodynamic sagittal crown crest & gold twin bevel rails
        hd.rbox(SHELL, 0, 222, 14, 24, 12, 94, 4, GOLD, 0.05, 0, 0, UNDER)
        hd.rbox(GOLD, 13.5, 220, 12, 4.5, 7, 82, 1.5, BRASS, 0.05, 0, -0.25, UNDER)
        // Subtle swept temple cheek accent ridge
        hd.rod(GOLD, [88, 152, -16], [76, 178, -56], 3.2, 2.4, 8)
        hd.rod(BRASS, [88, 92, -18], [76, 76, -54], 2.8, 2.2, 8)
        hd.done()
      }

      // 4B. TORSO HARDWARE (muscular clavicle yoke, oblique ribs, micro-vents)
      {
        const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
        })
        // Iconic Endgame sculpted gold clavicle yoke sweeping over the upper pecs
        const yoke = [
          [[68, 468, -160], [72, 456, -166], [78, 448, -158]],
          [[108, 488, -144], [114, 472, -152], [122, 462, -142]],
          [[148, 502, -110], [156, 488, -118], [164, 478, -106]],
          [[168, 496, -54], [176, 484, -56], [182, 476, -42]],
          [[158, 488, 8], [166, 476, 12], [170, 468, 22]]
        ]
        tr.surf(GOLD, yoke, false, true)
        // Beveled titanium/charcoal clavicle seam accent + recessed vent slot
        tr.rod(BRASS, [68, 466, -160], [158, 498, -104], 9.5, 7.5, 10)
        tr.rbox(DARK, 124, 504, -52, 34, 14, 42, 3.5, GOLD, 0.12, -0.18, -0.22, VENT)
        tr.cyl(LIGHT, 134, 496, -72, 5.5, 5.0, 5, 10, 0)
        // Sleek muscular oblique & lower-pec gold/charcoal framing bands
        tr.rod(GOLD, [58, 256, -166], [126, 282, -140], 6.8, 5.4, 10)
        tr.rod(DARK, [62, 232, -162], [134, 254, -134], 5.5, 4.6, 8)
        tr.rod(BRASS, [66, 202, -154], [138, 220, -124], 5.2, 4.2, 8)
        // Sculpted crimson/charcoal lateral rib flank armor hugging the waist taper
        tr.rbox(SHELL, 142, 238, -82, 24, 72, 68, 6, GOLD, 0.08, -0.62, -0.16, UNDER)
        tr.rbox(DARK, 146, 174, -68, 22, 54, 62, 5, BRASS, 0.06, -0.66, -0.14, RUBBER)
        // Upper rear trapezius armor rib meeting the dorsal Refocuser cradle
        tr.rbox(SHELL, 118, 498, 106, 62, 38, 78, 8, GOLD, -0.22, 0.24, -0.28, UNDER)
        tr.rbox(DARK, 122, 488, 142, 42, 22, 26, 4.5, BRASS, -0.28, 0.22, -0.26, VENT)
        // Sleek subtle glowing side vent under the pectoral sweep
        tr.rbox(VENT, 148, 326, -124, 16, 42, 22, 2.5, GOLD, 0.08, -0.46, -0.12, DARK)
        tr.rod(LIGHT, [152, 342, -130], [154, 310, -128], 2.6, 2.4, 6)
        tr.done()
      }

      // 4C. PAULDRONS / SHOULDERS (gold base + crisp crimson chevron trim + lateral vent)
      {
        const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
          m.position.y += k.hit * 0.018
          m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
        })
        // Curved sleek deltoid armor lame hugging the Titan shoulder cap (NO balloon!)
        const pRows = []
        const pSpecs = [
          [72, 66, 56, 12],
          [94, 28, 66, 14],
          [102, -18, 62, 13],
          [92, -62, 46, 10]
        ]
        for (const [x, y, hz, thick] of pSpecs) {
          pRows.push([
            [x - thick * 0.6, y, -hz],
            [x + thick * 0.7, y, -hz * 0.45],
            [x + thick, y, 0],
            [x + thick * 0.7, y, hz * 0.45],
            [x - thick * 0.6, y, hz]
          ])
        }
        sh.surf(SHELL, pRows, false, false)
        // Gold chamfered outer border torus & lateral circular thruster/vent port
        sh.torus(GOLD, 102, -16, 0, 52, 6.2, 24, 8, 1, -0.65, PI * 0.92)
        sh.torus(BRASS, 104, -18, 0, 42, 3.8, 22, 6, 1, -0.45, PI * 0.72)
        sh.lathe(DARK, 102, -18, 0, [[-4, 24, DARK], [4, 22, GOLD], [9, 17, EDGE]], 18, 1, false, true)
        sh.cyl(LIGHT, 108, -18, 0, 10, 10, 5, 14, 1)
        // Crisp upper shoulder ridge cap transitioning from gold collar
        sh.rbox(GOLD, 64, 58, 0, 52, 16, 68, 5, BRASS, 0, 0, -0.48, UNDER)
        sh.done()
      }

      // 4D. UPPER ARM / BICEP (gold Titan base + sleek crimson cuff & tricep rail)
      {
        const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
        })
        ba.torus(SHELL, 0, -138, 0, 80, 6.5, 22, 6, 2, -0.5, PI * 0.95)
        ba.rbox(DARK, 80, -172, 14, 18, 86, 36, 4.5, GOLD, 0, 0.12, 0.06, RUBBER)
        ba.rbox(SHELL, 82, -238, 0, 16, 44, 56, 4, BRASS, 0, 0, -0.05, UNDER)
        // Precision machined elbow pivot cap flanking the joint
        ba.torus(DARK, 2, -296, 0, 68, 6.5, 20, 6, 2)
        ba.done()
      }

      // 4E. FOREARM / GAUNTLET (crimson base + sculpted gold outer ridge, repulsor conduit & double wrist cuff)
      {
        const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
          m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
        })
        // Lofted contoured outer forearm fairing (sleek Endgame tapered gauntlet ridge)
        const fRows = [
          [[68, 86, -26], [84, 88, 0], [68, 86, 28]],
          [[76, 44, -36], [92, 46, 0], [74, 44, 38]],
          [[74, -18, -34], [90, -18, 0], [72, -18, 36]],
          [[66, -74, -28], [80, -74, 0], [66, -74, 28]]
        ]
        el.surf(GOLD, fRows, false, false)
        // Sleek inset crimson spine panel & recessed glowing repulsor capacitor vein
        el.rbox(SHELL, 86, 4, 0, 14, 128, 38, 4.5, BRASS, 0, 0, 0.04, UNDER)
        el.rbox(VENT, 91, 6, -8, 8, 108, 12, 2, DARK, 0, 0, 0.04, DARK)
        el.rod(LIGHT, [93, 56, -8], [88, -46, -8], 3.4, 2.8, 10)
        el.rod(CORE, [94.5, 52, -8], [89.5, -42, -8], 1.6, 1.4, 8)
        // Wrist emitter node
        el.cyl(DARK, 84, -46, 12, 11, 10, 8, 14, 1)
        el.cyl(LIGHT, 89, -46, 12, 6.2, 6.2, 5, 12, 1)
        // Double-tiered Endgame wrist stabilizer collars (clear of wrist joint at y=-152)
        el.torus(GOLD, 4, -84, 0, 68, 5.2, 26, 8, 2)
        el.torus(DARK, 4, -96, 0, 63, 4.8, 24, 6, 2)
        // Angled elbow olecranon guard fairing
        el.rbox(DARK, 68, 92, 28, 28, 42, 42, 6, GOLD, 0.24, 0.16, 0.14, RUBBER)
        el.done()
      }

      // 4F. THIGH (gold base + sleek crimson side panel & knee hinge cap)
      {
        const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
        })
        th.rbox(SHELL, 88, 36, -12, 24, 168, 66, 7, GOLD, 0, 0, 0.05, UNDER)
        th.rbox(DARK, 94, 42, -16, 12, 118, 26, 3.5, BRASS, 0, 0, 0.05, RUBBER)
        th.torus(SHELL, 4, 148, 0, 92, 6.0, 22, 6, 2, -0.5, PI * 0.9)
        // Outer knee hinge disc right beside knee pivot (y=-241 in th space)
        th.lathe(DARK, 76, -238, 0, [[-4, 34, DARK], [6, 30, GOLD], [12, 22, EDGE]], 20, 1, false, true)
        th.torus(BRASS, 82, -238, 0, 28, 4.2, 20, 6, 1)
        th.done()
      }

      // 4G. SHIN / CALF GREAVE (crimson base + sculpted gold outer greave rib, knee chevron & calf thrusters)
      {
        const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
          m.rotation.x = -0.05 * k.glide
        })
        // Sleek sculpted outer greave fairing wrapping from knee down to ankle collar
        const gRows = [
          [[68, 92, -32], [84, 92, 0], [72, 92, 34]],
          [[74, 18, -36], [90, 18, 0], [76, 18, 38]],
          [[70, -68, -32], [84, -68, 0], [72, -68, 34]],
          [[62, -148, -24], [74, -148, 0], [64, -148, 26]]
        ]
        kn.surf(GOLD, gRows, false, false)
        kn.rbox(SHELL, 82, -14, -2, 16, 164, 36, 5, BRASS, 0, 0, -0.04, UNDER)
        // Sculpted front knee-cap poleyn chevron
        kn.rbox(GOLD, 0, 138, -104, 84, 46, 26, 7, BRASS, -0.18, 0, 0, UNDER)
        kn.rbox(SHELL, 0, 126, -112, 52, 26, 18, 4.5, GOLD, -0.16, 0, 0, UNDER)
        // Twin swept rear calf stabilizer fins + recessed micro-thruster vents
        kn.rbox(DARK, 36, 26, 118, 32, 122, 32, 6, GOLD, -0.12, 0.18, 0, VENT)
        kn.rbox(DARK, -26, 26, 116, 28, 116, 30, 5.5, BRASS, -0.12, -0.16, 0, VENT)
        kn.rod(LIGHT, [36, 62, 132], [36, -16, 126], 3.0, 2.4, 8)
        // Fitted double ankle gimbal collar
        kn.torus(GOLD, 2, -206, 0, 68, 5.5, 24, 8, 2)
        kn.torus(DARK, 2, -220, 0, 64, 4.5, 22, 6, 2)
        kn.done()
      }

      // 4H. BOOT (sleek Endgame ankle disc, instep strap, beveled toe bumper & heel spur)
      {
        const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
        })
        bt.rbox(GOLD, 0, -28, -94, 112, 22, 74, 6, BRASS, 0.34, 0, 0, UNDER)
        bt.rbox(SHELL, 0, -64, -158, 124, 42, 74, 10, GOLD, 0.16, 0, 0, UNDER)
        bt.rbox(DARK, 0, -82, -172, 92, 18, 42, 4, EDGE, 0.08, 0, 0, RUBBER)
        // Outer brushed titanium ankle hinge disc
        bt.cyl(DARK, 72, -36, 8, 28, 26, 14, 18, 1)
        bt.torus(GOLD, 78, -36, 8, 24, 3.6, 18, 6, 1)
        bt.cyl(EDGE, 81, -36, 8, 11, 11, 5, 12, 1)
        // Sculpted flight-stabilizer heel spur
        bt.rbox(DARK, 0, -76, 86, 88, 34, 38, 6, GOLD, -0.14, 0, 0, RUBBER)
        bt.done()
      }

      // 4I. ARTICULATED DORSAL NANO LIGHTNING REFOCUSER WINGS (signature Mark LXXXV showpiece!)
      {
        const wg = makeBuilder(kit, spine, s, [96, 428, 192], (m, side, k, st) => {
          assemblyOffset(m, side, [96, 428, 192], st.assembly, 1.16, 0.16, 0.08, 0.28)
          const flare = st.statue ? 0.14 : st.showcase ? 0.28 : (0.16 + 0.84 * Math.min(1, k.glide * 1.35 + k.boost * 0.45))
          m.rotation.set(
            -0.10 - 0.14 * flare - 0.08 * k.boost,
            -side * (0.28 - 0.10 * flare),
            side * (-0.08 - 0.34 * flare)
          )
        })
        // Heavy articulated root hinge pylon linking spine cradle to the curved emitter arch
        wg.rbox(DARK, 28, 12, 10, 68, 46, 36, 8, GOLD, 0.08, -0.14, 0.22, VENT)
        wg.rod(BRASS, [16, -8, 14], [116, 76, 32], 13, 10, 10)
        wg.rod(GOLD, [18, 22, 12], [186, 178, 36], 11, 8, 10)
        wg.rod(DARK, [22, -24, 16], [162, -28, 32], 10, 8, 10)

        // Swept curved multi-segment wing shroud arching cleanly around the 3 emitter pods
        const wingRows = [
          [[-6, -98, 2], [22, -62, 18], [58, 18, 24], [88, 118, 22], [108, 186, 16]],
          [[28, -96, 8], [78, -56, 28], [134, 24, 34], [182, 126, 30], [216, 206, 22]],
          [[54, -74, 2], [116, -34, 18], [186, 38, 24], [242, 132, 20], [278, 198, 12]],
          [[46, -52, -10], [104, -18, 2], [166, 46, 6], [220, 126, 4], [254, 182, -2]]
        ]
        wg.surf(SHELL, wingRows, false, true)

        // Crisp beveled gold leading-edge airfoil spine & outer wingtip blade
        wg.plate(GOLD, [[16, 18], [114, 152], [272, 214], [248, 168], [136, 98], [46, -18]], 26, 12, BRASS, 0.08, 0, UNDER)
        wg.plate(SHELL, [[22, -104], [88, -68], [212, 34], [248, 114], [184, 58], [62, -48]], 16, 16, GOLD, 0.08, 0, UNDER)
        // Slim glowing cyan energy vein tracing the arch connecting all 3 refocuser pods!
        wg.rod(LIGHT, [78, -32, 34], [156, 52, 38], 4.2, 3.8, 8)
        wg.rod(LIGHT, [156, 52, 38], [222, 158, 34], 3.8, 3.2, 8)
        wg.rod(CORE, [80, -30, 36.5], [158, 54, 40.5], 2.0, 1.8, 6)
        wg.rod(CORE, [158, 54, 40.5], [222, 158, 36.5], 1.8, 1.6, 6)

        // 3 iconic Nano Lightning Refocuser emitter pods per wing (6 total!)
        addRefocuserPod(wg, 84, -36, 30, 26, 0.25)
        addRefocuserPod(wg, 156, 52, 34, 30, 0.1)
        addRefocuserPod(wg, 224, 158, 30, 27, -0.15)

        // Secondary swept lower outer blade fin
        wg.plate(DARK, [[88, -56], [198, -118], [234, -84], [138, -16]], 18, 12, GOLD, 0.06, 0, VENT)
        wg.plate(LIGHT, [[106, -54], [210, -96], [192, -82], [102, -44]], 24, 4, LIGHT, 0, 0, LIGHT)

        // Twin integrated lower dorsal flight thruster bell nozzles
        for (const [nx, ny, nz, nr] of [[24, -108, 20, 21], [72, -86, 20, 17]]) {
          wg.lathe(DARK, nx, ny, nz, [
            [-28, nr * 1.12, EDGE],
            [-14, nr * 0.86, DARK],
            [6, nr * 1.02, BRASS],
            [26, nr * 0.88, DARK]
          ], 18, 2, false, true)
          wg.torus(BRASS, nx, ny - 24, nz, nr * 1.05, 2.5, 18, 6, 2)
          wg.cyl(LIGHT, nx, ny - 28, nz, nr * 0.72, nr * 0.56, 8, 14, 2)
        }
        wg.done()
      }

      // 4J. DEPLOYABLE LOWER AIR-BRAKE FLAPS (spine, s = ±1)
      {
        const ab = makeBuilder(kit, spine, s, [76, 266, 168], (m, side, k, st) => {
          assemblyOffset(m, side, [76, 266, 168], st.assembly, 1.14, 0.12, 0.04, 0.22)
          const open = 0.08 + 0.34 * k.glide + 0.42 * k.brake
          m.rotation.set(-0.18 - open * 0.55, -side * (0.14 + open * 0.25), side * (-0.08 - open * 0.22))
        })
        ab.plate(SHELL, [[-24, 52], [38, 68], [62, -56], [-18, -74]], 18, 16, GOLD, 0.06, 0, UNDER)
        ab.plate(DARK, [[-12, 26], [28, 36], [42, -32], [-6, -42]], 23, 8, BRASS, 0.06, 0, VENT)
        ab.rod(LIGHT, [6, 22, 26], [18, -28, 26], 2.5, 2.2, 6)
        ab.done()
      }
    }

    return kit.modules
  }
}
