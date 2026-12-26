<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { isTouchDevice, prefersReducedMotion, useGsapContext } from '../utils/env'
import RichTextAnim from './RichTextAnim.vue'
import CtaAlt from './CtaAlt.vue'

const props = defineProps({
  block: { type: Object, required: true },
  mouse: { type: Object, required: true },
})

const sectionEl = ref(null)
const targetSvg = ref(null)
const ellypseH = ref(null)
const ellypseV = ref(null)
const ellypseH2 = ref(null)
const arrowSvg = ref(null)
const arrowSvgBis = ref(null)
const pictoLineH = ref(null)
const pictoLineV = ref(null)
const pictoCircle = ref(null)
const pictoStepH = ref(null)
const pictoStepV = ref(null)

const ctx = useGsapContext()
let io = null
let isVisible = false
let dirty = true
const markDirty = () => {
  dirty = true
}

function setupIdleLoops() {
  if (prefersReducedMotion()) return
  const tl = gsap
    .timeline({ defaults: { duration: 2 } })
    .to(ellypseH.value, { scaleX: -1, transformOrigin: 'center', ease: 'none', repeat: -1 })
    .to(ellypseH2.value, { scaleX: -1, transformOrigin: 'center', ease: 'none', delay: 1, repeat: -1 }, '<')
    .to(ellypseV.value, { scaleY: -1, transformOrigin: 'center', ease: 'none', duration: 4, repeat: -1 }, '<')

  if (isTouchDevice()) {
    arrowSvgBis.value.style.translate = 'none'
    gsap.set(arrowSvgBis.value, { x: 0, y: 0, xPercent: -150, yPercent: 150 })
    tl.to([arrowSvg.value, arrowSvgBis.value], { yPercent: '-=150', xPercent: '+=150', ease: 'expo.inOut', duration: 1.5, repeat: -1 }, '<')
      .to(targetSvg.value, { rotate: 360, ease: 'expo.inOut', duration: 3, repeat: -1 }, '<')
  }
}

function setupTracking() {
  if (!arrowSvg.value || !targetSvg.value || !sectionEl.value || isTouchDevice()) return
  io = new IntersectionObserver(([entry]) => {
    isVisible = !!entry?.isIntersecting
    if (isVisible) markDirty()
  })
  io.observe(sectionEl.value)
  window.addEventListener('scroll', markDirty, { passive: true })
  window.addEventListener('resize', markDirty)
  gsap.ticker.add(tick)
}

function tick() {
  if (!isVisible || !dirty) return
  dirty = false
  const rect = arrowSvg.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const mx = props.mouse.value.x
  const my = props.mouse.value.y
  const angle = Math.atan2(my - cy, mx - cx) * (180 / Math.PI) + 45
  gsap.set(arrowSvg.value, { rotation: angle, transformOrigin: 'center center' })

  const maxShift = targetSvg.value.clientWidth / 6
  const shiftX = gsap.utils.interpolate(-maxShift, maxShift, mx / window.innerWidth)
  const shiftY = gsap.utils.interpolate(-maxShift, maxShift, my / window.innerHeight)
  gsap.set([pictoLineH.value, pictoCircle.value, pictoStepV.value], { y: shiftY })
  gsap.set([pictoLineV.value, pictoCircle.value, pictoStepH.value], { x: shiftX })
}

watch(() => props.mouse.value, markDirty)

onMounted(() => {
  ctx.add(setupIdleLoops)
  setupTracking()
})

onUnmounted(() => {
  gsap.ticker.remove(tick)
  io?.disconnect()
  window.removeEventListener('scroll', markDirty)
  window.removeEventListener('resize', markDirty)
})
</script>

