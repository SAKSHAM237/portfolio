import gsap from 'gsap'
import { isTouchDevice } from './env'

/**
 * Shared simulation state updated once per frame (plain mutable object to avoid Vue reactivity overhead).
 * The black hole ONLY forms when the cursor moves and smoothly collapses back to 0 when idle.
 */
export const blackHoleState = {
  targetX: 0,
  targetY: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  speed: 0,
  energy: 0,
  horizonR: 0,
  soakR: 0,
  pullR: 0,
  spinAngle: 0,
  mode: 0,
  isMoving: false,
  hasMoved: false,
  lastMoveMs: 0,
  lastTrailMs: 0,
  trail: [],
}

const MAX_TRAIL = 16
const IDLE_HOLD_MS = 180
const MIN_MOVE_PX = 0.75

let started = false
let lastFrameMs = 0
let lastPointerX = 0
let lastPointerY = 0
let pointerInitialized = false
let touchActive = false

function resetPointer() {
  blackHoleState.isMoving = false
}

function recordPointer(clientX, clientY) {
  const now = performance.now()
  if (!pointerInitialized) {
    pointerInitialized = true
    lastPointerX = clientX
    lastPointerY = clientY
    blackHoleState.targetX = clientX
    blackHoleState.targetY = clientY
    blackHoleState.x = clientX
    blackHoleState.y = clientY
    return
  }

  const dx = clientX - lastPointerX
  const dy = clientY - lastPointerY
  const dist = Math.hypot(dx, dy)
  blackHoleState.targetX = clientX
  blackHoleState.targetY = clientY

  if (dist >= MIN_MOVE_PX) {
    const dtMs = Math.max(8, now - (blackHoleState.lastMoveMs || now - 16))
    const instVx = (dx / dtMs) * 1000
    const instVy = (dy / dtMs) * 1000
    blackHoleState.vx += (instVx - blackHoleState.vx) * 0.45
    blackHoleState.vy += (instVy - blackHoleState.vy) * 0.45
    blackHoleState.hasMoved = true
    blackHoleState.isMoving = true
    blackHoleState.lastMoveMs = now
  }

  lastPointerX = clientX
  lastPointerY = clientY
}

function onMouseMove(e) {
  recordPointer(e.clientX, e.clientY)
}

function onMouseLeave() {
  blackHoleState.lastMoveMs = 0
  blackHoleState.isMoving = false
}

function onTouchStart(e) {
  const t = e.touches[0]
  if (!t) return
  touchActive = true
  pointerInitialized = false
  recordPointer(t.clientX, t.clientY)
}

function onTouchMove(e) {
  const t = e.touches[0]
  if (!t || !touchActive) return
  recordPointer(t.clientX, t.clientY)
}

function onTouchEnd() {
  touchActive = false
  blackHoleState.isMoving = false
}

function tick() {
  const now = performance.now()
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) * 0.001))
  lastFrameMs = now

  const st = blackHoleState

  // Determine whether the cursor is actively moving right now
  const timeSinceMove = now - st.lastMoveMs
  const activeMove = st.hasMoved && timeSinceMove < IDLE_HOLD_MS
  st.isMoving = activeMove

  // Decay velocity smoothly when idle
  const velDecay = Math.exp(-dt * (activeMove ? 4.2 : 9.5))
  st.vx *= velDecay
  st.vy *= velDecay
  st.speed = Math.hypot(st.vx, st.vy)

  // Full-strength black hole merges text/content around the cursor; buttons stay cleanly above at z-9500
  const speedNorm = Math.min(1, st.speed / 1100)
  const targetEnergy = activeMove ? Math.min(1, 0.58 + speedNorm * 0.44) : 0

  // Snappy opening when moving, smooth collapse when stopped
  const rate = targetEnergy > st.energy ? 13.5 : 2.8
  st.energy += (targetEnergy - st.energy) * (1 - Math.exp(-dt * rate))
  if (st.energy < 0.002 && targetEnergy === 0) st.energy = 0

  // Smooth singularity follow
  const followRate = st.energy < 0.02 ? 24 : 18
  const k = 1 - Math.exp(-dt * followRate)
  st.x += (st.targetX - st.x) * k
  st.y += (st.targetY - st.y) * k

  // Dynamic radii scaled strictly by energy (0 when idle!)
  const e = st.energy
  const speedBoost = 1 + speedNorm * 0.3
  const minViewport = Math.min(window.innerWidth || 1280, window.innerHeight || 720)
  const scaleRef = Math.min(1.3, Math.max(0.72, minViewport / 820))

  st.horizonR = e * 54 * scaleRef * speedBoost
  st.soakR = e * 210 * scaleRef * speedBoost
  st.pullR = e * 340 * scaleRef * speedBoost
  st.spinAngle += dt * (2.8 + e * 5.6 + speedNorm * 3.2)

  // Update gravitational wake trail points
  if (activeMove && e > 0.08 && now - st.lastTrailMs > 22) {
    st.lastTrailMs = now
    st.trail.push({
      x: st.x,
      y: st.y,
      r: st.horizonR * 1.15,
      energy: e,
      born: now,
    })
    if (st.trail.length > MAX_TRAIL) st.trail.shift()
  }

  for (let i = st.trail.length - 1; i >= 0; i--) {
    const pt = st.trail[i]
    const age = (now - pt.born) / 360
    if (age >= 1) st.trail.splice(i, 1)
  }
}

export function startBlackHoleState() {
  if (started || typeof window === 'undefined') return
  started = true
  lastFrameMs = performance.now()
  if (isTouchDevice()) {
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
  } else {
    document.addEventListener('mousemove', onMouseMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onMouseLeave, { passive: true })
    window.addEventListener('blur', resetPointer)
  }
  gsap.ticker.add(tick)
}

export function stopBlackHoleState() {
  if (!started) return
  started = false
  gsap.ticker.remove(tick)
  document.removeEventListener('mousemove', onMouseMove)
  document.documentElement.removeEventListener('mouseleave', onMouseLeave)
  window.removeEventListener('blur', resetPointer)
  window.removeEventListener('touchstart', onTouchStart)
  window.removeEventListener('touchmove', onTouchMove)
  window.removeEventListener('touchend', onTouchEnd)
  window.removeEventListener('touchcancel', onTouchEnd)
  blackHoleState.trail.length = 0
  blackHoleState.energy = 0
}
