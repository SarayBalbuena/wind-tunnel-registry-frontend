import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n/i18n.ts';
import { parseEntriesCsv } from './entries.csv.ts';

describe('CSV import messages in another language', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('when the language is Spanish', () => {
    it('should report an empty file in Spanish', async () => {
      await i18n.changeLanguage('es');

      expect(parseEntriesCsv('').fatalError).toBe('El archivo está vacío.');
    });

    it('should report row problems in Spanish', async () => {
      await i18n.changeLanguage('es');

      const { errors } = parseEntriesCsv('date,minutes\n2026-03-09,abc\n');

      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('deben ser un número entero de 1 a');
    });
  });
});
