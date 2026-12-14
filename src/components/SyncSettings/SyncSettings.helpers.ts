import { type ScheduleName } from '@services/syncService/sync.service.types.ts';

export const SYNC_SETTINGS_FORM_ID = 'sync-settings-form';

/** As many aliases as the backend keeps. */
export const MAX_ALIASES = 3;

/** Letters, spaces, hyphens and apostrophes, like the backend accepts. */
export const NAME_PATTERN = /^$|^[\p{L}][\p{L} '’-]*$/u;

/** Nicknames may also carry numbers and dots ("Alex R.", "Alex2"). */
const ALIAS_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} .'’-]*$/u;

/** Why an alias cannot be added, or null when it can. */
export const aliasError = (alias: string, aliases: string[]) => {
  const tidy = alias.replace(/\s+/g, ' ').trim();
  if (tidy.length < 2 || tidy.length > 40) return 'Use 2 to 40 characters';
  if (!ALIAS_PATTERN.test(tidy)) {
    return 'Use letters, numbers, spaces, dots or hyphens';
  }
  if (aliases.some((saved) => normalizeName(saved) === normalizeName(tidy))) {
    return 'Already added';
  }
  return null;
};

/** Lowercase, no accents, single spaces: how the backend compares names. */
export const normalizeName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const wordsOf = (text: string) => text.split(/[^\p{L}]+/u).filter(Boolean);

const kindOf = (name: string) =>
  name.trim().split(/\s+/).length >= 2 ? 'FULL' : 'FIRST';

/**
 * Preview of the names a typed surname and the aliases add, built like the
 * backend does. They are never verified: only the server decides what is
 * allowed.
 */
export const previewNames = (
  allowedNames: ScheduleName[],
  firstName: string,
  lastName: string,
  aliases: string[] = [],
): ScheduleName[] => {
  const first = wordsOf(firstName);
  const last = wordsOf(lastName);
  const verified = allowedNames.filter((entry) => entry.verified);

  const given = first.join(' ');
  const fromSurname =
    first.length === 0 || last.length === 0
      ? []
      : [
          `${given} ${last.join(' ')}`,
          `${given} ${last[0]}`,
          `${first[0]} ${last[0]}`,
        ];

  const seen = new Set(verified.map((entry) => normalizeName(entry.name)));
  const fresh = (name: string) => {
    const key = normalizeName(name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  };

  const added = [
    ...fromSurname.filter(fresh).map(
      (name): ScheduleName => ({
        name,
        kind: 'FULL',
        origin: 'PROFILE',
        verified: false,
      }),
    ),
    ...aliases.filter(fresh).map(
      (name): ScheduleName => ({
        name,
        kind: kindOf(name),
        origin: 'ALIAS',
        verified: false,
      }),
    ),
  ];

  return [...verified, ...added];
};

/** Adds or removes one name, keeping the order the account offers them in. */
export const toggleName = (
  allowedNames: string[],
  selected: string[],
  name: string,
): string[] =>
  allowedNames.filter((allowed) =>
    allowed === name ? !selected.includes(allowed) : selected.includes(allowed),
  );

export const describeName = ({ kind, origin }: ScheduleName) => {
  if (origin === 'ALIAS') return 'Alias · always asks first';
  if (origin === 'PROFILE')
    return 'From the surname you added · always asks first';
  return kind === 'FULL' ? 'Full name' : 'First name only';
};

/** Monday first, as the week reads; the value is the weekday number the server uses. */
export const WEEKDAY_OPTIONS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
] as const;

/** Adds or removes a weekday, keeping the list sorted like the server stores it. */
export const toggleWeekday = (selected: number[], day: number): number[] =>
  (selected.includes(day)
    ? selected.filter((value) => value !== day)
    : [...selected, day]
  ).sort((a, b) => a - b);
