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
