<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { textFrom, useCarried } from '../../play/carry'
import { LIMIT } from '../../play/order'
import { boxSettings, escaped, uncover } from '../../play/typing'

// Written in advance. Nothing here calls an AI, or anything else.
// What people type is only ever shown as text. It isn't sent or saved. See carry.ts for what happens on a flip.
const react = 'React היא ספרייה לבניית ממשקים.', install = 'כדי להתקין, הריצו `npm install` ואז פתחו את `./index.html`. זהו!'
const examples = [
  { key: 'word', name: 'English word first', lang: 'he', ask: 'מה זה React?', text: react },
  { key: 'code', name: 'With code', lang: 'he', ask: 'איך מתקינים את זה?', text: install },
  { key: 'two', name: 'Two paragraphs', lang: 'he', ask: 'מה זה React?', text: `${react}\n${install}` },
  { key: 'english', name: 'In English', lang: 'en', ask: 'What does שלום mean?', text: 'שלום means hello in Hebrew. It also means peace.' },
] as const
const ways = [
  { key: 'none', code: 'no dir', where: '' },
  { key: 'once', code: 'dir="auto"', where: 'on the whole answer' },
  { key: 'each', code: 'dir="auto"', where: 'on each paragraph' },
  { key: 'known', code: 'dir', where: 'from the known language' },
] as const
const languages = { he: { name: 'Hebrew', dir: 'rtl' }, en: { name: 'English', dir: 'ltr' } } as const
type Language = keyof typeof languages

const id = useId()
const example = shallowRef<typeof examples[number]>(examples[0])
const text = ref<string>(examples[0].text)
const way = ref<typeof ways[number]['key']>('once')
const language = ref<Language>('he')
const keepCode = ref(false)
const untouched = computed(() => text.value === example.value.text)

