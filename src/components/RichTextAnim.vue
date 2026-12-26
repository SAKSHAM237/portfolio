<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  GLITCH_CHARS,
  createFlipSplit,
  isTouchDevice,
  prefersReducedMotion,
  runWithFonts,
  useGsapContext,
} from '../utils/env'

const props = defineProps({
  html: { type: String, required: true },
  topBefore: { type: String, default: '' },
})

const INNER_ARROW_SVG = `
  <svg class="inner-link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17.26 17.05" aria-hidden="true">
    <polyline points="3.75 7.82 10.16 1.41 16.55 7.81" style="fill:none;stroke:#FFF;stroke-miterlimit:10;stroke-width:2px" />
    <polyline points="10.16 1.41 10.16 16.05 0 16.05" style="fill:none;stroke:#FFF;stroke-miterlimit:10;stroke-width:2px" />
  </svg>`

const ZWSP = '\u200b'
const textEl = ref(null)
let mm = null
let hasRevealed = false
const ctx = useGsapContext()

const pictos = {
  smile: '<img src="/smile.png" width="188" height="188" alt="" decoding="async">',
  star: `<svg width="57" height="25" viewBox="0 0 57 25" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M40.5766 0L41.1062 0.677819C40.5252 1.23305 39.9147 1.80271 39.319 2.394C37.7083 3.98039 36.0902 5.56677 34.4942 7.16758C34.227 7.45168 33.9994 7.76933 33.8175 8.1122C33.5928 8.47144 33.512 8.89966 33.5908 9.31394C33.6696 9.72823 33.9024 10.0991 34.2441 10.3548C35.1518 11.1071 36.2637 11.5832 37.4435 11.7248C38.9024 11.9692 40.377 12.1138 41.8564 12.1575C46.7179 12.2152 51.5721 12.1575 56.4337 12.1575H57V12.8786H56.4043C51.3147 12.8786 46.2252 12.7848 41.1503 12.9146C35.8644 13.0038 30.6636 14.2348 25.9185 16.52C24.402 17.3026 23.0317 18.3315 21.8659 19.563C20.1449 21.3153 18.3724 23.017 16.6219 24.7476L16.3645 24.9856L16.0115 24.4087L15.8865 24.4592C15.9968 24.3438 16.0997 24.2284 16.2174 24.1203C18.1959 22.1733 20.1817 20.2408 22.1381 18.2795C22.5666 17.8516 22.9307 17.366 23.2192 16.8373C23.4192 16.5071 23.492 16.1177 23.4246 15.7395C23.3571 15.3612 23.1538 15.0191 22.8515 14.775C22.1233 14.1396 21.2427 13.6955 20.292 13.4843C18.834 13.0846 17.3268 12.8832 15.8129 12.8858C10.7381 12.8858 5.67058 12.8858 0.603097 12.8858H0V12.1647H0.581032C5.66323 12.1647 10.7528 12.2656 15.835 12.1647C21.3187 12.0984 26.7108 10.7774 31.5817 8.30689C32.6693 7.73747 33.6615 7.00791 34.5236 6.14364C36.4138 4.26161 38.3187 2.394 40.2163 0.519181C40.3462 0.352836 40.4665 0.179506 40.5766 0Z" fill="white"/></svg>`,
  more: '<span>+</span>',
  logo: '<img src="/logo.png" width="100" height="100" alt="" decoding="async">',
}

const prepareText = (s) => (s ? s.replace(/(\S-(?=\S)| +)/g, `$1${ZWSP}`) : ZWSP)

function injectPictos() {
  textEl.value.querySelectorAll('span').forEach((span) => {
    const key = span.classList[0]
    if (key && pictos[key]) {
      span.innerHTML = pictos[key]
      span.classList.add('bh-atom')
    }
  })
  textEl.value.querySelectorAll('a, .top-text, .bottom-text').forEach((el) => {
    el.classList.add('bh-atom')
  })
}

function replaceHiddenBrs() {
  const children = Array.from(textEl.value.children)
  const originals = children.map((el) => el.innerHTML)
  children.forEach((el) => {
    el.querySelectorAll('br').forEach((br) => {
      if (getComputedStyle(br).display === 'none') br.replaceWith(' ')
    })
  })
  return () => children.forEach((el, i) => (el.innerHTML = originals[i] ?? ''))
}

function setupScrollReveal(split) {
  const sideEls = gsap.utils.toArray('.top-text,.bottom-text', textEl.value)
  const sideTweens = []
  sideEls.forEach((el) => {
    el.classList.add('glitch-text')
    let targetText = el.textContent
    if (props.topBefore && el.classList.contains('top-text')) {
      targetText = props.topBefore + targetText
    }
    const tween = gsap.fromTo(
      el,
      { scrambleText: { text: '' } },
      { scrambleText: { text: targetText, chars: GLITCH_CHARS, speed: 0.6 }, duration: 0.6, ease: 'expo.out', paused: true },
    )
    const idx = el.classList.contains('top-text') ? 0 : 3
    sideTweens[idx] = tween
  })

  const tl = gsap.timeline({ paused: true })
  split.lines.forEach((line, idx) => {
    tl.mainTextIn(line, { duration: 1.5, ease: 'expo.out' }, `${0.1 * idx}`).set(
      line,
      { clearProps: 'clipPath' },
      '>',
    )
    if (sideTweens[idx]) tl.add(sideTweens[idx].play())
  })
  tl.addLabel('end')
  if (hasRevealed) tl.progress(1)

  ScrollTrigger.create({
    trigger: textEl.value,
    start: 'top bottom',
    end: 'top bottom-=25%',
    onLeaveBack: () => {
      hasRevealed = false
      tl.seek(0)
    },
    onLeave: () => {
      hasRevealed = true
      tl.tweenTo('end', { ease: 'power1.out' })
    },
  })
}

