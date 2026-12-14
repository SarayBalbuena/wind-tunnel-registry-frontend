import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { getPendingSlots } from '@services/syncService/sync.service.ts';
import useSWR from 'swr';

export const PENDING_SLOTS_KEY = 'pending-slots';

export const usePendingSlots = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error } = useSWR(
    isAuthenticated ? PENDING_SLOTS_KEY : null,
    getPendingSlots,
    { revalidateOnFocus: false },
  );

  return { pendingSlots: data, isLoading, error };
};
