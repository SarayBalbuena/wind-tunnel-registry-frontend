import { type ScheduleName } from '@services/syncService/sync.service.types.ts';

export const SYNC_SETTINGS_FORM_ID = 'sync-settings-form';

/** Lowercase, no accents, single spaces: how the backend compares names. */
export const normalizeName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const wordsOf = (text: string) => text.split(/[^\p{L}]+/u).filter(Boolean);

/**
 * Preview of the names a typed surname adds, built like the backend does.
 * They are never verified: only the server decides what is allowed.
 */
export const previewNames = (
  allowedNames: ScheduleName[],
  firstName: string,
  lastName: string,
): ScheduleName[] => {
  const first = wordsOf(firstName);
  const last = wordsOf(lastName);
  const verified = allowedNames.filter((entry) => entry.verified);
  if (first.length === 0 || last.length === 0) return verified;

  const given = first.join(' ');
  const candidates = [
    `${given} ${last.join(' ')}`,
    `${given} ${last[0]}`,
    `${first[0]} ${last[0]}`,
  ];

  const seen = new Set(verified.map((entry) => normalizeName(entry.name)));
  const added = candidates
    .filter((name) => {
      const key = normalizeName(name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((name): ScheduleName => ({ name, kind: 'FULL', verified: false }));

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

export const describeName = ({ kind, verified }: ScheduleName) => {
  if (!verified) return 'From the surname you added · always asks first';
  return kind === 'FULL' ? 'Full name' : 'First name only';
};
