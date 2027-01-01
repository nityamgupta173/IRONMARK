import {
  sin, cos, PI,
  RUBBER, DARK, SHELL, EDGE, ACCENT, UNDER, VENT, LIGHT, CORE, BRASS, GOLD, ALLOY,
  makeBuilder, assemblyOffset
} from './helpers.js'

const TAU = PI * 2

// Isolated armor module (owned by one Phase 1 agent — safe for parallel work).
export default {
  index: 26,
  slug: "war-machine-mk-i",
  title: "War Machine Mk I",
  spec: "Tactical · Heavy Ordnance",
  mark: "WM 01",
  codename: "War Machine",
  film: "Iron Man 2",
  group: "heavy",
  cruise: 31,
  boost: 98,
  damage: 1.18,
  charge: 0.18,
  jet: [1.38,0.83,1.42],
  scale: 1,
  throttle: 3.9,
  run: 6.5,
  sprint: 11.8,
  carry: 0.55,
  gauntlet: 1,
  guard: 0.22,
  tip: "LMB fires shoulder M134 Minigun. RMB fires twin autocannon. [1] Ex-Wife missile.",
  underwater: false,
  waterLimit: 14,
  // Hot Toys MMS331D13 tactical matte gunmetal, brushed steel/silver, crimson red optics/markings, muted brass 7.62mm ammo.
  finish: [
    0x0b0c0f, // 0 RUBBER  - matte black hydraulic lines & joint seals
    0x23272e, // 1 DARK    - parkerized gunmetal weapon receivers
    0x394049, // 2 SHELL   - matte tactical dark gunmetal armor
    0xaeb8c4, // 3 EDGE    - brushed steel barrels, bolts & edge trims
    0xb8241d, // 4 ACCENT  - tactical crimson warning stripes & warhead tips
    0x1e2228, // 5 UNDER   - deep slate-charcoal armor returns
    0x060709, // 6 VENT    - matte black muzzle bores & vents
    0xff3c2e, // 7 LIGHT   - red Arc Reactor & optics (UNCHANGED)
    0xffcfc8, // 8 CORE    - hot white-red RT core
    0x9b8652, // 9 BRASS   - muted military brass 7.62mm cartridge belt
    0xbec7d2, // 10 GOLD   - brushed tactical silver faceplate & armor trim
    0x4c545e  // 11 ALLOY  - medium pewter-gunmetal contrast plating
  ],
  // Tactical contrast blocking: silver chest (1), thighs (3), biceps (4), boots (9), forearms (10); gunmetal shell elsewhere.
  zonePalette: [0,[0x9aa4b0,1],0,[0x9ca6b2,1],[0x9aa4b0,1],0,0,0,0,[0x7f8894,1],[0x88929e,1],0],
  // Strict opt-in MCU Iron Man 2 loadout: ballistic minigun, twin autocannon, Ex-Wife missile, Hammer barrage;
  // no wrist flamethrower (s3), no energy blade sweep (s4), and no deployable energy shield (s5).
  loadout: {
    flight: "standard",
    lmb: "M134 Minigun",
    rmb: "Twin Autocannon",
    s1: "Ex-Wife Missile",
    s2: "Hammer Barrage",
    s3: null,
    s4: null,
    s5: null,
    q: "Shock Mortar",
    x: "Overload",
    lmbMode: "minigun",
    rmbMode: "autocannon",
    s1Mode: "exwife",
    s1Mult: 1,
    s2Count: 6,
    qRadius: 20,
    flameMult: 1
  },
  signature: {
    name: "Ex-Wife Full Barrage",
    kind: "ex_wife_barrage",
    cooldown: 15,
    duration: 1.6,
    color: 0xff4822,
    desc: "Bunker-buster Ex-Wife missile backed by autocannon saturation."
  },
  build(bones, kit) {
    const {head, spine, hip, limbs} = bones

    // ── 1. BULKY RED TACTICAL ARC REACTOR (spine) ──
    {
      const rt = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
      })
      rt.lathe(DARK, 0, 0, 2, [[2, 92, DARK], [-10, 90, SHELL], [-22, 84, DARK], [-29, 77, EDGE]], 28, 0, true, false)
      rt.torus(EDGE, 0, 0, -28.5, 76, 8.2, 30, 10, 0)
      rt.torus(DARK, 0, 0, -31.5, 65, 5.2, 26, 8, 0)
      rt.polyRing(SHELL, 0, 0, -31, 66, 52, 9, 24, 0, DARK)
      rt.torus(LIGHT, 0, 0, -29.5, 50, 2.6, 28, 6, 0)
      rt.polyDisc(LIGHT, 0, 0, -29, 51, 28, 0)
      rt.polyDisc(CORE, 0, 0, -31.6, 27, 24, 0)
      // 10 radial red-accented turbine coil ribs + 8 outer perimeter retaining bolts
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10
        rt.rod(i % 2 ? ACCENT : DARK, [cos(a) * 28, sin(a) * 28, -32.8], [cos(a) * 63, sin(a) * 63, -32.8], 3.4, 2.8, 6)
      }
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + PI / 8
        rt.cyl(EDGE, cos(a) * 76, sin(a) * 76, -34, 3.6, 3.2, 6, 6, 0)
      }
      // Upper/lower heavy armored blast shrouds protecting the RT aperture
      rt.rbox(DARK, 0, 74, -22, 86, 16, 22, 3.5, EDGE, 0.25, 0, 0, UNDER)
      rt.rbox(DARK, 0, -74, -22, 74, 15, 22, 3.5, EDGE, -0.25, 0, 0, UNDER)
      rt.done()
    }

    // ── 2. HEAVY UTILITY HIP / BELT ARMOR (hip) ──
    {
      const bt = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.90, 0, -0.02, -0.06)
      })
      bt.rbox(DARK, 0, 48, -148, 86, 32, 32, 6, EDGE, 0.14, 0, 0, UNDER)
      bt.rbox(ACCENT, 0, 50, -162, 54, 8, 12, 1.5, EDGE, 0.14, 0, 0, DARK)
      bt.rbox(DARK, 0, 48, 146, 146, 38, 30, 6, SHELL, -0.14, 0, 0, RUBBER)
      for (const side of [-1, 1]) {
        bt.rbox(SHELL, side * 98, 56, -134, 82, 32, 26, 5, EDGE, 0.12, -side * 0.36, -side * 0.14, DARK)
        bt.rbox(DARK, side * 162, 16, -8, 28, 76, 108, 7, EDGE, 0, 0, side * 0.12, RUBBER)
        bt.rbox(ALLOY, side * 172, 22, -26, 16, 48, 42, 4, EDGE, 0, 0, side * 0.12, DARK)
        bt.cyl(EDGE, side * 178, 22, -26, 4.5, 4.5, 6, 6, 1)
      }
      bt.done()
    }

    // ── 3. CENTRAL DORSAL WEAPON HARNESS CRADLE (spine) ──
    {
      const hr = makeBuilder(kit, spine, 1, [0, 396, 186], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [0, 396, 186], st.assembly, 1.18, 0, 0.08, 0.24)
      })
      // Heavy armored backbone frame distributing both shoulder gun mounts + ammo drum load
      hr.rbox(DARK, 0, 26, 26, 186, 198, 62, 12, SHELL, 0, 0, 0, RUBBER)
      hr.rbox(SHELL, 0, 62, 54, 152, 86, 32, 8, EDGE, -0.06, 0, 0, DARK)
      hr.rbox(ACCENT, 0, 88, 68, 92, 10, 8, 2, EDGE, -0.06, 0, 0, DARK)
      // Cooling radiator louvers down center back
      for (let i = 0; i < 4; i++) {
        hr.rbox(ALLOY, 0, 4 - i * 24, 58, 106, 10, 14, 2, DARK, 0.22, 0, 0, VENT)
      }
      // Heavy bolted corner mounting bosses
      for (const side of [-1, 1]) {
        hr.cyl(EDGE, side * 86, 98, 42, 20, 18, 34, 14, 0)
        hr.cyl(DARK, side * 86, 98, 56, 12, 12, 14, 10, 0)
        // Twin angled hydraulic stabilizer struts connecting harness down to lower back
        hr.rod(EDGE, [side * 58, -68, 36], [side * 78, -162, 10], 11, 9, 8)
        hr.rod(DARK, [side * 58, -68, 36], [side * 66, -112, 24], 15, 14, 8)
      }
      hr.done()
    }

    // ── 4. LEFT-SHOULDER BELTED 6-BARREL M134 MINIGUN + AMMO DRUM BACKPACK (spine, s = +1) ──
    {
      const mount = makeBuilder(kit, spine, 1, [168, 498, 124], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [168, 498, 124], st.assembly, 1.18, 0.14, 0.08, 0.18)
      })
      // Articulated heavy robotic weapon arm + hydraulic recoil damper
      mount.rod(DARK, [-32, -46, 52], [28, 138, -86], 25, 22, 14)
      mount.rod(EDGE, [-14, -22, 32], [44, 104, -70], 11, 10, 10)
      mount.cyl(EDGE, -32, -46, 52, 32, 30, 38, 16, 1)
      mount.cyl(DARK, 28, 138, -86, 30, 28, 42, 16, 1)
      // Heavy parkerized M134 receiver housing, feed tray, top sight rail & ejection chute
      mount.rbox(SHELL, 32, 152, -108, 114, 98, 184, 14, EDGE, 0, 0, 0, DARK)
      mount.rbox(DARK, -12, 138, -86, 40, 68, 126, 7, EDGE, 0, 0, 0, RUBBER)
      mount.rbox(ACCENT, 32, 202, -106, 62, 12, 146, 3, EDGE, 0, 0, 0, DARK)
      mount.rbox(ALLOY, 88, 148, -98, 20, 48, 92, 4, DARK, 0, 0, 0, RUBBER) // shell deflector
      mount.rbox(DARK, 32, 212, -148, 32, 24, 58, 4, EDGE, 0, 0, 0, DARK) // laser optic box
      mount.cyl(LIGHT, 32, 212, -178, 7, 7, 6, 10, 0) // red laser lens
      // Rear M134 electric drive motor canister
      mount.lathe(DARK, 32, 152, -12, [[-18, 44, EDGE], [-4, 48, DARK], [28, 44, DARK], [38, 32, ALLOY]], 20, 0, true, true)
      // Armored cylindrical dorsal 7.62mm ammo drum backpack with bolted flanges & carry rail
      mount.lathe(DARK, -46, -100, 92, [
        [-102, 54, EDGE],
        [-88, 68, DARK],
        [-40, 70, SHELL],
        [40, 70, SHELL],
        [88, 68, DARK],
        [102, 54, EDGE]
      ], 26, 2, true, true)
      mount.torus(EDGE, -46, -100, 92, 69, 8.0, 24, 8, 2)
      mount.torus(EDGE, -46, -24, 92, 69, 6.5, 24, 6, 2)
      mount.torus(DARK, -46, -176, 92, 66, 6.5, 24, 6, 2)
      mount.rbox(ALLOY, -46, -100, 162, 52, 142, 18, 4, EDGE, 0, 0, 0, DARK)
      mount.rbox(ACCENT, -46, -100, 172, 36, 12, 6, 1.5, EDGE, 0, 0, 0, DARK)
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6
        mount.cyl(EDGE, -46 + cos(a) * 56, 2, 92 + sin(a) * 56, 4.5, 4.5, 8, 6, 2)
      }
      // Articulated 16-link curved 7.62mm brass ammunition belt feeding from drum into receiver!
      for (let i = 0; i < 16; i++) {
        const f = i / 15
        const arch = sin(f * PI) * 28
        const bx = -46 + f * 38 + arch * 0.45
        const by = -18 + f * 156 + arch * 0.15
        const bz = 92 - f * 168 + arch * 0.25
        // Steel disintegrating link clip + brass cartridge casing + silver projectile tip
        mount.rbox(DARK, bx, by, bz, 26, 9, 14, 1.5, EDGE, 0.25 - f * 0.4, 0, 0.2, RUBBER)
        mount.cyl(BRASS, bx, by + 2, bz, 4.8, 4.6, 26, 10, 1)
        mount.cyl(EDGE, bx + 15, by + 2, bz, 4.0, 1.5, 8, 8, 1)
      }
      mount.done()

      // Rotating 6-barrel M134 Minigun cluster (CRITICAL: userData.weaponAnchor = 'minigun', parent = spine!)
      // Muzzle origin in main.js is local (0, 0, -0.30) m => (0, 0, -300) mm.
      const gun = makeBuilder(kit, spine, 1, [200, 650, -34], (m, _s, k, st) => {
        assemblyOffset(m, 1, [200, 650, -34], st.assembly, 1.18, 0.14, 0.08, 0.18)
        m.rotation.z = k.rotor
        m.rotation.x = (st.sightPitch || 0) * k.hit
      })
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6
        const bx = cos(a) * 28, by = sin(a) * 28
        gun.cyl(EDGE, bx, by, -148, 9.5, 8.8, 290, 14, 0)
        gun.cyl(DARK, bx, by, -296, 11.8, 11.4, 20, 14, 0)
        gun.torus(EDGE, bx, by, -304, 9.8, 2.2, 12, 6, 0)
        gun.cyl(VENT, bx, by, -305.5, 6.2, 6.2, 3, 10, 0)
      }
      // Central stabilizer spindle + 4 machined multi-ring barrel clamps
      gun.cyl(DARK, 0, 0, -148, 13, 13, 286, 12, 0)
      for (const [cz, cr, cw, col] of [
        [-252, 43.5, 18, DARK],
        [-192, 44.5, 13, EDGE],
        [-136, 45.5, 17, SHELL],
        [-40, 48, 28, DARK]
      ]) {
        gun.cyl(col, 0, 0, cz, cr, cr, cw, 24, 0)
        gun.torus(EDGE, 0, 0, cz - cw * 0.45, cr + 1.5, 2.0, 22, 6, 0)
      }
      gun.cyl(LIGHT, 0, 0, -298, 11.5, 9.5, 8, 14, 0)
      const gm = gun.done()
      gm.userData.weaponAnchor = 'minigun'
    }

    // ── 5. RIGHT-SHOULDER TWIN AUTOCANNON + EX-WIFE MISSILE BAY (spine, s = -1) ──
    {
      // CRITICAL: userData.weaponAnchor = 'autocannon', parent = spine!
      // main.js autocannon muzzle = local (-0.026, 0.152, -0.326) m => builder (+26, 152, -326) mm (since s = -1).
      // pilot-actions.js Ex-Wife origin = local (-0.026, 0.112, -0.208) m => builder (+26, 112, -208) mm.
      const pod = makeBuilder(kit, spine, -1, [168, 504, 122], (m, _s, _k, st) => {
        assemblyOffset(m, -1, [168, 504, 122], st.assembly, 1.18, 0.14, 0.08, 0.18)
      })
      // Heavy articulated pivot boom arm & hydraulic pitch actuator
      pod.rod(DARK, [-28, -44, 48], [26, 124, -84], 23, 19, 14)
      pod.rod(EDGE, [-14, -22, 26], [36, 94, -68], 9.5, 9, 10)
      pod.cyl(EDGE, -28, -44, 48, 28, 26, 34, 16, 1)
      // Heavy armored pod housing + top stencil stripe + side rangefinder optic + hinged bay door
      pod.rbox(SHELL, 26, 136, -104, 132, 92, 154, 14, EDGE, 0, 0, 0, DARK)
      pod.rbox(DARK, 26, 184, -104, 88, 18, 124, 4, EDGE, 0, 0, 0, RUBBER)
      pod.rbox(ACCENT, 26, 194, -106, 56, 7, 98, 1.5, EDGE, 0, 0, 0, DARK)
      pod.rbox(ALLOY, 94, 136, -112, 22, 56, 98, 5, DARK, 0, 0, 0, RUBBER) // laser rangefinder pod
      pod.cyl(LIGHT, 94, 146, -162, 6.5, 6.5, 6, 10, 0)
      pod.rbox(DARK, -40, 134, -82, 26, 62, 104, 5, EDGE, 0, 0, 0, RUBBER) // ammo box
      // Twin heavy 20mm autocannon barrels flanking builder x = +26 (-4 and +56), y = +152, ending at z = -326
      for (const bx of [-4, 56]) {
        pod.cyl(DARK, bx, 152, -196, 19, 18, 56, 16, 0) // barrel collar shroud
        pod.cyl(EDGE, bx, 152, -242, 14, 12.8, 172, 16, 0)
        pod.cyl(DARK, bx, 152, -326, 16.5, 15.2, 22, 16, 0) // heavy muzzle brake
        pod.torus(EDGE, bx, 152, -334, 13.5, 2.2, 14, 6, 0)
        pod.cyl(VENT, bx, 152, -336, 9.0, 9.0, 3, 12, 0)
        pod.torus(DARK, bx, 152, -220, 15.8, 3.0, 16, 6, 0)
        pod.torus(DARK, bx, 152, -274, 14.8, 2.6, 16, 6, 0)
      }
      // Ex-Wife bunker-buster missile launch bay centered at builder (26, 112, -186..-208)
      pod.cyl(DARK, 26, 112, -186, 18, 16, 36, 18, 0)
      pod.torus(EDGE, 26, 112, -203, 16.5, 2.6, 18, 6, 0)
      pod.cyl(ACCENT, 26, 112, -206, 11.5, 3.8, 20, 16, 0) // red/silver Ex-Wife warhead cone!
      pod.rbox(DARK, 26, 90, -182, 42, 8, 28, 2, EDGE, 0.45, 0, 0, RUBBER) // flipped blast-door lip
      const pm = pod.done()
      pm.userData.weaponAnchor = 'autocannon'
    }

    // ── 6. SYMMETRIC LEFT/RIGHT TACTICAL ARMOR & WEAPONS ──
    for (const limb of limbs) {
      const s = limb.s

      // 6A. HELMET (tactical brow plate, red target laser, ear comms hub, whip antenna on left)
      {
        const hd = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
        })
        hd.rbox(EDGE, 0, 212, -46, 88, 16, 76, 5, DARK, 0.06, 0, 0, UNDER)
        hd.rbox(DARK, 0, 224, 18, 42, 14, 88, 4, EDGE, 0.02, 0, 0, RUBBER)
        // Stepped armored ear comms hub
        hd.lathe(DARK, 96, 122, -8, [[-6, 26, DARK], [6, 22, SHELL], [14, 18, EDGE]], 18, 1, false, true)
        hd.torus(EDGE, 108, 122, -8, 19, 3.4, 18, 6, 1)
        hd.cyl(ACCENT, 111, 122, -8, 11.5, 11.5, 8, 14, 1)
        // Temple-mounted red laser designator & tactical spotlight
        hd.rbox(EDGE, 94, 156, -42, 20, 20, 48, 4.5, DARK, 0, 0, 0, RUBBER)
        hd.cyl(LIGHT, 94, 156, -67, 6.2, 6.2, 6, 12, 0)
        if (s > 0) {
          // Tactical comms whip-antenna stub on left helmet flank
          hd.cyl(DARK, 106, 152, 24, 8, 6, 22, 10, 2)
          hd.rod(EDGE, [106, 162, 24], [116, 246, 48], 3.2, 1.8, 8)
        }
        hd.done()
      }

      // 6B. TORSO HARDWARE (bolted chest rails, clavicle vents, lateral ammo/battery blocks, twin rear jets)
      {
        const tr = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
        })
        // Heavy tactical collar & shoulder-yoke armor housing
        tr.rbox(EDGE, 118, 504, -58, 58, 36, 122, 7, DARK, 0.06, -0.14, -0.18, UNDER)
        tr.cyl(ACCENT, 118, 502, -122, 10.5, 8.5, 12, 12, 0)
        for (const z of [-92, -32]) tr.cyl(DARK, 118, 522, z, 4.5, 4.5, 8, 8, 2)
        // Diagonal tactical reinforced chest brace strut
        tr.rod(EDGE, [90, 474, -148], [150, 360, -152], 8.5, 7.2, 10)
        // Red tactical military chevron stripe flanking upper chest
        tr.rbox(ACCENT, 134, 412, -162, 46, 12, 14, 2.5, EDGE, -0.06, -0.34, -0.22, DARK)
        // Heavy side-torso bolted ordnance battery/comms pouches
        tr.rbox(DARK, 152, 224, -76, 32, 82, 76, 6, EDGE, 0.04, -0.62, -0.14, RUBBER)
        tr.rbox(ALLOY, 162, 232, -82, 14, 48, 44, 3.5, DARK, 0.04, -0.62, -0.14, RUBBER)
        // Compact armored rear flight thruster pod flanking the weapon harness
        tr.lathe(SHELL, 94, 322, 198, [
          [-92, 46, DARK],
          [-68, 52, EDGE],
          [38, 56, SHELL],
          [78, 42, DARK]
        ], 18, 2, false, true)
        tr.torus(EDGE, 94, 256, 198, 49, 5.5, 18, 6, 2)
        tr.cyl(LIGHT, 94, 230, 198, 28, 22, 10, 16, 2)
        tr.done()
      }

      // 6C. BULKY TACTICAL PAULDRONS + POP-UP MICRO-MISSILE COMPARTMENT (guard)
      {
        const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
          m.position.y += k.hit * 0.018
          m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
        })
        // Heavy faceted layered pauldron armor shield (zero balloon dome!)
        sh.plate(EDGE, [[-66, 34], [-18, 74], [62, 66], [74, -18], [-60, -22]], 104, 24, DARK, 0.06, 1, DARK)
        sh.rbox(SHELL, 114, 18, 0, 22, 74, 96, 6, EDGE, 0, 0, -0.16, DARK)
        sh.rbox(ACCENT, 126, 24, 0, 8, 12, 82, 2, DARK, 0, 0, -0.16, DARK)
        // Recessed shoulder hub drum + micro-missile compartment pod
        sh.cyl(DARK, 114, -22, 0, 28, 24, 20, 16, 1)
        sh.torus(EDGE, 124, -22, 0, 22, 3.6, 18, 6, 1)
        sh.cyl(ACCENT, 124, -22, 0, 11, 10, 6, 12, 1)
        // Pop-up upper shoulder micro-missile pod (3 warhead tubes!)
        sh.rbox(DARK, 86, 68, -4, 48, 36, 98, 6, EDGE, 0, 0, -0.12, RUBBER)
        sh.rbox(SHELL, 86, 90, 6, 42, 8, 84, 2.5, EDGE, -0.22, 0, -0.12, DARK)
        for (let i = 0; i < 3; i++) {
          sh.cyl(ACCENT, 86, 68, -32 + i * 28, 8.2, 4.5, 18, 10, 0)
        }
        for (const z of [-44, 0, 44]) sh.cyl(EDGE, 112, 46, z, 4.5, 4.5, 8, 6, 1)
        sh.done()
      }

      // 6D. UPPER ARM / BICEP (tactical cuff & exposed hydraulic elbow brace)
      {
        const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
        })
        ba.torus(DARK, 0, -142, 0, 82, 7.0, 20, 6, 2)
        ba.rbox(SHELL, 84, -184, 0, 20, 96, 56, 5, EDGE, 0, 0, 0.05, DARK)
        ba.rod(EDGE, [88, -124, -22], [84, -278, -22], 7.5, 6.8, 8)
        ba.done()
      }

      // 6E. FOREARM TWIN-BARREL WRIST SMGs (elbow, offset [0, -135, 0])
      {
        const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
          m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
        })
        // Bulky parkerized twin-barrel SMG pod body, picatinny shroud & side magazine box
        el.rbox(DARK, 92, -16, 0, 42, 142, 62, 7, EDGE, 0, 0, 0, RUBBER)
        el.rbox(SHELL, 108, 24, 0, 18, 56, 48, 4.5, EDGE, 0, 0, 0, DARK)
        el.rbox(ACCENT, 118, 24, 0, 6, 42, 12, 1.5, EDGE, 0, 0, 0, DARK)
        el.rbox(ALLOY, 84, 34, 38, 28, 56, 24, 4, DARK, 0, 0, 0, RUBBER) // side SMG ammo mag
        // Twin extended SMG barrels with cooling collars & flash hiders
        for (const dz of [-15, 15]) {
          el.cyl(EDGE, 98, -112, dz, 8.2, 7.6, 94, 14, 2)
          el.cyl(DARK, 98, -160, dz, 10.8, 10.6, 18, 14, 2)
          el.torus(EDGE, 98, -126, dz, 9.2, 2.0, 12, 6, 2)
          el.torus(DARK, 98, -96, dz, 9.6, 2.2, 12, 6, 2)
        }
        // Under-slung red laser sight & heavy wrist cuff collar
        el.cyl(ACCENT, 112, -52, 0, 7.2, 7.2, 8, 12, 1)
        el.rod(EDGE, [106, 18, -26], [106, -92, -26], 3.8, 3.6, 6)
        el.torus(DARK, 4, -84, 0, 71, 6.2, 22, 6, 2)
        el.done()
      }

      // 6F. THIGH (bulky bolted tactical plates & hip-knee hydraulic piston)
      {
        const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
        })
        th.rbox(SHELL, 94, 28, -8, 28, 182, 78, 8, EDGE, 0, 0, 0.05, DARK)
        th.rbox(DARK, 108, 32, -12, 14, 114, 42, 4, EDGE, 0, 0, 0.05, RUBBER)
        th.rbox(ACCENT, 116, 84, -12, 6, 14, 46, 1.5, DARK, 0, 0, 0.05, DARK)
        th.rod(EDGE, [104, 124, 34], [96, -158, 32], 9.0, 8.2, 8)
        // Heavy knee hinge drum
        th.lathe(DARK, 80, -236, 0, [[-4, 36, DARK], [8, 32, EDGE], [14, 22, SHELL]], 18, 1, false, true)
        th.done()
      }

      // 6G. SHIN / CALF GREAVE (layered gunmetal plates, knee bumper, calf fins & ankle collar)
      {
        const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
          assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
          m.rotation.x = -0.05 * k.glide
        })
        kn.plate(EDGE, [[-36, 76], [32, 86], [36, -92], [-34, -84]], 82, 18, DARK, 0.05, 1, DARK)
        kn.rbox(SHELL, 86, -12, -2, 22, 148, 52, 6, EDGE, 0, 0, -0.04, DARK)
        kn.cyl(ACCENT, 92, -46, 18, 10.5, 10.5, 8, 12, 1)
        // Heavy molded tactical knee guard bumper
        kn.rbox(DARK, 0, 142, -108, 92, 54, 32, 8, EDGE, -0.16, 0, 0, RUBBER)
        kn.rbox(ACCENT, 0, 152, -122, 64, 10, 8, 2, EDGE, -0.16, 0, 0, DARK)
        // Twin swept rear calf cooling/stabilizer fins
        kn.rbox(DARK, 34, 22, 122, 34, 128, 34, 6, EDGE, -0.12, 0.16, 0, VENT)
        kn.rbox(DARK, -24, 22, 120, 30, 122, 32, 6, SHELL, -0.12, -0.16, 0, VENT)
        // Thick bolted ankle collar ring
        kn.torus(DARK, 4, -206, 0, 72, 8.2, 22, 8, 2)
        kn.torus(EDGE, 4, -220, 0, 68, 5.2, 20, 6, 2)
        kn.done()
      }

      // 6H. BOOT (wide heavy armored tactical stomper & ankle pivot disc)
      {
        const bt = makeBuilder(kit, limb.boot, s, [0, -24, 0], (m, side, _k, st) => {
          assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
        })
        bt.rbox(DARK, 0, -28, -94, 122, 26, 78, 6, EDGE, 0.32, 0, 0, RUBBER)
        bt.rbox(SHELL, 0, -64, -158, 134, 48, 82, 10, EDGE, 0.14, 0, 0, DARK)
        bt.rbox(DARK, 0, -82, -176, 104, 22, 46, 5, EDGE, 0.06, 0, 0, RUBBER)
        bt.cyl(DARK, 76, -34, 8, 31, 28, 16, 18, 1)
        bt.torus(EDGE, 84, -34, 8, 26, 4.0, 18, 6, 1)
        bt.cyl(ACCENT, 88, -34, 8, 11, 11, 6, 12, 1)
        bt.rbox(DARK, 0, -76, 92, 98, 42, 44, 7, EDGE, -0.14, 0, 0, RUBBER)
        bt.done()
      }
    }

    return kit.modules
  }
}
