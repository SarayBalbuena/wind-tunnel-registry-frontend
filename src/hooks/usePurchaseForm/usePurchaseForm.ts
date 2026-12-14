import { useEffect } from 'react';
import {
  type PurchaseFormDialogProps,
  type PurchaseFormValues,
} from '@components/Purchases/PurchaseFormDialog/PurchaseFormDialog.types.ts';
import {
  buildPurchasePayload,
  buildPurchaseUpdate,
  getPurchaseFormValues,
} from '@components/Purchases/Purchases.helpers.ts';
import { useForm } from 'react-hook-form';

type UsePurchaseFormParams = Pick<
  PurchaseFormDialogProps,
  'open' | 'purchase' | 'onSubmit'
>;

export const usePurchaseForm = ({
  open,
  purchase,
  onSubmit,
}: UsePurchaseFormParams) => {
  const form = useForm<PurchaseFormValues>({
    defaultValues: getPurchaseFormValues(null),
    mode: 'onChange',
  });

  const { reset, handleSubmit, trigger } = form;

  useEffect(() => {
    if (!open) return;

    reset(getPurchaseFormValues(purchase));
    void trigger();
  }, [open, purchase, reset, trigger]);

  const submitForm = handleSubmit(async (values) => {
    await onSubmit(
      purchase ? buildPurchaseUpdate(values) : buildPurchasePayload(values),
    );
  });

  return { ...form, submitForm };
};
