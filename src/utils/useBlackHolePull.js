import gsap from 'gsap'
import { blackHoleState } from './blackHoleState'

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Pulls, darkens ("goes black"), shrinks, and swirls real DOM text/elements
 * into the cursor's moving black hole without clobbering GSAP `transform`.
 * Uses individual CSS properties: `translate`, `rotate`, `scale`, `filter`, `opacity`.
 */
export function startBlackHolePull() {
  const atomMap = new WeakMap()
  let atoms = []
  const activeSet = new Set()
  let lastMs = performance.now()
  let rescanTimer = null
  let observer = null
  let dirtyCache = true
  let lastScrollY = window.scrollY
  let scanSeq = 0

  function collectAtoms() {
    // Collect EVERY non-interactive content element (headings, metrics, paragraphs, project details, tags, pills, SVGs)
    // so the black hole pulls and swallows ALL text/info while leaving buttons & links untouched above z-9000.
    const selector = [
      '.bh-atom',
      'main h1',
      'main h2',
      'main h3',
      'main p',
      'main li',
      'main .mono-label',
      'main svg',
      'footer h2',
      'footer p',
      'footer .mono-label',
      'footer span',
    ].join(',')

    const interactiveSel = 'a, button, [role="button"], input, textarea, select, label, .clickable, .ui-btn, .no-bh, #main-header'
    const raw = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (!el.isConnected) return false
      // Skip anything that IS or sits INSIDE a button/link/header
      if (el.closest(interactiveSel)) return false
      // Skip any container that CONTAINS a button/link (so pulling text never drags a link!)
      if (el.querySelector('a, button, [role="button"], .clickable, .ui-btn')) return false
      // Skip bare inline wrappers inside footer buttons/links or empty nodes
      if (el.tagName !== 'SVG' && el.tagName !== 'svg' && !el.textContent?.trim()) return false
      return true
    })

    // Avoid nested pulls: keep only leaf nodes among matched candidates
    const rawSet = new Set(raw)
    const next = []
    for (let i = 0; i < raw.length; i++) {
      const el = raw[i]
      let hasChildAtom = false
      const nested = el.querySelectorAll(selector)
      for (let j = 0; j < nested.length; j++) {
        if (rawSet.has(nested[j])) {
          hasChildAtom = true
          break
        }
      }
      if (hasChildAtom) continue

      let state = atomMap.get(el)
      if (!state) {
        const hash = Math.sin((i + 1) * 12.9898 + (scanSeq + 1) * 78.233) * 43758.5453
        const frac = hash - Math.floor(hash)
        state = {
          el,
          isFixed: false,
          restX: 0,
          restY: 0,
          ox: 0,
          oy: 0,
          rot: 0,
          sc: 1,
          bright: 1,
          op: 1,
          spin: frac > 0.5 ? 1 : -1,
          drag: 0.72 + frac * 0.42,
          inSet: false,
          hasStyle: false,
        }
        atomMap.set(el, state)
      }
      next.push(state)
    }
    atoms = next
    scanSeq++
    dirtyCache = true
  }

  function refreshCache() {
    const sx = window.scrollX
    const sy = window.scrollY
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i]
      const r = a.el.getBoundingClientRect()
      if (r.width === 0 && r.height === 0) {
        a.restX = -99999
        a.restY = -99999
        continue
      }
      const cx = r.left + r.width * 0.5 - a.ox
      const cy = r.top + r.height * 0.5 - a.oy
      if (a.isFixed) {
        a.restX = cx
        a.restY = cy
      } else {
        a.restX = cx + sx
        a.restY = cy + sy
      }
    }
    lastScrollY = sy
    dirtyCache = false
  }

  function scheduleRescan() {
    if (rescanTimer) clearTimeout(rescanTimer)
    rescanTimer = setTimeout(() => {
      rescanTimer = null
      collectAtoms()
    }, 180)
  }

  function resetAtomStyle(a) {
    a.ox = 0
    a.oy = 0
    a.rot = 0
    a.sc = 1
    a.bright = 1
    a.op = 1
    if (a.hasStyle) {
      a.el.style.translate = ''
      a.el.style.rotate = ''
      a.el.style.scale = ''
      a.el.style.filter = ''
      a.el.style.opacity = ''
      a.el.style.willChange = ''
      a.hasStyle = false
    }
    if (a.inSet) {
      a.inSet = false
      activeSet.delete(a)
    }
  }

  function tick() {
    const now = performance.now()
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001))
    lastMs = now

    const st = blackHoleState
    const e = st.energy

    if (e < 0.004 && activeSet.size === 0) return

    if (dirtyCache || Math.abs(window.scrollY - lastScrollY) > 1.5) {
      // Refresh cached rest positions cleanly whenever scrolling or DOM changed
      if (dirtyCache) refreshCache()
      else lastScrollY = window.scrollY
    }

    const sx = window.scrollX
    const sy = window.scrollY
    const bhX = st.x
    const bhY = st.y
    const pullR = st.pullR
    const pullRSq = pullR * pullR
    const speedFactor = Math.min(1, st.speed / 1100)

    const kIn = 1 - Math.exp(-dt * 12.5)
    const kOut = 1 - Math.exp(-dt * 7.2)

    // First, detect atoms entering the black hole's gravity well
    if (e >= 0.004 && pullR > 8) {
      for (let i = 0; i < atoms.length; i++) {
        const a = atoms[i]
        const cx = a.isFixed ? a.restX : a.restX - sx
        const cy = a.isFixed ? a.restY : a.restY - sy
        const dx = bhX - cx
        const dy = bhY - cy
        const dSq = dx * dx + dy * dy
        if (dSq < pullRSq && !a.inSet) {
          a.inSet = true
          activeSet.add(a)
        }
      }
    }

    // Second, integrate physics only for atoms currently pulled or relaxing back home
    activeSet.forEach((a) => {
      if (!a.el.isConnected) {
        activeSet.delete(a)
        return
      }
      const cx = a.isFixed ? a.restX : a.restX - sx
      const cy = a.isFixed ? a.restY : a.restY - sy
      const dx = bhX - cx
      const dy = bhY - cy
      const dist = Math.hypot(dx, dy)

      let targetOx = 0
      let targetOy = 0
      let targetRot = 0
      let targetSc = 1
      let targetBright = 1
      let targetOp = 1
      let pulling = false

      if (e >= 0.004 && dist < pullR && pullR > 8) {
        pulling = true
        const t = Math.max(0, Math.min(1, 1 - dist / pullR))
        const grav = Math.pow(t, 1.25) * e * a.drag
        const pullFrac = Math.min(0.96, grav * 1.22)

        const invDist = dist > 0.001 ? 1 / dist : 0
        const perpX = -dy * invDist
        const perpY = dx * invDist
        const swirl = Math.sin(t * Math.PI) * (30 + speedFactor * 30) * e * a.spin

        targetOx = dx * pullFrac + perpX * swirl
        targetOy = dy * pullFrac + perpY * swirl
        targetRot = t * t * 52 * e * a.spin
        targetSc = Math.max(0.1, 1 - Math.min(1, grav) * 0.84)
        // Turns text visibly grey -> deep charcoal -> pitch black BEFORE crossing the event horizon
        targetBright = Math.max(0, 1 - Math.pow(t, 0.58) * 1.75 * e)
        targetOp = Math.max(0, 1 - smoothstep(0.76, 0.99, t) * Math.min(1, e * 1.15))
      }

      const k = pulling ? kIn : kOut
      a.ox += (targetOx - a.ox) * k
      a.oy += (targetOy - a.oy) * k
      a.rot += (targetRot - a.rot) * k
      a.sc += (targetSc - a.sc) * k
      a.bright += (targetBright - a.bright) * k
      a.op += (targetOp - a.op) * k

      if (
        !pulling &&
        Math.abs(a.ox) < 0.12 &&
        Math.abs(a.oy) < 0.12 &&
        Math.abs(a.rot) < 0.15 &&
        Math.abs(a.sc - 1) < 0.006 &&
        Math.abs(a.bright - 1) < 0.01 &&
        Math.abs(a.op - 1) < 0.01
      ) {
        resetAtomStyle(a)
        return
      }

      if (!a.hasStyle) {
        a.el.style.willChange = 'translate, rotate, scale, filter, opacity'
        a.hasStyle = true
      }
      a.el.style.translate = `${a.ox.toFixed(2)}px ${a.oy.toFixed(2)}px`
      a.el.style.rotate = `${a.rot.toFixed(2)}deg`
      a.el.style.scale = a.sc.toFixed(3)
      a.el.style.filter = a.bright < 0.995 ? `brightness(${a.bright.toFixed(3)})` : ''
      a.el.style.opacity = a.op < 0.995 ? a.op.toFixed(3) : ''
    })
  }

  const onResize = () => {
    dirtyCache = true
    scheduleRescan()
  }

  const onScroll = () => {
    dirtyCache = true
  }

  // Initial collect + MutationObserver so SplitText / autoSplit re-wraps are picked up cleanly
  collectAtoms()
  observer = new MutationObserver((mutations) => {
    for (let i = 0; i < mutations.length; i++) {
      if (mutations[i].addedNodes.length || mutations[i].removedNodes.length) {
        scheduleRescan()
        break
      }
    }
  })
  observer.observe(document.body, { childList: true, subtree: true })

  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  gsap.ticker.add(tick)

  // Safety re-scan after fonts settle and loader opens
  document.fonts?.ready.then(() => {
    collectAtoms()
    dirtyCache = true
  })

  return () => {
    if (rescanTimer) clearTimeout(rescanTimer)
    observer?.disconnect()
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll)
    gsap.ticker.remove(tick)
    activeSet.forEach(resetAtomStyle)
    atoms = []
  }
}
