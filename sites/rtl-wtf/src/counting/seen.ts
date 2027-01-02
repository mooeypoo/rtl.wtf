/** How long something has to stay on screen, at least half of it, before it counts as seen. */
const LONG_ENOUGH = 1000

/** Calls `onSeen` once, when any of the elements was on screen for a full second in a visible tab. Returns a way to stop. */
export function whenSeen(elements: Iterable<Element>, onSeen: () => void) {
  const inView = new Set<Element>()
  const timers = new Map<Element, ReturnType<typeof setTimeout>>()
  const forget = (el: Element) => {
    clearTimeout(timers.get(el))
    timers.delete(el)
  }
  const wait = (el: Element) => {
    forget(el)
    if (document.visibilityState === 'visible') timers.set(el, setTimeout(finish, LONG_ENOUGH))
  }
  const observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio >= 0.5) {
        inView.add(target)
        wait(target)
      }
      else {
        inView.delete(target)
        forget(target)
      }
    }
  }, { threshold: 0.5 })
  const onTab = () => inView.forEach(document.visibilityState === 'visible' ? wait : forget)
  function stop() {
    observer.disconnect()
    document.removeEventListener('visibilitychange', onTab)
    inView.forEach(forget)
    inView.clear()
  }
  function finish() {
    stop()
    onSeen()
  }
  for (const el of elements) observer.observe(el)
  document.addEventListener('visibilitychange', onTab)
  return stop
}
