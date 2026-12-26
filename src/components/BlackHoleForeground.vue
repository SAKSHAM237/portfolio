<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { blackHoleState } from '../utils/blackHoleState'
import { themeState } from '../utils/themeCycle'

const canvasRef = ref(null)
let ctx = null
let width = 0
let height = 0
let dpr = 1
let wasCleared = true
let lastMs = performance.now()

const PARTICLE_COUNT = 78
const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
  active: false,
  angle: 0,
  radius: 0,
  speed: 0,
  spin: 0,
  size: 1,
  shade: 1,
  life: 0,
}))

const TENDRIL_COUNT = 14
const tendrils = Array.from({ length: TENDRIL_COUNT }, (_, i) => ({
  baseAngle: (i / TENDRIL_COUNT) * Math.PI * 2,
  phase: i * 1.73,
  width: 1.2 + (i % 4) * 0.9,
  reach: 0.92 + ((i * 37) % 10) * 0.045,
  darkness: 0.45 + ((i * 23) % 10) * 0.045,
  isLightWisp: i % 5 === 0,
}))

function resize() {
  const c = canvasRef.value
  if (!c) return
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  c.width = Math.max(1, Math.round(width * dpr))
  c.height = Math.max(1, Math.round(height * dpr))
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function spawnParticle(p, soakR) {
  p.active = true
  p.angle = Math.random() * Math.PI * 2
  p.radius = soakR * (0.85 + Math.random() * 0.65)
  p.speed = 0.95 + Math.random() * 1.45
  p.spin = (1.6 + Math.random() * 2.2) * (Math.random() > 0.12 ? 1 : -1)
  p.size = 0.8 + Math.random() * 1.9
  p.shade = 0.65 + Math.random() * 0.35
  p.life = 1
}

function tick() {
  if (!ctx) return
  const now = performance.now()
  const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001))
  lastMs = now

  const st = blackHoleState
  const e = st.energy

  if (e < 0.004 && st.trail.length === 0) {
    if (!wasCleared) {
      ctx.clearRect(0, 0, width, height)
      wasCleared = true
      for (let i = 0; i < particles.length; i++) particles[i].active = false
    }
    return
  }

  wasCleared = false
  ctx.clearRect(0, 0, width, height)

  const cx = st.x
  const cy = st.y
  const hR = Math.max(1, st.horizonR)
  const sR = Math.max(4, st.soakR)
  const speedNorm = Math.min(1, st.speed / 1200)
  const moveAngle = Math.atan2(st.vy, st.vx)

  // 1. Dark trailing wake along recent cursor motion path
  for (let i = 0; i < st.trail.length; i++) {
    const pt = st.trail[i]
    const age = Math.min(1, (now - pt.born) / 360)
    const fade = (1 - age) * (1 - age) * pt.energy * 0.42
    if (fade < 0.01) continue
    const rad = pt.r * (0.45 + (1 - age) * 1.15)
    const grad = ctx.createRadialGradient(pt.x, pt.y, rad * 0.05, pt.x, pt.y, rad)
    grad.addColorStop(0, `rgba(0, 0, 0, ${fade.toFixed(3)})`)
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${(fade * 0.45).toFixed(3)})`)
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2)
    ctx.fill()
  }

  // 2. Outer radial absorption shroud — turns DOM text & borders dark -> pure black around the cursor
  const soakGrad = ctx.createRadialGradient(cx, cy, hR * 0.55, cx, cy, sR * 1.25)
  soakGrad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, 0.96 * e + 0.12).toFixed(3)})`)
  soakGrad.addColorStop(0.28, `rgba(0, 0, 0, ${(0.82 * e).toFixed(3)})`)
  soakGrad.addColorStop(0.56, `rgba(0, 0, 0, ${(0.46 * e).toFixed(3)})`)
  soakGrad.addColorStop(0.8, `rgba(0, 0, 0, ${(0.16 * e).toFixed(3)})`)
  soakGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = soakGrad
  ctx.beginPath()
  ctx.arc(cx, cy, sR * 1.25, 0, Math.PI * 2)
  ctx.fill()

  // 3. Swirling logarithmic dark ink tendrils & faint relativistic wisps spiraling INWARD
  ctx.save()
  ctx.translate(cx, cy)
  const spin = st.spinAngle
  for (let i = 0; i < tendrils.length; i++) {
    const td = tendrils[i]
    const outer = sR * td.reach
    const inner = hR * 0.62
    const steps = 16
    const startA = td.baseAngle + spin * (td.isLightWisp ? 1.15 : 0.72)

    ctx.beginPath()
    for (let s = 0; s <= steps; s++) {
      const f = s / steps // 0 = outer rim, 1 = swallowed into event horizon
      const rad = outer + (inner - outer) * Math.pow(f, 0.85)
      const wobble = Math.sin(f * 5.0 - spin * 1.6 + td.phase) * 0.08 * (1 - f)
      const a = startA + Math.pow(f, 1.35) * 2.15 + wobble
      const px = Math.cos(a) * rad
      const py = Math.sin(a) * rad
      if (s === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }

    const endX = Math.cos(startA + 2.15) * inner
    const endY = Math.sin(startA + 2.15) * inner
    const startX = Math.cos(startA) * outer
    const startY = Math.sin(startA) * outer
    const lg = ctx.createLinearGradient(startX, startY, endX, endY)

    if (td.isLightWisp) {
      const alpha = (0.28 + speedNorm * 0.24) * e
      const [ar, ag, ab] = themeState.accentBright
      const wr = Math.round(ar * 0.65 + 255 * 0.35)
      const wg = Math.round(ag * 0.65 + 255 * 0.35)
      const wb = Math.round(ab * 0.65 + 255 * 0.35)
      lg.addColorStop(0, `rgba(${wr}, ${wg}, ${wb}, 0)`)
      lg.addColorStop(0.55, `rgba(${wr}, ${wg}, ${wb}, ${(alpha * 0.55).toFixed(3)})`)
      lg.addColorStop(0.88, `rgba(255, 255, 255, ${alpha.toFixed(3)})`)
      lg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.lineWidth = td.width * 0.75 * e
    } else {
      const alpha = td.darkness * e
      lg.addColorStop(0, 'rgba(0, 0, 0, 0)')
      lg.addColorStop(0.45, `rgba(0, 0, 0, ${(alpha * 0.65).toFixed(3)})`)
      lg.addColorStop(0.9, `rgba(0, 0, 0, ${alpha.toFixed(3)})`)
      lg.addColorStop(1, 'rgba(0, 0, 0, 0.9)')
      ctx.lineWidth = (td.width + speedNorm * 1.4) * e * 1.65
    }
    ctx.strokeStyle = lg
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  // 4. Inward-spiraling spaghettified debris / light flecks getting soaked into the core
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    if (!p.active) {
      if (e > 0.08 && Math.random() < e * 0.24) spawnParticle(p, sR)
      continue
    }

    const oldR = p.radius
    const oldA = p.angle
    const pullAccel = 1 + (sR / Math.max(hR * 0.6, oldR)) * 1.85
    p.radius -= dt * p.speed * pullAccel * (75 + e * 110)
    p.angle += dt * p.spin * (0.7 + (sR / Math.max(hR * 0.7, oldR)) * 0.75)

    if (p.radius <= hR * 0.55) {
      p.active = false
      continue
    }

    const ratio = Math.max(0, Math.min(1, (p.radius - hR * 0.55) / Math.max(1, sR * 1.25 - hR * 0.55)))
    const fadeIn = Math.min(1, (1 - ratio) * 4.5)
    // Bright flecks at the rim darken toward black right as they cross the event horizon
    const scale = Math.pow(ratio, 0.7) * p.shade
    const [tr, tg, tb] = themeState.accentBright
    const pr = Math.round((tr * 0.45 + 255 * 0.55) * scale)
    const pg = Math.round((tg * 0.45 + 255 * 0.55) * scale)
    const pb = Math.round((tb * 0.45 + 255 * 0.55) * scale)
    const alpha = fadeIn * Math.min(1, e * 1.15) * (0.18 + (1 - ratio) * 0.72)

    const x0 = Math.cos(oldA) * oldR
    const y0 = Math.sin(oldA) * oldR
    const x1 = Math.cos(p.angle) * p.radius
    const y1 = Math.sin(p.angle) * p.radius

    ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${alpha.toFixed(3)})`
    ctx.lineWidth = p.size * (0.55 + (1 - ratio) * 0.65)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.stroke()
  }

  // 5. Thin relativistic photon ring + Doppler sheen around the void core
  const ringR = hR * 1.09
  const ringGlow = ctx.createRadialGradient(0, 0, hR * 0.96, 0, 0, hR * 1.82)
  const rimAlpha = (0.48 + speedNorm * 0.28) * e
  const [ar, ag, ab] = themeState.accentBright
  const rr = Math.round(ar * 0.72 + 255 * 0.28)
  const rg = Math.round(ag * 0.72 + 255 * 0.28)
  const rb = Math.round(ab * 0.72 + 255 * 0.28)
  ringGlow.addColorStop(0, 'rgba(0, 0, 0, 0)')
  ringGlow.addColorStop(0.22, `rgba(255, 255, 255, ${(rimAlpha * 0.92).toFixed(3)})`)
  ringGlow.addColorStop(0.42, `rgba(${rr}, ${rg}, ${rb}, ${(rimAlpha * 0.42).toFixed(3)})`)
  ringGlow.addColorStop(0.75, 'rgba(0, 0, 0, 0)')
  ringGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = ringGlow
  ctx.beginPath()
  ctx.arc(0, 0, hR * 1.82, 0, Math.PI * 2)
  ctx.fill()

  // Subtle anisotropic leading-edge photon arc (Doppler beaming)
  if (e > 0.08) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${((0.42 + speedNorm * 0.42) * e).toFixed(3)})`
    ctx.lineWidth = Math.max(1.2, 2.2 * e)
    ctx.beginPath()
    ctx.arc(0, 0, ringR, moveAngle - 1.25, moveAngle + 1.25)
    ctx.stroke()
  }

  // 6. Pitch-black Event Horizon Core (swallows anything underneath completely to #000)
  const coreGrad = ctx.createRadialGradient(0, 0, hR * 0.72, 0, 0, hR * 1.05)
  coreGrad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, 0.995 * Math.pow(e, 0.5)).toFixed(3)})`)
  coreGrad.addColorStop(0.86, `rgba(0, 0, 0, ${Math.min(1, 0.99 * e).toFixed(3)})`)
  coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = coreGrad
  ctx.beginPath()
  ctx.arc(0, 0, hR * 1.05, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

onMounted(() => {
  const c = canvasRef.value
  if (!c) return
  ctx = c.getContext('2d')
  resize()
  window.addEventListener('resize', resize, { passive: true })
  gsap.ticker.add(tick)
})

onUnmounted(() => {
  gsap.ticker.remove(tick)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="fixed inset-0 w-svw h-lvh pointer-events-none z-[9000]"
  ></canvas>
</template>
