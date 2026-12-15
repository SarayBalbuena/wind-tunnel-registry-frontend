import { downloadCsvTemplate } from '@components/DataTransfer/DataTransfer.helpers.ts';
import { useEntriesCsv } from '@hooks/useEntriesCsv/useEntriesCsv.tsx';
import styles from './DataTransfer.module.css';

export const DataTransfer = () => {
  const csv = useEntriesCsv();

  return (
    <div className={styles.dataTransferPage}>
      <div className={styles.dataTransferHeader}>
        <h2 className={styles.dataTransferTitle}>Import and export</h2>
        <p className={styles.dataTransferLead}>
          Bring your flights in from a spreadsheet, or take them out to one.
        </p>
      </div>

      <section className={styles.dataTransferStep}>
        <span className={styles.dataTransferNumber} aria-hidden="true">
          1
        </span>
        <div className={styles.dataTransferBody}>
          <h3 className={styles.dataTransferStepTitle}>
            Download the template
          </h3>
          <p className={styles.dataTransferText}>
            A CSV with the header row and two example flights. Open it in Excel,
            Numbers or Google Sheets.
          </p>
          <div>
            <button
              type="button"
              className={styles.dataTransferButton}
              onClick={downloadCsvTemplate}
            >
              Download template
            </button>
          </div>
        </div>
      </section>

      <section className={styles.dataTransferStep}>
        <span className={styles.dataTransferNumber} aria-hidden="true">
          2
        </span>
        <div className={styles.dataTransferBody}>
          <h3 className={styles.dataTransferStepTitle}>Fill in your flights</h3>
          <p className={styles.dataTransferText}>
            One row per flight. Keep the first row as it is and delete the two
            examples.
          </p>

          <div className={styles.dataTransferTableWrap}>
            <table className={styles.dataTransferTable}>
              <caption className={styles.dataTransferSrOnly}>
                Template columns with an example
              </caption>
              <thead>
                <tr>
                  <th scope="col">date</th>
                  <th scope="col">type</th>
                  <th scope="col">minutes</th>
                  <th scope="col">note</th>
                </tr>
                <tr className={styles.dataTransferRequired}>
                  <td>Required</td>
                  <td>Optional</td>
                  <td>Required</td>
                  <td>Optional</td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2026-03-09</td>
                  <td>INDIVIDUAL</td>
                  <td>20</td>
                  <td>First session</td>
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
              <strong>date</strong>: <code>2026-03-09</code>, or day first as{' '}
              <code>09/03/26</code>. A date without a year is skipped.
            </li>
            <li>
              <strong>type</strong>: <code>INDIVIDUAL</code> (1-on-1) or{' '}
              <code>SHARED</code> (group). If it is empty you choose one for
              those rows.
            </li>
            <li>
              <strong>minutes</strong>: flight time in minutes, up to 1440.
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
            Upload it and check the preview
          </h3>
          <p className={styles.dataTransferText}>
            Before anything is saved you see how many flights will be added and
            which rows are skipped. Flights already in your log are skipped, so
            uploading the same file twice is safe.
          </p>
          <div>
            <button
              type="button"
              className={styles.dataTransferPrimary}
              disabled={!csv.canImport}
              onClick={csv.chooseFile}
            >
              Choose CSV file
            </button>
          </div>
        </div>
      </section>

      <section className={styles.dataTransferExportBox}>
        <div>
          <h3 className={styles.dataTransferStepTitle}>Export</h3>
          <p className={styles.dataTransferText}>
            Your whole log as a CSV, in the same format as the template.
          </p>
        </div>
        <button
          type="button"
          className={styles.dataTransferButton}
          disabled={!csv.canExport}
          onClick={csv.exportCsv}
        >
          Export CSV
        </button>
      </section>

      {csv.host}
    </div>
  );
};
