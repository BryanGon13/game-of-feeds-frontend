import { ActionPill } from '@/components/posts/ActionPill'
import { ShareIcon } from '@/components/ui/icons'
import { toast } from '@/lib/toast'

/** Uses the phone's share sheet when there is one, otherwise copies the link */
export function ShareButton({ title, url }: { title: string; url: string }) {
  async function share() {
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast('Link copied')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return // closed the sheet
      toast("Couldn't copy the link", { tone: 'error' })
    }
  }

  return (
    <ActionPill onClick={() => void share()}>
      <ShareIcon aria-hidden strokeWidth={1.8} className="size-4.5" />
      Share
    </ActionPill>
  )
}
