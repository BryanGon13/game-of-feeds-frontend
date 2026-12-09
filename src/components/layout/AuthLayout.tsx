import { Link, Outlet } from 'react-router'
import { CrownIcon } from '@/components/ui/icons'
import { paths } from '@/lib/paths'

/**
 * The frame for sign in and sign up, with no sidebar or tab bar.
 * Desktop: artwork on the left, form on the right. Phone: just the form.
 */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <AuthArtwork />
      <main
        id="main"
        className="flex flex-col px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-10"
      >
        <Link
          to={paths.home}
          className="flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember lg:hidden"
        >
          <CrownIcon aria-hidden strokeWidth={1.8} className="size-6 text-gold" />
          <span className="font-display text-h2 font-bold text-fg">Game of Feeds</span>
        </Link>
        <div className="my-auto w-full max-w-sm self-center py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

/** Desktop-only artwork panel: ember and gold light, a big crown and a glass card */
function AuthArtwork() {
  return (
    <aside
      aria-label="About Game of Feeds"
      className="relative m-4 hidden overflow-hidden rounded-panel border border-border-subtle bg-surface lg:flex lg:flex-col"
    >
      {/* Firelight from below, a little gold from the top corner */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_110%,rgb(226_98_43/0.55),transparent_60%),radial-gradient(70%_50%_at_90%_0%,rgb(217_164_65/0.22),transparent_70%)]"
      />
      {/* Fine diagonal texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.06] bg-[repeating-linear-gradient(135deg,var(--color-fg)_0_1px,transparent_1px_14px)]"
      />
      <CrownIcon
        aria-hidden
        strokeWidth={0.6}
        className="absolute top-1/2 left-1/2 size-[26rem] -translate-x-1/2 -translate-y-[60%] text-gold/15"
      />

      <Link
        to={paths.home}
        className="relative m-10 flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
      >
        <CrownIcon aria-hidden strokeWidth={1.8} className="size-6.5 text-gold" />
        <span className="font-display text-h2 font-bold text-fg">Game of Feeds</span>
      </Link>

      <figure className="glass relative mx-10 mt-auto mb-10 max-w-md rounded-card p-7">
        <blockquote className="font-display text-h2 leading-snug text-fg">
          Every house has a story. Raise your banner and tell yours.
        </blockquote>
        <figcaption className="mt-4 text-caption text-fg-secondary">
          Share posts, pick your house and follow your allies across the realm.
        </figcaption>
      </figure>
    </aside>
  )
}
