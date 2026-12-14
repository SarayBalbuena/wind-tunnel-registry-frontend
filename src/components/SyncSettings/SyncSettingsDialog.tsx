import { useEffect } from 'react';
import { Field, Input, Text, VStack } from '@chakra-ui/react';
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
import { toaster } from '@components/ui/toaster.tsx';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings.ts';
import { useForm } from 'react-hook-form';
import {
  formatNames,
  parseNames,
  SYNC_SETTINGS_FORM_ID,
  validateNames,
} from './SyncSettings.helpers.ts';

interface SyncSettingsDialogProps {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
}

/** Where the user says which names they appear under on the tunnel schedule. */
export const SyncSettingsDialog = ({
  open,
  onOpenChange,
}: SyncSettingsDialogProps) => {
  const { settings, saveNames } = useSyncSettings();
  const {
    register,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ names: string }>({ defaultValues: { names: '' } });

  useEffect(() => {
    if (!open) return;
    setValue('names', formatNames(settings?.names ?? []));
    clearErrors();
  }, [open, settings, setValue, clearErrors]);

  const submit = handleSubmit(async ({ names }) => {
    try {
      await saveNames(parseNames(names));
      onOpenChange({ open: false });
      toaster.create({
        type: 'success',
        title: 'Names saved',
        description: 'They are used the next time the schedule syncs.',
        closable: true,
      });
    } catch {
      toaster.create({
        type: 'error',
        title: 'Could not save the names',
        closable: true,
      });
    }
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      onCancel={() => onOpenChange({ open: false })}
      title="Schedule sync"
      submitText="Save"
      cancelText="Cancel"
      isLoading={isSubmitting}
      isSubmitDisabled={false}
      submitFormId={SYNC_SETTINGS_FORM_ID}
      backdropProps={entryDialogBackdropStyles}
      contentProps={entryDialogContentStyles}
      headerProps={entryDialogHeaderStyles}
      footerProps={entryDialogFooterStyles}
      submitButtonProps={entryDialogSubmitButtonStyles}
      cancelButtonProps={entryDialogCancelButtonStyles}
    >
      <form id={SYNC_SETTINGS_FORM_ID} onSubmit={submit}>
        <VStack gap="4" align="stretch">
          <Text color="fg.muted" fontSize="sm">
            Flights are imported when one of these names is on the tunnel
            schedule.
          </Text>

          <Field.Root invalid={!!errors.names}>
            <Field.Label>Names on the schedule</Field.Label>
            <Input
              placeholder="Saray, Saray Balbuena"
              autoComplete="off"
              {...entryFieldStyles}
              {...register('names', { validate: validateNames })}
            />
            <Field.HelperText>
              Separate them with commas. Leave it empty to pause the sync.
            </Field.HelperText>
            {errors.names && (
              <Field.ErrorText>{errors.names.message}</Field.ErrorText>
            )}
          </Field.Root>
        </VStack>
      </form>
    </FormDialog>
  );
};
