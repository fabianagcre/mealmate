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
    <Tag className={`rounded-card border border-line bg-white ${dark ? 'border-mm-green/30' : ''} ${className}`}>{children}</Tag>
  );
}

export function Chip({
  selected,
  onToggle,
  children,
  tone = '#1F7A4D',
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
      className="h-10 cursor-pointer rounded-[10px] border-0 px-4 text-[15px] font-medium transition"
      style={selected ? { background: tone, color: '#FFFFFF' } : { background: '#E9F0EA', color: '#13251C' }}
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
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-[11px] bg-fill-2 p-[3px]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`cursor-pointer rounded-[9px] px-3.5 text-sm text-ink transition ${size === 'sm' ? 'h-8' : 'h-[34px]'} ${
              on ? 'bg-white font-semibold text-mm-green-ink shadow-[0_1px_2px_rgba(19,37,28,0.12)]' : 'font-medium text-ink-2'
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
    <div className={`rounded-card border px-5 py-4 ${dark ? 'border-mm-green/30 bg-mm-green-soft' : 'border-line bg-white'}`}>
      <div className="text-[13px] text-ink-2">{label}</div>
      <div className="font-display text-[28px] font-bold tracking-[-0.02em] whitespace-nowrap">{value}</div>
      {note && <div className={`text-[13px] ${noteClass}`}>{note}</div>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  /** Dato de contexto; se muestra solo si no hay subtítulo. */
  eyebrow?: string;
  eyebrowColor?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="m-0 text-[32px] leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-[40px]">{title}</h1>
        {(subtitle || eyebrow) && (
          <p className="mt-2 mb-0 max-w-[62ch] text-[16px] text-ink-2">{subtitle ?? eyebrow}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-card bg-fill ${className}`} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-line bg-white p-6">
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
