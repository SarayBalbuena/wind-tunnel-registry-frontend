import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useScrollHints } from '@hooks/useScrollHints/useScrollHints.ts';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { useTranslation } from 'react-i18next';
import { centerSelectedTab } from './DashboardTabs.helpers.ts';
import styles from './DashboardTabs.module.css';

const TABS = [
  { to: '/dashboard', labelKey: 'nav.summary' },
  { to: '/log', labelKey: 'nav.flightLog' },
  { to: '/stats', labelKey: 'nav.statistics' },
  { to: '/payments', labelKey: 'nav.payments' },
];

/** Section tabs shared by every signed-in page; the page renders in the outlet. */
export const DashboardTabs = () => {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const tabsRef = useRef<HTMLElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname changes which tab is selected
  useEffect(() => {
    const tabs = tabsRef.current;
    if (tabs) centerSelectedTab(tabs);
  }, [pathname]);

  const { canScrollStart, canScrollEnd } = useScrollHints(tabsRef);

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
          aria-label={t('nav.sections')}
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
              {t(tab.labelKey)}
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet />
    </div>
  );
};
