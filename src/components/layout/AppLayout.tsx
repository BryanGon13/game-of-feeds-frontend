import { Link, NavLink, Outlet } from 'react-router'
import { visibleNavItems } from '@/components/layout/navItems'
import { Sidebar } from '@/components/layout/Sidebar'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { paths } from '@/lib/paths'

/**
 * The frame around every app page.
 * Desktop (≥1024px): sidebar on the left, page on the right.
 * Mobile: top bar, page, bottom tab bar (these two are finished in their own ticket).
 */
export function AppLayout() {
  const { isSignedIn } = useCurrentUser()

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar />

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
        {visibleNavItems(isSignedIn).map((item) => (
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
