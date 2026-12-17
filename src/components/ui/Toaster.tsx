import { CloseIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import { dismissToast, useToasts } from '@/lib/toast'

/**
 * Shows toast() messages above the mobile tab bar, or bottom-right on desktop.
 * Screen readers announce them: errors right away, the rest politely.
 */
export function Toaster() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 lg:inset-x-auto lg:right-6 lg:bottom-6 lg:items-end">
      <div aria-live="polite" className="contents">
        {toasts
          .filter((item) => item.tone !== 'error')
          .map((item) => (
            <ToastItem key={item.id} {...item} />
          ))}
      </div>
      <div aria-live="assertive" className="contents">
        {toasts
          .filter((item) => item.tone === 'error')
          .map((item) => (
            <ToastItem key={item.id} {...item} />
          ))}
      </div>
    </div>
  )
}

function ToastItem({ id, message, tone }: { id: number; message: string; tone: string }) {
  return (
    <div
      className={cn(
        'glass pointer-events-auto flex items-center gap-3 rounded-xl py-2.5 pr-2 pl-4 text-body text-fg shadow-xl motion-safe:animate-[toast-in_200ms_ease-out]',
        tone === 'error' && 'border-lannister/60',
      )}
    >
      <p>{message}</p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => dismissToast(id)}
        className="grid size-7 place-items-center pointer-coarse:size-11 rounded-full text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ember"
      >
        <CloseIcon aria-hidden className="size-4" />
      </button>
    </div>
  )
}
