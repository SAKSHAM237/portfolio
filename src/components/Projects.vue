<script setup>
import { onMounted, ref } from 'vue'
import gsap from 'gsap'
import { createFlipSplit, isTouchDevice, runWithFonts, useGsapContext } from '../utils/env'

defineProps({
  projects: { type: Array, required: true },
  title: { type: String, required: true },
  credentials: { type: Array, default: () => [] },
  credentialsTitle: { type: String, default: 'Verified signal' },
})

const projectItems = ref([])
const links = ref([])
const titles = ref([])
const svgEls = ref([])
const ctaTexts = ref([])
const pathsHover = ref([])
const ctaTls = []
const titleTls = []
const ctx = useGsapContext()

function setupReveals() {
  projectItems.value.forEach((el) => {
    if (!el) return
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 100 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        yPercent: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top-=100% bottom',
          end: 'top-=100% bottom',
          toggleActions: 'none play none reset',
        },
      },
    )
  })
}

function buildCtaTl(pathEl, svgEl, textEl) {
  const { original, clone } = createFlipSplit(textEl)
  return gsap
    .timeline({ paused: true, defaults: { duration: 0.5, ease: 'none' } })
    .fromTo(svgEl, { rotate: 45 }, { rotate: 0, yPercent: 15 })
    .from(pathEl, { drawSVG: '0% 62.75%' })
    .to(original, { yPercent: -110, stagger: 0.1, duration: 1 }, 0)
    .fromTo(clone, { yPercent: 10 }, { yPercent: -100, stagger: 0.1, duration: 1 }, '<')
}

function buildTitleTl(titleEl, linkEl) {
  const { original, clone } = createFlipSplit(titleEl, {
    type: 'lines, chars',
    glitch: false,
    container: linkEl,
  })
  return gsap
    .timeline({ paused: true, defaults: { duration: 0.8, ease: 'none' } })
    .to(original.children, { yPercent: -110, stagger: 0.06 }, '<')
    .fromTo(clone.children, { yPercent: 10 }, { yPercent: -100, stagger: 0.06 }, '<')
    .addLabel('end')
}

function setupHovers() {
  links.value.forEach((linkEl, idx) => {
    if (!linkEl) return
    ctaTls.push(buildCtaTl(pathsHover.value[idx], svgEls.value[idx], ctaTexts.value[idx]))
    titleTls.push(buildTitleTl(titles.value[idx], linkEl))
  })
}

function tween(tl, target, opts = { ease: 'expo.out' }) {
  if (tl && !isTouchDevice()) tl.tweenTo(target, opts)
}

onMounted(() => {
  runWithFonts(ctx, () => {
    setupReveals()
    setupHovers()
  })
})
</script>

