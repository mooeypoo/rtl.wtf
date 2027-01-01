<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, useId } from 'vue'
import { textFrom, useCarried } from '../../play/carry'
import { characters } from '../../play/order'
import { boxSettings, escaped, languageOf, uncover, useSpoken } from '../../play/typing'

// Not a real form: nothing is sent, there's no account, and it never asks for a password.
const people = [
  { name: 'Dana C.' },
  { name: 'Dana Cohen' },
  { name: 'דנה כהן', means: 'Dana Cohen' },
  { name: 'דָּנָה', means: 'Dana, with vowels' },
  { name: 'José Núñez' },
  { name: 'Kate O\'Brien' },
  { name: 'Dewi', means: 'one name' },
  { name: 'Bo Li' },
]
const boxes = [
  { key: 'name', label: 'Name', best: 'auto', why: 'It goes the way the name goes.', mode: 'text' },
  { key: 'email', label: 'Email', best: 'ltr', why: 'So the @ stays put while you type.', mode: 'email' },
  { key: 'phone', label: 'Phone number', best: 'ltr', why: 'Numbers read from the left in every language.', mode: 'tel' },
  { key: 'website', label: 'Website', best: 'ltr', why: 'It reads from the left in every language.', mode: 'url' },
] as const
type Key = typeof boxes[number]['key']

const id = useId()
const form = reactive<Record<Key, string>>({ name: 'Dana C.', email: 'dana@example.com', phone: '+1 (555) 010-0199', website: 'https://example.com/dana/' })
const name = computed(() => form.name.trim())

const directions = ['none', 'ltr', 'rtl', 'recommended'] as const
const direction = ref<typeof directions[number]>('none')
const dirOf = (box: typeof boxes[number]) => direction.value === 'none' ? undefined : direction.value === 'recommended' ? box.best : direction.value

/** What a computer counts, when it isn't what people see. */
const counts = computed(() => ({ computer: form.name.length, people: characters(form.name).length }))

// Boxes fill up one letter at a time, because an email address only breaks while someone types it.
// Signs, such as @ and dots, are what moves, so there's more time to look after each one.
const LETTER = 220, SIGN = 800
let typing: ReturnType<typeof setTimeout> | undefined
let unfinished: Partial<Record<Key, string>> = {}
const typingIn = ref<Key>()
/** Fills in whatever wasn't typed yet, except in the box where someone started typing themselves. */
const stop = (except?: Key) => {
  clearTimeout(typing)
  typingIn.value = undefined
  const rest = unfinished
  unfinished = {}
  for (const { key } of boxes) if (key !== except && rest[key] !== undefined) form[key] = rest[key]
}
const typeIt = () => {
  stop()
  unfinished = { ...form }
  const queue = boxes.flatMap(({ key }) => characters(form[key]).map((letter, i, all) => ({ key, letter, text: all.slice(0, i + 1).join('') })))
  for (const { key } of boxes) form[key] = ''
  const next = () => {
    const now = queue.shift()
    if (!now) return stop()
    form[now.key] = now.text
    if (typingIn.value !== now.key) {
      typingIn.value = now.key
      document.getElementById(`${id}-${now.key}`)?.scrollIntoView({ block: 'nearest' })
    }
    typing = setTimeout(next, /[\p{L}\p{N}]/u.test(now.letter) ? LETTER : SIGN)
  }
  next()
}
onBeforeUnmount(() => clearTimeout(typing))

/** The strict form is the one that many sites have. The open one takes any name. */
const open = ref(false)
const tried = ref(false)
/** Signed up: the form makes room for what the site does with the name. */
const inside = ref(false)
const fixed = ref(false)
const error = computed(() => {
  if (!name.value) return 'What should we call you?'
  if (open.value) return ''
  if (!/^[A-Za-z ]+$/.test(name.value)) return 'Please enter a valid name.'
  if (!name.value.includes(' ')) return 'Please enter your first and last name.'
  return name.value.length < 6 ? 'Your name is too short. Use at least 6 characters.' : ''
})
const refused = computed(() => tried.value && !inside.value && !!error.value)

const result = ref<HTMLElement>()
const signUpButton = ref<HTMLElement>()
const switcher = ref<HTMLElement>()
// The button that had focus goes away in all three, so focus moves to what replaced it.
const enter = async () => {
  inside.value = true
  await nextTick()
  result.value?.focus({ preventScroll: true })
  result.value?.scrollIntoView()
}
const signUp = () => {
  stop()
  tried.value = true
  if (!error.value) enter()
}
const fixForm = () => {
  open.value = true
  enter()
}
const back = async () => {
  inside.value = tried.value = false
  await nextTick()
  signUpButton.value?.focus()
}

