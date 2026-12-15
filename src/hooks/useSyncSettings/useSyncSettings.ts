import { useAuth } from '@hooks/useAuth/useAuth.ts';
import {
  getSyncSettings,
  updateSyncSettings,
} from '@services/syncService/sync.service.ts';
import { type UpdateSyncSettingsPayload } from '@services/syncService/sync.service.types.ts';
import useSWR from 'swr';

export const SYNC_SETTINGS_KEY = 'sync-settings';

export const useSyncSettings = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error, mutate } = useSWR(
    isAuthenticated ? SYNC_SETTINGS_KEY : null,
    getSyncSettings,
    { revalidateOnFocus: false },
  );

  const saveSettings = async (payload: UpdateSyncSettingsPayload) => {
    await mutate(await updateSyncSettings(payload), { revalidate: false });
  };

  return { settings: data, isLoading, error, saveSettings, refresh: mutate };
};
