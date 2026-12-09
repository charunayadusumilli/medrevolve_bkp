import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './Reveal';

/** Image that drifts slightly against the scroll. Still when the visitor asks for reduced motion. */
export default function ParallaxImg({ src, alt = '', className = '', strength = 0.08 }) {
  const box = useRef(null);
  const img = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!box.current || !img.current) return;
      const r = box.current.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -strength;
      img.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.14)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [strength]);

  return (
    <div ref={box} className={`overflow-hidden ${className}`}>
      <img ref={img} src={src} alt={alt} loading="lazy" className="h-full w-full object-cover will-change-transform" />
    </div>
  );
}
