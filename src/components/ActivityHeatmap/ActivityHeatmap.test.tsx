import { ActivityHeatmap } from '@components/ActivityHeatmap/ActivityHeatmap.tsx';
import { render, screen } from '@tests/testing.tsx';
import { describe, expect, it, vi } from 'vitest';

describe('ActivityHeatmap', () => {
  describe('when the flights load', () => {
    it('should summarise the last year and draw a square per day', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 2, 20));

      render(<ActivityHeatmap />);

      expect(
        await screen.findByRole('heading', {
          name: '3 flights in the last year',
        }),
      ).toBeInTheDocument();
      expect(screen.getByTitle('45 min on Mar 9, 2026')).toBeInTheDocument();
      expect(
        screen.getByTitle('No flights on Mar 20, 2026'),
      ).toBeInTheDocument();

      vi.useRealTimers();
    });
  });

  describe('when opening a day', () => {
    it('should link days with flights to the log and leave empty days as plain squares', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 2, 20));

      render(<ActivityHeatmap />);

      const flightDay = await screen.findByRole('link', {
        name: /45 min on Mar 9, 2026/,
      });
      expect(flightDay).toHaveAttribute('href', '/log?date=2026-03-09');
      expect(
        screen.getByRole('link', { name: 'View full log' }),
      ).toHaveAttribute('href', '/log');
      expect(screen.getByTitle('No flights on Mar 20, 2026').tagName).toBe(
        'SPAN',
      );

      vi.useRealTimers();
    });
  });
});
