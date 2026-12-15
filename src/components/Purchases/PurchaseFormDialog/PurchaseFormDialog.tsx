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
import { useTranslation } from 'react-i18next';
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
  {
    value: 'INDIVIDUAL',
    labelKey: 'entries.type.individual',
    colorPalette: 'blue',
  },
  { value: 'SHARED', labelKey: 'entries.type.shared', colorPalette: 'purple' },
] as const;

const PRICE_MODES: { value: PriceMode; labelKey: string }[] = [
  { value: 'TOTAL', labelKey: 'purchases.form.totalPrice' },
  { value: 'UNIT', labelKey: 'purchases.form.priceEach' },
  { value: 'NONE', labelKey: 'purchases.form.noPrice' },
];

export const PurchaseFormDialog = ({
  open,
  purchase,
  isLoading = false,
  onSubmit,
  onOpenChange,
}: PurchaseFormDialogProps) => {
  const { t } = useTranslation();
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
      title={purchase ? t('purchases.form.editTitle') : t('purchases.new')}
      submitText={purchase ? t('entries.form.save') : t('entries.form.create')}
      cancelText={t('common.cancel')}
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
            <Field.Label>{t('entries.form.type')}</Field.Label>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Flex
                  gap="2"
                  w="full"
                  role="group"
                  aria-label={t('entries.form.type')}
                >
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
                      {t(option.labelKey)}
                    </Button>
                  ))}
                </Flex>
              )}
            />
          </Field.Root>

          <Field.Root invalid={!!errors.date}>
            <Field.Label>{t('entries.form.date')}</Field.Label>
            <Input
              type="date"
              w="auto"
              {...entryFieldStyles}
              {...register('date', {
                required: t('entries.form.errors.dateRequired'),
              })}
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
                  required: t('purchases.form.required'),
                  validate: (value) =>
                    Number(value) > 0 || t('purchases.form.positive'),
                })}
                onFocus={(event) => event.currentTarget.select()}
              />
              {errors.amount && (
                <Field.ErrorText>{errors.amount.message}</Field.ErrorText>
              )}
            </Field.Root>

            {isGroup && (
              <Field.Root invalid={!!errors.paidSessions} flex="1" minW="40">
                <Field.Label>{t('purchases.form.sessionsYouPay')}</Field.Label>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  placeholder={t('purchases.form.allOfThem')}
                  {...entryFieldStyles}
                  {...register('paidSessions', {
                    validate: (value) =>
                      value === '' ||
                      (Number(value) >= 1 &&
                        Number(value) <= Number(values.amount)) ||
                      t('purchases.form.paidRange'),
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
            <Field.Label>{t('entries.form.price')}</Field.Label>
            <Controller
              name="priceMode"
              control={control}
              render={({ field }) => (
                <Flex
                  gap="2"
                  wrap="wrap"
                  role="group"
                  aria-label={t('entries.form.price')}
                >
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
                      {t(mode.labelKey)}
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
                  ? t(
                      values.type === 'INDIVIDUAL'
                        ? 'purchases.form.pricePerHour'
                        : 'purchases.form.pricePerSession',
                    )
                  : t('purchases.form.totalPrice')
              }
              {...entryFieldStyles}
              {...register('price', {
                validate: (value) =>
                  priceDisabled ||
                  value === '' ||
                  Number(value) >= 0 ||
                  t('entries.form.errors.priceNegative'),
              })}
            />
            {errors.price && (
              <Field.ErrorText>{errors.price.message}</Field.ErrorText>
            )}
            {(preview.unitLabel || preview.total !== null) && (
              <Text fontSize="sm" color="fg.muted" data-testid="price-preview">
                {preview.unitLabel && `${preview.unitLabel}. `}
                {preview.total !== null &&
                  t('purchases.form.previewTotal', { total: preview.total })}
              </Text>
            )}
          </Field.Root>

          <Field.Root invalid={!!errors.note}>
            <Field.Label>{t('entries.form.note')}</Field.Label>
            <Textarea
              minH="80px"
              resize="vertical"
              {...entryFieldStyles}
              {...register('note', {
                maxLength: {
                  value: 300,
                  message: t('entries.form.errors.noteMax'),
                },
              })}
            />
            {errors.note && (
              <Field.ErrorText>{errors.note.message}</Field.ErrorText>
            )}
          </Field.Root>

          <Text fontSize="sm" color="fg.muted">
            {t('purchases.form.autoCover')}
          </Text>
        </VStack>
      </form>
    </FormDialog>
  );
};
