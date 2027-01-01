<script setup lang="ts">
import { ref, useId } from 'vue'

const id = useId()
const text = ref('ניפגש ב09:35 בחוף הים.')
const directions = ['ltr', 'rtl', 'auto'] as const
const direction = ref<typeof directions[number]>('ltr')
</script>

<template>
  <div class="demo-body">
    <label :for="id">Watch the final period, or type your own</label>
    <input :id="id" v-model="text" :dir="direction" autocomplete="off">
    <fieldset class="pick">
      <legend>Text box direction</legend>
      <button v-for="d in directions" :key="d" type="button" :aria-pressed="direction === d" @click="direction = d">{{ d }}</button>
    </fieldset>
  </div>
</template>

<style scoped>
label { font-weight: 700; }
input { align-self: stretch; inline-size: 100%; min-block-size: 60px; padding-inline: 16px; border: 2px solid var(--on-fill); border-radius: 8px; background: #fff; color: #111; font-size: 1.3rem; }
</style>
