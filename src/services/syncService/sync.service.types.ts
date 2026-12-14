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

/** Per-user schedule sync settings. `enabled` is switched on by an operator. */
export interface SyncSettings {
  enabled: boolean;
  /** Names the user appears under on the tunnel schedule. */
  names: string[];
}
