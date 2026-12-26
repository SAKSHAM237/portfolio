<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GLITCH_CHARS, runWithFonts, useGsapContext } from '../utils/env'
import GifEasterEgg from './GifEasterEgg.vue'

defineProps({
  block: { type: Object, required: true },
  hiddenItems: { type: Array, required: true },
})

const textEl = ref(null)
const textMobileEl = ref(null)
const textDefaultEl = ref(null)
const textElTarget = ref(null)
let replayTl = null
let revealTl = null
let tabMedia = null
const ctx = useGsapContext()

function getActiveText() {
  const el = tabMedia?.matches ? textDefaultEl.value : textMobileEl.value
  return Array.from(el.children)
    .map((p) => p.textContent)
    .join('\n')
}

function buildRevealTl() {
  revealTl = gsap.to(textElTarget.value, {
    scrambleText: { text: getActiveText(), chars: GLITCH_CHARS, speed: 0.1 },
    duration: 2.2,
    ease: 'expo.out',
    paused: true,
  })
}

function onBreakpointChange() {
  ctx.add(() => {
    const done = (revealTl?.progress() ?? 0) > 0
    replayTl?.kill()
    revealTl?.kill()
    buildRevealTl()
    if (done) revealTl?.progress(1)
  })
}

function setup() {
  tabMedia = window.matchMedia('(min-aspect-ratio: 6/10) and (min-width: 768px)')
  tabMedia.addEventListener('change', onBreakpointChange)
  buildRevealTl()
  ScrollTrigger.create({
    trigger: textEl.value,
    start: 'top bottom',
    end: 'top bottom-=15%',
    onEnter: () => {
      replayTl?.kill()
      revealTl?.play()
    },
    onLeaveBack: () => {
      replayTl?.kill()
      revealTl?.pause(0)
    },
  })
}

function replay() {
  revealTl?.pause()
  replayTl?.kill()
  replayTl = gsap
    .timeline()
    .to(textElTarget.value, {
      scrambleText: { text: '', chars: GLITCH_CHARS, speed: 0.8 },
      duration: 0.6,
      ease: 'expo.inOut',
    })
    .to(textElTarget.value, {
      keyframes: [
        { textContent: '_' },
        { textContent: '' },
        { textContent: '_' },
        { textContent: '' },
        { textContent: '_' },
        { textContent: '' },
      ],
      duration: 1.2,
      ease: 'none',
    })
    .to(textElTarget.value, {
      scrambleText: { text: getActiveText(), chars: GLITCH_CHARS, speed: 0.1 },
      duration: 2,
      ease: 'expo.out',
    })
}

onMounted(() => {
  runWithFonts(ctx, setup)
})

onUnmounted(() => {
  replayTl?.kill()
  tabMedia?.removeEventListener('change', onBreakpointChange)
})
</script>

<template>
  <section class="flex flex-col justify-between items-end px-(--grid-margin) custom-tab:flex-row custom-tab:items-center">
    <div class="flex text-s justify-between w-full custom-tab:justify-start">
      <button
        type="button"
        aria-label="Replay dossier manifesto"
        class="self-start w-[2.4em] cursor-pointer bh-atom custom-tab:w-[3em]"
        @click="replay"
      >
        <svg class="w-full h-auto" width="48" height="56" viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clip-path="url(#clip0_2117_388)">
            <path d="M47.27 15.5402V53.0749C47.27 54.2907 46.0869 55.2855 44.6337 55.2855H3.36672C1.9062 55.2855 0.730469 54.3055 0.730469 53.0749V2.91072C0.730469 1.7023 1.9135 0.700195 3.36672 0.700195H32.4749L47.27 15.5402Z" stroke="white" stroke-miterlimit="10" />
            <path d="M32.5547 0.737305V14.9731C32.5538 15.0546 32.5689 15.1356 32.5994 15.2111C32.6299 15.2867 32.6751 15.3553 32.7322 15.413C32.7894 15.4706 32.8574 15.5162 32.9323 15.5469C33.0071 15.5777 33.0873 15.593 33.1681 15.592H47.2695" stroke="white" stroke-miterlimit="10" />
            <path d="M15.367 24.6V31.8H19.447V33H14.167V24.6H15.367ZM24.4823 31.788C25.0103 31.788 25.4423 31.356 25.4423 30.828V26.76C25.4423 26.22 25.0223 25.8 24.4823 25.8H23.5223C22.9823 25.8 22.5623 26.232 22.5623 26.76V30.828C22.5623 31.356 22.9943 31.788 23.5223 31.788H24.4823ZM21.3623 30.828V26.76C21.3623 25.56 22.3343 24.6 23.5223 24.6H24.4823C25.6823 24.6 26.6423 25.56 26.6423 26.76V30.828C26.6423 32.016 25.6823 33 24.4823 33H23.5223C22.3343 33 21.3623 32.016 21.3623 30.828ZM30.8377 28.476H33.8377V30.828C33.8377 32.016 32.8777 33 31.6777 33H30.7177C29.5297 33 28.5577 32.016 28.5577 30.828V26.76C28.5577 25.56 29.5297 24.6 30.7177 24.6H31.6777C32.8777 24.6 33.8377 25.56 33.8377 26.76V27.42H32.6377V26.76C32.6377 26.22 32.2177 25.8 31.6777 25.8H30.7177C30.1777 25.8 29.7577 26.232 29.7577 26.76V30.828C29.7577 31.356 30.1897 31.788 30.7177 31.788H31.6777C32.2057 31.788 32.6377 31.356 32.6377 30.828V29.676H30.8377V28.476Z" fill="white" />
          </g>
          <defs>
            <clipPath id="clip0_2117_388"><rect width="48" height="56" fill="white" /></clipPath>
          </defs>
        </svg>
      </button>

      <div class="font-secondary whitespace-pre-wrap relative w-5/6 mb-[7.26em] custom-tab:w-[42.87svw] custom-desktop:w-[25.86svw] custom-tab:ml-[4.66em] custom-desktop:ml-[5.87em] custom-tab:mb-[unset]">
        <div ref="textEl" class="opacity-0 max-w-full overflow-hidden">
          <div ref="textMobileEl" class="custom-tab:hidden">
            <p>{{ block.text_mobile }}</p>
          </div>
          <div ref="textDefaultEl" class="hidden custom-tab:block">
            <p>{{ block.text }}</p>
          </div>
        </div>
        <div ref="textElTarget" class="absolute left-[0] top-[0] w-full glitch-text-inner bh-atom"></div>
      </div>
    </div>

    <GifEasterEgg v-if="hiddenItems.length" class="bh-atom" :items="hiddenItems" />
  </section>
</template>
