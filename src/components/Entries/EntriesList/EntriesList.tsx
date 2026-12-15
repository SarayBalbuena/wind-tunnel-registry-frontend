import styles from './EntriesList.module.css';
import { type EntriesListProps } from './EntriesList.types.ts';

export const EntriesList = ({ toolbar, children }: EntriesListProps) => {
  return (
    <div className={styles.entriesListContainer}>
      <div className={styles.entriesListHeader}>
        <div className={styles.entriesListTitleRow}>
          <h2 className={styles.entriesListTitle}>Flight Log</h2>
        </div>
        {toolbar}
      </div>
      <div className={styles.entriesListGroups}>{children}</div>
    </div>
  );
};
