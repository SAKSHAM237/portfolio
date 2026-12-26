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
const resumeState = ref('idle')
let timer = null
let resetTimer = null
let resumeTimer = null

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

async function openResume() {
  if (resumeState.value === 'loading') return
  resumeState.value = 'loading'
  if (resumeTimer) clearTimeout(resumeTimer)
  try {
    const res = await fetch('/resume.pdf', { method: 'HEAD', cache: 'no-store' })
    const contentType = res.headers.get('content-type')?.toLowerCase() || ''
    if (!res.ok || contentType.includes('text/html')) {
      throw new Error('Resume PDF unavailable')
    }
    const link = document.createElement('a')
    link.href = '/resume.pdf'
    link.download = 'Saksham_Sharma_Resume.pdf'
    document.body.appendChild(link)
    link.click()
    link.remove()
    resumeState.value = 'idle'
  } catch {
    resumeState.value = 'error'
    resumeTimer = setTimeout(() => {
      resumeState.value = 'idle'
    }, 2500)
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
  if (resumeTimer) clearTimeout(resumeTimer)
})
</script>

<template>
  <footer id="contact" class="relative border-t border-[rgba(var(--theme-accent-rgb),0.08)] bg-black/85">
    <div class="section-shell py-20 custom-tab:py-24">
      <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-10 items-end pb-14 border-b border-[rgba(var(--theme-accent-rgb),0.08)]">
        <div class="custom-desktop:col-span-8">
          <div class="mono-label mb-4">{{ footer.label }}</div>
          <h2 class="font-display font-medium text-[clamp(2.2rem,5.4vw,4.4rem)] tracking-[-0.045em] leading-[0.95] text-[var(--theme-white)] max-w-[14ch]">
            {{ footer.heading }}
          </h2>
          <p class="mt-5 text-[15px] leading-[1.55] text-[var(--theme-muted)] max-w-[50ch]">
            {{ footer.note }}
          </p>
        </div>

        <div class="custom-desktop:col-span-4 flex flex-col items-start custom-desktop:items-end gap-3">
          <button
            type="button"
            class="ui-btn ui-btn-primary w-full custom-desktop:w-auto"
            @click="copyEmail(brand.email)"
          >
            <span>{{ copiedEmail === brand.email ? 'Email Copied ✓' : brand.email }}</span>
          </button>
          <button
            type="button"
            class="ui-btn w-full custom-desktop:w-auto"
            :disabled="resumeState === 'loading'"
            @click="openResume"
          >
            <span>
              {{
                resumeState === 'loading'
                  ? 'Loading Resume…'
                  : resumeState === 'error'
                    ? "Can't load"
                    : 'Resume PDF'
              }}
            </span>
          </button>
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

        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 font-secondary text-[11px] text-[var(--theme-accent)]">
          <span>{{ brand.location }} · {{ indiaTime }}</span>
          <span>© 2026 {{ brand.name }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>
