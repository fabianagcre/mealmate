import { Link } from 'react-router';

/** Marca: un plato verde con una hoja de mango. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="flex-none">
      <rect width="40" height="40" rx="11" fill="#1F7A4D" />
      <circle cx="20" cy="20" r="12.5" fill="#FFFFFF" />
      <circle cx="20" cy="20" r="8.5" fill="none" stroke="#E3F1E8" strokeWidth="1.5" />
      <path d="M14.5 24.5c0-6 4-9.5 11-9.5 0 6.5-4 9.5-11 9.5z" fill="#E5A100" />
      <path d="M15.5 23.5 23 16.5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = '/', size = 34 }: { to?: string; dark?: boolean; size?: number }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 text-ink no-underline">
      <LogoMark size={size} />
      <span className="font-display text-[20px] font-extrabold tracking-[-0.02em]">MealMate</span>
    </Link>
  );
}
