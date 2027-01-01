// Reactor Power Distribution Triangle — cycles BALANCED -> THRUST -> WEAPONS -> SHIELDS
// via [0] keybind or clicking the compact #powerTri SVG widget.

export const POWER_MODES = [
  {
    id: 'balanced',
    label: 'BAL',
    title: 'Balanced',
    color: '#38e8ff',
    speed: 1.0,
    recharge: 1.0,
    damage: 1.0,
    taken: 1.0,
    regen: 0,
    voice: 'Reactor output balanced.'
  },
  {
    id: 'thrust',
    label: 'THR',
    title: 'Thrust',
    color: '#ffe07a',
    speed: 1.32,
    recharge: 1.48,
    damage: 0.78,
    taken: 1.18,
    regen: 0,
    voice: 'Diverting auxiliary power to thrusters.'
  },
  {
    id: 'weapons',
    label: 'WPN',
    title: 'Weapons',
    color: '#ff5d47',
    speed: 0.90,
    recharge: 0.84,
    damage: 1.48,
    taken: 1.12,
    regen: 0,
    voice: 'Auxiliary power routed to weapons.'
  },
  {
    id: 'shields',
    label: 'SHD',
    title: 'Shields',
    color: '#6df5cf',
    speed: 0.88,
    recharge: 0.94,
    damage: 0.80,
    taken: 0.52,
    regen: 0.048,
    voice: 'Maximum power to shields.'
  }
]

export function createPowerTriangle(hooks = {}) {
  const el = typeof document !== 'undefined' ? document.getElementById('powerTri') : null
  const labelEl = el?.querySelector('.pt-label')
  const dotEl = el?.querySelector('.pt-dot')
  let idx = 0

  function coords(id) {
    // Triangle vertices in 44x40 viewBox: top=THR(22,6), bottom-right=WPN(38,34), bottom-left=SHD(6,34)
    if (id === 'thrust') return [22, 7]
    if (id === 'weapons') return [37, 33]
    if (id === 'shields') return [7, 33]
    return [22, 24]
  }

  function sync() {
    const p = POWER_MODES[idx]
    if (!el) return
    el.dataset.mode = p.id
    el.style.setProperty('--pt-color', p.color)
    el.setAttribute('aria-label', `Power distribution: ${p.title} [0]`)
    el.title = `Power: ${p.title} [0] (Spd ${Math.round(p.speed * 100)}% · Dmg ${Math.round(p.damage * 100)}% · Def ${Math.round((1 - p.taken) * 100 + 100)}%)`
    if (labelEl) labelEl.textContent = p.label
    if (dotEl) {
      const [cx, cy] = coords(p.id)
      dotEl.setAttribute('cx', String(cx))
      dotEl.setAttribute('cy', String(cy))
    }
  }
  sync()

  function set(nextIdx, announce = true) {
    idx = (nextIdx + POWER_MODES.length) % POWER_MODES.length
    const p = POWER_MODES[idx]
    sync()
    if (announce) {
      hooks.notify?.(`POWER · ${p.title.toUpperCase()}`, 1.35)
      hooks.sound?.()
      hooks.speak?.(p.voice)
    }
    return p
  }

  function cycle() {
    return set(idx + 1, true)
  }

  function reset() {
    return set(0, false)
  }

  return {
    cycle,
    set,
    reset,
    get current() { return POWER_MODES[idx] },
    get mode() { return POWER_MODES[idx].id }
  }
}
