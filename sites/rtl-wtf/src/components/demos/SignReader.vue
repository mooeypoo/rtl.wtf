<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, shallowRef, useId, watch } from 'vue'
import { textFrom, useCarried } from '../../play/carry'
import { boxSettings, uncover, useSpoken } from '../../play/typing'

// What people type is only ever shown as text. It isn't sent or saved. See carry.ts for what happens on a flip.
const signs = [
  { key: 'hours', name: 'A shop', from: '23:00', to: '06:00', he: { before: 'סגור', after: '' }, en: { before: 'Closed', after: '' }, means: '"סגור" means closed.' },
  { key: 'ages', name: 'A toy', from: '6', to: '36', he: { before: 'לגילאי', after: 'חודשים' }, en: { before: 'Ages', after: 'months' }, means: 'It says "for ages", two numbers, and "months".' },
] as const
const betweens = [
  { key: 'hyphen', text: '-', name: 'Short dash' },
  { key: 'dash', text: '–', name: 'Long dash' },
  { key: 'word', text: '', name: 'The word "to"' },
] as const

const id = useId()
const sign = shallowRef<typeof signs[number]>(signs[0])
const numbers = reactive({ from: '23:00', to: '06:00' })
const language = ref<'he' | 'en'>('he')
const between = shallowRef<typeof betweens[number]>(betweens[0])
const spaces = ref(false)

const words = computed(() => sign.value[language.value])
const middle = computed(() => between.value.key === 'word'
  ? language.value === 'he' ? ' עד ' : ' to '
  : spaces.value ? ` ${between.value.text} ` : between.value.text)
const rest = computed(() => words.value.after && ` ${words.value.after}`)

const pick = (next: typeof signs[number]) => {
  sign.value = next
  numbers.from = next.from
  numbers.to = next.to
}

// Which number did the browser put on the right? Everything else follows from that.
const from = ref<HTMLElement>()
const to = ref<HTMLElement>()
const firstIsRight = ref(false)
const look = () => {
  if (from.value && to.value) firstIsRight.value = from.value.getBoundingClientRect().left > to.value.getBoundingClientRect().left
}
onMounted(look)
watch([numbers, language, between, spaces, sign], look, { flush: 'post' })

// What's above the controls grows and shrinks with the sign. The controls stay where they are, under people's fingers.
const board = ref<HTMLElement>()
const controls = ref<HTMLElement>()
watch([numbers, language, between, spaces, sign], async () => {
  const before = controls.value?.getBoundingClientRect().top
  await nextTick()
  // The readings change once more, after the numbers were measured.
  await nextTick()
  if (before !== undefined && scrollY > 0) scrollBy({ top: controls.value!.getBoundingClientRect().top - before, behavior: 'instant' })
})

/** The hours from one time to another, as 24 yes or no. Nothing if they aren't whole hours. */
const hoursOf = (start: string, end: string) => {
  const [a, b] = [start, end].map(t => /^([01]?\d|2[0-3]):00$/.exec(t.trim())?.[1]).map(Number)
  if (sign.value.key !== 'hours' || a === undefined || b === undefined || Number.isNaN(a) || Number.isNaN(b) || a === b) return
  const length = (b - a + 24) % 24
  return { length, closed: Array.from({ length: 24 }, (_, hour) => (hour - a + 24) % 24 < length) }
}
const readings = computed(() => {
  const typed = [numbers.from, numbers.to] as const, turned = [numbers.to, numbers.from] as const
  const all = between.value.key === 'word' || language.value === 'en'
    ? [{ key: 'only', title: language.value === 'en' ? 'In English, everybody starts from the left' : 'With a word, everybody reads it the same way', pair: typed }]
    : [
        { key: 'right', title: 'If you start from the right, like the Hebrew', pair: firstIsRight.value ? typed : turned },
        { key: 'left', title: 'If you start from the left, like a number', pair: firstIsRight.value ? turned : typed },
      ]
  return all.map(r => ({ ...r, meant: r.pair === typed, hours: hoursOf(...r.pair) }))
})
const say = (pair: readonly [string, string]) => sign.value.key === 'hours' ? `Closed from ${pair[0]} to ${pair[1]}` : `From ${pair[0]} to ${pair[1]} months`

