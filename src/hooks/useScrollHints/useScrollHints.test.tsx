import { useRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useScrollHints } from './useScrollHints.ts';

const Probe = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { canScrollStart, canScrollEnd } = useScrollHints(ref);
  return (
    <div ref={ref} data-testid="strip">
      {String(canScrollStart)}/{String(canScrollEnd)}
    </div>
  );
};

const setLayout = (el: HTMLElement, layout: Record<string, number>) => {
  for (const [key, value] of Object.entries(layout)) {
    Object.defineProperty(el, key, { value, configurable: true });
  }
};

describe('useScrollHints', () => {
  describe('when everything fits', () => {
    it('should report nothing to scroll to', () => {
      render(<Probe />);

      expect(screen.getByTestId('strip')).toHaveTextContent('false/false');
    });
  });

  describe('when content overflows and the strip is scrolled', () => {
    it('should report more content on the end, then on the start', () => {
      render(<Probe />);
      const strip = screen.getByTestId('strip');

      setLayout(strip, { clientWidth: 100, scrollWidth: 300, scrollLeft: 0 });
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });
      expect(strip).toHaveTextContent('false/true');

      setLayout(strip, { scrollLeft: 200 });
      act(() => {
        strip.dispatchEvent(new Event('scroll'));
      });
      expect(strip).toHaveTextContent('true/false');
    });
  });
});
