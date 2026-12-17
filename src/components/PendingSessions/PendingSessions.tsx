import { useEffect, useState } from 'react';
import { SyncSettingsDialog } from '@components/SyncSettings/SyncSettingsDialog';
import { ConfirmDialog } from '@components/ui/confirm-dialog.tsx';
import { usePendingSlots } from '@hooks/usePendingSlots/usePendingSlots';
import { useSyncActions } from '@hooks/useSyncActions/useSyncActions';
import { useSyncHistory } from '@hooks/useSyncHistory/useSyncHistory';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings';
import { useTranslation } from 'react-i18next';
import {
  activeBlock,
  describeBlock,
  describeEstimate,
  describeHistory,
  describeScanPause,
  describeSchedule,
  describeSlot,
  describeSync,
  formatSlotDate,
} from './PendingSessions.helpers.ts';
import styles from './PendingSessions.module.css';
import { ScanRangeDialog } from './ScanRangeDialog.tsx';

/**
 * Flights found on the tunnel schedule that could not be imported for sure
 * (shared session, first name only, same name twice...). The user confirms
 * the ones they flew. Renders nothing when the sync API is not
 * available, so the summary never shows a broken or useless card.
 */
export const PendingSessions = () => {
  const { t } = useTranslation();
  const {
    settings,
    isLoading: isSettingsLoading,
    error: settingsError,
    refresh: refreshSettings,
  } = useSyncSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isScanDialogOpen, setIsScanDialogOpen] = useState(false);
  const [isRangeDialogOpen, setIsRangeDialogOpen] = useState(false);
  const { pendingSlots, isLoading, error } = usePendingSlots();
  const { history, estimate, isRunning, start, stop, startError } =
    useSyncHistory();
  const {
    confirm,
    dismiss,
    syncNow,
    busyId,
    isSyncing,
    lastResult,
    error: actionError,
  } = useSyncActions();

  const isUnreachable = history?.stopped === 'UNREACHABLE';
  // A failed sync or scan may mean the tunnel just blocked us: ask again
  useEffect(() => {
    if (actionError || isUnreachable) refreshSettings();
  }, [actionError, isUnreachable, refreshSettings]);

  if (isSettingsLoading || settingsError || !settings?.available) return null;
  if (isLoading || error || !pendingSlots) return null;

  const hasNames = settings.names.length > 0;
  const block = activeBlock(settings.blockedUntil);
  const isHistoryComplete = Boolean(estimate?.complete);
  // activeBlock only checks that a date is still in the future
  const scanPause = activeBlock(estimate?.nextScanAt);

  return (
    <section
      className={styles.pendingSessionsPanel}
      data-testid="pending-sessions"
    >
      <header className={styles.pendingSessionsHeader}>
        <h2 className={styles.pendingSessionsTitle}>{t('pending.title')}</h2>
        <div className={styles.pendingSessionsActions}>
          {hasNames && (
            <button
              type="button"
              className={styles.pendingSessionsLink}
              onClick={() => setIsSettingsOpen(true)}
            >
              {t('pending.myName')}
            </button>
          )}
          {hasNames && (isRunning || !isHistoryComplete) && (
            <button
              type="button"
              className={styles.pendingSessionsLink}
              onClick={
                isRunning
                  ? stop
                  : // With the estimate the user confirms what it will read first
                    estimate
                    ? () => setIsScanDialogOpen(true)
                    : () => start()
              }
              disabled={!isRunning && (Boolean(block) || Boolean(scanPause))}
            >
              {isRunning ? t('pending.stopScan') : t('pending.scanHistory')}
            </button>
          )}
          {hasNames && !isRunning && (
            <button
              type="button"
              className={styles.pendingSessionsLink}
              onClick={() => setIsRangeDialogOpen(true)}
              disabled={Boolean(block) || Boolean(scanPause)}
            >
              {t('pending.range.open')}
            </button>
          )}
          <button
            type="button"
            className={styles.pendingSessionsLink}
            onClick={syncNow}
            disabled={isSyncing || !hasNames || Boolean(block)}
          >
            {isSyncing ? t('pending.syncing') : t('pending.syncNow')}
          </button>
        </div>
      </header>

      <p className={styles.pendingSessionsMuted} data-testid="sync-schedule">
        {describeSchedule(settings.weekdays, settings.autoSync)}
      </p>

      {block && (
        <p
          className={styles.pendingSessionsMuted}
          role="status"
          data-testid="sync-blocked"
        >
          {describeBlock(block)}
        </p>
      )}

      {!hasNames ? (
        <div className={styles.pendingSessionsSetup}>
          <p className={styles.pendingSessionsMuted}>
            {t('pending.chooseNameHint')}
          </p>
          <button
            type="button"
            className={styles.pendingSessionsPrimary}
            onClick={() => setIsSettingsOpen(true)}
          >
            {t('pending.chooseMyName')}
          </button>
        </div>
      ) : pendingSlots.length === 0 ? (
        <p className={styles.pendingSessionsMuted}>{t('pending.none')}</p>
      ) : (
        <ul className={styles.pendingSessionsRows}>
          {pendingSlots.map((slot) => {
            const label = `${formatSlotDate(slot.date)}, ${slot.time}`;
            const busy = busyId === slot.id;

            return (
              <li key={slot.id} className={styles.pendingSessionsRow}>
                <div className={styles.pendingSessionsText}>
                  <span className={styles.pendingSessionsRowTitle}>
                    {label}
                  </span>
                  <span className={styles.pendingSessionsMuted}>
                    {describeSlot(slot)}
                  </span>
                </div>
                <div className={styles.pendingSessionsActions}>
                  <button
                    type="button"
                    className={styles.pendingSessionsPrimary}
                    onClick={() => confirm(slot.id)}
                    disabled={busy}
                    aria-label={t('pending.iFlewLabel', { label })}
                  >
                    {t('pending.iFlewIt')}
                  </button>
                  <button
                    type="button"
                    className={styles.pendingSessionsLink}
                    onClick={() => dismiss(slot.id)}
                    disabled={busy}
                    aria-label={t('pending.dismissLabel', { label })}
                  >
                    {t('pending.dismiss')}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {scanPause && !isRunning && !isHistoryComplete && (
        <p
          className={styles.pendingSessionsMuted}
          role="status"
          data-testid="scan-pause"
        >
          {describeScanPause(scanPause)}
        </p>
      )}
      {isHistoryComplete && !isRunning && (
        <p
          className={styles.pendingSessionsMuted}
          data-testid="history-complete"
        >
          {t('pending.historyComplete')}
        </p>
      )}
      {history && history.chunks > 0 && (
        <p
          className={styles.pendingSessionsMuted}
          role="status"
          aria-live="polite"
        >
          {describeHistory(history)}
        </p>
      )}
      {startError && (
        <p className={styles.pendingSessionsErrorText} role="alert">
          {startError}
        </p>
      )}
      {actionError && (
        <p className={styles.pendingSessionsErrorText} role="alert">
          {t('pending.error')}
        </p>
      )}
      {lastResult && !actionError && (
        <p className={styles.pendingSessionsMuted} role="status">
          {describeSync(lastResult)}
        </p>
      )}
      {estimate && (
        <ConfirmDialog
          open={isScanDialogOpen}
          title={t('pending.scanTitle')}
          description={describeEstimate(estimate)}
          confirmText={t('pending.startScan')}
          colorPalette="blue"
          onConfirm={async () => {
            setIsScanDialogOpen(false);
            await start();
          }}
          onCancel={() => setIsScanDialogOpen(false)}
          onOpenChange={({ open }) => setIsScanDialogOpen(open)}
        />
      )}
      <ScanRangeDialog
        open={isRangeDialogOpen}
        onClose={() => setIsRangeDialogOpen(false)}
        onScan={start}
      />
      <SyncSettingsDialog
        open={isSettingsOpen}
        onOpenChange={({ open }) => setIsSettingsOpen(open)}
      />
    </section>
  );
};
