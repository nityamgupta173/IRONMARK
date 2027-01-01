import * as T from 'three'

// Distinct iconic architectural skyline landmark for each of the 4 IRONMARK cities
// (harbor-bay, manhattan, tokyo-bay, victoria-harbor). Lightweight procedural geometry
// placed clearly outside spawn helipad & central river shipping lane.

export function createLandmarks(scene, cityProfile) {
  const id = cityProfile?.id || 'harbor-bay'
  const root = new T.Group()
  root.name = 'Landmark · ' + id
  scene.add(root)

  const glass = new T.MeshStandardMaterial({ color: 0x1a3044, metalness: 0.9, roughness: 0.14 })
  const steel = new T.MeshStandardMaterial({ color: 0xb6c4d2, metalness: 0.85, roughness: 0.25 })
  const dark = new T.MeshStandardMaterial({ color: 0x191d24, metalness: 0.72, roughness: 0.42 })
  const cyan = new T.MeshBasicMaterial({ color: 0x38e8ff, toneMapped: false })
  const crimson = new T.MeshBasicMaterial({ color: 0xe62b26, toneMapped: false })
  const gold = new T.MeshBasicMaterial({ color: 0xf0c05a, toneMapped: false })

  const put = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz)
    root.add(m)
    return m
  }

  if (id === 'manhattan') {
    // Stark-inspired Cantilever A-Tower Spire (290 m)
    const bx = 260, bz = -360
    put(new T.BoxGeometry(58, 120, 44), glass, bx, 60, bz)
    put(new T.BoxGeometry(44, 96, 38), glass, bx, 168, bz - 4)
    put(new T.BoxGeometry(34, 62, 34), steel, bx, 240, bz - 8)
    // Cantilever landing apron + glowing A-crest ring
    put(new T.BoxGeometry(52, 6, 32), dark, bx, 198, bz + 26)
    put(new T.TorusGeometry(13, 0.85, 8, 36).rotateX(Math.PI / 2), cyan, bx, 202, bz + 30)
    put(new T.BoxGeometry(3, 55, 3), steel, bx, 294, bz - 8)
    put(new T.SphereGeometry(3.2, 12, 8), cyan, bx, 322, bz - 8)
    // Vertical edge LED strips
    for (const s of [-1, 1]) put(new T.BoxGeometry(1.1, 210, 1.1), cyan, bx + s * 28, 110, bz + 22)
  } else if (id === 'tokyo-bay') {
    // Crimson & White Lattice Broadcast Tower (320 m)
    const bx = -245, bz = -420
    const white = new T.MeshStandardMaterial({ color: 0xecf0f5, metalness: 0.45, roughness: 0.42 })
    const red = new T.MeshStandardMaterial({ color: 0xd92820, metalness: 0.45, roughness: 0.38 })
    put(new T.CylinderGeometry(16, 46, 110, 4, 1, true), red, bx, 55, bz)
    put(new T.CylinderGeometry(10, 18, 95, 4, 1, true), white, bx, 155, bz)
    put(new T.BoxGeometry(42, 14, 42), dark, bx, 120, bz)
    put(new T.BoxGeometry(44, 2.2, 44), cyan, bx, 127, bz)
    put(new T.CylinderGeometry(5, 10, 72, 4, 1, true), red, bx, 236, bz)
    put(new T.BoxGeometry(26, 11, 26), dark, bx, 218, bz)
    put(new T.CylinderGeometry(0.9, 3.2, 58, 8), white, bx, 298, bz)
    put(new T.SphereGeometry(2.8, 10, 8), crimson, bx, 328, bz)
  } else if (id === 'victoria-harbor') {
    // Twin-Needle X-Braced Harbor Spire (285 m)
    const bx = 280, bz = 290
    put(new T.BoxGeometry(56, 225, 56), glass, bx, 112, bz)
    for (let y = 26; y <= 210; y += 36) {
      put(new T.BoxGeometry(58, 2.4, 58), cyan, bx, y, bz)
    }
    for (const s of [-1, 1]) {
      put(new T.CylinderGeometry(1.4, 3.6, 86, 8), steel, bx + s * 16, 264, bz)
      put(new T.SphereGeometry(2.4, 10, 8), cyan, bx + s * 16, 308, bz)
    }
    // Iconic diagonal crown trim
    put(new T.BoxGeometry(62, 4, 4), gold, bx, 182, bz + 29, 0, 0, 0.58)
    put(new T.BoxGeometry(62, 4, 4), gold, bx, 182, bz + 29, 0, 0, -0.58)
  } else {
    // harbor-bay: Malibu-inspired Cliffside Cantilever Workshop overlooking the bay
    const bx = -440, bz = 345
    put(new T.DodecahedronGeometry(46, 0), new T.MeshStandardMaterial({ color: 0x564e44, roughness: 0.94, flatShading: true }), bx, 8, bz)
    put(new T.CylinderGeometry(28, 18, 22, 16), steel, bx + 26, 44, bz - 10)
    put(new T.CylinderGeometry(30, 30, 10, 20), glass, bx + 26, 56, bz - 10)
    put(new T.TorusGeometry(28, 0.9, 8, 36).rotateX(Math.PI / 2), cyan, bx + 26, 61.5, bz - 10)
    // Helipad landing terrace glowing gold/cyan
    put(new T.CylinderGeometry(16, 14, 3, 24), dark, bx + 54, 42, bz - 22)
    put(new T.TorusGeometry(13.5, 0.65, 6, 32).rotateX(Math.PI / 2), gold, bx + 54, 43.8, bz - 22)
  }

  return { root, id }
}
