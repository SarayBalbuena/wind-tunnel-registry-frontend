import {
  Button,
  Field,
  Flex,
  Input,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react';
import {
  entryDialogBackdropStyles,
  entryDialogCancelButtonStyles,
  entryDialogContentStyles,
  entryDialogFooterStyles,
  entryDialogHeaderStyles,
  entryDialogSubmitButtonStyles,
  entryFieldStyles,
} from '@components/Entries/EntryFormDialog/EntryFormDialog.styles.ts';
import { FormDialog } from '@components/ui/form-dialog.tsx';
import { usePurchaseForm } from '@hooks/usePurchaseForm/usePurchaseForm.ts';
import { Controller } from 'react-hook-form';
import {
  getAmountLabel,
  getPricePreview,
  PURCHASE_FORM_ID,
} from '../Purchases.helpers.ts';
import {
  type PriceMode,
  type PurchaseFormDialogProps,
} from './PurchaseFormDialog.types.ts';

const TYPE_OPTIONS = [
  { value: 'INDIVIDUAL', label: '1-on-1', colorPalette: 'blue' },
  { value: 'SHARED', label: 'Group', colorPalette: 'purple' },
] as const;

const PRICE_MODES: { value: PriceMode; label: string }[] = [
  { value: 'TOTAL', label: 'Total price' },
  { value: 'UNIT', label: 'Price each' },
  { value: 'NONE', label: 'No price yet' },
];

export const PurchaseFormDialog = ({
  open,
  purchase,
  isLoading = false,
  onSubmit,
  onOpenChange,
}: PurchaseFormDialogProps) => {
  const {
    control,
    register,
    watch,
    submitForm,
    formState: { errors },
  } = usePurchaseForm({ open, purchase, onSubmit });

  const values = watch();
  const preview = getPricePreview(values);
  const isGroup = values.type === 'SHARED';
  const priceDisabled = values.priceMode === 'NONE';

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      onCancel={() => onOpenChange({ open: false })}
      title={purchase ? 'Edit purchase' : 'New purchase'}
      submitText={purchase ? 'Save' : 'Create'}
      cancelText="Cancel"
      isLoading={isLoading}
      isSubmitDisabled={false}
      submitFormId={PURCHASE_FORM_ID}
      backdropProps={entryDialogBackdropStyles}
      contentProps={entryDialogContentStyles}
      headerProps={entryDialogHeaderStyles}
      footerProps={entryDialogFooterStyles}
      submitButtonProps={entryDialogSubmitButtonStyles}
      cancelButtonProps={entryDialogCancelButtonStyles}
    >
      <form id={PURCHASE_FORM_ID} onSubmit={submitForm}>
        <VStack gap="4" align="stretch">
          <Field.Root>
            <Field.Label>Type</Field.Label>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Flex gap="2" w="full" role="group" aria-label="Type">
                  {TYPE_OPTIONS.map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      flex="1"
                      justifyContent="flex-start"
                      borderRadius="xl"
                      colorPalette={option.colorPalette}
                      variant={
                        field.value === option.value ? 'subtle' : 'outline'
                      }
                      aria-pressed={field.value === option.value}
                      // A pack has no "paid sessions"; the amount changes unit
                      disabled={!!purchase && field.value !== option.value}
                      onClick={() => field.onChange(option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </Flex>
              )}
            />
          </Field.Root>

          <Field.Root invalid={!!errors.date}>
            <Field.Label>Date</Field.Label>
            <Input
              type="date"
              w="auto"
              {...entryFieldStyles}
              {...register('date', { required: 'Date is required' })}
            />
            {errors.date && (
              <Field.ErrorText>{errors.date.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Flex gap="4" wrap="wrap">
            <Field.Root invalid={!!errors.amount} flex="1" minW="40">
              <Field.Label>{getAmountLabel(values.type)}</Field.Label>
              <Input
                type="number"
                min={0}
                step={values.type === 'INDIVIDUAL' ? 0.25 : 1}
                inputMode="decimal"
                {...entryFieldStyles}
                {...register('amount', {
                  required: 'This is required',
                  validate: (value) =>
                    Number(value) > 0 || 'Must be greater than 0',
                })}
                onFocus={(event) => event.currentTarget.select()}
              />
              {errors.amount && (
                <Field.ErrorText>{errors.amount.message}</Field.ErrorText>
              )}
            </Field.Root>

            {isGroup && (
              <Field.Root invalid={!!errors.paidSessions} flex="1" minW="40">
                <Field.Label>Sessions you pay</Field.Label>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  placeholder="All of them"
                  {...entryFieldStyles}
                  {...register('paidSessions', {
                    validate: (value) =>
                      value === '' ||
                      (Number(value) >= 1 &&
                        Number(value) <= Number(values.amount)) ||
                      'Between 1 and the sessions in the bundle',
                  })}
                />
                {errors.paidSessions && (
                  <Field.ErrorText>
                    {errors.paidSessions.message}
                  </Field.ErrorText>
                )}
              </Field.Root>
            )}
          </Flex>

          <Field.Root invalid={!!errors.price}>
            <Field.Label>Price</Field.Label>
            <Controller
              name="priceMode"
              control={control}
              render={({ field }) => (
                <Flex gap="2" wrap="wrap" role="group" aria-label="Price">
                  {PRICE_MODES.map((mode) => (
                    <Button
                      key={mode.value}
                      type="button"
                      size="sm"
                      borderRadius="full"
                      colorPalette="blue"
                      variant={
                        field.value === mode.value ? 'subtle' : 'outline'
                      }
                      aria-pressed={field.value === mode.value}
                      onClick={() => field.onChange(mode.value)}
                    >
                      {mode.label}
                    </Button>
                  ))}
                </Flex>
              )}
            />
            <Input
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              disabled={priceDisabled}
              aria-label={
                values.priceMode === 'UNIT'
                  ? `Price per ${values.type === 'INDIVIDUAL' ? 'hour' : 'session'}`
                  : 'Total price'
              }
              {...entryFieldStyles}
              {...register('price', {
                validate: (value) =>
                  priceDisabled ||
                  value === '' ||
                  Number(value) >= 0 ||
                  'Price cannot be negative',
              })}
            />
            {errors.price && (
              <Field.ErrorText>{errors.price.message}</Field.ErrorText>
            )}
            {(preview.unitLabel || preview.total !== null) && (
              <Text fontSize="sm" color="fg.muted" data-testid="price-preview">
                {preview.unitLabel && `${preview.unitLabel}. `}
                {preview.total !== null && `Total ${preview.total}.`}
              </Text>
            )}
          </Field.Root>

          <Field.Root invalid={!!errors.note}>
            <Field.Label>Note</Field.Label>
            <Textarea
              minH="80px"
              resize="vertical"
              {...entryFieldStyles}
              {...register('note', {
                maxLength: {
                  value: 300,
                  message: 'Note cannot exceed 300 characters',
                },
              })}
            />
            {errors.note && (
              <Field.ErrorText>{errors.note.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Text fontSize="sm" color="fg.muted">
            When you save, flights that were not paid yet are covered
            automatically, oldest first.
          </Text>
        </VStack>
      </form>
    </FormDialog>
  );
};
