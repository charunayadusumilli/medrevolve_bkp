import { useEffect, useRef, useState } from 'react';

/**
 * Fading navigation, shared by medrevolve.com and medrevolveb2b.com.
 * The header quiets down while scrolling down through a chapter and
 * returns in full on scroll up, hover, focus, or near the top.
 * Returns props to spread on the header element.
 */
export default function useFadingNav() {
  const [quiet, setQuiet] = useState(false);
  const [held, setHeld] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 140) setQuiet(false);
      else if (y > lastY.current + 6) setQuiet(true);
      else if (y < lastY.current - 6) setQuiet(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const faded = quiet && !held;
  return {
    faded,
    headerProps: {
      onMouseEnter: () => setHeld(true),
      onMouseLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
    },
    headerClass: `transition-all duration-1000 ease-out ${faded ? 'opacity-35 saturate-50 hover:opacity-100' : 'opacity-100'}`,
  };
}
