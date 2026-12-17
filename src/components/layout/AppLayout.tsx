import { Outlet } from 'react-router'
import { MobileTabBar } from '@/components/layout/MobileTabBar'
import { MobileTopBar } from '@/components/layout/MobileTopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Toaster } from '@/components/ui/Toaster'

/**
 * The frame around every app page.
 * Desktop (≥1024px): sidebar on the left, page on the right.
 * Phone/tablet: top bar, page, floating tab bar.
 */
export function AppLayout() {
  return (
    <div className="min-h-dvh lg:flex">
      {/* First thing a keyboard user reaches: jump past the navigation */}
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-ember px-4 py-2 text-body-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Sidebar />
      <MobileTopBar />

      {/* Bottom padding keeps the last item clear of the floating tab bar */}
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-10 lg:pt-7 lg:pb-10"
      >
        <Outlet />
      </main>

      <MobileTabBar />
      <Toaster />
    </div>
  )
}
