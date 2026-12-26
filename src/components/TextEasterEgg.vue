<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { GLITCH_CHARS, isTouchDevice, useGsapContext } from '../utils/env'

const props = defineProps({
  text: { type: String, required: true },
  elToMove: { type: String, default: '' },
})

const textBox = ref(null)
const pictoCtn = ref(null)
let openTl = null
let scrambleTl = null
let hoverTl = null
const isOpen = ref(false)
const ctx = useGsapContext()
let cachedWidth = -1
let observer = null

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    openTl?.tweenTo('end', { ease: 'expo.out' })
    scrambleTl?.tweenTo('end')
  } else {
    openTl?.tweenTo(0, {
      ease: 'expo.out',
      onComplete: () => scrambleTl?.seek(0),
    })
  }
}

function buildOpenTl() {
  openTl = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 1 } }).fromTo(
    textBox.value,
    { x: cachedWidth, clipPath: 'inset(0% 100% 0% 0%)' },
    { x: 0, clipPath: 'inset(0% 0% 0% 0%)' },
  )
  if (props.elToMove) {
    openTl.from(props.elToMove, { x: cachedWidth }, '<')
  }
  openTl.addLabel('end')
}

function syncWidth() {
  const w = textBox.value?.clientWidth ?? 0
  if (w !== cachedWidth) {
    cachedWidth = w
    if (openTl) {
      gsap.killTweensOf(openTl)
      openTl.revert()
    }
    ctx.add(buildOpenTl)
    openTl?.progress(isOpen.value ? 1 : 0)
  }
}

function buildScrambleTl() {
  const p = textBox.value.children[0].children[0]
  const content = p.textContent
  scrambleTl = gsap
    .timeline({ paused: true, defaults: { ease: 'none', duration: 1 } })
    .fromTo(
      p,
      { scrambleText: { text: '' } },
      { scrambleText: { text: content, chars: GLITCH_CHARS, speed: 0.2 }, duration: 0.8, ease: 'expo.out' },
      '<+=0.1',
    )
    .addLabel('end')
}

function buildHoverTl() {
  const paths = gsap.utils.toArray('path', pictoCtn.value)
  hoverTl = gsap
    .timeline({ paused: true, repeat: -1, defaults: { duration: 1, ease: 'none' } })
    .to(pictoCtn.value, { backgroundColor: 'white' })
    .to(paths, { fill: 'black' }, '<')
    .addLabel('end')
}

function hover(target) {
  if (!isTouchDevice() && hoverTl) hoverTl.tweenTo(target, { ease: 'expo.out' })
}

onMounted(() => {
  ctx.add(() => {
    buildScrambleTl()
    buildHoverTl()
  })
  syncWidth()
  observer = new ResizeObserver(syncWidth)
  observer.observe(textBox.value)
})

onUnmounted(() => {
  observer?.disconnect()
})
</script>

<template>
  <div class="flex overflow-hidden">
    <div ref="textBox" class="text-xxs w-[15.33em] pointer-events-none">
      <div class="h-full w-[15.33em] flex items-center justify-center border border-r-0">
        <p class="w-[12.33em]">{{ text }}</p>
      </div>
    </div>
    <button
      ref="pictoCtn"
      type="button"
      aria-label="Show hidden message"
      :aria-expanded="isOpen"
      class="w-[13.21svw] aspect-square flex items-center border cursor-pointer clickable custom-tab:w-[5.17svw] custom-desktop:w-[3svw]"
      @click="toggle"
      @mouseenter="hover('end')"
      @mouseleave="hover(0)"
    >
      <span class="block px-[15%] pointer-events-none">
        <svg class="w-full h-auto" width="48" height="34" viewBox="0 0 48 34" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M42.0331 10.7839V6.12518C42.0331 6.06662 42.0214 6.00863 41.9987 5.95459C41.9759 5.90055 41.9426 5.85153 41.9006 5.81038C41.8587 5.76923 41.8089 5.73678 41.7542 5.71488C41.6995 5.69298 41.641 5.68208 41.582 5.68282H18.597C18.516 5.68242 18.4366 5.66036 18.3672 5.61898C18.2977 5.5776 18.2408 5.51841 18.2023 5.44763L15.4786 0.508913C15.4389 0.439564 15.3816 0.381823 15.3123 0.341516C15.243 0.30121 15.1642 0.279761 15.0839 0.279332H0.732371C0.673396 0.278591 0.614843 0.289474 0.560142 0.311373C0.50544 0.333271 0.455658 0.365745 0.413692 0.406896C0.371725 0.448047 0.338408 0.497066 0.315668 0.551104C0.292929 0.605141 0.281245 0.663113 0.28125 0.721678V33.7138H9.64214"
            stroke="white"
            stroke-miterlimit="10"
          />
          <path
            d="M42.1636 33.2103L47.7012 11.6131C47.727 11.5131 47.7294 11.4087 47.7083 11.3076C47.6872 11.2066 47.6432 11.1117 47.5796 11.0301C47.5159 10.9486 47.4343 10.8825 47.3411 10.837C47.2478 10.7915 47.1454 10.7678 47.0414 10.7676H6.69371C6.54265 10.7688 6.39618 10.8194 6.27694 10.9115C6.15769 11.0036 6.07229 11.1321 6.03391 11.2771L0.501954 32.8911C0.476036 32.9908 0.473535 33.095 0.494623 33.1958C0.515712 33.2966 0.559833 33.3912 0.623589 33.4724C0.687345 33.5535 0.769042 33.6191 0.862349 33.6639C0.955655 33.7088 1.05809 33.7317 1.16175 33.731H41.5038C41.6567 33.7301 41.8047 33.6783 41.9244 33.5839C42.044 33.4895 42.1283 33.3579 42.1636 33.2103Z"
            stroke="white"
            stroke-miterlimit="10"
          />
        </svg>
      </span>
    </button>
  </div>
</template>
