import { getLocalDateISO } from '@components/Entries/EntryFormDialog/EntryFormDialog.helpers.ts';
import { type EntryType } from '@services/entriesService/entries.service.types.ts';
import {
  type CreatePurchasePayload,
  type Purchase,
  type UpdatePurchasePayload,
} from '@services/purchasesService/purchases.service.types.ts';
import { i18n } from '@/i18n/i18n.ts';
import { type PurchaseFormValues } from './PurchaseFormDialog/PurchaseFormDialog.types.ts';

export const PURCHASE_FORM_ID = 'purchase-form';

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Individual packs are typed in hours, group bundles in sessions. */
export const getAmountLabel = (type: EntryType) =>
  type === 'INDIVIDUAL'
    ? i18n.t('purchases.hoursInPack')
    : i18n.t('purchases.sessionsInBundle');

export const getDefaultPurchaseFormValues = (
  type: EntryType = 'INDIVIDUAL',
): PurchaseFormValues => ({
  type,
  date: getLocalDateISO(),
  amount: type === 'INDIVIDUAL' ? '5' : '4',
  paidSessions: '',
  priceMode: 'TOTAL',
  price: '',
  note: '',
});

export const getPurchaseFormValues = (
  purchase: Purchase | null,
): PurchaseFormValues => {
  if (!purchase) return getDefaultPurchaseFormValues();

  const isIndividual = purchase.type === 'INDIVIDUAL';
  const hasPrice = purchase.totalPrice !== undefined;

  return {
    type: purchase.type,
    date: purchase.date,
    amount: String(
      isIndividual ? round2(purchase.quantity / 60) : purchase.quantity,
    ),
    paidSessions: purchase.paidQuantity ? String(purchase.paidQuantity) : '',
    priceMode: hasPrice ? 'TOTAL' : 'NONE',
    price: hasPrice ? String(purchase.totalPrice) : '',
    note: purchase.note ?? '',
  };
};

const toQuantity = (values: PurchaseFormValues) => {
  const amount = Number(values.amount);
  return values.type === 'INDIVIDUAL' ? Math.round(amount * 60) : amount;
};

const toPaidQuantity = (values: PurchaseFormValues) =>
  values.type === 'SHARED' && values.paidSessions.trim() !== ''
    ? Number(values.paidSessions)
    : undefined;

/** The create payload: the price goes out as a total or a unit price, or not at all. */
export const buildPurchasePayload = (
  values: PurchaseFormValues,
): CreatePurchasePayload => {
  const price = Number(values.price);
  const hasPrice = values.priceMode !== 'NONE' && values.price.trim() !== '';

  return {
    type: values.type,
    date: values.date,
    quantity: toQuantity(values),
    ...(toPaidQuantity(values) !== undefined && {
      paidQuantity: toPaidQuantity(values),
    }),
    ...(hasPrice && values.priceMode === 'TOTAL' && { totalPrice: price }),
    ...(hasPrice && values.priceMode === 'UNIT' && { unitPrice: price }),
    ...(values.note.trim() && { note: values.note.trim() }),
  };
};

/** Like the create payload, but "no price" clears a price that was set. */
export const buildPurchaseUpdate = (
  values: PurchaseFormValues,
): UpdatePurchasePayload => {
  const payload = buildPurchasePayload(values);
  const clearsPrice =
    payload.totalPrice === undefined && payload.unitPrice === undefined;

  return {
    ...payload,
    ...(clearsPrice && { totalPrice: null }),
    note: values.note.trim(),
  };
};

export interface PricePreview {
  total: number | null;
  unitLabel: string | null;
}

/** What the typed price means, shown while the form is filled in. */
export const getPricePreview = (values: PurchaseFormValues): PricePreview => {
  const price = Number(values.price);
  if (values.priceMode === 'NONE' || values.price.trim() === '' || price < 0) {
    return { total: null, unitLabel: null };
  }

  const amount = Number(values.amount);
  if (!(amount > 0)) return { total: null, unitLabel: null };

  if (values.type === 'INDIVIDUAL') {
    return values.priceMode === 'TOTAL'
      ? {
          total: price,
          unitLabel: i18n.t('purchases.perHour', {
            price: round2(price / amount),
          }),
        }
      : { total: round2(price * amount), unitLabel: null };
  }

  const paid = values.paidSessions.trim()
    ? Number(values.paidSessions)
    : amount;
  if (!(paid > 0)) return { total: null, unitLabel: null };

  return values.priceMode === 'TOTAL'
    ? {
        total: price,
        unitLabel: i18n.t('purchases.perSession', {
          price: round2(price / paid),
        }),
      }
    : { total: round2(price * paid), unitLabel: null };
};

/** "5 h pack · 600 per hour" or "4 sessions, pay 3 · 60 per session". */
export const describePurchase = (purchase: Purchase) => {
  const perUnitKey =
    purchase.type === 'INDIVIDUAL'
      ? 'purchases.perHour'
      : 'purchases.perSession';
  if (purchase.totalPrice === undefined)
    return i18n.t('purchases.priceUnknown');

  return `${purchase.totalPrice}${
    purchase.unitPrice !== undefined
      ? ` · ${i18n.t(perUnitKey, { price: purchase.unitPrice })}`
      : ''
  }`;
};
