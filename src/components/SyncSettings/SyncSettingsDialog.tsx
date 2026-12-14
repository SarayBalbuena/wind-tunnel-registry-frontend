import { type FormEvent, useEffect, useState } from 'react';
import { Checkbox, Field, Flex, Input, Text, VStack } from '@chakra-ui/react';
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
import {
  describeName,
  previewNames,
  SYNC_SETTINGS_FORM_ID,
  toggleName,
} from './SyncSettings.helpers.ts';

interface SyncSettingsDialogProps {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
}

/** Letters, spaces, hyphens and apostrophes, like the backend accepts. */
const NAME_PATTERN = /^$|^[\p{L}][\p{L} '’-]*$/u;

/**
 * The user's name as the tunnel schedule writes it. First name and surname
 * come from the account and are locked; only what the account lacks can be
 * filled in, and names built from it always ask before importing.
 */
export const SyncSettingsDialog = ({
  open,
  onOpenChange,
}: SyncSettingsDialogProps) => {
  const { settings, saveSettings } = useSyncSettings();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [trustFirstName, setTrustFirstName] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open || !settings) return;
    setFirstName(settings.firstName);
    setLastName(settings.lastName);
    setSelected(settings.names);
    setTrustFirstName(settings.trustFirstName);
  }, [open, settings]);

  const firstNameEditable = settings?.firstNameEditable ?? false;
  const lastNameEditable = settings?.lastNameEditable ?? false;
  const names = previewNames(settings?.allowedNames ?? [], firstName, lastName);
  const nameList = names.map((entry) => entry.name);
  const firstNameError = !NAME_PATTERN.test(firstName.trim());
  const lastNameError = !NAME_PATTERN.test(lastName.trim());

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (firstNameError || lastNameError) return;

    setIsSaving(true);
    try {
      await saveSettings({
        ...(firstNameEditable && { firstName: firstName.trim() }),
        ...(lastNameEditable && { lastName: lastName.trim() }),
        names: selected.filter((name) => nameList.includes(name)),
        trustFirstName,
      });
      onOpenChange({ open: false });
      toaster.create({
        type: 'success',
        title: 'Saved',
        description: 'Used the next time the schedule syncs.',
        closable: true,
      });
    } catch {
      toaster.create({
        type: 'error',
        title: 'Could not save',
        closable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const lockedHint = 'From your account';

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      onCancel={() => onOpenChange({ open: false })}
      title="Schedule sync"
      submitText="Save"
      cancelText="Cancel"
      isLoading={isSaving}
      isSubmitDisabled={firstNameError || lastNameError}
      submitFormId={SYNC_SETTINGS_FORM_ID}
      backdropProps={entryDialogBackdropStyles}
      contentProps={entryDialogContentStyles}
      headerProps={entryDialogHeaderStyles}
      footerProps={entryDialogFooterStyles}
      submitButtonProps={entryDialogSubmitButtonStyles}
      cancelButtonProps={entryDialogCancelButtonStyles}
    >
      <form id={SYNC_SETTINGS_FORM_ID} onSubmit={submit}>
        <VStack gap="5" align="stretch">
          <Text color="fg.muted" fontSize="sm">
            Your flights are found by your name on the tunnel schedule. Your
            name comes from your account, so you can only find your own flights.
          </Text>

          <Flex gap="4" wrap="wrap">
            <Field.Root
              flex="1"
              minW="40"
              disabled={!firstNameEditable}
              invalid={firstNameError}
            >
              <Field.Label>First name</Field.Label>
              <Input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                autoComplete="given-name"
                {...entryFieldStyles}
              />
              {firstNameEditable ? (
                firstNameError && (
                  <Field.ErrorText>Use letters only</Field.ErrorText>
                )
              ) : (
                <Field.HelperText>{lockedHint}</Field.HelperText>
              )}
            </Field.Root>

            <Field.Root
              flex="1"
              minW="40"
              disabled={!lastNameEditable}
              invalid={lastNameError}
            >
              <Field.Label>Surname(s)</Field.Label>
              <Input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder={lastNameEditable ? 'As on the schedule' : ''}
                autoComplete="family-name"
                {...entryFieldStyles}
              />
              {lastNameEditable ? (
                lastNameError ? (
                  <Field.ErrorText>Use letters only</Field.ErrorText>
                ) : (
                  <Field.HelperText>
                    Your account has no surname. Flights found with it always
                    ask you first.
                  </Field.HelperText>
                )
              ) : (
                <Field.HelperText>{lockedHint}</Field.HelperText>
              )}
            </Field.Root>
          </Flex>

          <VStack
            gap="3"
            align="stretch"
            role="group"
            aria-labelledby="sync-look-for"
          >
            <Text id="sync-look-for" fontSize="sm" fontWeight="medium">
              Look for
            </Text>
            {names.length === 0 ? (
              <Text fontSize="sm">
                Your account name has no usable letters, so there is nothing to
                look for.
              </Text>
            ) : (
              names.map((entry, index) => {
                const descriptionId = `sync-name-${index}`;
                return (
                  <Checkbox.Root
                    key={entry.name}
                    alignItems="flex-start"
                    checked={selected.includes(entry.name)}
                    onCheckedChange={() =>
                      setSelected((current) =>
                        toggleName(nameList, current, entry.name),
                      )
                    }
                  >
                    <Checkbox.HiddenInput aria-describedby={descriptionId} />
                    <Checkbox.Control mt="0.5" />
                    <VStack gap="0" align="start">
                      <Checkbox.Label>{entry.name}</Checkbox.Label>
                      <Text id={descriptionId} fontSize="xs" color="fg.muted">
                        {describeName(entry)}
                      </Text>
                    </VStack>
                  </Checkbox.Root>
                );
              })
            )}
            <Text fontSize="xs" color="fg.muted">
              Untick all to pause the sync.
            </Text>
          </VStack>

          <Checkbox.Root
            alignItems="flex-start"
            checked={trustFirstName}
            onCheckedChange={(details) =>
              setTrustFirstName(details.checked === true)
            }
          >
            <Checkbox.HiddenInput aria-describedby="sync-trust-hint" />
            <Checkbox.Control mt="0.5" />
            <VStack gap="0" align="start">
              <Checkbox.Label>
                Import flights that only show my first name
              </Checkbox.Label>
              <Text id="sync-trust-hint" fontSize="xs" color="fg.muted">
                Off by default: other people may share your first name, so those
                flights ask you first.
              </Text>
            </VStack>
          </Checkbox.Root>
        </VStack>
      </form>
    </FormDialog>
  );
};
