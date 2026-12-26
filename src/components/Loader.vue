<script setup>
import { onMounted, ref } from 'vue'
import gsap from 'gsap'
import { useGsapContext } from '../utils/env'

const emit = defineEmits(['endLoader', 'loaderStartEnding'])

const ctx = useGsapContext()
const ctn = ref(null)
const percent = ref(0)
const bar = ref(null)
const wordmark = ref(null)

onMounted(() => {
  ctx.add(() => {
    const tl = gsap.timeline({
      onComplete: () => emit('endLoader'),
    })
    tl.to(percent, {
      value: 100,
      duration: 1.05,
      ease: 'power2.inOut',
      modifiers: { value: (v) => Math.round(v) },
    })
      .to(bar.value, { scaleX: 1, duration: 1.05, ease: 'power2.inOut' }, '<')
      .fromTo(
        wordmark.value,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
        0.05,
      )
      .call(() => emit('loaderStartEnding'))
      .to(ctn.value, { opacity: 0, duration: 0.42, ease: 'power2.out' })
  })
})
</script>

<template>
  <div
    ref="ctn"
    class="loader fixed inset-0 z-100000 flex flex-col justify-between p-[var(--grid-margin)] bg-[#060907] text-[#edf1ed]"
  >
    <div class="mono-label flex justify-between items-center">
      <span>Portfolio / 2026</span>
      <span>rₛ = 2GM / c²</span>
    </div>

    <div ref="wordmark" class="my-auto">
      <div class="font-[var(--font-display)] text-[clamp(2.4rem,9vw,6.8rem)] font-medium tracking-[-0.045em] leading-[0.92]">
        SAKSHAM
      </div>
      <div class="mono-label mt-3">Initializing interface</div>
    </div>

    <div>
      <div class="flex justify-between items-end mb-2 font-[var(--font-secondary)] text-xs text-[#8ea896]">
        <span>Loading</span>
        <span>{{ percent }}%</span>
      </div>
      <div class="h-[2px] w-full bg-[#8ea896]/20 overflow-hidden">
        <div ref="bar" class="h-full w-full bg-[#edf1ed] origin-left scale-x-0"></div>
      </div>
    </div>
  </div>
</template>
