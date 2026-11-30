/** Clockwise rotation in degrees that is applied when displaying a photo */
export type Rotation = 0 | 90 | 180 | 270

export const rotationOf = (media?: { rotate?: number }): Rotation => {
  const r = (((media?.rotate ?? 0) % 360) + 360) % 360
  return r === 90 || r === 180 || r === 270 ? r : 0
}

/** Whether the rotation swaps width and height */
export const isQuarterTurn = (media?: { rotate?: number }): boolean => {
  const r = rotationOf(media)
  return r === 90 || r === 270
}

/** Inline style to rotate a square element (e.g. a thumbnail) */
export const rotateStyle = (media?: { rotate?: number }): { transform?: string } => {
  const r = rotationOf(media)
  return r === 0 ? {} : { transform: `rotate(${r}deg)` }
}
