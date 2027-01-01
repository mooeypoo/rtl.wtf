// GIFs and videos. Without JavaScript, both stay as pictures.

// GIFs play unless the reader's system asks for less motion. Any GIF's button stops or plays all
// of them, and that choice is remembered, in this browser only.
const gifs = [...document.querySelectorAll<HTMLElement>('.gif')].map(figure => ({
  figure,
  image: figure.querySelector('img')!,
  button: figure.querySelector('button')!,
  still: figure.querySelector('img')!.src,
  near: false,
}))

if (gifs.length) {
  const key = 'animations'
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')
  // Storage can be blocked. Then the choice lasts until the page closes.
  const stored = () => {
    try { return localStorage.getItem(key) } catch { return null }
  }
  const store = (choice: string | null) => {
    try {
      if (choice) localStorage.setItem(key, choice)
      else localStorage.removeItem(key)
    } catch { /* not remembered */ }
  }
  let playing = stored() ? stored() === 'play' : !lessMotion.matches

  const draw = () => {
    for (const { image, button, still, near } of gifs) {
      const src = playing && near ? new URL(image.dataset.moving!, location.href).href : still
      if (image.src !== src) image.src = src
      button.dataset.playing = String(playing)
      button.title = playing ? 'Stop animations' : 'Play animations'
      button.setAttribute('aria-label', button.title)
      button.hidden = false
    }
  }

  // Moving pictures are heavy, so each one loads when it's about to come into view.
  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) gifs.find(gif => gif.figure === entry.target)!.near = entry.isIntersecting
    draw()
  }, { rootMargin: '300px' })

  for (const { figure, button } of gifs) {
    watch.observe(figure)
    button.addEventListener('click', () => {
      playing = !playing
      store(playing ? 'play' : 'stop')
      draw()
    })
  }
  // A new system setting is a newer choice than the button's.
  lessMotion.addEventListener('change', () => {
    store(null)
    playing = !lessMotion.matches
    draw()
  })
  draw()
}

for (const figure of document.querySelectorAll<HTMLElement>('.video')) {
  const button = figure.querySelector('button')!
  button.hidden = false
  button.addEventListener('click', () => {
    const { video, start, title } = figure.dataset
    const frame = document.createElement('iframe')
    frame.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&start=${start}`
    frame.title = title!
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    frame.allowFullscreen = true
    figure.querySelector('img')!.replaceWith(frame)
    button.remove()
    frame.focus()
  })
}
