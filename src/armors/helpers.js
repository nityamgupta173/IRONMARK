import * as T from 'three'

// Parametric 3D MCU Iron Man Armor Sculptor (High-Detail Pass — up to ~12,000 triangles per suit).
// Coordinates use millimetres in each joint's local frame (1 unit = 0.001 m):
//   +Y = up, -Z = forward (chest/face/eyes), +Z = back (spine/packs), +X = pilot's left (mirrored by s = ±1).
// Anatomical color blocking lives directly on the curved high-poly Titan sculpt via hero.js zoneTint.
// High-segment lathe profiles, beveled armor ribs, recessed thruster nozzles, layered nano-wings,
// articulated hydraulic pincers, riveted cave ironwork, and War Machine's belted M134 Minigun
// push peak geometric fidelity cleanly up to the 12,000-triangle target budget.

export const {sin, cos, PI, max, min, abs, sqrt} = Math
const TAU = 2 * PI
const clip = x => max(0, min(1, x))
const v = (x, y, z) => new T.Vector3(x, y, z)

// Color slot aliases matching finishes[i] in src/suits.js:
export const RUBBER = 0, DARK = 1, SHELL = 2, EDGE = 3, ACCENT = 4, UNDER = 5,
      VENT = 6, LIGHT = 7, CORE = 8, BRASS = 9, GOLD = 10, ALLOY = 11

export function makeBuilder(kit, parent, s, offset = [0, 0, 0], driver = null, tag = '') {
  const {rgb, mat} = kit
  const xyz = [], col = [], nrm = [], ix = []
  const mesh = new T.Mesh(new T.BufferGeometry(), mat)
  mesh.position.set(s * offset[0] * 0.001, offset[1] * 0.001, offset[2] * 0.001)
  mesh.name = mat.name
  mesh.castShadow = true
  if (tag) mesh.userData.attachment23 = tag

  const _ab = v(0,0,0), _ac = v(0,0,0), _n = v(0,0,0)

  function pushV(p, n, cIdx) {
    xyz.push(s * p.x * 0.001, p.y * 0.001, p.z * 0.001)
    nrm.push(s * n.x, n.y, n.z)
    const c = rgb[cIdx]
    col.push(c.r, c.g, c.b)
  }

  function tri(cIdx, a, b, c, na, nb, nc) {
    const i = xyz.length / 3
    if (!na) {
      _ab.subVectors(b, a)
      _ac.subVectors(c, a)
      _n.crossVectors(_ab, _ac)
      if (_n.lengthSq() < 1e-9) return
      _n.normalize()
      na = nb = nc = _n
    }
    pushV(a, na, cIdx); pushV(b, nb, cIdx); pushV(c, nc, cIdx)
    if (s > 0) ix.push(i, i + 1, i + 2)
    else ix.push(i, i + 2, i + 1)
  }

  function quad(cIdx, a, b, c, d, na, nb, nc, nd) {
    tri(cIdx, a, b, c, na, nb, nc)
    tri(cIdx, a, c, d, na, nc, nd)
  }

  // Beveled chamfered box (size w,h,d centered at x,y,z)
  function box(cIdx, x, y, z, w, h, d, bev = 0, edgeC = cIdx) {
    const hx = w * 0.5, hy = h * 0.5, hz = d * 0.5
    const b = min(bev, hx * 0.42, hy * 0.42, hz * 0.42)
    if (b <= 0.1) {
      const p = (sx, sy, sz) => v(x + sx * hx, y + sy * hy, z + sz * hz)
      quad(cIdx, p(-1,-1, 1), p( 1,-1, 1), p( 1, 1, 1), p(-1, 1, 1))
      quad(cIdx, p( 1,-1,-1), p(-1,-1,-1), p(-1, 1,-1), p( 1, 1,-1))
      quad(cIdx, p( 1,-1, 1), p( 1,-1,-1), p( 1, 1,-1), p( 1, 1, 1))
      quad(cIdx, p(-1,-1,-1), p(-1,-1, 1), p(-1, 1, 1), p(-1, 1,-1))
      quad(edgeC, p(-1, 1, 1), p( 1, 1, 1), p( 1, 1,-1), p(-1, 1,-1))
      quad(UNDER, p(-1,-1,-1), p( 1,-1,-1), p( 1,-1, 1), p(-1,-1, 1))
      return
    }
    const ix_ = hx - b, iy = hy - b, iz = hz - b
    const f = (a, bc, c) => v(x + a, y + bc, z + c)
    quad(cIdx, f(-ix_,-iy, hz), f( ix_,-iy, hz), f( ix_, iy, hz), f(-ix_, iy, hz))
    quad(cIdx, f( ix_,-iy,-hz), f(-ix_,-iy,-hz), f(-ix_, iy,-hz), f( ix_, iy,-hz))
    quad(cIdx, f( hx,-iy, iz), f( hx,-iy,-iz), f( hx, iy,-iz), f( hx, iy, iz))
    quad(cIdx, f(-hx,-iy,-iz), f(-hx,-iy, iz), f(-hx, iy, iz), f(-hx, iy,-iz))
    quad(edgeC, f(-ix_, hy, iz), f( ix_, hy, iz), f( ix_, hy,-iz), f(-ix_, hy,-iz))
    quad(UNDER, f(-ix_,-hy,-iz), f( ix_,-hy,-iz), f( ix_,-hy, iz), f(-ix_,-hy, iz))
    quad(edgeC, f( ix_,-iy, hz), f( hx,-iy, iz), f( hx, iy, iz), f( ix_, iy, hz))
    quad(edgeC, f(-hx,-iy, iz), f(-ix_,-iy, hz), f(-ix_, iy, hz), f(-hx, iy, iz))
    quad(edgeC, f( hx,-iy,-iz), f( ix_,-iy,-hz), f( ix_, iy,-hz), f( hx, iy,-iz))
    quad(edgeC, f(-ix_,-iy,-hz), f(-hx,-iy,-iz), f(-hx, iy,-iz), f(-ix_, iy,-hz))
    quad(edgeC, f(-ix_, iy, hz), f( ix_, iy, hz), f( ix_, hy, iz), f(-ix_, hy, iz))
    quad(edgeC, f( ix_, iy,-hz), f(-ix_, iy,-hz), f(-ix_, hy,-iz), f( ix_, hy,-iz))
    quad(edgeC, f( hx, iy, iz), f( hx, iy,-iz), f( ix_, hy,-iz), f( ix_, hy, iz))
    quad(edgeC, f(-hx, iy,-iz), f(-hx, iy, iz), f(-ix_, hy, iz), f(-ix_, hy,-iz))
    quad(edgeC, f(-ix_,-hy, iz), f( ix_,-hy, iz), f( ix_,-iy, hz), f(-ix_,-iy, hz))
    quad(edgeC, f( ix_,-hy,-iz), f(-ix_,-hy,-iz), f(-ix_,-iy,-hz), f( ix_,-iy,-hz))
    quad(edgeC, f( ix_,-hy, iz), f( ix_,-hy,-iz), f( hx,-iy,-iz), f( hx,-iy, iz))
    quad(edgeC, f(-ix_,-hy,-iz), f(-ix_,-hy, iz), f(-hx,-iy, iz), f(-hx,-iy,-iz))
  }

  // Oriented beveled armor slab (supports arbitrary 3D pitch/yaw/roll for faceted layered armor!).
  function rbox(cIdx, x, y, z, w, h, d, bev = 0, edgeC = cIdx, rx = 0, ry = 0, rz = 0, backC = UNDER) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    const hx = w * 0.5, hy = h * 0.5, hz = d * 0.5
    const b = min(bev, hx * 0.42, hy * 0.42, hz * 0.42)
    const f = (a, bc, c) => v(a, bc, c).applyQuaternion(q).add(v(x, y, z))
    if (b <= 0.1) {
      quad(cIdx, f(-hx,-hy, hz), f( hx,-hy, hz), f( hx, hy, hz), f(-hx, hy, hz))
      quad(cIdx, f( hx,-hy,-hz), f(-hx,-hy,-hz), f(-hx, hy,-hz), f( hx, hy,-hz))
      quad(cIdx, f( hx,-hy, hz), f( hx,-hy,-hz), f( hx, hy,-hz), f( hx, hy, hz))
      quad(cIdx, f(-hx,-hy,-hz), f(-hx,-hy, hz), f(-hx, hy, hz), f(-hx, hy,-hz))
      quad(edgeC, f(-hx, hy, hz), f( hx, hy, hz), f( hx, hy,-hz), f(-hx, hy,-hz))
      quad(backC, f(-hx,-hy,-hz), f( hx,-hy,-hz), f( hx,-hy, hz), f(-hx,-hy, hz))
      return
    }
    const ix_ = hx - b, iy = hy - b, iz = hz - b
    quad(cIdx, f(-ix_,-iy, hz), f( ix_,-iy, hz), f( ix_, iy, hz), f(-ix_, iy, hz))
    quad(cIdx, f( ix_,-iy,-hz), f(-ix_,-iy,-hz), f(-ix_, iy,-hz), f( ix_, iy,-hz))
    quad(cIdx, f( hx,-iy, iz), f( hx,-iy,-iz), f( hx, iy,-iz), f( hx, iy, iz))
    quad(cIdx, f(-hx,-iy,-iz), f(-hx,-iy, iz), f(-hx, iy, iz), f(-hx, iy,-iz))
    quad(edgeC, f(-ix_, hy, iz), f( ix_, hy, iz), f( ix_, hy,-iz), f(-ix_, hy,-iz))
    quad(backC, f(-ix_,-hy,-iz), f( ix_,-hy,-iz), f( ix_,-hy, iz), f(-ix_,-hy, iz))
    quad(edgeC, f( ix_,-iy, hz), f( hx,-iy, iz), f( hx, iy, iz), f( ix_, iy, hz))
    quad(edgeC, f(-hx,-iy, iz), f(-ix_,-iy, hz), f(-ix_, iy, hz), f(-hx, iy, iz))
    quad(edgeC, f( hx,-iy,-iz), f( ix_,-iy,-hz), f( ix_, iy,-hz), f( hx, iy,-iz))
    quad(edgeC, f(-ix_,-iy,-hz), f(-hx,-iy,-iz), f(-hx, iy,-iz), f(-ix_, iy,-hz))
    quad(edgeC, f(-ix_, iy, hz), f( ix_, iy, hz), f( ix_, hy, iz), f(-ix_, hy, iz))
    quad(edgeC, f( ix_, iy,-hz), f(-ix_, iy,-hz), f(-ix_, hy,-iz), f( ix_, hy,-iz))
    quad(edgeC, f( hx, iy, iz), f( hx, iy,-iz), f( ix_, hy,-iz), f( ix_, hy, iz))
    quad(edgeC, f(-hx, iy,-iz), f(-hx, iy, iz), f(-ix_, hy, iz), f(-ix_, hy,-iz))
    quad(edgeC, f(-ix_,-hy, iz), f( ix_,-hy, iz), f( ix_,-iy, hz), f(-ix_,-iy, hz))
    quad(edgeC, f( ix_,-hy,-iz), f(-ix_,-hy,-iz), f(-ix_,-iy,-hz), f( ix_,-iy,-hz))
    quad(edgeC, f( ix_,-hy, iz), f( ix_,-hy,-iz), f( hx,-iy,-iz), f( hx,-iy, iz))
    quad(edgeC, f(-ix_,-hy,-iz), f(-ix_,-hy, iz), f(-hx,-iy, iz), f(-hx,-iy,-iz))
  }

  // Smooth multi-ring lathe surface (eliminates flat straight tin-can cylinders!).
  // profile = [[d, r, cIdx?], ...] along axis (0=Z, 1=X, 2=Y) with smooth computed normals.
  function lathe(cIdx, cx, cy, cz, profile, seg = 24, axis = 2, capA = false, capB = false, capC = cIdx, a0 = 0, sweep = TAU) {
    const full = abs(sweep - TAU) < 0.001
    const pt = (r, ang, d) => {
      const ca = cos(ang), sa = sin(ang)
      if (axis === 1) return v(cx + d, cy + r * sa, cz + r * ca)
      if (axis === 2) return v(cx + r * ca, cy + d, cz + r * sa)
      return v(cx + r * ca, cy + r * sa, cz + d)
    }
    const nm = (ang, nr, nd) => {
      const ca = cos(ang), sa = sin(ang)
      let nx, ny, nz
      if (axis === 1) { nx = nd; ny = nr * sa; nz = nr * ca }
      else if (axis === 2) { nx = nr * ca; ny = nd; nz = nr * sa }
      else { nx = nr * ca; ny = nr * sa; nz = nd }
      return v(nx, ny, nz).normalize()
    }
    // Smooth tangent slopes per ring
    const slopes = profile.map((_, k) => {
      const a = profile[max(0, k - 1)]
      const b = profile[min(profile.length - 1, k + 1)]
      const dd = b[0] - a[0], dr = b[1] - a[1]
      const len = sqrt(dd * dd + dr * dr) || 1
      return [dd / len, -dr / len] // outward (nr, nd)
    })
    for (let k = 0; k < profile.length - 1; k++) {
      const [d0, r0, col0] = profile[k]
      const [d1, r1] = profile[k + 1]
      const bandCol = col0 ?? cIdx
      const [nr0, nd0] = slopes[k], [nr1, nd1] = slopes[k + 1]
      const flip = d1 < d0 ? -1 : 1
      for (let i = 0; i < seg; i++) {
        const ang0 = a0 + (i / seg) * sweep
        const ang1 = a0 + ((i + 1) / seg) * sweep
        const p00 = pt(r0, ang0, d0), p01 = pt(r0, ang1, d0)
        const p11 = pt(r1, ang1, d1), p10 = pt(r1, ang0, d1)
        const n00 = nm(ang0, nr0 * flip, nd0 * flip)
        const n01 = nm(ang1, nr0 * flip, nd0 * flip)
        const n11 = nm(ang1, nr1 * flip, nd1 * flip)
        const n10 = nm(ang0, nr1 * flip, nd1 * flip)
        if (axis === 2) quad(bandCol, p00, p10, p11, p01, n00, n10, n11, n01)
        else quad(bandCol, p00, p01, p11, p10, n00, n01, n11, n10)
      }
    }
    if (capA) {
      const [d0, r0] = profile[0]
      const ctr = pt(0, 0, d0)
      for (let i = 0; i < seg; i++) {
        const a1 = a0 + (i / seg) * sweep, a2 = a0 + ((i + 1) / seg) * sweep
        tri(capC, ctr, pt(r0, a2, d0), pt(r0, a1, d0))
      }
    }
    if (capB) {
      const [d1, r1] = profile[profile.length - 1]
      const ctr = pt(0, 0, d1)
      for (let i = 0; i < seg; i++) {
        const a1 = a0 + (i / seg) * sweep, a2 = a0 + ((i + 1) / seg) * sweep
        tri(capC, ctr, pt(r1, a1, d1), pt(r1, a2, d1))
      }
    }
    if (!full) {
      for (let k = 0; k < profile.length - 1; k++) {
        const [d0, r0] = profile[k], [d1, r1] = profile[k + 1]
        quad(UNDER, pt(0, a0, d0), pt(r0, a0, d0), pt(r1, a0, d1), pt(0, a0, d1))
        quad(UNDER, pt(0, a0 + sweep, d1), pt(r1, a0 + sweep, d1), pt(r0, a0 + sweep, d0), pt(0, a0 + sweep, d0))
      }
    }
  }

  function cyl(cIdx, x, y, z, r1, r2, len, seg = 20, axis = 0, capA = true, capB = true, capC = cIdx, a0 = 0, sweep = TAU) {
    const h = len * 0.5
    lathe(cIdx, x, y, z, [[-h, r1, cIdx], [h, r2, cIdx]], seg, axis, capA, capB, capC, a0, sweep)
  }

  function rod(cIdx, a, b, r1, r2 = r1, seg = 12) {
    const dir = v(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const len = dir.length()
    if (len < 0.1) return
    dir.divideScalar(len)
    const upRef = abs(dir.y) < 0.9 ? v(0, 1, 0) : v(1, 0, 0)
    const u = v(0,0,0).crossVectors(dir, upRef).normalize()
    const w = v(0,0,0).crossVectors(dir, u).normalize()
    const pA = v(a[0], a[1], a[2]), pB = v(b[0], b[1], b[2])
    for (let i = 0; i < seg; i++) {
      const t0 = i * TAU / seg, t1 = (i + 1) * TAU / seg
      const c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1)
      const n0 = v(u.x * c0 + w.x * s0, u.y * c0 + w.y * s0, u.z * c0 + w.z * s0)
      const n1 = v(u.x * c1 + w.x * s1, u.y * c1 + w.y * s1, u.z * c1 + w.z * s1)
      const q00 = pA.clone().addScaledVector(n0, r1)
      const q01 = pA.clone().addScaledVector(n1, r1)
      const q11 = pB.clone().addScaledVector(n1, r2)
      const q10 = pB.clone().addScaledVector(n0, r2)
      quad(cIdx, q00, q01, q11, q10, n0, n1, n1, n0)
      tri(cIdx, pA, q01, q00)
      tri(cIdx, pB, q10, q11)
    }
  }

  function dome(cIdx, cx, cy, cz, rx, ry, rz, phi0 = 0, phiLen = TAU, th0 = 0, thLen = PI * 0.55, segP = 20, segT = 9, rxRot = 0, ryRot = 0, rzRot = 0) {
    const euler = new T.Euler(rxRot, ryRot, rzRot, 'YXZ')
    const q = new T.Quaternion().setFromEuler(euler)
    const pt = (p, t) => {
      const st = sin(t), ct = cos(t), cp = cos(p), sp = sin(p)
      const lv = v(rx * st * cp, ry * ct, rz * st * sp).applyQuaternion(q)
      return v(cx + lv.x, cy + lv.y, cz + lv.z)
    }
    const nm = (p, t) => {
      const st = sin(t), ct = cos(t), cp = cos(p), sp = sin(p)
      return v(st * cp / max(1, rx), ct / max(1, ry), st * sp / max(1, rz)).normalize().applyQuaternion(q)
    }
    for (let j = 0; j < segT; j++) {
      const t0 = th0 + (j / segT) * thLen
      const t1 = th0 + ((j + 1) / segT) * thLen
      for (let i = 0; i < segP; i++) {
        const p0 = phi0 + (i / segP) * phiLen
        const p1 = phi0 + ((i + 1) / segP) * phiLen
        quad(cIdx, pt(p0, t0), pt(p1, t0), pt(p1, t1), pt(p0, t1), nm(p0, t0), nm(p1, t0), nm(p1, t1), nm(p0, t1))
      }
    }
  }

  function torus(cIdx, cx, cy, cz, R, r, segU = 24, segV = 10, axis = 0, a0 = 0, arc = TAU) {
    const pt = (u, w) => {
      const cw = cos(w), sw = sin(w), cu = cos(u), su = sin(u)
      const rad = R + r * cw, d = r * sw
      if (axis === 1) return v(cx + d, cy + rad * su, cz + rad * cu)
      if (axis === 2) return v(cx + rad * cu, cy + d, cz + rad * su)
      return v(cx + rad * cu, cy + rad * su, cz + d)
    }
    const nm = (u, w) => {
      const cw = cos(w), sw = sin(w), cu = cos(u), su = sin(u)
      if (axis === 1) return v(sw, cw * su, cw * cu)
      if (axis === 2) return v(cw * cu, sw, cw * su)
      return v(cw * cu, cw * su, sw)
    }
    for (let i = 0; i < segU; i++) {
      const u0 = a0 + (i / segU) * arc, u1 = a0 + ((i + 1) / segU) * arc
      for (let j = 0; j < segV; j++) {
        const w0 = (j / segV) * TAU, w1 = ((j + 1) / segV) * TAU
        quad(cIdx, pt(u0, w0), pt(u1, w0), pt(u1, w1), pt(u0, w1), nm(u0, w0), nm(u1, w0), nm(u1, w1), nm(u0, w1))
      }
    }
  }

  function plate(cIdx, poly, z, depth, edgeC = EDGE, tilt = 0, axis = 0, backC = UNDER) {
    const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length
    const cy = poly.reduce((a, p) => a + p[1], 0) / poly.length
    const map = (x, y, h) => {
      const lift = z + h + tilt * (x - cx)
      return axis === 1 ? v(lift, y, x) : axis === 2 ? v(x, lift, y) : v(x, y, lift)
    }
    const r = (f, h) => poly.map(([x, y]) => map(x + (cx - x) * f, y + (cy - y) * f, h))
    const face = r(0.08, 0), lip = r(0, -depth * 0.22), rear = r(0.03, -depth * 0.8), back = r(0.09, -depth)
    const mid = map(cx, cy, 0), backMid = map(cx, cy, -depth)
    for (let j = 0; j < poly.length; j++) {
      const k = (j + 1) % poly.length
      tri(cIdx, mid, face[j], face[k])
      quad(edgeC, face[k], face[j], lip[j], lip[k])
      quad(backC, lip[k], lip[j], rear[j], rear[k])
      quad(edgeC, rear[k], rear[j], back[j], back[k])
      tri(backC, backMid, back[k], back[j])
    }
  }

  function polyRing(cIdx, cx, cy, cz, rOuter, rInner, depth, sides = 24, rot = 0, backC = DARK) {
    const pt = (r, a, d) => v(cx + cos(a) * r, cy + sin(a) * r, cz + d)
    for (let i = 0; i < sides; i++) {
      const a0 = rot + (i / sides) * TAU
      const a1 = rot + ((i + 1) / sides) * TAU
      quad(cIdx, pt(rOuter, a0, 0), pt(rOuter, a1, 0), pt(rInner, a1, 0), pt(rInner, a0, 0))
      quad(backC, pt(rOuter, a1, depth), pt(rOuter, a0, depth), pt(rOuter, a0, 0), pt(rOuter, a1, 0))
      quad(backC, pt(rInner, a0, depth), pt(rInner, a1, depth), pt(rInner, a1, 0), pt(rInner, a0, 0))
    }
  }

  function polyDisc(cIdx, cx, cy, cz, r, sides = 24, rot = 0) {
    const ctr = v(cx, cy, cz)
    for (let i = 0; i < sides; i++) {
      const a0 = rot + (i / sides) * TAU
      const a1 = rot + ((i + 1) / sides) * TAU
      tri(cIdx, ctr, v(cx + cos(a1) * r, cy + sin(a1) * r, cz), v(cx + cos(a0) * r, cy + sin(a0) * r, cz))
    }
  }

  function done() {
    const g = mesh.geometry
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.setIndex(ix)
    g.computeBoundingSphere()
    kit.modules.push({mesh, parent, driver, s})
    return mesh
  }

  // Smooth curved lofted armor shell with interpolated vertex normals (eliminates balloons & boxy slabs!).
  function surf(cIdx, rows, closeLoop = false, flip = false) {
    const R = rows.length, C = rows[0].length
    const P = rows.map(r => r.map(q => q.isVector3 ? q : v(q[0], q[1], q[2])))
    const N = P.map((row, r) => row.map((p, c) => {
      const rp = P[min(R - 1, r + 1)][c], rm = P[max(0, r - 1)][c]
      const cp = P[r][closeLoop ? (c + 1) % C : min(C - 1, c + 1)]
      const cm = P[r][closeLoop ? (c - 1 + C) % C : max(0, c - 1)]
      const dr = v(0,0,0).subVectors(rp, rm)
      const dc = v(0,0,0).subVectors(cp, cm)
      const n = v(0,0,0).crossVectors(dc, dr)
      if (n.lengthSq() < 1e-8) return v(0, 1, 0)
      return n.normalize().multiplyScalar(flip ? -1 : 1)
    }))
    const cMax = closeLoop ? C : C - 1
    for (let r = 0; r < R - 1; r++) {
      for (let c = 0; c < cMax; c++) {
        const cn = (c + 1) % C
        if (flip) quad(cIdx, P[r][c], P[r + 1][c], P[r + 1][cn], P[r][cn], N[r][c], N[r + 1][c], N[r + 1][cn], N[r][cn])
        else quad(cIdx, P[r][c], P[r][cn], P[r + 1][cn], P[r + 1][c], N[r][c], N[r][cn], N[r + 1][cn], N[r + 1][c])
      }
    }
  }

  return {box, rbox, lathe, cyl, rod, dome, torus, plate, polyRing, polyDisc, surf, done}
}

