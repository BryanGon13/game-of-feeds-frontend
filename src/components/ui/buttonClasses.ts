import { cn } from '@/lib/cn'

type Variant = 'primary' | 'ghost' | 'subtle'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl text-body-medium whitespace-nowrap transition ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ' +
  'disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  /** Ember → gold gradient, for the main action on a screen */
  primary:
    'bg-ember-gold text-on-accent shadow-[0_6px_20px_rgb(226_98_43/0.35)] hover:brightness-110 active:brightness-95',
  /** Outlined, for secondary actions */
  ghost: 'border border-border-subtle bg-transparent text-fg hover:bg-elevated',
  /** Filled dark, for icon buttons and quiet actions */
  subtle:
    'border border-border-subtle bg-surface text-fg-secondary hover:bg-elevated hover:text-fg',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5',
  md: 'h-11 px-5',
  lg: 'h-13 px-7',
  icon: 'size-11',
}

export type ButtonStyleOptions = { variant?: Variant; size?: Size; className?: string }

/** The button's classes, for when a link should look like a button */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className)
}
