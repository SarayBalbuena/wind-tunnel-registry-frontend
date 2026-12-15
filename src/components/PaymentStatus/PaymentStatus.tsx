import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardData } from '@hooks/useDashboard/useDashboard';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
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
        className={styles.paymentStatusPanel}
        aria-busy="true"
        data-testid="payment-status-loading"
      >
        <h2 className={styles.paymentStatusTitle}>Payments</h2>
      </section>
    );
  }

  if (paymentStatusError || !paymentStatus) {
    if (hideWhenUnavailable) return null;

    return (
      <section
        className={`${styles.paymentStatusPanel} ${styles.paymentStatusUnavailable}`}
        data-testid="payment-status-error"
      >
        <h2 className={styles.paymentStatusTitle}>Payments</h2>
        <p className={styles.paymentStatusMuted}>
          Payment status is unavailable right now. Your flights are not
          affected.
        </p>
        <button
          type="button"
          className={styles.paymentStatusLink}
          onClick={() => refetchPaymentStatus()}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className={styles.paymentStatusPanel} data-testid="payment-status">
      <h2 className={styles.paymentStatusTitle}>Payments</h2>

      <ul className={styles.paymentStatusRows}>
        {paymentStatus.byType.map((status) => {
          const summary = getPaymentSummary(status);
          const percent = getCoveredPercent(status);
          const label = PAYMENT_TYPE_LABELS[status.type];

          return (
            <li
              key={status.type}
              className={styles.paymentStatusRow}
              data-testid={`payment-card-${status.type}`}
            >
              <div
                className={styles.paymentStatusRing}
                style={{ '--covered': `${percent}%` } as CSSProperties}
                role="img"
                aria-label={`${percent}% of ${label} flights covered`}
              >
                <span className={styles.paymentStatusRingValue}>
                  {percent}%
                </span>
              </div>

              <div className={styles.paymentStatusText}>
                <span className={styles.paymentStatusRowTitle}>{label}</span>
                <span
                  className={`${styles.paymentStatusSummary} ${getVariantClass(styles, 'paymentStatus', summary.tone)}`}
                >
                  {summary.text}
                </span>
                <span className={styles.paymentStatusMuted}>
                  {formatUnits(status.covered, status.unit)} of{' '}
                  {formatUnits(status.flown, status.unit)} covered
                </span>
              </div>

              {summary.tone !== 'ok' && (
                <button
                  type="button"
                  className={styles.paymentStatusLink}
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
