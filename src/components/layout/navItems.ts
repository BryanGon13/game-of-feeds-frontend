import { HeartIcon, HomeIcon, ShieldIcon, UserIcon, type Icon } from '@/components/ui/icons'
import { paths } from '@/lib/paths'

export type NavItemConfig = {
  to: string
  label: string
  icon: Icon
  /** Hidden when signed out, because the page needs an account */
  requiresAuth?: boolean
}

/** Main navigation, shared by the desktop sidebar and the mobile tab bar */
export const navItems: readonly NavItemConfig[] = [
  { to: paths.home, label: 'Home', icon: HomeIcon },
  { to: paths.following, label: 'Following', icon: UserIcon, requiresAuth: true },
  { to: paths.liked, label: 'Liked', icon: HeartIcon, requiresAuth: true },
  { to: paths.houses, label: 'Houses', icon: ShieldIcon },
]

export function visibleNavItems(isSignedIn: boolean) {
  return navItems.filter((item) => isSignedIn || !item.requiresAuth)
}
