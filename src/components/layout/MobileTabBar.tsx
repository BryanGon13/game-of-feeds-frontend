import { NavLink } from 'react-router'
import {
  HeartIcon,
  HomeIcon,
  PlusIcon,
  ShieldIcon,
  UserIcon,
  type Icon,
} from '@/components/ui/icons'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { cn } from '@/lib/cn'
import { paths } from '@/lib/paths'

type Tab = { to: string; label: string; icon: Icon; end?: boolean }

function TabLink({ to, label, icon: IconComponent, end = true }: Tab) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className={({ isActive }) =>
        cn(
          'grid size-12 place-items-center rounded-2xl transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember',
          isActive ? 'text-ember' : 'text-fg-secondary hover:text-fg',
        )
      }
    >
      <IconComponent aria-hidden strokeWidth={1.8} className="size-6" />
    </NavLink>
  )
}

/**
 * Phone/tablet floating tab bar (<1024px):
 * Home, Houses, Add post (ember button), Liked, Profile.
 * Signed out it's just Home, Houses and Sign in.
 */
export function MobileTabBar() {
  const { user, isLoading } = useCurrentUser()

  return (
    <nav
      aria-label="Tabs"
      className="glass fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 flex h-16 items-center justify-around rounded-[22px] px-3 shadow-[0_12px_40px_rgb(0_0_0/0.45)] lg:hidden"
    >
      <TabLink to={paths.home} label="Home" icon={HomeIcon} />
      <TabLink to={paths.houses} label="Houses" icon={ShieldIcon} />

      {isLoading ? null : user ? (
        <>
          <NavLink
            to={paths.newPost}
            aria-label="Add post"
            className="grid size-12 place-items-center rounded-2xl bg-ember-gold text-on-accent shadow-[0_6px_20px_rgb(226_98_43/0.45)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember active:brightness-95"
          >
            <PlusIcon aria-hidden strokeWidth={2.2} className="size-5.5" />
          </NavLink>
          <TabLink to={paths.liked} label="Liked" icon={HeartIcon} />
          {user.profile_id !== null && (
            <TabLink
              to={paths.profile(user.profile_id)}
              label="Profile"
              icon={UserIcon}
              end={false}
            />
          )}
        </>
      ) : (
        <TabLink to={paths.signIn} label="Sign in" icon={UserIcon} />
      )}
    </nav>
  )
}
