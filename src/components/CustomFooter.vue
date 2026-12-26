<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { formatIndiaTime } from '../utils/env'

const props = defineProps({
  brand: { type: Object, required: true },
  socials: { type: Array, required: true },
  footer: { type: Object, required: true },
})

const emit = defineEmits(['navigate'])
const indiaTime = ref('')
const copiedEmail = ref('')
let timer = null
let resetTimer = null

async function copyEmail(value) {
  try {
    await navigator.clipboard.writeText(value)
    copiedEmail.value = value
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copiedEmail.value = ''
    }, 2000)
  } catch (err) {
    console.warn('Copy failed', err)
  }
}

onMounted(() => {
  indiaTime.value = formatIndiaTime()
  timer = setInterval(() => {
    indiaTime.value = formatIndiaTime()
  }, 15000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <footer id="contact" class="relative border-t border-[#8ea896]/[0.07] bg-[#060907]/72">
    <div class="section-shell py-20 custom-tab:py-24">
      <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-10 items-end pb-14 border-b border-[#8ea896]/[0.07]">
        <div class="custom-desktop:col-span-8">
          <div class="mono-label mb-4">{{ footer.label }}</div>
          <h2 class="font-[var(--font-display)] font-medium text-[clamp(2.2rem,5.4vw,4.4rem)] tracking-[-0.045em] leading-[0.95] text-[#edf1ed] max-w-[14ch]">
            {{ footer.heading }}
          </h2>
          <p class="mt-5 text-[15px] leading-[1.55] text-[#a6b4aa] max-w-[50ch]">
            {{ footer.note }}
          </p>
        </div>

        <div class="custom-desktop:col-span-4 flex flex-col items-start custom-desktop:items-end gap-3">
          <button
            type="button"
            class="ui-btn ui-btn-primary w-full custom-desktop:w-auto"
            @click="copyEmail(brand.email)"
          >
            <span>{{ copiedEmail === brand.email ? 'Primary Email Copied ✓' : brand.email }}</span>
          </button>
          <button
            v-if="brand.secondaryEmail"
            type="button"
            class="ui-btn w-full custom-desktop:w-auto"
            @click="copyEmail(brand.secondaryEmail)"
          >
            <span>{{ copiedEmail === brand.secondaryEmail ? 'Secondary Email Copied ✓' : brand.secondaryEmail }}</span>
          </button>
          <a :href="`mailto:${brand.email}`" class="ui-btn w-full custom-desktop:w-auto">
            Open Mail App
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div class="pt-8 flex flex-col custom-tab:flex-row custom-tab:items-center justify-between gap-6">
        <div class="flex flex-wrap items-center gap-2">
          <a
            v-for="social in socials"
            :key="social.text"
            :href="social.url"
            target="_blank"
            rel="noreferrer"
            class="ui-btn !py-2 !px-3 !text-[12px]"
          >
            {{ social.text }}
            <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            class="ui-btn !py-2 !px-3 !text-[12px]"
            @click="emit('navigate', '#top')"
          >
            Back to top ↑
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 font-[var(--font-secondary)] text-[11px] text-[#8ea896]">
          <span>{{ brand.location }} · {{ indiaTime }}</span>
          <span>© 2026 {{ brand.name }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>
