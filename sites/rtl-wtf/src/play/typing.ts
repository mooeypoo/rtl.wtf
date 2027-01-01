// What the playground's text boxes share.
import { nextTick, onBeforeUnmount, ref, watch, type WatchSource } from 'vue'
import { LIMIT } from './order'

/** Spell-check can send text to another company, and autofill would offer people's real details. */
export const boxSettings = { type: 'text', maxlength: LIMIT, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false } as const

export const languageOf = (text: string) => /[\u0590-\u05FF]/.test(text) ? 'he' : /[\u0600-\u06FF]/.test(text) ? 'ar' : undefined

/** Adds a piece to a text, where the cursor is, with a space around it if it needs one. Says whether it fits. */
export const insert = (piece: string, text: string, box: HTMLInputElement | undefined, set: (text: string) => void) => {
  const from = box?.selectionStart ?? text.length, to = box?.selectionEnd ?? from
  const before = text.slice(0, from), after = text.slice(to)
  const added = (before && !/\s$/.test(before) && piece !== '!' ? ' ' : '') + piece + (after && !/^\s/.test(after) ? ' ' : '')
  if (before.length + added.length + after.length > LIMIT) return false
  set(before + added + after)
  // The box gets its new text first, and that moves the cursor to the end.
  nextTick(() => box?.setSelectionRange(from + added.length, from + added.length))
  return true
}

/** What screen readers hear: the result, once people stop typing, and not after every letter. */
export const useSpoken = (sources: WatchSource[], say: () => string) => {
  const spoken = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(sources, () => {
    clearTimeout(timer)
    timer = setTimeout(() => { spoken.value = say() }, 1000)
  }, { flush: 'post' })
  onBeforeUnmount(() => clearTimeout(timer))
  return spoken
}
