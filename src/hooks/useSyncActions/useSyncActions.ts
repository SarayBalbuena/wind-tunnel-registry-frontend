import { useState } from 'react';
import { isEntriesKey } from '@hooks/useEntries/useEntries.ts';
import { isFlightDetailsKey } from '@hooks/useFlightDetails/useFlightDetails.ts';
import { PAYMENT_STATUS_KEY } from '@hooks/usePaymentStatus/usePaymentStatus.ts';
import { PENDING_SLOTS_KEY } from '@hooks/usePendingSlots/usePendingSlots.ts';
import { PURCHASES_KEY } from '@hooks/usePurchases/usePurchases.ts';
import {
  confirmPendingSlot,
  dismissPendingSlot,
  syncWindoor,
} from '@services/syncService/sync.service.ts';
import { type SyncResult } from '@services/syncService/sync.service.types.ts';
import { useSWRConfig } from 'swr';

/**
 * Confirm, dismiss or sync. Anything that can create an entry also revalidates
 * the entries and the reports, like the other entry mutations do.
 */
export const useSyncActions = () => {
  const { mutate } = useSWRConfig();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const revalidateEntries = () =>
    Promise.all([
      mutate(PENDING_SLOTS_KEY),
      mutate(isEntriesKey),
      mutate(isFlightDetailsKey),
      mutate(PAYMENT_STATUS_KEY),
      mutate(PURCHASES_KEY),
    ]);

  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof Error ? caught : new Error('Request failed'));
    }
  };

  const confirm = (id: string) =>
    run(async () => {
      setBusyId(id);
      try {
        await confirmPendingSlot(id);
        await revalidateEntries();
      } finally {
        setBusyId(null);
      }
    });

  const dismiss = (id: string) =>
    run(async () => {
      setBusyId(id);
      try {
        await dismissPendingSlot(id);
        await mutate(PENDING_SLOTS_KEY);
      } finally {
        setBusyId(null);
      }
    });

  const syncNow = () =>
    run(async () => {
      setIsSyncing(true);
      try {
        setLastResult(await syncWindoor());
        await revalidateEntries();
      } finally {
        setIsSyncing(false);
      }
    });

  return { confirm, dismiss, syncNow, busyId, isSyncing, lastResult, error };
};
