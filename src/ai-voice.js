// F.R.I.D.A.Y. / J.A.R.V.I.S. tactical AI voice & diegetic comms strip.
// Uses browser Web Speech API (zero network calls, offline-safe) with graceful
// text fallback in #aiComms so every callout displays even without system voices.

const STORAGE_KEY = 'ironmark.aiVoice.v1'
const PERSONAS = ['friday', 'jarvis', 'off']
const LABELS = { friday: 'F.R.I.D.A.Y.', jarvis: 'J.A.R.V.I.S.', off: 'AI OFF' }

const LINES = {
  deploy_free: {
    friday: 'Systems online. Flight clearance confirmed.',
    jarvis: 'Good evening, sir. All flight systems are nominal.'
  },
  deploy_patrol: {
    friday: 'Hostiles detected at street level. Marking targets.',
    jarvis: 'Street patrol engaged. Multiple hostiles on radar, sir.'
  },
  deploy_breach: {
    friday: 'Breach protocol active. Six relays powering the rift.',
    jarvis: 'Breach alert. Recommend neutralizing the six relays first.'
  },
  deploy_course: {
    friday: 'Mach course loaded. Gates active.',
    jarvis: 'Flight trial initialized. Try not to clip the skyline.'
  },
  visor_on: {
    friday: 'Helmet optic online.',
    jarvis: 'Switching to internal faceplate display.'
  },
  visor_off: {
    friday: 'External telemetry camera active.',
    jarvis: 'Restoring external camera.'
  },
  icing: {
    friday: 'Icing detected. Descend below one-twenty meters.',
    jarvis: 'Sir, we are icing over. I strongly recommend descending.'
  },
  seal_breach: {
    friday: 'Warning. Hull seal compromised. Ascend immediately.',
    jarvis: 'Warning: armor seal integrity failing. Surface immediately.'
  },
  critical: {
    friday: 'Armor integrity critical. Watch your altitude.',
    jarvis: 'Power levels critical, sir. Evasive maneuvers advised.'
  },
  mach_surge: {
    friday: 'Max thrust engaged.',
    jarvis: 'Afterburners at peak output.'
  },
  charge_full: {
    friday: 'Repulsors at full charge.',
    jarvis: 'Repulsors fully charged, sir.'
  },
  lock_fire: {
    friday: n => `${n} target${n === 1 ? '' : 's'} locked. Launching.`,
    jarvis: n => `Firing ${n} micro-missile${n === 1 ? '' : 's'}.`
  },
  suit_swap: {
    friday: mark => `Reconfigured. ${mark} online.`,
    jarvis: mark => `${mark} deployment complete, sir.`
  },
  house_party: {
    friday: 'House Party protocol engaged. Three units inbound.',
    jarvis: 'Initiating House Party protocol. Sending three suits to your coordinates.'
  },
  house_party_end: {
    friday: 'Companion units disengaging.',
    jarvis: 'Auxiliary suits returning to the Hall of Armor.'
  },
  signature: {
    friday: name => `${name} active.`,
    jarvis: name => `Engaging ${name}.`
  },
  raw: {
    friday: text => text,
    jarvis: text => text
  },
  core_open: {
    friday: 'Relays down. Core shield collapsed.',
    jarvis: 'The core is now exposed, sir.'
  },
  victory: {
    friday: 'Breach sealed. Area secure.',
    jarvis: 'Well done, sir. The breach is sealed.'
  }
}