export function assemblyOffset(m, s, at, t, end, dx, dy, dz, rx = 0, rz = 0) {
  m.position.set(s * at[0] * 0.001, at[1] * 0.001, at[2] * 0.001)
  m.rotation.set(0, 0, 0)
  if (t > 0 && t < end) {
    const u = T.MathUtils.smoothstep(t, 0, 0.36) * (1 - T.MathUtils.smoothstep(t, end - 0.42, end))
    m.position.x += s * u * dx
    m.position.y += u * dy
    m.position.z += u * dz
    m.rotation.x += u * rx
    m.rotation.z += s * u * rz
  }
}

// ── 1. HIGH-DETAIL MCU ARC REACTORS (Smooth 28-32 seg rings, stepped bezels & coils) ──
export function buildArcReactor(kit, spine, style) {
  const b = makeBuilder(kit, spine, 1, [0, 369, -203], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 369, -203], st.assembly, 1.35, 0, 0.04, -0.22)
  })
  b.polyDisc(DARK, 0, 0, -2, 74, 24, 0)
  if (style === 'artillery') {
    b.lathe(DARK, 0, 0, 0, [[0, 96, DARK], [-12, 95, BRASS], [-20, 92, DARK], [-34, 86, GOLD], [-38, 76, EDGE]], 32, 0, true, false)
    b.torus(GOLD, 0, 0, -35, 82, 9.5, 32, 10, 0)
    b.polyRing(EDGE, 0, 0, -39, 76, 58, 14, 24, 0, DARK)
    b.torus(LIGHT, 0, 0, -37, 56, 3.2, 28, 6, 0)
    b.polyDisc(LIGHT, 0, 0, -36, 58, 28, 0)
    b.polyDisc(CORE, 0, 0, -39.5, 34, 24, 0)
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12
      b.rod(DARK, [cos(a)*34, sin(a)*34, -40.5], [cos(a)*74, sin(a)*74, -40.5], 3.8, 3.0, 8)
      b.cyl(BRASS, cos(a)*82, sin(a)*82, -37, 3.2, 3.2, 5, 6, 0)
    }
    b.torus(GOLD, 0, 0, -10, 95, 6.5, 28, 8, 0)
  } else if (style === 'heavyCircle') {
    b.lathe(DARK, 0, 0, 0, [[0, 98, DARK], [-14, 96, SHELL], [-24, 90, GOLD], [-34, 82, DARK]], 32, 0, true, false)
    b.torus(GOLD, 0, 0, -33, 82, 10.5, 32, 10, 0)
    b.torus(UNDER, 0, 0, -31, 68, 6.5, 28, 8, 0)
    b.polyDisc(LIGHT, 0, 0, -29.5, 60, 28, 0)
    b.polyDisc(CORE, 0, 0, -32.5, 34, 24, 0)
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + PI / 8
      b.rod(BRASS, [cos(a)*30, sin(a)*30, -34.5], [cos(a)*80, sin(a)*80, -34.5], 4.8, 4, 8)
      b.cyl(EDGE, cos(a)*82, sin(a)*82, -36, 3.5, 3.5, 5, 6, 0)
    }
  } else if (style === 'triangle') {
    b.polyDisc(DARK, 0, 4, -4, 84, 6, PI / 2)
    b.plate(DARK, [[0, -76], [86, 56], [-86, 56]], -26, -24, EDGE)
    b.polyRing(EDGE, 0, 4, -29, 70, 52, 14, 3, -PI / 2, DARK)
    b.polyRing(SHELL, 0, 4, -27, 74, 68, 12, 3, -PI / 2, UNDER)
    b.polyDisc(LIGHT, 0, 4, -28, 53, 3, -PI / 2)
    b.polyDisc(CORE, 0, 4, -30, 29, 3, -PI / 2)
    for (let i = 0; i < 3; i++) {
      const a = -PI / 2 + i * TAU / 3
      b.cyl(EDGE, cos(a)*62, 4 + sin(a)*62, -31, 4, 4, 6, 8, 0)
    }
  } else if (style === 'pentagon') {
    // Mark L & Mark LXXXV — crisp circular Arc Reactor inside hexagonal gold nanotech bezel
    b.lathe(DARK, 0, 0, 0, [[0, 82, DARK], [-14, 78, BRASS], [-26, 74, DARK]], 6, 0, true, false)
    b.polyRing(GOLD, 0, 0, -28, 72, 52, 12, 6, 0, BRASS)
    b.polyRing(BRASS, 0, 0, -26, 76, 70, 10, 6, 0, DARK)
    b.torus(BRASS, 0, 0, -28, 47, 5.5, 28, 8, 0)
    b.torus(LIGHT, 0, 0, -27.5, 42, 2.5, 28, 6, 0)
    b.polyDisc(LIGHT, 0, 0, -27, 44, 24, 0)
    b.polyDisc(CORE, 0, 0, -29.5, 25, 22, 0)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + PI / 6
      b.rod(DARK, [cos(a) * 26, sin(a) * 26, -30.5], [cos(a) * 48, sin(a) * 48, -30.5], 2.8, 2.8, 8)
      b.cyl(GOLD, cos(a)*62, sin(a)*62, -30, 3.0, 3.0, 5, 6, 0)
    }
  } else if (style === 'hex') {
    b.cyl(DARK, 0, 0, -14, 78, 72, 26, 6, 0, true, true, DARK)
    b.polyRing(EDGE, 0, 0, -27, 68, 50, 12, 6, 0, DARK)
    b.polyRing(BRASS, 0, 0, -24, 72, 66, 8, 6, 0, DARK)
    b.polyDisc(LIGHT, 0, 0, -26, 50, 6, 0)
    b.polyDisc(CORE, 0, 0, -28.5, 28, 6, 0)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      b.rod(DARK, [cos(a)*28, sin(a)*28, -29.5], [cos(a)*64, sin(a)*64, -29.5], 2.8, 2.8, 8)
    }
  } else if (style === 'slit') {
    b.cyl(DARK, 0, 0, -12, 76, 70, 22, 16, 0, true, true, DARK)
    b.plate(UNDER, [[-66, 20], [0, 44], [66, 20], [56, -26], [0, -54], [-56, -26]], -23, -14, EDGE)
    b.plate(EDGE, [[-56, 15], [0, 34], [56, 15], [46, -18], [0, -39], [-46, -18]], -24.5, -5, DARK)
    b.plate(LIGHT, [[-44, 10], [0, 24], [44, 10], [36, -12], [0, -28], [-36, -12]], -25.5, -4, LIGHT)
    b.plate(CORE, [[-22, 3], [0, 11], [22, 3], [18, -5], [0, -13], [-18, -5]], -27, -3, LIGHT)
  } else {
    const r = style === 'mark1' ? 78 : style === 'warMachine' ? 76 : 72
    b.lathe(DARK, 0, 0, 0, [[0, r + 11, DARK], [-12, r + 9, style === 'mark1' ? SHELL : DARK], [-26, r + 2, DARK]], 30, 0, true, false)
    b.torus(style === 'mark1' || style === 'warMachine' ? EDGE : BRASS, 0, 0, -27, r - 4, 8, 30, 10, 0)
    b.polyRing(style === 'mark1' ? SHELL : EDGE, 0, 0, -30, r - 10, r - 23, 10, 28, 0, DARK)
    b.torus(LIGHT, 0, 0, -29.5, r - 22, 2.2, 28, 6, 0)
    b.polyDisc(LIGHT, 0, 0, -29, r - 21, 28, 0)
    b.polyDisc(CORE, 0, 0, -31.5, r * 0.36, 24, 0)
    const coils = style === 'mark1' ? 10 : 12
    for (let i = 0; i < coils; i++) {
      const a = i * TAU / coils
      b.rod(style === 'warMachine' ? ACCENT : DARK, [cos(a)*(r*0.38), sin(a)*(r*0.38), -32.5], [cos(a)*(r-11), sin(a)*(r-11), -32.5], 3.2, 2.7, 8)
      if (style === 'mark1') b.cyl(EDGE, cos(a)*70, sin(a)*70, -29.5, 4, 4, 6, 8, 0)
    }
  }
  b.done()
}

