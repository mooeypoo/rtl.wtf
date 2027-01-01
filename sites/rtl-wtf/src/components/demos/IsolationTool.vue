<script setup lang="ts">
import { computed, onMounted, reactive, ref, useId, watch } from 'vue'
import { hiddenIn, LIMIT, measure } from '../../play/order'
import { boxSettings, insert, useSpoken } from '../../play/typing'
import AddText from './AddText.vue'

// What people type is only ever shown as text. It isn't sent, saved, or put in the address.
// Photos go wrong on both sites. The others only on one, which is the point of flipping the page.
const examples = [
  { name: 'Photos', texts: ['דנה', '12 photos', 'Blue Door'] },
  { name: 'New user', texts: ['דנה כהן', '4821', 'joined'] },
  { name: 'In stock', texts: ['Blue tent', '250', 'במלאי'] },
  { name: 'Long names', texts: ['Test string', 'עברית עם אנגלית (english parenthetical)', 'ויקידאטא Q12345'], parens: 1 },
]
const fieldsOf = (example: typeof examples[number]) => example.texts.map((text, i) => ({ text, parens: example.parens === i, bdi: true }))

const id = useId()
const fields = reactive(fieldsOf(examples[0]!))
const wrap = (text: string, parens: boolean) => parens ? `(${text})` : text
/** The same pieces three ways. The last one isn't shown: it's what the others should look like. */
const versions = ['glued', 'tagged', 'right'] as const
const tagOf = (version: typeof versions[number], bdi: boolean) => version === 'right' || (version === 'tagged' && bdi) ? 'bdi' : 'span'
const code = {
  glued: computed(() => fields.map((f, i) => wrap(`piece${i + 1}`, f.parens)).join(' ')),
  tagged: computed(() => fields.map((f, i) => `<${tagOf('tagged', f.bdi)}>${wrap(`piece${i + 1}`, f.parens)}</${tagOf('tagged', f.bdi)}>`).join(' ')),
}
const shown = [
  { version: 'glued', title: 'All in one string', code: code.glued },
  { version: 'tagged', title: 'Each piece in its own tag', code: code.tagged },
] as const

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
  <div class="play">
    <fieldset class="row">
      <legend>Start with an example</legend>
      <button v-for="e in examples" :key="e.name" type="button" :aria-pressed="isExample(e)" @click="start(e)">{{ e.name }}</button>
    </fieldset>

    <div class="fields">
      <!-- The <bdi> labels aren't isolated, on purpose: the page points at them. -->
      <fieldset v-for="(field, i) in fields" :key="i">
        <legend><b class="badge" :data-color="i">{{ i + 1 }}</b> Piece {{ i + 1 }}</legend>
        <label class="unseen" :for="`${id}-${i}`">Text of piece {{ i + 1 }}</label>
        <input :id="`${id}-${i}`" ref="boxes" v-model="field.text" dir="auto" v-bind="boxSettings" @focus="last = i">
        <label class="check"><input v-model="field.parens" type="checkbox"> Wrap with parentheses</label>
        <label class="check"><input v-model="field.bdi" type="checkbox"> Wrap with &lt;bdi&gt;</label>
      </fieldset>
    </div>

    <div class="results">
      <section v-for="{ version, title, code: source } in shown" :key="version" :aria-labelledby="`${id}-${version}`">
        <h2 :id="`${id}-${version}`">{{ title }}</h2>
        <p class="source"><code>{{ source.value }}</code></p>
        <p class="shown" :data-result="version"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<component :is="tagOf(version, f.bdi)" :data-color="i">{{ wrap(f.text, f.parens) }}</component></template></p>
        <div class="orders">
          <p class="numbers"><span>The pieces, in order:</span> <b v-for="(n, i) in results[version].order" :key="i" class="badge" :data-color="n - 1">{{ n }}</b></p>
          <p class="verdict"><strong>{{ say(results[version].mangled) }}</strong> {{ results[version].mangled ? 'Some of it isn\'t where it belongs.' : 'Every piece is whole, and in its place.' }}</p>
        </div>
      </section>
    </div>
    <p v-if="hidden.length">There {{ hidden.length === 1 ? 'is a character' : `are ${hidden.length} characters` }} in here that you can't see: {{ [...new Set(hidden)].join(', ') }}.</p>
    <p v-if="full">That doesn't fit. Each box holds {{ LIMIT }} characters.</p>

    <AddText :to="` to piece ${last + 1}`" @add="add" />
    <p class="unseen" aria-live="polite">{{ spoken }}</p>
    <div class="unseen" aria-hidden="true"><p v-for="version in versions" :key="version" ref="rulers" class="ruler"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<component :is="tagOf(version, f.bdi)">{{ wrap(f.text, f.parens) }}</component></template></p></div>
  </div>
</template>

<style scoped>
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.fields fieldset { padding: 0; border: 0; }
.fields legend { display: flex; gap: 10px; align-items: center; }
.check { display: flex; gap: 12px; align-items: center; min-block-size: 46px; padding: 0; font-weight: 400; }
.check input { flex: none; inline-size: 24px; block-size: 24px; min-block-size: 0; margin: 0; accent-color: var(--secondary); }
.results { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 24px; }
.results section { display: grid; grid-template-rows: auto auto 1fr auto; align-content: start; }
.results h2 { color: var(--ink); font-size: 1.25rem; font-weight: 700; }
.source { padding-block: 4px 12px; overflow-wrap: anywhere; }
.source code { direction: ltr; unicode-bidi: isolate; color: var(--secondary); font-size: 1.0625rem; }
.shown { padding: 16px 18px; border: 2px solid var(--line-strong); border-radius: 8px 8px 0 0; background: #fff; color: #111; font-size: clamp(1.4rem, 2.6vi, 1.8rem); line-height: 1.7; overflow-wrap: anywhere; }
.shown [data-color] { padding-block: 5px; border-radius: 4px; }
.numbers { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-block-size: 32px; }
.numbers span { margin-inline-end: 6px; }

@media (width <= 820px) {
  .fields, .results { grid-template-columns: minmax(0, 1fr); }
}
</style>
