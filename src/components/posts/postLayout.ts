import type { Post } from '@/api/schemas'

/**
 * The backend doesn't tell us each image's size, so each card gets a fixed shape
 * picked from its id. The wall still looks varied, and nothing jumps while
 * images load because the space is reserved up front.
 */
const shapes = [
  { className: 'aspect-[4/5]', ratio: 5 / 4 },
  { className: 'aspect-square', ratio: 1 },
  { className: 'aspect-[3/4]', ratio: 4 / 3 },
] as const

export function postShape(id: number) {
  return shapes[id % shapes.length]!
}

/** Describes the picture for screen readers, using the best text we have */
export function postAlt(post: Post): string {
  const text = post.title?.trim() || post.caption.trim()
  return text ? `${text} — by ${post.owner}` : `Post by ${post.owner}`
}

/**
 * Puts each card in whichever column is currently shortest. We know each card's
 * shape up front, so this works before images load, and adding a new page
 * never moves the cards already on screen.
 */
export function toColumns(posts: Post[], count: number): Post[][] {
  const columns: Post[][] = Array.from({ length: count }, () => [])
  const heights: number[] = Array.from({ length: count }, () => 0)
  for (const post of posts) {
    const shortest = heights.indexOf(Math.min(...heights))
    columns[shortest]!.push(post)
    heights[shortest]! += postShape(post.id).ratio + 0.15 // + the footer
  }
  return columns
}
