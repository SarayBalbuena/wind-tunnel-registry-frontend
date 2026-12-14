export const SYNC_SETTINGS_FORM_ID = 'sync-settings-form';
export const MAX_SYNC_NAMES = 5;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 60;

/** "Saray, Saray Balbuena" -> ["Saray", "Saray Balbuena"] (tidy, no repeats). */
export const parseNames = (text: string): string[] => {
  const seen = new Set<string>();
  return text
    .split(',')
    .map((name) => name.replace(/\s+/g, ' ').trim())
    .filter((name) => {
      const key = name.toLowerCase();
      if (!name || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export const formatNames = (names: string[]) => names.join(', ');

/** Returns an error message, or true when the text is fine. */
export const validateNames = (text: string): string | true => {
  const names = parseNames(text);
  if (names.length > MAX_SYNC_NAMES) {
    return `Use at most ${MAX_SYNC_NAMES} names`;
  }
  if (names.some((name) => name.length < MIN_NAME_LENGTH)) {
    return `Each name needs at least ${MIN_NAME_LENGTH} characters`;
  }
  if (names.some((name) => name.length > MAX_NAME_LENGTH)) {
    return `Each name can have at most ${MAX_NAME_LENGTH} characters`;
  }
  return true;
};
