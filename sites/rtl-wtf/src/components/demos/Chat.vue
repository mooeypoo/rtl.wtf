<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

// Canned text. Nothing here calls an AI, or anything else.
const reply = [
  { text: 'כדי להתקין, הריצו ' },
  { text: 'npm install', code: true },
  { text: ' ואז פתחו את ' },
  { text: 'index.html', code: true },
  { text: '. זהו!' },
]
const length = reply.reduce((sum, part) => sum + part.text.length, 0)

const handled = ref(false)
const typed = ref(length)
const shown = computed(() => {
  let left = typed.value
  return reply.map((part) => {
    const text = part.text.slice(0, Math.max(0, left))
    left -= part.text.length
    return { ...part, text }
  })
})

let timer: ReturnType<typeof setInterval> | undefined
const show = (on: boolean) => {
  clearInterval(timer)
  handled.value = on
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  typed.value = 0
  timer = setInterval(() => {
    if (++typed.value >= length) clearInterval(timer)
  }, 35)
}
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="demo-body">
    <div class="chat">
      <p class="me" dir="rtl" lang="he">איך מתקינים את זה?</p>
      <p class="ai" lang="he" :dir="handled ? 'auto' : 'ltr'"><template v-for="(part, i) in shown" :key="i"><code v-if="part.code" :class="{ isolated: handled }" :dir="handled ? 'ltr' : undefined">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></p>
    </div>
    <fieldset class="pick">
      <legend>How the chat shows the answer</legend>
      <button type="button" :aria-pressed="!handled" @click="show(false)">Like many chats do</button>
      <button type="button" :aria-pressed="handled" @click="show(true)">With direction handled</button>
    </fieldset>
  </div>
</template>

<style scoped>
.chat { display: grid; gap: 10px; align-self: stretch; }
.chat p { padding: 14px 18px; border-radius: 14px; }
.me { justify-self: end; max-inline-size: 90%; background: var(--accent); color: var(--on-fill); font-size: 1.25rem; }
.ai { min-block-size: 5.2em; background: var(--card-2); font-size: 1.35rem; }
code { color: var(--secondary); font-size: .92em; }
.isolated { unicode-bidi: isolate; }
</style>
