import { fireEvent, render, screen } from '@tests/testing.tsx';
import { describe, expect, it, vi } from 'vitest';
import { PendingSessionsHistory } from './PendingSessionsHistory.tsx';

const setup = (over: Partial<Parameters<typeof PendingSessionsHistory>[0]>) => {
  const props = {
    isRunning: false,
    isHistoryComplete: false,
    isBlocked: false,
    startError: null,
    onScanHistory: vi.fn(),
    onScanRange: vi.fn(),
    onStop: vi.fn(),
    ...over,
  };
  render(<PendingSessionsHistory {...props} />);
  return props;
};

describe('PendingSessionsHistory', () => {
  describe('when no scan is running', () => {
    it('should offer both scans', () => {
      const props = setup({});

      fireEvent.click(screen.getByRole('button', { name: 'Scan history' }));
      fireEvent.click(screen.getByRole('button', { name: 'Scan a period' }));

      expect(props.onScanHistory).toHaveBeenCalledOnce();
      expect(props.onScanRange).toHaveBeenCalledOnce();
    });

    it('should disable both scans while the tunnel blocks requests', () => {
      setup({ isBlocked: true });

      expect(
        screen.getByRole('button', { name: 'Scan history' }),
      ).toBeDisabled();
      expect(
        screen.getByRole('button', { name: 'Scan a period' }),
      ).toBeDisabled();
    });

    it('should only offer the period once the history is complete', () => {
      setup({ isHistoryComplete: true });

      expect(screen.getByTestId('history-complete')).toHaveTextContent(
        'Your schedule history is fully scanned.',
      );
      expect(
        screen.queryByRole('button', { name: 'Scan history' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Scan a period' }),
      ).toBeEnabled();
    });

    it('should show why the scan could not start', () => {
      setup({ startError: 'A history scan is already running' });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'A history scan is already running',
      );
    });
  });

  describe('when a scan is running', () => {
    it('should only offer to stop it', () => {
      const props = setup({ isRunning: true });

      expect(
        screen.queryByRole('button', { name: 'Scan history' }),
      ).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Stop scan' }));
      expect(props.onStop).toHaveBeenCalledOnce();
    });
  });
});
