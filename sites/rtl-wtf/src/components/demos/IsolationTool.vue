<script setup lang="ts">
import { computed, onMounted, reactive, ref, useId, watch } from 'vue'
import { hiddenIn, LIMIT, measure } from '../../play/order'
import { boxSettings, insert, useSpoken } from '../../play/typing'
import AddText from './AddText.vue'

// What people type is only ever shown as text. It isn't sent, saved, or put in the address.
// Photos go wrong on both sites. The others only on one, which is the point of flipping the page.
const examples = [
  { name: 'Photos', about: 'In a photo app: who, how many, where.', texts: ['דנה', '12 photos', 'Blue Door'] },
  { name: 'New user', about: 'A notice: who, their number, what they did.', texts: ['דנה כהן', '4821', 'joined'] },
  { name: 'In stock', about: 'In a store: what, how many, in stock.', texts: ['Blue tent', '250', 'במלאי'] },
  { name: 'Names', about: 'Three names, one in both languages.', texts: ['Test string', 'עברית עם אנגלית (english parenthetical)', 'ויקידאטא Q12345'], parens: 1 },
]
const fieldsOf = (example: typeof examples[number]) => example.texts.map((text, i) => ({ text, parens: example.parens === i, bdi: true }))

const id = useId()
const fields = reactive(fieldsOf(examples[0]!))
const wrap = (text: string, parens: boolean) => parens ? `(${text})` : text
/** The same pieces three ways. The last one isn't shown: it's what the others should look like. */
const versions = ['glued', 'tagged', 'right'] as const
const tagOf = (version: typeof versions[number], bdi: boolean) => version === 'right' || (version === 'tagged' && bdi) ? 'bdi' : 'span'
const shown = [
  { version: 'glued', title: 'All in one string' },
  { version: 'tagged', title: 'Each piece in its own tag' },
] as const
/** The way someone would write it in HTML. */
const escaped = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

const rulers = ref<HTMLElement[]>([])
const results = reactive({ glued: { order: [] as number[], mangled: false }, tagged: { order: [] as number[], mangled: false } })
const look = () => {
  const lines = rulers.value.map((ruler) => {
    const glyphs = [...ruler.children].flatMap((piece, field) => measure(piece as HTMLElement).map((g, i) => ({ ...g, field, id: `${field}-${i}` })))
    return glyphs.filter(g => g.width > 0 && g.text.trim()).sort((a, b) => a.left - b.left)
  })
  const [glued, tagged, right] = lines
  if (!glued || !tagged || !right) return
  const pageIsRtl = getComputedStyle(rulers.value[0]!).direction === 'rtl'
  for (const [name, line] of [['glued', glued], ['tagged', tagged]] as const) {
    const order = line.map(g => g.field + 1).filter((n, i, all) => n !== all[i - 1])
    results[name].order = pageIsRtl ? order.reverse() : order
    results[name].mangled = line.some((g, i) => g.id !== right[i]!.id)
  }
}
onMounted(look)
watch(fields, look, { flush: 'post' })

const start = (example: typeof examples[number]) => { fieldsOf(example).forEach((field, i) => Object.assign(fields[i]!, field)) }
const isExample = (example: typeof examples[number]) => JSON.stringify(fieldsOf(example)) === JSON.stringify(fields)

const about = computed(() => examples.find(isExample)?.about ?? 'Your own sentence.')
/** The preview stays in view while the pieces change, unless it's so long that it would cover them. */
const stays = computed(() => fields.reduce((sum, f) => sum + f.text.length, 0) <= 50)

const preview = ref<HTMLElement>()
/** Safari doesn't scroll to a field that's only partly behind the preview. Only for the keyboard: scrolling during a click would miss it. */
const uncover = ({ target }: FocusEvent) => requestAnimationFrame(() => {
  const field = target as HTMLElement
  if (!preview.value || preview.value.contains(field) || !field.matches(':focus-visible')) return
  const covered = preview.value.getBoundingClientRect().bottom + 12 - field.getBoundingClientRect().top
  if (covered > 0 && preview.value.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) scrollBy(0, -covered)
})

const boxes = ref<HTMLInputElement[]>([])
const last = ref(0)
const full = ref(false)
const add = (piece: string) => {
  const field = fields[last.value]!
  full.value = !insert(piece, field.text, boxes.value[last.value], (added) => { field.text = added })
}
const hidden = computed(() => hiddenIn(fields.map(f => f.text).join('')))

const say = (mangled: boolean) => mangled ? 'Mangled.' : 'Not mangled.'
const spoken = useSpoken([fields, full], () => shown.map(({ version, title }) => `${title}: ${say(results[version].mangled)} ${results[version].order.join(', ')}.`).join(' '))
</script>

