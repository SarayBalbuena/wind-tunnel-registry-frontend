import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  formatUnits,
  getCoveredPercent,
  getPaymentSummary,
  PAYMENT_TYPE_LABEL_KEYS,
} from '@components/PaymentStatus/PaymentStatus.helpers.ts';
import { useDashboardData } from '@hooks/useDashboard/useDashboard.ts';
import { type PaymentStatusByType } from '@services/reportsService/reports.service.types.ts';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import { i18n } from '@/i18n/i18n.ts';
import styles from './PaymentOverview.module.css';

const getOwedLabel = ({ uncovered, amountOwed }: PaymentStatusByType) => {
  if (uncovered === 0) return i18n.t('payments.nothing');
  return amountOwed === null
    ? i18n.t('purchases.priceUnknown')
    : String(amountOwed);
};

/** Payments page header: one card per type with coverage, money paid and what is left. */
export const PaymentOverview = () => {
  const { t } = useTranslation();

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
        className={styles.paymentOverviewGrid}
        aria-busy="true"
        data-testid="payment-overview-loading"
      >
        <div
          className={`${styles.paymentOverviewCard} ${styles.paymentOverviewSkeleton}`}
        />
        <div
          className={`${styles.paymentOverviewCard} ${styles.paymentOverviewSkeleton}`}
        />
      </div>
    );
  }

  if (paymentStatusError || !paymentStatus) {
    return (
      <div
        className={styles.paymentOverviewError}
        data-testid="payment-overview-error"
      >
        <p className={styles.paymentOverviewMuted}>
          {t('payments.unavailable')}
        </p>
        <button
          type="button"
          className={styles.paymentOverviewLink}
          onClick={() => refetchPaymentStatus()}
        >
          {t('common.tryAgain')}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.paymentOverviewGrid} data-testid="payment-overview">
      {paymentStatus.byType.map((status) => {
        const percent = getCoveredPercent(status);
        const label = t(PAYMENT_TYPE_LABEL_KEYS[status.type]);
        const summary = getPaymentSummary(status);
        const variant =
          status.type === 'INDIVIDUAL'
            ? styles.paymentOverviewIndividual
            : styles.paymentOverviewShared;

        return (
          <article
            key={status.type}
            className={`${styles.paymentOverviewCard} ${variant}`}
            data-testid={`payment-overview-${status.type}`}
          >
            <header className={styles.paymentOverviewHeader}>
              <h2 className={styles.paymentOverviewLabel}>{label}</h2>
              <span
                className={`${styles.paymentOverviewPill} ${getVariantClass(styles, 'paymentOverview', summary.tone)}`}
              >
                {summary.tone === 'ok'
                  ? t('payments.allPaid')
                  : t('payments.pending')}
              </span>
            </header>

            <div className={styles.paymentOverviewHero}>
              <div
                className={styles.paymentOverviewRing}
                style={{ '--covered': `${percent}%` } as CSSProperties}
                role="img"
                aria-label={t('payments.coveredAria', { percent, type: label })}
              >
                <span className={styles.paymentOverviewRingValue}>
                  {percent}%
                </span>
              </div>
              <p className={styles.paymentOverviewCovered}>
                <strong>{formatUnits(status.covered, status.unit)}</strong>{' '}
                {t('payments.coveredOfFlown', {
                  flown: formatUnits(status.flown, status.unit),
                })}
              </p>
            </div>

            <dl className={styles.paymentOverviewStats}>
              <div className={styles.paymentOverviewStat}>
                <dt>{t('payments.stats.paid')}</dt>
                <dd>{status.amountPaid}</dd>
              </div>
              <div className={styles.paymentOverviewStat}>
                <dt>{t('payments.stats.leftInPacks')}</dt>
                <dd>{formatUnits(status.packRemaining, status.unit)}</dd>
              </div>
              <div className={styles.paymentOverviewStat}>
                <dt>{t('payments.stats.stillToPay')}</dt>
                <dd
                  className={getVariantClass(
                    styles,
                    'paymentOverview',
                    summary.tone,
                  )}
                >
                  {getOwedLabel(status)}
                </dd>
              </div>
            </dl>

            {status.uncovered > 0 && (
              <button
                type="button"
                className={styles.paymentOverviewLink}
                onClick={() => navigate(`/log?type=${status.type}&unpaid=1`)}
              >
                {t('payments.showUnpaidFlights')}
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
};
