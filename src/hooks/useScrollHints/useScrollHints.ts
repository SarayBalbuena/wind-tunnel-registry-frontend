import { type RefObject, useEffect, useState } from 'react';
import { getScrollHints } from '@components/DashboardTabs/DashboardTabs.helpers.ts';

/** Tells whether a horizontally scrollable element has more content out of view on each side. */
export const useScrollHints = (ref: RefObject<HTMLElement | null>) => {
  const [hints, setHints] = useState({
    canScrollStart: false,
    canScrollEnd: false,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => setHints(getScrollHints(element));

    update();
    element.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      element.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref]);

  return hints;
};
