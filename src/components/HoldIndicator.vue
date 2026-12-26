<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import gsap from 'gsap'

const props = defineProps({
  mouse: { type: Object, required: true },
  active: { type: Boolean, default: false },
})

const container = ref(null)
const items = ref([])

const IDLE_DELAY = 1
const INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, select, textarea, label, summary'

let needsPositionUpdate = true
let hasMoved = false
let visible = false
let loopTl = null
let delayCall = null

function isOverInteractive() {
  const { x, y } = props.mouse.value
  return !!document.elementFromPoint(x, y)?.closest(INTERACTIVE_SELECTOR)
}

function scheduleShow() {
  delayCall?.kill()
  if (props.active && hasMoved) {
    delayCall = gsap.delayedCall(IDLE_DELAY, show)
  }
}

function show() {
  if (visible || isOverInteractive()) return
  visible = true
  loopTl?.restart()
  gsap.to(container.value, { autoAlpha: 1, duration: 0.3, ease: 'power1.out', overwrite: true })
}

function hide() {
  delayCall?.kill()
  if (!visible) return
  visible = false
  gsap.to(container.value, {
    autoAlpha: 0,
    duration: 0.2,
    ease: 'power1.out',
    overwrite: true,
    onComplete: () => loopTl?.pause(),
  })
}

function buildLoop() {
  const timings = [
    { rvD: 1.2, d: 2.6, rpD: 0 },
    { rvD: 1.2, d: 1.2, rpD: 0.8 },
    { rvD: 1.8, d: 2.6, rpD: 0.4 },
  ]
  const words = ['hold', 'click', 'click', 'hold', 'hold', 'click']
  const seeds = ['', '', '', '{original}']
  let wordIdx = -1

  loopTl = gsap.timeline({ paused: true })
  items.value.forEach((el, idx) => {
    if (!el) return
    const t = timings[idx % 3]
    loopTl.set(el, { opacity: 1 }, idx * 0.6).fromTo(
      el,
      {
        scrambleText: {
          text: () => seeds[Math.round(Math.random() * 3)],
        },
      },
      {
        scrambleText: {
          text: () => words[++wordIdx % words.length],
          chars: '01 0 1 */#',
          speed: 0.01,
          revealDelay: t.rvD,
        },
        duration: t.d,
        ease: 'expo.out',
        repeat: -1,
        repeatDelay: t.rpD,
        repeatRefresh: true,
      },
      '>',
    )
  })
}

function tick() {
  if (!needsPositionUpdate) return
  needsPositionUpdate = false
  gsap.set(container.value, { x: props.mouse.value.x, y: props.mouse.value.y })
}

watch(
  () => props.mouse.value,
  () => {
    needsPositionUpdate = true
    hasMoved = true
    hide()
    scheduleShow()
  },
)

watch(
  () => props.active,
  (isActive) => {
    if (isActive) scheduleShow()
    else hide()
  },
)

onMounted(() => {
  gsap.ticker.add(tick)
  buildLoop()
})

onUnmounted(() => {
  gsap.ticker.remove(tick)
  loopTl?.kill()
  delayCall?.kill()
  gsap.killTweensOf(container.value)
})
</script>

<template>
  <div
    ref="container"
    class="flex flex-col justify-between fixed invisible opacity-0 text-xxs w-[9em] font-secondary text-center pointer-events-none top-[-1.5em] left-[-4.5em] z-50"
  >
    <div class="flex justify-center min-h-[1em]">
      <div class="glitch-text" :ref="(el) => (items[0] = el)"></div>
    </div>
    <div class="flex justify-between">
      <div class="glitch-text" :ref="(el) => (items[1] = el)"></div>
      <div class="glitch-text" :ref="(el) => (items[2] = el)"></div>
    </div>
    <div class="flex justify-between min-h-[1em]">
      <div class="glitch-text" :ref="(el) => (items[3] = el)"></div>
      <div class="glitch-text" :ref="(el) => (items[4] = el)"></div>
    </div>
    <div class="flex justify-center">
      <div class="glitch-text" :ref="(el) => (items[5] = el)"></div>
    </div>
  </div>
</template>
