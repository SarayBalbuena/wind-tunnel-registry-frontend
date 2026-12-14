import { ActivityHeatmap } from '@components/ActivityHeatmap/ActivityHeatmap';
import { PaymentStatus } from '@components/PaymentStatus/PaymentStatus';
import { Reports } from '@components/Reports/Reports';
import styles from './Dashboard.module.css';

/** Summary: totals, what is unpaid and a year of activity. The rest has its own tab. */
export const Dashboard = () => {
  return (
    <div className={styles.summary} data-testid="dashboard-page">
      <Reports />
      <PaymentStatus hideWhenUnavailable />
      <ActivityHeatmap />
    </div>
  );
};
