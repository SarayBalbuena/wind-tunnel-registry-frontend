import { getEntryFormRules } from '@components/Entries/EntryFormDialog/EntryFormDialog.helpers.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectLanguage, LANGUAGE_STORAGE_KEY } from './i18n.helpers.ts';
import { changeLanguage, i18n } from './i18n.ts';

const makeStorageThrow = () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('storage blocked');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('storage blocked');
  });
};

describe('language selection coverage', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.resetModules();
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  describe('when the app loads with a saved language (AC-04)', () => {
    it('should start in Catalan and set <html lang>', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ca');
      vi.resetModules();

      const fresh = await import('./i18n.ts');

      expect(fresh.i18n.language).toBe('ca');
      expect(document.documentElement.lang).toBe('ca');
    });
  });

  describe('when the saved language is not supported (AC-06)', () => {
    it.each([
      ['fr-FR', 'fr'],
      ['ca-ES', 'ca'],
      ['es-MX', 'es'],
      ['en-GB', 'en'],
    ])(
      'should fall back to the browser language %s -> %s',
      (browser, expected) => {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
        vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser);

        expect(detectLanguage()).toBe(expected);
      },
    );

    it('should use English when the browser language is not supported either', () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');

      expect(detectLanguage()).toBe('en');
    });
  });

  describe('when localStorage throws (AC-08)', () => {
    it('should still detect a language on load', () => {
      makeStorageThrow();
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');

      expect(() => detectLanguage()).not.toThrow();
      expect(detectLanguage()).toBe('es');
    });

    it('should change the language for the session without an error', async () => {
      makeStorageThrow();

      await expect(changeLanguage('fr')).resolves.toBeUndefined();

      expect(i18n.language).toBe('fr');
      expect(document.documentElement.lang).toBe('fr');
    });
  });

  describe('when counting flights in Catalan (AC-13)', () => {
    it('should use the singular for 1 and the plural for 2', async () => {
      await changeLanguage('ca');

      expect(i18n.t('entries.flightCount', { count: 1 })).toBe('1 vol');
      expect(i18n.t('entries.flightCount', { count: 2 })).toBe('2 vols');
    });
  });

  describe('when validating the entry form in Spanish (AC-14)', () => {
    it('should translate the minimum minutes message', async () => {
      await changeLanguage('es');

      expect(getEntryFormRules(i18n.t).minutes.min.message).toBe(
        'Los minutos deben ser mayores que 0',
      );
    });
  });
});
