// The play buttons on GIFs and videos. Without JavaScript, both stay as pictures.
for (const figure of document.querySelectorAll<HTMLElement>('.gif')) {
  const image = figure.querySelector('img')!, button = figure.querySelector('button')!
  const still = image.src
  button.hidden = false
  button.addEventListener('click', () => {
    const play = button.getAttribute('aria-pressed') !== 'true'
    image.src = play ? image.dataset.gif! : still
    button.setAttribute('aria-pressed', String(play))
  })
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
