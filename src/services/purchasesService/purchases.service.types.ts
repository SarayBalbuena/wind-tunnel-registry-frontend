import { type EntryType } from '@services/entriesService/entries.service.types.ts';

/** Individual time is bought in minutes, group time in sessions. */
export type PurchaseUnit = 'MINUTES' | 'SESSIONS';

export interface Purchase {
  id: string;
  type: EntryType;
  unit: PurchaseUnit;
  date: string;
  /** Minutes (individual) or sessions (group) received. */
  quantity: number;
  /** Group only: sessions you pay for, e.g. 3 of a 4-session bundle. */
  paidQuantity?: number;
  /** Absent when the price is unknown. */
  totalPrice?: number;
  /** Per hour (individual) or per paid session (group). */
  unitPrice?: number;
  note?: string;
  /** How much flights have used so far. Only in the list. */
  used?: number;
  remaining?: number;
}

export interface CreatePurchasePayload {
  type: EntryType;
  date: string;
  quantity: number;
  paidQuantity?: number;
  /** Send either `totalPrice` or `unitPrice`, or neither when unknown. */
  totalPrice?: number;
  unitPrice?: number;
  note?: string;
}

export interface UpdatePurchasePayload
  extends Partial<Omit<CreatePurchasePayload, 'totalPrice'>> {
  /** `null` clears the price. */
  totalPrice?: number | null;
}

export type PurchasesResponse = Purchase[];
