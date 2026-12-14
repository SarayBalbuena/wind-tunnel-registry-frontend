import { type Purchase } from '@services/purchasesService/purchases.service.types.ts';
import { describe, expect, it } from 'vitest';
import { type PurchaseFormValues } from './PurchaseFormDialog/PurchaseFormDialog.types.ts';
import {
  buildPurchasePayload,
  buildPurchaseUpdate,
  describePurchase,
  getDefaultPurchaseFormValues,
  getPricePreview,
  getPurchaseFormValues,
} from './Purchases.helpers.ts';

const form = (overrides: Partial<PurchaseFormValues>): PurchaseFormValues => ({
  ...getDefaultPurchaseFormValues(),
  date: '2026-10-01',
  ...overrides,
});

describe('buildPurchasePayload', () => {
  it('should send an individual pack in minutes with its total price', () => {
    expect(buildPurchasePayload(form({ amount: '5', price: '3000' }))).toEqual({
      type: 'INDIVIDUAL',
      date: '2026-10-01',
      quantity: 300,
      totalPrice: 3000,
    });
  });

  it('should send a bundle with the sessions paid', () => {
    expect(
      buildPurchasePayload(
        form({ type: 'SHARED', amount: '4', paidSessions: '3', price: '180' }),
      ),
    ).toEqual({
      type: 'SHARED',
      date: '2026-10-01',
      quantity: 4,
      paidQuantity: 3,
      totalPrice: 180,
    });
  });

  it('should send a manual price per unit as unitPrice', () => {
    expect(
      buildPurchasePayload(
        form({ type: 'SHARED', amount: '4', priceMode: 'UNIT', price: '75' }),
      ),
    ).toMatchObject({ unitPrice: 75 });
  });

  it('should leave the price out when there is none', () => {
    const payload = buildPurchasePayload(
      form({ priceMode: 'NONE', price: '3000' }),
    );

    expect(payload).not.toHaveProperty('totalPrice');
    expect(payload).not.toHaveProperty('unitPrice');
  });

  it('should round fractional hours to whole minutes', () => {
    expect(buildPurchasePayload(form({ amount: '1.5' })).quantity).toBe(90);
  });

  it('should ignore paid sessions for an individual pack', () => {
    expect(
      buildPurchasePayload(form({ paidSessions: '3' })),
    ).not.toHaveProperty('paidQuantity');
  });
});

describe('buildPurchaseUpdate', () => {
  it('should clear the price when the form has none', () => {
    expect(
      buildPurchaseUpdate(form({ priceMode: 'NONE' })).totalPrice,
    ).toBeNull();
  });

  it('should keep a given price', () => {
    expect(buildPurchaseUpdate(form({ price: '3000' })).totalPrice).toBe(3000);
  });
});

describe('getPurchaseFormValues', () => {
  const purchase: Purchase = {
    id: 'p',
    type: 'INDIVIDUAL',
    unit: 'MINUTES',
    date: '2026-10-01',
    quantity: 90,
    totalPrice: 900,
  };

  it('should show an individual pack in hours', () => {
    expect(getPurchaseFormValues(purchase)).toMatchObject({
      amount: '1.5',
      price: '900',
      priceMode: 'TOTAL',
    });
  });

  it('should show "no price" when the price is unknown', () => {
    expect(
      getPurchaseFormValues({ ...purchase, totalPrice: undefined }),
    ).toMatchObject({ priceMode: 'NONE', price: '' });
  });
});

describe('getPricePreview', () => {
  it('should derive the price per hour from the total', () => {
    expect(getPricePreview(form({ amount: '5', price: '3000' }))).toEqual({
      total: 3000,
      unitLabel: '600 per hour',
    });
  });

  it('should derive the price per paid session of a bundle', () => {
    expect(
      getPricePreview(
        form({ type: 'SHARED', amount: '4', paidSessions: '3', price: '180' }),
      ),
    ).toEqual({ total: 180, unitLabel: '60 per session' });
  });

  it('should derive the total from a price per session', () => {
    expect(
      getPricePreview(
        form({
          type: 'SHARED',
          amount: '4',
          paidSessions: '3',
          priceMode: 'UNIT',
          price: '75',
        }),
      ),
    ).toEqual({ total: 225, unitLabel: null });
  });

  it('should show nothing without a price', () => {
    expect(getPricePreview(form({ priceMode: 'NONE', price: '10' }))).toEqual({
      total: null,
      unitLabel: null,
    });
  });
});

describe('describePurchase', () => {
  it('should show the total and the price per unit', () => {
    expect(
      describePurchase({
        id: 'p',
        type: 'INDIVIDUAL',
        unit: 'MINUTES',
        date: '2026-10-01',
        quantity: 300,
        totalPrice: 3000,
        unitPrice: 600,
      }),
    ).toBe('3000 · 600 per hour');
  });

  it('should say when the price is unknown', () => {
    expect(
      describePurchase({
        id: 'p',
        type: 'SHARED',
        unit: 'SESSIONS',
        date: '2026-10-01',
        quantity: 4,
      }),
    ).toBe('Price unknown');
  });
});
