import {
  type PendingSlot,
  type SyncHistoryEstimate,
  type SyncHistoryStatus,
  type SyncResult,
} from '@services/syncService/sync.service.types.ts';
import { i18n } from '@/i18n/i18n.ts';

/** en-GB keeps the 24-hour clock and day-first dates English always had. */
const getLocale = () => (i18n.language === 'en' ? 'en-GB' : i18n.language);

const formatTime = (date: Date) =>
  new Intl.DateTimeFormat(getLocale(), {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

/** "Thu 29 Oct 2026" from a YYYY-MM-DD date, independent of the time zone. */
export const formatSlotDate = (date: string) =>
  new Intl.DateTimeFormat(getLocale(), {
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
  i18n.t('sync.block', { time: formatTime(until) });

/** One line on what a sync did, e.g. "2 flights added · 1 to confirm". */
export const describeSync = ({ imported, pending, failedDays }: SyncResult) => {
  const parts = [
    imported ? i18n.t('sync.flightsAdded', { count: imported }) : '',
    pending ? i18n.t('sync.toConfirm', { count: pending }) : '',
    failedDays.length
      ? i18n.t('sync.daysUnread', { count: failedDays.length })
      : '',
  ].filter(Boolean);

  return parts.length ? parts.join(' · ') : i18n.t('sync.upToDate');
};

/** "Scans need a pause between them. The next one can start at 18:30." */
export const describeScanPause = (until: Date) =>
  i18n.t('sync.scanPause', { time: formatTime(until) });

/** What a scan is about to do, for the confirmation: days, dates and time. */
export const describeEstimate = ({
  from,
  to,
  days,
  estimatedMinutes,
}: SyncHistoryEstimate) =>
  i18n.t('sync.estimate', {
    days: i18n.t('sync.dayCount', { count: days }),
    from: formatSlotDate(from),
    to: formatSlotDate(to),
    minutes: i18n.t('sync.minuteCount', { count: estimatedMinutes }),
  });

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
  if (running) return i18n.t('sync.history.scanning', { done, chunks });

  const parts = [
    imported ? i18n.t('sync.flightsAdded', { count: imported }) : '',
    pending ? i18n.t('sync.toConfirm', { count: pending }) : '',
    alreadyLogged
      ? i18n.t('sync.history.alreadyLogged', { count: alreadyLogged })
      : '',
    failedDays
      ? i18n.t('sync.history.daysUnreadRetry', { count: failedDays })
      : '',
  ].filter(Boolean);

  const summary = parts.length
    ? parts.join(' · ')
    : i18n.t('sync.history.nothingNew');
  const values = { done, chunks, summary };
  if (stopped === 'CANCELLED') return i18n.t('sync.history.stopped', values);
  if (stopped === 'UNREACHABLE') {
    return i18n.t('sync.history.unreachable', values);
  }
  if (stopped === 'LIMIT') return i18n.t('sync.history.limit', values);
  return i18n.t('sync.history.finished', { summary });
};

/**
 * What the sync does and does not do, in one sentence per fact:
 * "Only Thursdays are read. Nothing syncs by itself: press Sync now after you fly."
 */
export const describeSchedule = (weekdays: number[], autoSync: boolean) => {
  const names = [...new Set(weekdays)]
    .sort((a, b) => a - b)
    .filter((day) => day >= 0 && day <= 6)
    .map((day) => i18n.t(`sync.weekdaysPlural.${day}`));
  const days =
    names.length === 0 || names.length === 7
      ? i18n.t('sync.schedule.everyDay')
      : i18n.t('sync.schedule.only', {
          days: names.join(` ${i18n.t('sync.schedule.and')} `),
        });

  return autoSync
    ? i18n.t('sync.schedule.auto', { days })
    : i18n.t('sync.schedule.manual', { days });
};

/** "Group · 5 min · Shared session" */
export const describeSlot = ({ type, minutes, reason }: PendingSlot) =>
  [
    i18n.t(
      type === 'INDIVIDUAL' ? 'entries.type.individual' : 'entries.type.shared',
    ),
    `${minutes} min`,
    reason ? i18n.t(`sync.reasons.${reason}`) : '',
  ]
    .filter(Boolean)
    .join(' · ');

/** First day the tunnel schedule can be read (start of the logbook). */
export const HISTORY_START = '2023-09-23';
/** Longest range on request: about six months, like one scan of the history. */
export const MAX_RANGE_DAYS = 186;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Today as YYYY-MM-DD in UTC, like the server. */
export const isoToday = (now = Date.now()) =>
  new Date(now).toISOString().slice(0, 10);

/** Days from `from` to `to`, both included. */
export const daysInRange = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1;

/** `date` moved by `days` (YYYY-MM-DD). */
export const addDays = (date: string, days: number) =>
  isoToday(Date.parse(date) + days * DAY_MS);

/** Why a range to scan is not valid, translated, or null when it is. */
export const rangeError = (from: string, to: string, today = isoToday()) => {
  if (!from || !to) return i18n.t('pending.range.missing');
  if (from < HISTORY_START)
    return i18n.t('pending.range.beforeStart', {
      date: formatSlotDate(HISTORY_START),
    });
  if (to > today) return i18n.t('pending.range.future');
  if (from > to) return i18n.t('pending.range.order');
  if (daysInRange(from, to) > MAX_RANGE_DAYS)
    return i18n.t('pending.range.tooLong', { days: MAX_RANGE_DAYS });
  return null;
};
