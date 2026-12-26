<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { isTouchDevice } from '../utils/env'

/**
 * Exact Vue 3 port of the original Salaah community (`salaah-community/Salaah` master branch)
 * `<AnimatedCursor>` configuration (react-animated-cursor v2.5.1):
 *   color="255,255,255"
 *   innerSize={8}
 *   outerSize={35}
 *   innerScale={1}
 *   outerScale={1.7}
 *   outerAlpha={0}
 *   outerStyle={{ border: '3px solid #fff' }}
 *   trailingSpeed={8}
 */
const props = defineProps({
  color: { type: String, default: '255,255,255' },
  outerAlpha: { type: Number, default: 0 },
  innerSize: { type: Number, default: 8 },
  outerSize: { type: Number, default: 35 },
  innerScale: { type: Number, default: 1 },
  outerScale: { type: Number, default: 1.7 },
  trailingSpeed: { type: Number, default: 8 },
  clickables: {
    type: Array,
    default: () => [
      'a',
      'input[type="text"]',
      'input[type="email"]',
      'input[type="number"]',
      'input[type="submit"]',
      'input[type="image"]',
      'label[for]',
      'select',
      'textarea',
      'button',
      '.link',
      '.copy-link',
      '[role="button"]',
      '.clickable',
    ],
  },
})

const enabled = ref(false)
const outerRef = ref(null)
const innerRef = ref(null)

let rafId = null
let prevTime = null
let coordsX = 0
let coordsY = 0
let endX = 0
let endY = 0
let isVisible = false
let isActive = false
let isActiveClickable = false
let isHoveringClickable = false
let selectorStr = ''

function isClickableTarget(target) {
  return target instanceof Element && !!target.closest(selectorStr)
}

function applyScale() {
  if (!innerRef.value || !outerRef.value) return
  if (isActiveClickable) {
    innerRef.value.style.transform = `translate(-50%, -50%) scale(${props.innerScale * 1.2})`
    outerRef.value.style.transform = `translate(-50%, -50%) scale(${props.outerScale * 1.4})`
  } else if (isActive || isHoveringClickable) {
    innerRef.value.style.transform = `translate(-50%, -50%) scale(${props.innerScale})`
    outerRef.value.style.transform = `translate(-50%, -50%) scale(${props.outerScale})`
  } else {
    innerRef.value.style.transform = 'translate(-50%, -50%) scale(1)'
    outerRef.value.style.transform = 'translate(-50%, -50%) scale(1)'
  }
}

function applyVisibility() {
  if (!innerRef.value || !outerRef.value) return
  const op = isVisible ? '1' : '0'
  innerRef.value.style.opacity = op
  outerRef.value.style.opacity = op
}

function onMouseMove(e) {
  const { clientX, clientY } = e
  if (!isVisible) {
    coordsX = clientX
    coordsY = clientY
    isVisible = true
    applyVisibility()
  }
  endX = clientX
  endY = clientY
  if (innerRef.value) {
    innerRef.value.style.left = `${clientX}px`
    innerRef.value.style.top = `${clientY}px`
  }
}

function onMouseDown(e) {
  isActive = true
  if (isClickableTarget(e.target)) {
    isActiveClickable = true
  }
  applyScale()
}

function onMouseUp() {
  isActive = false
  isActiveClickable = false
  applyScale()
}

function onMouseOver(e) {
  if (!isVisible) {
    isVisible = true
    applyVisibility()
  }
  const hovering = isClickableTarget(e.target)
  if (hovering !== isHoveringClickable) {
    isHoveringClickable = hovering
    applyScale()
  }
}

function onMouseOut(e) {
  if (!e.relatedTarget) {
    isVisible = false
    isHoveringClickable = false
    applyVisibility()
    applyScale()
    return
  }
  const hovering = isClickableTarget(e.relatedTarget)
  if (hovering !== isHoveringClickable) {
    isHoveringClickable = hovering
    applyScale()
  }
}

function animateOuterCursor(time) {
  if (prevTime !== null && outerRef.value) {
    const dt = Math.min(0.05, Math.max(0.001, (time - prevTime) * 0.001))
    // Frame-rate normalized to match react-animated-cursor trailingSpeed=8 at 60Hz
    const k = 1 - Math.pow(1 - 1 / props.trailingSpeed, dt * 60)
    coordsX += (endX - coordsX) * k
    coordsY += (endY - coordsY) * k
    outerRef.value.style.left = `${coordsX}px`
    outerRef.value.style.top = `${coordsY}px`
  }
  prevTime = time
  rafId = requestAnimationFrame(animateOuterCursor)
}

onMounted(() => {
  if (isTouchDevice()) return
  enabled.value = true
  selectorStr = props.clickables.join(',')
  document.documentElement.classList.add('has-salaah-cursor')
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  window.addEventListener('mousedown', onMouseDown, { passive: true })
  window.addEventListener('mouseup', onMouseUp, { passive: true })
  window.addEventListener('mouseover', onMouseOver, { passive: true })
  window.addEventListener('mouseout', onMouseOut, { passive: true })
  rafId = requestAnimationFrame(animateOuterCursor)
})

onUnmounted(() => {
  document.documentElement.classList.remove('has-salaah-cursor')
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mousedown', onMouseDown)
  window.removeEventListener('mouseup', onMouseUp)
  window.removeEventListener('mouseover', onMouseOver)
  window.removeEventListener('mouseout', onMouseOut)
})
</script>

<template>
  <template v-if="enabled">
    <div
      ref="outerRef"
      aria-hidden="true"
      class="salaah-cursor-outer"
      :style="{
        width: `${outerSize}px`,
        height: `${outerSize}px`,
        backgroundColor: `rgba(${color}, ${outerAlpha})`,
        border: '3px solid #fff',
      }"
    ></div>
    <div
      ref="innerRef"
      aria-hidden="true"
      class="salaah-cursor-inner"
      :style="{
        width: `${innerSize}px`,
        height: `${innerSize}px`,
        backgroundColor: `rgba(${color}, 1)`,
      }"
    ></div>
  </template>
</template>

<style scoped>
.salaah-cursor-outer,
.salaah-cursor-inner {
  position: fixed;
  top: 0;
  left: 0;
  border-radius: 50%;
  pointer-events: none;
  z-index: 100001;
  opacity: 0;
  transform: translate(-50%, -50%) scale(1);
  will-change: transform, left, top, opacity;
  box-sizing: border-box;
}

.salaah-cursor-outer {
  transition: opacity 0.15s ease-in-out, transform 0.15s ease-in-out;
}

.salaah-cursor-inner {
  transition: opacity 0.15s ease-in-out, transform 0.25s ease-in-out;
}
</style>
