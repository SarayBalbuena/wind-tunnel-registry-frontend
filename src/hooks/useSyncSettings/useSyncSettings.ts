import { useAuth } from '@hooks/useAuth/useAuth.ts';
import {
  getSyncSettings,
  updateSyncSettings,
} from '@services/syncService/sync.service.ts';
import useSWR from 'swr';

export const SYNC_SETTINGS_KEY = 'sync-settings';

export const useSyncSettings = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error, mutate } = useSWR(
    isAuthenticated ? SYNC_SETTINGS_KEY : null,
    getSyncSettings,
    { revalidateOnFocus: false },
  );

  const saveNames = async (names: string[]) => {
    await mutate(await updateSyncSettings(names), { revalidate: false });
  };

  return { settings: data, isLoading, error, saveNames };
};
