import { storeMeta } from '../lib/catalog';

/** Logo de la tienda sobre fondo blanco; sin logo, sus iniciales en un mosaico de color. */
export function StoreLogo({ store, height = 36, className = '' }: { store: string; height?: number; className?: string }) {
  const meta = storeMeta(store);
  if (meta.logo) {
    return (
      <span
        className={`inline-flex flex-none items-center justify-center rounded-control bg-white px-2 shadow-[inset_0_0_0_1px_var(--color-line)] ${className}`}
        style={{ height, minWidth: height * 2 }}
      >
        <img src={meta.logo} alt={meta.name} className="max-w-[96px] object-contain" style={{ height: height - 12 }} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-control text-sm font-bold text-white ${className}`}
      style={{ width: height, height, background: meta.color }}
    >
      {meta.initials}
    </span>
  );
}
