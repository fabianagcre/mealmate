import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';

/** Detiene las animaciones de su contenido hasta que entra en pantalla. */
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }: { as?: ElementType; className?: string; children: ReactNode; id?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (inView || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [inView]);
  return (
    <Tag ref={ref} data-reveal="" className={`${inView ? 'is-in' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
