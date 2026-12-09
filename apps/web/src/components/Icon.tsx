import { ICONS, type IconName } from './icons';

interface IconProps {
  name?: IconName;
  d?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
}

export function Icon({ name, d, size = 20, strokeWidth = 2.2, color = 'currentColor', className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d ?? (name ? ICONS[name] : '')} />
    </svg>
  );
}

/** Icono blanco sobre un mosaico de color, como en los ajustes de iOS. */
export function IconTile({
  name,
  d,
  bg,
  size = 40,
  radius,
}: {
  name?: IconName;
  d?: string;
  bg: string;
  size?: number;
  radius?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-none items-center justify-center"
      style={{ width: size, height: size, borderRadius: radius ?? Math.round(size * 0.28), background: bg }}
    >
      <Icon name={name} d={d} size={Math.round(size * 0.5)} color="#FFFFFF" />
    </span>
  );
}
