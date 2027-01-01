import { HOSTS } from './events'

// Only on the live sites, and only on pages that the build marked. Otherwise the rest isn't even downloaded.
const page = document.querySelector<HTMLMetaElement>('meta[name="count-visits"]')
if (page && HOSTS.includes(location.hostname)) {
  import('./client').then(({ startCounting }) => startCounting(page.content)).catch(() => undefined)
}
