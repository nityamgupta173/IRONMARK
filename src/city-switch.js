// Seamless animated city-switch warp transition overlay & city selector bar.
// Replaces an abrupt blank reload with an obsidian/arc-cyan IRONMARK transition card.

export function mountCitySwitch({ cities, cityProfile, sound, onBeforeSwitch }) {
  const host = typeof document !== 'undefined' ? document.getElementById('citySelect') : null
  if (!host) return

  let overlay = document.getElementById('cityWarp')
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.id = 'cityWarp'
    overlay.hidden = true
    overlay.innerHTML = '<div class="warp-card"><small></small><strong></strong><span></span><i></i></div>'
    document.body.appendChild(overlay)
  }

  host.replaceChildren(...cities.map(c => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.dataset.city = c.id
    btn.title = c.name + ' — ' + c.description
    btn.setAttribute('aria-pressed', String(c.id === cityProfile.id))
    btn.innerHTML = '<b>' + c.tag + '</b><small>' + c.name.split(' ')[0] + '</small>'
    btn.onclick = () => {
      if (c.id === cityProfile.id) return
      sound?.init?.()
      sound?.click?.()
      sound?.cue?.('party')
      try { localStorage.setItem('ironmark_city', c.id) } catch {}
      onBeforeSwitch?.()

      overlay.querySelector('small').textContent = 'RE-ROUTING FLIGHT CORRIDOR · ' + c.tag
      overlay.querySelector('strong').textContent = c.name.toUpperCase()
      overlay.querySelector('span').textContent = c.region + ' · ' + c.description
      overlay.hidden = false
      requestAnimationFrame(() => overlay.classList.add('active'))

      setTimeout(() => {
        try {
          const u = new URL(location.href)
          u.searchParams.set('city', c.id)
          u.hash = 'city=' + encodeURIComponent(c.id)
          location.href = u.toString()
        } catch {
          location.reload()
        }
      }, 280)
    }
    return btn
  }))
}
