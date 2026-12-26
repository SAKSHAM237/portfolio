<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import {
  createFlipSplit,
  formatIndiaTime,
  isTouchDevice,
  prefersReducedMotion,
  runWithFonts,
  startTimeBlink,
  useGsapContext,
} from '../utils/env'
import Cta from './Cta.vue'

defineProps({
  block: { type: Object, required: true },
})

const emit = defineEmits(['scrollTo'])

const textCtn = ref(null)
const scrollToCta = ref(null)
const indiaTime = ref('19:17 (IST)')
const timeBullet = ref(null)
const binaryEls = ref([])
const glitchLabelEls = ref([])
const contactBlock = ref(null)
const creditLink = ref(null)
const indicator = ref(null)
const indicatorValidated = ref(null)
const backToTopText = ref(null)

let topArrowTl = null
let hideTooltipCall = null
const ctx = useGsapContext()

function setupHeading() {
  textCtn.value.querySelectorAll('br').forEach((br) => {
    let prev = br.previousSibling
    while (prev?.nodeType === Node.COMMENT_NODE) prev = prev.previousSibling
    if (!/\s$/.test(prev?.textContent ?? '')) br.before(' ')
  })

  SplitText.create(textCtn.value.children, {
    type: 'lines,words',
    linesClass: 'hero-line-++',
    wordsClass: 'bh-atom',
    ignore: '.font-ter',
  }).lines[0]?.classList.add('text-xs', 'font-secondary', 'mb-[1.42em]', 'glitch-text')

  const line2 = textCtn.value.querySelector('.hero-line-2')
  const ySpan = line2?.querySelector('.font-ter')
  if (ySpan) {
    ySpan.classList.add('bh-atom')
    if (ySpan.parentElement !== line2) {
      line2.insertBefore(ySpan, ySpan.parentElement)
    }
  }

  setupBinaryDecor()

  gsap.set(scrollToCta.value.children[1], { y: 0, yPercent: 175 })
  topArrowTl = gsap
    .timeline({ paused: true })
    .addLabel('initial')
    .to(scrollToCta.value.children[0], { yPercent: -175, duration: 0.67, ease: 'none' })
    .to(scrollToCta.value.children[1], { yPercent: 0, duration: 0.67, ease: 'none' }, '<')
    .addLabel('hover')
}

function setupBinaryDecor() {
  gsap.from(glitchLabelEls.value, {
    scrambleText: { text: '', chars: '01 00 11', speed: 0.6 },
    scrollTrigger: {
      trigger: textCtn.value,
      start: 'top bottom',
      end: 'top center',
      toggleActions: 'none play none reset',
    },
    duration: 0.6,
    stagger: 0.1,
    ease: 'expo.out',
  })

  binaryEls.value.forEach((el, idx) => {
    if (!el) return
    const cs = getComputedStyle(el)
    if (cs.display !== 'inline') {
      const fs = parseFloat(cs.fontSize)
      gsap.set(el, { width: `${el.clientWidth / fs}em`, height: `${el.clientHeight / fs}em` })
    }
    if (prefersReducedMotion()) return
    const text = el.textContent
    gsap.to(el, {
      scrambleText: { text, chars: '01 0 1', speed: 0.3, revealDelay: 2 },
      scrollTrigger: {
        trigger: textCtn.value,
        start: 'top bottom',
        end: 'top center',
        toggleActions: 'reset play none reset',
      },
      duration: 2,
      stagger: 0.1,
      ease: 'power1.out',
      repeat: -1,
      paused: true,
      delay: 0.3 * idx,
    })
    el.textContent = ''
  })
}

function showTouchTooltip(e) {
  hideTooltipCall?.kill()
  gsap.set(indicator.value, { autoAlpha: 1, x: e.clientX, y: e.clientY - 40 })
  hideTooltipCall = gsap.delayedCall(1.5, () => {
    gsap.set(indicator.value, { autoAlpha: 0 })
    gsap.set(indicatorValidated.value, { display: 'none' })
  })
}

