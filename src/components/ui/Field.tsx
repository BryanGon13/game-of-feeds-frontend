import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

const control =
  'w-full rounded-xl border bg-surface px-4 py-3 text-body text-fg placeholder:text-fg-muted transition ' +
  'focus:outline-none focus:ring-2 focus:ring-ember/60 disabled:opacity-50'

type FieldOwnProps = {
  label: string
  /** Shown under the box in grey, e.g. "Max 2MB" */
  hint?: ReactNode
  /** Shown under the box in red; also marks the box as invalid for screen readers */
  error?: ReactNode
  /** Keep the label for screen readers but don't show it (when the design has no visible label) */
  labelHidden?: boolean
}

function useFieldIds(id?: string) {
  const generated = useId()
  const fieldId = id ?? generated
  return { fieldId, hintId: `${fieldId}-hint`, errorId: `${fieldId}-error` }
}

function FieldWrapper({
  fieldId,
  label,
  labelHidden = false,
  hint,
  error,
  hintId,
  errorId,
  children,
}: FieldOwnProps & { fieldId: string; hintId: string; errorId: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className={labelHidden ? 'sr-only' : 'text-label text-fg-secondary'}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-caption text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-caption text-lannister">
          {error}
        </p>
      )}
    </div>
  )
}

function describedBy(hint: ReactNode, error: ReactNode, hintId: string, errorId: string) {
  return error ? errorId : hint ? hintId : undefined
}

export function Input({
  label,
  labelHidden,
  hint,
  error,
  id,
  className,
  ...props
}: FieldOwnProps & ComponentProps<'input'>) {
  const { fieldId, hintId, errorId } = useFieldIds(id)
  return (
    <FieldWrapper {...{ fieldId, label, labelHidden, hint, error, hintId, errorId }}>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint, error, hintId, errorId)}
        className={cn(control, error ? 'border-lannister' : 'border-border-subtle', className)}
        {...props}
      />
    </FieldWrapper>
  )
}

export function Textarea({
  label,
  labelHidden,
  hint,
  error,
  id,
  className,
  rows = 4,
  ...props
}: FieldOwnProps & ComponentProps<'textarea'>) {
  const { fieldId, hintId, errorId } = useFieldIds(id)
  return (
    <FieldWrapper {...{ fieldId, label, labelHidden, hint, error, hintId, errorId }}>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint, error, hintId, errorId)}
        className={cn(
          control,
          'resize-y',
          error ? 'border-lannister' : 'border-border-subtle',
          className,
        )}
        {...props}
      />
    </FieldWrapper>
  )
}
