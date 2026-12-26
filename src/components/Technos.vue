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
  <section id="stack" ref="sectionEl" class="relative py-20 custom-tab:py-28 border-t border-[rgba(var(--theme-accent-rgb),0.08)]">
    <div class="section-shell">
      <div class="flex flex-col custom-desktop:flex-row custom-desktop:items-end justify-between gap-6 mb-12">
        <div>
          <div class="mono-label mb-4">{{ stack.label }}</div>
          <h2 class="font-display font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[var(--theme-white)] max-w-[18ch]">
            {{ stack.heading }}
          </h2>
        </div>

        <div class="flex items-center gap-3.5 shrink-0">
          <div class="text-right font-secondary text-[10.5px] leading-[1.35] text-[var(--theme-accent)]">
            <span class="bh-atom">GHAZIABAD / NCR · </span>
            <span class="bh-atom">{{ coords }}</span>
          </div>
          <div
            ref="dialRef"
            class="w-12 h-12 rounded-full border border-[rgba(var(--theme-accent-rgb),0.14)] bg-black/[0.18] flex items-center justify-center"
            aria-hidden="true"
          >
            <svg ref="needleRef" width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="11" stroke="var(--theme-accent)" stroke-opacity="0.35" />
              <line x1="14" y1="3" x2="14" y2="14" stroke="var(--theme-white)" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="14" cy="14" r="2" fill="var(--theme-accent)" />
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
          <h3 class="font-secondary text-[11.5px] font-medium tracking-[0.02em] text-[var(--theme-accent)] mb-4 pb-3 border-b border-[rgba(var(--theme-accent-rgb),0.08)]">
            {{ group.title }}
          </h3>
          <ul class="flex flex-wrap gap-2">
            <li
              v-for="item in group.items"
              :key="item"
              class="px-2.5 py-1 rounded border border-[rgba(var(--theme-accent-rgb),0.11)] bg-[rgba(var(--theme-surface-rgb),0.16)] text-[12.5px] leading-[1.2] tracking-[-0.01em] text-[var(--theme-body-soft)]"
            >
              {{ item }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
