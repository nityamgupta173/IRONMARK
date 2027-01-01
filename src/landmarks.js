import * as T from 'three'

// Distinct iconic architectural skyline landmark for each of the 4 IRONMARK cities.
// Placed cleanly on coastal island/seawall promontories OUTSIDE all city.lots (hits: 0),
// clear of bridges, boat lanes (|z|<35), dam (858,-1116), pier (-200,-1043), and disasters (|z|~64),
// while staying inside the playable |x| <= 895 flight boundary.

export function createLandmarks(scene, cityProfile) {
  const id = cityProfile?.id || 'harbor-bay'
  const root = new T.Group()
  root.name = 'Landmark · ' + id
  scene.add(root)

  const glass = new T.MeshStandardMaterial({ color: 0x163248, metalness: 0.9, roughness: 0.14 })
  const steel = new T.MeshStandardMaterial({ color: 0xb6c4d2, metalness: 0.85, roughness: 0.25 })
  const concrete = new T.MeshStandardMaterial({ color: 0xd8d6cf, metalness: 0.08, roughness: 0.72 })
  const dark = new T.MeshStandardMaterial({ color: 0x1b212a, metalness: 0.72, roughness: 0.42 })
  const rock = new T.MeshStandardMaterial({ color: 0x61594e, roughness: 0.94, flatShading: true })
  const rockDark = new T.MeshStandardMaterial({ color: 0x453f38, roughness: 0.96, flatShading: true })
  const cyan = new T.MeshBasicMaterial({ color: 0x38e8ff, toneMapped: false })
  const warm = new T.MeshBasicMaterial({ color: 0xffd896, toneMapped: false })
  const crimson = new T.MeshBasicMaterial({ color: 0xe62b26, toneMapped: false })
  const gold = new T.MeshBasicMaterial({ color: 0xf0c05a, toneMapped: false })

  const put = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz)
    root.add(m)
    return m
  }

  // Shared coastal pier/island plinth extending firmly into the seabed (-16m -> +1.5m)
  function addPlinth(bx, bz, w = 68, d = 68) {
    put(new T.BoxGeometry(w, 18, d), dark, bx, -7.5, bz)
    put(new T.BoxGeometry(w + 2, 1.4, d + 2), steel, bx, 1.4, bz)
  }

  if (id === 'manhattan') {
    // Stark-inspired Cantilever A-Tower Spire (295 m) on east harbor island plaza
    const bx = 865, bz = 220
    addPlinth(bx, bz, 64, 58)
    put(new T.BoxGeometry(48, 118, 38), glass, bx, 60, bz)
    put(new T.BoxGeometry(38, 92, 34), glass, bx, 164, bz - 3)
    put(new T.BoxGeometry(28, 58, 28), steel, bx, 234, bz - 6)
    // Cantilever landing apron + glowing arc ring
    put(new T.BoxGeometry(46, 5, 28), dark, bx - 10, 194, bz + 20)
    put(new T.TorusGeometry(11.5, 0.75, 8, 36).rotateX(Math.PI / 2), cyan, bx - 10, 197.2, bz + 22)
    put(new T.BoxGeometry(2.6, 56, 2.6), steel, bx, 290, bz - 6)
    put(new T.SphereGeometry(2.8, 12, 8), cyan, bx, 318, bz - 6)
    for (const s of [-1, 1]) put(new T.BoxGeometry(1.1, 200, 1.1), cyan, bx + s * 24, 108, bz + 19.5)
  } else if (id === 'tokyo-bay') {
    // Crimson & White Lattice Broadcast Tower (325 m) on west harbor island pier
    const bx = -865, bz = -240
    addPlinth(bx, bz, 72, 72)
    const white = new T.MeshStandardMaterial({ color: 0xecf0f5, metalness: 0.45, roughness: 0.42 })
    const red = new T.MeshStandardMaterial({ color: 0xd92820, metalness: 0.45, roughness: 0.38 })
    put(new T.CylinderGeometry(16, 40, 110, 4, 1, true), red, bx, 56, bz)
    put(new T.CylinderGeometry(10, 18, 96, 4, 1, true), white, bx, 158, bz)
    put(new T.BoxGeometry(38, 13, 38), dark, bx, 120, bz)
    put(new T.BoxGeometry(40, 2.2, 40), cyan, bx, 127, bz)
    put(new T.CylinderGeometry(5, 10, 74, 4, 1, true), red, bx, 240, bz)
    put(new T.BoxGeometry(24, 10, 24), dark, bx, 222, bz)
    put(new T.BoxGeometry(26, 1.6, 26), warm, bx, 228, bz)
    put(new T.CylinderGeometry(0.9, 3.0, 56, 8), white, bx, 302, bz)
    put(new T.SphereGeometry(2.8, 10, 8), crimson, bx, 331, bz)
  } else if (id === 'victoria-harbor') {
    // Twin-Needle X-Braced Harbor Spire (290 m) on east harbor island plaza
    const bx = 865, bz = 220
    addPlinth(bx, bz, 66, 66)
    put(new T.BoxGeometry(48, 220, 48), glass, bx, 112, bz)
    for (let y = 26; y <= 206; y += 36) put(new T.BoxGeometry(50, 2.2, 50), cyan, bx, y, bz)
    for (const s of [-1, 1]) {
      put(new T.CylinderGeometry(1.3, 3.4, 84, 8), steel, bx + s * 14, 262, bz)
      put(new T.SphereGeometry(2.2, 10, 8), cyan, bx + s * 14, 305, bz)
    }
    put(new T.BoxGeometry(56, 3.6, 3.6), gold, bx, 180, bz + 25, 0, 0, 0.58)
    put(new T.BoxGeometry(56, 3.6, 3.6), gold, bx, 180, bz + 25, 0, 0, -0.58)
  } else {
    // harbor-bay: Malibu-inspired Cliffside Cantilever Mansion & Workshop on west bay headland!
    const bx = -865, bz = 220
    // Sculpted layered coastal basalt headland rising cleanly from the seabed (-16m -> +34m)
    put(new T.CylinderGeometry(30, 44, 28, 9), rockDark, bx - 6, -2, bz)
    put(new T.CylinderGeometry(24, 33, 24, 8), rock, bx - 8, 22, bz - 2)
    put(new T.DodecahedronGeometry(20, 0), rock, bx + 4, 14, bz + 12)
    // Angled steel cantilever struts anchoring upper villa into cliff rock
    for (const sz of [-12, 0, 12]) {
      put(new T.BoxGeometry(2.2, 26, 2.2), dark, bx + 8, 28, bz + sz, 0, 0, -0.45)
    }
    // Lower garage / workshop glass bay + warm glowing interior ceiling strip
    put(new T.BoxGeometry(34, 10, 30), concrete, bx, 35, bz)
    put(new T.BoxGeometry(35, 6.2, 26), glass, bx + 2, 35, bz)
    put(new T.BoxGeometry(35.4, 1.0, 26.4), warm, bx + 2, 38.2, bz)
    // Upper iconic curved white-concrete cantilever villa level
    put(new T.CylinderGeometry(22, 19, 2.6, 24), concrete, bx + 6, 41.2, bz)
    put(new T.CylinderGeometry(20, 20, 8.2, 24), glass, bx + 6, 46.6, bz)
    put(new T.CylinderGeometry(23.5, 22.5, 2.2, 24), concrete, bx + 6, 51.6, bz)
    put(new T.TorusGeometry(23.6, 0.55, 8, 40).rotateX(Math.PI / 2), cyan, bx + 6, 52.2, bz)
    // Warm sunlit glass living-room ribbon inside upper level
    put(new T.CylinderGeometry(18.5, 18.5, 2.8, 20), warm, bx + 6, 45.2, bz)
    // Dedicated projecting cliffside helipad deck with crisp H markings & gold ring
    put(new T.BoxGeometry(24, 2.4, 22), dark, bx + 22, 39.2, bz - 16)
    put(new T.TorusGeometry(8.8, 0.42, 6, 32).rotateX(Math.PI / 2), gold, bx + 22, 40.6, bz - 16)
    put(new T.BoxGeometry(1.1, 0.3, 8.2), warm, bx + 19, 40.5, bz - 16)
    put(new T.BoxGeometry(1.1, 0.3, 8.2), warm, bx + 25, 40.5, bz - 16)
    put(new T.BoxGeometry(6.8, 0.3, 1.1), warm, bx + 22, 40.5, bz - 16)
  }

  return { root, id }
}
