import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  formatUnits,
  getCoveredPercent,
  getPaymentSummary,
  PAYMENT_TYPE_LABELS,
} from '@components/PaymentStatus/PaymentStatus.helpers.ts';
import { useDashboardData } from '@hooks/useDashboard/useDashboard.ts';
import { type PaymentStatusByType } from '@services/reportsService/reports.service.types.ts';
import styles from './PaymentOverview.module.css';

const getOwedLabel = ({ uncovered, amountOwed }: PaymentStatusByType) => {
  if (uncovered === 0) return 'Nothing';
  return amountOwed === null ? 'Price unknown' : String(amountOwed);
};

/** Payments page header: one card per type with coverage, money paid and what is left. */
export const PaymentOverview = () => {
  const {
    paymentStatus,
    isPaymentStatusLoading,
    paymentStatusError,
    refetchPaymentStatus,
  } = useDashboardData();
  const navigate = useNavigate();

  if (isPaymentStatusLoading || (!paymentStatus && !paymentStatusError)) {
    return (
      <div
        className={styles.grid}
        aria-busy="true"
        data-testid="payment-overview-loading"
      >
        <div className={`${styles.card} ${styles.skeleton}`} />
        <div className={`${styles.card} ${styles.skeleton}`} />
      </div>
    );
  }

  if (paymentStatusError || !paymentStatus) {
    return (
      <div className={styles.error} data-testid="payment-overview-error">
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
      </div>
    );
  }

  return (
    <div className={styles.grid} data-testid="payment-overview">
      {paymentStatus.byType.map((status) => {
        const percent = getCoveredPercent(status);
        const label = PAYMENT_TYPE_LABELS[status.type];
        const summary = getPaymentSummary(status);
        const variant =
          status.type === 'INDIVIDUAL' ? styles.individual : styles.shared;

        return (
          <article
            key={status.type}
            className={`${styles.card} ${variant}`}
            data-testid={`payment-overview-${status.type}`}
          >
            <header className={styles.header}>
              <h2 className={styles.label}>{label}</h2>
              <span className={`${styles.pill} ${styles[summary.tone]}`}>
                {summary.tone === 'ok' ? 'All paid' : 'Pending'}
              </span>
            </header>

            <div className={styles.hero}>
              <div
                className={styles.ring}
                style={{ '--covered': `${percent}%` } as CSSProperties}
                role="img"
                aria-label={`${percent}% of ${label} flights covered`}
              >
                <span className={styles.ringValue}>{percent}%</span>
              </div>
              <p className={styles.covered}>
                <strong>{formatUnits(status.covered, status.unit)}</strong>{' '}
                covered of {formatUnits(status.flown, status.unit)} flown
              </p>
            </div>

            <dl className={styles.stats}>
              <div className={styles.stat}>
                <dt>Paid</dt>
                <dd>{status.amountPaid}</dd>
              </div>
              <div className={styles.stat}>
                <dt>Left in packs</dt>
                <dd>{formatUnits(status.packRemaining, status.unit)}</dd>
              </div>
              <div className={styles.stat}>
                <dt>Still to pay</dt>
                <dd className={styles[summary.tone]}>{getOwedLabel(status)}</dd>
              </div>
            </dl>

            {status.uncovered > 0 && (
              <button
                type="button"
                className={styles.link}
                onClick={() => navigate(`/log?type=${status.type}&unpaid=1`)}
              >
                Show unpaid flights
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
};
