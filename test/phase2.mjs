import assert from 'node:assert/strict'
import * as THREE from 'three'
import { cities, getCity, validateCityManifest } from '../src/cities/manifest.js'
import { createUnderwater } from '../src/underwater.js'
import { createCrowd } from '../src/pedestrians.js'
import { createSalvage } from '../src/collapse.js'
import { suits } from '../src/suits.js'

// 1. Multi-city manifest checks
assert.equal(cities.length, 4, 'Expected 4 playable cities')
const ids = new Set()
const carrierHomes = new Set()
for (const c of cities) {
  assert.ok(validateCityManifest(c), `Invalid city manifest: ${c.id}`)
  assert.equal(c.waterLevel, -5.02, `${c.id} waterLevel must match renderer surface (-5.02)`)
  assert.ok(c.seabedDepth < -20, `${c.id} seabedDepth must dive below waterLevel`)
  assert.ok(c.courseGates.length >= 10, `${c.id} needs >= 10 race gates`)
  assert.ok(!ids.has(c.id), `Duplicate city id: ${c.id}`)
  ids.add(c.id)
  carrierHomes.add(c.carrier.home.join(','))
}
assert.equal(carrierHomes.size, 4, 'Each city must have a distinct Helicarrier anchor')
assert.equal(getCity('tokyo-bay').tag, 'TYO')
assert.equal(getCity('missing-id').id, 'harbor-bay')

// 2. Underwater bathymetry, sealing & malfunction countdown checks
const uwScene = new THREE.Scene()
uwScene.fog = new THREE.FogExp2(0x9eaec2, 0.00138)
const fakeLand = { ground: (x, z) => (Math.abs(z) < 72 || Math.abs(x) > 832 ? -5 : 0) }
fakeLand.ground.isWater = (x, z) => Math.abs(z) < 72 || Math.abs(x) > 832 || z > 820 || z < -1236
const uw = createUnderwater(uwScene, fakeLand, getCity('victoria-harbor'))
const centerBed = uw.seabedAt(0, 0)
const bankBed = uw.seabedAt(0, 70)
assert.ok(centerBed < -20, `Riverbed too shallow: ${centerBed}`)
assert.ok(bankBed > centerBed, 'Riverbank must slope smoothly down to center channel')
assert.ok(uw.group.children.length >= 5, 'Underwater world must include bed, ceiling, rocks, wrecks, kelp, bubbles')

const cam = new THREE.PerspectiveCamera()
const vel = new THREE.Vector3(0, -1, 0)
const posSub = new THREE.Vector3(0, -14, 0)
cam.position.set(0, -13, 4)

// Hammerhead (index 18) must stay sealed indefinitely with hydro: true
const hammerhead = suits[18]
assert.equal(hammerhead.underwater, true)
let st = uw.update(10, posSub, cam, vel, hammerhead)
assert.equal(st.submerged, true)
assert.equal(st.sealed, true)
assert.equal(st.hydro, true)
assert.equal(st.malfunctioning, false)
assert.equal(st.damage, 0)
assert.equal(uwScene.userData.underwaterFog, true)
assert.equal(uwScene.fog.density, 0.0175)

// Mark I (index 8) has waterLimit: 6 -> ticks down to malfunction and deals damage!
const mk1 = suits[8]
assert.equal(mk1.underwater, false)
assert.equal(mk1.waterLimit, 6)
uw.reset()
assert.equal(uwScene.userData.underwaterFog, false)
assert.equal(uwScene.fog.density, 0.00138)
st = uw.update(3, posSub, cam, vel, mk1)
assert.equal(st.malfunctioning, false)
assert.ok(st.sealRemaining > 2.5 && st.sealRemaining < 3.5, `Unexpected sealRemaining: ${st.sealRemaining}`)
st = uw.update(4, posSub, cam, vel, mk1)
assert.equal(st.malfunctioning, true)
assert.ok(st.damage > 0, 'Malfunctioning non-sealed suit must deal periodic water damage')
uw.reset()
assert.equal(uw.submerged, false)

