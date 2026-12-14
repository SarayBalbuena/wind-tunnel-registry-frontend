import { apiFetch } from '@services/utils/apiFetch';
import {
  type CreatePurchasePayload,
  type Purchase,
  type PurchasesResponse,
  type UpdatePurchasePayload,
} from './purchases.service.types';

export const getPurchases = async (): Promise<PurchasesResponse> =>
  await apiFetch('/purchases');

export const createPurchase = async (
  payload: CreatePurchasePayload,
): Promise<Purchase> =>
  await apiFetch('/purchases', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updatePurchase = async (
  id: string,
  payload: UpdatePurchasePayload,
): Promise<Purchase> =>
  await apiFetch(`/purchases/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deletePurchase = async (id: string): Promise<void> =>
  await apiFetch(`/purchases/${id}`, { method: 'DELETE' });
