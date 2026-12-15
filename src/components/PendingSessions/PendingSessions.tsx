import { useEffect, useState } from 'react';
import { SyncSettingsDialog } from '@components/SyncSettings/SyncSettingsDialog';
import { ConfirmDialog } from '@components/ui/confirm-dialog.tsx';
import { usePendingSlots } from '@hooks/usePendingSlots/usePendingSlots';
import { useSyncActions } from '@hooks/useSyncActions/useSyncActions';
import { useSyncHistory } from '@hooks/useSyncHistory/useSyncHistory';
import { useSyncSettings } from '@hooks/useSyncSettings/useSyncSettings';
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

/**
 * Flights found on the tunnel schedule that could not be imported for sure
 * (shared session, first name only, same name twice...). The user confirms
 * the ones they flew. Renders nothing when the sync API is not
 * available, so the summary never shows a broken or useless card.
 */
export const PendingSessions = () => {
  const {
    settings,
    isLoading: isSettingsLoading,
    error: settingsError,
    refresh: refreshSettings,
  } = useSyncSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isScanDialogOpen, setIsScanDialogOpen] = useState(false);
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
    <section className={styles.panel} data-testid="pending-sessions">
      <header className={styles.header}>
        <h2 className={styles.title}>Flights to confirm</h2>
        <div className={styles.actions}>
          {hasNames && (
            <button
              type="button"
              className={styles.link}
              onClick={() => setIsSettingsOpen(true)}
            >
              My name
            </button>
          )}
          {hasNames && (isRunning || !isHistoryComplete) && (
            <button
              type="button"
              className={styles.link}
              onClick={
                isRunning
                  ? stop
                  : // With the estimate the user confirms what it will read first
                    estimate
                    ? () => setIsScanDialogOpen(true)
                    : start
              }
              disabled={!isRunning && (Boolean(block) || Boolean(scanPause))}
            >
              {isRunning ? 'Stop scan' : 'Scan history'}
            </button>
          )}
          <button
            type="button"
            className={styles.link}
            onClick={syncNow}
            disabled={isSyncing || !hasNames || Boolean(block)}
          >
            {isSyncing ? 'Syncing…' : 'Sync now'}
          </button>
        </div>
      </header>

      <p className={styles.muted} data-testid="sync-schedule">
        {describeSchedule(settings.weekdays, settings.autoSync)}
      </p>

      {block && (
        <p className={styles.muted} role="status" data-testid="sync-blocked">
          {describeBlock(block)}
        </p>
      )}

      {!hasNames ? (
        <div className={styles.setup}>
          <p className={styles.muted}>
            Choose the name you appear under on the tunnel schedule to start
            importing your flights.
          </p>
          <button
            type="button"
            className={styles.primary}
            onClick={() => setIsSettingsOpen(true)}
          >
            Choose my name
          </button>
        </div>
      ) : pendingSlots.length === 0 ? (
        <p className={styles.muted}>No flights waiting for you.</p>
      ) : (
        <ul className={styles.rows}>
          {pendingSlots.map((slot) => {
            const label = `${formatSlotDate(slot.date)}, ${slot.time}`;
            const busy = busyId === slot.id;

            return (
              <li key={slot.id} className={styles.row}>
                <div className={styles.text}>
                  <span className={styles.rowTitle}>{label}</span>
                  <span className={styles.muted}>{describeSlot(slot)}</span>
                </div>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primary}
                    onClick={() => confirm(slot.id)}
                    disabled={busy}
                    aria-label={`I flew ${label}`}
                  >
                    I flew it
                  </button>
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() => dismiss(slot.id)}
                    disabled={busy}
                    aria-label={`Dismiss ${label}`}
                  >
                    Dismiss
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {scanPause && !isRunning && !isHistoryComplete && (
        <p className={styles.muted} role="status" data-testid="scan-pause">
          {describeScanPause(scanPause)}
        </p>
      )}
      {isHistoryComplete && !isRunning && (
        <p className={styles.muted} data-testid="history-complete">
          Your schedule history is fully scanned.
        </p>
      )}
      {history && history.chunks > 0 && (
        <p className={styles.muted} role="status" aria-live="polite">
          {describeHistory(history)}
        </p>
      )}
      {startError && (
        <p className={styles.errorText} role="alert">
          {startError}
        </p>
      )}
      {actionError && (
        <p className={styles.errorText} role="alert">
          Something went wrong. Try again in a moment.
        </p>
      )}
      {lastResult && !actionError && (
        <p className={styles.muted} role="status">
          {describeSync(lastResult)}
        </p>
      )}
      {estimate && (
        <ConfirmDialog
          open={isScanDialogOpen}
          title="Scan the schedule history?"
          description={describeEstimate(estimate)}
          confirmText="Start scan"
          colorPalette="blue"
          onConfirm={async () => {
            setIsScanDialogOpen(false);
            await start();
          }}
          onCancel={() => setIsScanDialogOpen(false)}
          onOpenChange={({ open }) => setIsScanDialogOpen(open)}
        />
      )}
      <SyncSettingsDialog
        open={isSettingsOpen}
        onOpenChange={({ open }) => setIsSettingsOpen(open)}
      />
    </section>
  );
};
