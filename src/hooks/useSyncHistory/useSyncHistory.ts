import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { useRevalidateEntries } from '@hooks/useRevalidateEntries/useRevalidateEntries.ts';
import {
  cancelSyncHistory,
  getSyncHistory,
  getSyncHistoryEstimate,
  startSyncHistory,
} from '@services/syncService/sync.service.ts';
import { type SyncHistoryRange } from '@services/syncService/sync.service.types.ts';
import { ApiError } from '@services/utils/apiFetch.ts';
import useSWR from 'swr';
import { i18n } from '@/i18n/i18n.ts';
import { POLL_MS } from './useSyncHistory.constants.ts';

export const SYNC_HISTORY_KEY = 'sync-history';
export const SYNC_HISTORY_ESTIMATE_KEY = 'sync-history-estimate';

/**
 * The scan of the schedule history, one period (about six months) at a time.
 * The server runs it in the background, so this polls its progress while it
 * runs and refreshes the entries, reports and the next estimate when it
 * finishes.
 */
export const useSyncHistory = () => {
  const { isAuthenticated } = useAuth();
  const revalidateEntries = useRevalidateEntries();
  const [startError, setStartError] = useState<string | null>(null);

  // SWR only schedules a polling function when it mounts, before any data
  // exists, so the interval has to be a number that follows the server state
  const [pollMs, setPollMs] = useState(0);
  const { data, mutate } = useSWR(
    isAuthenticated ? SYNC_HISTORY_KEY : null,
    getSyncHistory,
    { revalidateOnFocus: false, refreshInterval: pollMs },
  );

  // What the next scan would read, so the user can see it before starting
  const { data: estimate, mutate: refreshEstimate } = useSWR(
    isAuthenticated ? SYNC_HISTORY_ESTIMATE_KEY : null,
    getSyncHistoryEstimate,
    // Back on the tab, the pause between scans may be over
    { revalidateOnFocus: true },
  );

  const wasRunning = useRef(false);
  const isRunning = data?.running ?? false;
  useEffect(() => {
    setPollMs(isRunning ? POLL_MS : 0);
    // Only a scan seen running counts: an old finished one must not refresh
    if (wasRunning.current && !isRunning) {
      void revalidateEntries();
      void refreshEstimate();
    }
    wasRunning.current = isRunning;
  }, [isRunning, revalidateEntries, refreshEstimate]);

  /** Starts the next period, or the given days when a range is passed. */
  const start = async (range?: SyncHistoryRange) => {
    setStartError(null);
    try {
      await mutate(await startSyncHistory(range), { revalidate: false });
      void refreshEstimate();
    } catch (caught) {
      setStartError(
        caught instanceof ApiError && caught.details
          ? caught.details
          : i18n.t('sync.startFailed'),
      );
    }
  };

  const stop = async () => {
    setStartError(null);
    try {
      await mutate(await cancelSyncHistory(), { revalidate: false });
    } catch {
      setStartError(i18n.t('sync.stopFailed'));
    }
  };

  return { history: data, estimate, isRunning, start, stop, startError };
};