export function createAiVoice(hooks = {}) {
  let persona = 'friday'
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY)
    if (saved && PERSONAS.includes(saved)) persona = saved
  } catch {}

  const synth = typeof globalThis !== 'undefined' ? globalThis.speechSynthesis : null
  const cooldowns = new Map()
  let lastSpeakAt = 0
  let bannerText = ''
  let bannerTimer = 0
  let currentPrio = 0
  let voices = []

  function refreshVoices() {
    if (!synth) return
    try { voices = synth.getVoices() || [] } catch { voices = [] }
  }
  refreshVoices()
  if (synth?.addEventListener) synth.addEventListener('voiceschanged', refreshVoices)

  function pickVoice(p) {
    if (!voices.length) refreshVoices()
    if (!voices.length) return null
    const en = voices.filter(v => /^en/i.test(v.lang))
    const pool = en.length ? en : voices
    if (p === 'jarvis') {
      return (
        pool.find(v => /en-GB/i.test(v.lang) && /george|daniel|oliver|arthur|brian|ryan|male/i.test(v.name)) ||
        pool.find(v => /en-GB/i.test(v.lang)) ||
        pool.find(v => /male|david|mark|alex/i.test(v.name)) ||
        pool[0]
      )
    }
    return (
      pool.find(v => /en-(IE|GB)/i.test(v.lang) && /female|moira|serena|hazel|libby|sonia|kate/i.test(v.name)) ||
      pool.find(v => /female|samantha|aria|zira|victoria|karen|tessa|eva/i.test(v.name)) ||
      pool.find(v => /en-IE|en-GB/i.test(v.lang)) ||
      pool[0]
    )
  }

  const elComms = typeof document !== 'undefined' ? document.getElementById('aiComms') : null
  const elTag = elComms?.querySelector('.ai-tag')
  const elMsg = elComms?.querySelector('.ai-msg')
  const elBtn = typeof document !== 'undefined' ? document.getElementById('aiVoiceToggle') : null

  function syncButton() {
    if (elBtn) {
      elBtn.textContent = LABELS[persona]
      elBtn.dataset.persona = persona
      elBtn.setAttribute('aria-label', `AI Voice · ${LABELS[persona]}`)
      elBtn.title = `AI Voice [Shift+M] · ${LABELS[persona]}`
    }
    if (elTag) elTag.textContent = LABELS[persona]
  }
  syncButton()

  function setPersona(next) {
    if (!PERSONAS.includes(next)) return
    persona = next
    try { globalThis.localStorage?.setItem(STORAGE_KEY, persona) } catch {}
    syncButton()
    if (persona === 'off') {
      try { synth?.cancel() } catch {}
      bannerTimer = 0
      if (elComms) elComms.hidden = true
      hooks.notify?.('AI Voice · Off', 1.1)
    } else {
      hooks.chirp?.()
      speakText(
        persona === 'friday' ? 'F.R.I.D.A.Y. standing by.' : 'J.A.R.V.I.S. at your service, sir.',
        2,
        2.4
      )
    }
  }

  function cyclePersona() {
    const idx = PERSONAS.indexOf(persona)
    setPersona(PERSONAS[(idx + 1) % PERSONAS.length])
  }

  function speakText(text, prio = 1, duration = 3.0) {
    bannerText = text
    bannerTimer = duration
    currentPrio = prio
    if (elComms && elTag && elMsg) {
      elTag.textContent = LABELS[persona]
      elMsg.textContent = text
      elComms.dataset.persona = persona
      elComms.hidden = false
      elComms.classList.add('speaking')
    }
    if (persona === 'off' || hooks.isMuted?.()) return
    const uiGain = hooks.uiGain?.() ?? 1
    if (uiGain <= 0.02) return
    hooks.chirp?.()
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return
    try {
      if (prio >= 2 || synth.speaking) {
        if (prio < currentPrio && synth.speaking) return
        synth.cancel()
      }
      const utter = new SpeechSynthesisUtterance(text)
      const v = pickVoice(persona)
      if (v) utter.voice = v
      utter.lang = v?.lang || (persona === 'jarvis' ? 'en-GB' : 'en-IE')
      utter.rate = persona === 'jarvis' ? 1.0 : 1.07
      utter.pitch = persona === 'jarvis' ? 0.88 : 1.05
      utter.volume = Math.min(1, Math.max(0.15, uiGain * 0.85))
      utter.onend = () => { currentPrio = 0 }
      utter.onerror = () => { currentPrio = 0 }
      synth.speak(utter)
    } catch {}
  }

  function say(key, arg = null, { cooldown = 8, priority = 1, duration = 3.0 } = {}) {
    if (persona === 'off') return false
    const entry = LINES[key]
    if (!entry) return false
    const now = performance.now() / 1000
    const prev = cooldowns.get(key) ?? -Infinity
    if (now - prev < cooldown) return false
    if (priority < 2 && now - lastSpeakAt < 1.35) return false
    const raw = entry[persona]
    const text = typeof raw === 'function' ? raw(arg) : raw
    if (!text) return false
    cooldowns.set(key, now)
    lastSpeakAt = now
    speakText(text, priority, duration)
    return true
  }

  function update(dt) {
    if (bannerTimer > 0) {
      bannerTimer = Math.max(0, bannerTimer - dt)
      if (bannerTimer === 0 && elComms) {
        elComms.classList.remove('speaking')
        elComms.hidden = true
      }
    }
  }

  function reset() {
    bannerTimer = 0
    currentPrio = 0
    if (elComms) {
      elComms.classList.remove('speaking')
      elComms.hidden = true
    }
    try { synth?.cancel() } catch {}
  }

  return {
    say,
    update,
    reset,
    cyclePersona,
    setPersona,
    get persona() { return persona },
    get label() { return LABELS[persona] },
    get activeText() { return bannerTimer > 0 ? bannerText : '' }
  }
}
