import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { getPaymentStatus } from '@services/reportsService/reports.service.ts';
import useSWR from 'swr';

export const PAYMENT_STATUS_KEY = 'payment-status';

export const usePaymentStatus = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error, mutate } = useSWR(
    isAuthenticated ? PAYMENT_STATUS_KEY : null,
    getPaymentStatus,
    { revalidateOnFocus: false },
  );

  return { data, isLoading, error, refetch: mutate };
};
