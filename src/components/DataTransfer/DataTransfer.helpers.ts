import { downloadCsv } from '@components/Entries/EntriesCsvActions/EntriesCsvActions.helpers.ts';
import { CSV_TEMPLATE } from '@services/entriesService/entries.csv.ts';

export const downloadCsvTemplate = () =>
  downloadCsv(CSV_TEMPLATE, 'wind-tunnel-template.csv');
