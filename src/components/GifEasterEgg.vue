<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import gsap from 'gsap'
import { GLITCH_CHARS, isTouchDevice, triggerShockwave, useGsapContext } from '../utils/env'

const props = defineProps({
  items: { type: Array, required: true },
})

const imgCtn = ref(null)
const pictoCtn = ref(null)
const textEl = ref(null)
const currentIndex = ref(0)
let hasOpenedOnce = false
const currentItem = computed(() => props.items[currentIndex.value])
let openTl = null
let textTl = null
let hoverTl = null
const isOpen = ref(false)
const hasPreloaded = ref(false)
const textTarget = ref(null)
const ctx = useGsapContext()

const getNextIndex = () =>
  hasOpenedOnce ? (currentIndex.value + 1) % props.items.length : currentIndex.value

function preloadNext() {
  hasPreloaded.value = true
  const url = props.items[getNextIndex()]?.media.url
  if (url) {
    const img = new Image()
    img.src = url
  }
}

function setupOpenTl() {
  openTl = gsap
    .timeline({ paused: true, defaults: { ease: 'none', duration: 0.85 } })
    .addLabel('false')
    .from(imgCtn.value, { scale: 0 })
    .from(imgCtn.value.children[0], { opacity: 0, duration: 0.25 }, '<+=0.6')
    .addLabel('true')
}

function setupTextTl() {
  const txt = textEl.value?.children[0]?.textContent ?? ''
  textTl?.kill()
  textTl = gsap
    .timeline({ paused: true, defaults: { ease: 'none', duration: 1 } })
    .addLabel('false')
    .fromTo(
      textTarget.value,
      { scrambleText: { text: '' } },
      { scrambleText: { text: txt, chars: GLITCH_CHARS, speed: 0.2 }, duration: 0.8 },
      '<+=0.4',
    )
    .addLabel('true')
}

function updateOrigin() {
  const parentRect = imgCtn.value.parentElement.getBoundingClientRect()
  const btnRect = pictoCtn.value.getBoundingClientRect()
  gsap.set(imgCtn.value, {
    transformOrigin: `${btnRect.left - parentRect.left}px ${btnRect.top + btnRect.height / 2 - parentRect.top}px`,
  })
}

function fireBoom() {
  const rect = imgCtn.value.parentElement.getBoundingClientRect()
  gsap.delayedCall(0.25, () => {
    triggerShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2)
  })
}

async function toggle(forceState) {
  const next = forceState ?? !isOpen.value
  if (next === isOpen.value) return
  if (next) {
    preloadNext()
    currentIndex.value = getNextIndex()
    hasOpenedOnce = true
    await nextTick()
    ctx.add(setupTextTl)
    updateOrigin()
    if (currentItem.value?.isbig) fireBoom()
  }
  isOpen.value = next
  openTl?.tweenTo(`${next}`, { ease: 'expo.out' })
  textTl?.tweenTo(`${next}`, { ease: 'expo.out' })
}

function setupHoverTl() {
  const paths = gsap.utils.toArray('path', pictoCtn.value)
  hoverTl = gsap
    .timeline({ paused: true, repeat: -1, defaults: { duration: 1, ease: 'none' } })
    .to(pictoCtn.value, { backgroundColor: 'white', color: 'black' })
    .to(paths, { fill: 'black' }, '<')
    .addLabel('end')
}

function onImgLoad(e) {
  gsap.fromTo(e.target, { opacity: 0 }, { opacity: 1, duration: 0.4 })
}

function hover(target) {
  if (!isTouchDevice() && hoverTl) hoverTl.tweenTo(target, { ease: 'expo.out' })
}

onMounted(() => {
  ctx.add(() => {
    setupOpenTl()
    setupHoverTl()
  })
})
</script>

<template>
  <div class="relative text-xxs">
    <div class="absolute z-10 pointer-events-none -translate-x-[1.33em] right-[2em] -bottom-[255%] custom-tab:right-full">
      <div ref="imgCtn" class="relative pointer-events-auto p-[0.83em] border-1 backdrop-blur-[10px]">
        <div class="w-[20em]">
          <div ref="textEl" class="font-secondary text-xs relative">
            <div class="opacity-0 pt-[0.4em] pb-[1.25em]">
              <p class="whitespace-pre-line">{{ currentItem?.text }}</p>
            </div>
            <div ref="textTarget" class="absolute left-[0] top-[0] w-full h-full pt-[0.4em] pb-[1.25em] whitespace-pre-line"></div>
          </div>
        </div>
        <div :class="['w-[20em] aspect-240/180', { 'custom-tab:w-[40em]': currentItem?.isbig }]">
          <img
            v-if="hasPreloaded && currentItem?.media.url"
            :key="currentIndex"
            :src="currentItem.media.url"
            :alt="currentItem.media.alt ?? ''"
            class="object-cover w-full h-full"
            decoding="async"
            @load="onImgLoad"
          />
        </div>
        <button
          type="button"
          aria-label="Close"
          :tabindex="isOpen ? 0 : -1"
          class="clickable cursor-pointer border-l border-b absolute right-[0] top-[0] w-[1.33em] aspect-square flex items-center justify-center"
          @click="toggle(false)"
        >
          <svg class="pointer-events-none w-[62.5%]" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="7.42439" y1="2.47465" x2="2.47465" y2="7.42439" stroke="white" />
            <line x1="2.47518" y1="2.47457" x2="7.42492" y2="7.42432" stroke="white" />
          </svg>
        </button>
      </div>
    </div>

    <button
      ref="pictoCtn"
      type="button"
      :aria-expanded="isOpen"
      class="min-w-max cursor-pointer clickable flex items-center text-left border border-white pt-[1.21em] pb-[1.35em] px-[1.14em]"
      @click="toggle()"
      @mouseenter="preloadNext(); hover('end')"
      @focus="preloadNext"
      @mouseleave="hover(0)"
    >
      <span class="block shrink-0 w-[3.98em] pointer-events-none">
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
      <span class="block shrink-0 font-secondary w-max min-w-[9.6svw] ml-[1.5em]">
        <span class="glitch-text">CONFIDENTIAL/2026</span><br />
        <span class="glitch-text">DO_NOT_OPEN</span>
      </span>
    </button>
  </div>
</template>
