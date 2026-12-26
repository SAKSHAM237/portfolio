<script setup>
import RichTextAnim from './RichTextAnim.vue'

defineProps({
  html: { type: String, required: true },
})
</script>

<template>
  <section
    class="relative flex flex-col justify-center items-center text-top-section pt-[25svh] pb-[15.55svh] px-(--grid-margin) custom-tab:min-h-svh custom-tab:py-[unset]"
  >
    <h2 class="sr-only">About Saksham Sharma</h2>
    <div class="w-full custom-desktop:w-8/12">
      <RichTextAnim :html="html" top-before="./" />
    </div>
  </section>
</template>
