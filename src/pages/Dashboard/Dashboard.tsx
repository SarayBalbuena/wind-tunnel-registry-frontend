import { ActivityHeatmap } from '@components/ActivityHeatmap/ActivityHeatmap';
import { PaymentStatus } from '@components/PaymentStatus/PaymentStatus';
import { PendingSessions } from '@components/PendingSessions/PendingSessions';
import { Reports } from '@components/Reports/Reports';
import styles from './Dashboard.module.css';

/** Summary: totals, what is unpaid and a year of activity. The rest has its own tab. */
export const Dashboard = () => {
  return (
    <div className={styles.dashboardSummary} data-testid="dashboard-page">
      <Reports />
      <PendingSessions />
      <PaymentStatus hideWhenUnavailable />
      <ActivityHeatmap />
    </div>
  );
};
