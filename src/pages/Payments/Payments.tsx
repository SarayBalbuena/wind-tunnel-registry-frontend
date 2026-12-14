import { PaymentStatus } from '@components/PaymentStatus/PaymentStatus';
import { Purchases } from '@components/Purchases/Purchases';
import styles from './Payments.module.css';

export const Payments = () => (
  <div className={styles.page} data-testid="payments-page">
    <PaymentStatus />
    <Purchases />
  </div>
);
