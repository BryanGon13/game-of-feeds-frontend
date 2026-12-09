import * as TabsPrimitive from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * "Latest / Popular / Following" style tabs with the ember underline.
 * Radix handles arrow-key navigation and screen-reader roles.
 */
export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn('flex items-center gap-6', className)} {...props} />
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'relative pb-2 text-body-medium text-fg-muted transition-colors hover:text-fg-secondary',
        'data-[state=active]:text-fg',
        'after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-ember',
        'after:opacity-0 data-[state=active]:after:opacity-100',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember',
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('pt-5 focus-visible:outline-none', className)}
      {...props}
    />
  )
}
