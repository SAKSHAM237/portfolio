<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import {
  GLITCH_CHARS,
  formatIndiaTime,
  isTouchDevice,
  runWithFonts,
  startTimeBlink,
  useGsapContext,
} from '../utils/env'
import TextEasterEgg from './TextEasterEgg.vue'
import Cta from './Cta.vue'

const props = defineProps({
  block: { type: Object, required: true },
  mobileLinks: { type: Array, required: true },
  pageIsReady: { type: Boolean, default: false },
})

const emit = defineEmits(['scrollTo', 'introReady'])

const nameBullet = ref(null)
const timeBullet = ref(null)
const scrollToCta = ref(null)
const textCtn = ref(null)
const textEasterEggCtn = ref(null)
const indiaTime = ref('')
const text1 = ref(null)
const text1Target = ref(null)
const text2 = ref(null)
const text2Target = ref(null)
const text3 = ref(null)
const text3Target = ref(null)
const text2Bis = ref(null)
const text2BisTarget = ref(null)
const text4 = ref(null)
const text4Target = ref(null)
const textLeft = ref(null)
const textLeftTarget = ref(null)
const textRight = ref(null)
const textRightTarget = ref(null)
const textsMobile = ref([])
const textsMobileTarget = ref([])

let scrollBtnTl = null
let introTl = null
let headingTl = null
const headingProgress = { value: 0 }
const ctx = useGsapContext()

watch(
  () => props.pageIsReady,
  (ready) => {
    if (ready) introTl?.play()
  },
)

function buildHeadingTl(lines) {
  const tl = gsap.timeline({ paused: true })
  lines.forEach((line, idx) => {
    tl.mainTextIn(line, { duration: 1.5, ease: 'expo.out' }, `${0.1 * idx}`).set(
      line,
      { clearProps: 'clipPath' },
      '>',
    )
  })
  return tl
}