<template>
  <section
    ref="sectionEl"
    class="min-h-svh flex flex-col justify-center items-center px-(--grid-margin) pt-[14.19svh] custom-tab:pt-[33.4svh]"
  >
    <div class="text-bottom-section relative flex justify-center [&_br]:hidden custom-desktop:[&_br]:block custom-desktop:w-85/120">
      <RichTextAnim :html="block.text_html" />
      <div class="text-xs absolute top-full custom-desktop:left-[50.5%]">
        <CtaAlt
          :is-alt-layout="true"
          class="font-secondary bh-atom translate-y-[1.57em] custom-tab:translate-y-[1em] custom-desktop:translate-y-[unset]"
          :link="{ url: 'mailto:saksham@saksham.software', text: 'Let\'s talk' }"
        />
      </div>
    </div>

    <div class="self-start mt-[14.75svh] min-w-3/12 font-secondary custom-tab:mt-[17.74svh] custom-tab:self-end">
      <div class="text-mxs mb-[0.3em] font-[600] glitch-text bh-atom">
        <h3>{{ block.technos_label }}</h3>
      </div>
      <div class="text-xs [&_ul]:flex [&_ul]:flex-wrap [&_ul]:gap-y-[0.35em] [&_li]:not-first:before:score-before">
        <ul>
          <li v-for="(tech, i) in block.technos" :key="i" class="bh-atom">{{ tech }}</li>
        </ul>
      </div>
    </div>

    <div class="flex items-center text-xxs mt-[12svh] relative custom-tab:mt-[10.43svh]">
      <div class="font-secondary text-right mr-[0.71em] self-start absolute right-full">
        <span class="glitch-text min-w-max block bh-atom">28°38′00.0″ N </span>
        <span class="glitch-text block min-w-max bh-atom">77°27′00.0″ E</span>
      </div>

      <div class="w-[3.57em] aspect-square border flex justify-center items-center bh-atom">
        <svg class="w-86/100 h-auto" width="64" height="35" viewBox="0 0 64 35" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clip-path="url(#clip0_2117_539)">
            <path d="M32.0006 35C27.3351 34.9939 22.8625 33.1482 19.5635 29.8677C16.2645 26.5871 14.4085 22.1394 14.4023 17.5C14.4085 12.8606 16.2645 8.41292 19.5635 5.13235C22.8625 1.85177 27.3351 0.00607255 32.0006 0C36.6666 0.00455711 41.1401 1.84977 44.4394 5.13066C47.7387 8.41156 49.5943 12.8601 49.5989 17.5C49.5943 22.1399 47.7387 26.5884 44.4394 29.8693C41.1401 33.1502 36.6666 34.9954 32.0006 35ZM32.0006 0.57377C27.4882 0.579843 23.1623 2.36509 19.9715 5.53805C16.7807 8.71102 14.9854 13.0127 14.9793 17.5C14.9854 21.9872 16.7807 26.289 19.9715 29.4619C23.1623 32.6349 27.4882 34.4202 32.0006 34.4262C36.5131 34.4202 40.8389 32.6349 44.0297 29.4619C47.2205 26.289 49.0158 21.9872 49.0219 17.5C49.0173 13.0123 47.2225 8.70969 44.0314 5.53639C40.8403 2.36309 36.5135 0.578327 32.0006 0.57377Z" fill="white" />
            <path ref="ellypseH" d="M32.0006 35C27.3351 34.9939 22.8625 33.1482 19.5635 29.8677C16.2645 26.5871 14.4085 22.1394 14.4023 17.5C14.4085 12.8606 16.2645 8.41292 19.5635 5.13235C22.8625 1.85177 27.3351 0.00607255 32.0006 0C36.6666 0.00455711 41.1401 1.84977 44.4394 5.13066C47.7387 8.41156 49.5943 12.8601 49.5989 17.5C49.5943 22.1399 47.7387 26.5884 44.4394 29.8693C41.1401 33.1502 36.6666 34.9954 32.0006 35ZM32.0006 0.57377C27.4882 0.579843 23.1623 2.36509 19.9715 5.53805C16.7807 8.71102 14.9854 13.0127 14.9793 17.5C14.9854 21.9872 16.7807 26.289 19.9715 29.4619C23.1623 32.6349 27.4882 34.4202 32.0006 34.4262C36.5131 34.4202 40.8389 32.6349 44.0297 29.4619C47.2205 26.289 49.0158 21.9872 49.0219 17.5C49.0173 13.0123 47.2225 8.70969 44.0314 5.53639C40.8403 2.36309 36.5135 0.578327 32.0006 0.57377Z" fill="white" />
            <path ref="ellypseH2" d="M32 35C14.3556 35 0 27.1508 0 17.5C0 7.84918 14.3556 0 32 0C49.6444 0 64.0058 7.84918 64.0058 17.5C64.0058 27.1508 49.6502 35 32 35ZM32 0.57377C14.6902 0.57377 0.576992 8.16475 0.576992 17.5C0.576992 26.8352 14.6729 34.4262 32 34.4262C49.3271 34.4262 63.4288 26.8295 63.4288 17.5C63.4288 8.17049 49.3271 0.57377 32 0.57377Z" fill="white" />
            <path ref="ellypseV" d="M32 35C14.3556 35 0 27.1508 0 17.5C0 7.84918 14.3556 0 32 0C49.6444 0 64.0058 7.84918 64.0058 17.5C64.0058 27.1508 49.6502 35 32 35ZM32 0.57377C14.6902 0.57377 0.576992 8.16475 0.576992 17.5C0.576992 26.8352 14.6729 34.4262 32 34.4262C49.3271 34.4262 63.4288 26.8295 63.4288 17.5C63.4288 8.17049 49.3271 0.57377 32 0.57377Z" fill="white" />
            <path d="M32 35C14.3556 35 0 27.1508 0 17.5C0 7.84918 14.3556 0 32 0C49.6444 0 64.0058 7.84918 64.0058 17.5C64.0058 27.1508 49.6502 35 32 35ZM32 0.57377C14.6902 0.57377 0.576992 8.16475 0.576992 17.5C0.576992 26.8352 14.6729 34.4262 32 34.4262C49.3271 34.4262 63.4288 26.8295 63.4288 17.5C63.4288 8.17049 49.3271 0.57377 32 0.57377Z" fill="white" />
            <path d="M32 27.6842C14.0555 27.6842 0 23.2088 0 17.4997C0 11.7907 14.0555 7.30957 32 7.30957C49.9445 7.30957 64.0058 11.785 64.0058 17.4997C64.0058 23.2145 49.9445 27.6842 32 27.6842ZM32 7.88334C14.6902 7.88334 0.576992 12.1981 0.576992 17.4997C0.576992 22.8014 14.6729 27.1104 32 27.1104C49.3271 27.1104 63.4288 22.8014 63.4288 17.4997C63.4288 12.1981 49.3271 7.88334 32 7.88334Z" fill="white" />
            <path d="M63.7121 17.2129H0.289062V17.7867H63.7121V17.2129Z" fill="white" />
            <path d="M32.2879 0.287109H31.7109V34.7133H32.2879V0.287109Z" fill="white" />
          </g>
          <defs>
            <clipPath id="clip0_2117_539"><rect width="64" height="35" fill="white" /></clipPath>
          </defs>
        </svg>
      </div>

      <div class="w-[3.57em] ml-[0.71em] aspect-square border relative flex justify-center items-center overflow-hidden bh-atom">
        <svg ref="arrowSvg" class="w-50/100 h-auto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12.69 12.69">
          <polyline points="0.69 1 11.69 1 11.69 11.97" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px" />
          <line x1="11.69" y1="1" x2="0.71" y2="11.98" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px" />
        </svg>
        <svg ref="arrowSvgBis" class="absolute translate-x-[-150%] translate-y-[150%] w-50/100 h-auto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12.69 12.69">
          <polyline points="0.69 1 11.69 1 11.69 11.97" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px" />
          <line x1="11.69" y1="1" x2="0.71" y2="11.98" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px" />
        </svg>
      </div>

      <div class="w-[3.57em] ml-[0.71em] aspect-square border flex justify-center items-center bh-atom">
        <svg ref="targetSvg" class="w-7/10 h-auto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
          <path d="M610.8,417.4a14.75,14.75,0,1,0-14.87-14.75A14.81,14.81,0,0,0,610.8,417.4Z" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
          <g ref="pictoCircle">
            <path d="M610.8,404.52a1.89,1.89,0,1,0-1.9-1.88A1.89,1.89,0,0,0,610.8,404.52Z" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
          </g>
          <g ref="pictoLineH">
            <path d="M594.81,402.65h32" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
            <g ref="pictoStepH">
              <path d="M600.26,401.33V404" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M605.53,401.33V404" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M616.08,401.33V404" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M621.36,401.33V404" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
            </g>
          </g>
          <g ref="pictoLineV">
            <path d="M610.8,386.65v32" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
            <g ref="pictoStepV">
              <path d="M612.12,392.17h-2.63" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M612.12,397.4h-2.63" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M612.12,407.87h-2.63" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
              <path d="M612.12,413.11h-2.63" transform="translate(-594.81 -386.65)" style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 0.5px" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  </section>
</template>
