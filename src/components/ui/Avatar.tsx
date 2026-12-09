import { useState } from 'react'
import { cn } from '@/lib/cn'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const sizes: Record<Size, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-caption',
  md: 'size-10 text-body-medium',
  lg: 'size-18 text-h1',
  xl: 'size-30 text-display-xl',
}

type AvatarProps = {
  src?: string | null
  /** The person's name, used for the alt text and the fallback letter */
  name: string
  size?: Size
  /** Ember → gold ring, used for the signed-in user */
  ring?: boolean
  className?: string
}

/** A round profile picture; shows the first letter if the image is missing or broken */
export function Avatar({ src, name, size = 'md', ring = false, className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-elevated',
        sizes[size],
        ring && 'ring-3 ring-ember ring-offset-2 ring-offset-surface',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <>
          <span aria-hidden className="font-display font-bold text-fg-secondary uppercase">
            {name.trim().charAt(0) || '?'}
          </span>
          <span className="sr-only">{name}</span>
        </>
      )}
    </span>
  )
}
