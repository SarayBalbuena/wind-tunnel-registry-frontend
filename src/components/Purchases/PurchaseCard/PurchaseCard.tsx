import { formatEntryDate } from '@components/Entries/Entries.helpers.ts';
import { formatUnits } from '@components/PaymentStatus/PaymentStatus.helpers.ts';
import { type Purchase } from '@services/purchasesService/purchases.service.types.ts';
import { useTranslation } from 'react-i18next';
import { describePurchase } from '../Purchases.helpers.ts';
import styles from './PurchaseCard.module.css';

interface PurchaseCardProps {
  purchase: Purchase;
  onEdit: () => void;
  onDelete: () => void;
}

export const PurchaseCard = ({
  purchase,
  onEdit,
  onDelete,
}: PurchaseCardProps) => {
  const { t } = useTranslation();

  const { type, unit, quantity, paidQuantity, used = 0 } = purchase;
  const label =
    type === 'INDIVIDUAL'
      ? t('purchases.card.pack')
      : t('purchases.card.bundle');
  const percent = Math.min(100, Math.round((used / quantity) * 100));
  const bundle =
    paidQuantity !== undefined && paidQuantity < quantity
      ? t('purchases.card.pay', { count: paidQuantity })
      : '';

  return (
    <article className={styles.purchaseCard} data-testid="purchase-card">
      <div className={styles.purchaseCardHeader}>
        <h3 className={styles.purchaseCardTitle}>
          {label} · {formatUnits(quantity, unit)}
          {bundle}
        </h3>
        <time className={styles.purchaseCardDate} dateTime={purchase.date}>
          {formatEntryDate(purchase.date)}
        </time>
      </div>

      <p className={styles.purchaseCardPrice}>{describePurchase(purchase)}</p>

      <div
        className={styles.purchaseCardBar}
        role="progressbar"
        aria-label={t('purchases.card.used')}
        aria-valuemin={0}
        aria-valuemax={quantity}
        aria-valuenow={used}
      >
        <div
          className={styles.purchaseCardFill}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className={styles.purchaseCardUsage}>
        {t('purchases.card.usage', {
          used: formatUnits(used, unit),
          total: formatUnits(quantity, unit),
        })}
      </p>

      {purchase.note && (
        <p className={styles.purchaseCardNote}>{purchase.note}</p>
      )}

      <div className={styles.purchaseCardActions}>
        <button
          type="button"
          className={styles.purchaseCardAction}
          onClick={onEdit}
        >
          {t('common.edit')}
        </button>
        <button
          type="button"
          className={`${styles.purchaseCardAction} ${styles.purchaseCardDanger}`}
          onClick={onDelete}
        >
          {t('common.delete')}
        </button>
      </div>
    </article>
  );
};
