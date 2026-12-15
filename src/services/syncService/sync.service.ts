import { apiFetch } from '@services/utils/apiFetch';
import {
  type PendingSlotsResponse,
  type SyncHistoryEstimate,
  type SyncHistoryStatus,
  type SyncResult,
  type SyncSettings,
  type UpdateSyncSettingsPayload,
} from './sync.service.types';

export const getPendingSlots = async (): Promise<PendingSlotsResponse> =>
  await apiFetch('/sync/pending');

/** Syncs the last two weeks (the backend default). */
export const syncWindoor = async (): Promise<SyncResult> =>
  await apiFetch('/sync/windoor', { method: 'POST', body: '{}' });

/** What the next scan would read, before starting it. */
export const getSyncHistoryEstimate = async (): Promise<SyncHistoryEstimate> =>
  await apiFetch('/sync/windoor/history/estimate');

/** Starts the background scan of the next period (about six months). */
export const startSyncHistory = async (): Promise<SyncHistoryStatus> =>
  await apiFetch('/sync/windoor/history', { method: 'POST', body: '{}' });

/** Stops a running scan; it ends after the day it is reading. */
export const cancelSyncHistory = async (): Promise<SyncHistoryStatus> =>
  await apiFetch('/sync/windoor/history', { method: 'DELETE' });

export const getSyncHistory = async (): Promise<SyncHistoryStatus> =>
  await apiFetch('/sync/windoor/history');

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