// Indices 0..26 match src/suits.js manifest 1-to-1!
export const PROFILES = [
  { rt:'pentagon',   helm:'classic',    sh:'goldTrim',   torso:'mk85',       limb:'mk85',       pack:'mk85'       }, // 0  Mark LXXXV
  { rt:'slit',       helm:'stealth',    sh:'aeroBlade',  torso:'sleek',      limb:'shotgun',    pack:'shotgun'    }, // 1  Mark XL · Shotgun
  { rt:'heavyCircle',helm:'hulkbuster', sh:'hulkbuster', torso:'hulkbuster', limb:'hulkbuster', pack:'hulkbuster' }, // 2  Mark XLIV · Hulkbuster
  { rt:'circle',     helm:'classic',    sh:'missilePod', torso:'mk7',        limb:'classic',    pack:'mk7'        }, // 3  Mark VII
  { rt:'hex',        helm:'orbital',    sh:'orbital',    torso:'collarRing', limb:'orbital',    pack:'starboost'  }, // 4  Mark XXXIX · Starboost
  { rt:'slit',       helm:'stealth',    sh:'sleekTrim',  torso:'sleek',      limb:'python',     pack:'python'     }, // 5  Mark XX · Python
  { rt:'slit',       helm:'stealth',    sh:'stealth',    torso:'stealth',    limb:'stealth',    pack:'sneaky'     }, // 6  Mark XV · Sneaky
  { rt:'circle',     helm:'classic',    sh:'chevron',    torso:'mk5',        limb:'mk5',        pack:'mk5'        }, // 7  Mark V
  { rt:'mark1',      helm:'mark1',      sh:'mark1',      torso:'mark1',      limb:'mark1',      pack:'mark1'      }, // 8  Mark I
  { rt:'circle',     helm:'rescue',     sh:'rescue',     torso:'rescue',     limb:'rescue',     pack:'rescue'     }, // 9  Mark XLIX · Rescue
  { rt:'triangle',   helm:'centurion',  sh:'centurion',  torso:'centurion',  limb:'centurion',  pack:'centurion'  }, // 10 Mark XXXIII · Silver Centurion
  { rt:'artillery',  helm:'classic',    sh:'orbital',    torso:'artillery',  limb:'heartbreaker',pack:'heartbreaker'},// 11 Mark XVII · Heartbreaker
  { rt:'hex',        helm:'igor',       sh:'igor',       torso:'igor',       limb:'igor',       pack:'igor'       }, // 12 Mark XXXVIII · Igor
  { rt:'hex',        helm:'centurion',  sh:'blueSteel',  torso:'sleek',      limb:'blueSteel',  pack:'blueSteel'  }, // 13 Mark XXX · Blue Steel
  { rt:'hex',        helm:'gamma',      sh:'gamma',      torso:'collarRing', limb:'gamma',      pack:'gamma'      }, // 14 Mark XXVI · Gamma
  { rt:'circle',     helm:'chrome',     sh:'chrome',     torso:'mk2',        limb:'chrome',     pack:'mk2'        }, // 15 Mark II
  { rt:'slit',       helm:'bones',      sh:'bones',      torso:'bones',      limb:'bones',      pack:'bones'      }, // 16 Mark XLI · Bones
  { rt:'circle',     helm:'classic',    sh:'goldTrim',   torso:'midas',      limb:'midas',      pack:'midas'      }, // 17 Mark XXI · Midas
  { rt:'hex',        helm:'hammerhead', sh:'deepSea',    torso:'collarRing', limb:'deepSea',    pack:'hammerhead' }, // 18 Mark XXXVII · Hammerhead
  { rt:'hex',        helm:'redSnapper', sh:'rescueCage', torso:'redSnapper', limb:'redSnapper', pack:'redSnapper' }, // 19 Mark XXXV · Red Snapper
  { rt:'slit',       helm:'stealth',    sh:'aeroBlade',  torso:'tiger',      limb:'tiger',      pack:'tiger'      }, // 20 Mark XIX · Tiger
  { rt:'circle',     helm:'classic',    sh:'classic',    torso:'mk3',        limb:'mk3',        pack:'mk3'        }, // 21 Mark III
  { rt:'circle',     helm:'classic',    sh:'classic',    torso:'mk47',       limb:'mk47',       pack:'mk47'       }, // 22 Mark XLVII
  { rt:'circle',     helm:'classic',    sh:'goldTrim',   torso:'mk42',       limb:'mk42',       pack:'mk42'       }, // 23 Mark XLII
  { rt:'slit',       helm:'stealth',    sh:'stealth',    torso:'stealth',    limb:'nightclub',  pack:'nightclub'  }, // 24 Mark XVI · Nightclub
  { rt:'pentagon',   helm:'classic',    sh:'nanoTrim',   torso:'mk50',       limb:'mk50',       pack:'mk50'       }, // 25 Mark L
  { rt:'warMachine', helm:'warMachine', sh:'warMachine', torso:'warMachine', limb:'warMachine', pack:'warMachine' }  // 26 War Machine Mk I
]

// ── 2. HIGH-DETAIL HELMETS (24-seg stepped ear hubs, rivets, lamps & sleek crests) ──
export function buildHelmet(kit, head, style, s) {
  const b = makeBuilder(kit, head, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.9, 0.08, 0.14, 0.06, -0.05, 0)
  })
  if (style === 'mark1') {
    b.lathe(SHELL, 0, 146, 8, [[-56, 108, SHELL], [-24, 110, DARK], [24, 110, SHELL], [56, 106, EDGE]], 24, 2, false, false)
    b.dome(SHELL, 0, 178, 8, 108, 66, 112, 0, TAU, 0, PI * 0.48, 22, 6)
    b.box(DARK, 0, 160, -124, 126, 18, 24, 4, EDGE)
    b.cyl(EDGE, 100, 124, -6, 22, 20, 22, 16, 1)
    for (let i = 0; i < 6; i++) b.cyl(EDGE, 106, 174 - i * 14, -22, 4, 4, 7, 8, 1)
  } else if (style === 'hulkbuster') {
    b.dome(SHELL, 0, 148, 10, 118, 100, 122, 0, TAU, 0, PI * 0.43, 18, 6)
    b.torus(GOLD, 0, 152, -8, 112, 9.5, 18, 7, 2, 0.2, PI * 0.65)
    b.cyl(GOLD, 106, 120, -4, 28, 24, 24, 14, 1)
    b.torus(DARK, 118, 120, -4, 19, 4, 12, 6, 1)
    b.cyl(LIGHT, 120, 120, -4, 12, 12, 8, 12, 1)
    b.box(SHELL, 0, 224, -4, 54, 18, 104, 5, GOLD)
  } else if (style === 'igor') {
    b.torus(EDGE, 0, 134, 8, 120, 10, 22, 8, 0, 0.15, PI - 0.3)
    b.cyl(BRASS, 102, 122, -2, 25, 21, 22, 16, 1)
    b.cyl(LIGHT, 114, 122, -2, 11, 10, 8, 14, 1)
    b.box(ACCENT, 0, 228, 6, 48, 18, 112, 5, EDGE)
    for (const z of [-24, 24]) b.cyl(EDGE, 24, 232, z, 4, 4, 8, 8, 2)
  } else if (style === 'warMachine') {
    b.box(EDGE, 0, 212, -48, 88, 16, 74, 5, DARK)
    b.cyl(DARK, 96, 122, -8, 24, 20, 26, 18, 1)
    b.torus(EDGE, 108, 122, -8, 18, 3.2, 16, 6, 1)
    b.cyl(ACCENT, 110, 122, -8, 12, 12, 8, 14, 1)
    b.box(EDGE, 94, 156, -42, 18, 18, 44, 4, DARK)
    b.cyl(LIGHT, 94, 156, -65, 6, 6, 6, 10, 0)
  } else if (style === 'redSnapper') {
    b.cyl(EDGE, 102, 140, -24, 20, 18, 42, 16, 0)
    b.torus(DARK, 102, 140, -45, 16, 3, 14, 6, 0)
    b.cyl(LIGHT, 102, 140, -46, 12.5, 12.5, 8, 14, 0)
    b.box(GOLD, 0, 224, 0, 52, 16, 108, 4, EDGE)
  } else if (style === 'hammerhead') {
    b.cyl(BRASS, 0, 224, -46, 22, 18, 44, 18, 0)
    b.torus(DARK, 0, 224, -68, 18, 3.5, 16, 6, 0)
    b.cyl(LIGHT, 0, 224, -70, 14, 14, 10, 14, 0)
    b.cyl(UNDER, 100, 122, 0, 28, 24, 22, 16, 1)
    b.cyl(LIGHT, 112, 122, 0, 12, 12, 7, 14, 1)
  } else if (style === 'gamma') {
    b.box(ACCENT, 0, 226, -18, 84, 18, 100, 5, DARK)
    b.cyl(LIGHT, 42, 222, -70, 10, 10, 8, 12, 0)
    b.cyl(BRASS, 98, 120, 0, 26, 22, 22, 16, 1)
    b.torus(EDGE, 108, 120, 0, 17, 3, 14, 6, 1)
  } else if (style === 'orbital') {
    b.torus(GOLD, 0, 144, 4, 108, 6, 24, 8, 2, 0, PI)
    b.cyl(DARK, 96, 122, -2, 25, 22, 20, 18, 1)
    b.torus(EDGE, 106, 122, -2, 19, 3, 16, 6, 1)
    b.cyl(GOLD, 107, 122, -2, 15, 13, 7, 16, 1)
  } else if (style === 'stealth') {
    b.plate(SHELL, [[0, 228], [38, 214], [62, 178], [26, 188], [0, 208]], 4, 96, EDGE, 0, 0, DARK)
    b.cyl(DARK, 92, 120, 4, 19, 16, 18, 12, 1)
    b.cyl(LIGHT, 102, 120, 4, 8, 8, 6, 10, 1)
  } else if (style === 'rescue') {
    b.plate(ACCENT, [[76, 128], [108, 176], [104, 140], [82, 104]], 24, 16, GOLD, 0.1, 1, UNDER)
    b.cyl(GOLD, 94, 122, 2, 22, 18, 16, 16, 1)
    b.torus(EDGE, 102, 122, 2, 15, 2.8, 16, 6, 1)
    b.cyl(LIGHT, 103, 122, 2, 9, 9, 6, 14, 1)
  } else if (style === 'centurion') {
    b.box(SHELL, 0, 224, 10, 24, 14, 120, 4, EDGE)
    b.plate(EDGE, [[80, 138], [108, 172], [106, 118], [82, 98]], 14, 14, ACCENT, 0.08, 1, DARK)
    b.cyl(DARK, 94, 122, 4, 22, 18, 16, 16, 1)
    b.cyl(LIGHT, 103, 122, 4, 9, 9, 5, 12, 1)
  } else if (style === 'bones') {
    b.torus(GOLD, 96, 122, 0, 21, 4.5, 20, 8, 1)
    b.cyl(DARK, 94, 122, 0, 15, 15, 14, 14, 1)
    b.box(GOLD, 0, 222, 10, 16, 12, 114, 3, DARK)
  } else if (style === 'chrome') {
    b.cyl(EDGE, 92, 120, 2, 23, 20, 14, 20, 1)
    b.cyl(SHELL, 100, 120, 2, 14, 14, 6, 18, 1)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6
      b.cyl(DARK, 102, 120 + sin(a) * 16, 2 + cos(a) * 16, 2.5, 2.5, 4, 6, 1)
    }
  } else {
    b.cyl(DARK, 92, 120, 2, 22, 20, 14, 20, 1)
    b.torus(BRASS, 100, 120, 2, 18, 3.8, 20, 8, 1)
    b.cyl(EDGE, 102, 120, 2, 11, 11, 5, 18, 1)
    b.box(SHELL, 0, 222, 12, 22, 10, 86, 3, BRASS)
  }
  b.done()
}

// ── 3. TORSO HARDWARE (Collar rings, pistons, vents, micro-reactors — zero slabs) ──
export function buildTorso(kit, spine, style, s) {
  const b = makeBuilder(kit, spine, s, [0, 0, 0], (m, side, _k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.38, 0.14, 0.06, -0.14, 0, -0.12)
  })
  if (style === 'hulkbuster') {
    b.torus(GOLD, 0, 514, -8, 154, 22, 20, 8, 2, 0, PI)
    b.torus(SHELL, 0, 496, -8, 172, 16, 18, 7, 2, 0, PI)
    // Detailed sleeved clavicle hydraulic damper struts
    b.rod(DARK, [126, 466, -158], [168, 326, -138], 18, 16, 10)
    b.rod(EDGE, [130, 444, -162], [164, 344, -142], 9.5, 9.5, 8)
    b.box(GOLD, 114, 488, -118, 66, 30, 74, 8, BRASS)
    b.cyl(LIGHT, 114, 488, -156, 10, 10, 6, 10, 0)
  } else if (style === 'igor') {
    b.torus(EDGE, 0, 520, 14, 162, 18, 24, 9, 2, 0, PI)
    b.rod(BRASS, [144, 486, -136], [174, 286, -144], 13, 12, 10)
    b.rod(EDGE, [144, 456, -139], [170, 316, -145], 7, 7, 8)
    b.box(ACCENT, 118, 498, -112, 68, 32, 84, 8, DARK)
  } else if (style === 'mark1') {
    b.torus(DARK, 0, 504, -6, 140, 15, 20, 8, 2, 0, PI)
    b.rod(DARK, [78, 500, -144], [118, 250, -162], 11, 11, 8)
    for (let i = 0; i < 6; i++) {
      b.cyl(EDGE, 86 + i * 7, 456 - i * 32, -164, 4.8, 4.8, 7, 8, 0)
    }
    b.cyl(EDGE, 122, 484, -124, 16, 14, 28, 14, 2)
  } else if (style === 'mk7') {
    b.box(EDGE, 126, 512, -52, 54, 40, 108, 9, DARK)
    b.cyl(VENT, 126, 512, -106, 18, 14, 14, 16, 0)
    b.torus(GOLD, 126, 512, -108, 16, 3.2, 16, 6, 0)
    b.torus(GOLD, 0, 504, -4, 128, 9, 24, 8, 2, 0.2, PI * 0.65)
  } else if (style === 'rescue') {
    for (const [mx, my, mz] of [[104, 434, -184], [148, 392, -160], [118, 326, -172], [86, 252, -158]]) {
      b.cyl(GOLD, mx, my, mz, 12.5, 10.5, 9, 14, 0)
      b.torus(BRASS, mx, my, mz - 4.5, 9, 2, 14, 6, 0)
      b.cyl(LIGHT, mx, my, mz - 5.5, 7.5, 7.5, 5, 12, 0)
    }
    b.torus(GOLD, 0, 500, -6, 122, 7.5, 24, 8, 2, 0.2, PI * 0.6)
  } else if (style === 'mk50') {
    b.rod(LIGHT, [78, 396, -188], [156, 444, -154], 3.8, 3, 8)
    b.rod(LIGHT, [68, 304, -178], [136, 336, -144], 3.2, 2.8, 8)
    b.rod(GOLD, [64, 466, -156], [144, 496, -110], 5.5, 4.5, 8)
  } else if (style === 'mk85') {
    b.rod(GOLD, [68, 466, -158], [158, 498, -104], 10, 8, 10)
    b.rod(BRASS, [58, 252, -164], [122, 276, -140], 6.5, 5.5, 10)
    b.cyl(DARK, 118, 502, -48, 12, 10, 12, 10, 2)
  } else if (style === 'mk47') {
    b.rod(ACCENT, [70, 464, -156], [154, 496, -104], 9, 7, 10)
    b.box(EDGE, 118, 504, -48, 38, 22, 78, 6, DARK)
  } else if (style === 'mk42') {
    b.rod(ACCENT, [72, 462, -154], [148, 494, -104], 8.5, 6.5, 10)
    b.box(GOLD, 116, 498, -50, 36, 18, 72, 5, BRASS)
  } else if (style === 'mk5') {
    for (let i = 0; i < 3; i++) {
      b.rod(i % 2 ? EDGE : SHELL, [54, 244 + i * 28, -160], [116, 258 + i * 28, -138], 5.5, 4.5, 8)
    }
    b.box(EDGE, 116, 502, -46, 36, 20, 74, 5, DARK)
  } else if (style === 'artillery') {
    b.torus(GOLD, 0, 504, -8, 134, 12, 24, 9, 2, 0.25, PI * 0.55)
    b.box(GOLD, 118, 464, -134, 56, 28, 38, 7, BRASS)
    b.cyl(LIGHT, 118, 464, -154, 8, 8, 6, 10, 0)
  } else if (style === 'centurion') {
    b.rod(EDGE, [74, 468, -154], [160, 498, -98], 9, 7, 10)
    b.box(EDGE, 122, 506, -42, 42, 24, 82, 6, SHELL)
  } else if (style === 'warMachine') {
    b.box(EDGE, 118, 502, -62, 56, 34, 118, 7, DARK)
    b.rod(EDGE, [90, 474, -148], [148, 362, -154], 8, 7, 10)
    b.cyl(ACCENT, 118, 502, -122, 10, 8, 12, 12, 0)
    for (const z of [-92, -32]) b.cyl(DARK, 118, 520, z, 4.5, 4.5, 8, 8, 2)
  } else if (style === 'redSnapper') {
    b.torus(EDGE, 0, 506, -8, 146, 15, 22, 9, 2, 0, PI)
    b.rod(ACCENT, [118, 484, -156], [154, 326, -148], 10, 10, 10)
    b.cyl(LIGHT, 126, 488, -138, 13, 13, 14, 14, 0)
    b.torus(DARK, 126, 488, -145, 13, 2.5, 14, 6, 0)
  } else if (style === 'bones') {
    for (let i = 0; i < 4; i++) {
      b.rod(GOLD, [38, 208 + i * 44, -162], [116, 222 + i * 44, -138], 5.5, 4.5, 8)
    }
    b.rod(GOLD, [84, 476, -148], [134, 310, -146], 6.5, 5.5, 8)
  } else if (style === 'collarRing') {
    b.torus(ACCENT, 0, 502, -10, 134, 13, 24, 8, 2, 0.15, PI * 0.72)
    b.box(EDGE, 120, 504, -52, 42, 22, 80, 6, DARK)
  } else if (style === 'tiger') {
    b.rod(ACCENT, [72, 464, -154], [156, 496, -100], 7.5, 5.5, 10)
    b.rod(EDGE, [54, 290, -166], [128, 318, -138], 4.5, 3.8, 8)
  } else {
    b.rod(style === 'mk2' ? EDGE : BRASS, [70, 462, -154], [148, 492, -104], 6, 4.5, 8)
  }
  b.done()
}

