import { afterEach, describe, expect, it, vi } from 'vitest';
import ca from '@/locales/ca.json';
import en from '@/locales/en.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import {
  detectLanguage,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from './i18n.helpers.ts';
import { changeLanguage, i18n } from './i18n.ts';

describe('i18n', () => {
  afterEach(async () => {
    localStorage.clear();
    vi.restoreAllMocks();
    await i18n.changeLanguage('en');
  });

  describe('when detecting the initial language', () => {
    it('should use the language saved in localStorage', () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');
      expect(detectLanguage()).toBe('fr');
    });

    it('should ignore an unsupported saved language', () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
      expect(detectLanguage()).toBe('en');
    });

    it('should fall back to the browser language', () => {
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');
      expect(detectLanguage()).toBe('es');
    });

    it('should fall back to English for an unsupported browser language', () => {
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');
      expect(detectLanguage()).toBe('en');
    });
  });

  describe('when changing the language', () => {
    it('should translate, persist it and update the html lang', async () => {
      await changeLanguage('ca');

      expect(i18n.t('language.label')).toBe('Idioma');
      expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ca');
      expect(document.documentElement.lang).toBe('ca');
    });
  });

  describe('when comparing translation files', () => {
    it('should have the same keys in every language', () => {
      const keys = (obj: object): string[] =>
        Object.entries(obj).flatMap(([key, value]) =>
          typeof value === 'object' && value !== null
            ? keys(value).map((child) => `${key}.${child}`)
            : [key],
        );
      const reference = keys(en);

      for (const file of [es, ca, fr]) {
        expect(keys(file)).toEqual(reference);
      }
      expect(SUPPORTED_LANGUAGES).toHaveLength(4);
    });
  });
});
