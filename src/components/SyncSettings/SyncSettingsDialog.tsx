import { type FormEvent, useEffect, useState } from 'react';
import {
  Button,
  Checkbox,
  Field,
  Flex,
  HStack,
  IconButton,
  Input,
  Tag,
  Text,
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
import { toaster } from '@components/ui/toaster.tsx';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings.ts';
import { ApiError } from '@services/utils/apiFetch.ts';
import { LuX } from 'react-icons/lu';
import {
  aliasError,
  describeName,
  MAX_ALIASES,
  NAME_PATTERN,
  previewNames,
  SYNC_SETTINGS_FORM_ID,
  toggleName,
  toggleWeekday,
  WEEKDAY_OPTIONS,
} from './SyncSettings.helpers.ts';
import styles from './SyncSettingsDialog.module.css';

interface SyncSettingsDialogProps {
  open: boolean;
  onOpenChange: (details: { open: boolean }) => void;
}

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
  const [aliases, setAliases] = useState<string[]>([]);
  const [aliasDraft, setAliasDraft] = useState('');
  const [aliasMessage, setAliasMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [trustFirstName, setTrustFirstName] = useState(false);
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open || !settings) return;
    setFirstName(settings.firstName);
    setLastName(settings.lastName);
    setAliases(settings.aliases);
    setAliasDraft('');
    setAliasMessage(null);
    setSelected(settings.names);
    setTrustFirstName(settings.trustFirstName);
    setWeekdays(settings.weekdays);
  }, [open, settings]);

  const firstNameEditable = settings?.firstNameEditable ?? false;
  const lastNameEditable = settings?.lastNameEditable ?? false;
  const names = previewNames(
    settings?.allowedNames ?? [],
    firstName,
    lastName,
    aliases,
  );
  const nameList = names.map((entry) => entry.name);
  const firstNameError = !NAME_PATTERN.test(firstName.trim());
  const lastNameError = !NAME_PATTERN.test(lastName.trim());

  const addAlias = () => {
    const error = aliasError(aliasDraft, aliases);
    setAliasMessage(error);
    if (error) return;
    setAliases((current) => [
      ...current,
      aliasDraft.replace(/\s+/g, ' ').trim(),
    ]);
    setAliasDraft('');
  };

  const removeAlias = (alias: string) => {
    setAliases((current) => current.filter((saved) => saved !== alias));
    setSelected((current) => current.filter((name) => name !== alias));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (firstNameError || lastNameError) return;

    setIsSaving(true);
    try {
      await saveSettings({
        ...(firstNameEditable && { firstName: firstName.trim() }),
        ...(lastNameEditable && { lastName: lastName.trim() }),
        weekdays,
        aliases,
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
    } catch (error) {
      toaster.create({
        type: 'error',
        title: 'Could not save',
        description: error instanceof ApiError ? error.details : undefined,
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
      isSubmitDisabled={
        firstNameError || lastNameError || weekdays.length === 0
      }
      submitFormId={SYNC_SETTINGS_FORM_ID}
      backdropProps={entryDialogBackdropStyles}
      contentProps={entryDialogContentStyles}
      bodyProps={{ className: styles.syncSettingsDialogBody }}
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

          <Field.Root invalid={Boolean(aliasMessage)}>
            <Field.Label>Aliases</Field.Label>
            {aliases.length > 0 && (
              <HStack gap="2" wrap="wrap" mb="2">
                {aliases.map((alias) => (
                  <Tag.Root
                    key={alias}
                    size="lg"
                    variant="subtle"
                    className={styles.syncSettingsDialogAliasTag}
                  >
                    <Tag.Label>{alias}</Tag.Label>
                    <Tag.EndElement
                      className={styles.syncSettingsDialogAliasEnd}
                    >
                      <IconButton
                        variant="ghost"
                        size="2xs"
                        className={styles.syncSettingsDialogAliasRemove}
                        aria-label={`Remove alias ${alias}`}
                        onClick={() => removeAlias(alias)}
                      >
                        <LuX />
                      </IconButton>
                    </Tag.EndElement>
                  </Tag.Root>
                ))}
              </HStack>
            )}
            {aliases.length < MAX_ALIASES && (
              <HStack gap="2" w="full">
                <Input
                  value={aliasDraft}
                  onChange={(event) => {
                    setAliasDraft(event.target.value);
                    setAliasMessage(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    addAlias();
                  }}
                  placeholder="A nickname on the schedule"
                  {...entryFieldStyles}
                />
                <Button
                  variant="outline"
                  onClick={addAlias}
                  disabled={!aliasDraft.trim()}
                >
                  Add
                </Button>
              </HStack>
            )}
            {aliasMessage ? (
              <Field.ErrorText>{aliasMessage}</Field.ErrorText>
            ) : (
              <Field.HelperText>
                If the tunnel writes you under a nickname. Flights found with it
                always ask you first.
              </Field.HelperText>
            )}
          </Field.Root>

          <VStack
            gap="2"
            align="stretch"
            role="group"
            aria-labelledby="sync-days"
          >
            <Text id="sync-days" fontSize="sm" fontWeight="medium">
              Days you fly
            </Text>
            <div className={styles.syncSettingsDialogDays}>
              {WEEKDAY_OPTIONS.map((day) => (
                <Checkbox.Root
                  key={day.value}
                  checked={weekdays.includes(day.value)}
                  onCheckedChange={() =>
                    setWeekdays((current) => toggleWeekday(current, day.value))
                  }
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control />
                  <Checkbox.Label>{day.label}</Checkbox.Label>
                </Checkbox.Root>
              ))}
            </div>
            {weekdays.length === 0 ? (
              <Text fontSize="xs" color="red.500" role="alert">
                Pick at least one day
              </Text>
            ) : (
              <Text fontSize="xs" color="fg.muted">
                Only these days are read from the tunnel for you. Each extra day
                means more requests to the centre's system.
              </Text>
            )}
          </VStack>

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
