import { useId, useState, type DragEvent } from 'react'
import { ImageIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

/**
 * Drag a picture in or click to choose one. Shows the picture straight away,
 * either the new file or the post's current image when editing.
 */
export function ImageDropzone({
  previewUrl,
  currentImageUrl,
  error,
  busy = false,
  onChoose,
}: {
  /** A local address for the newly chosen file (made with URL.createObjectURL) */
  previewUrl: string | null
  currentImageUrl?: string
  error?: string | null
  busy?: boolean
  onChoose: (file: File) => void
}) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const [dragging, setDragging] = useState(false)

  const shown = previewUrl ?? currentImageUrl

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer.files[0]
    if (dropped && !busy) onChoose(dropped)
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Dragging is a mouse extra; keyboards and screen readers use the file input inside */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'group relative flex min-h-72 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-panel border-2 border-dashed bg-surface text-center transition',
          'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember',
          dragging
            ? 'border-ember bg-ember/8'
            : error
              ? 'border-lannister'
              : 'border-border-subtle hover:border-ember/50',
          busy && 'pointer-events-none opacity-70',
        )}
      >
        {shown ? (
          <>
            <img
              src={shown}
              alt="Preview of your post"
              className="max-h-[60vh] w-full object-contain"
            />
            <span className="glass absolute right-3 bottom-3 rounded-full px-3.5 py-1.5 text-caption text-fg opacity-90 group-hover:opacity-100">
              Change image
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-3 px-6 py-10">
            <span className="grid size-14 place-items-center rounded-full bg-elevated text-gold">
              <ImageIcon aria-hidden strokeWidth={1.6} className="size-6.5" />
            </span>
            <span className="text-body-medium text-fg">
              {dragging ? 'Drop it here' : 'Drag a picture here, or click to choose'}
            </span>
            <span className="text-caption text-fg-muted">
              JPG, PNG, WebP or GIF · up to 2MB · max 4096px
            </span>
          </span>
        )}
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={shown ? 'Change image' : 'Choose an image'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          disabled={busy}
          onChange={(event) => {
            const chosen = event.target.files?.[0]
            if (chosen) onChoose(chosen)
            event.target.value = '' // so choosing the same file again still works
          }}
        />
      </label>
      {error && (
        <p id={errorId} role="alert" className="text-caption text-lannister">
          {error}
        </p>
      )}
    </div>
  )
}