// ── 4. HIGH-DETAIL SHOULDERS (Layered contoured lames — ZERO balloons!) ──
export function buildShoulder(kit, guard, style, s) {
  const b = makeBuilder(kit, guard, s, [0, 0, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.22, 0.14, 0.05, 0, -0.45)
    m.position.y += k.hit * 0.018
    m.rotation.z += side * (0.03 * k.glide + 0.08 * k.hit)
  })
  if (style === 'hulkbuster') {
    // Layered contoured Hulkbuster deltoid armor plates + recessed venting + glowing ring!
    b.dome(SHELL, 28, -20, 0, 126, 98, 138, 0, TAU, 0, PI * 0.56, 16, 6, 0, 0, -PI * 0.34)
    b.dome(GOLD, 28, -2, 0, 114, 72, 126, 0, TAU, 0, PI * 0.42, 16, 5, 0, 0, -PI * 0.30)
    b.torus(GOLD, 126, -34, 0, 68, 12, 18, 7, 1)
    b.cyl(DARK, 132, -34, 0, 52, 48, 22, 14, 1)
    b.cyl(LIGHT, 142, -34, 0, 24, 24, 9, 12, 1)
    b.box(EDGE, 98, 38, 0, 38, 22, 108, 6, DARK)
  } else if (style === 'igor') {
    // Contoured multi-lame heavy industrial boiler pauldron + side rail
    b.dome(SHELL, 32, -18, 0, 130, 96, 142, 0, TAU, 0, PI * 0.56, 20, 7, 0, 0, -PI * 0.36)
    b.torus(EDGE, 132, -30, 0, 70, 11, 20, 8, 1)
    b.box(ACCENT, 104, 40, -10, 56, 24, 118, 6, DARK)
    for (const z of [-42, 0, 42]) b.cyl(BRASS, 134, 44, z - 10, 5, 5, 8, 8, 1)
  } else if (style === 'mark1') {
    b.dome(SHELL, 26, -18, 0, 112, 96, 120, 0, TAU, 0, PI * 0.54, 18, 6, 0, 0, -PI * 0.36)
    b.torus(DARK, 110, -28, 0, 62, 8.5, 16, 8, 1)
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8
      b.cyl(EDGE, 116, -28 + sin(a) * 52, cos(a) * 52, 4, 4, 8, 8, 1)
    }
  } else if (style === 'missilePod') {
    b.box(EDGE, 88, 60, 0, 50, 44, 110, 8, DARK)
    b.box(SHELL, 88, 82, 10, 44, 10, 90, 3, GOLD) // hinged bay lid
    for (let i = 0; i < 3; i++) {
      b.cyl(GOLD, 88, 66, -30 + i * 30, 9.5, 6.5, 22, 12, 0)
      b.cyl(DARK, 88, 66, -16 + i * 30, 11, 11, 8, 12, 0)
    }
    b.torus(GOLD, 104, -18, 0, 56, 7.5, 20, 8, 1)
  } else if (style === 'warMachine') {
    b.plate(EDGE, [[-64, 34], [-18, 68], [58, 62], [72, -14], [-58, -18]], 104, 24, DARK, 0.06, 1, DARK)
    b.cyl(ACCENT, 114, -22, 0, 26, 22, 18, 16, 1)
    b.torus(DARK, 122, -22, 0, 21, 3.2, 16, 6, 1)
    for (const z of [-44, 0, 44]) b.cyl(DARK, 110, 42, z, 4.5, 4.5, 8, 8, 1)
  } else if (style === 'centurion') {
    b.plate(EDGE, [[-76, 18], [-12, 84], [76, 78], [84, 20], [52, -32], [-56, -28]], 114, 22, SHELL, 0.08, 1, DARK)
    b.plate(SHELL, [[-52, 22], [-4, 62], [54, 58], [56, 18]], 118, 8, EDGE, 0.08, 1, DARK)
    b.torus(SHELL, 106, -16, 0, 54, 7, 20, 8, 1)
  } else if (style === 'blueSteel') {
    b.plate(ACCENT, [[-68, 8], [-14, 78], [76, 98], [58, -16]], 108, 18, EDGE, 0.08, 1, DARK)
    b.torus(EDGE, 104, -18, 0, 52, 6, 20, 8, 1)
  } else if (style === 'rescueCage') {
    b.cyl(EDGE, 108, 52, -48, 19, 16, 32, 14, 0)
    b.torus(DARK, 108, 52, -64, 16, 2.8, 14, 6, 0)
    b.cyl(LIGHT, 108, 52, -66, 12, 12, 8, 14, 0)
    b.torus(EDGE, 112, -18, 0, 58, 8, 18, 8, 1)
  } else if (style === 'aeroBlade') {
    b.plate(SHELL, [[-72, -12], [-22, 62], [68, 42], [62, -24]], 100, 18, ACCENT, 0.06, 1, DARK)
  } else if (style === 'stealth') {
    b.plate(SHELL, [[-76, -8], [-32, 56], [48, 62], [74, 8], [46, -28]], 98, 18, EDGE, 0.06, 1, DARK)
  } else if (style === 'chevron') {
    b.torus(EDGE, 98, 4, 0, 56, 7, 20, 8, 1, -0.6, PI * 0.7)
    b.torus(SHELL, 104, -22, 0, 52, 6.5, 20, 8, 1, -0.5, PI * 0.65)
  } else if (style === 'bones') {
    b.torus(GOLD, 82, 12, 0, 62, 7.5, 20, 8, 1, -0.7, PI * 0.85)
    b.rod(DARK, [86, 56, -42], [110, -24, 0], 6, 5, 8)
  } else if (style === 'chrome') {
    b.torus(EDGE, 102, -16, 0, 52, 6, 22, 8, 1)
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8
      b.cyl(DARK, 106, -16 + sin(a) * 48, cos(a) * 48, 2.8, 2.8, 6, 6, 1)
    }
  } else if (style === 'orbital' || style === 'deepSea' || style === 'gamma') {
    b.torus(style === 'orbital' ? GOLD : ACCENT, 108, -16, 0, 56, 8, 22, 8, 1)
    b.cyl(DARK, 110, -16, 0, 34, 30, 14, 16, 1)
  } else if (style === 'rescue') {
    b.plate(GOLD, [[-56, 16], [12, 66], [62, 22], [18, -16]], 98, 14, ACCENT, 0.06, 1, UNDER)
    b.cyl(LIGHT, 108, 18, -22, 8, 8, 6, 12, 0)
  } else if (style === 'nanoTrim') {
    b.rod(GOLD, [56, 66, -48], [108, 6, 0], 6, 5, 8)
    b.rod(LIGHT, [64, 52, -52], [112, -10, 0], 3.5, 3, 8)
  } else if (style === 'goldTrim') {
    b.torus(SHELL, 102, -16, 0, 52, 6.5, 22, 8, 1, -0.5, PI * 0.7)
  } else {
    b.torus(BRASS, 100, -18, 0, 50, 6, 20, 8, 1, -0.5, PI * 0.65)
  }
  b.done()
}

// ── 5. ARMS, GAUNTLETS, LEGS & BOOTS (Ergonomic lathe profiles — zero tin cans!) ──
export function buildLimbs(kit, limb, style, s) {
  const {elbow, knee, boot} = limb

  const el = makeBuilder(kit, elbow, s, [0, -135, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.14, -0.04, 0.16, 0, 0.24)
    m.rotation.z += side * (0.04 * k.glide + 0.08 * k.hit)
  })
  if (style === 'hulkbuster') {
    // Ergonomic sculpted Hulkbuster hydraulic forearm fairing (tapered multi-ring lathe!)
    el.lathe(SHELL, 6, 0, 0, [
      [-104, 72, GOLD], [-88, 82, SHELL], [-58, 92, SHELL],
      [-10, 96, GOLD], [46, 94, SHELL], [88, 86, UNDER], [102, 74, DARK]
    ], 18, 2, false, false)
    el.box(GOLD, 96, -12, 0, 32, 134, 88, 9, BRASS)
    el.cyl(LIGHT, 114, -12, 0, 18, 18, 7, 12, 1)
    el.torus(BRASS, 112, -12, 0, 19, 3, 12, 6, 1)
    el.cyl(LIGHT, 46, 62, -88, 11, 11, 7, 12, 0)
    el.rod(EDGE, [82, 86, -42], [78, -90, -40], 8, 7, 8)
  } else if (style === 'igor') {
    // Ergonomic tapered industrial lifter gauntlet + twin exposed chrome pistons
    el.lathe(SHELL, 6, 0, 0, [
      [-106, 74, EDGE], [-84, 88, SHELL], [-30, 96, SHELL],
      [42, 94, SHELL], [86, 86, EDGE], [102, 76, DARK]
    ], 22, 2, false, false)
    el.rod(EDGE, [98, 94, -30], [92, -104, -30], 10, 9, 10)
    el.rod(EDGE, [98, 94,  30], [92, -104,  30], 10, 9, 10)
    el.torus(BRASS, 6, -86, 0, 86, 9, 20, 8, 2)
  } else if (style === 'redSnapper') {
    el.plate(EDGE, [[-44, 86], [44, 86], [52, -76], [-52, -76]], 88, 22, SHELL, 0.04, 1, DARK)
    // Articulated upper/lower serrated twin-jaw hydraulic disaster rescue pincer claws
    el.rod(ACCENT, [92, 76, -34], [88, -162, -46], 15, 11, 10)
    el.rod(ACCENT, [92, 76,  34], [88, -162,  46], 15, 11, 10)
    el.rod(EDGE, [90, -162, -46], [68, -234, -14], 11, 6.5, 10)
    el.rod(EDGE, [90, -162,  46], [68, -234,  14], 11, 6.5, 10)
    el.rod(DARK, [82, 48, -18], [82, -108, -18], 7, 6, 8)
    el.rod(DARK, [82, 48,  18], [82, -108,  18], 7, 6, 8)
    for (let i = 0; i < 3; i++) {
      el.cyl(EDGE, 86, -42 - i * 44, -38, 6, 6, 12, 8, 1)
      el.cyl(EDGE, 86, -42 - i * 44,  38, 6, 6, 12, 8, 1)
    }
  } else if (style === 'mark1') {
    el.plate(SHELL, [[-46, 84], [46, 84], [48, -78], [-48, -78]], 84, 18, DARK, 0.04, 1, DARK)
    el.cyl(EDGE, 94, -18, -24, 13, 12, 188, 14, 2)
    el.lathe(DARK, 94, -120, -24, [[-22, 18, DARK], [-8, 15, EDGE], [16, 12, DARK]], 14, 2, true, false)
    el.cyl(BRASS, 94, 48, -24, 16, 16, 20, 12, 2)
  } else if (style === 'warMachine') {
    // Detailed twin-barrel wrist SMG pods with perforated cooling shrouds & laser sight
    el.box(DARK, 90, -16, 0, 38, 138, 56, 7, EDGE)
    el.box(SHELL, 102, 28, 0, 16, 52, 42, 4, EDGE)
    for (const dz of [-14, 14]) {
      el.cyl(EDGE, 98, -110, dz, 8, 7.5, 92, 12, 2)
      el.cyl(DARK, 98, -158, dz, 10.5, 10.5, 16, 12, 2)
      el.torus(EDGE, 98, -124, dz, 9, 2, 12, 6, 2)
    }
    el.cyl(ACCENT, 108, -48, 0, 7, 7, 8, 12, 1)
    el.rod(EDGE, [104, 16, -24], [104, -84, -24], 3.5, 3.5, 6)
  } else if (style === 'centurion' || style === 'blueSteel') {
    el.plate(EDGE, [[-28, 76], [28, 76], [32, -62], [0, -238], [-32, -62]], 92, 16, LIGHT, 0, 1, DARK)
    el.plate(LIGHT, [[-7, 16], [7, 16], [10, -164], [0, -220], [-10, -164]], 99, 7, LIGHT, 0, 1, LIGHT)
    el.box(DARK, 86, 42, 0, 22, 68, 52, 5, EDGE) // emitter clamp housing
    for (const y of [22, 58]) el.cyl(EDGE, 98, y, 0, 5, 5, 8, 8, 1)
  } else if (style === 'shotgun' || style === 'tiger') {
    el.plate(SHELL, [[-34, 86], [22, 68], [34, -92], [-28, -82]], 86, 18, ACCENT, 0.06, 1, DARK)
    el.lathe(DARK, 80, 12, 22, [[-72, 14, BRASS], [-48, 18, DARK], [44, 16, DARK], [68, 10, EDGE]], 16, 2, true, true)
    el.torus(ACCENT, 80, -34, 22, 18, 2.5, 16, 6, 2)
  } else if (style === 'mk50' || style === 'mk85') {
    el.rod(LIGHT, [88, 62, -12], [78, -68, -12], 3.5, 3, 10)
    el.plate(GOLD, [[-18, 62], [18, 62], [22, -66], [-18, -66]], 84, 10, BRASS, 0.04, 1, UNDER)
    el.torus(GOLD, 4, -84, 0, 68, 5, 22, 6, 2) // sleek wrist stabilizer ring
    el.cyl(LIGHT, 86, -42, 8, 6.5, 6.5, 6, 12, 1)
  } else if (style === 'rescue') {
    el.rod(GOLD, [84, 62, -10], [74, -66, -10], 4.5, 3.8, 10)
    el.cyl(LIGHT, 84, -18, 0, 9, 9, 6, 16, 1)
    el.torus(GOLD, 4, -84, 0, 68, 4.5, 20, 6, 2)
  } else if (style === 'mk5') {
    for (let i = 0; i < 4; i++) el.rod(i % 2 ? EDGE : SHELL, [74, 60 - i * 36, -32], [74, 60 - i * 36, 32], 6.5, 6.5, 10)
  } else if (style === 'heartbreaker') {
    el.plate(GOLD, [[-22, 64], [22, 64], [24, -62], [-22, -62]], 84, 12, BRASS, 0.04, 1, UNDER)
    el.cyl(LIGHT, 88, -28, 0, 8, 8, 6, 14, 1)
  } else if (style === 'bones') {
    el.rod(GOLD, [78, 72, -18], [72, -74, -18], 5, 4, 10)
    el.rod(GOLD, [78, 72,  18], [72, -74,  18], 5, 4, 10)
    el.torus(GOLD, 4, -62, 0, 68, 4.5, 18, 6, 2)
    el.torus(DARK, 4,  38, 0, 74, 4.5, 18, 6, 2)
  } else if (style === 'stealth' || style === 'nightclub' || style === 'python') {
    el.plate(SHELL, [[-24, 72], [18, 68], [26, -78], [-20, -68]], 84, 13, ACCENT, 0.05, 1, DARK)
    el.cyl(DARK, 80, -38, 12, 11, 9, 64, 12, 2)
    el.cyl(LIGHT, 80, -72, 12, 6, 6, 5, 10, 2)
  } else {
    const colTrim = style === 'chrome' ? EDGE : style === 'mk47' ? ACCENT : BRASS
    el.plate(colTrim, [[-18, 60], [18, 60], [20, -60], [-18, -60]], 82, 11, DARK, 0.04, 1, DARK)
    el.torus(colTrim, 4, -82, 0, 66, 4.5, 18, 6, 2)
  }
  el.done()

  // Shin / Calf Greave hardware ('tiger' preserves userData.attachment23='CometTurbine'!)
  const kn = makeBuilder(kit, knee, s, [0, -195, 0], (m, side, k, st) => {
    assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.08, -0.1, 0.14)
    m.rotation.x = -0.05 * k.glide
  }, style === 'tiger' ? 'CometTurbine' : '')
  if (style === 'hulkbuster') {
    kn.dome(GOLD, 0, 148, -56, 84, 80, 72, PI * 0.5, PI, PI * 0.18, PI * 0.65, 16, 6)
    kn.plate(SHELL, [[-44, 96], [42, 108], [52, -104], [-42, -96]], 90, 24, GOLD, 0.06, 1, UNDER)
    kn.torus(GOLD, 4, -138, 0, 66, 9, 16, 6, 2) // snug fitted ankle collar!
  } else if (style === 'igor') {
    kn.dome(EDGE, 0, 144, -52, 80, 72, 68, PI * 0.5, PI, PI * 0.18, PI * 0.65, 18, 7)
    kn.rod(EDGE, [82, 92, -30], [82, -118, -28], 11, 10, 10)
    kn.rod(BRASS, [82, 92,  30], [82, -118,  28], 9.5, 9, 10)
    kn.torus(EDGE, 4, -136, 0, 68, 9, 20, 8, 2) // snug fitted ankle collar!
  } else if (style === 'mark1') {
    kn.plate(SHELL, [[-42, 84], [42, 92], [46, -104], [-40, -94]], 86, 20, DARK, 0.04, 1, DARK)
    kn.torus(DARK, 4, -124, 0, 70, 8.5, 16, 8, 2)
  } else if (style === 'tiger') {
    kn.lathe(DARK, 94, 0, 48, [[-112, 30, BRASS], [-92, 38, DARK], [82, 42, DARK], [110, 32, EDGE]], 20, 2, false, false)
    kn.torus(BRASS, 94, -102, 48, 36, 7.5, 20, 8, 2)
    kn.cyl(LIGHT, 94, -114, 48, 24, 20, 16, 16, 2)
    kn.plate(SHELL, [[-40, 86], [24, 98], [38, -102], [-34, -88]], 80, 18, ACCENT, 0.06, 1, DARK)
  } else if (style === 'warMachine') {
    kn.plate(EDGE, [[-34, 72], [30, 80], [34, -88], [-32, -80]], 78, 16, DARK, 0.05, 1, DARK)
    kn.cyl(ACCENT, 86, -42, 18, 10, 10, 8, 12, 1)
    kn.torus(DARK, 4, -128, 0, 68, 7.5, 18, 8, 2)
  } else if (style === 'shotgun') {
    kn.plate(ACCENT, [[-32, 92], [28, 104], [42, -96], [-28, -82]], 78, 16, EDGE, 0.06, 1, DARK)
  } else if (style === 'mk85' || style === 'mk42' || style === 'mk47') {
    kn.plate(style === 'mk47' ? ACCENT : GOLD, [[-30, 84], [22, 96], [30, -96], [-28, -84]], 76, 14, SHELL, 0.06, 1, UNDER)
  } else if (style === 'bones') {
    kn.rod(GOLD, [72, 92, -16], [70, -102, -16], 5.5, 4.5, 8)
  } else {
    kn.plate(style === 'chrome' ? EDGE : SHELL, [[-26, 76], [20, 86], [26, -86], [-24, -76]], 74, 13, EDGE, 0.05, 1, DARK)
  }
  kn.done()

  if (style === 'hulkbuster' || style === 'igor' || style === 'mark1') {
    const bt = makeBuilder(kit, boot, s, [0, -24, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -24, 0], st.assembly, 0.45, 0.05, -0.06, 0.08)
    })
    bt.box(style === 'hulkbuster' ? GOLD : SHELL, 0, -22, -32, style === 'igor' ? 148 : 138, 62, 266, 14, DARK)
    bt.done()
  }
}

