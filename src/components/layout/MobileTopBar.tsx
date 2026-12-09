import { Link } from 'react-router'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { CrownIcon, LogOutIcon } from '@/components/ui/icons'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useSignOut } from '@/hooks/useSignOut'
import { paths } from '@/lib/paths'

/** Phone/tablet top bar (<1024px): logo on the left, Log out or Sign in on the right */
export function MobileTopBar() {
  const { isLoading, isSignedIn } = useCurrentUser()
  const signOut = useSignOut()

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-border-subtle bg-base/85 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 backdrop-blur-md lg:hidden">
      <Link
        to={paths.home}
        className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
      >
        <CrownIcon aria-hidden strokeWidth={1.8} className="size-5.5 text-gold" />
        <span className="font-display text-h2 font-bold text-fg">Game of Feeds</span>
      </Link>

      {isLoading ? null : isSignedIn ? (
        <button
          type="button"
          aria-label="Log out"
          disabled={signOut.isPending}
          onClick={() => signOut.mutate()}
          className="-mr-2 grid size-10 place-items-center rounded-full text-fg-secondary transition-colors hover:bg-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
        >
          <LogOutIcon aria-hidden strokeWidth={1.8} className="size-5.5" />
        </button>
      ) : (
        <Link to={paths.signIn} className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
          Sign in
        </Link>
      )}
    </header>
  )
}
