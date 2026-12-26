<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { isTouchDevice } from '../utils/env'

const props = defineProps({
  stack: { type: Object, required: true },
  coords: { type: String, required: true },
  mouse: { type: Object, required: true },
})

const dialRef = ref(null)
const needleRef = ref(null)
const sectionEl = ref(null)
let isVisible = false
let io = null

function tick() {
  if (!isVisible || !needleRef.value || isTouchDevice()) return
  const rect = needleRef.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const angle = Math.atan2(props.mouse.value.y - cy, props.mouse.value.x - cx) * (180 / Math.PI) + 90
  gsap.set(needleRef.value, { rotation: angle, transformOrigin: '50% 50%' })
}

watch(() => props.mouse.value, () => {
  if (isVisible) tick()
})

onMounted(() => {
  if (isTouchDevice() || !sectionEl.value) return
  io = new IntersectionObserver(([entry]) => {
    isVisible = !!entry?.isIntersecting
  })
  io.observe(sectionEl.value)
})

onUnmounted(() => {
  io?.disconnect()
})
</script>

<template>
  <section id="stack" ref="sectionEl" class="relative py-20 custom-tab:py-28 border-t border-[#8ea896]/[0.07]">
    <div class="section-shell">
      <div class="flex flex-col custom-desktop:flex-row custom-desktop:items-end justify-between gap-6 mb-12">
        <div>
          <div class="mono-label mb-4">{{ stack.label }}</div>
          <h2 class="font-[var(--font-display)] font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[#edf1ed] max-w-[18ch]">
            {{ stack.heading }}
          </h2>
        </div>

        <div class="flex items-center gap-3.5 shrink-0">
          <div class="text-right font-[var(--font-secondary)] text-[10.5px] leading-[1.35] text-[#8ea896]">
            <span class="bh-atom">GHAZIABAD / NCR · </span>
            <span class="bh-atom">{{ coords }}</span>
          </div>
          <div
            ref="dialRef"
            class="w-12 h-12 rounded-full border border-[#8ea896]/[0.12] bg-black/[0.08] flex items-center justify-center"
            aria-hidden="true"
          >
            <svg ref="needleRef" width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="11" stroke="#8ea896" stroke-opacity="0.35" />
              <line x1="14" y1="3" x2="14" y2="14" stroke="#edf1ed" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="14" cy="14" r="2" fill="#8ea896" />
            </svg>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 custom-tab:grid-cols-2 custom-desktop:grid-cols-4 gap-4">
        <div
          v-for="group in stack.groups"
          :key="group.title"
          class="card-panel p-5 flex flex-col"
        >
          <h3 class="font-[var(--font-secondary)] text-[11px] uppercase tracking-[0.07em] text-[#8ea896] mb-4 pb-3 border-b border-[#8ea896]/[0.08]">
            {{ group.title }}
          </h3>
          <ul class="flex flex-wrap gap-2">
            <li
              v-for="item in group.items"
              :key="item"
              class="px-2.5 py-1 rounded border border-[#8ea896]/[0.10] bg-[#0e1611]/[0.08] text-[12.5px] leading-[1.2] tracking-[-0.01em] text-[#dce5de]"
            >
              {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <div class="card-panel mt-5 p-5 flex flex-col custom-tab:flex-row custom-tab:items-center justify-between gap-4">
        <p class="text-[14px] leading-[1.55] text-[#c2cec5]">
          <span class="bh-atom">{{ stack.salaahNote.text }}</span>
          {{ ' ' }}
          <a
            :href="stack.salaahNote.url"
            target="_blank"
            rel="noreferrer"
            class="text-[#edf1ed] underline underline-offset-4 decoration-[#8ea896]/60 hover:decoration-[#edf1ed] transition-colors"
          >
            {{ stack.salaahNote.linkText }}
          </a>
          {{ ' ' }}
          <span class="bh-atom">{{ stack.salaahNote.suffix }}</span>
        </p>
        <a
          :href="stack.salaahNote.url"
          target="_blank"
          rel="noreferrer"
          class="ui-btn shrink-0"
        >
          salaahcommunity.in
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  </section>
</template>