// ── 6. HIGH-DETAIL DORSAL PACKS, WINGS, THRUSTERS & BELTED M134 MINIGUN ──
export function buildDorsalPack(kit, spine, style, s) {
  if (style === 'mk85') {
    const p = makeBuilder(kit, spine, s, [114, 420, 172], (m, side, k, st) => {
      assemblyOffset(m, side, [114, 420, 172], st.assembly, 1.15, 0.14, 0.06, 0.24)
      m.rotation.set(-0.18 * k.glide, -side * 0.22 * k.glide, side * (-0.08 - 0.55 * k.glide))
    })
    p.plate(SHELL, [[-34, -120], [-20, 118], [52, 136], [76, -86], [12, -148]], 24, 32, GOLD, 0.12, 0, UNDER)
    p.plate(GOLD, [[-12, 24], [38, 108], [56, 38], [16, -54]], 30, 12, GOLD, 0.12, 0, UNDER)
    p.cyl(DARK, 12, -110, 22, 20, 16, 30, 14, 2)
    p.cyl(LIGHT, 12, -126, 22, 12, 12, 7, 14, 2)
    p.done()
  } else if (style === 'mk3' || style === 'mk2' || style === 'mk47' || style === 'mk5') {
    const p = makeBuilder(kit, spine, s, [104, 405, 170], (m, side, k, st) => {
      assemblyOffset(m, side, [104, 405, 170], st.assembly, 1.15, 0.12, 0.06, 0.24)
      m.rotation.set(-0.28 * k.glide - 0.35 * k.brake, -side * (0.14 + 0.2 * k.brake), side * (-0.12 - 0.38 * k.glide))
    })
    p.plate(SHELL, [[-38, -110], [-28, 98], [46, 112], [60, -82]], 22, 26, style === 'mk2' ? EDGE : BRASS, 0.12, 0, DARK)
    p.lathe(DARK, 12, -112, 18, [[-22, 20, BRASS], [-8, 24, DARK], [18, 22, DARK]], 16, 2, false, true)
    p.cyl(LIGHT, 12, -134, 18, 13, 13, 9, 14, 2)
    p.done()
  } else if (style === 'mk7') {
    // Sculpted Avengers 2012 Mark VII twin tapered vertical thruster pods + heat fins + bell nozzles!
    const p = makeBuilder(kit, spine, s, [116, 412, 200], (m, side, k, st) => {
      assemblyOffset(m, side, [116, 412, 200], st.assembly, 1.18, 0.14, 0.08, 0.28)
      m.rotation.x = 0.14 + 0.24 * k.glide
    })
    p.lathe(SHELL, 0, 0, 24, [
      [-156, 62, DARK], [-132, 48, EDGE], [-116, 56, GOLD], [-72, 66, SHELL],
      [0, 72, SHELL], [72, 68, SHELL], [116, 58, GOLD], [134, 44, DARK]
    ], 24, 2, false, true)
    p.torus(GOLD, 0, 108, 24, 62, 7.5, 24, 8, 2)
    p.torus(DARK, 0, 32, 24, 72, 7, 24, 8, 2)
    p.torus(DARK, 0, -48, 24, 68, 7, 24, 8, 2)
    p.torus(EDGE, 0, -122, 24, 52, 6.5, 24, 8, 2)
    p.cyl(LIGHT, 0, -158, 24, 38, 30, 10, 20, 2)
    // Radial heat-sink fins
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4
      p.rod(EDGE, [cos(a)*68, -58, 24 + sin(a)*68], [cos(a)*72, 62, 24 + sin(a)*72], 5, 4, 6)
    }
    p.plate(EDGE, [[22, 88], [108, 168], [126, 128], [48, 42]], 24, 22, GOLD, 0.08, 0, DARK)
    p.done()
  } else if (style === 'hulkbuster') {
    const p = makeBuilder(kit, spine, s, [138, 398, 218], (m, side, k, st) => {
      assemblyOffset(m, side, [138, 398, 218], st.assembly, 1.16, 0.16, 0.08, 0.28)
      m.rotation.x = 0.12 + 0.22 * k.glide
    })
    p.lathe(SHELL, 0, 10, 22, [
      [-158, 74, DARK], [-134, 58, GOLD], [-96, 80, SHELL], [18, 92, SHELL],
      [92, 84, GOLD], [134, 66, DARK]
    ], 20, 2, false, true)
    p.torus(GOLD, 0, 108, 22, 82, 12, 20, 7, 2)
    p.torus(DARK, 0, -18, 22, 92, 10, 20, 6, 2)
    p.cyl(LIGHT, 0, -162, 22, 46, 36, 14, 16, 2)
    p.done()
  } else if (style === 'igor') {
    const p = makeBuilder(kit, spine, s, [142, 440, 212], (m, side, _k, st) => {
      assemblyOffset(m, side, [142, 440, 212], st.assembly, 1.18, 0.16, 0.08, 0.28)
    })
    p.lathe(EDGE, 0, 18, 26, [
      [-126, 62, DARK], [-98, 76, EDGE], [0, 78, SHELL], [98, 76, EDGE], [122, 58, DARK]
    ], 22, 2, true, true)
    for (let j = -2; j <= 2; j++) p.torus(DARK, 0, j * 34, 26, 78, 5, 22, 6, 2) // wound cable ribs
    p.rod(SHELL, [0, 112, 12], [-88, 198, -32], 22, 18, 12)
    p.cyl(DARK, 0, -118, 26, 54, 68, 44, 18, 2)
    p.done()
  } else if (style === 'mark1') {
    const p = makeBuilder(kit, spine, s, [114, 392, 214], (m, side, _k, st) => {
      assemblyOffset(m, side, [114, 392, 214], st.assembly, 1.16, 0.14, 0.06, 0.26)
    })
    p.lathe(SHELL, 0, 0, 18, [
      [-136, 52, DARK], [-116, 76, SHELL], [116, 76, SHELL], [138, 48, EDGE]
    ], 22, 2, false, true)
    p.torus(DARK, 0, 68, 18, 78, 9, 20, 8, 2)
    p.torus(DARK, 0, -68, 18, 78, 9, 20, 8, 2)
    p.cyl(EDGE, 44, 158, 16, 18, 16, 138, 14, 2)
    p.torus(DARK, 44, 226, 16, 19, 3.5, 14, 6, 2)
    p.cyl(DARK, 0, -142, 18, 44, 58, 38, 16, 2)
    p.done()
  } else if (style === 'python') {
    const p = makeBuilder(kit, spine, s, [116, 396, 212], (m, side, k, st) => {
      assemblyOffset(m, side, [116, 396, 212], st.assembly, 1.14, 0.14, 0.08, 0.26)
      m.rotation.x = 0.08 + 0.18 * k.glide
    })
    p.lathe(SHELL, 0, 10, 18, [
      [-156, 56, DARK], [-134, 42, GOLD], [-96, 68, SHELL], [148, 68, SHELL], [180, 40, GOLD], [192, 0, GOLD]
    ], 24, 2, false, false)
    p.torus(GOLD, 0, 52, 18, 70, 7.5, 22, 8, 2)
    p.torus(GOLD, 0, -52, 18, 70, 7.5, 22, 8, 2)
    p.cyl(LIGHT, 0, -162, 18, 34, 26, 9, 18, 2)
    p.done()
  } else if (style === 'starboost') {
    if (s > 0) {
      const ring = makeBuilder(kit, spine, 1, [0, 456, 256], (m, _side, k, st) => {
        assemblyOffset(m, 1, [0, 456, 256], st.assembly, 1.15, 0, 0.1, 0.28)
        m.rotation.z = k.t * 0.42
        m.rotation.x = 0.08 + 0.44 * k.glide
      })
      ring.torus(SHELL, 0, 0, 0, 326, 20, 40, 12, 0)
      ring.torus(GOLD, 0, 0, -11, 314, 8, 36, 8, 0)
      ring.torus(LIGHT, 0, 0, -13, 302, 5.5, 36, 8, 0)
      ring.done()
    }
    const p = makeBuilder(kit, spine, s, [116, 412, 198], (m, side, k, st) => {
      assemblyOffset(m, side, [116, 412, 198], st.assembly, 1.15, 0.14, 0.08, 0.28)
      m.rotation.x = 0.18 * k.glide
    })
    p.lathe(SHELL, 0, 14, 20, [[-120, 42, DARK], [-88, 56, SHELL], [116, 52, SHELL], [134, 34, GOLD]], 22, 2, false, true)
    p.plate(DARK, [[-12, 40], [108, 218], [126, 178], [24, -30]], 26, 20, GOLD, 0, 0, DARK)
    p.cyl(LIGHT, 0, -124, 20, 30, 24, 14, 18, 2)
    p.done()
  } else if (style === 'heartbreaker') {
    if (s > 0) for (let j = 0; j < 2; j++) {
      const r = makeBuilder(kit, spine, 1, [0, 456, 250 + j * 42], (m, _side, k, st) => {
        assemblyOffset(m, 1, [0, 456, 250 + j * 42], st.assembly, 1.15, 0, 0.1, 0.28)
        m.rotation.z = (j ? -1 : 1) * k.t * 1.45
        m.rotation.x = (j ? -1 : 1) * (0.08 + 0.42 * k.glide)
      })
      const rad = 294 - j * 70
      r.torus(SHELL, 0, 0, 0, rad, 16, 36, 10, 0)
      r.torus(GOLD, 0, 0, 9, rad - 11, 7.5, 32, 8, 0)
      r.torus(LIGHT, 0, 0, -9, rad - 16, 6.5, 32, 8, 0)
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6
        r.cyl(GOLD, cos(a)*rad, sin(a)*rad, 0, 12, 12, 28, 8, 2)
      }
      r.done()
    }
  } else if (style === 'rescue') {
    for (let j = 0; j < 6; j++) {
      const f = j / 5
      const p = makeBuilder(kit, spine, s, [94, 434 - j * 22, 194 + j * 14], (m, side, k, st) => {
        assemblyOffset(m, side, [94, 434 - j * 22, 194 + j * 14], st.assembly, 1.15, 0.12, 0.08, 0.24)
        const open = clip(k.glide + 0.18 * k.hit)
        m.rotation.set(-0.2 * open, -side * (0.34 - 0.24 * open), side * (0.98 - f * 1.25 - 0.34 * open + 0.05 * sin(k.t * 4 + j)))
      })
      const len = 456 - f * 136
      p.plate(SHELL, [[-24, -22], [len * 0.56, -40], [len, 0], [len * 0.52, 44], [-18, 22]], 0, 16, GOLD, 0.04, 0, UNDER)
      p.plate(GOLD, [[10, -10], [len * 0.72, -16], [len * 0.9, 0], [len * 0.68, 18], [10, 10]], 6, 8, BRASS, 0.04, 0, UNDER)
      p.plate(LIGHT, [[40, -6], [len * 0.85, 0], [40, 13]], 9, 5, LIGHT, 0, 0, LIGHT)
      p.done()
    }
  } else if (style === 'mk50') {
    // High-detail Bleeding Edge nano-wings with layered feathers & 6 aligned plasma vents!
    const pivot = makeBuilder(kit, spine, s, [110, 424, 184], (m, side, k, st) => {
      assemblyOffset(m, side, [110, 424, 184], st.assembly, 1.18, 0.14, 0.08, 0.28)
      const open = st.statue ? 0.22 : st.showcase ? 0.38 : clip(k.glide * 1.8)
      m.rotation.set(-0.28 * (1 - open) - 0.12 * k.boost, -side * 0.22 * open, side * (-1.18 + open * 1.24))
    })
    pivot.plate(SHELL, [[-32, -36], [156, 124], [548, 88], [576, 34], [272, -30], [22, -72]], 16, 28, GOLD, 0.04, 0, UNDER)
    pivot.plate(GOLD, [[40, 8], [182, 104], [504, 72], [448, 32], [198, -4]], 24, 14, GOLD, 0, 0, UNDER)
    pivot.plate(LIGHT, [[80, 46], [488, 66], [456, 52], [96, 32]], 28, 6, LIGHT, 0, 0, LIGHT)
    // Integrated angled plasma nozzles along trailing edge (aligned along the wing chord!)
    for (let j = 0; j < 6; j++) {
      const f = j / 5
      const x = 96 + f * 392, y = -28 + f * 58
      pivot.lathe(DARK, x, y, 22, [[-34, 13, BRASS], [-12, 17, DARK], [22, 15, EDGE]], 16, 2, false, true)
      pivot.cyl(LIGHT, x, y - 36, 22, 11, 9, 10, 14, 2)
    }
    pivot.done()
  } else if (style === 'hammerhead') {
    const w = makeBuilder(kit, spine, s, [122, 418, 174], (m, side, k, st) => {
      assemblyOffset(m, side, [122, 418, 174], st.assembly, 1.16, 0.14, 0.08, 0.26)
      const open = clip(k.glide + 0.2 * k.hit)
      m.rotation.set(-0.18 - 0.22 * k.brake, -side * (0.42 - 0.25 * open), side * (-0.9 + 0.85 * open))
    })
    w.plate(SHELL, [[-30, 36], [90, 92], [456, -24], [300, -84], [0, -64]], 24, 30, ACCENT, 0.05, 0, UNDER)
    w.plate(LIGHT, [[62, -34], [332, -30], [174, -46]], 30, 7, LIGHT, 0, 0, LIGHT)
    w.done()
    const pod = makeBuilder(kit, spine, s, [122, 348, 216], (m, side, k, st) => {
      assemblyOffset(m, side, [122, 348, 216], st.assembly, 1.16, 0.12, 0.06, 0.28)
      m.rotation.x = 0.15 + 0.25 * k.glide
    })
    pod.torus(EDGE, 0, 0, 30, 54, 11, 24, 8, 0)
    pod.cyl(DARK, 0, 0, 28, 16, 12, 24, 14, 0)
    for (let j = 0; j < 6; j++) {
      const a = j * TAU / 6
      pod.plate(BRASS, [[cos(a)*14, sin(a)*14], [cos(a+0.25)*46, sin(a+0.25)*46], [cos(a+0.55)*44, sin(a+0.55)*44], [cos(a+0.3)*14, sin(a+0.3)*14]], 29, 6, DARK, 0, 0, DARK)
    }
    pod.cyl(LIGHT, 0, 0, 22, 34, 34, 6, 18, 0)
    pod.done()
  } else if (style === 'gamma') {
    const wheel = makeBuilder(kit, spine, s, [232, 496, 224], (m, side, k, st) => {
      assemblyOffset(m, side, [232, 496, 224], st.assembly, 1.15, 0.14, 0.08, 0.26)
      m.rotation.set(0.16 + 0.65 * k.glide, -side * 0.16, side * (3.1 * k.t + 2.6 * k.boost))
    })
    wheel.torus(DARK, 0, 0, 12, 134, 17, 34, 10, 0)
    wheel.torus(ACCENT, 0, 0, 17, 122, 7.5, 32, 8, 0)
    wheel.cyl(LIGHT, 0, 0, 14, 36, 36, 20, 20, 0)
    for (let j = 0; j < 9; j++) {
      const a = j * TAU / 9
      wheel.plate(j % 2 ? SHELL : EDGE, [[cos(a)*38, sin(a)*38], [cos(a+0.2)*116, sin(a+0.2)*116], [cos(a+0.48)*112, sin(a+0.48)*112], [cos(a+0.25)*40, sin(a+0.25)*40]], 12, 9, DARK, 0, 0, DARK)
    }
    wheel.done()
  } else if (style === 'midas') {
    const d = makeBuilder(kit, spine, s, [126, 404, 194], (m, side, k, st) => {
      assemblyOffset(m, side, [126, 404, 194], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.set(0.32 * k.glide, 0, side * (-0.08 - 0.42 * k.glide))
    })
    d.lathe(GOLD, 0, 0, 22, [[-18, 72, BRASS], [-8, 84, GOLD], [8, 84, GOLD], [18, 72, BRASS]], 28, 0, true, true)
    d.torus(BRASS, 0, 0, 38, 70, 9, 28, 8, 0)
    d.cyl(LIGHT, 0, 0, 40, 38, 38, 9, 22, 0)
    d.done()
  } else if (style === 'mk42') {
    const casing = makeBuilder(kit, spine, s, [128, 406, 196], (m, side, k, st) => {
      assemblyOffset(m, side, [128, 406, 196], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.x = 0.2 + 0.34 * k.glide
    })
    casing.torus(SHELL, 0, 0, 40, 86, 16, 30, 10, 0)
    casing.torus(LIGHT, 0, 0, 44, 72, 6.5, 28, 8, 0)
    casing.done()
    const fan = makeBuilder(kit, spine, s, [128, 406, 196], (m, side, k, st) => {
      assemblyOffset(m, side, [128, 406, 196], st.assembly, 1.16, 0.14, 0.08, 0.26)
      m.rotation.set(0.2 + 0.34 * k.glide, 0, k.rotor * side)
    })
    for (let j = 0; j < 8; j++) {
      const a = j * PI / 4
      fan.plate(j % 2 ? ACCENT : BRASS, [[cos(a)*15, sin(a)*15], [cos(a+0.2)*70, sin(a+0.2)*70], [cos(a+0.5)*66, sin(a+0.5)*66], [cos(a+0.3)*16, sin(a+0.3)*16]], 42, 9, DARK, 0, 0, DARK)
    }
    fan.cyl(LIGHT, 0, 0, 46, 16, 16, 10, 18, 0)
    fan.done()
  } else if (style === 'shotgun' || style === 'tiger' || style === 'blueSteel' || style === 'centurion') {
    const count = style === 'blueSteel' ? 3 : style === 'tiger' ? 2 : 1
    for (let j = 0; j < count; j++) {
      const f = count > 1 ? j / (count - 1) : 0
      // Swept further back & slightly lower so wings frame the back cleanly without spiky silhouette!
      const p = makeBuilder(kit, spine, s, [106 + j * 16, 402 - j * 28, 198 + j * 14], (m, side, k, st) => {
        assemblyOffset(m, side, [106 + j * 16, 402 - j * 28, 198 + j * 14], st.assembly, 1.16, 0.14, 0.08, 0.26)
        m.rotation.set(-0.22 * k.glide + 0.4 * k.boost * (style === 'tiger' ? 1 : 0), -side * 0.62, side * (-0.34 - f * 0.34 - 0.34 * k.glide))
      })
      const span = (style === 'shotgun' ? 292 : 248) * (1 - f * 0.18)
      p.plate(style === 'blueSteel' ? ACCENT : SHELL, [[-32, -48], [-12, 126], [span, 134], [span * 0.72, -24], [24, -84]], 16, 24, style === 'centurion' ? EDGE : ACCENT, 0.05, 0, DARK)
      p.plate(LIGHT, [[20, 34], [span * 0.72, 88], [span * 0.62, 60], [20, 12]], 22, 6, LIGHT, 0, 0, LIGHT)
      p.done()
    }
    if (style === 'shotgun') {
      const jet = makeBuilder(kit, spine, s, [110, 344, 206])
      jet.lathe(DARK, 0, 0, 20, [[-76, 30, BRASS], [-58, 40, DARK], [54, 34, DARK], [74, 22, EDGE]], 20, 2, false, true)
      jet.cyl(LIGHT, 0, -78, 20, 24, 18, 10, 18, 2)
      jet.done()
    }
  } else if (style === 'sneaky' || style === 'nightclub') {
    const n = style === 'sneaky' ? 3 : 2
    for (let j = 0; j < n; j++) {
      const p = makeBuilder(kit, spine, s, [84 + j * 32, 428 - j * 24, 192 + j * 16], (m, side, k, st) => {
        assemblyOffset(m, side, [84 + j * 32, 428 - j * 24, 192 + j * 16], st.assembly, 1.15, 0.12, 0.06, 0.24)
        m.rotation.set(-0.2 - 0.45 * k.glide, -side * 0.22, side * (0.1 + j * 0.18 + 0.55 * k.glide))
      })
      const l = 376 - j * 66
      p.plate(SHELL, [[-32, -20], [16, -l], [54, -l + 92], [40, -16], [0, 40]], 12, 18, EDGE, 0.04, 0, DARK)
      p.plate(LIGHT, [[22, -l + 124], [36, -l + 142], [28, -86], [16, -108]], 18, 5, LIGHT, 0, 0, LIGHT)
      p.lathe(DARK, 12, -26, 22, [[-18, 12, EDGE], [0, 15, DARK], [18, 11, EDGE]], 12, 2, true, true)
      p.done()
    }
  } else if (style === 'redSnapper') {
    const p = makeBuilder(kit, spine, s, [122, 408, 198], (m, side, _k, st) => {
      assemblyOffset(m, side, [122, 408, 198], st.assembly, 1.16, 0.14, 0.08, 0.26)
    })
    p.box(SHELL, 0, 0, 30, 130, 228, 114, 16, EDGE)
    p.cyl(LIGHT, 0, 132, 30, 26, 26, 20, 18, 2)
    p.lathe(DARK, 0, -132, 30, [[-24, 52, DARK], [18, 36, EDGE]], 18, 2, false, true)
    p.done()
  } else if (style === 'bones') {
    const p = makeBuilder(kit, spine, s, [114, 412, 188], (m, side, k, st) => {
      assemblyOffset(m, side, [114, 412, 188], st.assembly, 1.14, 0.12, 0.06, 0.24)
      m.rotation.z = side * (-0.18 - 0.36 * k.glide)
    })
    p.rod(GOLD, [0, 86, 0], [114, 136, 46], 11, 8, 10)
    p.rod(GOLD, [0, 0, 0], [112, -22, 42], 11, 8, 10)
    p.rod(DARK, [114, 136, 46], [112, -22, 42], 9, 9, 10)
    p.cyl(LIGHT, 114, -30, 42, 16, 14, 14, 14, 2)
    p.done()
  } else if (style === 'warMachine') {
    // Cinema-grade War Machine Mk I — belted 6-barrel M134 Minigun + twin autocannon + Ex-Wife missile!
    if (s > 0) {
      const mount = makeBuilder(kit, spine, 1, [168, 498, 124], (m, _s, _k, st) => {
        assemblyOffset(m, 1, [168, 498, 124], st.assembly, 1.18, 0.14, 0.08, 0.18)
      })
      mount.rod(DARK, [-28, -42, 48], [32, 142, -92], 24, 20, 14)
      mount.box(SHELL, 32, 152, -108, 106, 94, 178, 14, EDGE)
      mount.box(DARK, -8, 134, -84, 34, 62, 118, 6, EDGE)
      mount.box(ACCENT, 32, 200, -108, 56, 12, 142, 3, EDGE)
      // Articulated brass ammo belt links curving up from dorsal drum into minigun chute!
      for (let i = 0; i < 8; i++) {
        const f = i / 7
        const bx = -44 + f * 36, by = -18 + f * 150, bz = 88 - f * 158
        mount.box(BRASS, bx, by, bz, 22, 14, 16, 3, DARK)
      }
      // Armored dorsal ammo drum backpack with bolted flanges
      mount.lathe(DARK, -46, -98, 92, [[-96, 56, EDGE], [-84, 64, DARK], [84, 64, DARK], [96, 56, EDGE]], 24, 2, true, true)
      mount.torus(EDGE, -46, -98, 92, 64, 7.5, 22, 8, 2)
      mount.torus(EDGE, -46, -34, 92, 64, 6, 22, 6, 2)
      mount.done()

      // Rotating 6-barrel M134 Minigun cluster with 3 barrel clamps & flash hiders!
      const gun = makeBuilder(kit, spine, 1, [200, 650, -34], (m, _s, k, st) => {
        assemblyOffset(m, 1, [200, 650, -34], st.assembly, 1.18, 0.14, 0.08, 0.18)
        m.rotation.z = k.rotor
        m.rotation.x = (st.sightPitch || 0) * k.hit
      })
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6
        const bx = cos(a) * 28, by = sin(a) * 28
        gun.cyl(EDGE, bx, by, -148, 9.5, 9, 290, 14, 0)
        gun.cyl(DARK, bx, by, -296, 11.5, 11.5, 20, 14, 0)
        gun.torus(EDGE, bx, by, -304, 10, 2, 12, 6, 0)
      }
      for (const [cz, cr, cw] of [[-252, 43, 18], [-192, 44, 12], [-136, 45, 16], [-40, 47, 26]]) {
        gun.cyl(cz === -136 ? EDGE : DARK, 0, 0, cz, cr, cr, cw, 24, 0)
      }
      gun.cyl(LIGHT, 0, 0, -298, 12, 10, 8, 16, 0)
      const gm = gun.done()
      gm.userData.weaponAnchor = 'minigun'
    } else {
      const pod = makeBuilder(kit, spine, -1, [168, 504, 122], (m, _s, _k, st) => {
        assemblyOffset(m, -1, [168, 504, 122], st.assembly, 1.18, 0.14, 0.08, 0.18)
      })
      pod.rod(DARK, [-28, -42, 48], [26, 124, -84], 22, 18, 14)
      pod.box(SHELL, 26, 136, -104, 126, 86, 146, 14, EDGE)
      for (const bx of [-4, 56]) {
        pod.cyl(EDGE, bx, 152, -238, 14, 13, 178, 16, 0)
        pod.cyl(DARK, bx, 152, -326, 16, 15, 22, 16, 0)
        pod.torus(DARK, bx, 152, -206, 15.5, 3, 16, 6, 0)
      }
      pod.cyl(DARK, 26, 112, -186, 15, 13, 34, 16, 0)
      pod.cyl(ACCENT, 26, 112, -204, 11, 4, 18, 14, 0)
      const pm = pod.done()
      pm.userData.weaponAnchor = 'autocannon'
    }
  }
}

