import {
  type PendingSlotsResponse,
  type SyncHistoryEstimate,
  type SyncHistoryStatus,
  type SyncResult,
  type SyncSettings,
} from '@services/syncService/sync.service.types.ts';

export const PENDING_SLOTS_MOCK: PendingSlotsResponse = [
  {
    id: 'slot-1',
    date: '2026-10-29',
    time: '20:30',
    minutes: 5,
    type: 'SHARED',
    note: '20:30 · Reserved - SOUTH',
    reason: 'SHARED',
  },
  {
    id: 'slot-2',
    date: '2026-10-22',
    time: '18:30',
    minutes: 30,
    type: 'INDIVIDUAL',
    reason: 'FIRST_NAME',
  },
];

export const SYNC_RESULT_MOCK: SyncResult = {
  from: '2026-12-01',
  to: '2026-12-14',
  dryRun: false,
  daysScanned: 14,
  imported: 2,
  pending: 1,
  skipped: 3,
  alreadyLogged: 0,
  failedDays: [],
};

export const SYNC_HISTORY_IDLE_MOCK: SyncHistoryStatus = {
  running: false,
  chunks: 0,
  done: 0,
  imported: 0,
  pending: 0,
  alreadyLogged: 0,
  skipped: 0,
  failedDays: 0,
};

export const SYNC_HISTORY_ESTIMATE_MOCK: SyncHistoryEstimate = {
  from: '2023-09-23',
  to: '2024-03-26',
  days: 27,
  estimatedMinutes: 1,
  complete: false,
};

/** Fictional account "Alex Rivera": both parts locked, first name chosen. */
export const SYNC_SETTINGS_MOCK: SyncSettings = {
  available: true,
  weekdays: [4],
  autoSync: false,
  firstName: 'Alex',
  lastName: 'Rivera',
  firstNameEditable: false,
  lastNameEditable: false,
  aliases: [],
  trustFirstName: false,
  ownOtherAccounts: false,
  allowedNames: [
    { name: 'Alex Rivera', kind: 'FULL', origin: 'ACCOUNT', verified: true },
    { name: 'Alex', kind: 'FIRST', origin: 'ACCOUNT', verified: true },
  ],
  names: ['Alex'],
};
