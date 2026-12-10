import type { ReactNode } from 'react'
import type { Icon } from '@/components/ui/icons'

/** A calm message when there's nothing to show, with an optional next step */
export function EmptyState({
  icon: IconComponent,
  title,
  children,
  action,
}: {
  icon: Icon
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-border-subtle px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-elevated text-gold">
        <IconComponent aria-hidden strokeWidth={1.6} className="size-6.5" />
      </span>
      <h2 className="mt-4 text-h3 text-fg">{title}</h2>
      {children && <p className="mt-1.5 max-w-sm text-body text-fg-secondary">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
