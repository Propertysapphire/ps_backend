import { useEffect, useRef, useState } from 'react';

/**
 * Fires once when the observed element comes within `rootMargin` of the viewport.
 */
export function useInViewTrigger(rootMargin = '250px 0px') {
  const ref = useRef(null);
  const [hasEntered, setHasEntered] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    if (hasEntered) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEntered, rootMargin]);

  return { ref, hasEntered };
}
