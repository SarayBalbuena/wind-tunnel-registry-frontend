import {
  type PendingSlotsResponse,
  type SyncResult,
  type SyncSettings,
} from '@services/syncService/sync.service.types.ts';

export const PENDING_SLOTS_MOCK: PendingSlotsResponse = [
  {
    id: 'slot-1',
    date: '2026-10-29',
    time: '20:30',
    minutes: 5,
    note: '20:30 · Reserved - SOUTH',
  },
  { id: 'slot-2', date: '2026-10-22', time: '20:30', minutes: 10 },
];

export const SYNC_RESULT_MOCK: SyncResult = {
  from: '2026-12-01',
  to: '2026-12-14',
  dryRun: false,
  daysScanned: 14,
  imported: 2,
  pending: 1,
  skipped: 3,
  failedDays: [],
};

export const SYNC_SETTINGS_MOCK: SyncSettings = {
  available: true,
  allowedNames: ['Saray Balbuena', 'Saray'],
  names: ['Saray'],
};
