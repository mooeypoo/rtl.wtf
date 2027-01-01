<script setup lang="ts">
import { ref } from 'vue'

// What people typed, and the sentences around it. These sentences are English, so they face left-to-right on both sites.
const lines = [
  { before: '', name: 'Blue Door', after: ' - 3 reviews' },
  { before: '', name: 'קפה תמר', lang: 'he', after: ' - 3 reviews' },
  { before: 'User ', name: '123 דנה', lang: 'he', after: ' sent you a message' },
]
const isolated = ref(false)
</script>

<template>
  <div class="demo-body">
    <ul class="lines" dir="ltr">
      <li v-for="line in lines" :key="line.name">{{ line.before }}<component :is="isolated ? 'bdi' : 'span'" class="name" :lang="line.lang">{{ line.name }}</component>{{ line.after }}</li>
    </ul>
    <fieldset class="pick">
      <legend>Put each name in a <bdi><code>&lt;bdi&gt;</code></bdi>?</legend>
      <button type="button" :aria-pressed="!isolated" @click="isolated = false">No</button>
      <button type="button" :aria-pressed="isolated" @click="isolated = true">Yes</button>
    </fieldset>
  </div>
</template>

<style scoped>
.lines { display: grid; gap: 10px; align-self: stretch; margin: 0; padding: 0; list-style: none; font-size: clamp(1.2rem, 1.9vi, 1.6rem); }
.lines li { padding: 12px 18px; border-radius: 8px; background: #fff; color: #111; }
.name { font-weight: 700; }
</style>