// What the site does with the name. Its own words are English, so these sentences go left to right.
const username = computed(() => `@${name.value.split(/\s+/)[0]}_92`)
const places = [
  { key: 'welcome', title: 'At the top of the page', before: 'Welcome, ', after: '!' },
  { key: 'members', title: 'In the list of members', before: '', after: ' - 3 posts' },
]

useCarried(() => ({ form, open: open.value, tried: tried.value, inside: inside.value, fixed: fixed.value, dir: direction.value }), (state) => {
  const sent = (state.form ?? {}) as Partial<Record<Key, unknown>>
  for (const { key } of boxes) form[key] = textFrom(sent[key])
  open.value = state.open === true
  tried.value = state.tried === true
  inside.value = state.inside === true
  fixed.value = state.fixed === true
  direction.value = directions.find(d => d === state.dir) ?? 'none'
})

const spoken = useSpoken([form, tried, open, inside], () => refused.value ? `The form says: ${error.value}` : '')
</script>

<template>
  <div class="play">
    <slot />

    <div v-if="!inside" class="step" @focusin="uncover($event, switcher)">
      <fieldset ref="switcher" class="row switch">
        <legend>Set the direction of the boxes</legend>
        <button v-for="d in directions" :key="d" type="button" :aria-pressed="direction === d" @click="direction = d"><code v-if="d !== 'recommended'">{{ d }}</code><template v-else>Recommended</template></button>
      </fieldset>

      <section class="card" :aria-labelledby="`${id}-form`">
        <div class="head">
          <h2 :id="`${id}-form`">Sign up</h2>
          <button type="button" @click="typingIn ? stop() : typeIt()">{{ typingIn ? 'Skip to the end' : 'Type it for me' }}</button>
        </div>
        <p class="pretend">It's pretend. There's no account, and nothing is sent.</p>
        <div class="boxes">
          <div v-for="b in boxes" :key="b.key" class="place">
            <div class="head"><label :for="`${id}-${b.key}`">{{ b.label }}</label></div>
            <input :id="`${id}-${b.key}`" v-model="form[b.key]" :dir="dirOf(b)" v-bind="boxSettings" :inputmode="b.mode" :data-box="b.key" :aria-invalid="b.key === 'name' && refused" :aria-describedby="b.key === 'name' && refused ? `${id}-says` : undefined" :class="{ typing: typingIn === b.key }" @keydown.enter="signUp" @keydown="stop(b.key)">
            <div class="orders">
              <p class="source"><code>&lt;input{{ dirOf(b) ? ` dir="${dirOf(b)}"` : '' }}&gt;</code></p>
              <p v-if="direction === 'recommended'" class="why-this">{{ b.why }}</p>
              <p v-if="b.key === 'email' && direction !== 'recommended'" class="why-this">Watch the @ while you type.</p>
              <p v-if="b.key === 'name' && counts.computer !== counts.people" class="counts">You see {{ counts.people }} characters. A computer counts {{ counts.computer }}.</p>
            </div>
          </div>
        </div>

        <fieldset class="row names">
          <legend>Try another name</legend>
          <button v-for="p in people" :key="p.name" type="button" :aria-pressed="name === p.name" @click="stop(), form.name = p.name"><bdi :lang="languageOf(p.name)">{{ p.name }}</bdi> <span v-if="p.means" class="means"><bdi>{{ p.means }}</bdi></span></button>
        </fieldset>
        <button ref="signUpButton" type="button" class="go" @click="signUp">Sign up</button>
        <div v-if="refused" class="wrong">
          <p :id="`${id}-says`" class="says">{{ error }}</p>
          <template v-if="name">
            <p><strong>The name is fine. The form is broken.</strong> Whoever made it only thought of names like their own.</p>
            <button type="button" @click="fixForm">Fix the form</button>
          </template>
        </div>
      </section>
    </div>

    <section v-else ref="result" class="inside" tabindex="-1" :aria-labelledby="`${id}-in`">
      <h2 :id="`${id}-in`">You're in! Now the site uses your name</h2>
      <fieldset class="row names">
        <legend>Whose name is it?</legend>
        <button v-for="p in people" :key="p.name" type="button" :aria-pressed="name === p.name" @click="form.name = p.name"><bdi :lang="languageOf(p.name)">{{ p.name }}</bdi> <span v-if="p.means" class="means"><bdi>{{ p.means }}</bdi></span></button>
      </fieldset>
      <div class="controls">
        <div>
          <label :for="`${id}-name`">Your name</label>
          <input :id="`${id}-name`" v-model="form.name" dir="auto" v-bind="boxSettings">
        </div>
        <label class="check"><input v-model="fixed" type="checkbox"> Fix the page too</label>
      </div>
      <div class="places">
        <div class="place">
          <div class="head"><label :for="`${id}-user`">Username</label></div>
          <input :id="`${id}-user`" :value="username" readonly :dir="fixed ? 'auto' : undefined" v-bind="boxSettings" data-place="username">
          <div class="orders"><p class="source"><code>&lt;input{{ fixed ? ' dir="auto"' : '' }} value="<bdi data-color="0">{{ escaped(username).replaceAll('"', '&amp;quot;') }}</bdi>" readonly&gt;</code></p></div>
        </div>
        <div v-for="p in places" :key="p.key" class="place">
          <div class="head"><h3>{{ p.title }}</h3></div>
          <p class="shown" :dir="fixed ? 'ltr' : undefined" :data-place="p.key">{{ p.before }}<component :is="fixed ? 'bdi' : 'span'" data-color="0">{{ name }}</component>{{ p.after }}</p>
          <div class="orders"><p class="source"><code>&lt;p{{ fixed ? ' dir="ltr"' : '' }}&gt;{{ p.before }}{{ fixed ? '<bdi>' : '' }}<bdi data-color="0">{{ escaped(name) }}</bdi>{{ fixed ? '</bdi>' : '' }}{{ p.after }}&lt;/p&gt;</code></p></div>
        </div>
      </div>
      <button type="button" class="back" @click="back">Back to the form</button>
    </section>

    <p class="unseen" aria-live="polite">{{ spoken }}</p>
  </div>
