import { type EntryType } from '@services/entriesService/entries.service.types.ts';
import {
  type CreatePurchasePayload,
  type Purchase,
  type UpdatePurchasePayload,
} from '@services/purchasesService/purchases.service.types.ts';

export type PriceMode = 'TOTAL' | 'UNIT' | 'NONE';

export type PurchaseFormValues = {
  type: EntryType;
  date: string;
  /** Hours for an individual pack, sessions for a group bundle. */
  amount: string;
  /** Group only; empty means every session is paid. */
  paidSessions: string;
  priceMode: PriceMode;
  price: string;
  note: string;
};

export interface PurchaseFormDialogProps {
  open: boolean;
  /** `null` creates a purchase; otherwise it edits this one. */
  purchase: Purchase | null;
  isLoading?: boolean;
  onSubmit: (
    payload: CreatePurchasePayload | UpdatePurchasePayload,
  ) => Promise<void>;
  onOpenChange: (details: { open: boolean }) => void;
}
