import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { ImageDropzone } from '@/components/posts/ImageDropzone'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { FormAlert } from '@/components/ui/FormAlert'
import { applyApiErrors } from '@/lib/formErrors'
import { checkImage } from '@/lib/imageFile'

const PostFormSchema = z.object({
  title: z.string().trim().max(80, 'Keep the title to 80 characters or fewer'),
  caption: z.string().trim().max(2000, 'Keep the caption to 2000 characters or fewer'),
})
export type PostFormValues = z.infer<typeof PostFormSchema> & { image: File | null }

/**
 * The form for both creating and editing a post.
 * Creating needs an image; editing keeps the current one unless you choose another.
 */
export function PostEditor({
  initial = { title: '', caption: '' },
  currentImageUrl,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { title: string; caption: string }
  currentImageUrl?: string
  submitLabel: string
  onSubmit: (values: PostFormValues, onProgress: (fraction: number) => void) => Promise<unknown>
  onCancel: () => void
}) {
  const [image, setImage] = useState<{ file: File; previewUrl: string } | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(PostFormSchema), defaultValues: initial })

  const titleLength = useWatch({ control, name: 'title' }).length

  // Free the preview's temporary address when it's replaced or the page closes
  useEffect(() => {
    if (!image) return
    return () => URL.revokeObjectURL(image.previewUrl)
  }, [image])
  const busy = progress !== null

  async function choose(file: File) {
    setChecking(true)
    const problem = await checkImage(file)
    setChecking(false)
    setImageError(problem)
    if (!problem) setImage({ file, previewUrl: URL.createObjectURL(file) })
  }

  const submit = handleSubmit(async (values) => {
    if (!image && !currentImageUrl) {
      setImageError('Choose an image for your post.')
      return
    }
    setFormError(null)
    setProgress(0)
    try {
      await onSubmit({ ...values, image: image?.file ?? null }, setProgress)
    } catch (error) {
      const banner = applyApiErrors(error, ['title', 'caption'] as const, setError)
      const imageMessage =
        error && typeof error === 'object' && 'fieldErrors' in error
          ? (error as { fieldErrors: Record<string, string[]> }).fieldErrors.image?.join(' ')
          : undefined
      if (imageMessage) setImageError(imageMessage)
      setFormError(imageMessage ? null : banner)
      setProgress(null)
    }
  })

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <ImageDropzone
        previewUrl={image?.previewUrl ?? null}
        currentImageUrl={currentImageUrl}
        error={imageError}
        busy={busy}
        onChoose={(file) => void choose(file)}
      />

      <div className="flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Input
          label="Title (optional)"
          hint={`${titleLength}/80`}
          maxLength={80}
          placeholder="Dragonstone at Dusk"
          error={errors.title?.message}
          disabled={busy}
          {...register('title')}
        />
        <Textarea
          label="Caption"
          rows={6}
          placeholder="Tell the realm what's happening…"
          error={errors.caption?.message}
          disabled={busy}
          {...register('caption')}
        />

        {busy && (
          <div className="flex flex-col gap-1.5">
            <progress
              aria-label="Upload progress"
              value={Math.round(progress * 100)}
              max={100}
              className="h-2 w-full overflow-hidden rounded-full bg-elevated [&::-moz-progress-bar]:bg-ember [&::-webkit-progress-bar]:bg-elevated [&::-webkit-progress-value]:bg-ember"
            />
            <p className="text-caption text-fg-secondary">
              {progress < 1 ? `Uploading… ${Math.round(progress * 100)}%` : 'Almost there…'}
            </p>
          </div>
        )}

        <div className="mt-auto flex justify-end gap-3">
          <Button variant="subtle" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy || checking}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}
