<script setup>
import { onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { siteData } from './data/siteData'
import { isTouchDevice, prefersReducedMotion, useViewportAndMouse } from './utils/env'
import { startBlackHoleState, stopBlackHoleState } from './utils/blackHoleState'
import { startBlackHolePull } from './utils/useBlackHolePull'

import BlackHoleForeground from './components/BlackHoleForeground.vue'
import AnimatedCursor from './components/AnimatedCursor.vue'
import Loader from './components/Loader.vue'
import BlackLiquidWebGL from './components/BlackLiquidWebGL.vue'
import CustomHeader from './components/CustomHeader.vue'
import Hero from './components/Hero.vue'
import About from './components/About.vue'
import Technos from './components/Technos.vue'
import Projects from './components/Projects.vue'
import CustomFooter from './components/CustomFooter.vue'

gsap.registerPlugin(ScrollTrigger)

const viewport = useViewportAndMouse()
const targetHover = ref(null)
const lenis = shallowRef(null)
const loaderDone = ref(false)
const loaderStartEnding = ref(false)
const introReady = ref(false)
const touch = ref(true)
const webglRef = ref(null)
const mode = ref(0)
let stopPull = null

watch([loaderDone, loaderStartEnding], ([done, ending]) => {
  const html = document.documentElement
  html.classList.toggle('is-loading', !done)
  html.classList.toggle('is-loader-dark', !ending)
})

const abortCtrl = new AbortController()
let pointerInside = false

const rafLenis = (time) => lenis.value?.raf(time * 1000)
const preventTouch = (e) => e.preventDefault()

function checkHoverAtPointer() {
  if (!pointerInside || touch.value) return
  const { x, y } = viewport.mouse.value
  const el = document.elementFromPoint(x, y)
  const hoverRow = el?.closest('.glsl-hover')
  if (hoverRow) {
    if (hoverRow !== targetHover.value) targetHover.value = hoverRow
  } else if (targetHover.value && !targetHover.value.parentElement?.contains(el)) {
    targetHover.value = null
  }
}

function onLenisScroll() {
  ScrollTrigger.update()
  checkHoverAtPointer()
}

function bindHoverListeners() {
  if (isTouchDevice()) return
  gsap.utils.toArray('.glsl-hover').forEach((row) => {
    row.addEventListener('mouseenter', () => (targetHover.value = row), { signal: abortCtrl.signal })
    row.parentElement?.addEventListener('mouseleave', () => (targetHover.value = null), { signal: abortCtrl.signal })
  })
  document.addEventListener('mousemove', () => (pointerInside = true), { signal: abortCtrl.signal })
  document.documentElement.addEventListener('mouseleave', () => (pointerInside = false), { signal: abortCtrl.signal })
}

function navigateTo(target) {
  const dest = target === '#top' ? 0 : target
  lenis.value?.scrollTo(dest, {
    immediate: prefersReducedMotion(),
    duration: 1.05,
    offset: dest === 0 ? 0 : -60,
  })
}

function onEndLoader() {
  loaderDone.value = true
  introReady.value = true
  window.removeEventListener('touchmove', preventTouch)
  lenis.value?.start()
}

function onLoaderStartEnding() {
  loaderStartEnding.value = true
}

function onModeChange(newMode) {
  mode.value = newMode
}

onMounted(() => {
  touch.value = isTouchDevice()
  startBlackHoleState()
  stopPull = startBlackHolePull()
  bindHoverListeners()
  window.scrollTo(0, 0)
  const instance = new Lenis({ smoothWheel: !prefersReducedMotion() })
  instance.on('scroll', onLenisScroll)
  lenis.value = instance
  if (!loaderDone.value) {
    instance.stop()
    window.addEventListener('touchmove', preventTouch, { passive: false })
  }
  gsap.ticker.add(rafLenis, false, true)
  gsap.ticker.lagSmoothing(0)
})

onUnmounted(() => {
  gsap.ticker.remove(rafLenis)
  stopPull?.()
  stopBlackHoleState()
  lenis.value?.destroy()
  abortCtrl.abort()
  window.removeEventListener('touchmove', preventTouch)
})
</script>

<template>
  <div class="relative">
    <Loader v-if="!loaderDone" @end-loader="onEndLoader" @loader-start-ending="onLoaderStartEnding" />

    <!-- Ambient WebGL background (-z-1), page content (auto -> swallowed by black hole),
         black hole canvas (z-9000), and all buttons/links/header (z-9500 -> strictly ABOVE black hole) -->
    <BlackLiquidWebGL
      ref="webglRef"
      :lenis="lenis"
      :target-hover="targetHover"
      :mouse="viewport.mouse"
      :win="viewport.dimensions.value"
      :page-is-ready="loaderStartEnding"
      @mode-change="onModeChange"
    />
    <BlackHoleForeground />
    <AnimatedCursor />

    <div class="relative" :style="introReady ? undefined : 'visibility: hidden'">
      <CustomHeader
        :brand="siteData.brand"
        :nav="siteData.nav"
        :lenis="lenis"
        :mode="mode"
        @switch-mode="webglRef?.toggleMode()"
        @navigate="navigateTo"
      />
      <main>
        <Hero
          :brand="siteData.brand"
          :hero="siteData.hero"
          :page-is-ready="loaderDone"
          @navigate="navigateTo"
          @intro-ready="introReady = true"
        />
        <About :about="siteData.about" />
        <Technos
          :stack="siteData.stack"
          :coords="siteData.brand.coords"
          :mouse="viewport.mouse"
        />
        <Projects
          :projects="siteData.projects"
          :title="siteData.projectsTitle"
          :heading="siteData.projectsHeading"
          :credentials="siteData.credentials"
          :credentials-label="siteData.credentialsLabel"
          :credentials-heading="siteData.credentialsHeading"
        />
      </main>
      <CustomFooter
        :brand="siteData.brand"
        :socials="siteData.socials"
        :footer="siteData.footer"
        @navigate="navigateTo"
      />
    </div>
  </div>
</template>
