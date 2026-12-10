import type { House } from '@/api/schemas'

const known = ['stark', 'lannister', 'targaryen', 'baratheon', 'greyjoy', 'tyrell', 'martell']

/** "House Stark" → "stark": used in the address (?house=stark) */
export function houseSlug(house: Pick<House, 'name'>): string {
  return house.name
    .toLowerCase()
    .replace(/^house\s+/, '')
    .trim()
    .replace(/\s+/g, '-')
}

/** The house's colour from the design tokens; gold for any house we don't have a colour for */
export function houseColor(house: Pick<House, 'name'>): string {
  const slug = houseSlug(house)
  return known.includes(slug) ? `var(--color-${slug})` : 'var(--color-gold)'
}
