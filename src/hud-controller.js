// Extracted HUD, suit-bar, pause quick-toggles, and FPS meter controller (v3 refactor).

const by = id => document.getElementById(id)

export function setHudText(el, text) {
  if (!el) return
  const next = String(text)
  if (el.textContent !== next) el.textContent = next
}

export function syncSuitHudPanel(kit, suit, totalSuits, visor) {
  if (!kit) return
  const nameEl = by('suitName'), hudEl = by('suitHud')
  if (nameEl) nameEl.textContent = kit.title.toUpperCase()
  if (hudEl) hudEl.textContent = kit.title.toUpperCase()
  const labelEl = by('suitLabel')
  if (labelEl) labelEl.textContent = kit.mark + '  ·  ' + String(suit + 1).padStart(2, '0') + ' / ' + totalSuits
  if (by('suitMark')) by('suitMark').textContent = kit.mark
  if (by('suitFilm')) by('suitFilm').textContent = kit.film
  if (by('spec')) by('spec').textContent = kit.spec

  const lo = kit.loadout || {}
  const applySlot = (id, label, key) => {
    const el = by(id)
    if (!el) return
    el.classList.toggle('off', label === null)
    el.setAttribute('aria-label', label || 'Offline')
    el.title = (label || 'Offline') + ' [' + key + ']'
  }
  applySlot('pulse', lo.lmb, 'LMB')
  applySlot('laser', lo.rmb, 'RMB')
  applySlot('fieldSkill', lo.s5, '5')
  applySlot('burst', lo.q, 'Q')
  applySlot('rift', lo.x, 'X')

  const sigEl = by('sigSkill')
  if (sigEl && kit.signature) {
    sigEl.setAttribute('aria-label', kit.signature.name)
    sigEl.title = kit.signature.name + ' [8] — ' + (kit.signature.desc || '')
  }
  visor?.setAccent?.(kit.color, kit.mark)
}

export function syncPauseQuickBar({ powerTri, visor, aiVoice, boss, rescue }) {
  const box = by('pauseQuick')
  if (!box) return
  for (const b of box.querySelectorAll('button[data-pq]')) {
    const t = b.dataset.pq
    if (t === 'power') b.textContent = 'Pwr: ' + powerTri.current.label
    else if (t === 'visor') { b.textContent = visor.active ? 'Optic: On' : 'Optic: Off'; b.classList.toggle('on', visor.active) }
    else if (t === 'voice') b.textContent = aiVoice.label
    else if (t === 'boss') { b.textContent = boss.active ? 'Boss: On' : 'Rival Boss'; b.classList.toggle('on', boss.active) }
    else if (t === 'rescue') { b.textContent = rescue.active ? 'Rescue: On' : 'Rescue'; b.classList.toggle('on', rescue.active) }
  }
}

