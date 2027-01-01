<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { hiddenIn, LIMIT, measure, piecesOf, verdict, type Piece } from '../../play/order'

// What people type is only ever shown as text. It isn't sent, saved, or put in the address.
const examples = [
  { name: 'New user', text: 'דנה כהן 4821 joined', dir: 'ltr' },
  { name: 'Review', text: 'קפה תמר - 3 reviews', dir: 'ltr' },
  { name: 'Question', text: 'מה שלומך?', dir: 'ltr' },
  { name: 'Phone number', text: '+1 (555) 010-0199', dir: 'rtl' },
  { name: 'Math', text: '5 - 3 = 2', dir: 'rtl' },
  { name: 'English', text: 'Try things out here!', dir: 'rtl' },
  { name: 'Lots of numbers', text: 'English 1 2 3 עברית 1 2 3 English', dir: 'ltr' },
] as const
const hebrew = [
  { text: 'שלום', means: 'hello' },
  { text: 'דנה', means: 'Dana, a name' },
  { text: 'מה שלומך?', means: 'how are you?' },
]
const others = ['hello', '2027', '5 - 3', '₪50', '!', '😀']
const directions = [['ltr', 'Left to right'], ['rtl', 'Right to left'], ['auto', 'Auto']] as const

const id = useId()
const text = ref<string>(examples[0].text)
const direction = ref<'ltr' | 'rtl' | 'auto'>(examples[0].dir)
const pieces = ref<Piece[]>([])
const full = ref(false)
const box = ref<HTMLInputElement>()
const ruler = ref<HTMLElement>()

const look = () => {
  if (ruler.value) pieces.value = piecesOf(measure(ruler.value), getComputedStyle(ruler.value).direction === 'rtl')
}
onMounted(look)
watch([text, direction], look, { flush: 'post' })
watch(text, () => { full.value = false })

const onScreen = computed(() => pieces.value.map((piece, i) => ({ ...piece, number: i + 1 })).sort((a, b) => a.place - b.place))
const result = computed(() => verdict(pieces.value))
const hidden = computed(() => hiddenIn(text.value))
const languageOf = (text: string) => /[\u0590-\u05FF]/.test(text) ? 'he' : /[\u0600-\u06FF]/.test(text) ? 'ar' : undefined

const start = (example: typeof examples[number]) => {
  text.value = example.text
  direction.value = example.dir
}

/** Adds a text where the cursor is, with a space around it if it needs one. */
const add = async (piece: string) => {
  const from = box.value?.selectionStart ?? text.value.length, to = box.value?.selectionEnd ?? from
  const before = text.value.slice(0, from), after = text.value.slice(to)
  const added = (before && !/\s$/.test(before) && piece !== '!' ? ' ' : '') + piece + (after && !/^\s/.test(after) ? ' ' : '')
  if (before.length + added.length + after.length > LIMIT) {
    full.value = true
    return
  }
  text.value = before + added + after
  await nextTick()
  box.value?.setSelectionRange(from + added.length, from + added.length)
}

