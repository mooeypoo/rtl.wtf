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
export const characters = (text: string) => 'Segmenter' in Intl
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
    // Safari adds an empty box where the neighboring piece starts, so only the widest one is the character.
    const [box] = [...range.getClientRects()].sort((a, b) => b.width - a.width)
    return { text, left: box?.left ?? 0, width: box?.width ?? 0 }
  })
}

/** A sentence made of pieces, each in its own element: which way it goes, and its letters from the left. */
export const readSentence = (sentence: Element) => {
  const glyphs = [...sentence.children].flatMap((piece, field) => measure(piece as HTMLElement).map((g, i) => ({ ...g, field, id: `${field}-${i}` })))
  return {
    dir: getComputedStyle(sentence).direction,
    glyphs: glyphs.filter(g => g.width > 0 && g.text.trim()).sort((a, b) => a.left - b.left),
  }
}
export type Sentence = ReturnType<typeof readSentence>

/** Some letter isn't where it would be if every piece were isolated. */
export const isOutOfPlace = (sentence: Sentence, right: Sentence) => sentence.glyphs.some((g, i) => g.id !== right.glyphs[i]?.id)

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

/**
 * Which side a text is read from: the right, if most of its letters are Hebrew or Arabic.
 * A guess, since "דנה joined" could be a Hebrew sentence or an English one.
 */
export const readFromRight = (text: string) =>
  (text.match(/[\p{Script=Hebrew}\p{Script=Arabic}]/gu)?.length ?? 0) > (text.match(/\p{Script=Latin}/gu)?.length ?? 0)

/** The pieces aren't where someone reading this text expects them. */
export const isMangled = (pieces: Piece[], fromRight: boolean) =>
  pieces.some((piece, i) => piece.place !== (fromRight ? pieces.length - 1 - i : i))
