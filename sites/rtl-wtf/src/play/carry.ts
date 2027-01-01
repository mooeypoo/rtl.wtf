// Takes what someone typed along when they flip to the other site.
// It goes after the # in the address. Browsers don't send that part to any server, and it's cleared on arrival.
import { onBeforeUnmount, onMounted } from 'vue'
import { LIMIT } from './order'

const MARK = '#play='

/** Only from the other site's flip. Nobody else can make a link that shows their words here. */
const receive = (): Record<string, unknown> | undefined => {
  if (!location.hash.startsWith(MARK)) return
  const sent = location.hash.slice(MARK.length)
  history.replaceState(history.state, '', location.pathname + location.search)
  try {
    const twin = new URL(document.querySelector<HTMLAnchorElement>('a.flip')!.href)
    if (new URL(document.referrer).origin !== twin.origin) return
    const state: unknown = JSON.parse(decodeURIComponent(sent))
    return state && typeof state === 'object' ? state as Record<string, unknown> : undefined
  } catch {
    return undefined
  }
}

export const textFrom = (value: unknown) => typeof value === 'string' ? value.replace(/[\r\n]/g, '').slice(0, LIMIT) : ''

export const useCarried = (save: () => object, load: (state: Record<string, unknown>) => void) => {
  const pack = (e: Event) => {
    const url = (e as CustomEvent<URL>).detail
    url.hash = MARK + encodeURIComponent(JSON.stringify({ ...save(), at: url.hash.slice(1) }))
  }
  onMounted(() => {
    const state = receive()
    if (state) {
      load(state)
      if (typeof state.at === 'string' && state.at) document.getElementById(state.at)?.scrollIntoView()
    }
    addEventListener('flip', pack)
  })
  onBeforeUnmount(() => removeEventListener('flip', pack))
}
