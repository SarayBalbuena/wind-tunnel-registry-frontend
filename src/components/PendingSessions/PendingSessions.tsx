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
    <section
      className={styles.pendingSessionsPanel}
      data-testid="pending-sessions"
    >
      <header className={styles.pendingSessionsHeader}>
        <h2 className={styles.pendingSessionsTitle}>Flights to confirm</h2>
        <div className={styles.pendingSessionsActions}>
          {hasNames && (
            <button
              type="button"
              className={styles.pendingSessionsLink}
              onClick={() => setIsSettingsOpen(true)}
            >
              My name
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
                    : start
              }
              disabled={!isRunning && (Boolean(block) || Boolean(scanPause))}
            >
              {isRunning ? 'Stop scan' : 'Scan history'}
            </button>
          )}
          <button
            type="button"
            className={styles.pendingSessionsLink}
            onClick={syncNow}
            disabled={isSyncing || !hasNames || Boolean(block)}
          >
            {isSyncing ? 'Syncing…' : 'Sync now'}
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
            Choose the name you appear under on the tunnel schedule to start
            importing your flights.
          </p>
          <button
            type="button"
            className={styles.pendingSessionsPrimary}
            onClick={() => setIsSettingsOpen(true)}
          >
            Choose my name
          </button>
        </div>
      ) : pendingSlots.length === 0 ? (
        <p className={styles.pendingSessionsMuted}>
          No flights waiting for you.
        </p>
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
                    aria-label={`I flew ${label}`}
                  >
                    I flew it
                  </button>
                  <button
                    type="button"
                    className={styles.pendingSessionsLink}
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
          Your schedule history is fully scanned.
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
          Something went wrong. Try again in a moment.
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
