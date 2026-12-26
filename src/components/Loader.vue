<script setup>
import { onMounted, onUnmounted } from 'vue'
import { playIntro } from '../intro/intro.js'
import '../intro/intro.css'

const emit = defineEmits(['endLoader', 'loaderStartEnding'])
let intro = null

onMounted(() => {
  intro = playIntro({
    firstName: 'Saksham',
    lastName: 'Sharma',
    once: false,
    onReveal: () => emit('loaderStartEnding'),
    onDone: () => emit('endLoader'),
  })
})

onUnmounted(() => {
  intro?.destroy()
})
</script>

<template>
  <span class="hidden" aria-hidden="true"></span>
</template>
