<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { formatIndiaTime, prefersReducedMotion, useGsapContext } from '../utils/env'

const props = defineProps({
  brand: { type: Object, required: true },
  hero: { type: Object, required: true },
})

const emit = defineEmits(['navigate'])

const rootEl = ref(null)
const indiaTime = ref('')
let timer = null
const ctx = useGsapContext()

onMounted(() => {
  indiaTime.value = formatIndiaTime()
  timer = setInterval(() => {
    indiaTime.value = formatIndiaTime()
  }, 15000)

  if (!prefersReducedMotion()) {
    ctx.add(() => {
      gsap.from(rootEl.value.querySelectorAll('.hero-reveal'), {
        y: 20,
        opacity: 0,
        duration: 0.68,
        stagger: 0.06,
        delay: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    })
  }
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
            <span class="bh-atom inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[rgba(var(--theme-accent-rgb),0.14)] bg-black/[0.18] font-secondary text-[11px] text-[var(--theme-accent-bright)]">
              <span class="w-1.5 h-1.5 rounded-full bg-[var(--theme-accent)]"></span>
              {{ brand.status }}
            </span>
            <span class="bh-atom font-secondary text-[11px] text-[var(--theme-label)]">
              {{ brand.location }} · {{ indiaTime }}
            </span>
          </div>

          <h1
            class="hero-reveal font-script font-normal uppercase [font-synthesis-weight:none] text-[clamp(3.1rem,8.8vw,6.8rem)] leading-[1.14] tracking-[0.025em] text-[var(--theme-white)]"
          >
            <span class="block bh-atom">{{ hero.titleLine1 }}</span>
            <span class="block bh-atom text-[var(--theme-accent)]">{{ hero.titleLine2 }}</span>
          </h1>

          <p class="hero-reveal mt-6 max-w-[54ch] text-[clamp(1rem,1.4vw,1.18rem)] leading-[1.48] tracking-[-0.015em] text-[var(--theme-body-soft)]">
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
              class="w-[184px] h-[184px] text-[var(--theme-white)]"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="120" cy="120" r="102" stroke="var(--theme-accent)" stroke-opacity="0.28" stroke-dasharray="3 5" />
              <circle cx="120" cy="120" r="76" stroke="var(--theme-accent)" stroke-opacity="0.48" />
              <ellipse cx="120" cy="120" rx="98" ry="30" stroke="var(--theme-white)" stroke-opacity="0.78" stroke-width="1.2" transform="rotate(-22 120 120)" />
              <ellipse cx="120" cy="120" rx="68" ry="18" stroke="var(--theme-accent)" stroke-opacity="0.65" stroke-width="1" transform="rotate(34 120 120)" />
              <line x1="120" y1="12" x2="120" y2="228" stroke="var(--theme-accent)" stroke-opacity="0.16" />
              <line x1="12" y1="120" x2="228" y2="120" stroke="var(--theme-accent)" stroke-opacity="0.16" />
              <circle cx="120" cy="120" r="24" fill="var(--theme-surface)" stroke="var(--theme-white)" stroke-width="1.5" />
              <circle cx="187" cy="92" r="3.5" fill="var(--theme-accent-bright)" />
              <circle cx="67" cy="156" r="2.5" fill="var(--theme-accent)" />
              <text x="120" y="218" text-anchor="middle" fill="var(--theme-accent)" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2">
                rₛ = 2GM / c²
              </text>
            </svg>
            <div class="w-full pt-4 mt-4 border-t border-[rgba(var(--theme-accent-rgb),0.08)] flex justify-between font-secondary text-[10.5px] text-[var(--theme-muted)] uppercase tracking-[0.06em]">
              <span class="bh-atom">Python · React · C++</span>
              <span class="bh-atom">AI Workflows</span>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-reveal mt-12 pt-6 border-t border-[rgba(var(--theme-accent-rgb),0.08)] grid grid-cols-2 custom-tab:grid-cols-4 gap-6">
        <div v-for="metric in hero.metrics" :key="metric.value" class="flex flex-col gap-1">
          <div class="bh-atom font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.035em] text-[var(--theme-white)] leading-none">
            {{ metric.value }}
          </div>
          <div class="bh-atom font-secondary text-[11px] leading-[1.2] text-[var(--theme-label)] whitespace-pre-line max-w-[14ch]">
            {{ metric.label }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
