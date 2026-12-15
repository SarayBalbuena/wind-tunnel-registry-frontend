import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardData } from '@hooks/useDashboard/useDashboard';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import {
  formatUnits,
  getCoveredPercent,
  getPaymentSummary,
  PAYMENT_TYPE_LABEL_KEYS,
} from './PaymentStatus.helpers.ts';
import styles from './PaymentStatus.module.css';

interface PaymentStatusProps {
  /** Render nothing when the status cannot be loaded (e.g. on the summary). */
  hideWhenUnavailable?: boolean;
}

export const PaymentStatus = ({
  hideWhenUnavailable = false,
}: PaymentStatusProps) => {
  const { t } = useTranslation();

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
        <h2 className={styles.paymentStatusTitle}>{t('payments.title')}</h2>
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
        <h2 className={styles.paymentStatusTitle}>{t('payments.title')}</h2>
        <p className={styles.paymentStatusMuted}>{t('payments.unavailable')}</p>
        <button
          type="button"
          className={styles.paymentStatusLink}
          onClick={() => refetchPaymentStatus()}
        >
          {t('common.tryAgain')}
        </button>
      </section>
    );
  }

  return (
    <section className={styles.paymentStatusPanel} data-testid="payment-status">
      <h2 className={styles.paymentStatusTitle}>{t('payments.title')}</h2>

      <ul className={styles.paymentStatusRows}>
        {paymentStatus.byType.map((status) => {
          const summary = getPaymentSummary(status);
          const percent = getCoveredPercent(status);
          const label = t(PAYMENT_TYPE_LABEL_KEYS[status.type]);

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
                aria-label={t('payments.coveredAria', { percent, type: label })}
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
                  {t('payments.coveredOf', {
                    covered: formatUnits(status.covered, status.unit),
                    flown: formatUnits(status.flown, status.unit),
                  })}
                </span>
              </div>

              {summary.tone !== 'ok' && (
                <button
                  type="button"
                  className={styles.paymentStatusLink}
                  onClick={() => navigate(`/log?type=${status.type}&unpaid=1`)}
                >
                  {t('payments.showUnpaid')}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
