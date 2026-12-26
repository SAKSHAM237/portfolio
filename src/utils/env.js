import { onUnmounted, ref, reactive, onMounted } from 'vue'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'

export const GLITCH_CHARS = 'saksham 237 - / * # @ _ 01'

export const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: none) and (pointer: coarse)').matches

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let shockwaveHandler = null
export const setShockwaveHandler = (fn) => {
  shockwaveHandler = fn
}
export const triggerShockwave = (x, y, strength = 1) => {
  shockwaveHandler?.(x, y, strength)
}

export const useGsapContext = () => {
  const ctx = gsap.context(() => {})
  onUnmounted(() => ctx.revert())
  return ctx
}

let fontsReadyPromise = null
export const waitForFonts = () =>
  (fontsReadyPromise ??= Promise.allSettled([...document.fonts].map((f) => f.load())).then(
    () => document.fonts.ready,
  ))

export const runWithFonts = async (ctx, fn) => {
  await waitForFonts()
  if (!ctx.isReverted) ctx.add(fn)
}

export const formatIndiaTime = (now = new Date()) => {
  const time = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${time} (IST)`
}

export const startTimeBlink = (el, onRefresh) => {
  let count = 0
  return gsap
    .timeline({
      repeat: -1,
      onRepeat: () => {
        if (++count === 10) {
          count = 0
          onRefresh()
        }
      },
    })
    .to(el, { visibility: 'hidden', duration: 0.1, ease: 'none' }, '<=0.49')
    .to(el, { visibility: 'visible', duration: 0.1, ease: 'none' }, '<=0.49')
}

export const createFlipSplit = (el, { type = 'lines', glitch = true, container = el } = {}) => {
  const split = SplitText.create(el, { type })
  const original = split.lines[0]
  const clone = original.cloneNode(true)
  original.classList.add('original-child')
  if (glitch) original.classList.add('glitch-text')
  clone.classList.add('injected-child')
  container.appendChild(clone)
  return { split, original, clone }
}

export const useViewportAndMouse = () => {
  const mouse = reactive({ value: { x: 0, y: 0 } })
  const dimensions = ref({
    isInPortraitMode: null,
    isTouchDevice: null,
    width: 0,
    height: 0,
  })
  let touching = false
  const touchState = { x: 0, y: 0, scrollY: 0 }

  const setMouse = (x, y) => {
    mouse.value = { x, y }
  }
  const onMouseMove = (e) => setMouse(e.clientX, e.clientY)
  const recordTouch = (e) => {
    const t = e.touches[0]
    if (!t) return false
    touching = true
    touchState.x = t.clientX
    touchState.y = t.clientY
    touchState.scrollY = window.scrollY
    return true
  }
  const onTouchStart = (e) => {
    recordTouch(e)
  }
  const onTouchMove = (e) => {
    if (recordTouch(e)) setMouse(touchState.x, touchState.y)
  }
  const onTouchEnd = (e) => {
    touching = e.touches.length > 0
  }
  const onScroll = () => {
    if (touching) setMouse(touchState.x, touchState.y - (window.scrollY - touchState.scrollY))
  }
  const onResize = () => {
    dimensions.value = {
      height: window.innerHeight,
      width: window.innerWidth,
      isInPortraitMode: window.innerWidth < window.innerHeight || window.innerWidth < 769,
      isTouchDevice: dimensions.value.isTouchDevice,
    }
  }
  const detectTouch = () =>
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches

  onMounted(() => {
    window.addEventListener('resize', onResize)
    dimensions.value.isTouchDevice = detectTouch()
    if (isTouchDevice()) {
      document.addEventListener('touchstart', onTouchStart, { passive: true })
      document.addEventListener('touchmove', onTouchMove, { passive: true })
      document.addEventListener('touchend', onTouchEnd)
      document.addEventListener('touchcancel', onTouchEnd)
      window.addEventListener('scroll', onScroll, { passive: true })
    } else {
      document.addEventListener('mousemove', onMouseMove)
    }
    onResize()
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('touchstart', onTouchStart)
    document.removeEventListener('touchmove', onTouchMove)
    document.removeEventListener('touchend', onTouchEnd)
    document.removeEventListener('touchcancel', onTouchEnd)
    window.removeEventListener('scroll', onScroll)
  })

  return { mouse, dimensions }
}
