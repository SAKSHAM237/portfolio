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
  <section id="work" class="relative py-20 custom-tab:py-28 border-t border-[rgba(var(--theme-accent-rgb),0.08)]">
    <div class="section-shell">
      <div class="mb-12">
        <div class="mono-label mb-4">{{ title }}</div>
        <h2 class="font-display font-medium text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] leading-[1.0] text-[var(--theme-white)] max-w-[16ch]">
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
              <div class="flex items-center gap-3 font-secondary text-[11px] text-[var(--theme-label)] mb-3">
                <span class="bh-atom">{{ project.index }}</span>
                <span class="bh-atom opacity-40">/</span>
                <span class="bh-atom">{{ project.year }}</span>
                <span class="bh-atom px-2 py-0.5 rounded border border-[rgba(var(--theme-accent-rgb),0.14)] bg-black/[0.18] text-[var(--theme-accent-bright)]">
                  {{ project.role }}
                </span>
              </div>
              <h3 class="font-script font-normal [font-synthesis-weight:none] text-[clamp(1.75rem,3vw,2.4rem)] tracking-[-0.03em] leading-[1.05] text-[var(--theme-white)]">
                {{ project.name }}
              </h3>
              <div class="bh-atom font-secondary text-[11px] text-[var(--theme-label)] mt-2">
                {{ project.signal }}
              </div>
            </div>

            <div class="custom-desktop:col-span-6">
              <p class="text-[14.5px] leading-[1.58] text-[var(--theme-body-soft)]">
                {{ project.summary }}
              </p>
              <p v-if="project.scopeNote" class="mt-2 font-secondary text-[11px] leading-[1.45] text-[var(--theme-label)]">
                Note: {{ project.scopeNote }}
              </p>
              <ul class="mt-4 flex flex-wrap gap-1.5">
                <li
                  v-for="tag in project.tags"
                  :key="tag"
                  class="px-2 py-0.5 rounded bg-[rgba(var(--theme-surface-rgb),0.16)] border border-[rgba(var(--theme-accent-rgb),0.09)] font-secondary text-[10.5px] text-[var(--theme-body-soft)]"
                >
                  {{ tag }}
                </li>
              </ul>
            </div>

            <div class="custom-desktop:col-span-2 flex flex-wrap custom-desktop:flex-col items-center custom-desktop:items-end gap-2">
              <a
                :href="project.liveUrl"
                target="_blank"
                rel="noreferrer"
                class="ui-btn ui-btn-primary !py-3 !px-5 !text-[13.5px] custom-desktop:min-w-[140px] w-full custom-tab:w-auto"
              >
                Visit Live
                <span aria-hidden="true">↗</span>
              </a>
              <a
                :href="project.githubUrl"
                target="_blank"
                rel="noreferrer"
                class="ui-btn !py-1.5 !px-2.5 !text-[11px] w-full custom-tab:w-auto"
              >
                GitHub
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      </div>

      <section id="credentials" class="pt-24 mt-16 border-t border-[rgba(var(--theme-accent-rgb),0.08)]">
        <div class="mb-10">
          <div class="mono-label mb-4">{{ credentialsLabel }}</div>
          <h2 class="font-display font-medium text-[clamp(1.9rem,3.2vw,2.6rem)] tracking-[-0.04em] leading-[1.0] text-[var(--theme-white)] max-w-[18ch]">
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
            <div class="font-display text-[20px] font-medium tracking-[-0.03em] leading-[1.15] text-[var(--theme-white)] mb-2 bh-atom">
              {{ item.headline }}
            </div>
            <p class="text-[13.5px] leading-[1.55] text-[var(--theme-muted)]">
              {{ item.detail }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </section>
</template>
