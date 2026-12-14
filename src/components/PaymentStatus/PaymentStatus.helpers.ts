import {
  type PaymentStatusByType,
  type PaymentUnit,
} from '@services/reportsService/reports.service.types.ts';

export const formatUnits = (value: number, unit: PaymentUnit) => {
  if (unit === 'SESSIONS')
    return `${value} ${value === 1 ? 'session' : 'sessions'}`;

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
  if (uncovered === 0) return { tone: 'ok', text: 'All paid' };
  if (amountOwed === null) {
    return {
      tone: 'unknown',
      text: `${formatUnits(uncovered, unit)} unpaid · price unknown`,
    };
  }
  return { tone: 'owed', text: `You owe ${amountOwed}` };
};

export const PAYMENT_TYPE_LABELS = {
  INDIVIDUAL: 'Individual',
  SHARED: 'Group',
} as const;