function attachLinkFlip(el, isCopy = false) {
  if (!el) return
  el.classList.add('link-ctn')
  const rawText = el.textContent
  const { original, clone } = createFlipSplit(el)
  const flipTl = gsap
    .timeline({ paused: true, defaults: { duration: 0.8, ease: 'none' } })
    .to(original, { yPercent: -100 }, '<')
    .to(clone, { yPercent: -100 }, '<')

  if (isCopy) {
    const braceTl = gsap
      .timeline({ paused: true, defaults: { duration: 0.3, ease: 'none' } })
      .fromTo(el, { '--anim-progress': 0 }, { '--anim-progress': 1 })
      .to(el, { '--anim-progress': 0 })

    if (!(el instanceof HTMLAnchorElement) && !(el instanceof HTMLButtonElement)) {
      el.setAttribute('role', 'button')
      el.setAttribute('tabindex', '0')
      el.setAttribute('aria-label', `Copy ${rawText?.trim()}`)
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault()
          el.click()
        }
      })
    }

    el.addEventListener('click', async (ev) => {
      braceTl.tweenTo(braceTl.duration(), {
        ease: 'expo.out',
        duration: 1,
        onComplete: () => braceTl.seek(0),
      })
      try {
        await navigator.clipboard.writeText(rawText?.trim() ?? '')
        gsap.set(indicatorValidated.value, { display: 'block' })
        if (isTouchDevice()) showTouchTooltip(ev)
      } catch (err) {
        console.warn('Copy failed', err)
      }
    })

    if (isTouchDevice()) return

    el.addEventListener('mouseenter', (ev) => {
      gsap.set(indicator.value, { autoAlpha: 1, x: ev.clientX, y: ev.clientY })
      flipTl.tweenTo(flipTl.duration(), { ease: 'expo.out', duration: 1 })
    })
    el.addEventListener('mouseleave', () => {
      gsap.set(indicator.value, { autoAlpha: 0 })
      gsap.set(indicatorValidated.value, { display: 'none' })
      flipTl.tweenTo(0, { ease: 'expo.out', duration: 1 })
    })
    el.addEventListener('mousemove', (ev) => {
      gsap.to(indicator.value, { x: ev.clientX, y: ev.clientY, duration: 0.2 })
    })
  } else if (!isTouchDevice()) {
    el.addEventListener('mouseenter', () => {
      flipTl.tweenTo(flipTl.duration(), { ease: 'expo.out', duration: 1 })
    })
    el.addEventListener('mouseleave', () => {
      flipTl.tweenTo(0, { ease: 'expo.out', duration: 1 })
    })
  }
}

function setupLinks() {
  gsap.utils.toArray('.copy-link', contactBlock.value).forEach((el) => attachLinkFlip(el, true))
  attachLinkFlip(creditLink.value)
}

function scrollToTop() {
  emit('scrollTo', 0)
}

function animateArrow(label) {
  if (!isTouchDevice()) topArrowTl?.tweenTo(label, { ease: 'expo.out' })
}

onMounted(() => {
  runWithFonts(ctx, () => {
    setupHeading()
    indiaTime.value = formatIndiaTime()
    startTimeBlink(timeBullet.value, () => {
      indiaTime.value = formatIndiaTime()
    })
    setupLinks()
    SplitText.create(backToTopText.value.children, { type: 'lines', linesClass: 'glitch-text bh-atom' })
  })
})

onUnmounted(() => {
  hideTooltipCall?.kill()
})
</script>

