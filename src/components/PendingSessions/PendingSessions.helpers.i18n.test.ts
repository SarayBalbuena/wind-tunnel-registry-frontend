import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '@/i18n/i18n.ts';
import {
  describeSchedule,
  describeSlot,
  describeSync,
} from './PendingSessions.helpers.ts';

const baseResult = {
  from: '2026-10-29',
  to: '2026-10-29',
  dryRun: false,
  daysScanned: 1,
  imported: 0,
  pending: 0,
  skipped: 0,
  alreadyLogged: 0,
  failedDays: [],
};

describe('PendingSessions helpers in another language', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('when the language is Spanish', () => {
    it('should describe what a sync did with plurals', async () => {
      await i18n.changeLanguage('es');

      expect(describeSync({ ...baseResult, imported: 1, pending: 2 })).toBe(
        '1 vuelo añadido · 2 por confirmar',
      );
      expect(describeSync(baseResult)).toBe('Todo está al día');
    });

    it('should join the weekdays with the Spanish conjunction', async () => {
      await i18n.changeLanguage('es');

      expect(describeSchedule([2, 4], false)).toBe(
        'Solo se leen los martes y los jueves. Nada se sincroniza solo: pulsa Sincronizar ahora después de volar.',
      );
    });

    it('should translate the slot type and reason', async () => {
      await i18n.changeLanguage('es');

      expect(
        describeSlot({
          id: '1',
          date: '2026-10-29',
          time: '18:30',
          type: 'SHARED',
          minutes: 5,
          reason: 'SHARED',
        }),
      ).toBe('Grupo · 5 min · Sesión compartida');
    });
  });
});
