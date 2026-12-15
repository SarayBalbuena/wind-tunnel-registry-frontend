import {
  type PaymentStatusByType,
  type PaymentUnit,
} from '@services/reportsService/reports.service.types.ts';
import { i18n } from '@/i18n/i18n.ts';

export const formatUnits = (value: number, unit: PaymentUnit) => {
  if (unit === 'SESSIONS') return i18n.t('payments.sessions', { count: value });

  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (!hours) return `${minutes} min`;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
};

export const getCoveredPercent = ({ flown, covered }: PaymentStatusByType) =>
  flown > 0 ? Math.min(100, Math.round((covered / flown) * 100)) : 100;

export type PaymentSummary = {
  tone: 'ok' | 'owed' | 'unknown';
  text: string;
};

/** One line on what is left to pay: "All paid", "You owe 135" or the unpriced gap. */
export const getPaymentSummary = ({
  uncovered,
  unit,
  amountOwed,
}: PaymentStatusByType): PaymentSummary => {
  if (uncovered === 0) return { tone: 'ok', text: i18n.t('payments.allPaid') };
  if (amountOwed === null) {
    return {
      tone: 'unknown',
      text: i18n.t('payments.unpaidUnknown', {
        units: formatUnits(uncovered, unit),
      }),
    };
  }
  return { tone: 'owed', text: i18n.t('payments.owe', { amount: amountOwed }) };
};

export const PAYMENT_TYPE_LABEL_KEYS = {
  INDIVIDUAL: 'payments.type.INDIVIDUAL',
  SHARED: 'payments.type.SHARED',
} as const;
