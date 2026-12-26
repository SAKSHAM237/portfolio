<script setup>
import { computed, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { isTouchDevice, useGsapContext } from '../utils/env'

const props = defineProps({
  link: { type: Object, required: true },
  isAltLayout: { type: Boolean, default: false },
})

const ctaEl = ref(null)
let hoverTl = null
const ctx = useGsapContext()

const paddingClass = computed(() =>
  props.isAltLayout ? 'px-[0.21em] py-[0.32em]' : 'px-[1.42em] py-[0.57em]',
)

function setup() {
  hoverTl = gsap
    .timeline({ paused: true, defaults: { ease: 'none', duration: 0.6 } })
    .to(ctaEl.value.children[0], { rotateX: 90, transformOrigin: '50% 100%', yPercent: -100 })
    .fromTo(
      ctaEl.value.children[1],
      { rotateX: -90, yPercent: 0 },
      { rotateX: 0, yPercent: -100, transformOrigin: '50% 0%' },
      '<',
    )
}

function animate(progress) {
  if (!isTouchDevice() && hoverTl) hoverTl.tweenTo(hoverTl.duration() * progress, { ease: 'expo.out' })
}

onMounted(() => {
  ctx.add(setup)
})
</script>

<template>
  <a
    ref="ctaEl"
    :href="link.url || undefined"
    target="_blank"
    class="relative block perspective-[200px] perspective-origin-top transform-3d clickable"
    @mouseenter="animate(1)"
    @mouseleave="animate(0)"
  >
    <div :class="[paddingClass, 'text-white border-white backface-hidden']">
      <div class="absolute w-full h-full z-0 left-[0] top-[0] backdrop-blur-[100px] bg-[#676767]/10 border-[1px]"></div>
      <span class="cta-alt-text inline-block glitch-text relative z-1">{{ link.text }}</span>
    </div>
    <div
      class="absolute left-[0] top-full w-full h-full flex items-center justify-center bg-white border-[1px] border-white text-black perspective-origin-bottom backface-hidden"
    >
      {{ link.text }}
    </div>
  </a>
</template>
