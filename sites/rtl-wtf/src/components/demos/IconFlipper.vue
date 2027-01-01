<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCarried } from '../../play/carry'
import { uncover } from '../../play/typing'

// What each icon should do comes from two problem pages, layout.mirror-icons and layout.do-not-mirror. Change them together.
type Icon = { name: string, draw: string, solid?: string, advice: 'Flip it' | 'Leave it' | 'It depends', left: string, flipped: string }
const icons = {
  back: { name: 'Back', draw: 'M21 12H4M11 5l-7 7 7 7', advice: 'Flip it', left: 'On this page, people came from the right. This arrow sends them forward.', flipped: 'It points to where people came from. On this page, that\'s the right.' },
  next: { name: 'Next', draw: 'M3 12h17M13 5l7 7-7 7', advice: 'Flip it', left: 'This page continues to the left. This arrow points back.', flipped: 'It points to where the page continues. Here, that\'s the left.' },
  undo: { name: 'Undo', draw: 'M9 5l-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-3', advice: 'Flip it', left: 'Undo goes back, and on this page back is to the right. This one goes forward.', flipped: 'Correct, and it looks just like the redo you know from English. That\'s why it needs a label.' },
  redo: { name: 'Redo', draw: 'M15 5l5 5-5 5M20 10H10a5 5 0 0 0 0 10h3', advice: 'Flip it', left: 'Redo goes forward, and on this page forward is to the left. This one goes back.', flipped: 'Correct, and it looks just like the undo you know from English. That\'s why it needs a label.' },
  article: { name: 'Article', draw: 'M5 3h14v18H5zM15 7.5h1.5M15 11h1.5M8 14.5h8.5M8 17.8h5', solid: 'M8 7h4v4H8z', advice: 'Flip it', left: 'It\'s a small drawing of a page, and it starts from the left. The real page starts from the right.', flipped: 'It\'s a small drawing of a page. The real page flipped, so this does too.' },
  quote: { name: 'Quote', draw: '', solid: 'M10 6c-4 1-6 4-6 8v4h6v-6H7c0-2 1-3 3-4zM20 6c-4 1-6 4-6 8v4h6v-6h-3c0-2 1-3 3-4z', advice: 'Flip it', left: 'These open a quote that starts on the left. Here, quotes start on the right.', flipped: 'They open a quote that starts on the right.' },
  play: { name: 'Play', draw: 'M7 4v16l13-8z', advice: 'Leave it', left: 'It shows playback, and not reading direction. It points to the right everywhere.', flipped: 'Now it looks like rewind. Play points to the right everywhere.' },
  history: { name: 'History', draw: 'M4.3 8.5a8.5 8.5 0 1 1-.8 4M4 3.5v5h5M12 8v4.5l3 2', advice: 'Leave it', left: 'It\'s a clock, and clocks run the same way everywhere.', flipped: 'Now the clock runs backwards. Clocks run the same way everywhere.' },
  done: { name: 'Done', draw: 'M4 13l5 6L20 5', advice: 'Leave it', left: 'People draw checkmarks this way in right-to-left languages too.', flipped: 'People draw checkmarks the other way, unless they\'re left-handed.' },
  text: { name: 'Text size', draw: 'M2 18L7 6l5 12M3.8 14h6.4M21 11.5V18M21 14.8a3 3 0 1 1-6 0a3 3 0 1 1 6 0', advice: 'Leave it', left: 'It has letters in it. Nobody reads letters in a mirror.', flipped: 'It has letters in it, and now they\'re backwards.' },
  help: { name: 'Help', draw: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9.2 9.4a2.8 2.8 0 1 1 4.3 2.4c-1 .6-1.5 1.1-1.5 2.1M12 17h.01', advice: 'It depends', left: 'Right for Hebrew, which uses the same question mark as English. Arabic has its own, and it faces the other way.', flipped: 'Right for Arabic, which has its own question mark. Hebrew uses the same one as English.' },
  calendar: { name: 'Calendar', draw: 'M4 5h16v16H4zM4 10h16M8 2.5v4M16 2.5v4', solid: 'M13 14h4v4h-4z', advice: 'It depends', left: 'Probably fine. Real calendars go both ways, and nobody reads the date off an icon.', flipped: 'You can, but you probably don\'t need to. Real calendars go both ways.' },
  search: { name: 'Search', draw: 'M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.3 15.3L21 21', advice: 'It depends', left: 'Fine. It\'s a matter of choice, and even published guidelines don\'t agree.', flipped: 'Fine. It\'s a matter of choice, and even published guidelines don\'t agree.' },
} satisfies Record<string, Icon>
type Key = keyof typeof icons
const all = Object.keys(icons) as Key[]
const isKey = (key: unknown): key is Key => all.includes(key as Key)

// The pretend app. A line stands for text.
const rows: { name: string, parts: (Key | 'line')[] }[] = [
  { name: 'bar', parts: ['back', 'line', 'search', 'help'] },
  { name: 'tools', parts: ['undo', 'redo', 'quote', 'text'] },
  { name: 'list', parts: ['article', 'line', 'calendar', 'line'] },
  { name: 'list', parts: ['done', 'line', 'history', 'line'] },
  { name: 'end', parts: ['play', 'line', 'next'] },
]

const sets = [
  { key: 'none', name: 'None', title: 'No icon flipped', keys: [] as Key[], says: 'This is what happens when nobody thinks about icons. Back points forward, and undo goes the wrong way.' },
  { key: 'all', name: 'All', title: 'Every icon flipped', keys: all, says: 'This is what one line of CSS does to every icon. Now back is fine, but the letters are backwards and so is the clock.' },
  { key: 'best', name: 'Recommended', title: 'Recommended', keys: all.filter(key => icons[key].advice === 'Flip it'), says: 'Six icons flip, and seven stay. Three of those could go either way.' },
]

const flipped = ref<Key[]>([])
const at = ref<Key>('back')
/** Right after one of the three buttons, the note is about the whole app. */
const justSet = ref(false)
const icon = computed<Icon>(() => icons[at.value])
const isFlipped = computed(() => flipped.value.includes(at.value))
const set = computed(() => sets.find(s => s.keys.length === flipped.value.length && s.keys.every(key => flipped.value.includes(key))))

const flip = (key: Key) => {
  at.value = key
  justSet.value = false
  flipped.value = flipped.value.includes(key) ? flipped.value.filter(k => k !== key) : [...flipped.value, key]
}
const apply = (keys: Key[]) => {
  flipped.value = [...keys]
  justSet.value = true
}

useCarried(() => ({ flipped: flipped.value, icon: at.value, set: justSet.value }), (state) => {
  flipped.value = Array.isArray(state.flipped) ? all.filter(key => (state.flipped as unknown[]).includes(key)) : []
  at.value = isKey(state.icon) ? state.icon : 'back'
  justSet.value = state.set === true
})

const note = ref<HTMLElement>()
</script>

<template>
  <div class="play" @focusin="uncover($event, note)">
    <fieldset class="row">
      <legend>Which icons flip?</legend>
      <button v-for="s in sets" :key="s.key" type="button" :aria-pressed="set === s" @click="apply(s.keys)">{{ s.name }}</button>
    </fieldset>

    <div class="both">
      <div ref="note" class="note">
        <div v-if="!justSet" class="pair">
          <figure v-for="turned in [false, true]" :key="String(turned)">
            <svg viewBox="0 0 24 24" aria-hidden="true" :class="{ turned: turned && isFlipped }"><path :d="icon.draw" /><path v-if="icon.solid" class="solid" :d="icon.solid" /></svg>
            <figcaption>{{ turned ? 'Your app' : 'In English' }}</figcaption>
          </figure>
        </div>
        <div role="status" class="says">
          <template v-if="justSet && set"><h2>{{ set.title }}</h2><p>{{ set.says }}</p></template>
          <template v-else><h2>{{ icon.name }}: {{ isFlipped ? 'flipped' : 'not flipped' }}</h2><p><strong>{{ icon.advice }}.</strong> {{ isFlipped ? icon.flipped : icon.left }}</p></template>
        </div>
      </div>

      <div>
        <p id="icons-how" class="how">A pretend app, on a right-to-left page. <strong>Tap an icon to flip it.</strong></p>
        <div class="app" dir="rtl" role="group" aria-labelledby="icons-how">
          <div v-for="(row, r) in rows" :key="r" :class="row.name">
            <template v-for="(part, p) in row.parts" :key="p">
              <i v-if="part === 'line'" class="line" aria-hidden="true" />
              <button v-else type="button" dir="ltr" :aria-pressed="flipped.includes(part)" :class="{ at: !justSet && at === part }" :data-icon="part" @click="flip(part)">
                <svg viewBox="0 0 24 24" aria-hidden="true" :class="{ turned: flipped.includes(part) }"><path :d="icons[part].draw" /><path v-if="(icons[part] as Icon).solid" class="solid" :d="(icons[part] as Icon).solid" /></svg>
                {{ icons[part].name }}
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.both { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 24px clamp(24px, 4vi, 56px); align-items: center; }
svg { display: block; fill: none; stroke: currentcolor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: transform .25s; }
.solid { fill: currentcolor; stroke: none; }
.turned { transform: scaleX(-1); }

.note { display: grid; gap: 20px; }
.pair { display: flex; gap: 32px; }
.pair figure { display: grid; gap: 8px; justify-items: center; }
.pair svg { inline-size: clamp(72px, 8vi, 112px); block-size: auto; color: var(--ink); }
.pair figure:last-child svg { color: var(--secondary); }
.pair figcaption { color: var(--mute); font-size: 1.0625rem; }
.says { min-block-size: 9.5em; }
.play .says h2 { color: var(--ink); font-size: 1.5rem; font-weight: 700; }
.says p { margin-block-start: 6px; line-height: 1.5; }
.how { margin-block-end: 12px; }

.app { overflow: hidden; border: 6px solid var(--secondary); border-radius: 16px; background: #fff; color: #111; }
.app > div { display: flex; gap: 8px; align-items: center; padding: 8px clamp(8px, 1.6vi, 20px); }
.app .bar { background: var(--accent); }
.app .tools { flex-wrap: wrap; border-block-end: 2px solid #ccc; }
.app .end { border-block-start: 2px solid #ccc; }
.line { flex: 1; block-size: 10px; border-radius: 5px; background: #c9c0cc; }
.bar .line { background: #111; }
.app button { flex: none; display: grid; gap: 2px; justify-items: center; align-content: center; min-inline-size: 74px; min-block-size: 68px; padding: 6px 4px; border: 2px solid transparent; background: none; color: #111; font-size: 1.0625rem; font-weight: 400; line-height: 1.2; }
.app button svg { inline-size: 32px; block-size: 32px; }
.app button:hover { border-color: #111; }
.app .at { border-color: #111; font-weight: 700; }
.app button:focus-visible { outline-color: #111; outline-offset: -5px; }

@media (width <= 820px) {
  .both { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  /* What an icon means stays in view while people tap. The fixed height keeps the app from jumping. */
  .note { position: sticky; z-index: 2; inset-block-start: 0; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: center; min-block-size: 11.5rem; padding-block: 10px; background: var(--bg); }
  .pair { display: grid; gap: 6px; }
  .pair figure { gap: 2px; }
  .pair svg { inline-size: 46px; }
  .says { grid-column: 2; min-block-size: 0; font-size: 1.125rem; }
  .play .says h2 { font-size: 1.25rem; }
  .says:only-child { grid-column: 1 / -1; }
  .app button { scroll-margin-block-start: 200px; }
}
@media (width <= 640px) {
  .app { border-width: 4px; }
  .app > div { gap: 4px; padding-inline: 6px; }
  .app button { min-inline-size: 62px; }
}
@media (height <= 560px) {
  .note { position: static; }
}
</style>
