import { formatMonthTrend } from '@components/MonthlyChart/MonthlyChart.helpers.ts';
import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n/i18n.ts';
import { formatUnits, getPaymentSummary } from './PaymentStatus.helpers.ts';

describe('payments texts in another language', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('when the language is Catalan', () => {
    it('should pluralize sessions', async () => {
      await i18n.changeLanguage('ca');

      expect(formatUnits(1, 'SESSIONS')).toBe('1 sessió');
      expect(formatUnits(3, 'SESSIONS')).toBe('3 sessions');
    });

    it('should describe what is left to pay', async () => {
      await i18n.changeLanguage('ca');

      const base = {
        type: 'SHARED' as const,
        unit: 'SESSIONS' as const,
        flown: 4,
        covered: 1,
        packRemaining: 0,
        amountPaid: 0,
      };

      expect(
        getPaymentSummary({ ...base, uncovered: 3, amountOwed: 540 }).text,
      ).toBe('Deus 540');
      expect(
        getPaymentSummary({ ...base, uncovered: 0, amountOwed: 0 }).text,
      ).toBe('Tot pagat');
    });
  });

  describe('when the language is French', () => {
    it('should write the monthly trend in French', async () => {
      await i18n.changeLanguage('fr');

      expect(formatMonthTrend(45)).toBe('+45 min ce mois-ci');
      expect(formatMonthTrend(0)).toBe('Aucun vol ce mois-ci');
    });
  });
});
