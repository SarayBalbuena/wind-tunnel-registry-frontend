import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { centerSelectedTab, getScrollHints } from './DashboardTabs.helpers.ts';
import styles from './DashboardTabs.module.css';

const TABS = [
  { to: '/dashboard', label: 'Summary' },
  { to: '/log', label: 'Flight log' },
  { to: '/stats', label: 'Statistics' },
  { to: '/payments', label: 'Payments' },
];

/** Section tabs shared by every signed-in page; the page renders in the outlet. */
export const DashboardTabs = () => {
  const { pathname } = useLocation();
  const tabsRef = useRef<HTMLElement>(null);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname changes which tab is selected
  useEffect(() => {
    const tabs = tabsRef.current;
    if (tabs) centerSelectedTab(tabs);
  }, [pathname]);

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;

    const update = () => {
      const hints = getScrollHints(tabs);
      setCanScrollStart(hints.canScrollStart);
      setCanScrollEnd(hints.canScrollEnd);
    };

    update();
    tabs.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      tabs.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className={styles.dashboardTabsShell}>
      <div
        className={getClassNames({
          [styles.dashboardTabsWrap]: true,
          [styles.dashboardTabsWrapStart]: canScrollStart,
          [styles.dashboardTabsWrapEnd]: canScrollEnd,
        })}
      >
        <nav
          ref={tabsRef}
          className={styles.dashboardTabsList}
          aria-label="Dashboard sections"
        >
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                getClassNames({
                  [styles.dashboardTabsTab]: true,
                  [styles.dashboardTabsTabActive]: isActive,
                })
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet />
    </div>
  );
};
