import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** The round frosted-glass buttons on the post page (like, comments, share) */
export const pillClasses =
  'glass inline-flex h-11 items-center gap-2 rounded-full px-4 text-body-medium text-fg transition ' +
  'hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ' +
  'disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed'

export function ActionPill({ className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={cn(pillClasses, className)} {...props} />
}
