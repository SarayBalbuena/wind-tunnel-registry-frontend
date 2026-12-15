import styles from './EntriesMonth.module.css';
import { type EntriesMonthProps } from './EntriesMonth.types.ts';

export const EntriesMonth = ({
  label,
  summary,
  children,
}: EntriesMonthProps) => (
  <section className={styles.entriesMonth} aria-label={label}>
    <div className={styles.entriesMonthHeader}>
      <h3 className={styles.entriesMonthLabel}>{label}</h3>
      <span className={styles.entriesMonthSummary}>{summary}</span>
    </div>
    <div className={styles.entriesMonthGrid}>{children}</div>
  </section>
);
