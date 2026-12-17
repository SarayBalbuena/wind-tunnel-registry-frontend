import { type SyncHistoryStatus } from '@services/syncService/sync.service.types.ts';
import { useTranslation } from 'react-i18next';
import {
  describeHistory,
  describeScanPause,
} from './PendingSessions.helpers.ts';
import styles from './PendingSessionsHistory.module.css';

interface PendingSessionsHistoryProps {
  history?: SyncHistoryStatus;
  /** What the next scan would read, already described. */
  estimateText?: string;
  isRunning: boolean;
  isHistoryComplete: boolean;
  /** Date until which scans are paused, when there is a pause. */
  scanPause?: Date | null;
  /** The tunnel blocks requests: no scan can start. */
  isBlocked: boolean;
  startError: string | null;
  onScanHistory: () => void;
  onScanRange: () => void;
  onStop: () => void;
}

/**
 * The history scans, inside the "My name" dialog: scan the next period,
 * scan chosen days, and stop a running scan.
 */
export const PendingSessionsHistory = ({
  history,
  estimateText,
  isRunning,
  isHistoryComplete,
  scanPause,
  isBlocked,
  startError,
  onScanHistory,
  onScanRange,
  onStop,
}: PendingSessionsHistoryProps) => {
  const { t } = useTranslation();
  const isPaused = isBlocked || Boolean(scanPause);

  return (
    <section
      className={styles.pendingSessionsHistory}
      aria-labelledby="sync-history-title"
      data-testid="sync-history"
    >
      <h3
        id="sync-history-title"
        className={styles.pendingSessionsHistoryTitle}
      >
        {t('pending.historyTitle')}
      </h3>
      <p className={styles.pendingSessionsHistoryText}>
        {t('pending.historyHint')}
      </p>
      {estimateText && !isHistoryComplete && !isRunning && (
        <p className={styles.pendingSessionsHistoryText}>{estimateText}</p>
      )}
      <div className={styles.pendingSessionsHistoryActions}>
        {isRunning ? (
          <button
            type="button"
            className={styles.pendingSessionsHistoryButton}
            onClick={onStop}
          >
            {t('pending.stopScan')}
          </button>
        ) : (
          <>
            {!isHistoryComplete && (
              <button
                type="button"
                className={styles.pendingSessionsHistoryButton}
                onClick={onScanHistory}
                disabled={isPaused}
              >
                {t('pending.scanHistory')}
              </button>
            )}
            <button
              type="button"
              className={styles.pendingSessionsHistoryButton}
              onClick={onScanRange}
              disabled={isPaused}
            >
              {t('pending.range.open')}
            </button>
          </>
        )}
      </div>
      {scanPause && !isRunning && !isHistoryComplete && (
        <p
          className={styles.pendingSessionsHistoryText}
          role="status"
          data-testid="scan-pause"
        >
          {describeScanPause(scanPause)}
        </p>
      )}
      {isHistoryComplete && !isRunning && (
        <p
          className={styles.pendingSessionsHistoryText}
          data-testid="history-complete"
        >
          {t('pending.historyComplete')}
        </p>
      )}
      {history && history.chunks > 0 && (
        <p
          className={styles.pendingSessionsHistoryText}
          role="status"
          aria-live="polite"
        >
          {describeHistory(history)}
        </p>
      )}
      {startError && (
        <p className={styles.pendingSessionsHistoryError} role="alert">
          {startError}
        </p>
      )}
    </section>
  );
};
