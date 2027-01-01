// Where did the browser draw each character? We ask the browser, and don't work it out ourselves.

/** The longest text that the playground takes. Every character gets measured, each time it changes. */
export const LIMIT = 200

export interface Glyph { text: string, left: number, width: number }

/** Characters that stayed next to each other. */
export interface Piece {
  /** Where it starts in the typed text. */
  at: number
  text: string
  /** Drawn from right to left. */
  rtl: boolean
  /** Its place on the screen, counted from the left, starting at 0. */
  place: number
}

/** Emoji and letters with marks count as one. */
const characters = (text: string) => 'Segmenter' in Intl
  ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].map(s => s.segment)
  : Array.from(text)

/** The text has to be on one line, in one text node. */
export const measure = (element: HTMLElement): Glyph[] => {
  const node = element.firstChild
  if (!(node instanceof Text)) return []
  const range = document.createRange()
  let at = 0
  return characters(node.data).map((text) => {
    range.setStart(node, at)
    range.setEnd(node, at += text.length)
    const { left, width } = range.getBoundingClientRect()
    return { text, left, width }
  })
}

interface Run { from: number, to: number, step: number }

/** Words keep together, but a number among them can end up somewhere else, so it gets its own piece. */
const splitBackwardRun = (texts: string[], run: Run): Run[] => {
  const words: { from: number, to: number, kind: 'letters' | 'number' | 'other' }[] = []
  for (let i = run.from; i <= run.to; i++) {
    if (i === run.from || (/\S/.test(texts[i]!) && !/\S/.test(texts[i - 1]!))) words.push({ from: i, to: i, kind: 'other' })
    words.at(-1)!.to = i
  }
  for (const word of words) {
    const text = texts.slice(word.from, word.to + 1).join('')
    word.kind = /\p{L}/u.test(text) ? 'letters' : /\p{N}/u.test(text) ? 'number' : 'other'
  }
  const sentence = words.some(w => w.kind === 'letters')
  const runs: Run[] = []
  words.forEach((word, i) => {
    const before = words[i - 1]
    if (before && sentence && word.kind !== 'number' && before.kind !== 'number') runs.at(-1)!.to = word.to
    else runs.push({ from: word.from, to: word.to, step: -1 })
  })
  return runs
}

/** Splits the text wherever the browser didn't draw the next character next to the last one. */
export const piecesOf = (glyphs: Glyph[], boxIsRtl: boolean): Piece[] => {
  let at = 0
  const seen = glyphs.map(g => ({ ...g, at: (at += g.text.length) - g.text.length })).filter(g => g.width > 0)
  const place: number[] = []
  seen.map((_, i) => i).sort((a, b) => seen[a]!.left - seen[b]!.left).forEach((glyph, i) => { place[glyph] = i })

  const runs: Run[] = []
  seen.forEach((_, i) => {
    const run = runs.at(-1), step = i ? place[i]! - place[i - 1]! : 0
    if (run && Math.abs(step) === 1 && (run.step === 0 || run.step === step)) {
      run.to = i
      run.step = step
    } else runs.push({ from: i, to: i, step: 0 })
  })

  const texts = seen.map(g => g.text)
  const pieces = runs
    .flatMap(run => run.step === -1 ? splitBackwardRun(texts, run) : run)
    .map(({ from, to, step }) => ({
      at: seen[from]!.at,
      text: texts.slice(from, to + 1).join('').trim(),
      // One character alone has no step. It stands alone because it went with the box, not with its neighbors.
      rtl: step ? step < 0 : boxIsRtl,
      place: place[from]!,
    }))
    .filter(piece => piece.text)
  const order = pieces.map(p => p.place).sort((a, b) => a - b)
  return pieces.map(piece => ({ ...piece, place: order.indexOf(piece.place) }))
}

const names: Record<string, string> = {
  '\u00AD': 'soft hyphen', '\u061C': 'Arabic letter mark', '\u200B': 'zero width space', '\u200C': 'zero width non-joiner', '\u200D': 'zero width joiner',
  '\u200E': 'left-to-right mark', '\u200F': 'right-to-left mark', '\u202A': 'left-to-right embedding', '\u202B': 'right-to-left embedding',
  '\u202C': 'pop directional formatting', '\u202D': 'left-to-right override', '\u202E': 'right-to-left override', '\u2066': 'left-to-right isolate',
  '\u2067': 'right-to-left isolate', '\u2068': 'first strong isolate', '\u2069': 'pop directional isolate', '\uFEFF': 'byte order mark',
}

/** Names of the characters that take no space, such as direction marks in pasted text. */
export const hiddenIn = (text: string) => characters(text)
  .filter(c => /^[\p{Cc}\p{Cf}]+$/u.test(c))
  .map(c => names[c] ?? `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`)

/** What the order means for someone who reads it. The numbers count from 1, in typed order. */
export const verdict = (pieces: Piece[]) => {
  const fromLeft = [...pieces].sort((a, b) => a.place - b.place).map(p => pieces.indexOf(p) + 1)
  const kind = pieces.length < 2 ? 'one' : fromLeft.every((n, i) => n === i + 1) ? 'left' : fromLeft.every((n, i) => n === pieces.length - i) ? 'right' : 'neither'
  // Hebrew alone is read from the right, and English alone from the left. With both, or with neither, it depends.
  const text = pieces.map(p => p.text).join('')
  const rtl = /[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(text), ltr = /\p{Script=Latin}/u.test(text)
  const readFrom = rtl === ltr ? undefined : rtl ? 'right' : 'left'
  return { kind, fromLeft, readFrom } as const
}
