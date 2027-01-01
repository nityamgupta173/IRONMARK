// First-person Iron Man helmet visor HUD overlay with parallax glass,
// live compass tape, pitch ladder, airspeed/Mach & altitude tapes, icing frost,
// low-integrity/breach warnings, and reticle charge arc.

const CARDINALS = [
  [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
  [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW']
]
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export function createVisor() {
  const root = document.getElementById('visorHud')
  const toggleBtn = document.getElementById('visorToggle')
  const chargeRing = document.getElementById('chargeRing')
  if (!root) {
    return {
      active: false,
      toggle: () => false,
      setActive: () => {},
      update: () => {},
      setAccent: () => {}
    }
  }

  const glass = root.querySelector('.visor-glass')
  const compassTrack = root.querySelector('.visor-compass-track')
  const hdgText = root.querySelector('.visor-hdg')
  const ladder = root.querySelector('.visor-pitch-ladder')
  const speedNum = root.querySelector('.visor-speed-num')
  const machText = root.querySelector('.visor-mach')
  const altNum = root.querySelector('.visor-alt-num')
  const vspdText = root.querySelector('.visor-vspd')
  const hpFill = root.querySelector('.visor-hp-fill')
  const hpText = root.querySelector('.visor-hp-num')
  const pwrFill = root.querySelector('.visor-pwr-fill')
  const pwrText = root.querySelector('.visor-pwr-num')
  const alertStrip = root.querySelector('.visor-alert')
  const frost = root.querySelector('.visor-frost')
  const lockChip = root.querySelector('.visor-locks')
  const partyChip = root.querySelector('.visor-party')
  const suitChip = root.querySelector('.visor-suit-id')
  const chargeCircle = chargeRing?.querySelector('.charge-arc')

  // Build repeating compass ticks once (-90..450 deg so wrap-around is seamless).
  if (compassTrack) {
    const ticks = []
    for (let deg = -90; deg <= 450; deg += 15) {
      const norm = ((deg % 360) + 360) % 360
      const card = CARDINALS.find(([d]) => d === norm)
      const label = card ? card[1] : (norm % 30 === 0 ? String(norm).padStart(3, '0') : '')
      ticks.push(`<i style="left:${(deg + 90) * 3}px" class="${card ? 'maj' : ''}"><span>${label}</span></i>`)
    }
    compassTrack.innerHTML = ticks.join('')
  }

  // Build pitch ladder lines once (-75..+75 deg in 15° steps).
  if (ladder) {
    const bars = []
    for (let deg = -75; deg <= 75; deg += 15) {
      if (deg === 0) {
        bars.push(`<div class="pl-row horizon" data-deg="0"><b></b><span></span><b></b></div>`)
      } else {
        bars.push(`<div class="pl-row ${deg < 0 ? 'neg' : ''}" data-deg="${deg}"><em>${deg > 0 ? deg : Math.abs(deg)}</em><b></b><span></span><b></b><em>${deg > 0 ? deg : Math.abs(deg)}</em></div>`)
      }
    }
    ladder.innerHTML = bars.join('')
  }

  let active = false
  let parX = 0, parY = 0
  const ARC_CIRC = 2 * Math.PI * 22 // r=22 in SVG viewBox

  function setAccent(hex, mark = '') {
    if (hex != null) {
      const c = '#' + (hex >>> 0).toString(16).padStart(6, '0')
      root.style.setProperty('--visor-accent', c)
    }
    if (suitChip && mark) suitChip.textContent = mark
  }

  function syncBody() {
    document.body.classList.toggle('visor-on', active)
    root.hidden = !active
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(active))
      toggleBtn.classList.toggle('on', active)
    }
  }

  function setActive(val) {
    active = !!val
    syncBody()
    return active
  }

  function toggle() {
    return setActive(!active)
  }

  function update(dt, state) {
    // Update reticle charge ring in both 3rd-person and visor modes.
    if (chargeRing && chargeCircle) {
      const c = clamp(state.charge || 0, 0, 1)
      chargeRing.classList.toggle('charging', c > 0.02)
      chargeRing.classList.toggle('full', c >= 0.98)
      chargeCircle.style.strokeDasharray = `${ARC_CIRC}`
      chargeCircle.style.strokeDashoffset = `${ARC_CIRC * (1 - c)}`
    }

    if (!active) return

    const { yaw, pitch, bank, turn, speed, alt, vy, power, hp, icing, breach, locks, partyActive, boost } = state

    // Parallax shift driven by angular turn & climb rate.
    const tgtX = clamp(-turn * 26, -18, 18)
    const tgtY = clamp(vy * 0.16, -10, 10)
    const k = 1 - Math.exp(-dt * 12)
    parX += (tgtX - parX) * k
    parY += (tgtY - parY) * k
    if (glass) glass.style.transform = `translate3d(${parX.toFixed(1)}px, ${parY.toFixed(1)}px, 0)`

    // Compass heading (yaw=0 faces -Z = North 000°, yaw=-PI/2 faces +X = East 090°).
    const hdg = (((-yaw * 180) / Math.PI) % 360 + 360) % 360
    if (hdgText) hdgText.textContent = String(Math.round(hdg) % 360).padStart(3, '0') + '°'
    if (compassTrack) compassTrack.style.transform = `translateX(${-(hdg + 90) * 3}px)`

    // Pitch ladder tilts with roll/bank and slides vertically by pitch (5px per degree).
    const pitchDeg = (pitch * 180) / Math.PI
    const rollDeg = (-bank * 180) / Math.PI * 0.55
    if (ladder) {
      ladder.style.transform = `translate(-50%, -50%) rotate(${rollDeg.toFixed(1)}deg) translateY(${(pitchDeg * 4.5).toFixed(1)}px)`
    }

    // Airspeed, Mach number & vertical velocity.
    const kmh = Math.round(speed * 3.6)
    const mach = (speed * 3.6) / 1235
    if (speedNum) speedNum.textContent = String(kmh)
    if (machText) {
      machText.textContent = 'M ' + mach.toFixed(2)
      machText.classList.toggle('hot', boost > 0.72 || mach >= 0.48)
    }
    if (altNum) altNum.textContent = String(Math.round(Math.max(0, alt)))
    if (vspdText) {
      const vs = Math.round(vy)
      vspdText.textContent = (vs >= 0 ? '+' : '') + vs + ' m/s'
    }

    // Integrity & Arc Reactor bars.
    const hpPct = clamp(Math.round(hp), 0, 100)
    const pwrPct = clamp(Math.round(power * 100), 0, 100)
    if (hpFill) hpFill.style.transform = `scaleY(${hpPct / 100})`
    if (hpText) hpText.textContent = hpPct + '%'
    if (pwrFill) pwrFill.style.transform = `scaleY(${pwrPct / 100})`
    if (pwrText) pwrText.textContent = pwrPct + '%'

    root.classList.toggle('critical', hpPct <= 30)
    root.classList.toggle('boosting', boost > 0.55)

    // Frost/icing vignette creeping inward on Mark II above 140 m.
    if (frost) frost.style.opacity = clamp((icing || 0) * 0.92, 0, 0.92).toFixed(2)

    // Contextual alert banner.
    let alert = ''
    if (breach) alert = 'HULL SEAL BREACH · ASCEND'
    else if ((icing || 0) > 0.2) alert = `ICING ${Math.round(icing * 100)}% · DESCEND`
    else if (hpPct <= 30) alert = 'INTEGRITY CRITICAL'
    if (alertStrip) {
      alertStrip.hidden = !alert
      if (alert) alertStrip.textContent = alert
    }

    if (lockChip) {
      lockChip.hidden = !locks
      if (locks) lockChip.textContent = `LOCK ${locks}`
    }
    if (partyChip) {
      partyChip.hidden = !partyActive
    }
  }

  return {
    get active() { return active },
    toggle,
    setActive,
    setAccent,
    update
  }
}
