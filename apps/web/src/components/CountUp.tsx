import { useEffect, useRef, useState } from 'react';

const fmt = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Cuenta hasta un monto cuando se ve en pantalla. Los lectores de pantalla oyen el valor final. */
export function CountUp({ cents, duration = 1400, className = '' }: { cents: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const instant =
    typeof IntersectionObserver === 'undefined' ||
    (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [value, setValue] = useState(instant ? cents : 0);
  useEffect(() => {
    if (instant || !ref.current) return;
    let frame = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setValue(Math.round(cents * (1 - Math.pow(1 - t, 3))));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [cents, duration, instant]);
  return (
    <span ref={ref} className={className} aria-label={fmt(cents)}>
      <span aria-hidden="true">{fmt(value)}</span>
    </span>
  );
}
