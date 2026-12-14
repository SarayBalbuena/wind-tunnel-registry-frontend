import { type PaymentStatusResponse } from '@services/reportsService/reports.service.types.ts';

export const PAYMENT_STATUS_MOCK: PaymentStatusResponse = {
  byType: [
    {
      type: 'INDIVIDUAL',
      unit: 'MINUTES',
      flown: 375,
      covered: 300,
      uncovered: 75,
      packRemaining: 0,
      amountPaid: 3000,
      amountOwed: null,
    },
    {
      type: 'SHARED',
      unit: 'SESSIONS',
      flown: 6,
      covered: 4,
      uncovered: 2,
      packRemaining: 0,
      amountPaid: 180,
      amountOwed: 135,
    },
  ],
};
