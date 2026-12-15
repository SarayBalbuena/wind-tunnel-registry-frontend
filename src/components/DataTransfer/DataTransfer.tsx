import { downloadCsvTemplate } from '@components/DataTransfer/DataTransfer.helpers.ts';
import { useEntriesCsv } from '@hooks/useEntriesCsv/useEntriesCsv.tsx';
import { Trans, useTranslation } from 'react-i18next';
import styles from './DataTransfer.module.css';

export const DataTransfer = () => {
  const { t } = useTranslation();
  const csv = useEntriesCsv();

  return (
    <div className={styles.dataTransferPage}>
      <div className={styles.dataTransferHeader}>
        <h2 className={styles.dataTransferTitle}>{t('data.title')}</h2>
        <p className={styles.dataTransferLead}>{t('data.lead')}</p>
      </div>

      <section className={styles.dataTransferStep}>
        <span className={styles.dataTransferNumber} aria-hidden="true">
          1
        </span>
        <div className={styles.dataTransferBody}>
          <h3 className={styles.dataTransferStepTitle}>
            {t('data.step1.title')}
          </h3>
          <p className={styles.dataTransferText}>{t('data.step1.text')}</p>
          <div>
            <button
              type="button"
              className={styles.dataTransferButton}
              onClick={downloadCsvTemplate}
            >
              {t('data.step1.button')}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.dataTransferStep}>
        <span className={styles.dataTransferNumber} aria-hidden="true">
          2
        </span>
        <div className={styles.dataTransferBody}>
          <h3 className={styles.dataTransferStepTitle}>
            {t('data.step2.title')}
          </h3>
          <p className={styles.dataTransferText}>{t('data.step2.text')}</p>

          <div className={styles.dataTransferTableWrap}>
            <table className={styles.dataTransferTable}>
              <caption className={styles.dataTransferSrOnly}>
                {t('data.step2.caption')}
              </caption>
              <thead>
                <tr>
                  <th scope="col">date</th>
                  <th scope="col">type</th>
                  <th scope="col">minutes</th>
                  <th scope="col">note</th>
                </tr>
                <tr className={styles.dataTransferRequired}>
                  <td>{t('data.required')}</td>
                  <td>{t('data.optional')}</td>
                  <td>{t('data.required')}</td>
                  <td>{t('data.optional')}</td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2026-03-09</td>
                  <td>INDIVIDUAL</td>
                  <td>20</td>
                  <td>{t('data.exampleNote')}</td>
                </tr>
                <tr>
                  <td>2026-03-10</td>
                  <td>SHARED</td>
                  <td>15</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>

          <ul className={styles.dataTransferRules}>
            <li>
              <Trans
                i18nKey="data.rules.date"
                components={{ strong: <strong />, code: <code /> }}
              />
            </li>
            <li>
              <Trans
                i18nKey="data.rules.type"
                components={{ strong: <strong />, code: <code /> }}
              />
            </li>
            <li>
              <Trans
                i18nKey="data.rules.minutes"
                components={{ strong: <strong /> }}
              />
            </li>
          </ul>
        </div>
      </section>

      <section className={styles.dataTransferStep}>
        <span className={styles.dataTransferNumber} aria-hidden="true">
          3
        </span>
        <div className={styles.dataTransferBody}>
          <h3 className={styles.dataTransferStepTitle}>
            {t('data.step3.title')}
          </h3>
          <p className={styles.dataTransferText}>{t('data.step3.text')}</p>
          <div>
            <button
              type="button"
              className={styles.dataTransferPrimary}
              disabled={!csv.canImport}
              onClick={csv.chooseFile}
            >
              {t('data.step3.button')}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.dataTransferExportBox}>
        <div>
          <h3 className={styles.dataTransferStepTitle}>
            {t('data.export.title')}
          </h3>
          <p className={styles.dataTransferText}>{t('data.export.text')}</p>
        </div>
        <button
          type="button"
          className={styles.dataTransferButton}
          disabled={!csv.canExport}
          onClick={csv.exportCsv}
        >
          {t('data.export.button')}
        </button>
      </section>

      {csv.host}
    </div>
  );
};