// Screen readers hear the result once people stop typing, not after every letter.
const summary = ref<HTMLElement>()
const spoken = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
watch([pieces, hidden, full], () => {
  clearTimeout(timer)
  timer = setTimeout(() => { spoken.value = summary.value?.textContent ?? '' }, 1000)
}, { flush: 'post' })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="play">
    <fieldset class="row">
      <legend>Start with an example</legend>
      <button v-for="e in examples" :key="e.name" type="button" :aria-pressed="text === e.text && direction === e.dir" @click="start(e)">{{ e.name }}</button>
    </fieldset>

    <div class="typing">
      <label :for="id">Or type your own</label>
      <input :id="id" ref="box" v-model="text" :dir="direction" :maxlength="LIMIT" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      <fieldset class="row">
        <legend>No Hebrew keyboard? Add some</legend>
        <button v-for="h in hebrew" :key="h.text" type="button" @click="add(h.text)"><bdi lang="he">{{ h.text }}</bdi> <span class="means"><bdi>{{ h.means }}</bdi></span></button>
        <button v-for="o in others" :key="o" type="button" @click="add(o)"><bdi>{{ o }}</bdi></button>
      </fieldset>
      <fieldset class="row">
        <legend>Which way does the box go?</legend>
        <button v-for="[value, name] in directions" :key="value" type="button" :aria-pressed="direction === value" @click="direction = value">{{ name }}</button>
      </fieldset>
    </div>

    <div class="orders">
      <h2 id="typed">The order you typed</h2>
      <ol aria-labelledby="typed">
        <li v-for="(piece, i) in pieces" :key="piece.at" class="piece" :data-color="i % 4"><b>{{ i + 1 }}</b><bdi :lang="languageOf(piece.text)">{{ piece.text }}</bdi></li>
      </ol>
      <h2 id="screen">What's on the screen, from left to right</h2>
      <!-- The screen has a real left side, on both sites. Pieces slide when they move, and come and go at once. -->
      <TransitionGroup tag="ul" name="piece" :css="false" dir="ltr" aria-labelledby="screen" data-order="screen">
        <li v-for="piece in onScreen" :key="piece.at" class="piece" :data-color="(piece.number - 1) % 4"><b>{{ piece.number }}</b><bdo :dir="piece.rtl ? 'rtl' : 'ltr'" :lang="languageOf(piece.text)">{{ piece.text }}</bdo></li>
      </TransitionGroup>
      <div ref="summary" class="verdict">
        <p v-if="result.kind === 'one'">This all goes one way, so nothing can change places. Add some Hebrew, or a number.</p>
        <p v-else-if="result.kind === 'left'"><strong>In order, if you read from the left.</strong> Starting from the right, it's backwards.</p>
        <p v-else-if="result.kind === 'right'"><strong>In order, if you read from the right.</strong> Starting from the left, it's backwards.</p>
        <p v-else><strong>Out of order, whichever side you start from.</strong> From the left, it goes <bdi dir="ltr">{{ result.fromLeft.join(', ') }}</bdi>.</p>
        <p v-if="hidden.length">There {{ hidden.length === 1 ? 'is a character' : `are ${hidden.length} characters` }} in here that you can't see: {{ [...new Set(hidden)].join(', ') }}.</p>
        <p v-if="full">That doesn't fit. The box holds {{ LIMIT }} characters.</p>
      </div>
    </div>
    <p class="unseen" aria-live="polite">{{ spoken }}</p>
    <div class="unseen" aria-hidden="true"><p ref="ruler" class="ruler" :dir="direction">{{ text }}</p></div>
  </div>
</template>

<style scoped>
.play { display: grid; gap: clamp(28px, 4vi, 44px); font-size: 1.25rem; }
.row { display: flex; flex-wrap: wrap; gap: 8px; min-inline-size: 0; padding: 0; border: 0; }
legend, label { padding: 0 0 10px; color: var(--ink); font-weight: 700; }
button { min-block-size: 48px; padding-inline: 16px; border: 2px solid var(--line-strong); border-radius: 8px; background: none; color: var(--ink); font-weight: 700; cursor: pointer; }
button[aria-pressed="true"] { background: var(--ink); color: var(--on-fill); }
.means { margin-inline-start: 6px; color: var(--mute); font-weight: 400; }
.typing { display: grid; gap: 22px; }
label { padding: 0; margin-block-end: -10px; }
input { inline-size: 100%; min-block-size: 76px; padding-inline: 20px; border: 2px solid var(--line-strong); border-radius: 8px; background: #fff; color: #111; font-size: clamp(1.4rem, 3.4vi, 2.2rem); }
.orders { display: grid; gap: 14px; }
h2 { margin: 0; font-family: var(--text); font-size: 1.25rem; font-weight: 700; font-stretch: normal; line-height: 1.4; }
h2:not(:first-child) { margin-block-start: 14px; }
ol, ul { position: relative; display: flex; flex-wrap: wrap; gap: 8px; min-block-size: 64px; margin: 0; padding: 0; list-style: none; }
.piece { display: flex; gap: 12px; align-items: center; min-inline-size: 0; min-block-size: 64px; padding-block: 8px; padding-inline: 10px 18px; border-radius: 8px; background: var(--accent); color: var(--on-fill); font-size: clamp(1.3rem, 2.6vi, 1.8rem); }
.piece[data-color="1"] { background: var(--secondary); }
.piece[data-color="2"] { background: var(--primary); }
.piece[data-color="3"] { background: var(--ink); }
.piece b { flex: none; display: grid; place-items: center; inline-size: 1.9em; block-size: 1.9em; border-radius: 50%; background: var(--on-fill); color: #fff; font-size: 1.0625rem; }
.piece :is(bdi, bdo) { min-inline-size: 0; overflow-wrap: anywhere; font-weight: 700; white-space: pre-wrap; }
.verdict { display: grid; gap: 10px; min-block-size: 3.2em; margin-block-start: 8px; font-size: 1.3125rem; line-height: 1.5; }
.verdict p { margin: 0; }
.ruler { inline-size: max-content; font-size: 24px; font-variant-ligatures: none; white-space: pre; }

@media (width <= 640px) {
  button { padding-inline: 12px; }
}
@media (prefers-reduced-motion: no-preference) {
  .piece-move { transition: transform .5s cubic-bezier(.3, 1.3, .5, 1); }
}
</style>