<template>
  <div class="play isolation" @focusin="uncover">
    <div class="examples">
      <fieldset class="row">
        <legend>Start with an example</legend>
        <button v-for="e in examples" :key="e.name" type="button" :aria-pressed="isExample(e)" @click="start(e)">{{ e.name }}</button>
      </fieldset>
      <p class="about">{{ about }}</p>
    </div>

    <div ref="preview" class="results" :class="{ stays }">
      <section v-for="{ version, title } in shown" :key="version" :aria-labelledby="`${id}-${version}`">
        <div class="head">
          <h2 :id="`${id}-${version}`">{{ title }}</h2>
          <p class="numbers"><span class="unseen">The pieces, in order:</span> <b v-for="(n, i) in results[version].order" :key="i" class="badge" :data-color="n - 1">{{ n }}</b></p>
          <p class="verdict"><strong>{{ say(results[version].mangled) }}</strong></p>
        </div>
        <p class="shown" :data-result="version"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<component :is="tagOf(version, f.bdi)" :data-color="i">{{ wrap(f.text, f.parens) }}</component></template></p>
        <div class="orders">
          <!-- Each piece is isolated here, so the code itself stays readable. -->
          <p class="source"><span class="unseen">The HTML:</span> <code :data-source="version">&lt;p&gt;<template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<template v-if="version === 'tagged'">&lt;{{ tagOf(version, f.bdi) }}&gt;</template><bdi :data-color="i">{{ escaped(wrap(f.text, f.parens)) }}</bdi><template v-if="version === 'tagged'">&lt;/{{ tagOf(version, f.bdi) }}&gt;</template></template>&lt;/p&gt;</code></p>
        </div>
      </section>
    </div>

    <div class="pieces">
      <h2>Change the pieces</h2>
      <div class="fields">
        <!-- The <bdi> labels aren't isolated, on purpose: the page points at them. -->
        <fieldset v-for="(field, i) in fields" :key="i">
          <legend class="unseen">Piece {{ i + 1 }}</legend>
          <div class="text">
            <b class="badge" :data-color="i" aria-hidden="true">{{ i + 1 }}</b>
            <label class="unseen" :for="`${id}-${i}`">Text of piece {{ i + 1 }}</label>
            <input :id="`${id}-${i}`" ref="boxes" v-model="field.text" dir="auto" v-bind="boxSettings" @focus="last = i">
          </div>
          <div class="checks">
            <label class="check"><input v-model="field.bdi" type="checkbox"> Wrap with &lt;bdi&gt;</label>
            <label class="check"><input v-model="field.parens" type="checkbox"> Parentheses</label>
          </div>
        </fieldset>
      </div>
      <p v-if="hidden.length">There {{ hidden.length === 1 ? 'is a character' : `are ${hidden.length} characters` }} in here that you can't see: {{ [...new Set(hidden)].join(', ') }}.</p>
      <p v-if="full">That doesn't fit. Each box holds {{ LIMIT }} characters.</p>
    </div>

    <AddText :to="` to piece ${last + 1}`" @add="add" />

    <p class="unseen" aria-live="polite">{{ spoken }}</p>
    <div class="unseen" aria-hidden="true"><p v-for="version in versions" :key="version" ref="rulers" class="ruler"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<component :is="tagOf(version, f.bdi)">{{ wrap(f.text, f.parens) }}</component></template></p></div>
  </div>
</template>

<style scoped>
/* A grid item can only stick inside its parent, so the whole tool is one grid. */
.isolation { gap: 16px; }
.isolation h2 { color: var(--ink); font-size: 1.25rem; font-weight: 700; }
.about { margin-block-start: 10px; color: var(--soft); }

.results { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; padding-block: 12px; background: var(--bg); }
.stays { position: sticky; z-index: 2; inset-block-start: 0; }
.results section { display: grid; grid-template-rows: auto auto 1fr; }
.head { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; padding-block-end: 6px; }
.shown { padding: 8px 18px; border: 2px solid var(--line-strong); border-radius: 8px 8px 0 0; background: #fff; color: #111; font-size: clamp(1.4rem, 2.6vi, 1.8rem); line-height: 1.7; overflow-wrap: anywhere; }
.shown [data-color] { padding-block: 5px; border-radius: 4px; }
.play .orders { align-content: start; padding-block: 8px; }
.head h2 { margin-inline-end: auto; }
.numbers { display: flex; flex-wrap: wrap; gap: 6px; }
.source code { display: block; direction: ltr; text-align: start; color: var(--ink); font-size: 1.0625rem; line-height: 1.5; overflow-wrap: anywhere; }
.source [data-color] { padding-block: 1px; border-radius: 3px; }
.play .verdict { margin: 0; }

.pieces { display: grid; gap: 16px; }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 24px; }
.fields fieldset { min-inline-size: 0; padding: 0; border: 0; }
.text { display: flex; gap: 10px; align-items: center; }
.play .text input { flex: 1; min-inline-size: 0; }
.checks { display: flex; flex-wrap: wrap; column-gap: 24px; padding-inline-start: 38px; }
.play .check { display: flex; gap: 10px; align-items: center; min-block-size: 48px; padding: 0; font-weight: 400; }
.check input { flex: none; inline-size: 24px; block-size: 24px; margin: 0; accent-color: var(--secondary); }

/* Focus never hides behind the preview. */
.pieces input, .isolation :deep(.row button) { scroll-margin-block-start: 290px; }

@media (width <= 820px) {
  .fields, .results { grid-template-columns: minmax(0, 1fr); }
  .fields { gap: 10px; }
}

@media (width <= 640px) {
  .isolation { gap: 10px; }
  .examples .row { gap: 6px; }
  .examples button { padding-inline: 8px; font-size: 1.0625rem; }
  .about { margin-block-start: 10px; font-size: 1.125rem; }
  .results { padding-block: 8px; }
  .head { padding-block-end: 3px; font-size: 1.125rem; }
  .results h2 { font-size: inherit; }
  .shown { padding: 3px 12px; font-size: 1.375rem; }
  .play .orders { padding: 6px 12px; }
  .numbers { display: none; }
  .checks { column-gap: 16px; font-size: 1.125rem; }
}

/* A phone on its side has no room for both. */
@media (height <= 560px) {
  .stays { position: static; }
  .pieces input, .isolation :deep(.row button) { scroll-margin-block-start: 0; }
}
</style>
