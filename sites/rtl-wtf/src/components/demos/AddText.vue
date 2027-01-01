<script setup lang="ts">
// Ready-made texts, for people who can't type Hebrew.
defineProps<{ to?: string }>()
const emit = defineEmits<{ add: [text: string] }>()
const hebrew = [
  { text: 'שלום', means: 'hello' },
  { text: 'דנה', means: 'Dana, a name' },
  { text: 'מה שלומך?', means: 'how are you?' },
]
const others = ['hello', '2027', '5 - 3', '₪50', '!', '😀']
</script>

<template>
  <fieldset class="row">
    <legend>No Hebrew keyboard? Add some{{ to }}</legend>
    <button v-for="h in hebrew" :key="h.text" type="button" @click="emit('add', h.text)"><bdi lang="he">{{ h.text }}</bdi> <span class="means"><bdi>{{ h.means }}</bdi></span></button>
    <button v-for="o in others" :key="o" type="button" @click="emit('add', o)"><bdi>{{ o }}</bdi></button>
  </fieldset>
</template>