function setup() {
  introTl = gsap.timeline({ paused: true })

  SplitText.create(textCtn.value.children, {
    type: 'lines, chars',
    linesClass: 'hero-line-++',
    charsClass: 'bh-atom',
    autoSplit: true,
    aria: 'none',
    onSplit: (self) => {
      ctx.add(() => {
        headingTl?.kill()
        headingTl = buildHeadingTl(self.lines)
        headingTl.progress(headingProgress.value)
      })
    },
  })

  introTl.to(headingProgress, {
    value: 1,
    duration: headingTl ? headingTl.duration() : 1.5,
    ease: 'power1.out',
    onUpdate: () => headingTl?.progress(headingProgress.value),
  })

  const scramblePairs = [
    { from: text1.value, to: text1Target.value },
    { from: text2.value, to: text2Target.value },
    { from: text2Bis.value, to: text2BisTarget.value },
    { from: text3.value, to: text3Target.value },
    { from: text4.value.children[0], to: text4Target.value },
    { from: textLeft.value.children[0], to: textLeftTarget.value },
    { from: textRight.value.children[0].children[0], to: textRightTarget.value.children[0] },
    {
      from: textRight.value.children[0].children[1],
      to: textRightTarget.value.children[1].children[0].children[0].children,
      delay: 0.15,
    },
  ]

  textsMobileTarget.value.forEach((comp, idx) => {
    if (comp?.$el && textsMobile.value[idx]) {
      scramblePairs.push({
        from: textsMobile.value[idx],
        to: comp.$el.children[0].children[0].children,
        delay: 0.15,
      })
    }
  })

  scramblePairs.forEach((pair) => {
    if (!pair.from || !pair.to) return
    introTl.to(
      pair.to,
      {
        scrambleText: { text: pair.from.textContent, chars: GLITCH_CHARS, speed: 0.6 },
        duration: 1.2,
        ease: 'expo.out',
      },
      0.5 + (pair.delay ?? 0),
    )
  })

  introTl.from('.header-scroll-bar', { scaleX: 0, transformOrigin: 'left', duration: 1, ease: 'expo.inOut' }, 0.5)
  introTl.fromTo(
    '.scroll-bar-number',
    { xPercent: 50, clipPath: 'inset(0% 50% 0% 50%)' },
    { xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.out' },
    1,
  )
  introTl.from(scrollToCta.value, { scale: 0, transformOrigin: 'left bottom', duration: 0.7, ease: 'expo.inOut' }, 0.5)

  gsap.set(scrollToCta.value.children[1], { y: 0, yPercent: -175 })
  scrollBtnTl = gsap
    .timeline({ paused: true })
    .from(scrollToCta.value.children[0], { yPercent: -175, duration: 0.67, ease: 'expo.inOut' }, 0.8)
    .addLabel('in')
    .to(scrollToCta.value.children[0], { yPercent: 175, duration: 0.67, ease: 'none' })
    .to(scrollToCta.value.children[1], { yPercent: 0, duration: 0.67, ease: 'none' }, '<')
    .addLabel('hover')

  introTl.add(scrollBtnTl.tweenTo('in'), 0)

  gsap.utils.toArray('.header-right-link .original-child').forEach((el) => {
    const label = el.textContent
    el.textContent = ''
    introTl.to(el, { scrambleText: { text: label, chars: GLITCH_CHARS, speed: 0.6 }, duration: 1.2, ease: 'expo.out' }, 0.5)
  })

  introTl.from('.header-contact-link', { scaleX: 0, transformOrigin: 'right', duration: 1, ease: 'expo.inOut' }, 0.5)
  introTl.mainTextIn('.header-contact-link .cta-alt-text', { duration: 1, ease: 'expo.out' }, 1.2)
  introTl.from(
    [textEasterEggCtn.value.$el.children[1], nameBullet.value, timeBullet.value],
    { scale: 0, duration: 1, ease: 'expo.inOut' },
    0.5,
  )
  introTl.from('#hero a svg, #main-header a svg, .hero-svg, .header-switch-mode', { scale: 0, ease: 'expo.inOut', duration: 0.6 }, 0.8)
}

function scrollDown() {
  emit('scrollTo', window.innerHeight)
}

function animateScrollBtn(label) {
  if (!isTouchDevice()) scrollBtnTl?.tweenTo(label, { ease: 'expo.out' })
}

onMounted(async () => {
  indiaTime.value = formatIndiaTime()
  await nextTick()
  runWithFonts(ctx, () => {
    setup()
    emit('introReady')
    if (props.pageIsReady) introTl?.play()
    startTimeBlink(timeBullet.value, () => {
      if (text2BisTarget.value) text2BisTarget.value.textContent = formatIndiaTime()
    })
  })
})
</script>

<template>
  <section id="hero" class="h-svh flex flex-col items-center justify-between p-(--grid-margin)">
    <div class="flex flex-col justify-center items-center w-full relative custom-tab:text-center">
      <h1
        class="text-xxl mt-[1.71em] w-full [&_.font-ter]:inline-block [&_.font-ter]:leading-[0.3] [&_.font-ter]:mt-[0.45em] [&_.font-ter]:mb-[0.1em] custom-tab:[&_.font-ter]:my-[unset] custom-tab:[&_.font-ter]:leading-[0.85] custom-tab:mt-[0.44em]"
      >
        <span class="sr-only">{{ block.subtext_3 }}, </span>
        <span ref="textCtn" class="block" v-html="block.headingHtml"></span>
      </h1>

      <div
        class="flex justify-between text-xs leading-[0.9] mt-[1.42em] font-secondary flex-wrap pb-[2.5em] custom-tab:w-11/12 custom-tab:pb-[unset] custom-tab:mt-[1em] custom-tab:flex-row-reverse custom-desktop:w-8/12"
      >
        <div class="flex justify-between w-full items-start custom-tab:w-34/100">
          <div class="font-[700] text-ms flex items-center">
            <div ref="nameBullet" class="bg-white aspect-square w-[0.88em] mr-[0.5em] bh-atom"></div>
            <div class="relative">
              <div ref="text3" class="opacity-0">{{ block.subtext_3 }}</div>
              <div ref="text3Target" class="absolute left-[0] top-[0] w-full glitch-text bh-atom"></div>
            </div>
          </div>
          <div class="text-left relative">
            <div ref="text4" class="opacity-0" v-html="block.subtext_4_html"></div>
            <div ref="text4Target" class="absolute left-[0] top-[0] w-full glitch-text bh-atom"></div>
          </div>
        </div>

        <div class="flex justify-between w-full flex-wrap custom-tab:w-4/10 custom-tab:flex-row-reverse">
          <div class="mt-[1.42em] w-full custom-tab:mt-[unset] custom-tab:w-[unset]">
            <div class="relative">
              <div ref="text2" class="opacity-0">{{ block.subtext_2 }}</div>
              <div ref="text2Target" class="absolute left-[0] top-[0] w-full glitch-text bh-atom"></div>
            </div>
            <div class="flex items-center">
              <div ref="timeBullet" class="w-[0.35em] mr-[0.57em] aspect-square rounded-full bg-white bh-atom"></div>
              <div class="relative">
                <div ref="text2Bis" class="opacity-0">{{ indiaTime }}</div>
                <div ref="text2BisTarget" class="absolute left-[0] top-[0] w-full glitch-text bh-atom"></div>
              </div>
            </div>
          </div>
          <div class="relative mt-[1.42em] custom-tab:mt-[unset]">
            <div ref="text1" class="opacity-0">{{ block.subtext_1 }}</div>
            <div ref="text1Target" class="absolute left-[0] top-[0] w-full glitch-text bh-atom"></div>
          </div>
        </div>
      </div>

      <div class="flex justify-between w-full absolute bottom-[0] left-[0]">
        <div>
          <svg class="hero-svg bh-atom" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 10V0H1.42857V8.57143H10V10H0Z" fill="white" />
          </svg>
        </div>
        <div class="-rotate-90">
          <svg class="hero-svg bh-atom" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 10V0H1.42857V8.57143H10V10H0Z" fill="white" />
          </svg>
        </div>
      </div>
    </div>

    <div class="flex justify-between items-end font-secondary self-stretch text-xs">
      <div class="w-35/60 custom-tab:w-3/12 custom-desktop:flex custom-desktop:items-center">
        <button
          ref="scrollToCta"
          type="button"
          aria-label="Scroll to next section"
          class="hidden custom-tab:flex clickable bh-atom relative w-[10.22svw] aspect-square border mr-[1em] justify-center items-center overflow-hidden cursor-pointer custom-tab:w-[4svw] custom-desktop:w-[2.37svw]"
          @click="scrollDown"
          @mouseenter="animateScrollBtn('hover')"
          @mouseleave="animateScrollBtn('in')"
        >
          <svg class="pointer-events-none w-5/10 h-auto rotate-135" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
          <svg class="pointer-events-none absolute w-5/10 h-auto rotate-135 -translate-y-[175%]" width="9" height="9" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707031 0.707031V2.01376L5.88297 2.01839L0.243652 7.65771L1.17041 8.58447L6.80973 2.94515L6.8051 8.12109H8.12109V0.707031H0.707031Z" fill="white" />
          </svg>
        </button>
        <div class="relative mt-[1.07em] custom-desktop:mt-[unset]">
          <div ref="textLeft" class="opacity-0" v-html="block.left_text_html"></div>
          <div ref="textLeftTarget" class="absolute left-[0] bottom-[0] w-full glitch-text bh-atom"></div>
        </div>
      </div>

      <div class="flex flex-col justify-between items-end">
        <div class="items-end hidden custom-tab:flex">
          <TextEasterEgg ref="textEasterEggCtn" class="bh-atom" :text="block.hidden_text" />
        </div>

        <div class="relative custom-tab:mt-[2.35em] custom-desktop:mt-[2.8em]">
          <div
            ref="textRight"
            class="opacity-0 has-inner-link-s [&_.other]:hidden custom-tab:[&_.other]:inline"
            v-html="block.right_text_html"
          ></div>
          <div ref="textRightTarget" class="absolute right-[0] top-[0] text-right min-w-full w-max bh-atom">
            <span class="glitch-text hidden custom-tab:inline-block"></span>
            <Cta :link="{ url: block.right_text_url, text: '' }" class="ml-[0.8em] inline-block" />
          </div>

          <div
            v-for="(social, idx) in mobileLinks"
            :key="idx"
            class="relative custom-tab:hidden text-right mt-[1em]"
          >
            <div :ref="(el) => (textsMobile[idx] = el)" class="opacity-0">{{ social.text }}</div>
            <div class="absolute right-[0] top-[0] text-right min-w-full w-max">
              <Cta
                :ref="(el) => (textsMobileTarget[idx] = el)"
                :link="{ url: social.url, text: '' }"
                class="inline-block"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
