import { useAuth } from '@hooks/useAuth/useAuth.ts';
import { PURCHASES_KEY } from '@hooks/usePurchases/usePurchases.ts';
import {
  createPurchase,
  deletePurchase,
  updatePurchase,
} from '@services/purchasesService/purchases.service.ts';
import {
  type CreatePurchasePayload,
  type UpdatePurchasePayload,
} from '@services/purchasesService/purchases.service.types.ts';
import useSWRMutation from 'swr/mutation';

export const usePurchaseMutations = () => {
  const { isAuthenticated } = useAuth();
  const key = isAuthenticated ? PURCHASES_KEY : null;

  const create = useSWRMutation(
    key,
    async (_key, { arg }: { arg: CreatePurchasePayload }) =>
      await createPurchase(arg),
  );

  const update = useSWRMutation(
    key,
    async (
      _key,
      { arg }: { arg: { id: string; payload: UpdatePurchasePayload } },
    ) => await updatePurchase(arg.id, arg.payload),
  );

  const remove = useSWRMutation(key, async (_key, { arg }: { arg: string }) => {
    await deletePurchase(arg);
  });

  return {
    createPurchase: create.trigger,
    updatePurchase: update.trigger,
    deletePurchase: remove.trigger,
    isSavingPurchase: create.isMutating || update.isMutating,
    isDeletingPurchase: remove.isMutating,
  };
};
