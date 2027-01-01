import sizes from './image-sizes.json'

/** What an <img> needs: the lighter version if there is one, and its size. */
export const pictureOf = (path: string) => {
  const { light, width, height } = (sizes as Record<string, { light?: string, width: number, height: number }>)[path]!
  return { src: light ?? path, width, height }
}
