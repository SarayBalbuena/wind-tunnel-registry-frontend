import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n/i18n.ts';
import {
  buildEntryGroups,
  formatEntryDate,
  getMonthLabel,
} from './Entries.helpers.ts';

describe('Entries helpers in another language', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('when the language is Spanish', () => {
    it('should format dates with the Spanish locale', async () => {
      await i18n.changeLanguage('es');

      expect(formatEntryDate('2026-03-01')).toBe('1 mar 2026');
      expect(getMonthLabel('2026-03-01')).toBe('marzo de 2026');
    });

    it('should translate the label of the longest-first group', async () => {
      await i18n.changeLanguage('es');

      const [group] = buildEntryGroups(
        [{ id: '1', type: 'SHARED', date: '2026-03-01', minutes: 30 }],
        'longest',
      );

      expect(group.label).toBe('Más largas primero');
    });
  });
});
