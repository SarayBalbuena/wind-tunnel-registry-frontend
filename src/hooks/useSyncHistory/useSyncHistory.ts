import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { useRevalidateEntries } from '@hooks/useRevalidateEntries/useRevalidateEntries.ts';
import {
  cancelSyncHistory,
  getSyncHistory,
  startSyncHistory,
} from '@services/syncService/sync.service.ts';
import { ApiError } from '@services/utils/apiFetch.ts';
import useSWR from 'swr';
import { POLL_MS } from './useSyncHistory.constants.ts';

export const SYNC_HISTORY_KEY = 'sync-history';

/**
 * The scan of the whole schedule history. The server runs it in the
 * background, so this polls its progress while it runs and refreshes the
 * entries and reports when it finishes.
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

  const wasRunning = useRef(false);
  const isRunning = data?.running ?? false;
  useEffect(() => {
    setPollMs(isRunning ? POLL_MS : 0);
    // Only a scan seen running counts: an old finished one must not refresh
    if (wasRunning.current && !isRunning) void revalidateEntries();
    wasRunning.current = isRunning;
  }, [isRunning, revalidateEntries]);

  const start = async () => {
    setStartError(null);
    try {
      await mutate(await startSyncHistory(), { revalidate: false });
    } catch (caught) {
      setStartError(
        caught instanceof ApiError && caught.details
          ? caught.details
          : 'Could not start the scan. Try again in a moment.',
      );
    }
  };

  const stop = async () => {
    setStartError(null);
    try {
      await mutate(await cancelSyncHistory(), { revalidate: false });
    } catch {
      setStartError('Could not stop the scan. Try again in a moment.');
    }
  };

  return { history: data, isRunning, start, stop, startError };
};
