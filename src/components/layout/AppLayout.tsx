import { Link, NavLink, Outlet } from 'react-router'
import { navItems } from '@/components/layout/navItems'
import { paths } from '@/lib/paths'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl px-3.5 py-2.5 text-body-medium transition-colors ${
    isActive ? 'bg-ember/14 text-fg' : 'text-fg-secondary hover:bg-elevated hover:text-fg'
  }`

/**
 * The frame around every signed-in page.
 * Desktop (≥1024px): sidebar on the left, page on the right.
 * Mobile: top bar, page, bottom tab bar.
 * The real sidebar and bars are built in their own tickets; these are working placeholders.
 */
export function AppLayout() {
  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside
        aria-label="Sidebar"
        className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-7 border-r border-border-subtle bg-surface px-6 pt-7 pb-6 lg:flex"
      >
        <Link to={paths.home} className="text-h2">
          Game of Feeds
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-10 flex items-center border-b border-border-subtle bg-base/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link to={paths.home} className="text-h2">
          Game of Feeds
        </Link>
      </header>

      <main id="main" className="min-w-0 flex-1 px-4 pt-6 pb-28 lg:px-10 lg:pt-7 lg:pb-10">
        <Outlet />
      </main>

      {/* Mobile tab bar */}
      <nav
        aria-label="Tabs"
        className="glass fixed inset-x-4 bottom-4 z-10 flex justify-around rounded-2xl py-3 lg:hidden"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `text-label ${isActive ? 'text-ember' : 'text-fg-secondary'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
