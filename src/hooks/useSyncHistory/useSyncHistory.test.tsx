import { usePendingSlots } from '@hooks/usePendingSlots/usePendingSlots.ts';
import { server } from '@tests/mocks/server.ts';
import { SYNC_HISTORY_IDLE_MOCK } from '@tests/mocks/sync/syncMock.ts';
import { render, screen, waitFor } from '@tests/testing.tsx';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { useSyncHistory } from './useSyncHistory.ts';

const Harness = () => {
  const { isRunning } = useSyncHistory();
  const { pendingSlots } = usePendingSlots();

  return (
    <output data-testid="state">
      {isRunning ? 'running' : 'idle'} · {pendingSlots?.length ?? '-'} pending
    </output>
  );
};

describe('useSyncHistory', () => {
  describe('when a scan finishes', () => {
    it('should refresh what the scan may have added', async () => {
      let pendingReads = 0;
      let historyReads = 0;
      server.use(
        http.get(`${API_URL}/sync/pending`, () => {
          pendingReads += 1;
          return HttpResponse.json([]);
        }),
        http.get(`${API_URL}/sync/windoor/history`, () => {
          historyReads += 1;
          return HttpResponse.json({
            ...SYNC_HISTORY_IDLE_MOCK,
            chunks: 2,
            // Running on the first read, finished on the next
            running: historyReads === 1,
            done: historyReads === 1 ? 1 : 2,
          });
        }),
      );
      render(<Harness />);

      await waitFor(() =>
        expect(screen.getByTestId('state')).toHaveTextContent('running'),
      );
      const readsWhileRunning = pendingReads;

      await waitFor(
        () => {
          expect(screen.getByTestId('state')).toHaveTextContent('idle');
          expect(pendingReads).toBeGreaterThan(readsWhileRunning);
        },
        { timeout: 6000 },
      );
    }, 10000);
  });

  describe('when no scan was seen running', () => {
    it('should not refresh anything', async () => {
      let pendingReads = 0;
      server.use(
        http.get(`${API_URL}/sync/pending`, () => {
          pendingReads += 1;
          return HttpResponse.json([]);
        }),
      );
      render(<Harness />);

      await waitFor(() =>
        expect(screen.getByTestId('state')).toHaveTextContent('idle · 0'),
      );
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(pendingReads).toBe(1);
    });
  });
});
