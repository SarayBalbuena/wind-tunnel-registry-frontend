import { createContext, type ReactNode } from 'react';
import { useCreateEntry } from '@hooks/useCreateEntry/useCreateEntry.ts';
import { useDeleteEntry } from '@hooks/useDeleteEntry/useDeleteEntry';
import { isEntriesKey, useEntries } from '@hooks/useEntries/useEntries';
import { useEntriesFilters } from '@hooks/useEntriesFilters/useEntriesFilters';
import {
  isFlightDetailsKey,
  useFlightDetails,
} from '@hooks/useFlightDetails/useFlightDetails';
import { useImportEntries } from '@hooks/useImportEntries/useImportEntries';
import {
  PAYMENT_STATUS_KEY,
  usePaymentStatus,
} from '@hooks/usePaymentStatus/usePaymentStatus';
import { usePurchaseMutations } from '@hooks/usePurchaseMutations/usePurchaseMutations';
import { PURCHASES_KEY, usePurchases } from '@hooks/usePurchases/usePurchases';
import { useUpdateEntry } from '@hooks/useUpdateEntry/useUpdateEntry';
import { useSWRConfig } from 'swr';
import { type DashboardDataContextType } from './DashboardContext.types.ts';

export const DashboardDataContext = createContext<
  DashboardDataContextType | undefined
>(undefined);

export const DashboardDataProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { typeFilter, dateFilter } = useEntriesFilters();
  const { mutate } = useSWRConfig();

  const {
    data: reports,
    isLoading: isReportsLoading,
    error: reportsError,
  } = useFlightDetails(dateFilter || undefined);

  const {
    data: paymentStatus,
    isLoading: isPaymentStatusLoading,
    error: paymentStatusError,
    refetch: refetchPaymentStatus,
  } = usePaymentStatus();

  const {
    purchases,
    isLoading: isPurchasesLoading,
    error: purchasesError,
    refetch: refetchPurchases,
  } = usePurchases();

  const {
    entries,
    isLoading: isEntriesLoading,
    error: entriesError,
  } = useEntries({
    type: typeFilter === 'ALL' ? undefined : typeFilter,
    date: dateFilter || undefined,
  });

  // Every entry, ignoring the filters: feeds the monthly chart and the trends.
  // Shares the cache key with the list when no filter is active.
  const { entries: allEntries, error: allEntriesError } = useEntries();

  // Revalidate every cached filter combination, not only the visible one
  const mutateEntries = () => mutate(isEntriesKey);
  // Payment coverage depends on entries, so it moves with the reports. The
  // purchases list shows how much of each one flights have used.
  const mutateReports = () =>
    Promise.all([
      mutate(isFlightDetailsKey),
      mutate(PAYMENT_STATUS_KEY),
      mutate(PURCHASES_KEY),
    ]);

  const {
    createPurchase: createPurchaseMutation,
    updatePurchase: updatePurchaseMutation,
    deletePurchase: deletePurchaseMutation,
    isSavingPurchase,
    isDeletingPurchase,
  } = usePurchaseMutations();

  // A purchase changes which entries are paid, so entries and reports move too
  const revalidateAfterPurchase = () =>
    Promise.all([mutateEntries(), mutateReports()]);

  const createPurchase = async (
    payload: Parameters<typeof createPurchaseMutation>[0],
  ) => {
    await createPurchaseMutation(payload);
    await revalidateAfterPurchase();
  };

  const updatePurchase = async (
    arg: Parameters<typeof updatePurchaseMutation>[0],
  ) => {
    await updatePurchaseMutation(arg);
    await revalidateAfterPurchase();
  };

  const deletePurchase = async (id: string) => {
    await deletePurchaseMutation(id);
    await revalidateAfterPurchase();
  };

  const { createEntry: createEntryMutation, isCreatingEntry } =
    useCreateEntry();

  const { importEntries: importEntriesMutation, isImportingEntries } =
    useImportEntries();

  const { deleteEntry: deleteEntryMutation, isDeletingEntry } =
    useDeleteEntry();

  const { updateEntry: updateEntryMutation, isUpdatingEntry } =
    useUpdateEntry();

  const createEntry = async (
    payload: Parameters<typeof createEntryMutation>[0],
  ) => {
    await createEntryMutation(payload);
    await Promise.all([mutateEntries(), mutateReports()]);
  };

  const importEntries = async (
    payload: Parameters<typeof importEntriesMutation>[0],
  ) => {
    await importEntriesMutation(payload);
    await Promise.all([mutateEntries(), mutateReports()]);
  };

  const deleteEntry = async (id: string) => {
    await deleteEntryMutation(id);
    await Promise.all([mutateEntries(), mutateReports()]);
  };

  const updateEntry = async (
    arg: Parameters<typeof updateEntryMutation>[0],
  ) => {
    await updateEntryMutation(arg);
    await Promise.all([mutateEntries(), mutateReports()]);
  };

  return (
    <DashboardDataContext.Provider
      value={{
        reports,
        isReportsLoading,
        reportsError,
        paymentStatus,
        isPaymentStatusLoading,
        paymentStatusError,
        refetchPaymentStatus,
        purchases,
        isPurchasesLoading,
        purchasesError,
        refetchPurchases,
        createPurchase,
        updatePurchase,
        deletePurchase,
        isSavingPurchase,
        isDeletingPurchase,
        entries,
        isEntriesLoading,
        entriesError,
        refetchEntries: mutateEntries,
        allEntries,
        allEntriesError,
        deleteEntry,
        isDeletingEntry,
        updateEntry,
        isUpdatingEntry,
        isCreatingEntry,
        createEntry,
        importEntries,
        isImportingEntries,
      }}
    >
      {children}
    </DashboardDataContext.Provider>
  );
};
