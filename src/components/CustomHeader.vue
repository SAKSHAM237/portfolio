<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  brand: { type: Object, required: true },
  nav: { type: Array, required: true },
  lenis: { type: Object, default: null },
  mode: { type: Number, default: 0 },
})

const emit = defineEmits(['switchMode', 'navigate'])
const scrollPercent = ref(0)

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

function go(href) {
  emit('navigate', href)
}
</script>

<template>
  <header
    id="main-header"
    class="fixed top-0 left-0 right-0 z-[9600] border-b border-[#8ea896]/[0.07] bg-[#070b08]/88 backdrop-blur-md no-bh"
    :data-mode="mode"
  >
    <div
      class="absolute top-0 left-0 h-[2px] bg-[#8ea896] transition-[width] duration-75"
      :style="{ width: `${scrollPercent}%` }"
    ></div>

    <div class="section-shell h-[60px] flex items-center justify-between gap-4">
      <a
        href="#top"
        class="inline-flex items-center gap-2.5 text-[#edf1ed] hover:text-[#b4cbb9] transition-colors shrink-0"
        @click.prevent="go('#top')"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.35" stroke-opacity="0.85" />
          <ellipse cx="12" cy="12" rx="10.25" ry="3.75" stroke="#8ea896" stroke-width="1.1" transform="rotate(-24 12 12)" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
        <span class="font-[var(--font-display)] text-[14px] font-semibold tracking-[-0.02em]">
          {{ brand.short }}
        </span>
      </a>

      <nav aria-label="Primary navigation" class="hidden custom-tab:flex items-center gap-1">
        <a
          v-for="item in nav"
          :key="item.href"
          :href="item.href"
          class="px-3 py-1.5 rounded-md text-[12.5px] font-medium tracking-[-0.01em] text-[#b4cbb9]/85 hover:text-[#edf1ed] hover:bg-[#8ea896]/12 transition-colors"
          @click.prevent="go(item.href)"
        >
          {{ item.label }}
        </a>
      </nav>

      <div class="flex items-center gap-2.5 shrink-0">
        <span class="hidden custom-desktop:inline-block font-[var(--font-secondary)] text-[11px] text-[#8ea896]">
          {{ scrollPercent }}%
        </span>
        <button
          type="button"
          class="hidden custom-touchable:inline-flex items-center justify-center px-2.5 py-1.5 rounded-md border border-[#8ea896]/[0.14] text-[11px] font-[var(--font-secondary)] text-[#edf1ed] bg-[#0c120e]/80"
          aria-label="Toggle canvas tone"
          @click="emit('switchMode')"
        >
          {{ mode === 0 ? 'Dark' : 'Deep' }}
        </button>
        <a :href="`mailto:${brand.email}`" class="ui-btn !py-2 !px-3.5 !text-[12px]">
          Contact
        </a>
      </div>
    </div>
  </header>
</template>
