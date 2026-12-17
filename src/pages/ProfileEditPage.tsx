import { PageTitle } from '@/components/layout/PageTitle'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import type { Profile } from '@/api/schemas'
import { HouseChip } from '@/components/houses/HouseChip'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input, Textarea } from '@/components/ui/Field'
import { FormAlert } from '@/components/ui/FormAlert'
import { UserIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { useHouses } from '@/hooks/useHouses'
import { useProfile } from '@/hooks/useProfile'
import { useUpdateProfile } from '@/hooks/useUpdateProfile'
import { applyApiErrors } from '@/lib/formErrors'
import { houseColor } from '@/lib/houses'
import { checkImage } from '@/lib/imageFile'
import { paths } from '@/lib/paths'
import { toast } from '@/lib/toast'

const ProfileFormSchema = z.object({
  display_name: z.string().trim().max(50, 'Keep your name to 50 characters or fewer'),
  bio: z.string().trim().max(500, 'Keep your bio to 500 characters or fewer'),
})

export default function ProfileEditPage() {
  const profileId = Number(useParams().profileId)
  const {
    data: profile,
    isPending,
    isError,
  } = useProfile(Number.isInteger(profileId) ? profileId : null)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageTitle title="Edit profile" />
      <h1 className="text-h1 text-fg">Edit profile</h1>
      {isPending ? (
        <output aria-label="Loading profile" className="flex flex-col gap-5">
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-12" />
          <Skeleton className="h-28" />
        </output>
      ) : isError || !profile.is_owner ? (
        <EmptyState
          icon={UserIcon}
          title="You can't edit this profile"
          action={
            <Link to={paths.home} className={buttonClasses({})}>
              Back to the feed
            </Link>
          }
        >
          You can only change your own profile.
        </EmptyState>
      ) : (
        <ProfileForm profile={profile} />
      )}
    </div>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const navigate = useNavigate()
  const update = useUpdateProfile(profile.id)
  const { data: houses = [] } = useHouses()
  const pictureId = useId()
  const [house, setHouse] = useState<number | null>(profile.house)
  const [picture, setPicture] = useState<{ file: File; previewUrl: string } | null>(null)
  const [pictureError, setPictureError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProfileFormSchema),
    defaultValues: { display_name: profile.display_name, bio: profile.bio },
  })

  useEffect(() => {
    if (!picture) return
    return () => URL.revokeObjectURL(picture.previewUrl)
  }, [picture])

  async function choosePicture(file: File) {
    const problem = await checkImage(file)
    setPictureError(problem)
    if (!problem) setPicture({ file, previewUrl: URL.createObjectURL(file) })
  }

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await update.mutateAsync({
        display_name: values.display_name,
        bio: values.bio,
        house,
        profile_image: picture?.file,
      })
      toast('Profile updated')
      await navigate(paths.profile(profile.id), { replace: true })
    } catch (error) {
      const banner = applyApiErrors(error, ['display_name', 'bio'] as const, setError)
      setFormError(banner)
    }
  })

  const name = profile.display_name || profile.owner

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-7">
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="flex items-center gap-5">
        <Avatar src={picture?.previewUrl ?? profile.profile_image} name={name} size="xl" ring />
        <div className="flex flex-col gap-2">
          <label
            htmlFor={pictureId}
            className={buttonClasses({
              variant: 'ghost',
              size: 'sm',
              className:
                'w-fit cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember',
            })}
          >
            Change picture
            <input
              id={pictureId}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-describedby={pictureError ? `${pictureId}-error` : `${pictureId}-hint`}
              aria-invalid={pictureError ? true : undefined}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void choosePicture(file)
                event.target.value = ''
              }}
            />
          </label>
          {pictureError ? (
            <p id={`${pictureId}-error`} role="alert" className="text-caption text-danger">
              {pictureError}
            </p>
          ) : (
            <p id={`${pictureId}-hint`} className="text-caption text-fg-muted">
              JPG, PNG or WebP · up to 2MB
            </p>
          )}
        </div>
      </div>

      <Input
        label="Display name"
        hint="Shown on your profile instead of your username"
        placeholder={profile.owner}
        maxLength={50}
        error={errors.display_name?.message}
        {...register('display_name')}
      />
      <Textarea
        label="Bio"
        rows={4}
        maxLength={500}
        placeholder="Tell the realm about yourself"
        error={errors.bio?.message}
        {...register('bio')}
      />

      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-3 text-label text-fg-secondary">Your house</legend>
        <div className="flex flex-wrap gap-2">
          <HouseChip
            name="No house"
            color="var(--color-fg-muted)"
            selected={house === null}
            onSelect={() => setHouse(null)}
          />
          {houses.map((item) => (
            <HouseChip
              key={item.id}
              name={item.name}
              color={houseColor(item)}
              selected={house === item.id}
              onSelect={() => setHouse(item.id)}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3">
        <Button variant="subtle" onClick={() => void navigate(paths.profile(profile.id))}>
          Cancel
        </Button>
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  )
}
