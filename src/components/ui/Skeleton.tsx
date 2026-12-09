import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** A grey shape that gently pulses while content loads (no pulsing if the user prefers less motion) */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('rounded-xl bg-elevated motion-safe:animate-pulse', className)}
      {...props}
    />
  )
}
