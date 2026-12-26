<script setup>
import { onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { CustomEase } from 'gsap/CustomEase'
import Lenis from 'lenis'
import { siteData } from './data/siteData'
import { isTouchDevice, prefersReducedMotion, useViewportAndMouse } from './utils/env'
import { startBlackHoleState, stopBlackHoleState } from './utils/blackHoleState'
import { startBlackHolePull } from './utils/useBlackHolePull'

import AnimatedCursor from './components/AnimatedCursor.vue'
import BlackHoleForeground from './components/BlackHoleForeground.vue'
import Loader from './components/Loader.vue'
import BlackLiquidWebGL from './components/BlackLiquidWebGL.vue'
import CustomHeader from './components/CustomHeader.vue'
import Hero from './components/Hero.vue'
import About from './components/About.vue'
import Confidential from './components/Confidential.vue'
import Technos from './components/Technos.vue'
import Projects from './components/Projects.vue'
import CustomFooter from './components/CustomFooter.vue'

gsap.registerPlugin(SplitText, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, CustomEase)
gsap.registerEffect({
  name: 'mainTextIn',
  effect: (targets, config) =>
    gsap.fromTo(
      targets,
      { clipPath: 'inset(-50% 0% 150% 0%)', yPercent: 110 },
      { duration: config.duration, ease: config.ease, delay: config.delay, yPercent: 0, clipPath: 'inset(-50% 0% 0% 0%)' },
    ),
  defaults: { duration: 1, ease: 'none', delay: 0 },
  extendTimeline: true,
})
CustomEase.create('custom-loader', 'M0,0 C0.104,0.204 0.711,0.986 1,1')

const viewport = useViewportAndMouse()
const targetHover = ref(null)
const lenis = shallowRef(null)
const loaderDone = ref(false)
const loaderStartEnding = ref(false)
const introReady = ref(false)
const modeSwitched = ref(false)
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

function scrollTo(target, duration = 1.5) {
  lenis.value?.scrollTo(target, {
    immediate: prefersReducedMotion(),
    duration,
    easing: (t) =>
      t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2,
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
  modeSwitched.value = true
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
  <div>
    <AnimatedCursor
      color="255,255,255"
      :inner-size="8"
      :outer-size="35"
      :inner-scale="1"
      :outer-scale="1.7"
      :outer-alpha="0"
      :trailing-speed="8"
    />
    <BlackHoleForeground />
    <Loader v-if="!loaderDone" @end-loader="onEndLoader" @loader-start-ending="onLoaderStartEnding" />
    <BlackLiquidWebGL
      ref="webglRef"
      :lenis="lenis"
      :target-hover="targetHover"
      :mouse="viewport.mouse"
      :win="viewport.dimensions.value"
      :page-is-ready="loaderStartEnding"
      @mode-change="onModeChange"
    />

    <div :style="introReady ? undefined : 'visibility: hidden'">
      <CustomHeader
        :block="siteData.header"
        :lenis="lenis"
        :mode="mode"
        @switch-mode="webglRef?.toggleMode()"
      />
      <main>
        <Hero
          :page-is-ready="loaderDone"
          :block="siteData.hero"
          :mobile-links="siteData.header.socials"
          @scroll-to="scrollTo"
          @intro-ready="introReady = true"
        />
        <About :html="siteData.about_text_html" />
        <Confidential :block="siteData.confidential" :hidden-items="siteData.confidential_hidden" />
        <Technos :mouse="viewport.mouse" :block="siteData.about_secondary" />
        <Projects
          :projects="siteData.projects"
          :title="siteData.title"
          :credentials="siteData.credentials"
          :credentials-title="siteData.credentials_title"
        />
      </main>
      <CustomFooter :block="siteData.footer" @scroll-to="scrollTo" />
    </div>
  </div>
</template>
