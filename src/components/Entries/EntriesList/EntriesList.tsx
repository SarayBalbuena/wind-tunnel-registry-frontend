import { useTranslation } from 'react-i18next';
import styles from './EntriesList.module.css';
import { type EntriesListProps } from './EntriesList.types.ts';

export const EntriesList = ({ toolbar, children }: EntriesListProps) => {
  const { t } = useTranslation();

  return (
    <div className={styles.entriesListContainer}>
      <div className={styles.entriesListHeader}>
        <div className={styles.entriesListTitleRow}>
          <h2 className={styles.entriesListTitle}>{t('entries.title')}</h2>
        </div>
        {toolbar}
      </div>
      <div className={styles.entriesListGroups}>{children}</div>
    </div>
  );
};
