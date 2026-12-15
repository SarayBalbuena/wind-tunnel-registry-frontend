import { Link } from 'react-router-dom';
import {
  formatEntryDate,
  formatMinutes,
} from '@components/Entries/Entries.helpers.ts';
import { getLocalDateISO } from '@components/Entries/EntryFormDialog/EntryFormDialog.helpers.ts';
import { useDashboardData } from '@hooks/useDashboard/useDashboard.ts';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import { buildHeatmap, type HeatmapLevel } from './ActivityHeatmap.helpers.ts';
import styles from './ActivityHeatmap.module.css';

const LEVELS: HeatmapLevel[] = [0, 1, 2, 3, 4];
// Rows run Sunday to Saturday; only some days get a label, like GitHub
const WEEKDAY_LABELS = [
  { day: 'sun', labelKey: '' },
  { day: 'mon', labelKey: 'heatmap.weekdays.mon' },
  { day: 'tue', labelKey: '' },
  { day: 'wed', labelKey: 'heatmap.weekdays.wed' },
  { day: 'thu', labelKey: '' },
  { day: 'fri', labelKey: 'heatmap.weekdays.fri' },
  { day: 'sat', labelKey: '' },
];

/** GitHub-style year of flying: one square per day, darker the more minutes. */
export const ActivityHeatmap = () => {
  const { t } = useTranslation();

  const { allEntries, allEntriesError } = useDashboardData();

  if (allEntriesError || !allEntries) return null;

  const heatmap = buildHeatmap(allEntries, getLocalDateISO());
  const summary = t('heatmap.summary', { count: heatmap.flights });

  return (
    <section
      className={styles.activityHeatmapCard}
      aria-labelledby="activity-title"
      data-testid="activity-heatmap"
    >
      <div className={styles.activityHeatmapHeader}>
        <h2 id="activity-title" className={styles.activityHeatmapTitle}>
          {summary}
        </h2>
        <span className={styles.activityHeatmapHeaderRight}>
          {heatmap.totalMinutes > 0 && (
            <span className={styles.activityHeatmapTotal}>
              {formatMinutes(heatmap.totalMinutes)}
            </span>
          )}
          <Link to="/log" className={styles.activityHeatmapLink}>
            {t('heatmap.viewLog')}
          </Link>
        </span>
      </div>

      <div
        className={styles.activityHeatmapScroller}
        ref={(element) => {
          // Start at the most recent weeks on narrow screens
          if (element) element.scrollLeft = element.scrollWidth;
        }}
      >
        <div className={styles.activityHeatmapGraph}>
          <div className={styles.activityHeatmapMonths} aria-hidden="true">
            {heatmap.months.map((month) => (
              <span
                key={month.column}
                className={styles.activityHeatmapMonthLabel}
                style={{ gridColumn: month.column }}
              >
                {month.label}
              </span>
            ))}
          </div>

          <div className={styles.activityHeatmapWeekdays} aria-hidden="true">
            {WEEKDAY_LABELS.map(({ day, labelKey }) => (
              <span key={day}>{labelKey && t(labelKey)}</span>
            ))}
          </div>

          <div
            className={styles.activityHeatmapGrid}
            role="img"
            aria-label={t('heatmap.activity', { summary })}
          >
            {heatmap.weeks.map((week) =>
              week.map((day, index) => {
                if (!day) {
                  return (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: days still to come have no date
                      key={`future-${index}`}
                      className={styles.activityHeatmapCell}
                    />
                  );
                }

                const className = getClassNames({
                  [styles.activityHeatmapCell]: true,
                  [getVariantClass(
                    styles,
                    'activityHeatmap',
                    `level${day.level}`,
                  )]: true,
                });

                // Only days with flights are links, so keyboard users skip the empty ones
                return day.minutes > 0 ? (
                  <Link
                    key={day.date}
                    to={`/log?date=${day.date}`}
                    className={`${className} ${styles.activityHeatmapCellLink}`}
                    title={t('heatmap.onDay', {
                      time: formatMinutes(day.minutes),
                      date: formatEntryDate(day.date),
                    })}
                    aria-label={t('heatmap.openInLog', {
                      time: formatMinutes(day.minutes),
                      date: formatEntryDate(day.date),
                    })}
                  />
                ) : (
                  <span
                    key={day.date}
                    className={className}
                    title={t('heatmap.noFlightsOn', {
                      date: formatEntryDate(day.date),
                    })}
                  />
                );
              }),
            )}
          </div>
        </div>
      </div>

      <div className={styles.activityHeatmapLegend} aria-hidden="true">
        <span>{t('heatmap.less')}</span>
        {LEVELS.map((level) => (
          <span
            key={level}
            className={getClassNames({
              [styles.activityHeatmapCell]: true,
              [getVariantClass(styles, 'activityHeatmap', `level${level}`)]:
                true,
            })}
          />
        ))}
        <span>{t('heatmap.more')}</span>
      </div>
    </section>
  );
};
