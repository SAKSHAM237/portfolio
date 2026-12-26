import gsap from 'gsap'

/**
 * Sequential 5-color palette blended with obsidian black (#000000).
 * Starts on Olive Green, holds each color for a calm 8s duration, then
 * smoothly transitions across the 5 hues one at a time without overlap.
 */
export const THEME_PALETTES = [
  {
    name: 'olive-green',
    glow: [178, 198, 96],
    deep: [82, 96, 32],
    surface: [11, 13, 5],
    accent: [128, 144, 66],
    label: [148, 164, 84],
    accentBright: [174, 188, 114],
    muted: [162, 168, 140],
    bodySoft: [204, 210, 186],
    white: [239, 241, 232],
  },
  {
    name: 'muted-steel-blue',
    glow: [132, 174, 218],
    deep: [52, 82, 116],
    surface: [7, 11, 17],
    accent: [106, 138, 172],
    label: [126, 158, 190],
    accentBright: [158, 184, 212],
    muted: [152, 164, 178],
    bodySoft: [194, 204, 216],
    white: [235, 239, 244],
  },
  {
    name: 'warm-copper-bronze',
    glow: [222, 146, 94],
    deep: [128, 66, 32],
    surface: [18, 10, 5],
    accent: [178, 112, 68],
    label: [196, 132, 88],
    accentBright: [214, 156, 116],
    muted: [176, 158, 146],
    bodySoft: [214, 200, 190],
    white: [243, 237, 232],
  },
  {
    name: 'deep-wine-burgundy',
    glow: [204, 82, 108],
    deep: [112, 26, 46],
    surface: [16, 4, 7],
    accent: [166, 58, 82],
    label: [194, 104, 124],
    accentBright: [208, 128, 144],
    muted: [174, 152, 158],
    bodySoft: [212, 194, 198],
    white: [243, 235, 237],
  },
  {
    name: 'still-violet',
    glow: [164, 144, 216],
    deep: [76, 58, 116],
    surface: [11, 9, 18],
    accent: [134, 120, 172],
    label: [156, 142, 192],
    accentBright: [180, 168, 212],
    muted: [162, 156, 178],
    bodySoft: [202, 198, 216],
    white: [239, 237, 245],
  },
]

const HOLD_SECONDS = 8.0
const TRANSITION_SECONDS = 2.0
const STEP_SECONDS = HOLD_SECONDS + TRANSITION_SECONDS

const first = THEME_PALETTES[0]

export const themeState = {
  index: 0,
  nextIndex: 1,
  blend: 0,
  name: first.name,
  glow: [...first.glow],
  deep: [...first.deep],
  surface: [...first.surface],
  accent: [...first.accent],
  label: [...first.label],
  accentBright: [...first.accentBright],
  muted: [...first.muted],
  bodySoft: [...first.bodySoft],
  white: [...first.white],
  glowNorm: first.glow.map((c) => c / 255),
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

function lerpRgb(out, a, b, t) {
  out[0] = lerpChannel(a[0], b[0], t)
  out[1] = lerpChannel(a[1], b[1], t)
  out[2] = lerpChannel(a[2], b[2], t)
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
  style.setProperty('--theme-label', cssRgb(themeState.label))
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
    themeState.glow[i] = p.glow[i]
    themeState.deep[i] = p.deep[i]
    themeState.surface[i] = p.surface[i]
    themeState.accent[i] = p.accent[i]
    themeState.label[i] = p.label[i]
    themeState.accentBright[i] = p.accentBright[i]
    themeState.muted[i] = p.muted[i]
    themeState.bodySoft[i] = p.bodySoft[i]
    themeState.white[i] = p.white[i]
    themeState.glowNorm[i] = p.glow[i] / 255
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

    const from = THEME_PALETTES[idx]
    const to = THEME_PALETTES[nextIdx]

    themeState.blend = ease
    themeState.name = ease < 0.5 ? from.name : to.name

    lerpRgb(themeState.glow, from.glow, to.glow, ease)
    lerpRgb(themeState.deep, from.deep, to.deep, ease)
    lerpRgb(themeState.surface, from.surface, to.surface, ease)
    lerpRgb(themeState.accent, from.accent, to.accent, ease)
    lerpRgb(themeState.label, from.label, to.label, ease)
    lerpRgb(themeState.accentBright, from.accentBright, to.accentBright, ease)
    lerpRgb(themeState.muted, from.muted, to.muted, ease)
    lerpRgb(themeState.bodySoft, from.bodySoft, to.bodySoft, ease)
    lerpRgb(themeState.white, from.white, to.white, ease)

    for (let i = 0; i < 3; i++) {
      themeState.glowNorm[i] = (from.glow[i] + (to.glow[i] - from.glow[i]) * ease) / 255
      themeState.deepNorm[i] = (from.deep[i] + (to.deep[i] - from.deep[i]) * ease) / 255
      themeState.accentNorm[i] = (from.accent[i] + (to.accent[i] - from.accent[i]) * ease) / 255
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
