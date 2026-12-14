import { apiFetch } from '@services/utils/apiFetch';
import {
  type PendingSlotsResponse,
  type SyncResult,
  type SyncSettings,
  type UpdateSyncSettingsPayload,
} from './sync.service.types';

export const getPendingSlots = async (): Promise<PendingSlotsResponse> =>
  await apiFetch('/sync/pending');

/** Syncs the last two weeks (the backend default). */
export const syncWindoor = async (): Promise<SyncResult> =>
  await apiFetch('/sync/windoor', { method: 'POST', body: '{}' });

export const confirmPendingSlot = async (id: string): Promise<void> =>
  await apiFetch(`/sync/pending/${id}/confirm`, { method: 'POST' });

export const dismissPendingSlot = async (id: string): Promise<void> =>
  await apiFetch(`/sync/pending/${id}/dismiss`, { method: 'POST' });

export const getSyncSettings = async (): Promise<SyncSettings> =>
  await apiFetch('/sync/settings');

export const updateSyncSettings = async (
  payload: UpdateSyncSettingsPayload,
): Promise<SyncSettings> =>
  await apiFetch('/sync/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
