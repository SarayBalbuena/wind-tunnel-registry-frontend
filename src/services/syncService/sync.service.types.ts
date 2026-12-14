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
  firstName: string;
  lastName: string;
  /** False when the value comes from the account and is locked. */
  firstNameEditable: boolean;
  lastNameEditable: boolean;
  /** Nicknames the tunnel registers the user under. Matches always ask first. */
  aliases: string[];
  /** Import first-name-only matches of verified names without asking. */
  trustFirstName: boolean;
  allowedNames: ScheduleName[];
  /** Names currently used to find the user's flights. */
  names: string[];
}

export interface UpdateSyncSettingsPayload {
  firstName?: string;
  lastName?: string;
  aliases?: string[];
  names?: string[];
  trustFirstName?: boolean;
}
