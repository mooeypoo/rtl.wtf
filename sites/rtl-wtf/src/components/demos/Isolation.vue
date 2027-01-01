<script setup lang="ts">
import { ref } from 'vue'

const words = ['1. Test', '2. String', '3. עברית', '4. אנגלית']
const isolated = ref(false)
</script>

<template>
  <div class="demo-body">
    <p class="line">
      <template v-for="(word, i) in words" :key="word">{{ i ? ', ' : '' }}<component :is="isolated ? 'bdi' : 'span'">{{ word }}</component></template>
    </p>
    <fieldset class="pick">
      <legend>Keep each word separate with <bdi><code>&lt;bdi&gt;</code></bdi>?</legend>
      <button type="button" :aria-pressed="!isolated" @click="isolated = false">No</button>
      <button type="button" :aria-pressed="isolated" @click="isolated = true">Yes</button>
    </fieldset>
  </div>
</template>

<style scoped>
.line { align-self: stretch; padding-block: 16px; font-weight: 700; font-size: clamp(1.3rem, 2.7vi, 2.3rem); }
</style>
