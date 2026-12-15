export const SUPPORTED_LANGUAGES = ['en', 'es', 'ca', 'fr'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

// TODO(backend): persist the language in the user profile once the API supports it.
export const LANGUAGE_STORAGE_KEY = 'language';

/** BCP 47 locale for dates; English keeps the US format the app always used. */
export const getDateLocale = (language: string) =>
  language === 'en' ? 'en-US' : language;

export const isSupportedLanguage = (value: unknown): value is Language =>
  SUPPORTED_LANGUAGES.some((language) => language === value);

/**
 * Initial language: saved choice (localStorage), then browser language, then English.
 */
export const detectLanguage = (): Language => {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch {
    // localStorage can be unavailable (privacy mode); fall through.
  }

  const browser = navigator.language.split('-')[0];
  return isSupportedLanguage(browser) ? browser : DEFAULT_LANGUAGE;
};

export const saveLanguage = (language: Language) => {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore: the choice just won't survive a reload.
  }
};
