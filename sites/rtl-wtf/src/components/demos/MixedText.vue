<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'
import { hiddenIn, isMangled, LIMIT, measure, piecesOf, readFromRight, type Piece } from '../../play/order'
import { textFrom, useCarried } from '../../play/carry'
import { boxSettings, insert, languageOf, useSpoken } from '../../play/typing'
import AddText from './AddText.vue'

// What people type is only ever shown as text. It isn't sent or saved. See carry.ts for what happens on a flip.
const examples = [
  { name: 'New user', text: 'דנה כהן 4821 joined', dir: 'ltr' },
  { name: 'Review', text: 'קפה תמר - 3 reviews', dir: 'ltr' },
  { name: 'Question', text: 'מה שלומך?', dir: 'ltr' },
  { name: 'Phone number', text: '+1 (555) 010-0199', dir: 'rtl' },
  { name: 'Math', text: '5 - 3 = 2', dir: 'rtl' },
  { name: 'English', text: 'Try things out here!', dir: 'rtl' },
  { name: 'Lots of numbers', text: 'English 1 2 3 עברית 1 2 3 English', dir: 'ltr' },
] as const
const directions = ['ltr', 'rtl', 'auto'] as const

const id = useId()
const text = ref<string>(examples[0].text)
const direction = ref<typeof directions[number]>(examples[0].dir)
const pieces = ref<Piece[]>([])
/** Which side the box starts from. With auto, that depends on the text. */
const boxIsRtl = ref(false)
const full = ref(false)
const box = ref<HTMLInputElement>()
const ruler = ref<HTMLElement>()

const look = () => {
  if (!ruler.value) return
  boxIsRtl.value = getComputedStyle(ruler.value).direction === 'rtl'
  pieces.value = piecesOf(measure(ruler.value), boxIsRtl.value)
}
onMounted(look)
watch([text, direction], look, { flush: 'post' })
watch(text, () => { full.value = false })

// From the side the box starts from, so a long text breaks into lines on the same side as in the box.
const onScreen = computed(() => pieces.value
  .map((piece, i) => ({ ...piece, number: i + 1 }))
  .sort((a, b) => boxIsRtl.value ? b.place - a.place : a.place - b.place))
const fromRight = computed(() => readFromRight(text.value))
const mangled = computed(() => isMangled(pieces.value, fromRight.value))
const hidden = computed(() => hiddenIn(text.value))

const start = (example: typeof examples[number]) => {
  text.value = example.text
  direction.value = example.dir
}

useCarried(() => ({ text: text.value, dir: direction.value }), (state) => {
  text.value = textFrom(state.text)
  direction.value = directions.find(d => d === state.dir) ?? 'ltr'
})

const add = (piece: string) => {
  if (!insert(piece, text.value, box.value, (added) => { text.value = added })) full.value = true
}

// The numbers too, so a new result never sounds like the old one.
const summary = ref<HTMLElement>()
const spoken = useSpoken([pieces, hidden, full], () => {
  const numbers = [...onScreen.value].sort((a, b) => a.place - b.place).map(p => p.number).join(', ')
  return `${summary.value?.textContent ?? ''}${pieces.value.length > 1 ? ` On the screen, from the left: ${numbers}.` : ''}`
})
</script>

<template>
  <div class="play">
    <fieldset class="row">
      <legend>Start with an example</legend>
      <button v-for="e in examples" :key="e.name" type="button" :aria-pressed="text === e.text && direction === e.dir" @click="start(e)">{{ e.name }}</button>
    </fieldset>

    <div>
      <label :for="id">Or type your own</label>
      <input :id="id" ref="box" v-model="text" :dir="direction" v-bind="boxSettings">
      <div class="orders">
        <h2 id="screen" :dir="boxIsRtl ? 'rtl' : 'ltr'">What's on the screen</h2>
        <!-- Pieces slide when they move, and come and go at once. -->
        <TransitionGroup tag="ul" name="piece" :css="false" :dir="boxIsRtl ? 'rtl' : 'ltr'" aria-labelledby="screen" data-order="screen">
          <li v-for="piece in onScreen" :key="piece.at" class="piece" :data-color="(piece.number - 1) % 4"><b class="badge">{{ piece.number }}</b><bdo :dir="piece.rtl ? 'rtl' : 'ltr'" :lang="languageOf(piece.text)">{{ piece.text }}</bdo></li>
        </TransitionGroup>
        <h2 id="typed" :dir="boxIsRtl ? 'rtl' : 'ltr'">The order you typed</h2>
        <!-- From the side this text is read from. So when the numbers match the row above, the text is fine. -->
        <ol :dir="fromRight ? 'rtl' : 'ltr'" :class="{ across: fromRight !== boxIsRtl }" aria-labelledby="typed">
          <li v-for="(piece, i) in pieces" :key="piece.at" class="piece" :data-color="i % 4"><b class="badge">{{ i + 1 }}</b><bdi :lang="languageOf(piece.text)">{{ piece.text }}</bdi></li>
        </ol>
        <div ref="summary" class="verdict">
          <p v-if="pieces.length < 2">This all goes one way, so nothing can change places. Add some Hebrew, or a number.</p>
          <p v-else-if="mangled"><strong>Mangled.</strong> The numbers on the screen don't line up with the order you typed.</p>
          <p v-else><strong>Not mangled.</strong> The numbers line up.</p>
          <p v-if="hidden.length">There {{ hidden.length === 1 ? 'is a character' : `are ${hidden.length} characters` }} in here that you can't see: {{ [...new Set(hidden)].join(', ') }}.</p>
          <p v-if="full">That doesn't fit. The box holds {{ LIMIT }} characters.</p>
        </div>
      </div>
    </div>

    <fieldset class="row">
      <legend>Set the directionality of the box: <bdi><code>dir="{{ direction }}"</code></bdi></legend>
      <button v-for="d in directions" :key="d" type="button" :aria-pressed="direction === d" @click="direction = d"><code>{{ d }}</code></button>
    </fieldset>
    <AddText @add="add" />
    <p class="unseen" aria-live="polite">{{ spoken }}</p>
    <div class="unseen" aria-hidden="true"><p ref="ruler" class="ruler" :dir="direction">{{ text }}</p></div>
  </div>
</template>

<style scoped>
/* The box, and what it shows, are one piece. Same size and same side, so they can be compared. */
.play input[type="text"] { min-block-size: 72px; padding-inline: 18px; border-radius: 8px 8px 0 0; font-size: clamp(1.4rem, 3.4vi, 2.1rem); }
.orders h2:not(:first-child) { margin-block-start: 8px; }
ol, ul { position: relative; display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
ul { min-block-size: 52px; }
ol { min-block-size: 38px; }
/* On the same side as the row above, whichever side it counts from. */
.across { justify-content: flex-end; }
.piece { display: flex; gap: 8px; align-items: center; direction: ltr; min-block-size: 38px; padding-block: 2px; padding-inline: 6px 12px; border-radius: 6px; font-size: 1.1875rem; }
ul .piece { min-block-size: 52px; font-size: clamp(1.4rem, 3.4vi, 2.1rem); }
.piece :is(bdi, bdo) { min-inline-size: 0; overflow-wrap: anywhere; line-height: 1.3; white-space: pre-wrap; }
.verdict { display: grid; gap: 8px; min-block-size: 1.5em; }

@media (width <= 640px) {
  .verdict { min-block-size: 4.5em; }
}
@media (prefers-reduced-motion: no-preference) {
  .piece-move { transition: transform .5s cubic-bezier(.3, 1.3, .5, 1); }
}
</style>