// 2b. Solid underwater seabed & object collision checks
assert.ok(uw.colliderCount >= 100, `Expected solid underwater rock/wreck colliders, got ${uw.colliderCount}`)
const deepPos = new THREE.Vector3(0, -100, 0), deepVel = new THREE.Vector3(0, -25, 0)
assert.equal(uw.collide(deepPos, deepVel, 0.55), true, 'Player must collide solidly with seabed')
assert.ok(deepPos.y >= uw.seabedAt(0, 0), 'Player must not phase beneath seabed')
assert.equal(deepVel.y, 0, 'Downward velocity must stop on seabed impact')
const rock = uw.sampleRock
assert.ok(rock, 'Expected at least one rock collider')
const rPos = new THREE.Vector3(rock.x, rock.y - 0.85, rock.z)
assert.equal(uw.collide(rPos, new THREE.Vector3(0, 0, 0), 0.55), true, 'Player must collide solidly with underwater rocks')
const box = uw.sampleBox
assert.ok(box, 'Expected at least one sunken container/piling collider')
const bPos = new THREE.Vector3(box.x, box.y - 0.85, box.z)
assert.equal(uw.collide(bPos, new THREE.Vector3(0, 0, 0), 0.55), true, 'Player must collide solidly with underwater wrecks/pilings')
assert.ok(uw.ray(new THREE.Vector3(0, -10, 0), new THREE.Vector3(0, -1, 0), 60, 0.1), 'Underwater ray must hit seabed')

// 3. Pedestrian health, defeat, collapse & reset checks
const crowdScene = new THREE.Scene()
const mockCity = {
  ground: () => 0,
  walks: { near: () => [] },
  streets29: null
}
const crowd = createCrowd(crowdScene, mockCity)
const nearAnchor = new THREE.Vector3(13, 0.5, 318)
const before = crowd.nearby(nearAnchor, 25)
assert.ok(before.length >= 2, 'Expected sidewalk pedestrians near opening anchor')
const dmgRes = crowd.damage(new THREE.Vector3(before[0].x, 0.5, before[0].z), 4.5, 60, new THREE.Vector3(1, 0, 0))
assert.ok(dmgRes.killed >= 1, 'Expected at least 1 NPC defeated by 60 dmg blast')
assert.ok(crowd.stats().defeated >= 1, 'stats().defeated must reflect killed NPCs')
crowd.update(0.25, nearAnchor, () => 0)
const after = crowd.nearby(new THREE.Vector3(before[0].x, 0.5, before[0].z), 2)
assert.ok(after.some(p => p.dead && p.speed === 0 && p.hp === 0), 'Killed NPC must stop moving with dead=true')
crowd.reset()
assert.equal(crowd.stats().defeated, 0, 'reset() must clear defeated NPC count')

// 4. Falling building debris impact hook check
let debrisHits = 0
const salScene = new THREE.Scene()
salScene.userData.ground = () => 0
class DummyBatch {
  solid() {} panel() {} mesh() { return new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2)) }
}
const salvage = createSalvage(salScene, DummyBatch, new THREE.MeshBasicMaterial(), () => () => 0.5)
salvage.setImpactHook((pos, r, dmg) => { if (dmg > 0 && r >= 6) debrisHits++ })
assert.equal(typeof salvage.setImpactHook, 'function')
// Add a tall falling roof chunk via rooftop() so update() slams it into y=0 at >6 m/s
const chunkGroup = new THREE.Group()
salScene.add(chunkGroup)
const dropMesh = new THREE.Mesh(new THREE.BoxGeometry(8, 2, 8))
dropMesh.position.set(0, 12, 0)
const tMock = { id: 99, chunk: chunkGroup, grid: null, nx: 1, nz: 1, base: -4, back: -4, stepX: 8, stepZ: 8, floors: 1 }
salvage.rooftop(
  { t: tMock, towards: new THREE.Vector3(1, 0, 0), span: 20 },
  { mesh: dropMesh, dx: 1, dz: 0, height: 4, yaw: 0, bed: 0, start: new THREE.Vector3(0, 12, 0) }
)
for (let i = 0; i < 60; i++) salvage.update(1 / 30)
assert.ok(debrisHits >= 1, `Expected falling debris impact hook to fire, got ${debrisHits}`)
salvage.reset()

console.log('PHASE 2 OK', {
  cities: cities.map(c => c.id),
  centerBed: Number(centerBed.toFixed(2)),
  bankBed: Number(bankBed.toFixed(2)),
  mk1WaterLimit: mk1.waterLimit,
  npcDefeatedTest: dmgRes.killed,
  debrisHits
})
