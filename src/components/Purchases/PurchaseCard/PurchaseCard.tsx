import { formatEntryDate } from '@components/Entries/Entries.helpers.ts';
import { formatUnits } from '@components/PaymentStatus/PaymentStatus.helpers.ts';
import { type Purchase } from '@services/purchasesService/purchases.service.types.ts';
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
  const { type, unit, quantity, paidQuantity, used = 0 } = purchase;
  const label = type === 'INDIVIDUAL' ? '1-on-1 pack' : 'Group bundle';
  const percent = Math.min(100, Math.round((used / quantity) * 100));
  const bundle =
    paidQuantity !== undefined && paidQuantity < quantity
      ? `, pay ${paidQuantity}`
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
        aria-label="Used"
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
        {formatUnits(used, unit)} of {formatUnits(quantity, unit)} used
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
          Edit
        </button>
        <button
          type="button"
          className={`${styles.purchaseCardAction} ${styles.purchaseCardDanger}`}
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </article>
  );
};
