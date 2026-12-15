import { getClassNames } from '@services/utils/getClassNames.ts';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import styles from './HomePreview.module.css';
import { type PreviewCard, type PreviewEntry } from './HomePreview.types.ts';

const PREVIEW_CARDS: PreviewCard[] = [
  { type: 'total', labelKey: 'home.preview.total', hours: 14, minutes: 25 },
  {
    type: 'individual',
    labelKey: 'home.preview.individual',
    hours: 9,
    minutes: 10,
  },
  { type: 'shared', labelKey: 'home.preview.shared', hours: 5, minutes: 15 },
];

// Bar heights live in the CSS module (nth-child) to avoid inline styles
const PREVIEW_BARS: { id: string; type: 'individual' | 'shared' }[] = [
  { id: 'jan', type: 'individual' },
  { id: 'feb', type: 'shared' },
  { id: 'mar', type: 'individual' },
  { id: 'apr', type: 'individual' },
  { id: 'may', type: 'shared' },
  { id: 'jun', type: 'individual' },
  { id: 'jul', type: 'individual' },
  { id: 'aug', type: 'shared' },
];

const PREVIEW_ENTRIES: PreviewEntry[] = [
  {
    type: 'individual',
    labelKey: 'home.preview.entryIndividual',
    duration: '1 h 30 min',
  },
  { type: 'shared', labelKey: 'home.preview.entryShared', duration: '45 min' },
];

/** Decorative sample of the dashboard. Uses fake data, hidden from assistive tech. */
export const HomePreview = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.homePreviewStage} aria-hidden="true">
      <div className={styles.homePreview}>
        <div className={styles.homePreviewWindowBar}>
          <i />
          <i />
          <i />
          <span>{t('home.preview.dashboard')}</span>
        </div>

        <div className={styles.homePreviewCards}>
          {PREVIEW_CARDS.map((card) => (
            <div
              key={card.type}
              className={getClassNames({
                [styles.homePreviewCard]: true,
                [getVariantClass(styles, 'homePreview', card.type)]: true,
              })}
            >
              <small>{t(card.labelKey)}</small>
              <b>
                {card.hours}
                <i>h</i>
                {card.minutes}
                <i>min</i>
              </b>
            </div>
          ))}
        </div>

        <div className={styles.homePreviewBars}>
          {PREVIEW_BARS.map((bar) => (
            <span
              key={bar.id}
              className={getVariantClass(styles, 'homePreview', bar.type)}
            />
          ))}
        </div>

        <div className={styles.homePreviewEntries}>
          {PREVIEW_ENTRIES.map((entry) => (
            <div
              key={entry.labelKey}
              className={getClassNames({
                [styles.homePreviewEntry]: true,
                [getVariantClass(styles, 'homePreview', entry.type)]: true,
              })}
            >
              <span>{t(entry.labelKey)}</span>
              <b>{entry.duration}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
