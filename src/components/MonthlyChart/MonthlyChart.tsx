import { Skeleton } from '@chakra-ui/react';
import { formatMinutes } from '@components/Entries/Entries.helpers.ts';
import { useDashboardData } from '@hooks/useDashboard/useDashboard.ts';
import { useTranslation } from 'react-i18next';
import { buildMonthlySeries, getAxisMaxHours } from './MonthlyChart.helpers.ts';
import styles from './MonthlyChart.module.css';

const BAR_VIEWBOX = 100;

export const MonthlyChart = () => {
  const { t } = useTranslation();

  const { allEntries, allEntriesError } = useDashboardData();

  if (allEntriesError) return null;

  if (!allEntries) {
    return (
      <div className={styles.monthlyChart} data-testid="monthly-chart-loading">
        <Skeleton height="20px" width="160px" />
        <Skeleton height="180px" />
      </div>
    );
  }

  const series = buildMonthlySeries(allEntries, new Date());
  const hasFlights = series.some((point) => point.total > 0);
  const axisMaxHours = getAxisMaxHours(series);
  const axisMaxMinutes = axisMaxHours * 60;
  const ticks = [axisMaxHours, axisMaxHours / 2, 0];

  return (
    <section
      className={styles.monthlyChart}
      aria-labelledby="monthly-chart-title"
      data-testid="monthly-chart"
    >
      <div className={styles.monthlyChartHeader}>
        <h2 id="monthly-chart-title" className={styles.monthlyChartTitle}>
          {t('chart.title')}
        </h2>
        <ul
          className={styles.monthlyChartLegend}
          aria-label={t('chart.legend')}
        >
          <li className={styles.monthlyChartLegendIndividual}>
            {t('entries.type.individual')}
          </li>
          <li className={styles.monthlyChartLegendShared}>
            {t('entries.type.shared')}
          </li>
        </ul>
      </div>

      {!hasFlights ? (
        <p className={styles.monthlyChartEmpty}>{t('chart.empty')}</p>
      ) : (
        <div className={styles.monthlyChartPlot}>
          <div className={styles.monthlyChartYAxis} aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick}>{tick} h</span>
            ))}
          </div>

          <div className={styles.monthlyChartColumnsArea}>
            <div className={styles.monthlyChartGrid} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <ul
              className={styles.monthlyChartColumns}
              aria-label={t('chart.columns')}
            >
              {series.map((point) => {
                const individualHeight =
                  (point.individual / axisMaxMinutes) * BAR_VIEWBOX;
                const sharedHeight =
                  (point.shared / axisMaxMinutes) * BAR_VIEWBOX;

                return (
                  <li key={point.key} className={styles.monthlyChartColumn}>
                    <div
                      className={styles.monthlyChartBarArea}
                      role="img"
                      aria-label={t('chart.pointAria', {
                        month: point.fullLabel,
                        total: formatMinutes(point.total),
                        individual: formatMinutes(point.individual),
                        shared: formatMinutes(point.shared),
                      })}
                    >
                      <svg
                        className={styles.monthlyChartBar}
                        viewBox={`0 0 ${BAR_VIEWBOX} ${BAR_VIEWBOX}`}
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <rect
                          className={styles.monthlyChartShared}
                          x="0"
                          y={BAR_VIEWBOX - individualHeight - sharedHeight}
                          width={BAR_VIEWBOX}
                          height={sharedHeight}
                        />
                        <rect
                          className={styles.monthlyChartIndividual}
                          x="0"
                          y={BAR_VIEWBOX - individualHeight}
                          width={BAR_VIEWBOX}
                          height={individualHeight}
                        />
                      </svg>

                      <div
                        className={styles.monthlyChartTooltip}
                        aria-hidden="true"
                      >
                        <b>{point.fullLabel}</b>
                        <span>
                          {t('chart.total', {
                            time: formatMinutes(point.total),
                          })}
                        </span>
                        <span>
                          {t('chart.individual', {
                            time: formatMinutes(point.individual),
                          })}
                        </span>
                        <span>
                          {t('chart.shared', {
                            time: formatMinutes(point.shared),
                          })}
                        </span>
                      </div>
                    </div>

                    <span
                      className={styles.monthlyChartLabel}
                      aria-hidden="true"
                    >
                      {point.label}
                      {point.year && (
                        <small className={styles.monthlyChartYear}>
                          {point.year}
                        </small>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
