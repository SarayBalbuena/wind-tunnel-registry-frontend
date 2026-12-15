import { Skeleton } from '@chakra-ui/react';
import { getClassNames } from '@services/utils/getClassNames';
import cardStyles from '../ReportsCard.module.css';
import styles from './ReportsCardSkeleton.module.css';

export const ReportsCardSkeleton = () => {
  const containerClasses = getClassNames({
    [cardStyles.reportsCard]: true,
  });

  return (
    <div className={containerClasses}>
      <Skeleton width="60%" className={styles.reportsCardSkeletonLabel} />
      <Skeleton width="80%" className={styles.reportsCardSkeletonDescription} />
      <div className={cardStyles.reportsCardValueContainer}>
        <Skeleton width="50px" className={styles.reportsCardSkeletonValue} />
        <Skeleton width="20px" className={styles.reportsCardSkeletonUnit} />
      </div>
    </div>
  );
};
