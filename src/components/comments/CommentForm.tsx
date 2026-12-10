import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ApiError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Field'

/**
 * A box for writing (or editing) a comment. Ctrl/⌘ + Enter also sends it.
 * Clears itself after a successful send.
 */
export function CommentForm({
  label,
  submitLabel,
  initialValue = '',
  focusOnMount = false,
  onSubmit,
  onCancel,
}: {
  label: string
  submitLabel: string
  initialValue?: string
  /** Put the cursor in the box straight away (used when you choose Edit) */
  focusOnMount?: boolean
  onSubmit: (content: string) => Promise<unknown>
  onCancel?: () => void
}) {
  const [content, setContent] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const trimmed = content.trim()
  const box = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!focusOnMount || !box.current) return
    box.current.focus()
    box.current.setSelectionRange(box.current.value.length, box.current.value.length)
  }, [focusOnMount])

  async function send(event?: FormEvent) {
    event?.preventDefault()
    if (!trimmed || sending) return
    setSending(true)
    setError(null)
    try {
      await onSubmit(trimmed)
      setContent('')
    } catch (failure) {
      const fieldError = failure instanceof ApiError ? failure.fieldErrors.content?.[0] : undefined
      setError(fieldError ?? "Couldn't send your comment. Try again.")
    } finally {
      setSending(false)
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) void send()
    if (event.key === 'Escape' && onCancel) onCancel()
  }

  return (
    <form onSubmit={(event) => void send(event)} className="flex flex-col gap-3">
      <Textarea
        label={label}
        labelHidden
        rows={2}
        placeholder="Add to the conversation…"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={onKeyDown}
        error={error ?? undefined}
        maxLength={2000}
        ref={box}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="subtle" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" loading={sending} disabled={!trimmed}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