</template>

<style scoped>
.play { gap: 24px; }
.step, .card, .inside { display: grid; gap: 16px; }
/* In view while the boxes are, to see each one change. */
.switch { position: sticky; z-index: 2; inset-block-start: 0; padding-block: 10px; background: var(--bg); }
.card :is(input, button) { scroll-margin-block-start: 130px; }
.card { padding: clamp(18px, 2.6vi, 28px); border: 2px solid var(--line-strong); border-radius: 12px; background: var(--card-2); }
.play .inside > h2 { color: var(--ink); font-size: 1.5rem; font-weight: 700; }
.pretend { color: var(--soft); }
.boxes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; }
.card input.typing { outline: 3px solid var(--secondary); outline-offset: 3px; }
.card input[aria-invalid="true"] { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary); }
.says { color: var(--primary); font-weight: 700; }
.play .go { justify-self: start; border-color: var(--secondary); background: var(--secondary); color: var(--on-fill); }
.wrong { display: grid; gap: 12px; justify-items: start; padding-block-start: 16px; border-block-start: 2px solid var(--line-strong); line-height: 1.5; }
.inside { scroll-margin-block-start: 8px; }
.inside:focus { outline: none; }
.controls { display: grid; grid-template-columns: minmax(0, 24rem) auto; gap: 8px 28px; align-items: end; justify-content: start; }
.back { justify-self: start; }
.play .check { display: flex; gap: 12px; align-items: center; min-block-size: 48px; padding: 0; }
.check input { flex: none; inline-size: 24px; block-size: 24px; margin: 0; accent-color: var(--secondary); }
.places { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 24px; }
.place { display: grid; grid-template-rows: auto auto 1fr; }
.why-this { color: var(--soft); line-height: 1.4; }
.counts { font-weight: 700; line-height: 1.4; }
.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 14px; padding-block-end: 6px; }
.card > .head { padding: 0; }
.card > .head h2 { color: var(--ink); font-size: 1.5rem; font-weight: 700; }
.head :is(h3, label) { padding: 0; color: var(--ink); font-family: var(--text); font-size: 1.25rem; font-weight: 700; font-stretch: normal; line-height: 1.4; }
.play .place :is(.shown, input) { min-block-size: 0; margin: 0; padding: 8px 18px; border: 2px solid var(--line-strong); border-radius: 8px 8px 0 0; background: #fff; color: #111; font-size: clamp(1.375rem, 2.2vi, 1.6rem); line-height: 1.7; overflow-wrap: anywhere; white-space: pre-wrap; }
.shown [data-color] { padding-block: 4px; border-radius: 4px; }
.play .orders { align-content: start; padding-block: 8px; }

@media (width <= 960px) {
  .places { grid-template-columns: minmax(0, 1fr); }
}
@media (width <= 640px) {
  .boxes, .controls { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .card { padding: 16px 12px; }
  .names, .switch { gap: 6px; }
  .play :is(.names, .switch) button { padding-inline: 8px; font-size: 1.0625rem; }
}

/* A phone on its side has no room for it. */
@media (height <= 560px) {
  .switch { position: static; }
}
</style>
