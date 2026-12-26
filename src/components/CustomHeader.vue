<script setup>
import { onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { useGsapContext } from '../utils/env'
import Cta from './Cta.vue'
import CtaAlt from './CtaAlt.vue'

const props = defineProps({
  block: { type: Object, required: true },
  lenis: { type: Object, default: null },
  mode: { type: Number, default: 0 },
})

const emit = defineEmits(['switchMode'])

const progressCtn = ref(null)
const innerProgressCtn = ref(null)
const progressBar = ref(null)
const scrollPercent = ref(0)
const switchKnob = ref(null)
let scrollTl = null
let knobRight = true
const ctx = useGsapContext()

watch(
  () => props.lenis,
  (lenis, _prev, onCleanup) => {
    if (!lenis) return
    const off = lenis.on('scroll', () => {
      scrollPercent.value = Math.round(lenis.progress * 100)
    })
    onCleanup(off)
  },
  { immediate: true },
)

watch(scrollPercent, (val) => {
  scrollTl?.tweenTo(val, { duration: 0.07, ease: 'none' })
})

function setup() {
  scrollTl = gsap
    .timeline({ paused: true, defaults: { duration: 100, ease: 'none' } })
    .to(progressCtn.value, { xPercent: 100 })
    .to(innerProgressCtn.value, { xPercent: -100 }, '<')
    .from(progressBar.value, { scaleX: 0, transformOrigin: 'left' }, '<')
}

function toggleSwitch() {
  emit('switchMode')
  knobRight = !knobRight
  gsap.to(switchKnob.value, { x: knobRight ? 0 : -19, duration: 0.8, ease: 'expo.out', overwrite: true })
}

onMounted(() => {
  ctx.add(setup)
})
</script>

<template>
  <header
    id="main-header"
    class="fixed z-100 top-[0] left-[0] right-[0] flex justify-between items-start p-(--grid-margin) font-secondary"
    :mode="mode"
  >
    <div class="flex-1">
      <div
        style="--mobile-gutter: calc(var(--grid-gutter) * 2)"
        class="w-[27svw] pr-(--mobile-gutter) text-xxs custom-tab:pr-[unset] custom-tab:w-[25svw] custom-desktop:w-[15svw]"
      >
        <div
          class="w-full border-[1px] p-[1px] h-[0.63em] mb-[0.42em] border-[#D7D7D7] header-scroll-bar bh-atom custom-tab:h-[0.83em]"
        >
          <div ref="progressBar" class="h-full w-full bg-[#D7D7D7]"></div>
        </div>
        <div ref="progressCtn">
          <div ref="innerProgressCtn" class="w-max scroll-bar-number glitch-text bh-atom">
            {{ scrollPercent }}%
          </div>
        </div>
      </div>
    </div>

    <button
      type="button"
      aria-label="Switch mode"
      class="header-switch-mode text-xs hidden cursor-pointer custom-touchable:block"
      @click="toggleSwitch"
    >
      <svg class="w-[2.57em] h-auto" width="36" height="17" viewBox="0 0 36 17" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M8.5 0.5H27.5C31.9183 0.5 35.5 4.08172 35.5 8.5C35.5 12.9183 31.9183 16.5 27.5 16.5H8.5C4.08172 16.5 0.5 12.9183 0.5 8.5C0.5 4.08172 4.08172 0.5 8.5 0.5Z"
          fill="#676767"
          stroke="white"
        />
        <path
          ref="switchKnob"
          d="M27.5 3.5C30.2614 3.5 32.5 5.73858 32.5 8.5C32.5 11.2614 30.2614 13.5 27.5 13.5C24.7386 13.5 22.5 11.2614 22.5 8.5C22.5 5.73858 24.7386 3.5 27.5 3.5Z"
          fill="white"
          stroke="white"
        />
      </svg>
    </button>

    <div class="flex-1 flex flex-col items-end text-xs">
      <div class="mb-[1.07em] hidden custom-tab:flex custom-tab:mb-(--grid-margin)">
        <div v-for="(social, idx) in block.socials" :key="idx" class="ml-[0.85em]">
          <Cta :link="social" class="header-right-link bh-atom" />
        </div>
      </div>
      <div>
        <CtaAlt v-if="block.contact" :link="block.contact" class="header-contact-link bh-atom" />
      </div>
    </div>
  </header>
</template>