// ── 7. FULL ENCLOSING EXOSKELETON: MARK XLIV · HULKBUSTER (Reference-Accurate 11-ft Veronica Mech!) ──
export function buildHulkbusterFull(bones, kit) {
  const {head, spine, hip, limbs} = bones
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.08, -0.18)
  })
  // Dark mechanical recessed inner chassis (keeps slim pilot concealed, dark gunmetal gaps).
  tr.lathe(RUBBER, 0, 310, 4, [[-210, 188, RUBBER], [-80, 212, RUBBER], [70, 248, RUBBER], [175, 224, RUBBER]], 14, 2, false, false)

  // Sweeping curved rounded crimson barrel chest carapace (single cohesive sculpted armor shell!)
  const chestRows = []
  for (let ri = 0; ri <= 6; ri++) {
    const t = ri / 6
    const y = 248 + t * 290
    const rx = 252 + sin(t * PI * 0.85) * 62 - t * t * 38
    const rzF = 216 + sin(t * PI * 0.9) * 44 - (t > 0.7 ? (t - 0.7) * 125 : 0)
    const rzB = 205 + sin(t * PI * 0.8) * 32
    const row = []
    for (let ci = 0; ci < 16; ci++) {
      const a = ci * TAU / 16
      const ca = cos(a), sa = sin(a)
      // Gently flatten upper-front chest shelf for iconic Hulkbuster broad red breastplate!
      const zRad = sa < 0 ? rzF : rzB
      const yLift = t > 0.75 && abs(ca) > 0.35 ? 32 * (t - 0.75) * 4 * abs(ca) : 0
      row.push([ca * rx, y + yLift, sa * zRad - 18])
    }
    chestRows.push(row)
  }
  tr.surf(SHELL, chestRows, true, false)

  // Rounded dark-crimson armored belly dome tucked seamlessly beneath the chest (NO zebra stripes!)
  const bellyRows = []
  for (let ri = 0; ri <= 4; ri++) {
    const t = ri / 4
    const y = 86 + t * 185
    const rx = 188 + sin(t * PI * 0.85) * 44
    const rz = 168 + sin(t * PI * 0.85) * 56
    const row = []
    for (let ci = 0; ci < 14; ci++) {
      const a = ci * TAU / 14
      row.push([cos(a) * rx, y, sin(a) * rz - 18])
    }
    bellyRows.push(row)
  }
  tr.surf(SHELL, bellyRows, true, false)

  // High sloped crimson/gold trapezius collar humps engulfing the sunken low-seated head!
  for (const s of [-1, 1]) {
    tr.rbox(SHELL, s * 168, 534, 18, 138, 108, 224, 24, UNDER, 0.16, s * 0.24, -s * 0.38, UNDER)
    tr.rbox(GOLD,  s * 144, 578, 36, 56, 48, 168, 12, BRASS, 0.18, s * 0.22, -s * 0.32, UNDER)
    // Iconic 2 pairs of short vertical gold chest latch bars flanking the sunken collar!
    tr.rbox(GOLD, s * 66,  496, -246, 26, 62, 34, 5, BRASS, -0.34, -s * 0.12, 0, DARK)
    tr.rbox(GOLD, s * 124, 486, -236, 26, 66, 34, 5, BRASS, -0.34, -s * 0.22, 0, DARK)
    // Curved side pectoral gold framing struts & recessed diagonal silver/gold oblique piston gills!
    tr.rod(GOLD, [s * 204, 412, -214], [s * 246, 272, -182], 14, 12, 6)
    for (let k = 0; k < 3; k++) {
      const ky = 264 - k * 34
      tr.rod(EDGE, [s * 118, ky - 22, -228], [s * 198, ky + 18, -190], 10, 10, 6)
      tr.rod(GOLD, [s * 118, ky - 14, -230], [s * 196, ky + 24, -192], 6, 6, 5)
    }
    // Lower waist gold belt framing strip
    tr.rbox(GOLD, s * 98, 92, -168, 134, 26, 48, 7, BRASS, 0.14, -s * 0.34, s * 0.22, DARK)
    // Compact dorsal twin thruster booster pods hugging the broad back
    tr.lathe(SHELL, s * 158, 412, 212, [
      [-148, 68, DARK], [-116, 84, SHELL], [36, 98, SHELL], [116, 86, GOLD], [148, 62, DARK]
    ], 14, 2, false, true)
    tr.cyl(LIGHT, s * 158, 256, 212, 42, 32, 12, 10, 2)
  }
  tr.rbox(GOLD, 0, 566, 98, 188, 96, 136, 20, BRASS, 0.28, 0, 0, UNDER) // high rear hunched neck cowl!
  tr.rbox(GOLD, 0, 446, -268, 46, 66, 36, 8, BRASS, -0.32, 0, 0, DARK) // center sternum latch bar!

  // Center recessed glowing WHITE circular Arc Reactor with grey-silver/gold collar bezel
  tr.lathe(DARK, 0, 358, -266, [[0, 78, DARK], [-22, 74, EDGE], [-36, 62, DARK]], 20, 0, true, false)
  tr.torus(EDGE, 0, 358, -300, 58, 9, 20, 6, 0)
  tr.polyDisc(LIGHT, 0, 358, -296, 50, 18, 0)
  tr.polyDisc(CORE,  0, 358, -301, 34, 16, 0)
  tr.done()

  // Compact heavy curved crimson pelvis & V-shaped codpiece (no flapping rectangular skirts!)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.lathe(DARK, 0, 0, -6, [[-98, 168, DARK], [12, 198, SHELL], [72, 194, GOLD]], 14, 2, false, false)
  hp.rbox(SHELL, 0, -24, -138, 134, 152, 92, 22, UNDER, 0.16, 0, 0, UNDER)
  hp.rbox(GOLD,  0, 54, -134, 182, 34, 62, 9, BRASS, 0.1, 0, 0, DARK)
  hp.rbox(SHELL, 0, -22, 134, 248, 128, 78, 22, UNDER, -0.14, 0, 0, UNDER)
  for (const s of [-1, 1]) {
    hp.rbox(GOLD, s * 194, -18, -14, 52, 108, 168, 14, BRASS, 0, 0, s * 0.22, DARK)
  }
  hp.done()

  // Sunken, hunched, mostly-GOLD dome helmet framed by crimson cheek cowls (NO floating giraffe head!)
  const hd = makeBuilder(kit, head, 1, [0, -34, -8], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, -34, -8], st.assembly, 1.9, 0, 0.12, 0.04)
  })
  hd.dome(SHELL, 0, 96, 12, 136, 114, 148, 0, TAU, 0, PI * 0.64, 16, 7)
  // Smooth dominant GOLD forehead crown & wide fierce faceplate mask matching reference photo!
  hd.dome(GOLD,  0, 108, -16, 118, 102, 138, -PI * 0.85, PI * 0.7, 0.06, PI * 0.44, 14, 6)
  hd.rbox(GOLD,  0, 82, -108, 168, 86, 86, 18, BRASS, -0.06, 0, 0, DARK)
  hd.rbox(GOLD,  0, 42, -112, 114, 38, 66, 12, BRASS, 0.24, 0, 0, DARK)
  hd.rbox(RUBBER,0, 108, -144, 136, 18, 20, 3, DARK, 0, 0, 0, RUBBER)
  for (const s of [-1, 1]) {
    hd.rbox(LIGHT, s * 42, 106, -154, 42, 9, 8, 2, CORE, 0, -s * 0.14, -s * 0.14, CORE)
    hd.rbox(SHELL, s * 116, 84, -4, 44, 88, 132, 12, UNDER, 0, 0, s * 0.14, UNDER)
  }
  hd.done()

  // Sculpted hugging curved pauldrons (ZERO beach-ball spheres!), swept gold gauntlet fins & glowing white knees!
  for (const limb of limbs) {
    const s = limb.s

    // Sleek, downward-swept, curved-triangular crimson & gold pauldron shield hugging the deltoid!
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.24, 0.12, 0.04, 0, -0.34)
      m.position.y += k.hit * 0.014
      m.rotation.z += side * (0.025 * k.glide + 0.06 * k.hit)
    })
    sh.cyl(RUBBER, 44, -24, 0, 84, 80, 92, 10, 1) // dark compact inner shoulder socket
    const pRows = []
    // Closed curved thick armor shield wrapping front → outer → back → inner face
    const pSpecs = [
      [  62, 142, 74, 24], // high pointed inner crest lip beside collar!
      [ 112,  96, 118, 34], // curved upper deltoid cap
      [ 152,  14, 136, 40], // broad hugging mid-shield (NO balloon!)
      [ 144, -68, 114, 34], // lower V-band curve
      [ 124,-118,  72, 24]  // crisp tapered lower bicep edge!
    ]
    for (const [cx, cy, halfZ, thick] of pSpecs) {
      const row = []
      for (let ci = 0; ci < 12; ci++) {
        const a = ci * TAU / 12
        const z = sin(a) * halfZ
        const arch = -Math.pow(abs(z) / max(1, halfZ), 1.6) * 28
        const x = cx + cos(a) * thick + arch
        row.push([x, cy + (cos(a) > 0 ? 8 : 0), z])
      }
      pRows.push(row)
    }
    sh.surf(SHELL, pRows, true, true)
    // Swept horizontal gold chevron V-band across lower third of the pauldron shield!
    const bRow0 = [], bRow1 = []
    for (let ci = 0; ci < 7; ci++) {
      const u = (ci / 6) * 2 - 1
      const z = u * 116
      const bulge = (1 - u * u) * 22
      bRow0.push([180 + bulge - abs(u) * 32, -26 + abs(u) * 26, z])
      bRow1.push([172 + bulge - abs(u) * 32, -52 + abs(u) * 24, z])
    }
    sh.surf(GOLD, [bRow0, bRow1], false, false)
    sh.rbox(GOLD, 84, 108, 0, 48, 22, 132, 6, BRASS, 0, 0, -0.58, DARK) // subtle upper crest trim
    sh.done()

    // Compact curved crimson bicep cup + gold strap ring + dark elbow joint
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.lathe(RUBBER, 32, -162, 0, [[-98, 72, RUBBER], [0, 82, RUBBER], [86, 76, RUBBER]], 12, 2, false, false)
    ba.lathe(SHELL,  32, -158, 0, [[-76, 94, UNDER], [-14, 106, SHELL], [68, 102, SHELL]], 14, 2, false, false)
    ba.torus(GOLD, 32, -124, 0, 104, 11, 14, 6, 2)
    ba.done()

    // Heavy contoured curved crimson forearm + iconic swept outer GOLD gauntlet shield fin!
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.05, 0.16, 0, 0.18)
      m.rotation.z += side * (0.04 * k.glide + 0.07 * k.hit)
    })
    el.cyl(RUBBER, 38, 112, 0, 74, 72, 98, 10, 1) // dark elbow hinge
    el.lathe(SHELL, 40, -10, 0, [
      [-118, 92, GOLD], [-96, 108, SHELL], [-24, 118, SHELL], [72, 104, SHELL], [116, 86, UNDER]
    ], 14, 2, true, true, RUBBER)
    el.torus(GOLD, 40, -98, 0, 96, 12, 14, 6, 2) // thick double gold wrist ring!
    // Swept sculpted GOLD dorsal outer gauntlet armor fin (EXACT match to reference photo!)
    el.rbox(GOLD,  148, 8, 0, 42, 224, 124, 14, BRASS, 0, 0, 0.14, DARK)
    el.rbox(SHELL, 166, -18, 0, 22, 148, 82, 8, UNDER, 0, 0, 0.14, DARK)
    // Heavy articulated crimson/gold knuckle fist
    el.rbox(SHELL, 44, -148, -10, 118, 68, 124, 16, UNDER, 0, 0, 0, RUBBER)
    for (let f = 0; f < 4; f++) {
      el.rbox(f % 2 ? SHELL : DARK, 44 + (f - 1.5) * 28, -166, -74, 24, 58, 48, 6, RUBBER, 0.28, 0, 0, RUBBER)
    }
    el.rbox(SHELL, 108, -152, -24, 38, 62, 52, 9, UNDER, 0.18, 0, 0.28, RUBBER)
    el.done()

    // Heavy rounded crimson outer/front thigh + gold side vent + exposed gold mechanical knee block!
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.lathe(SHELL, 48, 28, 0, [
      [-136, 114, UNDER], [-46, 138, SHELL], [72, 144, SHELL], [148, 132, SHELL]
    ], 14, 2, false, false)
    th.rbox(GOLD,  156, 38, -22, 54, 198, 104, 14, BRASS, 0, 0, 0.08, DARK)
    th.rbox(EDGE,  176, 38, -32, 22, 142, 48, 5, DARK, 0, 0, 0.08, RUBBER)
    // Prominent exposed ribbed GOLD/DARK mechanical inner-knee hinge block matching reference photo!
    th.rbox(GOLD,  44, -142, -52, 142, 118, 128, 14, BRASS, 0.06, 0, 0, DARK)
    th.rbox(DARK,  44, -142, -108, 92, 96, 32, 6, EDGE, 0.06, 0, 0, RUBBER)
    th.done()

    // Swept heavy curved crimson shin greave + BIG WHITE KNEE REACTOR + small outer lower-shin reactor!
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.1, -0.1, 0.14)
      m.rotation.x = -0.04 * k.glide
    })
    // Wide sweeping contoured crimson shin armor flaring gracefully into the stomper boot!
    const sRows = []
    const sSpecs = [
      [158, 118, 112, -12],
      [ 72, 134, 132, -22],
      [-48, 144, 146, -18],
      [-148, 152, 156, -8]
    ]
    for (const [y, rx, rz, zOff] of sSpecs) {
      const row = []
      for (let ci = 0; ci < 14; ci++) {
        const a = ci * TAU / 14
        row.push([46 + cos(a) * rx, y, zOff + sin(a) * rz])
      }
      sRows.push(row)
    }
    kn.surf(SHELL, sRows, true, false)
    // Big iconic glowing WHITE circular KNEE Arc Reactor with recessed silver-grey/gold collar bezel!
    kn.lathe(EDGE, 46, 116, -118, [[0, 74, EDGE], [-24, 68, GOLD], [-36, 56, DARK]], 20, 0, true, false)
    kn.polyDisc(LIGHT, 46, 116, -152, 52, 18, 0)
    kn.polyDisc(CORE,  46, 116, -156, 36, 16, 0)
    // Segmented gold/titanium bib plate directly beneath the knee reactor!
    kn.rbox(EDGE, 46, 16, -138, 114, 78, 38, 10, DARK, -0.14, 0, 0, DARK)
    kn.rbox(GOLD, 46, 28, -152, 82, 34, 24, 6, BRASS, -0.16, 0, 0, DARK)
    // Small iconic glowing WHITE circular outer lower-shin calf reactor (right above the ankle!)
    kn.lathe(EDGE, 140, -68, -118, [[0, 36, EDGE], [-18, 32, GOLD], [-24, 26, DARK]], 14, 0, true, false)
    kn.polyDisc(LIGHT, 140, -68, -140, 24, 14, 0)
    kn.polyDisc(CORE,  140, -68, -144, 15, 12, 0)
    kn.rod(GOLD, [176, 98, -28], [182, -136, -24], 14, 12, 6)
    kn.done()

    // Heavy wide crimson/gold flared stomper boot with silver front vents & gold circular ankle disc!
    const bt = makeBuilder(kit, limb.boot, s, [0, -28, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -28, 0], st.assembly, 0.45, 0.08, -0.08, 0.1)
    })
    bt.rbox(SHELL, 46, -16, -26, 212, 86, 256, 24, UNDER, 0.08, 0, 0, RUBBER)
    bt.rbox(SHELL, 46, -42, -162, 224, 64, 112, 20, UNDER, 0.14, 0, 0, RUBBER)
    // Front silver-grey trapezoidal bumper toe intake vents matching reference photo!
    bt.rbox(EDGE,  -2, -46, -214, 68, 42, 26, 6, DARK, 0.22, 0.08, 0, RUBBER)
    bt.rbox(EDGE,  94, -46, -214, 68, 42, 26, 6, DARK, 0.22, -0.08, 0, RUBBER)
    bt.rbox(SHELL, 46, -30, 116, 178, 70, 96, 18, UNDER, -0.1, 0, 0, RUBBER)
    // Iconic round GOLD circular outer ankle hinge disc!
    bt.cyl(GOLD, 152, -26, 24, 48, 44, 24, 14, 1)
    bt.cyl(EDGE, 166, -26, 24, 30, 28, 12, 12, 1)
    bt.rbox(DARK, 46, -74, -36, 224, 24, 344, 6, RUBBER, 0, 0, 0, RUBBER)
    bt.done()
  }
  return kit.modules
}

