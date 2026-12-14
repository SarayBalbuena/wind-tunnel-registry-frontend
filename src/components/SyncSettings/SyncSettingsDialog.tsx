import { useEffect, useState } from 'react';
import { Checkbox, Text, VStack } from '@chakra-ui/react';
import {
  entryDialogBackdropStyles,
  entryDialogCancelButtonStyles,
  entryDialogContentStyles,
  entryDialogFooterStyles,
  entryDialogHeaderStyles,
  entryDialogSubmitButtonStyles,
} from '@components/Entries/EntryFormDialog/EntryFormDialog.styles.ts';
import { FormDialog } from '@components/ui/form-dialog.tsx';
import { toaster } from '@components/ui/toaster.tsx';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings.ts';
import { SYNC_SETTINGS_FORM_ID, toggleName } from './SyncSettings.helpers.ts';

interface SyncSettingsDialogProps {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
}

/**
 * Where the user picks which of their own names to look for on the tunnel
 * schedule. The choices come from the account name, so nobody can look for
 * someone else's flights.
 */
export const SyncSettingsDialog = ({
  open,
  onOpenChange,
}: SyncSettingsDialogProps) => {
  const { settings, saveNames } = useSyncSettings();
  const allowedNames = settings?.allowedNames ?? [];
  const [selected, setSelected] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) setSelected(settings?.names ?? []);
  }, [open, settings]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await saveNames(selected);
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
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      onCancel={() => onOpenChange({ open: false })}
      title="Schedule sync"
      submitText="Save"
      cancelText="Cancel"
      isLoading={isSaving}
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
            Your flights are imported when one of these names is on the tunnel
            schedule. They come from your account name, so you can only look for
            your own flights.
          </Text>

          {allowedNames.length === 0 ? (
            <Text fontSize="sm">
              Your account name has no usable letters, so there is nothing to
              look for.
            </Text>
          ) : (
            <VStack gap="3" align="stretch" role="group" aria-label="Names">
              {allowedNames.map((name) => (
                <Checkbox.Root
                  key={name}
                  checked={selected.includes(name)}
                  onCheckedChange={() =>
                    setSelected((current) =>
                      toggleName(allowedNames, current, name),
                    )
                  }
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control />
                  <Checkbox.Label>{name}</Checkbox.Label>
                </Checkbox.Root>
              ))}
            </VStack>
          )}

          <Text color="fg.muted" fontSize="xs">
            Leave all unticked to pause the sync.
          </Text>
        </VStack>
      </form>
    </FormDialog>
  );
};
