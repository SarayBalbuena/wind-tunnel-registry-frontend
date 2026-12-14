import { usePendingSlots } from '@hooks/usePendingSlots/usePendingSlots';
import { useSyncActions } from '@hooks/useSyncActions/useSyncActions';
import { describeSync, formatSlotDate } from './PendingSessions.helpers.ts';
import styles from './PendingSessions.module.css';

/**
 * Shared sessions found on the tunnel schedule. They are only proposed: the
 * user confirms the ones they flew. Renders nothing when the sync API is not
 * available, so the summary never shows a broken card.
 */
export const PendingSessions = () => {
  const { pendingSlots, isLoading, error } = usePendingSlots();
  const {
    confirm,
    dismiss,
    syncNow,
    busyId,
    isSyncing,
    lastResult,
    error: actionError,
  } = useSyncActions();

  if (isLoading || error || !pendingSlots) return null;

  return (
    <section className={styles.panel} data-testid="pending-sessions">
      <header className={styles.header}>
        <h2 className={styles.title}>Sessions to confirm</h2>
        <button
          type="button"
          className={styles.link}
          onClick={syncNow}
          disabled={isSyncing}
        >
          {isSyncing ? 'Syncing…' : 'Sync now'}
        </button>
      </header>

      {pendingSlots.length === 0 ? (
        <p className={styles.muted}>No shared sessions waiting for you.</p>
      ) : (
        <ul className={styles.rows}>
          {pendingSlots.map((slot) => {
            const label = `${formatSlotDate(slot.date)}, ${slot.time}`;
            const busy = busyId === slot.id;

            return (
              <li key={slot.id} className={styles.row}>
                <div className={styles.text}>
                  <span className={styles.rowTitle}>{label}</span>
                  <span className={styles.muted}>
                    Shared · {slot.minutes} min
                  </span>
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
    </section>
  );
};
