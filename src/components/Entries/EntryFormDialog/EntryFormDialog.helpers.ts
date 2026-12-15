import {
  type Entry,
  type EntryType,
} from '@services/entriesService/entries.service.types.ts';
import { type TFunction } from 'i18next';
import { type EntryFormValues } from './EntryFormDialog.types.ts';

export const ENTRY_FORM_ID = 'entry-form';
export const MINUTES_INPUT_ID = 'entry-form-minutes';

export const LAST_ENTRY_TYPE_KEY = 'wind-tunnel-logbook:last-entry-type';

/** Common session lengths offered as one-tap chips. */
export const MINUTES_PRESETS = [15, 20, 30, 45, 60] as const;

export const MAX_MINUTES = 24 * 60;

/** Local date as YYYY-MM-DD, `daysAgo` days before today. */
export const getLocalDateISO = (daysAgo = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

/** The type used for the previous new entry, if the browser remembers it. */
export const readLastEntryType = (): EntryType | null => {
  try {
    const value = window.localStorage.getItem(LAST_ENTRY_TYPE_KEY);
    return value === 'INDIVIDUAL' || value === 'SHARED' ? value : null;
  } catch {
    return null;
  }
};

export const saveLastEntryType = (type: EntryType) => {
  try {
    window.localStorage.setItem(LAST_ENTRY_TYPE_KEY, type);
  } catch {
    // Storage can be unavailable (private mode, quota): remembering is optional
  }
};

/** Values for a new entry: today, 15 min and the last type used. */
export const getDefaultEntryFormValues = (
  type: EntryType = 'INDIVIDUAL',
): EntryFormValues => ({
  type,
  date: getLocalDateISO(),
  minutes: 15,
  note: '',
  price: '',
});

export const getEntryFormValues = (
  entry: Entry | null,
  lastType: EntryType = 'INDIVIDUAL',
): EntryFormValues => {
  if (!entry) return getDefaultEntryFormValues(lastType);

  return {
    type: entry.type,
    date: entry.date,
    minutes: entry.minutes,
    note: entry.note ?? '',
    price: entry.price !== undefined ? String(entry.price) : '',
  };
};

/**
 * `clearPrice` is for edits: an emptied price field then sends `null` so the
 * backend drops the manual price; a new entry just leaves it out.
 */
export const buildEntryPayload = (
  values: EntryFormValues,
  { clearPrice = false }: { clearPrice?: boolean } = {},
) => {
  const hasPrice = values.price.trim() !== '';

  return {
    type: values.type,
    date: values.date,
    minutes: Number(values.minutes),
    note: values.note.trim(),
    ...(hasPrice && { price: Number(values.price) }),
    ...(!hasPrice && clearPrice && { price: null }),
  };
};

export const getEntryFormRules = (t: TFunction) =>
  ({
    type: {
      required: t('entries.form.errors.typeRequired'),
    },
    date: {
      required: t('entries.form.errors.dateRequired'),
    },
    minutes: {
      required: t('entries.form.errors.minutesRequired'),
      valueAsNumber: true,
      min: {
        value: 1,
        message: t('entries.form.errors.minutesMin'),
      },
      max: {
        value: MAX_MINUTES,
        message: t('entries.form.errors.minutesMax', { max: MAX_MINUTES }),
      },
    },
    note: {
      maxLength: {
        value: 300,
        message: t('entries.form.errors.noteMax'),
      },
    },
    price: {
      validate: (value: string) =>
        value.trim() === '' ||
        Number(value) >= 0 ||
        t('entries.form.errors.priceNegative'),
    },
  }) as const;
