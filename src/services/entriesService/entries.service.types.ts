export type EntryType = 'INDIVIDUAL' | 'SHARED';

export type EntryTypeFilter = EntryType | 'ALL';

/** Query params supported by `GET /entries` (exact type and exact date). */
export interface EntriesQuery {
  type?: EntryType;
  date?: string;
}

/** How an entry is covered by purchases. Computed by the backend, read-only. */
export type EntryCoverageStatus = 'PAID' | 'BONUS' | 'PARTIAL' | 'UNPAID';

export interface EntryCoverage {
  status: EntryCoverageStatus;
  /** Minutes not covered; only for partially covered individual entries. */
  uncoveredMinutes?: number;
}

export interface Entry {
  id: string;
  type: EntryType;
  date: string;
  minutes: number;
  note?: string;
  /** Absent while the backend does not report payments. */
  coverage?: EntryCoverage;
}

export interface CreateEntryPayload {
  type: EntryType;
  minutes: number;
  date: string;
  note?: string;
}

export interface UpdateEntryPayload extends Partial<CreateEntryPayload> {}

export type EntriesResponse = Entry[];
