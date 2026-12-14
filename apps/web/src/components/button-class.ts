export type Variant = 'primary' | 'secondary' | 'dark';
export type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-mm-green text-white hover:bg-mm-green-ink',
  secondary: 'bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)] hover:bg-fog',
  dark: 'bg-ink text-white hover:bg-graphite',
};
const sizes: Record<Size, string> = {
  sm: 'h-8 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-[52px] px-7 text-[17px]',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold no-underline transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${extra}`;
}

