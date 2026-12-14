import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { getPurchases } from '@services/purchasesService/purchases.service.ts';
import useSWR from 'swr';

export const PURCHASES_KEY = 'purchases';

export const usePurchases = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error, mutate } = useSWR(
    isAuthenticated ? PURCHASES_KEY : null,
    getPurchases,
    { revalidateOnFocus: false },
  );

  return { purchases: data, isLoading, error, refetch: mutate };
};
