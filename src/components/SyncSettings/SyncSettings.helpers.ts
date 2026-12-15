import { type ScheduleName } from '@services/syncService/sync.service.types.ts';
import { i18n } from '@/i18n/i18n.ts';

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
  if (tidy.length < 2 || tidy.length > 40)
    return i18n.t('syncSettings.alias.length');
  if (!ALIAS_PATTERN.test(tidy)) {
    return i18n.t('syncSettings.alias.characters');
  }
  if (aliases.some((saved) => normalizeName(saved) === normalizeName(tidy))) {
    return i18n.t('syncSettings.alias.duplicate');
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
  if (origin === 'ALIAS') return i18n.t('syncSettings.name.alias');
  if (origin === 'PROFILE') return i18n.t('syncSettings.name.profile');
  return kind === 'FULL'
    ? i18n.t('syncSettings.name.full')
    : i18n.t('syncSettings.name.first');
};

/** Monday first, as the week reads; the value is the weekday number the server uses. */
export const WEEKDAY_OPTIONS = [
  { value: 1, labelKey: 'sync.weekdays.1' },
  { value: 2, labelKey: 'sync.weekdays.2' },
  { value: 3, labelKey: 'sync.weekdays.3' },
  { value: 4, labelKey: 'sync.weekdays.4' },
  { value: 5, labelKey: 'sync.weekdays.5' },
  { value: 6, labelKey: 'sync.weekdays.6' },
  { value: 0, labelKey: 'sync.weekdays.0' },
] as const;

/** Adds or removes a weekday, keeping the list sorted like the server stores it. */
export const toggleWeekday = (selected: number[], day: number): number[] =>
  (selected.includes(day)
    ? selected.filter((value) => value !== day)
    : [...selected, day]
  ).sort((a, b) => a - b);
