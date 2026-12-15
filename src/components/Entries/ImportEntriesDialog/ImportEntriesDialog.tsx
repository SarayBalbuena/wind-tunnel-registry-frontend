import { useState } from 'react';
import { Button, Flex } from '@chakra-ui/react';
import { formatMinutes } from '@components/Entries/Entries.helpers.ts';
import {
  entryDialogBackdropStyles,
  entryDialogCancelButtonStyles,
  entryDialogContentStyles,
  entryDialogFooterStyles,
  entryDialogHeaderStyles,
  entryDialogSubmitButtonStyles,
} from '@components/Entries/EntryFormDialog/EntryFormDialog.styles.ts';
import { FormDialog } from '@components/ui/form-dialog.tsx';
import { splitNewEntries } from '@services/entriesService/entries.csv.ts';
import { type EntryType } from '@services/entriesService/entries.service.types.ts';
import { useTranslation } from 'react-i18next';
import styles from './ImportEntriesDialog.module.css';
import { type ImportEntriesDialogProps } from './ImportEntriesDialog.types.ts';

const MAX_LISTED_ERRORS = 50;

const TYPE_OPTIONS: { value: EntryType; labelKey: string }[] = [
  { value: 'INDIVIDUAL', labelKey: 'entries.type.individual' },
  { value: 'SHARED', labelKey: 'entries.type.shared' },
];

export const ImportEntriesDialog = ({
  open,
  fileName,
  parsed,
  existing,
  isLoading = false,
  onConfirm,
  onClose,
}: ImportEntriesDialogProps) => {
  const { t } = useTranslation();
  const [defaultType, setDefaultType] = useState<EntryType>('INDIVIDUAL');

  const needsDefaultType = parsed.entries.some((entry) => !entry.type);

  const { fresh, duplicates } = splitNewEntries(
    parsed.entries.map(({ line: _line, type, ...entry }) => ({
      ...entry,
      type: type ?? defaultType,
    })),
    existing,
  );

  const totalMinutes = fresh.reduce((sum, entry) => sum + entry.minutes, 0);
  const listedErrors = parsed.errors.slice(0, MAX_LISTED_ERRORS);
  const hiddenErrors = parsed.errors.length - listedErrors.length;

  return (
    <FormDialog
      open={open}
      onOpenChange={(details) => {
        if (!details.open && !isLoading) onClose();
      }}
      onCancel={onClose}
      title={t('entries.import.title')}
      submitText={
        fresh.length > 0
          ? t('entries.import.submitCount', { count: fresh.length })
          : t('entries.import.submit')
      }
      cancelText={t('common.cancel')}
      isLoading={isLoading}
      isSubmitDisabled={fresh.length === 0 || !!parsed.fatalError}
      backdropProps={entryDialogBackdropStyles}
      contentProps={entryDialogContentStyles}
      headerProps={entryDialogHeaderStyles}
      footerProps={entryDialogFooterStyles}
      submitButtonProps={{
        ...entryDialogSubmitButtonStyles,
        onClick: () => onConfirm(fresh),
      }}
      cancelButtonProps={entryDialogCancelButtonStyles}
    >
      <p className={styles.importEntriesDialogFileName}>{fileName}</p>

      {parsed.fatalError ? (
        <p className={styles.importEntriesDialogFatal} role="alert">
          {parsed.fatalError}
        </p>
      ) : (
        <>
          {needsDefaultType && (
            <div className={styles.importEntriesDialogTypeRow}>
              <span>{t('entries.import.defaultTypeLabel')}</span>
              <Flex
                gap="2"
                role="group"
                aria-label={t('entries.import.defaultType')}
              >
                {TYPE_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    size="xs"
                    borderRadius="full"
                    colorPalette="blue"
                    variant={
                      defaultType === option.value ? 'subtle' : 'outline'
                    }
                    aria-pressed={defaultType === option.value}
                    onClick={() => setDefaultType(option.value)}
                  >
                    {t(option.labelKey)}
                  </Button>
                ))}
              </Flex>
            </div>
          )}

          <ul className={styles.importEntriesDialogSummary}>
            <li>
              <strong>
                {t('entries.import.flights', { count: fresh.length })}
              </strong>{' '}
              {t('entries.import.toImport')}
              {fresh.length > 0 && (
                <span className={styles.importEntriesDialogMuted}>
                  {' '}
                  · {formatMinutes(totalMinutes)}
                </span>
              )}
            </li>
            {duplicates.length > 0 && (
              <li className={styles.importEntriesDialogMuted}>
                {t('entries.import.duplicatesSkipped', {
                  count: duplicates.length,
                })}
              </li>
            )}
            {parsed.errors.length > 0 && (
              <li>
                {t('entries.import.errorRowsSkipped', {
                  count: parsed.errors.length,
                })}
              </li>
            )}
          </ul>

          {listedErrors.length > 0 && (
            <ul
              className={styles.importEntriesDialogErrors}
              aria-label={t('entries.import.errorsLabel')}
            >
              {listedErrors.map((error) => (
                <li key={error.line}>
                  {t('entries.import.errorLine', {
                    line: error.line,
                    message: error.message,
                  })}
                </li>
              ))}
              {hiddenErrors > 0 && (
                <li>{t('entries.import.more', { count: hiddenErrors })}</li>
              )}
            </ul>
          )}

          {fresh.length === 0 && parsed.errors.length === 0 && (
            <p className={styles.importEntriesDialogHint}>
              {t('entries.import.nothingNew')}
            </p>
          )}
        </>
      )}
    </FormDialog>
  );
};
