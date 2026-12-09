import { paths } from '@/lib/paths'

/** Main navigation, shared by the desktop sidebar and the mobile tab bar */
export const navItems = [
  { to: paths.home, label: 'Home' },
  { to: paths.following, label: 'Following' },
  { to: paths.liked, label: 'Liked' },
  { to: paths.houses, label: 'Houses' },
] as const