// ── 8. FULL BULKY, CLUNKY, INCOMPLETE CAVE EXOSKELETON: MARK I (2008 Hammered Scrap Iron!) ──
export function buildMark1Full(bones, kit) {
  const {head, spine, hip, limbs} = bones
  const tr = makeBuilder(kit, spine, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.38, 0, 0.06, -0.14)
  })
  // Dark rough undersuit inner torso block showing through incomplete gaps between iron sheets
  tr.rbox(DARK, 0, 326, -34, 348, 368, 204, 18, RUBBER, 0, 0, 0, RUBBER)

  // Patchy, crooked, overlapping hand-hammered front breastplate sheets (zero clean smooth box!)
  tr.rbox(SHELL, -102, 368, -148, 212, 224, 118, 14, EDGE, -0.04, 0.14, 0.03, DARK)
  tr.rbox(ALLOY,  106, 364, -152, 218, 232, 118, 14, EDGE, 0.03, -0.12, -0.02, DARK)
  tr.rbox(UNDER,   -4, 342, -162, 182, 188, 92, 10, DARK, 0.02, 0.02, -0.01, DARK)
  // Overlapping hammered iron waist/belly apron flaps + side ribs
  tr.rbox(SHELL, -112, 184, -138, 168, 134, 106, 12, DARK, 0.06, 0.18, 0.04, RUBBER)
  tr.rbox(ACCENT, 116, 178, -142, 164, 128, 104, 12, DARK, -0.04, -0.16, -0.03, RUBBER)
  tr.rbox(ALLOY,    0, 162, -154, 166, 118, 96, 10, EDGE, 0.08, 0, 0.02, RUBBER)
  // Crude asymmetrical welded shoulder straps, buckles & hand-hammered rivets!
  tr.rbox(RUBBER, -132, 374, -206, 38, 302, 22, 4, DARK, 0, 0, -0.08, RUBBER)
  tr.rbox(RUBBER,  126, 368, -208, 42, 310, 22, 4, DARK, 0, 0, 0.07, RUBBER)
  tr.rbox(BRASS,  -124, 294, -220, 56, 34, 16, 4, DARK, 0, 0, -0.08, DARK)
  tr.rbox(BRASS,   122, 316, -222, 56, 34, 16, 4, DARK, 0, 0, 0.07, DARK)
  tr.rbox(EDGE,      0, 512, -62, 336, 42, 188, 10, DARK, 0.04, 0, 0.02, DARK)
  for (let i = 0; i < 6; i++) {
    tr.cyl(EDGE, -196, 456 - i * 48, -184, 6.5, 6.5, 12, 6, 0)
    tr.cyl(EDGE,  198, 462 - i * 48, -188, 6.5, 6.5, 12, 6, 0)
    tr.cyl(EDGE, -148 + i * 59, 520, -156, 6, 6, 10, 6, 2)
  }
  // Oversized rough first-gen circular Arc Reactor with bolted retaining iron collar!
  tr.lathe(DARK, 0, 374, -204, [[0, 104, DARK], [-18, 98, SHELL], [-36, 92, DARK]], 18, 0, true, false)
  tr.torus(EDGE, 0, 374, -238, 84, 11, 18, 6, 0)
  tr.polyDisc(LIGHT, 0, 374, -234, 64, 16, 0)
  tr.polyDisc(CORE, 0, 374, -237, 38, 14, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    tr.rod(BRASS, [cos(a)*36, 374 + sin(a)*36, -239], [cos(a)*82, 374 + sin(a)*82, -239], 4.8, 4, 5)
    tr.cyl(EDGE, cos(a)*92, 374 + sin(a)*92, -232, 4.8, 4.8, 9, 5, 0)
  }
  // INCOMPLETE EXPOSED BACK (+Z): open iron cage ribs, copper wires, crooked battery boxes, mismatched fuel tanks!
  for (let i = 0; i < 3; i++) tr.rbox(DARK, 0, 198 + i * 114, 96, 336, 24, 24, 4, EDGE, 0, 0, i % 2 ? 0.03 : -0.02, RUBBER)
  tr.rbox(DARK, -26, 318, 134, 118, 136, 68, 8, BRASS, 0.04, 0.06, -0.05, RUBBER)
  tr.rbox(UNDER, 74, 248, 128, 92, 104, 58, 6, EDGE, -0.04, -0.08, 0.04, RUBBER)
  tr.rod(BRASS, [-132, 474, 104], [-22, 362, 168], 9, 9, 6)
  tr.rod(RUBBER, [ 128, 466, 104], [ 68, 294, 162], 11, 10, 6)
  tr.rod(BRASS, [-72, 244, 152], [ 84, 156, 148], 8.5, 8.5, 6)
  tr.rod(RUBBER, [-142, 338, 128], [-118, 162, 144], 9.5, 9, 6)
  tr.lathe(SHELL, 122, 392, 198, [[-162, 54, DARK], [-138, 84, SHELL], [148, 84, SHELL], [174, 52, EDGE]], 16, 2, false, true)
  tr.torus(DARK, 122, 466, 198, 86, 10, 16, 6, 2)
  tr.torus(DARK, 122, 326, 198, 86, 10, 16, 6, 2)
  tr.cyl(EDGE, 148, 566, 192, 24, 21, 168, 12, 2)
  tr.torus(DARK, 148, 650, 192, 25, 4.5, 12, 6, 2)
  tr.lathe(ACCENT, -118, 368, 192, [[-134, 48, DARK], [-112, 72, ACCENT], [116, 72, ACCENT], [138, 46, EDGE]], 16, 2, false, true)
  tr.torus(DARK, -118, 430, 192, 74, 9, 14, 6, 2)
  tr.torus(DARK, -118, 312, 192, 74, 9, 14, 6, 2)
  tr.done()

  // Crooked overlapping hammered waist/hip flaps & leather belt (zero brick codpiece!)
  const hp = makeBuilder(kit, hip, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 0.85, 0, -0.04, 0)
  })
  hp.rbox(DARK, 0, -10, -8, 344, 152, 212, 14, RUBBER, 0, 0, 0, RUBBER)
  hp.rbox(RUBBER, 0, 56, -10, 384, 38, 254, 6, DARK, 0, 0, 0, RUBBER) // heavy leather utility belt
  hp.rbox(SHELL, 0, -24, -138, 134, 138, 56, 12, EDGE, 0.12, 0.03, -0.02, DARK)
  hp.rbox(ALLOY, -168, -22, -24, 66, 132, 178, 12, DARK, 0.04, 0.08, 0.14, RUBBER)
  hp.rbox(ACCENT, 172, -18, -20, 62, 126, 172, 12, DARK, -0.03, -0.06, -0.16, RUBBER)
  hp.rbox(UNDER, 0, 26, 106, 286, 76, 48, 8, DARK, 0, 0, 0.03, RUBBER) // exposed rear frame strap
  hp.done()

  // Hand-welded rough faceted cave helmet (zero sleek smooth round dome!)
  const hd = makeBuilder(kit, head, 1, [0, 0, 0], (m, _s, _k, st) => {
    assemblyOffset(m, 1, [0, 0, 0], st.assembly, 1.9, 0, 0.14, 0.06)
  })
  hd.lathe(SHELL, 0, 132, 8, [[-98, 126, DARK], [-46, 132, ALLOY], [48, 132, SHELL], [98, 122, EDGE]], 10, 2, false, true)
  hd.rbox(ALLOY, 0, 224, 6, 198, 48, 206, 12, DARK, 0.05, 0.02, -0.02, DARK) // hammered flat weld crown
  hd.rbox(EDGE,  0, 246, 6, 22, 18, 204, 3, DARK, 0.04, 0, 0, DARK) // center weld bead seam
  hd.rbox(DARK,  0, 158, -142, 162, 26, 32, 4, EDGE, 0.12, 0, -0.02, VENT)
  hd.rbox(VENT,  0, 138, -148, 138, 18, 14, 2, DARK, 0, 0, 0, VENT)
  hd.rbox(LIGHT, -42, 138, -154, 42, 9, 5, 1, CORE, 0, 0.05, 0.04, CORE)
  hd.rbox(LIGHT,  42, 138, -154, 42, 9, 5, 1, CORE, 0, -0.05, -0.03, CORE)
  hd.rbox(SHELL, 0, 66, -114, 174, 98, 72, 12, DARK, 0.08, 0.03, 0.02, DARK)
  for (const s of [-1, 1]) {
    hd.rbox(ALLOY, s * 116, 124, -12, 46, 146, 126, 8, EDGE, 0, s * 0.12, s * 0.06, DARK)
    hd.cyl(EDGE, s * 138, 124, -6, 26, 22, 22, 8, 1)
    for (let i = 0; i < 4; i++) hd.cyl(EDGE, s * 140, 172 - i * 24, -52, 4.5, 4.5, 8, 5, 1)
  }
  hd.done()

  // Mismatched matte hammered shoulder pauldrons, patchy strapped sleeve/thigh iron & exposed leg braces!
  for (const limb of limbs) {
    const s = limb.s
    const asym = s > 0 ? 18 : 0
    // Tucked angled hand-hammered curved pauldron plates wrapping tightly over dark joint!
    const sh = makeBuilder(kit, limb.guard, s, [0, 0, 0], (m, side, k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.24, 0.24, 0.14, 0.05, 0, -0.42)
      m.position.y += k.hit * 0.015
    })
    sh.dome(s > 0 ? SHELL : ALLOY, 56 + asym * 0.3, -12, -6, 138 + asym, 118, 148, 0, TAU, 0, PI * 0.56, 8, 4, 0, 0, -PI * 0.34)
    sh.rbox(RUBBER, 118 + asym * 0.4, -14, -6, 26, 118, 152, 3, DARK, 0, 0, -0.26, RUBBER)
    sh.rbox(UNDER, 78, -6, -86, 118, 92, 36, 10, DARK, -0.12, -0.26, -0.2, DARK)
    for (let i = 0; i < 4; i++) sh.cyl(EDGE, 144 + asym * 0.4, 24 - i * 28, -56, 5.2, 5.2, 9, 5, 1)
    sh.done()

    // Upper arm dark leather undersuit + crooked bolted scrap cuff + exposed external piston strut
    const ba = makeBuilder(kit, limb.arm, s, [0, 0, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, 0, 0], st.assembly, 1.05, 0.16, 0.02, 0.04)
    })
    ba.cyl(RUBBER, 22, -168, 0, 74, 72, 182, 9, 2)
    ba.rbox(ALLOY, 64, -158, -4, 72, 124, 114, 10, DARK, 0.04, 0, 0.1, RUBBER)
    ba.rbox(SHELL, 18, -184, -68, 112, 92, 42, 8, EDGE, 0.06, 0, -0.05, DARK)
    ba.rod(EDGE, [118, -86, -34], [114, -248, -32], 12, 11, 6)
    ba.done()

    // Forearm: LEFT (s > 0) = Flamethrower tank & brass nozzle; RIGHT (s < 0) = Riveted Single Rocket Pod!
    const el = makeBuilder(kit, limb.elbow, s, [0, -135, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -135, 0], st.assembly, 0.96, 0.16, -0.04, 0.16, 0, 0.22)
    })
    el.cyl(RUBBER, 24, 0, 0, 82, 78, 214, 9, 2)
    el.rbox(SHELL, 24, -4, -84, 128, 178, 52, 10, DARK, 0.04, 0, 0.04, RUBBER)
    el.rbox(ALLOY, 88, -12, 0, 56, 176, 134, 10, EDGE, -0.03, 0, -0.05, DARK)
    el.rbox(RUBBER, 24, -52, 0, 148, 22, 144, 3, DARK, 0, 0, 0, RUBBER) // wrist strap!
    if (s > 0) {
      el.cyl(EDGE, 124, -18, -32, 22, 18, 224, 10, 2)
      el.lathe(BRASS, 124, -142, -32, [[-26, 26, DARK], [0, 20, BRASS], [22, 16, EDGE]], 10, 2, true, false)
      el.rod(RUBBER, [96, 86, 44], [122, 86, -24], 9.5, 9, 6)
    } else {
      el.rbox(DARK, 124, -12, -24, 68, 204, 72, 8, EDGE, 0, 0, 0, RUBBER)
      el.lathe(ACCENT, 124, -132, -24, [[-24, 22, ACCENT], [24, 6, EDGE]], 10, 2, true, false)
    }
    el.done()

    // Wrapped hammered iron thigh sleeves (8-sided faceted drum + buckled straps + side brace bar!)
    const th = makeBuilder(kit, limb.thigh, s, [0, -210, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -210, 0], st.assembly, 0.72, 0.12, -0.06, 0.08)
    })
    th.cyl(RUBBER, 34, 4, 0, 100, 90, 294, 9, 2)
    th.lathe(SHELL, 34, 12, 0, [[-116, 112, UNDER], [-24, 124, SHELL], [98, 120, ALLOY]], 8, 2, false, false)
    th.rbox(RUBBER, 34, 68, 0, 182, 24, 182, 3, DARK, 0, 0, 0, RUBBER)
    th.rbox(RUBBER, 34, -48, 0, 174, 24, 174, 3, DARK, 0, 0, 0, RUBBER)
    th.rod(EDGE, [144, 124, -22], [142, -172, -22], 13, 12, 6)
    th.done()

    // Bolted knee pivot discs + wrapped faceted hammered shin greaves + riveted diver-boot stompers!
    const kn = makeBuilder(kit, limb.knee, s, [0, -195, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -195, 0], st.assembly, 0.56, 0.1, -0.1, 0.14)
    })
    kn.cyl(RUBBER, 30, -12, 0, 94, 92, 286, 9, 2)
    kn.cyl(EDGE, 140, 132, 0, 32, 28, 24, 8, 1)
    kn.rbox(ALLOY, 30, 132, -96, 118, 92, 52, 12, EDGE, -0.14, 0, 0.03, DARK)
    kn.lathe(ALLOY, 30, -22, 0, [[-126, 126, DARK], [-8, 116, SHELL], [110, 120, ALLOY]], 8, 2, true, false, DARK)
    kn.rbox(RUBBER, 30, -82, 0, 184, 24, 184, 3, DARK, 0, 0, 0, RUBBER)
    kn.rod(EDGE, [146, 124, 12], [148, -138, 14], 12, 11, 6)
    kn.done()

    const bt = makeBuilder(kit, limb.boot, s, [0, -26, 0], (m, side, _k, st) => {
      assemblyOffset(m, side, [0, -26, 0], st.assembly, 0.45, 0.06, -0.06, 0.08)
    })
    bt.rbox(ALLOY, 30, -18, -18, 176, 82, 246, 14, DARK, 0.05, 0, 0, RUBBER)
    bt.rbox(SHELL, 30, -34, -154, 182, 62, 92, 12, EDGE, 0.1, 0, 0, DARK)
    bt.rbox(DARK,  30, -64, -30, 188, 22, 322, 4, RUBBER, 0, 0, 0, RUBBER)
    bt.done()
  }
  return kit.modules
}

export function buildProfileArmor(index, bones, kit) {
  if (index === 2) return buildHulkbusterFull(bones, kit)
  if (index === 8) return buildMark1Full(bones, kit)
  const profile = PROFILES[index] || PROFILES[0]
  const {head, spine, limbs} = bones
  buildArcReactor(kit, spine, profile.rt)
  for (const limb of limbs) {
    const s = limb.s
    buildHelmet(kit, head, profile.helm, s)
    buildTorso(kit, spine, profile.torso, s)
    buildShoulder(kit, limb.guard, profile.sh, s)
    buildLimbs(kit, limb, profile.limb, s)
    buildDorsalPack(kit, spine, profile.pack, s)
  }
  return kit.modules
}

// Convenience export so individual armor modules can either reuse a profile or write a bespoke sculpt.
