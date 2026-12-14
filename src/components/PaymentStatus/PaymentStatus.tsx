import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardData } from '@hooks/useDashboard/useDashboard';
import {
  formatUnits,
  getCoveredPercent,
  getPaymentSummary,
  PAYMENT_TYPE_LABELS,
} from './PaymentStatus.helpers.ts';
import styles from './PaymentStatus.module.css';

interface PaymentStatusProps {
  /** Render nothing when the status cannot be loaded (e.g. on the summary). */
  hideWhenUnavailable?: boolean;
}

export const PaymentStatus = ({
  hideWhenUnavailable = false,
}: PaymentStatusProps) => {
  const {
    paymentStatus,
    isPaymentStatusLoading,
    paymentStatusError,
    refetchPaymentStatus,
  } = useDashboardData();
  const navigate = useNavigate();

  // No data and no error yet (e.g. the session is still being checked) is loading too
  if (isPaymentStatusLoading || (!paymentStatus && !paymentStatusError)) {
    return (
      <section
        className={styles.panel}
        aria-busy="true"
        data-testid="payment-status-loading"
      >
        <h2 className={styles.title}>Payments</h2>
      </section>
    );
  }

  if (paymentStatusError || !paymentStatus) {
    if (hideWhenUnavailable) return null;

    return (
      <section
        className={`${styles.panel} ${styles.unavailable}`}
        data-testid="payment-status-error"
      >
        <h2 className={styles.title}>Payments</h2>
        <p className={styles.muted}>
          Payment status is unavailable right now. Your flights are not
          affected.
        </p>
        <button
          type="button"
          className={styles.link}
          onClick={() => refetchPaymentStatus()}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className={styles.panel} data-testid="payment-status">
      <h2 className={styles.title}>Payments</h2>

      <ul className={styles.rows}>
        {paymentStatus.byType.map((status) => {
          const summary = getPaymentSummary(status);
          const percent = getCoveredPercent(status);
          const label = PAYMENT_TYPE_LABELS[status.type];

          return (
            <li
              key={status.type}
              className={styles.row}
              data-testid={`payment-card-${status.type}`}
            >
              <div
                className={styles.ring}
                style={{ '--covered': `${percent}%` } as CSSProperties}
                role="img"
                aria-label={`${percent}% of ${label} flights covered`}
              >
                <span className={styles.ringValue}>{percent}%</span>
              </div>

              <div className={styles.text}>
                <span className={styles.rowTitle}>{label}</span>
                <span className={`${styles.summary} ${styles[summary.tone]}`}>
                  {summary.text}
                </span>
                <span className={styles.muted}>
                  {formatUnits(status.covered, status.unit)} of{' '}
                  {formatUnits(status.flown, status.unit)} covered
                </span>
              </div>

              {summary.tone !== 'ok' && (
                <button
                  type="button"
                  className={styles.link}
                  onClick={() => navigate(`/log?type=${status.type}&unpaid=1`)}
                >
                  Show unpaid
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