<template>
  <footer class="px-(--grid-margin) pb-(--grid-margin) text-xs footer-section flex flex-col min-h-svh">
    <div class="flex justify-center items-center flex-1 custom-tab:h-svh">
      <div class="relative">
        <div ref="textCtn" class="text-center text-xl" v-html="block.headingHtml"></div>

        <div
          class="opacity-[0.7] flex flex-col leading-[1.3] font-secondary absolute -left-[3%] top-[5.25em] custom-tab:top-[unset] custom-tab:-left-[8.4em] custom-tab:-bottom-[1.3em]"
        >
          <div class="mr-[1.42em]">
            <span :ref="(el) => (glitchLabelEls[0] = el)" class="mr-[2.4em] glitch-text bh-atom">Python</span>
            <span :ref="(el) => (glitchLabelEls[1] = el)" class="glitch-text bh-atom opacity-0 custom-tab:opacity-100">FastAPI</span>
          </div>
          <div :ref="(el) => (glitchLabelEls[2] = el)" class="ml-[0.5em] custom-tab:self-end glitch-text bh-atom hidden custom-tab:block">
            1 C++ DSA
          </div>
          <div :ref="(el) => (glitchLabelEls[3] = el)" class="ml-[0.5em] custom-tab:self-end glitch-text bh-atom custom-tab:hidden">
            1 DSA
          </div>
          <div :ref="(el) => (binaryEls[0] = el)" class="custom-tab:ml-[3.2em] mt-[1.9em] glitch-text bh-atom min-w-max">
            0110 
          </div>
        </div>

        <div
          class="opacity-[0.7] flex flex-col leading-[1.3] font-secondary absolute -right-[3%] top-[5.25em] custom-tab:top-[unset] custom-tab:-right-[9.5em] custom-tab:-bottom-[1.3em]"
        >
          <div :ref="(el) => (binaryEls[1] = el)" class="ml-[0.71em] glitch-text bh-atom min-w-max">
            111001101 010 111111
          </div>
          <div :ref="(el) => (glitchLabelEls[4] = el)" class="ml-[2.2em] glitch-text bh-atom custom-tab:ml-[0.71em]">
            React · CSE-DS
          </div>
          <div class="self-center">
            <span :ref="(el) => (binaryEls[2] = el)" class="mr-[0.5em] glitch-text bh-atom min-w-max">0110</span>
            <span :ref="(el) => (glitchLabelEls[5] = el)" class="glitch-text bh-atom">1</span>
          </div>
          <div :ref="(el) => (glitchLabelEls[6] = el)" class="glitch-text bh-atom self-end mt-[0.35em] custom-tab:mt-[unset] custom-tab:self-[unset]">
            ‹over/› 
          </div>
        </div>
      </div>
    </div>

    <div class="justify-between items-start font-secondary leading-[1.2] custom-tab:flex custom-tab:flex-wrap">
      <div class="flex items-start">
        <button
          ref="scrollToCta"
          type="button"
          aria-label="Back to top"
          class="hidden aspect-square border mr-[1em] justify-center items-center relative overflow-hidden cursor-pointer bh-atom custom-tab:flex custom-tab:w-[3svw]"
          @click="scrollToTop"
          @mouseenter="animateArrow('hover')"
          @mouseleave="animateArrow('initial')"
        >
          <svg class="pointer-events-none w-5/10 h-auto -rotate-45" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
          <svg class="pointer-events-none absolute w-5/10 h-auto -rotate-45 translate-y-[175%]" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
        </button>
        <div ref="backToTopText" class="hidden custom-tab:block" v-html="block.back_to_top_text_html"></div>
      </div>

      <div class="my-[2.14em] custom-tab:my-[unset]">
        <div ref="contactBlock" class="bh-atom" v-html="block.contact_text_html"></div>
        <div
          ref="indicator"
          class="text-xxs border-[1px] backdrop-blur-[100px] bg-[#676767]/10 w-max p-[0.3em] fixed top-[10px] left-[12px] invisible pointer-events-none flex items-center z-50"
        >
          <div>copy</div>
          <div ref="indicatorValidated" class="ml-[0.3em] hidden">✓</div>
        </div>
      </div>

      <div class="mb-[2.14em] custom-tab:mb-[unset]">
        <Cta class="bh-atom" :link="{ url: 'https://github.com/SAKSHAM237', text: 'SAKSHAM237' }" />
      </div>

      <div class="hidden custom-tab:block bh-atom">
        <div class="glitch-text">Delhi-NCR, India</div>
        <div class="flex items-center">
          <div ref="timeBullet" class="w-[0.35em] mr-[0.57em] aspect-square rounded-full bg-white"></div>
          <div class="glitch-text">{{ indiaTime }}</div>
        </div>
      </div>

      <div class="flex justify-between items-end custom-tab:mt-[2.14em] custom-desktop:text-right custom-desktop:mt-[unset]">
        <div class="bh-atom">
          <span class="glitch-text">Built by </span>
          <br class="custom-tab:hidden custom-desktop:block" />
          <a ref="creditLink" href="https://github.com/SAKSHAM237" target="_blank" rel="noreferrer">Saksham Sharma</a>.
          <br class="custom-tab:hidden custom-desktop:block" />
          <span class="glitch-text">© 2026</span>
        </div>
        <button
          type="button"
          aria-label="Back to top"
          class="w-[10.22svw] aspect-square border flex justify-center items-center relative overflow-hidden cursor-pointer custom-tab:hidden"
          @click="scrollToTop"
          @mouseenter="animateArrow('hover')"
          @mouseleave="animateArrow('initial')"
        >
          <svg class="pointer-events-none w-5/10 h-auto -rotate-45" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
          <svg class="pointer-events-none absolute w-5/10 h-auto -rotate-45 translate-y-[175%]" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
        </button>
      </div>
    </div>
  </footer>
</template>
