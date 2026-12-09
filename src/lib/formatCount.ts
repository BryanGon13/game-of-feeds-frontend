const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** 526 → "526", 2800 → "2.8k", 1200000 → "1.2m" */
export function formatCount(value: number): string {
  return compact.format(value).toLowerCase()
}
