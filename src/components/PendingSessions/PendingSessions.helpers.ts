import {
  type ConfirmReason,
  type PendingSlot,
  type SyncResult,
} from '@services/syncService/sync.service.types.ts';

/** "Thu 29 Oct 2026" from a YYYY-MM-DD date, independent of the time zone. */
export const formatSlotDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));

/** One line on what a sync did, e.g. "2 flights added · 1 to confirm". */
export const describeSync = ({ imported, pending, failedDays }: SyncResult) => {
  const parts = [
    imported
      ? `${imported} ${imported === 1 ? 'flight' : 'flights'} added`
      : '',
    pending ? `${pending} to confirm` : '',
    failedDays.length
      ? `${failedDays.length} ${failedDays.length === 1 ? 'day' : 'days'} could not be read`
      : '',
  ].filter(Boolean);

  return parts.length ? parts.join(' · ') : 'Everything is up to date';
};

const REASON_LABELS: Record<ConfirmReason, string> = {
  UNVERIFIED: 'Found with a surname or alias you added',
  OTHER_USER: 'Another account has the same name',
  DUPLICATE_NAME: 'Your name appears twice in this slot',
  FIRST_NAME: 'Found with your first name only',
  SHARED: 'Shared session',
};

const TYPE_LABELS: Record<PendingSlot['type'], string> = {
  INDIVIDUAL: '1-on-1',
  SHARED: 'Group',
};

/** "Group · 5 min · Shared session" */
export const describeSlot = ({ type, minutes, reason }: PendingSlot) =>
  [TYPE_LABELS[type], `${minutes} min`, reason ? REASON_LABELS[reason] : '']
    .filter(Boolean)
    .join(' · ');