function setupPictoLoops() {
  if (prefersReducedMotion()) return
  const star = textEl.value.querySelector('.star')
  const more = textEl.value.querySelector('.more>span')
  if (star) {
    gsap.to(star, {
      keyframes: [
        { scale: 1.1, duration: 0.1 },
        { scale: 0.9, duration: 0.1 },
        { scale: 1, duration: 0.1 },
        { scale: 0.9, duration: 0.1 },
        { scale: 1, duration: 0.1 },
        { scale: 1.1, duration: 0.1, delay: 0.2 },
        { scale: 0.9, duration: 0.1 },
        { scale: 1, duration: 0.1 },
        { scale: 0.9, duration: 0.1 },
        { scale: 1, duration: 0.1 },
        { scale: 1.1, duration: 0.1, delay: 0.2 },
        { scale: 0.9, duration: 0.1 },
        { scale: 1, duration: 0.1 },
      ],
      repeat: -1,
      transformOrigin: 'center',
      ease: 'none',
    })
  }
  if (more) {
    gsap.to(more, {
      keyframes: [
        { rotate: -180, xPercent: 50, ease: 'expo.inOut' },
        { rotate: 0, xPercent: 0, ease: 'expo.inOut' },
      ],
      duration: 2,
      transformOrigin: 'center 57%',
      repeat: -1,
      repeatDelay: 1,
    })
  }
}

function setupInnerLinks() {
  if (isTouchDevice()) return () => {}
  const links = gsap.utils.toArray('a', textEl.value)
  links.forEach((a) => {
    const { original, clone } = createFlipSplit(a, { type: 'lines, chars', glitch: false })
    a.classList.add('has-drawn-arrow')
    a.insertAdjacentHTML('beforeend', INNER_ARROW_SVG)
    const arrow = a.lastElementChild
    const tl = gsap
      .timeline({ paused: true, defaults: { duration: 0.8, ease: 'none' } })
      .fromTo(arrow, { rotate: 45 }, { rotate: 0, yPercent: 15, duration: 0.5 }, 0)
      .from(arrow.lastElementChild, { drawSVG: '0% 62.75%', duration: 0.5 }, '>')
      .to(Array.from(original.children).slice(0, -1), { yPercent: -100, stagger: 0.06 }, 0)
      .to(Array.from(clone.children).slice(0, -1), { yPercent: -100, stagger: 0.06 }, '<')

    a.addEventListener('mouseenter', () => tl.tweenTo(tl.duration(), { ease: 'power3.out', duration: 1 }))
    a.addEventListener('mouseleave', () => tl.tweenTo(0, { ease: 'power3.out', duration: 1 }))
  })
  return () => {
    links.forEach((a) => {
      a.classList.remove('has-drawn-arrow')
      a.querySelector('.inner-link-arrow')?.remove()
    })
  }
}

onMounted(() => {
  injectPictos()
  runWithFonts(ctx, () => {
    mm = gsap.matchMedia()
    mm.add(
      {
        all: 'all',
        tab: '(min-aspect-ratio: 6/10) and (min-width: 768px)',
        desktop: '(min-aspect-ratio: 6/10) and (min-width: 1200px)',
      },
      () => {
        const restoreBrs = replaceHiddenBrs()
        let splitCtx = null
        const split = SplitText.create(textEl.value.children, {
          type: 'lines, words, chars',
          deepSlice: false,
          autoSplit: true,
          reduceWhiteSpace: false,
          linesClass: 'relative whitespace-nowrap',
          charsClass: 'bh-atom',
          ignore: 'a, .smile, .star, .logo, .more, .top-text, .bottom-text',
          wordDelimiter: { delimiter: ZWSP, replaceWith: '' },
          prepareText,
          onSplit: (self) => {
            splitCtx?.revert()
            splitCtx = gsap.context(() => {
              setupScrollReveal(self)
              setupPictoLoops()
              setupInnerLinks()
            })
          },
        })
        return () => {
          splitCtx?.revert()
          split.revert()
          restoreBrs()
        }
      },
    )
  })
})

onUnmounted(() => {
  mm?.revert()
})
</script>

<template>
  <div class="flex justify-center items-center text-center w-full">
    <div
      ref="textEl"
      class="relative text-l w-full [&>p:not(:last-child)]:mb-[1em] [&_span]:inline-block has-inner-picto has-inner-link"
      v-html="html"
    ></div>
  </div>
</template>
