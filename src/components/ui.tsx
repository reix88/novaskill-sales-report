import type { ReactNode } from 'react'

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { id: T; label: string; hint?: string }[]
  onChange: (id: T) => void
  size?: 'md' | 'sm'
}

/** Переключатель-сегменты. Кнопки с aria-pressed: работает с клавиатуры и экранным диктором. */
export function Segmented<T extends string>({ label, value, options, onChange, size = 'md' }: SegmentedProps<T>) {
  return (
    <div className={`seg seg--${size}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="seg__btn"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.label}
          {o.hint && <span className="seg__hint">{o.hint}</span>}
        </button>
      ))}
    </div>
  )
}

interface SectionProps {
  id: string
  step: string
  title: ReactNode
  lead?: ReactNode
  aside?: ReactNode
  children: ReactNode
  className?: string
}

export function Section({ id, step, title, lead, aside, children, className = '' }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`} aria-labelledby={`${id}-title`}>
      <header className="section__head">
        <div>
          <p className="eyebrow">{step}</p>
          <h2 id={`${id}-title`}>{title}</h2>
          {lead && <p className="section__lead">{lead}</p>}
        </div>
        {aside && <div className="section__aside">{aside}</div>}
      </header>
      {children}
    </section>
  )
}

export function Insight({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'good' }) {
  return (
    <p className={`insight insight--${tone}`}>
      <span className="insight__mark" aria-hidden="true">
        {tone === 'warn' ? '!' : tone === 'good' ? '✓' : 'i'}
      </span>
      <span>{children}</span>
    </p>
  )
}
