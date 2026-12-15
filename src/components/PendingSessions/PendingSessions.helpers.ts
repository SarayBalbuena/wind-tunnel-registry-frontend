import {
  type ConfirmReason,
  type PendingSlot,
  type SyncHistoryEstimate,
  type SyncHistoryStatus,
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

/** The block end as a Date while it still lasts; undefined otherwise. */
export const activeBlock = (blockedUntil?: string, now = Date.now()) => {
  const until = blockedUntil ? Date.parse(blockedUntil) : Number.NaN;
  return until > now ? new Date(until) : undefined;
};

/** "The tunnel is not answering requests right now. Syncing resumes after 18:30." */
export const describeBlock = (until: Date) =>
  `The tunnel is not accepting requests right now. Syncing is paused until ${new Intl.DateTimeFormat(
    'en-GB',
    { hour: '2-digit', minute: '2-digit' },
  ).format(until)}.`;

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

/** "Scans need a pause between them. The next one can start at 18:30." */
export const describeScanPause = (until: Date) =>
  `Scans need a pause between them. The next one can start at ${new Intl.DateTimeFormat(
    'en-GB',
    { hour: '2-digit', minute: '2-digit' },
  ).format(until)}.`;

/** What a scan is about to do, for the confirmation: days, dates and time. */
export const describeEstimate = ({
  from,
  to,
  days,
  estimatedMinutes,
}: SyncHistoryEstimate) =>
  `It will read ${days} ${days === 1 ? 'day' : 'days'} of the tunnel schedule, from ${formatSlotDate(from)} to ${formatSlotDate(to)}, in about ${estimatedMinutes} ${estimatedMinutes === 1 ? 'minute' : 'minutes'}. Days already read before are not asked again. Run it again to continue with the next period.`;

/** "Scanning the schedule… 12 of 38" while running; the totals once done. */
export const describeHistory = ({
  running,
  chunks,
  done,
  imported,
  pending,
  alreadyLogged,
  failedDays,
  stopped,
}: SyncHistoryStatus) => {
  if (running) return `Scanning the schedule… ${done} of ${chunks}`;

  const parts = [
    imported
      ? `${imported} ${imported === 1 ? 'flight' : 'flights'} added`
      : '',
    pending ? `${pending} to confirm` : '',
    alreadyLogged ? `${alreadyLogged} already in your logbook` : '',
    failedDays
      ? `${failedDays} ${failedDays === 1 ? 'day' : 'days'} could not be read, scan again to retry`
      : '',
  ].filter(Boolean);

  const summary = parts.length ? parts.join(' · ') : 'nothing new found';
  if (stopped === 'CANCELLED') {
    return `Scan stopped at ${done} of ${chunks}: ${summary}`;
  }
  if (stopped === 'UNREACHABLE') {
    return `The tunnel stopped answering, scan paused at ${done} of ${chunks}: ${summary}`;
  }
  if (stopped === 'LIMIT') {
    return `Scan paused at ${done} of ${chunks} because the hourly limit of requests to the tunnel was reached. Run it again later: ${summary}`;
  }
  return `Scan finished: ${summary}`;
};

const WEEKDAYS = [
  'Sundays',
  'Mondays',
  'Tuesdays',
  'Wednesdays',
  'Thursdays',
  'Fridays',
  'Saturdays',
];

/**
 * What the sync does and does not do, in one sentence per fact:
 * "Only Thursdays are read. Nothing syncs by itself: press Sync now after you fly."
 */
export const describeSchedule = (weekdays: number[], autoSync: boolean) => {
  const names = [...new Set(weekdays)]
    .sort((a, b) => a - b)
    .map((day) => WEEKDAYS[day])
    .filter(Boolean);
  const days =
    names.length === 0 || names.length === 7
      ? 'Every day is read.'
      : `Only ${names.join(' and ')} are read.`;

  return autoSync
    ? `${days} It also syncs by itself every morning.`
    : `${days} Nothing syncs by itself: press Sync now after you fly.`;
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
