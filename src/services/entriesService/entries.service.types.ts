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
  /** Manual price of this flight, used for what is still owed. */
  price?: number;
  /** Absent while the backend does not report payments. */
  coverage?: EntryCoverage;
}

export interface CreateEntryPayload {
  type: EntryType;
  minutes: number;
  date: string;
  note?: string;
  price?: number;
}

export interface UpdateEntryPayload
  extends Partial<Omit<CreateEntryPayload, 'price'>> {
  /** `null` clears the manual price. */
  price?: number | null;
}

export type EntriesResponse = Entry[];
