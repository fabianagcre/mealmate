import { useState } from 'react';
import { Icon } from './Icon';

/** Foto del producto tomada de la tienda; si no carga, un ícono de carrito. */
export function ProductThumb({ src, alt, size = 52 }: { src?: string | null; alt: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="flex flex-none items-center justify-center overflow-hidden rounded-xl bg-white shadow-[inset_0_0_0_1px_var(--color-line)]"
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-contain p-1" />
      ) : (
        <Icon name="cart" size={Math.round(size * 0.42)} color="#86868B" />
      )}
    </span>
  );
}
