<script setup>
defineProps({
  projects: { type: Array, required: true },
  title: { type: String, required: true },
  heading: { type: String, required: true },
  credentials: { type: Array, default: () => [] },
  credentialsLabel: { type: String, default: '04 / Verified Signal' },
  credentialsHeading: { type: String, default: 'Academic record, ratings & credentials.' },
})
</script>

<template>
  <section id="work" class="relative py-20 custom-tab:py-28 border-t border-[#8ea896]/[0.07]">
    <div class="section-shell">
      <div class="mb-12">
        <div class="mono-label mb-4">{{ title }}</div>
        <h2 class="font-[var(--font-display)] font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[#edf1ed] max-w-[16ch]">
          {{ heading }}
        </h2>
      </div>

      <div class="space-y-4">
        <article
          v-for="(project, idx) in projects"
          :key="project.index"
          :class="['card-panel glsl-hover p-6 custom-tab:p-7', `glsl-hover-${idx}`]"
        >
          <div class="grid grid-cols-1 custom-desktop:grid-cols-12 gap-6 items-start">
            <div class="custom-desktop:col-span-4">
              <div class="flex items-center gap-3 font-[var(--font-secondary)] text-[11px] text-[#8ea896] mb-3">
                <span class="bh-atom">{{ project.index }}</span>
                <span class="bh-atom opacity-40">/</span>
                <span class="bh-atom">{{ project.year }}</span>
                <span class="bh-atom px-2 py-0.5 rounded border border-[#8ea896]/[0.12] bg-black/[0.08] text-[#b4cbb9]">
                  {{ project.role }}
                </span>
              </div>
              <h3 class="font-[var(--font-display)] font-medium text-[clamp(1.75rem,3vw,2.4rem)] tracking-[-0.04em] leading-[0.98] text-[#edf1ed]">
                {{ project.name }}
              </h3>
              <div class="bh-atom font-[var(--font-secondary)] text-[11px] text-[#8ea896] mt-2">
                {{ project.signal }}
              </div>
            </div>

            <div class="custom-desktop:col-span-6">
              <p class="text-[14.5px] leading-[1.58] text-[#c7d3ca]">
                {{ project.summary }}
              </p>
              <p v-if="project.scopeNote" class="mt-2 font-[var(--font-secondary)] text-[11px] leading-[1.45] text-[#8ea896]">
                Note: {{ project.scopeNote }}
              </p>
              <ul class="mt-4 flex flex-wrap gap-1.5">
                <li
                  v-for="tag in project.tags"
                  :key="tag"
                  class="px-2 py-0.5 rounded bg-[#142018]/[0.08] border border-[#8ea896]/[0.08] font-[var(--font-secondary)] text-[10.5px] text-[#c8d8cc]"
                >
                  {{ tag }}
                </li>
              </ul>
            </div>

            <div class="custom-desktop:col-span-2 flex custom-desktop:justify-end">
              <a
                :href="project.link.url"
                target="_blank"
                rel="noreferrer"
                class="ui-btn w-full custom-desktop:w-auto"
              >
                {{ project.link.text }}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      </div>

      <section id="credentials" class="pt-24 mt-16 border-t border-[#8ea896]/[0.07]">
        <div class="mb-10">
          <div class="mono-label mb-4">{{ credentialsLabel }}</div>
          <h2 class="font-[var(--font-display)] font-medium text-[clamp(1.9rem,3.2vw,2.6rem)] tracking-[-0.04em] leading-[1.0] text-[#edf1ed] max-w-[18ch]">
            {{ credentialsHeading }}
          </h2>
        </div>

        <div class="grid grid-cols-1 custom-tab:grid-cols-2 gap-4">
          <div
            v-for="item in credentials"
            :key="item.label"
            class="card-panel p-6"
          >
            <div class="mono-label mb-3">{{ item.label }}</div>
            <div class="font-[var(--font-display)] text-[20px] font-medium tracking-[-0.03em] leading-[1.15] text-[#edf1ed] mb-2 bh-atom">
              {{ item.headline }}
            </div>
            <p class="text-[13.5px] leading-[1.55] text-[#a6b4aa]">
              {{ item.detail }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </section>
</template>
