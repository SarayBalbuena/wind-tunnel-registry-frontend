/** A shared session found on the tunnel schedule, waiting to be confirmed. */
export interface PendingSlot {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  minutes: number;
  note?: string;
}

export type PendingSlotsResponse = PendingSlot[];

export interface SyncResult {
  from: string;
  to: string;
  dryRun: boolean;
  daysScanned: number;
  /** Individual entries created. */
  imported: number;
  /** Shared sessions waiting for confirmation. */
  pending: number;
  skipped: number;
  /** Days that could not be read; the next sync retries them. */
  failedDays: string[];
}

/** Per-user schedule sync settings. */
export interface SyncSettings {
  /** The server can read the tunnel schedule right now. */
  available: boolean;
  /** Names the account may use, derived from the account name. Nothing else is accepted. */
  allowedNames: string[];
  /** Names currently used to find the user's flights. */
  names: string[];
}
