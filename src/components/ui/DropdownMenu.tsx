import * as Menu from '@radix-ui/react-dropdown-menu'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * The "⋯" menu (e.g. Edit / Delete on your own posts).
 * Radix handles focus, keyboard navigation and closing on outside click.
 */
export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = 'end',
  ...props
}: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          'z-50 min-w-40 rounded-xl border border-border-subtle bg-elevated p-1 shadow-xl',
          className,
        )}
        {...props}
      />
    </Menu.Portal>
  )
}

type ItemProps = ComponentProps<typeof Menu.Item> & {
  /** Red text, for destructive actions like Delete */
  danger?: boolean
}

export function DropdownMenuItem({ className, danger = false, ...props }: ItemProps) {
  return (
    <Menu.Item
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-body outline-none select-none',
        'data-highlighted:bg-surface data-disabled:pointer-events-none data-disabled:opacity-50',
        danger ? 'text-lannister' : 'text-fg',
        className,
      )}
      {...props}
    />
  )
}
