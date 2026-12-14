import { type PurchasesResponse } from '@services/purchasesService/purchases.service.types.ts';

export const PURCHASES_MOCK: PurchasesResponse = [
  {
    id: 'purchase-bundle',
    type: 'SHARED',
    unit: 'SESSIONS',
    date: '2026-10-15',
    quantity: 4,
    paidQuantity: 3,
    totalPrice: 180,
    unitPrice: 60,
    used: 4,
    remaining: 0,
  },
  {
    id: 'purchase-pack',
    type: 'INDIVIDUAL',
    unit: 'MINUTES',
    date: '2026-10-01',
    quantity: 300,
    totalPrice: 3000,
    unitPrice: 600,
    note: '5 h pack',
    used: 255,
    remaining: 45,
  },
];
