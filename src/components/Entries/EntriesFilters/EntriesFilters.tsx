import { SORT_OPTIONS } from '@components/Entries/Entries.helpers.ts';
import { ENTRIES_SEARCH_ID } from '@hooks/useDashboardShortcuts/useDashboardShortcuts.ts';
import { type EntriesSort } from '@hooks/useEntriesFilters/useEntriesFilters.ts';
import { type EntryTypeFilter } from '@services/entriesService/entries.service.types.ts';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { useTranslation } from 'react-i18next';
import { LuSearch, LuX } from 'react-icons/lu';
import styles from './EntriesFilters.module.css';
import { type EntriesFiltersProps } from './EntriesFilters.types.ts';

const TYPE_OPTIONS: { value: EntryTypeFilter; labelKey: string }[] = [
  { value: 'ALL', labelKey: 'entries.filters.all' },
  { value: 'INDIVIDUAL', labelKey: 'entries.type.individual' },
  { value: 'SHARED', labelKey: 'entries.type.shared' },
];

export const EntriesFilters = ({
  typeFilter,
  dateFilter,
  search,
  sort,
  unpaidOnly,
  hasActiveFilters,
  onTypeChange,
  onDateChange,
  onSearchChange,
  onUnpaidChange,
  onSortChange,
  onClear,
}: EntriesFiltersProps) => {
  const { t } = useTranslation();

  return (
    <div className={styles.entriesFilters}>
      <fieldset
        className={styles.entriesFiltersSegment}
        aria-label={t('entries.filters.byType')}
      >
        {TYPE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={typeFilter === option.value}
            className={getClassNames({
              [styles.entriesFiltersSegmentButton]: true,
              [styles.entriesFiltersIndividual]: option.value === 'INDIVIDUAL',
              [styles.entriesFiltersShared]: option.value === 'SHARED',
            })}
            onClick={() => onTypeChange(option.value)}
          >
            {t(option.labelKey)}
          </button>
        ))}
      </fieldset>

      <button
        type="button"
        aria-pressed={unpaidOnly}
        className={styles.entriesFiltersUnpaidToggle}
        onClick={() => onUnpaidChange(!unpaidOnly)}
      >
        {t('entries.filters.unpaidOnly')}
      </button>

      <div className={styles.dateField}>
        <input
          type="date"
          className={styles.entriesFiltersInput}
          value={dateFilter}
          aria-label={t('entries.filters.byDate')}
          onChange={(event) => onDateChange(event.target.value)}
        />
      </div>

      <label className={styles.entriesFiltersSearch}>
        <LuSearch aria-hidden="true" />
        <input
          type="search"
          className={getClassNames({
            [styles.entriesFiltersInput]: true,
            [styles.entriesFiltersSearchInput]: true,
          })}
          id={ENTRIES_SEARCH_ID}
          aria-keyshortcuts="/"
          value={search}
          placeholder={t('entries.filters.searchNotes')}
          aria-label={t('entries.filters.searchNotes')}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        <kbd className={styles.entriesFiltersShortcut}>/</kbd>
      </label>

      <select
        className={styles.entriesFiltersSelect}
        value={sort}
        aria-label={t('entries.sort.label')}
        onChange={(event) => onSortChange(event.target.value as EntriesSort)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          className={styles.entriesFiltersClear}
          onClick={onClear}
        >
          <LuX aria-hidden="true" />
          {t('entries.filters.clear')}
        </button>
      )}
    </div>
  );
};
