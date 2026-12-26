<script setup>
import { onMounted, ref } from 'vue'
import gsap from 'gsap'
import { createFlipSplit, isTouchDevice, runWithFonts, useGsapContext } from '../utils/env'

defineProps({
  link: { type: Object, required: true },
})

const textEl = ref(null)
const svgEl = ref(null)
const pathHover = ref(null)
let hoverTl = null
const ctx = useGsapContext()

function setup() {
  hoverTl = gsap
    .timeline({ paused: true, defaults: { duration: 0.5, ease: 'none' } })
    .fromTo(svgEl.value, { rotate: 45 }, { rotate: 0, yPercent: 15 })
    .from(pathHover.value, { drawSVG: '0% 62.75%' })

  let original
  let clone
  if (textEl.value.textContent) {
    ;({ original, clone } = createFlipSplit(textEl.value))
  } else {
    original = document.createElement('div')
    clone = document.createElement('div')
    original.classList.add('original-child', 'glitch-text')
    clone.classList.add('injected-child')
    textEl.value.appendChild(original)
    textEl.value.appendChild(clone)
  }

  hoverTl
    .to(original, { yPercent: -110, stagger: 0.1, duration: 1 }, 0)
    .fromTo(clone, { yPercent: 10 }, { yPercent: -100, stagger: 0.1, duration: 1 }, '<')
}

function animate(target) {
  if (!isTouchDevice() && hoverTl) hoverTl.tweenTo(target, { ease: 'expo.out' })
}

onMounted(() => {
  runWithFonts(ctx, setup)
})
</script>

<template>
  <a
    class="clickable"
    target="_blank"
    :href="link.url || undefined"
    @mouseenter="animate('end')"
    @mouseleave="animate(0)"
  >
    <div class="flex items-start leading-[0.9] pointer-events-none">
      <div ref="textEl" class="cta-text link-ctn">{{ link.text }}</div>
      <div>
        <svg
          ref="svgEl"
          class="w-[0.71em] h-auto ml-[0.35em]"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 17.26 17.05"
        >
          <polyline
            points="3.75 7.82 10.16 1.41 16.55 7.81"
            style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px"
          />
          <polyline
            ref="pathHover"
            points="10.16 1.41 10.16 16.05 0 16.05"
            style="fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px"
          />
        </svg>
      </div>
    </div>
  </a>
</template>
