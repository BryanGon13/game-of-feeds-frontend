import { Link } from 'react-router'
import { NavButton, NavItem } from '@/components/layout/NavItem'
import { visibleNavItems } from '@/components/layout/navItems'
import {
  ProfileSummary,
  ProfileSummarySkeleton,
  SignedOutCard,
} from '@/components/layout/ProfileSummary'
import { CrownIcon, LogOutIcon } from '@/components/ui/icons'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSignOut } from '@/hooks/useSignOut'
import { paths } from '@/lib/paths'

/** The desktop sidebar (≥1024px): logo, profile card, navigation and Log out */
export function Sidebar() {
  const { user, isLoading, isSignedIn } = useCurrentUser()
  const signOut = useSignOut()

  return (
    <aside
      aria-label="Sidebar"
      className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-7 overflow-y-auto border-r border-border-subtle bg-surface px-6 pt-7 pb-6 lg:flex"
    >
      <Link
        to={paths.home}
        className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
      >
        <CrownIcon aria-hidden strokeWidth={1.8} className="size-6.5 text-gold" />
        <span className="font-display text-h2 font-bold text-fg">Game of Feeds</span>
      </Link>

      {isLoading ? (
        <ProfileSummarySkeleton />
      ) : user ? (
        <ProfileSummary user={user} />
      ) : (
        <SignedOutCard />
      )}

      <nav aria-label="Main" className="flex flex-col gap-1">
        {visibleNavItems(isSignedIn).map((item) => (
          <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} />
        ))}
      </nav>

      {isSignedIn && (
        <NavButton
          label={signOut.isPending ? 'Logging out…' : 'Log out'}
          icon={LogOutIcon}
          disabled={signOut.isPending}
          onClick={() => signOut.mutate()}
          className="mt-auto"
        />
      )}
    </aside>
  )
}
