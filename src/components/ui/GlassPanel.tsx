import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** The frosted see-through card from the Figma designs */
export function GlassPanel({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('glass rounded-2xl p-4', className)} {...props} />
}
