export const SYNC_SETTINGS_FORM_ID = 'sync-settings-form';

/** Adds or removes one name, keeping the order the account offers them in. */
export const toggleName = (
  allowedNames: string[],
  selected: string[],
  name: string,
): string[] =>
  allowedNames.filter((allowed) =>
    allowed === name ? !selected.includes(allowed) : selected.includes(allowed),
  );
