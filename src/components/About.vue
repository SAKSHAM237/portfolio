<script setup>
defineProps({
  about: { type: Object, required: true },
})
</script>

<template>
  <section id="about" class="relative py-20 custom-tab:py-28 border-t border-[rgba(var(--theme-accent-rgb),0.08)]">
    <div class="section-shell">
      <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-10 custom-desktop:gap-12">
        <div class="custom-desktop:col-span-5">
          <div class="mono-label mb-4">{{ about.label }}</div>
          <h2 class="font-display font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[var(--theme-white)] max-w-[14ch]">
            {{ about.heading }}
          </h2>
          <div class="mt-6 space-y-4 text-[15px] leading-[1.6] text-[var(--theme-body-soft)] max-w-[46ch]">
            <p v-for="(p, i) in about.paragraphs" :key="i">{{ p }}</p>
          </div>
        </div>

        <div class="custom-desktop:col-span-7 grid grid-cols-1 custom-tab:grid-cols-2 gap-4">
          <article
            v-for="cap in about.capabilities"
            :key="cap.index"
            class="card-panel p-5 flex flex-col justify-between min-h-[168px]"
          >
            <div class="flex items-center justify-between mb-5">
              <span class="bh-atom font-secondary text-[11px] text-[var(--theme-accent)]">
                {{ cap.index }}
              </span>
              <span class="w-1.5 h-1.5 rounded-full bg-[rgba(var(--theme-accent-rgb),0.72)]"></span>
            </div>
            <div>
              <h3 class="font-display text-[19px] font-medium tracking-[-0.03em] text-[var(--theme-white)] mb-2">
                {{ cap.title }}
              </h3>
              <p class="text-[13px] leading-[1.52] text-[var(--theme-muted)]">
                {{ cap.detail }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
