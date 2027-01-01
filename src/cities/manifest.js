// Normalized multi-city map manifest for IRONMARK.
// All 4 cities share the destructible building/collapse/crater engine while presenting
// genuinely distinct skylines, heights, palettes, lighting, bridges, water depth/tints,
// Helicarrier anchors, and Checkpoint Race routes.

export const CITY_MANIFEST_VERSION = 1

export const cities = [
  {
    id: 'harbor-bay',
    name: 'Harbor Bay',
    region: 'Coastal Metropolis',
    tag: 'BAY',
    status: 'active',
    autoDusk: true,
    heightMult: 1.0,
    styles: null,
    hasUnderwater: true,
    waterLevel: -5.02,
    seabedDepth: -28,
    waterColor: 0x0b4b60,
    waterFog: 0x072d3d,
    fogColor: 0x9eaec2,
    fogDensity: 0.00138,
    exposure: 1.05,
    sunColor: 0xffe3bd,
    sunIntensity: 3.65,
    hemiSky: 0xc4dfff,
    hemiGround: 0xffdbbb,
    rimColor: 0xa6cfff,
    buildingTint: 0xffffff,
    spawn: [0, 78, 324],
    carrier: { home: [-364, 398, -242], enabled: true, enemies: false },
    courseGates: [[0,69,192],[0,46,68],[0,40,-89],[0,55,-196],[104,51,-196],[208,35,-196],[208,17,-92],[208,5,0],[91,4,0],[0,3,0],[-100,4,0],[-208,12,0],[-208,30,92],[-208,56,196],[-208,76,300],[-104,80,300],[0,80,300]],
    modes: ['free-flight', 'patrol', 'invasion', 'course', 'pier'],
    description: 'Balanced bay skyline, twin suspension bridges, pier, and golden sunset waterfront.'
  },
  {
    id: 'manhattan',
    name: 'Midtown Harbor',
    region: 'New York-Inspired',
    tag: 'NYC',
    status: 'active',
    autoDusk: false,
    heightMult: 1.38,
    styles: [0, 1, 3, 4],
    hasUnderwater: true,
    waterLevel: -5.02,
    seabedDepth: -32,
    waterColor: 0x104458,
    waterFog: 0x0a2938,
    fogColor: 0xb2c8e0,
    fogDensity: 0.00152,
    exposure: 1.08,
    sunColor: 0xfff3dc,
    sunIntensity: 4.1,
    hemiSky: 0xd0e6ff,
    hemiGround: 0xd8c8b6,
    rimColor: 0x9ac6ff,
    buildingTint: 0xdde7f2,
    spawn: [0, 96, 360],
    carrier: { home: [-280, 418, -200], enabled: true, enemies: false },
    courseGates: [[0,92,240],[0,72,96],[0,58,-72],[104,84,-160],[208,92,-160],[312,68,-96],[312,24,0],[156,12,0],[0,10,0],[-156,14,0],[-312,28,0],[-312,72,140],[-208,96,240],[-104,100,320],[0,96,360]],
    modes: ['free-flight', 'patrol', 'invasion', 'course', 'pier'],
    description: 'Taller crisp steel-and-limestone supertall canyons in bright daylight with elevated carrier.'
  },
  {
    id: 'tokyo-bay',
    name: 'Tokyo Bay',
    region: 'Waterfront Megacity',
    tag: 'TYO',
    status: 'active',
    autoDusk: false,
    heightMult: 1.22,
    styles: [0, 3, 4],
    hasUnderwater: true,
    waterLevel: -5.02,
    seabedDepth: -36,
    waterColor: 0x093c58,
    waterFog: 0x062336,
    fogColor: 0x6f92ba,
    fogDensity: 0.00148,
    exposure: 1.04,
    sunColor: 0xc2d8ff,
    sunIntensity: 3.45,
    hemiSky: 0x8cc2fa,
    hemiGround: 0xaabbe0,
    rimColor: 0x63d7ff,
    buildingTint: 0xcadbf2,
    spawn: [104, 82, 310],
    carrier: { home: [312, 404, -242], enabled: true, enemies: false },
    courseGates: [[104,76,200],[208,52,120],[208,16,0],[104,8,0],[0,12,0],[-104,24,-104],[-208,44,-208],[-104,58,-312],[104,64,-312],[208,48,-208],[312,32,-104],[312,18,0],[208,42,104],[104,76,200]],
    modes: ['free-flight', 'patrol', 'invasion', 'course', 'pier'],
    description: 'Sleek cool blue glass bayfront megacity, deep shipping trench, and east-flank carrier.'
  },
  {
    id: 'victoria-harbor',
    name: 'Victoria Harbor',
    region: 'Twin-Bank Harbor',
    tag: 'HKG',
    status: 'active',
    autoDusk: false,
    heightMult: 1.30,
    styles: [0, 1, 3],
    hasUnderwater: true,
    waterLevel: -5.02,
    seabedDepth: -38,
    waterColor: 0x08524d,
    waterFog: 0x053330,
    fogColor: 0x7cbdb4,
    fogDensity: 0.00155,
    exposure: 1.04,
    sunColor: 0xe6fff0,
    sunIntensity: 3.6,
    hemiSky: 0x9cebe0,
    hemiGround: 0xbdd4c6,
    rimColor: 0x52f0d4,
    buildingTint: 0xcbece6,
    spawn: [0, 88, 300],
    carrier: { home: [0, 412, -264], enabled: true, enemies: false },
    courseGates: [[0,80,180],[0,42,80],[0,8,0],[104,10,0],[208,12,0],[312,26,0],[312,56,-140],[208,74,-260],[0,82,-260],[-208,72,-260],[-312,48,-140],[-312,22,0],[-208,12,0],[-104,16,0],[0,64,120],[0,84,260]],
    modes: ['free-flight', 'patrol', 'invasion', 'course', 'pier'],
    description: 'Emerald-jade twin-bank harbor skyline, deepest diving channel, and centered air-deck carrier.'
  }
]

export function getCity(id) {
  return cities.find(c => c.id === id) || cities[0]
}

export function activeCity() {
  if (typeof window === 'undefined') return cities[0]
  try {
    const q = new URLSearchParams(window.location.search).get('city')
    if (q && cities.some(c => c.id === q)) {
      try { localStorage.setItem('ironmark_city', q) } catch {}
      return getCity(q)
    }
    const hMatch = (window.location.hash || '').match(/city=([a-z0-9-]+)/i)
    if (hMatch && cities.some(c => c.id === hMatch[1])) {
      try { localStorage.setItem('ironmark_city', hMatch[1]) } catch {}
      return getCity(hMatch[1])
    }
    const saved = localStorage.getItem('ironmark_city')
    return getCity(saved)
  } catch {
    return cities[0]
  }
}

export function validateCityManifest(city) {
  const req = ['id', 'name', 'spawn', 'carrier', 'modes', 'waterLevel', 'seabedDepth', 'courseGates']
  return req.every(k => city && city[k] !== undefined)
}