export function createHudController({ canvas, meter }) {
  let msTotal = 0, frames = 0, warming = false, warmupFrames = 2
  const ring = new Float32Array(60)
  let ringIdx = 0, ringCount = 0
  const spark = new Float32Array(24)
  let sparkIdx = 0, sparkCount = 0

  function setWarming(on) {
    warming = !!on
    if (!warming) warmupFrames = 1
  }

  function resetMeter() {
    msTotal = frames = ringIdx = ringCount = sparkIdx = sparkCount = 0
  }

  function fmtCount(n) {
    if (!Number.isFinite(n)) return '—'
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
    if (n >= 1_000) return Math.round(n / 1_000) + 'K'
    return String(n)
  }

  function drawMeter(dt, mode, getStats) {
    if (!meter || meter.hidden) return
    if (mode === 'pause' || document.hidden) {
      frames = msTotal = 0
      meter.innerHTML = '<div class="pm-head"><strong>PAUSED</strong><small>F3</small></div>'
      return
    }
    if (warming || warmupFrames > 0) { if (!warming) warmupFrames--; return }
    const frameMs = Math.min(250, dt * 1000)
    msTotal += frameMs
    frames++
    ring[ringIdx] = frameMs
    ringIdx = (ringIdx + 1) % ring.length
    if (ringCount < ring.length) ringCount++
    if (msTotal < 400) return

    const ms = msTotal / frames
    const fps = Math.round(1000 / Math.max(0.1, ms))
    spark[sparkIdx] = ms
    sparkIdx = (sparkIdx + 1) % spark.length
    if (sparkCount < spark.length) sparkCount++

    // Approximate 1% low / worst frame in rolling 60-frame window
    let worst = 0
    for (let i = 0; i < ringCount; i++) if (ring[i] > worst) worst = ring[i]
    const lowFps = worst > 0 ? Math.max(1, Math.round(1000 / worst)) : fps

    // Sparkline SVG scaled 0..50ms (clamped)
    let pts = ''
    const n = sparkCount
    const maxMs = Math.max(20, worst, 33.4)
    for (let i = 0; i < n; i++) {
      const val = spark[(sparkIdx - n + i + spark.length) % spark.length]
      const x = n > 1 ? (i / (n - 1)) * 124 : 124
      const y = 20 - Math.min(1, val / maxMs) * 18
      pts += (i ? ' ' : '') + x.toFixed(1) + ',' + y.toFixed(1)
    }

    const s = getStats?.() || {}
    const info = s.render || {}
    const mem = s.mem || {}
    const scalePct = Math.round((s.scale ?? 1) * 100)
    const fpsClass = fps >= 55 ? 'good' : fps >= 35 ? 'warn' : 'bad'
    const heap = typeof performance !== 'undefined' && performance.memory
      ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB'
      : null
    const flood = s.flood
    const worldLine = flood?.open > 0
      ? '<div class="pm-row"><span>FLOOD</span><b>' + flood.level.toFixed(1) + 'm · ' + Math.round(flood.front) + 'm</b></div>'
      : (s.disaster ? '<div class="pm-row"><span>SITE</span><b>ACTIVE</b></div>' : '')

    meter.innerHTML =
      '<div class="pm-head ' + fpsClass + '"><strong>' + fps + '<span> FPS</span></strong><em>' + ms.toFixed(1) + ' ms</em></div>' +
      '<svg class="pm-spark" viewBox="0 0 124 22" preserveAspectRatio="none" aria-hidden="true">' +
        '<line x1="0" y1="' + (20 - Math.min(1, 16.67 / maxMs) * 18).toFixed(1) + '" x2="124" y2="' + (20 - Math.min(1, 16.67 / maxMs) * 18).toFixed(1) + '" class="pm-60"/>' +
        '<polyline points="' + pts + '"/>' +
      '</svg>' +
      '<div class="pm-row"><span>MIN</span><b>' + lowFps + ' FPS</b></div>' +
      '<div class="pm-row"><span>RES</span><b>' + canvas.width + '×' + canvas.height + (scalePct < 100 ? ' (' + scalePct + '%)' : '') + '</b></div>' +
      '<div class="pm-row"><span>DRAW</span><b>' + (info.calls ?? '—') + '</b></div>' +
      '<div class="pm-row"><span>TRIS</span><b>' + fmtCount(info.triangles) + '</b></div>' +
      '<div class="pm-row"><span>GEO/TX</span><b>' + (mem.geometries ?? '—') + ' / ' + (mem.textures ?? '—') + '</b></div>' +
      (heap ? '<div class="pm-row"><span>HEAP</span><b>' + heap + '</b></div>' : '') +
      worldLine +
      '<div class="pm-foot">F3 · HIDE</div>'
    frames = msTotal = 0
  }

  function updateFrame({
    kit, vel, pos, icing, power, jumpFuel, lockedOut,
    stance, lmb, rmb, shockCD, rupture, ruptureCD, signatures,
    plantView, orbit, tracking, aim, fire, glare, boost, scene
  }) {
    setHudText(by('km'), Math.round(vel.length() * 3.6))
    setHudText(by('alt'), Math.round(Math.max(0, pos.y + 5)))
    const jumpMode = kit.loadout?.flight === 'jump'
    by('charge').style.transform = 'scaleX(' + (jumpMode ? jumpFuel : power) + ')'
    by('charge').style.background = icing > 0.2 ? '#7fd8ff' : jumpMode ? '#ff9838' : lockedOut ? '#ff7626' : ''
    setHudText(by('stance'), stance)
    by('pulse').classList.toggle('hot', lmb && !rmb)
    by('laser').classList.toggle('hot', rmb)
    by('burst').classList.toggle('hot', shockCD > 3.12)
    setHudText(by('burst').lastElementChild, shockCD > 0 ? shockCD.toFixed(1) : 'Q')
    by('rift').classList.toggle('hot', !!rupture)
    setHudText(by('rift').lastElementChild, ruptureCD > 0 ? ruptureCD.toFixed(1) : 'X')
    const sigBtn = by('sigSkill')
    if (sigBtn) {
      sigBtn.classList.toggle('hot', signatures.active)
      sigBtn.classList.toggle('cooling', signatures.cooldown > 0)
      setHudText(sigBtn.lastElementChild, signatures.cooldown > 0 ? signatures.cooldown.toFixed(1) : '8')
    }
    scene.userData.speedLines = boost * boost
    by('flash').style.opacity = glare
    by('reticle').style.opacity = String((1 - plantView) * (1 - orbit) * (1 - tracking * (1 - Math.max(aim, fire))))
    by('reticle').style.transform = 'translate(-50%,-50%) scale(' + (1 - 0.34 * aim) + ')'
  }

  return { setWarming, resetMeter, drawMeter, updateFrame, setText: setHudText }
}
