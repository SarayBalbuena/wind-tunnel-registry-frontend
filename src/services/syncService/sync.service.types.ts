import { type EntryType } from '@services/entriesService/entries.service.types.ts';

/** Why a flight found on the schedule waits for confirmation. */
export type ConfirmReason =
  | 'UNVERIFIED'
  | 'OTHER_USER'
  | 'DUPLICATE_NAME'
  | 'FIRST_NAME'
  | 'SHARED';

/** A flight found on the tunnel schedule, waiting to be confirmed. */
export interface PendingSlot {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  minutes: number;
  type: EntryType;
  note?: string;
  reason?: ConfirmReason;
}

export type PendingSlotsResponse = PendingSlot[];

export interface SyncResult {
  from: string;
  to: string;
  dryRun: boolean;
  daysScanned: number;
  /** Entries created. */
  imported: number;
  /** Flights waiting for confirmation. */
  pending: number;
  skipped: number;
  /** Left alone: the logbook already had an entry for that day and type. */
  alreadyLogged: number;
  /** Days that could not be read; the next sync retries them. */
  failedDays: string[];
}

/** FIRST is a first name alone, which several people can share. */
export type NameKind = 'FULL' | 'FIRST';

/** Where a name comes from: the account, a surname the user added, or an alias. */
export type NameOrigin = 'ACCOUNT' | 'PROFILE' | 'ALIAS';

export interface ScheduleName {
  name: string;
  kind: NameKind;
  origin: NameOrigin;
  /** Comes from the account name. Unverified names always need confirmation. */
  verified: boolean;
}

/** Per-user schedule sync settings. */
export interface SyncSettings {
  /** The server can read the tunnel schedule right now. */
  available: boolean;
  /**
   * Set while the tunnel is refusing requests (ISO date): nothing is asked of
   * it before then, so syncing fails until that moment.
   */
  blockedUntil?: string;
  /** Weekdays read for the user, 0 (Sunday) to 6 (Saturday). */
  weekdays: number[];
  /** Also read every morning; when false, only on request. */
  autoSync: boolean;
  firstName: string;
  lastName: string;
  /** False when the value comes from the account and is locked. */
  firstNameEditable: boolean;
  lastNameEditable: boolean;
  /** Nicknames the tunnel registers the user under. Matches always ask first. */
  aliases: string[];
  /** Import first-name-only matches of verified names without asking. */
  trustFirstName: boolean;
  /** Other accounts under the same name are the user's: full-name matches are imported without asking. */
  ownOtherAccounts: boolean;
  allowedNames: ScheduleName[];
  /** Names currently used to find the user's flights. */
  names: string[];
}

export interface UpdateSyncSettingsPayload {
  /** Weekdays the user flies, 0 (Sunday) to 6 (Saturday); at least one. */
  weekdays?: number[];
  firstName?: string;
  lastName?: string;
  aliases?: string[];
  names?: string[];
  trustFirstName?: boolean;
  ownOtherAccounts?: boolean;
}

/** Days to scan on request (YYYY-MM-DD, both included). */
export interface SyncHistoryRange {
  from: string;
  to: string;
}

/** Progress of the scan of the whole schedule history. */
export interface SyncHistoryStatus {
  running: boolean;
  /** YYYY-MM-DD; absent until a scan was started. */
  from?: string;
  to?: string;
  /** Ranges of up to 31 days the scan is split in. */
  chunks: number;
  done: number;
  imported: number;
  pending: number;
  alreadyLogged: number;
  skipped: number;
  /** Days the tunnel could not be read for; running the scan again retries them. */
  failedDays: number;
  /**
   * Why it ended early: the user stopped it, the tunnel stopped answering, or
   * the hourly limit of requests to the tunnel was reached (run it again later).
   */
  stopped?: 'CANCELLED' | 'UNREACHABLE' | 'LIMIT';
}

/** What the next history scan would read; from `GET /sync/windoor/history/estimate`. */
export interface SyncHistoryEstimate {
  /** YYYY-MM-DD */
  from: string;
  /** YYYY-MM-DD */
  to: string;
  /** Days of the period on the weekdays the user flies. */
  days: number;
  /** Rough duration; 0 when there is nothing to read. */
  estimatedMinutes: number;
  /** The history was read without gaps up to this day (YYYY-MM-DD). */
  scannedUntil?: string;
  /** While a pause between scans lasts: when the next one can start (ISO date). */
  nextScanAt?: string;
  /** Nothing is left to scan. */
  complete: boolean;
}
