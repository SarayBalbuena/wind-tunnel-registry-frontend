import { apiFetch } from '@services/utils/apiFetch';
import {
  type PendingSlotsResponse,
  type SyncResult,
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