// The question is about the sign as it was at first. Once someone changes the sign, they have their own questions.
const answers = [
  { key: 'night', text: 'At night', reply: 'You started the hours from the left, and that\'s what the shop meant. But someone who keeps reading from the right, like the rest of the sign, thinks it\'s closed all day.' },
  { key: 'day', text: 'All day', reply: 'You started the hours from the right, like the rest of the sign. The shop meant at night. It typed 23:00 first, and the browser put it on the left.' },
  { key: 'unsure', text: 'I can\'t tell', reply: 'Nobody can. It depends on which side you start the hours from, and the sign doesn\'t say. The shop meant at night.' },
] as const
const answer = shallowRef<typeof answers[number]>()
const untouched = computed(() => sign.value.key === 'hours' && language.value === 'he' && between.value.key === 'hyphen' && !spaces.value && numbers.from === '23:00' && numbers.to === '06:00')

useCarried(() => ({ sign: sign.value.key, ...numbers, language: language.value, between: between.value.key, spaces: spaces.value, answer: answer.value?.key }), (state) => {
  sign.value = signs.find(s => s.key === state.sign) ?? signs[0]
  numbers.from = textFrom(state.from)
  numbers.to = textFrom(state.to)
  language.value = state.language === 'en' ? 'en' : 'he'
  between.value = betweens.find(b => b.key === state.between) ?? betweens[0]
  spaces.value = state.spaces === true
  answer.value = answers.find(a => a.key === state.answer)
})

const spoken = useSpoken([numbers, language, between, spaces, sign], () => readings.value.map(r => `${r.title}: ${say(r.pair)}.`).join(' '))
</script>

<template>
  <div class="play" @focusin="uncover($event, board)">
    <div class="top">
      <div ref="board" class="board">
        <p class="sign" :dir="language === 'he' ? 'rtl' : 'ltr'" :lang="language" data-sign>{{ words.before }} <span ref="from" data-color="0">{{ numbers.from }}</span>{{ middle }}<span ref="to" data-color="1">{{ numbers.to }}</span>{{ rest }}</p>
        <p v-if="language === 'he'" class="means" dir="ltr">{{ sign.means }}</p>
      </div>

      <div v-if="untouched" class="ask">
        <fieldset class="row">
          <legend>When is this shop closed?</legend>
          <button v-for="a in answers" :key="a.key" type="button" :aria-pressed="answer === a" @click="answer = a">{{ a.text }}</button>
        </fieldset>
        <p class="reply" role="status">{{ answer?.reply }}</p>
      </div>
    </div>

    <div v-if="answer || !untouched" class="readings" :class="{ one: readings.length === 1 }">
      <section v-for="r in readings" :key="r.key" :aria-labelledby="`${id}-${r.key}`" :data-reading="r.key">
        <h2 :id="`${id}-${r.key}`">{{ r.title }}</h2>
        <p class="says"><strong><bdi>{{ say(r.pair) }}</bdi></strong></p>
        <template v-if="r.hours">
          <div class="day" aria-hidden="true"><i v-for="(closed, hour) in r.hours.closed" :key="hour" :class="{ closed }" /></div>
          <p class="length"><bdi>{{ r.hours.length }} {{ r.hours.length === 1 ? 'hour' : 'hours' }} a day</bdi></p>
        </template>
        <p v-if="r.meant && readings.length > 1" class="meant">This is what was typed</p>
      </section>
    </div>

    <div ref="controls" class="controls">
      <h2>Change the sign</h2>
      <fieldset class="row">
        <legend>What's between the numbers?</legend>
        <button v-for="b in betweens" :key="b.key" type="button" :aria-pressed="between === b" @click="between = b"><code v-if="b.text">{{ b.text }}</code> {{ b.name }}</button>
        <label class="check"><input v-model="spaces" type="checkbox" :disabled="between.key === 'word'"> With spaces around it</label>
      </fieldset>
      <fieldset class="row">
        <legend>What's the sign for?</legend>
        <button v-for="s in signs" :key="s.key" type="button" :aria-pressed="sign === s" @click="pick(s)">{{ s.name }}</button>
      </fieldset>
      <fieldset class="row">
        <legend>Which language is it in?</legend>
        <button type="button" :aria-pressed="language === 'he'" @click="language = 'he'">Hebrew</button>
        <button type="button" :aria-pressed="language === 'en'" @click="language = 'en'">English</button>
      </fieldset>
      <div class="boxes">
        <div><label :for="`${id}-from`"><b class="dot" data-color="0" /> From, typed first</label><input :id="`${id}-from`" v-model="numbers.from" dir="ltr" v-bind="boxSettings"></div>
        <div><label :for="`${id}-to`"><b class="dot" data-color="1" /> To, typed second</label><input :id="`${id}-to`" v-model="numbers.to" dir="ltr" v-bind="boxSettings"></div>
      </div>
    </div>
    <p class="unseen" aria-live="polite">{{ spoken }}</p>
  </div>
