import gsap from 'gsap'

/**
 * Sequential 5-color palette blended heavily with black (#000000).
 * Starts on Olive Green, holds each hue for ~2.5s, then smoothly transitions
 * through the 5 single colors one by one without displaying multiple hues at once.
 */
export const THEME_PALETTES = [
  {
    name: 'olive-green',
    deep: [88, 102, 34],
    surface: [12, 14, 5],
    accent: [142, 156, 84],
    accentBright: [178, 190, 124],
    muted: [164, 169, 144],
    bodySoft: [202, 207, 186],
    white: [239, 241, 232],
  },
  {
    name: 'muted-steel-blue',
    deep: [54, 84, 118],
    surface: [8, 13, 19],
    accent: [116, 146, 178],
    accentBright: [156, 182, 209],
    muted: [152, 164, 177],
    bodySoft: [194, 204, 214],
    white: [235, 239, 244],
  },
  {
    name: 'warm-copper-bronze',
    deep: [136, 72, 36],
    surface: [20, 11, 6],
    accent: [188, 124, 80],
    accentBright: [214, 158, 118],
    muted: [178, 160, 148],
    bodySoft: [214, 200, 190],
    white: [244, 238, 233],
  },
  {
    name: 'deep-wine-burgundy',
    deep: [116, 26, 46],
    surface: [19, 5, 8],
    accent: [194, 104, 122],
    accentBright: [216, 138, 154],
    muted: [176, 154, 159],
    bodySoft: [212, 194, 198],
    white: [243, 236, 238],
  },
  {
    name: 'still-violet',
    deep: [80, 62, 118],
    surface: [13, 10, 19],
    accent: [148, 133, 184],
    accentBright: [181, 169, 212],
    muted: [164, 158, 180],
    bodySoft: [202, 197, 215],
    white: [239, 237, 245],
  },
]

const HOLD_SECONDS = 2.5
const TRANSITION_SECONDS = 1.5
const STEP_SECONDS = HOLD_SECONDS + TRANSITION_SECONDS

const first = THEME_PALETTES[0]

export const themeState = {
  index: 0,
  nextIndex: 1,
  blend: 0,
  name: first.name,
  deep: [...first.deep],
  surface: [...first.surface],
  accent: [...first.accent],
  accentBright: [...first.accentBright],
  muted: [...first.muted],
  bodySoft: [...first.bodySoft],
  white: [...first.white],
  deepNorm: first.deep.map((c) => c / 255),
  accentNorm: first.accent.map((c) => c / 255),
  accentBrightNorm: first.accentBright.map((c) => c / 255),
}

let started = false
let startMs = 0
let lastAppliedKey = ''

function lerpChannel(a, b, t) {
  return Math.round(a + (b - a) * t)
}

function lerpRgb(out, a, b, t, scale = 1) {
  out[0] = Math.round(lerpChannel(a[0], b[0], t) * scale)
  out[1] = Math.round(lerpChannel(a[1], b[1], t) * scale)
  out[2] = Math.round(lerpChannel(a[2], b[2], t) * scale)
}

function rgbStr(rgb) {
  return `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`
}

function cssRgb(rgb) {
  return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`
}

function applyCssVars() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const key = `${themeState.name}:${themeState.blend.toFixed(3)}`
  if (key === lastAppliedKey) return
  lastAppliedKey = key

  const style = root.style
  style.setProperty('--theme-deep', cssRgb(themeState.deep))
  style.setProperty('--theme-deep-rgb', rgbStr(themeState.deep))
  style.setProperty('--theme-surface', cssRgb(themeState.surface))
  style.setProperty('--theme-surface-rgb', rgbStr(themeState.surface))
  style.setProperty('--theme-accent', cssRgb(themeState.accent))
  style.setProperty('--theme-accent-rgb', rgbStr(themeState.accent))
  style.setProperty('--theme-accent-bright', cssRgb(themeState.accentBright))
  style.setProperty('--theme-accent-bright-rgb', rgbStr(themeState.accentBright))
  style.setProperty('--theme-muted', cssRgb(themeState.muted))
  style.setProperty('--theme-body-soft', cssRgb(themeState.bodySoft))
  style.setProperty('--theme-white', cssRgb(themeState.white))
  root.dataset.theme = themeState.name
}

function setFromPalette(p) {
  themeState.blend = 0
  themeState.name = p.name
  for (let i = 0; i < 3; i++) {
    themeState.deep[i] = p.deep[i]
    themeState.surface[i] = p.surface[i]
    themeState.accent[i] = p.accent[i]
    themeState.accentBright[i] = p.accentBright[i]
    themeState.muted[i] = p.muted[i]
    themeState.bodySoft[i] = p.bodySoft[i]
    themeState.white[i] = p.white[i]
    themeState.deepNorm[i] = p.deep[i] / 255
    themeState.accentNorm[i] = p.accent[i] / 255
    themeState.accentBrightNorm[i] = p.accentBright[i] / 255
  }
}

function tick() {
  const elapsed = (performance.now() - startMs) * 0.001
  const count = THEME_PALETTES.length
  const totalCycle = count * STEP_SECONDS
  const cyclePos = elapsed % totalCycle
  const idx = Math.floor(cyclePos / STEP_SECONDS) % count
  const nextIdx = (idx + 1) % count
  const localTime = cyclePos - idx * STEP_SECONDS

  themeState.index = idx
  themeState.nextIndex = nextIdx

  if (localTime <= HOLD_SECONDS) {
    setFromPalette(THEME_PALETTES[idx])
  } else {
    const rawT = Math.min(1, Math.max(0, (localTime - HOLD_SECONDS) / TRANSITION_SECONDS))
    // Smooth cosine ease-in-out so hue morphs organically without abrupt jumps
    const ease = 0.5 - 0.5 * Math.cos(Math.PI * rawT)
    // Subtle deeper black blend at transition midpoint keeps adjacent hues clean and dark
    const blackBreath = 1 - 0.2 * Math.sin(Math.PI * ease)

    const from = THEME_PALETTES[idx]
    const to = THEME_PALETTES[nextIdx]

    themeState.blend = ease
    themeState.name = ease < 0.5 ? from.name : to.name

    lerpRgb(themeState.deep, from.deep, to.deep, ease, blackBreath)
    lerpRgb(themeState.surface, from.surface, to.surface, ease, blackBreath)
    lerpRgb(themeState.accent, from.accent, to.accent, ease)
    lerpRgb(themeState.accentBright, from.accentBright, to.accentBright, ease)
    lerpRgb(themeState.muted, from.muted, to.muted, ease)
    lerpRgb(themeState.bodySoft, from.bodySoft, to.bodySoft, ease)
    lerpRgb(themeState.white, from.white, to.white, ease)

    for (let i = 0; i < 3; i++) {
      themeState.deepNorm[i] =
        ((from.deep[i] + (to.deep[i] - from.deep[i]) * ease) / 255) * blackBreath
      themeState.accentNorm[i] =
        (from.accent[i] + (to.accent[i] - from.accent[i]) * ease) / 255
      themeState.accentBrightNorm[i] =
        (from.accentBright[i] + (to.accentBright[i] - from.accentBright[i]) * ease) / 255
    }
  }

  applyCssVars()
}

export function startThemeCycle() {
  if (started || typeof window === 'undefined') return
  started = true
  startMs = performance.now()
  lastAppliedKey = ''
  setFromPalette(THEME_PALETTES[0])
  applyCssVars()
  gsap.ticker.add(tick)
}

export function stopThemeCycle() {
  if (!started) return
  started = false
  gsap.ticker.remove(tick)
}