interface Part { text: string, code: boolean }
/** One paragraph for each line, and code between backticks. */
const paragraphs = computed<Part[][]>(() => text.value.split('\n').filter(line => line.trim())
  .map(line => line.split(/`([^`]+)`/).map((part, i) => ({ text: part, code: i % 2 === 1 })).filter(part => part.text)))
const length = computed(() => paragraphs.value.flat().reduce((sum, part) => sum + part.text.length, 0))

// The answer writes itself. The whole answer is there from the start, unseen, to keep its place.
const typed = ref(Infinity)
const shown = computed(() => {
  let left = typed.value
  const all = paragraphs.value.map(parts => parts.map((part) => {
    const now = part.text.slice(0, Math.max(0, left))
    left -= part.text.length
    return { ...part, text: now }
  }).filter(part => part.text))
  return all.filter((parts, i) => parts.length || i === 0)
})
let timer: ReturnType<typeof setTimeout> | undefined
const THINKING = 1200, LETTER = 35
const write = () => {
  clearTimeout(timer)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  typed.value = 0
  const next = () => {
    if (++typed.value < length.value) timer = setTimeout(next, LETTER)
    else typed.value = Infinity
  }
  timer = setTimeout(next, THINKING)
}
const finish = () => {
  clearTimeout(timer)
  typed.value = Infinity
}
onBeforeUnmount(() => clearTimeout(timer))

const pick = (next: typeof examples[number]) => {
  example.value = next
  text.value = next.text
  language.value = next.lang
  write()
}
const choose = (key: typeof way.value) => {
  way.value = key
  write()
}
const speak = (key: Language) => {
  language.value = key
  write()
}

const onAnswer = computed(() => way.value === 'once' ? { dir: 'auto' } : way.value === 'known' ? { lang: language.value, dir: languages[language.value].dir } : {})
const onParagraph = computed(() => way.value === 'each' ? { dir: 'auto' } : {})
const onCode = computed(() => keepCode.value ? { dir: 'ltr' } : {})
const html = (attributes: object) => Object.entries(attributes).map(([name, value]) => ` ${name}="${value}"`).join('')

// Which way did the browser send each paragraph? We ask it, and don't work it out ourselves.
const whole = ref<HTMLElement[]>([])
const went = ref<string[]>([])
const look = () => {
  went.value = [...whole.value[0]?.querySelectorAll('p') ?? []].map(p => getComputedStyle(p).direction)
}
onMounted(look)
watch([text, way, language, keepCode], () => nextTick(look), { flush: 'post' })

/** What auto looks at. It skips anything that has a direction of its own. */
const firstLetter = (parts: Part[]) => /\p{L}/u.exec(parts.filter(part => !part.code || !keepCode.value).map(part => part.text).join(''))?.[0]
const guesses = computed(() => {
  if (way.value === 'once') return [{ what: 'The answer', letter: firstLetter(paragraphs.value.flat()), dir: went.value[0] }]
  const many = paragraphs.value.length > 1
  return paragraphs.value.map((parts, i) => ({ what: many ? `Paragraph ${i + 1}` : 'The answer', letter: firstLetter(parts), dir: went.value[i] }))
})
const wrong = computed(() => untouched.value && went.value.some(dir => dir !== languages[example.value.lang].dir))
/** The dot at the start of ./index.html follows the Hebrew before it. */
const dotMoved = computed(() => untouched.value && !keepCode.value && paragraphs.value.some((parts, i) => went.value[i] === 'rtl' && parts.some(part => part.text === './index.html')))

useCarried(() => ({ example: example.value.key, lines: text.value.split('\n'), way: way.value, language: language.value, code: keepCode.value }), (state) => {
  example.value = examples.find(e => e.key === state.example) ?? examples[0]
  text.value = Array.isArray(state.lines) ? state.lines.map(textFrom).join('\n').slice(0, LIMIT) : example.value.text
  way.value = ways.find(w => w.key === state.way)?.key ?? 'once'
  language.value = state.language === 'en' ? 'en' : 'he'
  keepCode.value = state.code === true
})

const chat = ref<HTMLElement>()
const { type: _, ...areaSettings } = boxSettings
</script>

<template>
  <div class="play" @focusin="uncover($event, chat)">
    <fieldset class="row">
      <legend>Start with an answer</legend>
      <button v-for="e in examples" :key="e.key" type="button" :aria-pressed="untouched && example === e" @click="pick(e)">{{ e.name }}</button>
    </fieldset>

    <div class="sides">
      <div ref="chat" class="chat">
        <p class="me" :lang="example.lang" :dir="languages[example.lang].dir">{{ example.ask }}</p>
        <div class="ai">
          <div v-for="unseen in [true, false]" :key="String(unseen)" :ref="(el) => { if (unseen) whole = el ? [el as HTMLElement] : [] }" class="answer" :class="{ whole: unseen }" :aria-hidden="unseen || undefined" :data-answer="unseen ? undefined : ''" v-bind="onAnswer">
            <p v-for="(parts, i) in unseen ? paragraphs : shown" :key="i" v-bind="onParagraph"><span v-if="!unseen && typed === 0" class="dots" aria-hidden="true"><i /><i /><i /></span><template v-for="(part, j) in parts" :key="j"><code v-if="part.code" v-bind="onCode">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></p>
          </div>
        </div>
      </div>

      <div class="controls">
        <fieldset class="row">
          <legend>Which <code>dir</code> does the answer get?</legend>
          <button v-for="w in ways" :key="w.key" type="button" :aria-pressed="way === w.key" @click="choose(w.key)"><code>{{ w.code }}</code>{{ w.where && ` ${w.where}` }}</button>
        </fieldset>
        <fieldset v-if="way === 'known'" class="row">
          <legend>The app knows the answer is in</legend>
          <button v-for="(l, key) in languages" :key="key" type="button" :aria-pressed="language === key" @click="speak(key)">{{ l.name }}: <code>lang="{{ key }}" dir="{{ l.dir }}"</code></button>
        </fieldset>
        <label class="check"><input v-model="keepCode" type="checkbox"> <span><code>dir="ltr"</code> on every <code>&lt;code&gt;</code></span></label>
        <div class="says" role="status">
          <p v-if="way === 'none'">There's no <code>dir</code>, so the answer inherits the page's: <code>{{ went[0] }}</code>.</p>
          <p v-else-if="way === 'known'"><code>dir</code> is <code>{{ went[0] }}</code>, because the app knows it's in {{ languages[language].name }}. The first letter doesn't matter.</p>
          <template v-else>
            <p v-for="g in guesses" :key="g.what">{{ g.what }} <template v-if="g.letter">starts with the letter <b><bdi>{{ g.letter }}</bdi></b></template><template v-else>has no letters</template>, so <code>auto</code> means <code>{{ g.dir }}</code>.</p>
          </template>
          <p v-if="wrong"><strong>But this answer is in {{ languages[example.lang].name }}, and needs <code>{{ languages[example.lang].dir }}</code>.</strong></p>
          <p v-if="dotMoved">Look at <code dir="ltr">./index.html</code>, too. Its first dot is on the wrong side.</p>
        </div>
        <button type="button" class="again" @click="write">Write it again</button>
      </div>
    </div>

    <slot />

    <div>
      <label :for="`${id}-text`">Or write the answer yourself</label>
      <textarea :id="`${id}-text`" v-model="text" dir="auto" rows="4" v-bind="areaSettings" :aria-describedby="`${id}-how`" @input="finish" />
      <p :id="`${id}-how`" class="how">A new line starts a new paragraph. Put <code>`code`</code> between backticks.</p>
    </div>

    <div class="source">
      <h2>The HTML of the answer</h2>
      <code data-source><span>&lt;div{{ html(onAnswer) }}&gt;</span><span v-for="(parts, i) in paragraphs" :key="i" class="in">&lt;p{{ html(onParagraph) }}&gt;<template v-for="(part, j) in parts" :key="j"><template v-if="part.code">&lt;code{{ html(onCode) }}&gt;</template><bdi>{{ escaped(part.text) }}</bdi><template v-if="part.code">&lt;/code&gt;</template></template>&lt;/p&gt;</span><span>&lt;/div&gt;</span></code>
    </div>
  </div>
</template>

<style scoped>
.sides { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px clamp(24px, 4vi, 56px); align-items: start; }
.chat { display: grid; gap: 10px; padding: clamp(14px, 2vi, 24px); border: 2px solid var(--line-strong); border-radius: 16px; background: var(--card-2); }
.chat > * { padding: 14px 18px; border-radius: 14px; }
.me { justify-self: end; max-inline-size: 90%; background: var(--accent); color: var(--on-fill); }
.ai { display: grid; background: #fff; color: #111; font-size: clamp(1.25rem, 2vi, 1.5rem); line-height: 1.5; }
.answer { grid-area: 1 / 1; display: grid; gap: .6em; align-content: start; min-block-size: 3em; overflow-wrap: anywhere; }
.whole { visibility: hidden; }
.answer code { padding-inline: 4px; border-radius: 4px; background: #e9dcec; font-size: .92em; }
.answer code[dir] { unicode-bidi: isolate; }
.dots { display: inline-flex; gap: 6px; align-items: center; block-size: 1lh; }
.dots i { inline-size: 11px; block-size: 11px; border-radius: 50%; background: #a3126a; animation: think 1s infinite alternate; }
.dots i:nth-child(2) { animation-delay: .2s; }
.dots i:nth-child(3) { animation-delay: .4s; }
@keyframes think { to { opacity: .25; } }

.controls { display: grid; gap: 18px; justify-items: start; }
.play .check { display: flex; gap: 12px; align-items: center; min-block-size: 44px; padding: 0; font-weight: 400; }
.check input { flex: none; inline-size: 24px; block-size: 24px; margin: 0; accent-color: var(--secondary); }
.says { display: grid; gap: 8px; line-height: 1.5; }
.says :is(b, strong) { color: var(--ink); }
.says b { padding-inline: 8px; border-radius: 6px; background: var(--secondary); color: var(--on-fill); }
/* These are English and code together. As a whole they read left to right, also on rtl.wtf. Isolating only the code would send it to the other end. */
.controls .row button, .check span { direction: ltr; unicode-bidi: isolate; }
.says code, .how code { color: var(--secondary); font-size: 1.0625rem; }
.how { margin-block-start: 8px; color: var(--mute); font-size: 1.125rem; }
textarea { display: block; inline-size: 100%; padding: 12px 14px; resize: block; border: 2px solid var(--line-strong); border-radius: 8px; background: #fff; color: #111; line-height: 1.5; }
.source code { margin-block-start: 8px; padding: 14px 18px; border: 2px solid var(--line-strong); border-radius: 8px; background: var(--card-2); }
.source span { display: block; }
.source .in { padding-inline-start: 1.5em; }

@media (width <= 820px) {
  .sides { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  /* The answer stays in view while people change how it's shown. */
  .chat { position: sticky; z-index: 2; inset-block-start: 6px; gap: 6px; padding: 8px; }
  .chat > * { padding: 8px 12px; }
  .me { font-size: 1.125rem; }
  .ai { font-size: 1.1875rem; }
  .controls :is(input, button) { scroll-margin-block-start: 300px; }
}
@media (height <= 640px) {
  .chat { position: static; }
}
</style>
