import { isEntriesKey } from '@hooks/useEntries/useEntries.ts';
import { isFlightDetailsKey } from '@hooks/useFlightDetails/useFlightDetails.ts';
import { PAYMENT_STATUS_KEY } from '@hooks/usePaymentStatus/usePaymentStatus.ts';
import { PENDING_SLOTS_KEY } from '@hooks/usePendingSlots/usePendingSlots.ts';
import { PURCHASES_KEY } from '@hooks/usePurchases/usePurchases.ts';
import { useSWRConfig } from 'swr';

/**
 * Refreshes everything a new or changed entry touches: the pending list, the
 * entries, the reports and what depends on them. Entry mutations must call it.
 */
export const useRevalidateEntries = () => {
  const { mutate } = useSWRConfig();

  return () =>
    Promise.all([
      mutate(PENDING_SLOTS_KEY),
      mutate(isEntriesKey),
      mutate(isFlightDetailsKey),
      mutate(PAYMENT_STATUS_KEY),
      mutate(PURCHASES_KEY),
    ]);
};
