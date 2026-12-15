import { Icon } from '@chakra-ui/react';
import { getClassNames } from '@services/utils/getClassNames.ts';
import { getVariantClass } from '@services/utils/getVariantClass.ts';
import { useTranslation } from 'react-i18next';
import { LuClock, LuPencil, LuPlus } from 'react-icons/lu';
import styles from './HomeFeatures.module.css';
import { type Feature, type Step } from './HomeFeatures.types.ts';

const FEATURES: Feature[] = [
  {
    id: 'log',
    icon: LuPlus,
    type: 'individual',
  },
  {
    id: 'totals',
    icon: LuClock,
    type: 'total',
  },
  {
    id: 'fix',
    icon: LuPencil,
    type: 'shared',
  },
];

const STEPS: Step[] = [{ id: 'signIn' }, { id: 'addFlight' }, { id: 'watch' }];

export const HomeFeatures = () => {
  const { t } = useTranslation();

  return (
    <>
      <section
        className={styles.homeFeaturesSection}
        aria-labelledby="home-features-title"
      >
        <h2 id="home-features-title" className={styles.homeFeaturesTitle}>
          {t('home.features.title')}
        </h2>
        <p className={styles.homeFeaturesSubtitle}>
          {t('home.features.subtitle')}
        </p>
        <div className={styles.homeFeaturesTiles}>
          {FEATURES.map((feature) => (
            <div
              key={feature.id}
              className={getClassNames({
                [styles.homeFeaturesTile]: true,
                [getVariantClass(styles, 'homeFeatures', feature.type)]: true,
              })}
            >
              <div className={styles.homeFeaturesIconChip}>
                <Icon as={feature.icon} boxSize="5" />
              </div>
              <h3 className={styles.homeFeaturesTileTitle}>
                {t(`home.features.${feature.id}.title`)}
              </h3>
              <p className={styles.homeFeaturesTileText}>
                {t(`home.features.${feature.id}.description`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        className={styles.homeFeaturesSection}
        aria-labelledby="home-steps-title"
      >
        <h2 id="home-steps-title" className={styles.homeFeaturesTitle}>
          {t('home.steps.title')}
        </h2>
        <p className={styles.homeFeaturesSubtitle}>
          {t('home.steps.subtitle')}
        </p>
        <ol className={styles.homeFeaturesSteps}>
          {STEPS.map((step) => (
            <li key={step.id} className={styles.homeFeaturesStep}>
              <div>
                <b>{t(`home.steps.${step.id}.title`)}</b>
                <span>{t(`home.steps.${step.id}.description`)}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
};
