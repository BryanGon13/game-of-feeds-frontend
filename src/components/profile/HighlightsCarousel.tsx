import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Post } from '@/api/schemas'
import { postAlt } from '@/components/posts/postLayout'
import { ChevronLeftIcon, ChevronRightIcon, CommentIcon, HeartIcon } from '@/components/ui/icons'
import { useInfinitePosts } from '@/hooks/usePosts'
import { optimizeImage } from '@/lib/cloudinary'
import { cn } from '@/lib/cn'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'

const MAX = 5
const MIN_TO_SHOW = 3

/** Where a card sits relative to the centre one: -1 is just left, 2 is two to the right */
function offsetOf(index: number, active: number, total: number) {
  let offset = index - active
  // Wrap around so the carousel feels endless
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

/**
 * A person's 5 most-liked posts as a "coverflow": the centre card large with a
 * glass info panel, the neighbours smaller and faded. Arrows, ← → keys, swipe
 * and dots move it. Hidden when there are fewer than 3 posts.
 */
export function HighlightsCarousel({ profileId, name }: { profileId: number; name: string }) {
  const { posts, isPending } = useInfinitePosts({ profileId, sort: 'popular' })
  const highlights = posts.slice(0, MAX)
  const [active, setActive] = useState(0)
  const total = highlights.length
  const section = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)

  const go = (index: number) => setActive((index + total) % total)

  // ← → work while focus is anywhere in the carousel (arrows, dots, the centre card)
  useEffect(() => {
    const element = section.current
    if (!element || total === 0) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      setActive((current) => (current + (event.key === 'ArrowRight' ? 1 : -1) + total) % total)
    }
    element.addEventListener('keydown', onKeyDown)
    return () => element.removeEventListener('keydown', onKeyDown)
  }, [total])

  // Swipe left/right on touch screens
  useEffect(() => {
    const element = viewport.current
    if (!element || total === 0) return
    let start: number | null = null
    const down = (event: PointerEvent) => (start = event.clientX)
    const up = (event: PointerEvent) => {
      if (start === null) return
      const distance = event.clientX - start
      start = null
      if (Math.abs(distance) > 40)
        setActive((current) => (current + (distance < 0 ? 1 : -1) + total) % total)
    }
    const cancel = () => (start = null)
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', cancel)
    return () => {
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointerup', up)
      element.removeEventListener('pointercancel', cancel)
    }
  }, [total])

  if (isPending || total < MIN_TO_SHOW) return null

  return (
    <section
      ref={section}
      aria-roledescription="carousel"
      aria-label={`${name}'s highlights`}
      className="flex flex-col gap-4"
    >
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-h2 text-fg">Highlights</h2>
        <div className="flex gap-2">
          <ArrowButton label="Previous highlight" onClick={() => go(active - 1)}>
            <ChevronLeftIcon aria-hidden className="size-5" />
          </ArrowButton>
          <ArrowButton label="Next highlight" onClick={() => go(active + 1)}>
            <ChevronRightIcon aria-hidden className="size-5" />
          </ArrowButton>
        </div>
      </div>

      <div
        ref={viewport}
        className="relative h-[22rem] touch-pan-y overflow-hidden rounded-panel sm:h-[26rem]"
      >
        {highlights.map((post, index) => (
          <Slide
            key={post.id}
            post={post}
            index={index}
            total={total}
            offset={offsetOf(index, active, total)}
            onSelect={() => go(index)}
          />
        ))}
      </div>

      <div className="flex justify-center gap-2">
        {highlights.map((post, index) => (
          <button
            key={post.id}
            type="button"
            aria-label={`Go to highlight ${index + 1}`}
            aria-current={index === active ? 'true' : undefined}
            onClick={() => go(index)}
            className="grid size-6 place-items-center rounded-full pointer-coarse:size-11 focus-visible:outline-2 focus-visible:outline-ember"
          >
            <span
              aria-hidden
              className={cn(
                'h-1.5 rounded-full transition-all motion-reduce:transition-none',
                index === active ? 'w-5 bg-ember' : 'w-1.5 bg-fg-muted',
              )}
            />
          </button>
        ))}
      </div>
    </section>
  )
}

function Slide({
  post,
  index,
  total,
  offset,
  onSelect,
}: {
  post: Post
  index: number
  total: number
  offset: number
  onSelect: () => void
}) {
  const isCentre = offset === 0
  const distance = Math.abs(offset)
  const hidden = distance > 2

  return (
    <article
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      aria-hidden={!isCentre}
      inert={!isCentre}
      style={{
        transform: `translateX(calc(-50% + ${offset * 58}%)) scale(${1 - distance * 0.16})`,
        zIndex: 10 - distance,
        opacity: hidden ? 0 : 1 - distance * 0.35,
      }}
      className="absolute top-0 left-1/2 h-full w-[78%] transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none sm:w-[56%] lg:w-[46%]"
    >
      <div className="relative h-full overflow-hidden rounded-panel border border-border-subtle bg-elevated shadow-[0_24px_60px_rgb(0_0_0/0.5)]">
        <img
          src={optimizeImage(post.image, 640)}
          alt={postAlt(post)}
          loading="lazy"
          draggable={false}
          className="size-full object-cover select-none"
        />
        {isCentre && (
          // Darkens the bottom so the panel's text reads on any picture
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-base/85 to-transparent"
          />
        )}
        {isCentre ? (
          <Link
            to={paths.post(post.id)}
            className="absolute inset-x-3 bottom-3 flex flex-col gap-1.5 rounded-card border border-white/10 bg-base/55 p-4 backdrop-blur-md focus-visible:outline-2 focus-visible:outline-ember"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="truncate text-body-medium text-fg">
                {post.title?.trim() || 'Untitled'}
              </span>
              <span className="shrink-0 text-caption text-fg-secondary">
                {index + 1} / {total}
              </span>
            </span>
            {post.caption.trim() && (
              <span className="line-clamp-2 text-caption text-fg-secondary">{post.caption}</span>
            )}
            <span className="flex gap-4 text-caption text-fg-secondary">
              <span className="flex items-center gap-1">
                <HeartIcon aria-hidden strokeWidth={1.8} className="size-3.5" />
                {formatCount(post.likes_count)}
                <span className="sr-only">likes</span>
              </span>
              <span className="flex items-center gap-1">
                <CommentIcon aria-hidden strokeWidth={1.8} className="size-3.5" />
                {formatCount(post.comments_count)}
                <span className="sr-only">comments</span>
              </span>
            </span>
          </Link>
        ) : (
          // Side cards: a tap brings them to the centre (mouse/touch only; the arrows do this for keyboards)
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={onSelect}
            className="absolute inset-0 cursor-pointer bg-base/30"
          />
        )}
      </div>
    </article>
  )
}

function ArrowButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="glass grid size-10 place-items-center pointer-coarse:size-11 rounded-full text-fg transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-ember"
    >
      {children}
    </button>
  )
}
