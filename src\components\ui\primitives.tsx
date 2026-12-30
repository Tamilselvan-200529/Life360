import React, { useEffect } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { X } from 'lucide-react'
import { usePlatform } from '../../platform'

export function cn(...inputs: Array<string | undefined | null | false>) {
  return twMerge(clsx(inputs))
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('surface p-5 md:p-6', className)} {...props} />
}

export function Badge({
  className,
  tone = 'sage',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: 'sage' | 'gold' | 'neutral' | 'rose' | 'info' }) {
  const styles = {
    sage: 'bg-sage-100 text-sage-800 dark:bg-sage-900/60 dark:text-sage-200',
    gold: 'bg-[#F5EADE] text-[#7A5128] dark:bg-[#D4A373]/20 dark:text-[#E8C7A4]',
    neutral: 'bg-muted-surface text-soft',
    rose: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200',
    info: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap',
        styles[tone],
        className
      )}
      {...props}
    />
  )
}

export function ProgressBar({
  value,
  color,
  className,
  label
}: {
  value: number
  color?: string
  className?: string
  label?: string
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted-surface', className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${clamped}%`, backgroundColor: color || 'var(--primary)' }}
      />
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action
}: {
  icon?: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-muted)]/40 px-6 py-10 text-center">
      {icon && <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] text-[var(--primary)] shadow-soft">{icon}</div>}
      <h3 className="font-display text-lg font-medium text-[var(--text)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg'
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  maxWidth?: string
}) {
  const {t}=usePlatform()
  const ref=React.useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current
    if(!el||!open)return
    el.showModal()
    return ()=>el.close()
  },[open])
  if(!open)return null
  return (
    <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}}
      className={cn('mx-auto my-auto w-[94%] max-h-[90dvh] overflow-y-auto rounded-3xl bg-[var(--bg-elevated)] text-[var(--text)] border border-[var(--border)] shadow-2xl backdrop:bg-black/40',maxWidth)}>
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <h2 className="font-display text-xl font-medium text-[var(--text)]">{title}</h2>
                {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-soft hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
                aria-label={t('Close modal','மூடு')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 sm:p-6">{children}</div>
      </dialog>
  )
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text)]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-soft max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#52796F" />
      <path d="M13 34Q11 14 36 11Q37 35 18 34L31 18Z" fill="#F8F7F2" />
      <circle cx="34" cy="34" r="3" fill="#D4A373" />
    </svg>
  )
}

export function Spinner() {
  return (
    <div className="flex h-6 w-6 items-center justify-center" aria-label="Loading">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--primary)]" />
    </div>
  )
}
