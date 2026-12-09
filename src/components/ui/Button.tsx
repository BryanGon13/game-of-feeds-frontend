import type { ComponentProps } from 'react'
import { buttonClasses, type ButtonStyleOptions } from '@/components/ui/buttonClasses'
import { SpinnerIcon } from '@/components/ui/icons'

type ButtonProps = ComponentProps<'button'> &
  ButtonStyleOptions & {
    /** Shows a spinner and blocks clicks while something is saving */
    loading?: boolean
  }

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {loading && <SpinnerIcon aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  )
}
