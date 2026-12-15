import React from 'react';
import { type ReportsCardProps } from '@components/Reports/ReportsCard/ReportsCard.types.ts';
import { getClassNames } from '@services/utils/getClassNames';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import styles from './ReportsCard.module.css';

export const ReportsCard = ({
  type = 'total',
  timeParts,
  trend,
}: ReportsCardProps) => {
  const { t } = useTranslation();

  const containerClasses = getClassNames({
    [styles.reportsCard]: true,
    [getVariantClass(styles, 'reportsCard', type)]: true,
  });

  return (
    <div className={containerClasses} data-testid={`reports-card-${type}`}>
      <div className={styles.reportsCardLabel}>
        {t(`reports.cards.${type}.label`)}
      </div>
      <div className={styles.reportsCardDescription}>
        {t(`reports.cards.${type}.description`)}
      </div>

      <div className={styles.reportsCardValueContainer}>
        {timeParts.map((part) => (
          <React.Fragment key={part.value}>
            <span className={styles.reportsCardValueNum}>{part.value}</span>
            <span className={styles.reportsCardUnit}>{part.unit}</span>
          </React.Fragment>
        ))}
      </div>

      {trend && <div className={styles.reportsCardTrend}>{trend}</div>}
    </div>
  );
};
