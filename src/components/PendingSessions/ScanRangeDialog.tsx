import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@components/ui/confirm-dialog.tsx';
import { type SyncHistoryRange } from '@services/syncService/sync.service.types.ts';
import { useTranslation } from 'react-i18next';
import {
  addDays,
  daysInRange,
  HISTORY_START,
  isoToday,
  MAX_RANGE_DAYS,
  rangeError,
} from './PendingSessions.helpers.ts';
import styles from './PendingSessions.module.css';

interface ScanRangeDialogProps {
  open: boolean;
  onClose: () => void;
  onScan: (range: SyncHistoryRange) => Promise<void>;
}

/** The first period of the logbook, or up to today if that is sooner. */
const defaultRange = (): SyncHistoryRange => {
  const today = isoToday();
  const end = addDays(HISTORY_START, MAX_RANGE_DAYS - 1);
  // YYYY-MM-DD strings sort like the dates they are
  return { from: HISTORY_START, to: [end, today].sort()[0] };
};

/**
 * Scan chosen days of the tunnel schedule again, for example the first months
 * of the logbook after adding another account. It does not move where the
 * regular history scan continues.
 */
export const ScanRangeDialog = ({
  open,
  onClose,
  onScan,
}: ScanRangeDialogProps) => {
  const { t } = useTranslation();
  const [range, setRange] = useState(defaultRange);

  // Every time it opens, start from the default range
  useEffect(() => {
    if (open) setRange(defaultRange());
  }, [open]);

  const error = rangeError(range.from, range.to);

  return (
    <ConfirmDialog
      open={open}
      title={t('pending.range.title')}
      description={t('pending.range.hint', { days: MAX_RANGE_DAYS })}
      confirmText={t('pending.startScan')}
      cancelText={t('common.cancel')}
      colorPalette="blue"
      confirmButtonProps={{ disabled: Boolean(error) }}
      onConfirm={async () => {
        if (error) return;
        onClose();
        await onScan(range);
      }}
      onCancel={onClose}
      onOpenChange={({ open: isOpen }) => {
        if (!isOpen) onClose();
      }}
    >
      <div className={styles.pendingSessionsRange}>
        <label className={styles.pendingSessionsRangeField}>
          <span>{t('pending.range.from')}</span>
          <input
            type="date"
            className={styles.pendingSessionsRangeInput}
            value={range.from}
            min={HISTORY_START}
            max={range.to || isoToday()}
            onChange={(event) =>
              setRange((current) => ({ ...current, from: event.target.value }))
            }
          />
        </label>
        <label className={styles.pendingSessionsRangeField}>
          <span>{t('pending.range.to')}</span>
          <input
            type="date"
            className={styles.pendingSessionsRangeInput}
            value={range.to}
            min={range.from || HISTORY_START}
            max={isoToday()}
            onChange={(event) =>
              setRange((current) => ({ ...current, to: event.target.value }))
            }
          />
        </label>
      </div>
      <p
        className={
          error ? styles.pendingSessionsErrorText : styles.pendingSessionsMuted
        }
        role={error ? 'alert' : 'status'}
        data-testid="scan-range-summary"
      >
        {error ??
          t('pending.range.days', {
            count: daysInRange(range.from, range.to),
          })}
      </p>
    </ConfirmDialog>
  );
};
