import { strict as assert } from 'node:assert'
import { Scene, Vector3 as V, Raycaster } from 'three'
import { createCity } from '../src/city.js'
import { createBuildings } from '../src/buildings.js'
import { runway as deck, isDeck, runwayIntact, padHalfWidth } from '../src/runway.js'

const gradient = () => ({ addColorStop() {} })
const ctx = new Proxy({ createLinearGradient: gradient, createRadialGradient: gradient, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (target, key) => target[key] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }

const scene = new Scene(), city = createCity(scene)
assert.equal(city.lots.filter(isDeck).length, 1)
const site = city.lots.find(isDeck)
assert.equal(site.x, -156)
assert.equal(site.z, 144)

const world = createBuildings(scene, city.lots)
const tower = scene.getObjectByName('Avengers Tower')
assert.ok(tower, 'Expected mesh named Avengers Tower')

const x = deck.x, y = deck.top, up = new V(0, 1, 0), down = new V(0, -1, 0), out = new V(0, 0, -1)

// 1. Helipad is completely open-air (ZERO enclosed canopy roof or side walls!)
assert.ok(runwayIntact(world), 'Cantilevered helipad must start intact')
for (let z = deck.exit + 0.5; z < deck.end; z += 2) {
  const floor = world.ray(new V(x, y + 3, z), down, 4)
  assert.equal(floor?.id, site.id, `Missing helipad deck at z=${z}`)
  assert.ok(Math.abs(floor.point.y - y - 0.17) < 0.02, `Helipad surface mismatch at z=${z}`)
  const overhead = world.ray(new V(x, y + 2, z), up, 40)
  assert.equal(overhead, null, `Helipad at z=${z} must be open-air with no tunnel ceiling!`)
  // Side clearance across broad octagonal landing zone
  const sideHit = world.ray(new V(x, y + 2.5, z), new V(1, 0, 0), 8)
  assert.equal(sideHit, null, `Helipad at z=${z} must have no tunnel side walls!`)
}
// Open north lip beyond z=68 has no floating floor
assert.equal(world.ray(new V(x, y + 2, deck.exit - 1), down, 4), null)
assert.ok(padHalfWidth(92) >= 14.5, 'Octagonal landing pad center must be >= 29 m wide')

// 2. Crown height stays safely under Helicarrier flight deck (398 m)
let maxY = 0
const pos = tower.geometry.attributes.position
for (let i = 0; i < pos.count; i++) if (pos.getY(i) > maxY) maxY = pos.getY(i)
assert.ok(maxY > 290 && maxY < 355, `Unexpected Avengers Tower apex height: ${maxY}`)

// 3. Destroying a root helipad bay breaks runwayIntact and drops cantilevered bays!
const rootHit = world.ray(new V(x, y + 3, deck.anchor - 2), down, 4)
assert.ok(rootHit)
for (let i = 0; i < 4; i++) world.damage(rootHit.point, 8, down, rootHit)
assert.equal(runwayIntact(world), false, 'Damaged helipad must report not intact')
world.reset()
assert.equal(runwayIntact(world), true, 'Reset must restore cantilevered helipad')

// 4. Tower collapse drops deck spans and resets cleanly
assert.ok(world.damage(new V(x, 14, deck.z), 41, out) > 1000)
assert.equal(runwayIntact(world), false)
for (let i = 0; i < 24; i++) world.update(1 / 60)
assert.ok(scene.children.some(m => m.name === 'Falling launch span ' + site.id))
world.reset()
assert.equal(runwayIntact(world), true)
assert.ok(!scene.children.some(m => m.name === 'Falling launch span ' + site.id))

// 5. Visual raycast confirms north "A" emblem exists in crown space
const crownProbe = new Raycaster(new V(x, y + 42, deck.exit - 20), new V(0, 0, 1), 0.1, 140)
const aHits = crownProbe.intersectObject(tower, false)
assert.ok(aHits.length > 0, 'Expected visible Avengers Tower crown/emblem from river approach')

world.dispose()
console.log('AVENGERS TOWER OK', { site: site.id, apex: Number(maxY.toFixed(1)), padWidth: padHalfWidth(92) * 2, padLength: deck.anchor - deck.exit })
