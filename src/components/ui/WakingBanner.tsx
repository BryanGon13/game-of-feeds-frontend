import { CrownIcon } from '@/components/ui/icons'
import { useServerIsSlow } from '@/lib/serverWake'

/**
 * Appears when the server takes more than 5 seconds to answer (it sleeps on the
 * free plan), so a first-time visitor knows the site is starting, not broken.
 */
export function WakingBanner() {
  const slow = useServerIsSlow()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center p-3"
    >
      {slow && (
        <div className="glass pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 shadow-xl motion-safe:animate-[toast-in_200ms_ease-out]">
          <CrownIcon
            aria-hidden
            strokeWidth={1.8}
            className="size-5 shrink-0 text-gold motion-safe:animate-pulse"
          />
          <p className="text-caption text-fg">
            <span className="text-body-medium">Waking the ravens…</span> The server is starting up.
            This can take up to a minute the first time.
          </p>
        </div>
      )}
    </div>
  )
}
