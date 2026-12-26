<script setup>
defineProps({
  about: { type: Object, required: true },
})
</script>

<template>
  <section id="about" class="relative py-20 custom-tab:py-28 border-t border-[#8ea896]/[0.07]">
    <div class="section-shell">
      <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-10 custom-desktop:gap-12">
        <div class="custom-desktop:col-span-5">
          <div class="mono-label mb-4">{{ about.label }}</div>
          <h2 class="font-[var(--font-display)] font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[#edf1ed] max-w-[14ch]">
            {{ about.heading }}
          </h2>
          <div class="mt-6 space-y-4 text-[15px] leading-[1.6] text-[#c2cec5] max-w-[46ch]">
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
              <span class="bh-atom font-[var(--font-secondary)] text-[11px] text-[#8ea896]">
                {{ cap.index }}
              </span>
              <span class="w-1.5 h-1.5 rounded-full bg-[#8ea896]/70"></span>
            </div>
            <div>
              <h3 class="font-[var(--font-display)] text-[19px] font-medium tracking-[-0.03em] text-[#edf1ed] mb-2">
                {{ cap.title }}
              </h3>
              <p class="text-[13px] leading-[1.52] text-[#a6b4aa]">
                {{ cap.detail }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
