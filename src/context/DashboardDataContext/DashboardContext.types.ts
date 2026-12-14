import {
  type CreateEntryPayload,
  type EntriesResponse,
  type UpdateEntryPayload,
} from '@services/entriesService/entries.service.types.ts';
import {
  type CreatePurchasePayload,
  type PurchasesResponse,
  type UpdatePurchasePayload,
} from '@services/purchasesService/purchases.service.types.ts';
import {
  type MappedFlightDetailsResponse,
  type PaymentStatusResponse,
} from '@services/reportsService/reports.service.types.ts';

export interface DashboardDataContextType {
  reports: MappedFlightDetailsResponse | undefined;
  isReportsLoading: boolean;
  reportsError: unknown;
  paymentStatus: PaymentStatusResponse | undefined;
  isPaymentStatusLoading: boolean;
  paymentStatusError: unknown;
  refetchPaymentStatus: () => Promise<unknown>;
  purchases: PurchasesResponse | undefined;
  isPurchasesLoading: boolean;
  purchasesError: unknown;
  refetchPurchases: () => Promise<unknown>;
  createPurchase: (payload: CreatePurchasePayload) => Promise<void>;
  updatePurchase: (arg: {
    id: string;
    payload: UpdatePurchasePayload;
  }) => Promise<void>;
  deletePurchase: (id: string) => Promise<void>;
  isSavingPurchase: boolean;
  isDeletingPurchase: boolean;
  entries: EntriesResponse | undefined;
  isEntriesLoading: boolean;
  entriesError: unknown;
  refetchEntries: () => Promise<unknown>;
  allEntries: EntriesResponse | undefined;
  allEntriesError: unknown;
  createEntry: (payload: CreateEntryPayload) => Promise<void>;
  isCreatingEntry: boolean;
  importEntries: (entries: CreateEntryPayload[]) => Promise<void>;
  isImportingEntries: boolean;
  deleteEntry: (id: string) => Promise<void>;
  isDeletingEntry: boolean;
  updateEntry: (arg: {
    id: string;
    payload: UpdateEntryPayload;
  }) => Promise<void>;
  isUpdatingEntry: boolean;
}