<template>
  <section class="pt-[14.92svh] custom-tab:pt-[22.22svh]">
    <div class="flex font-secondary text-s px-(--grid-margin)">
      <div class="w-4/12 text-xs mb-[1.33em] custom-tab:mb-[1em] custom-tab:w-35/120 custom-desktop:w-4/12">
        <div class="glitch-text bh-atom">
          <h2>{{ title }}</h2>
        </div>
      </div>
      <div class="hidden w-25/120 glitch-text bh-atom custom-tab:block custom-desktop:w-2/12">Role &amp; Scope</div>
      <div class="hidden w-25/120 glitch-text bh-atom custom-tab:block custom-desktop:w-2/12">Stack</div>
      <div class="hidden w-25/120 glitch-text bh-atom custom-tab:block custom-desktop:w-2/12">Signal</div>
    </div>

    <div>
      <div
        v-for="(project, idx) in projects"
        :key="idx"
        :ref="(el) => (projectItems[idx] = el)"
        :class="['px-(--grid-margin) text-m glsl-hover', `glsl-hover-${idx} last:[&>div]:border-b`]"
        @mouseenter="tween(titleTls[idx], 'end', { ease: 'power3.out', duration: 1 })"
        @mouseleave="tween(titleTls[idx], 0, { ease: 'power3.out', duration: 1 })"
      >
        <div class="py-[1em] flex items-center gap-x-[1em] border-[#8ea896]/40 border-t custom-tab:py-[0.8em]">
          <div class="text-m custom-tab:text-(length:--text-ml) custom-desktop:text-l custom-tab:w-35/120 custom-desktop:w-4/12 pr-[1em]">
            <div class="flex items-baseline flex-wrap gap-x-[0.35em]">
              <a
                :ref="(el) => (links[idx] = el)"
                style="clip-path: inset(-10% 0% 0% 0%)"
                class="inline-block relative bh-atom"
                :href="project.link.url"
                target="_blank"
                rel="noreferrer"
              >
                <h3 :ref="(el) => (titles[idx] = el)">{{ project.name }}</h3>
              </a>
              <span class="font-secondary text-xxs glitch-text bh-atom text-algae">./{{ project.year }}</span>
            </div>
            <p v-if="project.scope" class="font-secondary text-xxs leading-[1.35] opacity-75 mt-[0.55em] normal-case">
              {{ project.scope }}
            </p>
          </div>
          <div class="hidden w-25/120 font-secondary text-xs leading-[1.35] bh-atom custom-tab:block custom-desktop:w-2/12">{{ project.role }}</div>
          <div class="hidden w-25/120 font-secondary text-xs leading-[1.35] bh-atom custom-tab:block custom-desktop:w-2/12">{{ project.stack }}</div>
          <div class="hidden w-25/120 font-secondary text-xs leading-[1.35] text-algae bh-atom custom-tab:block custom-desktop:w-2/12">{{ project.signal }}</div>
          <div class="flex-1 flex justify-end text-xs font-secondary shrink-0">
            <a
              class="bh-atom"
              :href="project.link.url"
              target="_blank"
              rel="noreferrer"
              @mouseenter="tween(ctaTls[idx], 'end')"
              @mouseleave="tween(ctaTls[idx], 0)"
            >
              <div class="flex pointer-events-none">
                <div :ref="(el) => (ctaTexts[idx] = el)" class="relative overflow-hidden">
                  {{ project.link.text }}
                </div>
                <div class="w-[0.7em] ml-[0.5em]">
                  <svg
                    :ref="(el) => (svgEls[idx] = el)"
                    class="w-full h-auto"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 17.26 17.05"
                  >
                    <polyline
                      points="3.75 7.82 10.16 1.41 16.55 7.81"
                      style="fill: none; stroke: #eef2ee; stroke-miterlimit: 10; stroke-width: 2px"
                    />
                    <polyline
                      :ref="(el) => (pathsHover[idx] = el)"
                      points="10.16 1.41 10.16 16.05 0 16.05"
                      style="fill: none; stroke: #eef2ee; stroke-miterlimit: 10; stroke-width: 2px"
                    />
                  </svg>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>

    <div v-if="credentials.length" class="pt-[12svh] px-(--grid-margin) font-secondary">
      <div class="text-xs text-algae glitch-text bh-atom mb-[1.2em]">
        <h2>{{ credentialsTitle }}</h2>
      </div>
      <div class="grid grid-cols-1 custom-tab:grid-cols-2 border-t border-[#8ea896]/40">
        <div
          v-for="(item, idx) in credentials"
          :key="idx"
          class="py-[1.4em] pr-[1.5em] border-b border-[#8ea896]/40 custom-tab:odd:border-r custom-tab:even:pl-[1.5em] bh-atom"
        >
          <div class="text-xxs text-algae mb-[0.45em]">{{ item.label }}</div>
          <div class="text-s font-[600] leading-[1.3] mb-[0.45em]">{{ item.headline }}</div>
          <div class="text-xxs leading-[1.45] opacity-75 normal-case">{{ item.detail }}</div>
        </div>
      </div>
    </div>
  </section>
</template>
