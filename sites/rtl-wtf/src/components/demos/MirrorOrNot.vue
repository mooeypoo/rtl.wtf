<script setup lang="ts">
import { computed, ref } from 'vue'

const things = [
  { name: 'A back arrow', draw: 'M88 50H14M44 18 12 50l32 32', flips: true, why: 'Flip it. Back is where you came from, and that side changes.' },
  { name: 'A play button', draw: 'M28 14v72l58-36z', flips: false, why: 'Leave it. It shows playback, not reading direction.' },
  { name: 'A clock', draw: 'M10 50a40 40 0 1 0 80 0a40 40 0 1 0-80 0M50 26v24l17 11', flips: false, why: 'Leave it. Clocks run clockwise everywhere.' },
]
const at = ref(0)
const guess = ref<boolean | null>(null)
const thing = computed(() => things[at.value]!)
const answer = computed(() => guess.value === null ? '' : (guess.value === thing.value.flips ? 'Yes. ' : 'Not this time. ') + thing.value.why)

// The first button turns into "Next one", so the keyboard focus stays where it was.
const first = () => {
  if (guess.value === null) guess.value = true
  else next()
}
const next = () => {
  guess.value = null
  at.value = (at.value + 1) % things.length
}
const firstButton = ref<HTMLButtonElement>()
const leave = () => {
  guess.value = false
  firstButton.value?.focus()
}
</script>

<template>
  <div class="demo-body">
    <div class="icon">
      <svg viewBox="0 0 100 100" aria-hidden="true" :class="{ flipped: guess !== null && thing.flips }"><path :d="thing.draw" /></svg>
      <p aria-live="polite">{{ thing.name }}</p>
    </div>
    <fieldset class="pick">
      <legend>Your answer</legend>
      <button ref="firstButton" type="button" @click="first">{{ guess === null ? 'Flip it' : 'Next one' }}</button>
      <button v-if="guess === null" type="button" @click="leave">Leave it</button>
    </fieldset>
    <p class="answer" aria-live="polite">{{ answer }}</p>
  </div>
</template>

<style scoped>
.icon { display: flex; gap: 22px; align-items: center; }
.icon p { font-weight: 700; font-size: 1.45rem; }
svg { inline-size: clamp(84px, 9vi, 120px); block-size: auto; fill: none; stroke: currentcolor; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
.flipped { transform: scaleX(var(--way)); }
.answer { min-block-size: 3.1em; }
</style>
