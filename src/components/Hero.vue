<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { formatIndiaTime, useGsapContext } from '../utils/env'

const props = defineProps({
  brand: { type: Object, required: true },
  hero: { type: Object, required: true },
  pageIsReady: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate', 'introReady'])

const rootEl = ref(null)
const indiaTime = ref('')
let timer = null
let introTl = null
const ctx = useGsapContext()

watch(
  () => props.pageIsReady,
  (ready) => {
    if (ready) introTl?.play()
  },
)

onMounted(() => {
  indiaTime.value = formatIndiaTime()
  timer = setInterval(() => {
    indiaTime.value = formatIndiaTime()
  }, 15000)

  ctx.add(() => {
    introTl = gsap.timeline({ paused: true })
    introTl.from(
      rootEl.value.querySelectorAll('.hero-reveal'),
      { y: 20, opacity: 0, duration: 0.68, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.04,
    )
    emit('introReady')
    if (props.pageIsReady) introTl.play()
  })
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <section
    id="top"
    ref="rootEl"
    class="relative min-h-svh flex flex-col justify-center pt-[96px] pb-[64px]"
  >
    <div class="section-shell">
      <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-10 custom-desktop:gap-12 items-center">
        <div class="custom-desktop:col-span-8">
          <div class="hero-reveal flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
            <span class="bh-atom inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#8ea896]/[0.12] bg-[#0c120e]/65 font-[var(--font-secondary)] text-[11px] text-[#b4cbb9]">
              <span class="w-1.5 h-1.5 rounded-full bg-[#8ea896]"></span>
              {{ brand.status }}
            </span>
            <span class="bh-atom font-[var(--font-secondary)] text-[11px] text-[#8ea896]">
              {{ brand.location }} · {{ indiaTime }}
            </span>
          </div>

          <h1
            class="hero-reveal font-[var(--font-display)] font-medium text-[clamp(3.3rem,10.2vw,7.6rem)] leading-[0.89] tracking-[-0.048em] text-[#edf1ed]"
          >
            <span class="block bh-atom">{{ hero.titleLine1 }}</span>
            <span class="block bh-atom text-[#8ea896]">{{ hero.titleLine2 }}</span>
          </h1>

          <p class="hero-reveal mt-6 max-w-[54ch] text-[clamp(1rem,1.4vw,1.18rem)] leading-[1.48] tracking-[-0.015em] text-[#c7d3ca]">
            {{ hero.summary }}
          </p>

          <div class="hero-reveal mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              class="ui-btn ui-btn-primary"
              @click.prevent="emit('navigate', '#work')"
            >
              View Work
              <span aria-hidden="true">↓</span>
            </a>
            <a
              href="https://github.com/SAKSHAM237"
              target="_blank"
              rel="noreferrer"
              class="ui-btn"
            >
              GitHub
              <span aria-hidden="true">↗</span>
            </a>
            <a :href="`mailto:${brand.email}`" class="ui-btn">
              {{ brand.email }}
            </a>
          </div>
        </div>

        <div class="hero-reveal custom-desktop:col-span-4 flex justify-start custom-desktop:justify-end">
          <div class="card-panel p-6 w-full max-w-[330px] flex flex-col items-center text-center">
            <svg
              viewBox="0 0 240 240"
              class="w-[184px] h-[184px] text-[#edf1ed]"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="120" cy="120" r="102" stroke="#8ea896" stroke-opacity="0.28" stroke-dasharray="3 5" />
              <circle cx="120" cy="120" r="76" stroke="#8ea896" stroke-opacity="0.48" />
              <ellipse cx="120" cy="120" rx="98" ry="30" stroke="#edf1ed" stroke-opacity="0.78" stroke-width="1.2" transform="rotate(-22 120 120)" />
              <ellipse cx="120" cy="120" rx="68" ry="18" stroke="#8ea896" stroke-opacity="0.65" stroke-width="1" transform="rotate(34 120 120)" />
              <line x1="120" y1="12" x2="120" y2="228" stroke="#8ea896" stroke-opacity="0.16" />
              <line x1="12" y1="120" x2="228" y2="120" stroke="#8ea896" stroke-opacity="0.16" />
              <circle cx="120" cy="120" r="24" fill="#060907" stroke="#edf1ed" stroke-width="1.5" />
              <circle cx="187" cy="92" r="3.5" fill="#b4cbb9" />
              <circle cx="67" cy="156" r="2.5" fill="#8ea896" />
              <text x="120" y="218" text-anchor="middle" fill="#8ea896" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2">
                rₛ = 2GM / c²
              </text>
            </svg>
            <div class="w-full pt-4 mt-4 border-t border-[#8ea896]/[0.08] flex justify-between font-[var(--font-secondary)] text-[10.5px] text-[#a6b4aa] uppercase tracking-[0.06em]">
              <span class="bh-atom">Python · React · C++</span>
              <span class="bh-atom">AI Workflows</span>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-reveal mt-12 pt-6 border-t border-[#8ea896]/[0.08] grid grid-cols-2 custom-tab:grid-cols-4 gap-6">
        <div v-for="metric in hero.metrics" :key="metric.value" class="flex flex-col gap-1">
          <div class="bh-atom font-[var(--font-display)] text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.035em] text-[#edf1ed] leading-none">
            {{ metric.value }}
          </div>
          <div class="bh-atom font-[var(--font-secondary)] text-[11px] leading-[1.2] text-[#8ea896] whitespace-pre-line max-w-[14ch]">
            {{ metric.label }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
