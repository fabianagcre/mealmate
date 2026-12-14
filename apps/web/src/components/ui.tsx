import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonClass, type Size, type Variant } from './button-class';

export function Button({
  variant,
  size,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  className = '',
  ...rest
}: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

export function Card({
  children,
  className = '',
  dark = false,
  as: Tag = 'section',
}: {
  children: ReactNode;
  className?: string;
  dark?: boolean;
  as?: 'section' | 'div' | 'article' | 'aside';
}) {
  return (
    <Tag className={`rounded-card ${dark ? 'bg-mint text-ink shadow-[inset_0_0_0_1px_#C3E6CF]' : 'bg-white'} ${className}`}>{children}</Tag>
  );
}

export function Chip({
  selected,
  onToggle,
  children,
  tone = '#1A7F37',
}: {
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
  /** Color de fondo cuando está activa (negro para preferencias, frambuesa para restricciones). */
  tone?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className="h-10 cursor-pointer rounded-full px-4 text-[15px] font-medium transition"
      style={selected ? { background: tone, color: '#FFFFFF' } : { background: '#F2F2F5', color: '#1D1D1F' }}
    >
      {children}
    </button>
  );
}

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  size = 'md',
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-[11px] bg-[#E3E3E8] p-[3px]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`cursor-pointer rounded-[9px] px-3.5 text-sm text-ink transition ${size === 'sm' ? 'h-8' : 'h-[34px]'} ${
              on ? 'bg-white font-semibold shadow-[0_2px_6px_rgba(0,0,0,0.12)]' : 'font-medium'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
  noteClass = 'text-ink-2',
  dark = false,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  noteClass?: string;
  dark?: boolean;
}) {
  return (
    <div className={`rounded-[20px] px-5 py-[18px] ${dark ? 'bg-mint text-ink shadow-[inset_0_0_0_1px_#C3E6CF]' : 'bg-white'}`}>
      <div className={`text-[13px] ${dark ? 'text-ink-dark-2' : 'text-ink-2'}`}>{label}</div>
      <div className="text-[30px] font-bold tracking-[-0.04em] whitespace-nowrap">{value}</div>
      {note && <div className={`text-[13px] ${noteClass}`}>{note}</div>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  eyebrowColor,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="m-0 text-[15px] font-semibold" style={{ color: eyebrowColor }}>
          {eyebrow}
        </p>
        <h1 className="mt-0.5 mb-0 text-[32px] font-bold tracking-display sm:text-[40px]">{title}</h1>
        {subtitle && <p className="mt-1.5 mb-0 text-[17px] text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-card bg-white/70 ${className}`} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-card bg-white p-6">
      <p className="m-0 font-semibold">No pudimos cargar esta información.</p>
      <p className="mt-1 mb-0 text-ink-2">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
