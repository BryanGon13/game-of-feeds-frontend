import type { ComponentProps } from 'react'
import { NavLink } from 'react-router'
import type { Icon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

const itemClasses =
  'group flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-body-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'

const idle = 'text-fg-secondary hover:bg-elevated hover:text-fg'
const active = 'bg-ember/14 text-fg'

function ItemIcon({ icon: IconComponent, isActive }: { icon: Icon; isActive: boolean }) {
  return (
    <IconComponent
      aria-hidden
      strokeWidth={1.8}
      className={cn(
        'size-5 shrink-0 transition-colors',
        isActive ? 'text-ember' : 'text-fg-secondary group-hover:text-fg',
      )}
    />
  )
}

type NavItemProps = { to: string; label: string; icon: Icon }

/** A sidebar link. The current page gets an ember tint and an ember icon. */
export function NavItem({ to, label, icon }: NavItemProps) {
  return (
    <NavLink to={to} end className={({ isActive }) => cn(itemClasses, isActive ? active : idle)}>
      {({ isActive }) => (
        <>
          <ItemIcon icon={icon} isActive={isActive} />
          {label}
        </>
      )}
    </NavLink>
  )
}

/** A button that looks like a sidebar link (e.g. Log out) */
export function NavButton({
  label,
  icon,
  className,
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & { label: string; icon: Icon }) {
  return (
    <button type="button" className={cn(itemClasses, idle, 'w-full', className)} {...props}>
      <ItemIcon icon={icon} isActive={false} />
      {label}
    </button>
  )
}
