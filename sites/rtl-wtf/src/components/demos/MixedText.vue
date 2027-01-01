<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { hiddenIn, isMangled, LIMIT, measure, piecesOf, readFromRight, type Piece } from '../../play/order'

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

// Screen readers hear the result once people stop typing, not after every letter. They also hear the numbers,
// so a new result never sounds like the old one.
const summary = ref<HTMLElement>()
const spoken = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
watch([pieces, hidden, full], () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    const numbers = [...onScreen.value].sort((a, b) => a.place - b.place).map(p => p.number).join(', ')
    spoken.value = `${summary.value?.textContent ?? ''}${pieces.value.length > 1 ? ` On the screen, from the left: ${numbers}.` : ''}`
  }, 1000)
}, { flush: 'post' })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="play">
    <fieldset class="row">
      <legend>Start with an example</legend>
      <button v-for="e in examples" :key="e.name" type="button" :aria-pressed="text === e.text && direction === e.dir" @click="start(e)">{{ e.name }}</button>
    </fieldset>

    <div>
      <label :for="id">Or type your own</label>
      <input :id="id" ref="box" v-model="text" :dir="direction" :maxlength="LIMIT" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      <div class="orders">
        <h2 id="screen" :dir="boxIsRtl ? 'rtl' : 'ltr'">What's on the screen</h2>
        <!-- Pieces slide when they move, and come and go at once. -->
        <TransitionGroup tag="ul" name="piece" :css="false" :dir="boxIsRtl ? 'rtl' : 'ltr'" aria-labelledby="screen" data-order="screen">
          <li v-for="piece in onScreen" :key="piece.at" class="piece" :data-color="(piece.number - 1) % 4"><b>{{ piece.number }}</b><bdo :dir="piece.rtl ? 'rtl' : 'ltr'" :lang="languageOf(piece.text)">{{ piece.text }}</bdo></li>
        </TransitionGroup>
        <h2 id="typed" :dir="boxIsRtl ? 'rtl' : 'ltr'">The order you typed</h2>
        <!-- From the side this text is read from. So when the numbers match the row above, the text is fine. -->
        <ol :dir="fromRight ? 'rtl' : 'ltr'" :class="{ across: fromRight !== boxIsRtl }" aria-labelledby="typed">
          <li v-for="(piece, i) in pieces" :key="piece.at" class="piece" :data-color="i % 4"><b>{{ i + 1 }}</b><bdi :lang="languageOf(piece.text)">{{ piece.text }}</bdi></li>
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
    <fieldset class="row">
      <legend>No Hebrew keyboard? Add some</legend>
      <button v-for="h in hebrew" :key="h.text" type="button" @click="add(h.text)"><bdi lang="he">{{ h.text }}</bdi> <span class="means"><bdi>{{ h.means }}</bdi></span></button>
      <button v-for="o in others" :key="o" type="button" @click="add(o)"><bdi>{{ o }}</bdi></button>
    </fieldset>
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
label { display: block; }
legend code { color: var(--secondary); }
/* The box, and what it shows, are one piece. Same size and same side, so they can be compared. */
input { display: block; inline-size: 100%; min-block-size: 72px; padding-inline: 18px; border: 2px solid var(--line-strong); border-radius: 8px 8px 0 0; background: #fff; color: #111; font-size: clamp(1.4rem, 3.4vi, 2.1rem); }
input:focus-visible { position: relative; }
.orders { display: grid; gap: 6px; padding: 14px 18px 18px; border: 2px solid var(--line-strong); border-block-start: 0; border-radius: 0 0 8px 8px; background: var(--card-2); }
h2 { margin: 0; color: var(--soft); font-family: var(--text); font-size: 1.0625rem; font-weight: 400; font-stretch: normal; line-height: 1.4; }
h2:not(:first-child) { margin-block-start: 8px; }
ol, ul { position: relative; display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
ul { min-block-size: 52px; }
ol { min-block-size: 38px; }
/* On the same side as the row above, whichever side it counts from. */
.across { justify-content: flex-end; }
.piece { display: flex; gap: 8px; align-items: center; direction: ltr; min-block-size: 38px; padding-block: 2px; padding-inline: 6px 12px; border-radius: 6px; background: var(--accent); color: var(--on-fill); font-size: 1.1875rem; }
ul .piece { min-block-size: 52px; font-size: clamp(1.4rem, 3.4vi, 2.1rem); }
.piece[data-color="1"] { background: var(--secondary); }
.piece[data-color="2"] { background: var(--primary); }
.piece[data-color="3"] { background: var(--ink); }
.piece b { flex: none; display: grid; place-items: center; min-inline-size: 26px; block-size: 26px; border-radius: 13px; background: var(--on-fill); color: #fff; font-size: 1.0625rem; line-height: 1; }
.piece :is(bdi, bdo) { min-inline-size: 0; overflow-wrap: anywhere; line-height: 1.3; white-space: pre-wrap; }
.verdict { display: grid; gap: 8px; min-block-size: 1.5em; margin-block-start: 10px; line-height: 1.5; }
.verdict p { margin: 0; }
.ruler { inline-size: max-content; font-size: 24px; font-variant-ligatures: none; white-space: pre; }

@media (width <= 640px) {
  button { padding-inline: 12px; }
  .verdict { min-block-size: 4.5em; }
}
@media (prefers-reduced-motion: no-preference) {
  .piece-move { transition: transform .5s cubic-bezier(.3, 1.3, .5, 1); }
}
</style>
