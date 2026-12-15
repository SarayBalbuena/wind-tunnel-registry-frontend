import { PaymentOverview } from '@components/PaymentOverview/PaymentOverview';
import { Purchases } from '@components/Purchases/Purchases';
import styles from './Payments.module.css';

export const Payments = () => (
  <div className={styles.paymentsPage} data-testid="payments-page">
    <PaymentOverview />
    <Purchases />
  </div>
);
