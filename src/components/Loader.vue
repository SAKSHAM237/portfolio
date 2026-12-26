<script setup>
import { onMounted, ref } from 'vue'
import gsap from 'gsap'
import { useGsapContext } from '../utils/env'

const emit = defineEmits(['endLoader', 'loaderStartEnding'])

const ctx = useGsapContext()
const ctn = ref(null)
const percent = ref(0)
const barCtn = ref(null)
const bar = ref(null)
const indicator = ref(null)
const binaryEls = ref([])
const labelEls = ref([])

function buildTimeline() {
  const steps = [
    { value: 10, duration: 0.75, ease: 'custom-loader' },
    { value: 35, duration: 0.6, ease: 'custom-loader' },
    { value: 70, duration: 1, ease: 'custom-loader' },
    { value: 100, duration: 0.9, ease: 'custom-loader' },
  ]
  const tl = gsap.timeline({ paused: true })
  steps.forEach((step) => {
    tl.to(percent, {
      value: step.value,
      modifiers: { value: (v) => Math.round(v) },
      duration: step.duration,
      ease: step.ease,
    })
      .to(bar.value, { scaleX: step.value / 100, duration: step.duration, ease: step.ease }, '<')
      .to(
        indicator.value,
        {
          xPercent: -step.value,
          x: (barCtn.value.clientWidth * step.value) / 100,
          duration: step.duration,
          ease: step.ease,
        },
        '<',
      )
  })

  tl.to(
    ctn.value,
    {
      backgroundColor: 'rgba(0,0,0,0)',
      duration: 2,
      onComplete: () => emit('loaderStartEnding'),
    },
    0,
  )
    .fromTo(
      indicator.value,
      { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)' },
      { yPercent: -100, clipPath: 'inset(100% 0% 0% 0%)', delay: 0.2, ease: 'expo.out', duration: 1 },
    )
    .fromTo(
      barCtn.value,
      { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)' },
      { yPercent: -100, clipPath: 'inset(100% 0% 0% 0%)', ease: 'expo.out', duration: 0.3 },
      '<+=0.2',
    )

  const scrambleWindow = tl.duration() - 0.5
  labelEls.value.forEach((el, idx) => {
    if (!el) return
    tl.set(el, { opacity: 1 }, idx * 0.2).from(
      el,
      {
        scrambleText: { text: '', chars: '01 0 1', speed: 0.3, revealDelay: scrambleWindow * 0.6 },
        duration: scrambleWindow * 0.6,
        ease: 'expo.out',
      },
      '>',
    )
  })
  tl.addLabel('end')

  binaryEls.value.forEach((el) => {
    if (!el) return
    gsap.set(el, { width: el.clientWidth, height: el.clientHeight, opacity: 1 })
    tl.from(
      el,
      {
        scrambleText: { text: '', chars: '01 0 1', speed: 0.3, revealDelay: scrambleWindow },
        duration: scrambleWindow,
        stagger: 0.1,
        ease: 'power1.out',
      },
      0,
    )
  })

  return tl.tweenTo('end', {
    ease: 'none',
    paused: true,
    onComplete: () => emit('endLoader'),
  })
}

onMounted(() => {
  ctx.add(() => {
    const tween = buildTimeline()
    tween.play()
  })
})
</script>

<template>
  <div
    ref="ctn"
    class="loader font-secondary fixed inset-[0] z-100000 flex flex-col justify-center items-center pb-[13.77svh] px-(--grid-margin) text-white bg-black"
  >
    <div class="uppercase relative flex justify-center items-end text-loader-s">
      <div :ref="(el) => (labelEls[0] = el)" class="absolute bottom-full mb-[1em] opacity-0">
        Saksham Sharma
      </div>
      <span class="font-main text-loader-l">Loading</span>
      <div class="absolute top-[0.3em] right-full opacity-[0.7] w-max text-right translate-x-[0.5em]">
        <div :ref="(el) => (labelEls[1] = el)" class="mr-[1em] opacity-0">Welcome Here </div>
        <div :ref="(el) => (labelEls[2] = el)" class="opacity-0">Namaste/ </div>
      </div>
      <div class="absolute top-[0] left-full opacity-[0.7] w-max -translate-x-[1.78em]">
        <div :ref="(el) => (binaryEls[0] = el)" class="min-w-max opacity-0">111001101 010 </div>
        <div :ref="(el) => (labelEls[3] = el)" class="ml-[3.18em] opacity-0">CSE-DS ’29 </div>
        <div :ref="(el) => (binaryEls[1] = el)" class="ml-[2.45em] min-w-max opacity-0">0110 1</div>
      </div>
      <div class="opacity-[0.7]">
        <div :ref="(el) => (binaryEls[2] = el)" class="absolute top-full mt-[0.5em] right-full opacity-0 min-w-max">
          0110
        </div>
        <div :ref="(el) => (labelEls[4] = el)" class="absolute top-full mt-[0.5em] right-[1.27em] opacity-0">
          ‹HI/›
        </div>
      </div>
    </div>
    <div class="z-6 absolute left-(--grid-margin) right-(--grid-margin) bottom-[calc(10px+env(safe-area-inset-bottom))] text-xxs">
      <div ref="indicator" class="w-max pb-[0.6em]">{{ percent }}%</div>
      <div ref="barCtn" class="border">
        <div ref="bar" class="w-full h-[0.4em] origin-left relative bg-white scale-x-0"></div>
      </div>
    </div>
  </div>
</template>
