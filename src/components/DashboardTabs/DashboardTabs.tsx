import { NavLink, Outlet } from 'react-router-dom';
import { getClassNames } from '@services/utils/getClassNames.ts';
import styles from './DashboardTabs.module.css';

const TABS = [
  { to: '/dashboard', label: 'Summary' },
  { to: '/log', label: 'Flight log' },
  { to: '/stats', label: 'Statistics' },
  { to: '/payments', label: 'Payments' },
  { to: '/data', label: 'Data' },
];

/** Section tabs shared by every signed-in page; the page renders in the outlet. */
export const DashboardTabs = () => (
  <div className={styles.shell}>
    <nav className={styles.tabs} aria-label="Dashboard sections">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            getClassNames({ [styles.tab]: true, [styles.active]: isActive })
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>

    <Outlet />
  </div>
);