</template>

<style scoped>
.play { gap: 24px; overflow-anchor: none; }
.top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 20px 32px; align-items: center; }
/* A sign on a door. */
.board { display: grid; gap: 8px; justify-items: center; padding: clamp(18px, 3vi, 36px) 16px; border: 6px solid var(--secondary); border-radius: 16px; background: #fff; color: #111; text-align: center; }
.sign { max-inline-size: 100%; font-size: clamp(1.9rem, 4.4vi, 3.2rem); font-weight: 800; line-height: 1.5; overflow-wrap: anywhere; white-space: pre-wrap; }
.sign [data-color] { padding-block: 2px; border-radius: 6px; }
.board .means { margin: 0; color: #444; font-size: 1.125rem; }
.ask { display: grid; gap: 14px; }
.ask legend { font-size: 1.5rem; }
.reply { line-height: 1.5; }
.reply:empty { display: none; }

.readings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px; }
.readings section { display: grid; gap: 8px; align-content: start; padding: 16px 18px; border: 2px solid var(--line-strong); border-radius: 10px; background: var(--card-2); }
.says { font-size: 1.5rem; line-height: 1.3; }
.says strong { color: var(--ink); }
/* Midnight to midnight, and a clock doesn't flip. */
.day { display: grid; grid-template-columns: repeat(24, 1fr); gap: 2px; direction: ltr; }
.day i { block-size: 22px; border: 1px solid var(--line-strong); border-radius: 2px; }
.day .closed { border-color: var(--primary); background: var(--primary); }
.meant { justify-self: start; padding: 2px 12px; border-radius: 14px; background: var(--ink); color: var(--on-fill); font-size: 1.0625rem; font-weight: 700; }

.controls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 32px; align-items: start; }
.controls h2, .controls > :nth-child(2), .boxes { grid-column: 1 / -1; }
.controls h2 { color: var(--ink); font-size: 1.5rem; font-weight: 700; }
.play .check { display: flex; gap: 12px; align-items: center; min-block-size: 48px; padding: 0 8px; font-weight: 400; }
.check input { flex: none; inline-size: 24px; block-size: 24px; margin: 0; accent-color: var(--secondary); }
.boxes { display: grid; grid-template-columns: repeat(2, minmax(0, 15rem)); gap: 20px; }
.boxes label { display: flex; gap: 10px; align-items: center; }
.dot { flex: none; inline-size: 18px; block-size: 18px; border-radius: 50%; }

@media (width <= 820px) {
  .controls { grid-template-columns: minmax(0, 1fr); }
  /* The sign stays in view while it changes. It can only stick inside its parent, so .top steps aside. */
  .top { display: contents; }
  .board { position: sticky; z-index: 2; inset-block-start: 6px; gap: 0; padding-block: 10px; border-width: 4px; }
  .controls :is(input, button) { scroll-margin-block-start: 150px; }
}
@media (width <= 640px) {
  .play { gap: 18px; }
  .readings { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .readings section { gap: 4px; padding: 10px 14px; }
  .says { font-size: 1.25rem; }
  .ask legend { font-size: 1.25rem; }
  .boxes { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
}
@media (height <= 560px) {
  .board { position: static; }
}
</style>
