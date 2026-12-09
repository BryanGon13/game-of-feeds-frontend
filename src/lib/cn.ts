import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins class names and lets later Tailwind classes win over earlier ones,
 * so a component's default styles can be overridden from outside:
 * cn('px-4 text-fg', isActive && 'text-ember', className)
 */
export function cn(...classes: ClassValue[]): string {
  return twMerge(clsx(classes))
}
