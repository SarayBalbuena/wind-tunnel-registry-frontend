import { type Entry } from '@services/entriesService/entries.service.types.ts';
import { getDateLocale } from '@/i18n/i18n.helpers.ts';
import { i18n } from '@/i18n/i18n.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEKS = 53;

const parseDate = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapDay {
  date: string;
  minutes: number;
  level: HeatmapLevel;
}

export interface HeatmapMonthLabel {
  /** 1-based grid column of the week that starts the month. */
  column: number;
  label: string;
}

export interface Heatmap {
  /** One column per week, Sunday first like GitHub. `null` is a day still to come. */
  weeks: (HeatmapDay | null)[][];
  months: HeatmapMonthLabel[];
  totalMinutes: number;
  flights: number;
}

const getLevel = (minutes: number, max: number): HeatmapLevel => {
  if (minutes <= 0 || max <= 0) return 0;
  const ratio = minutes / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
};

/**
 * The last 53 weeks ending with the week of `today` ("YYYY-MM-DD"), one cell
 * per day shaded by the minutes flown that day relative to the busiest day.
 */
export const buildHeatmap = (entries: Entry[], today: string): Heatmap => {
  const todayMs = parseDate(today);
  const lastSunday = todayMs - new Date(todayMs).getUTCDay() * DAY_MS;
  const firstSunday = lastSunday - (WEEKS - 1) * 7 * DAY_MS;
  const firstDate = toIso(firstSunday);

  const minutesByDate = new Map<string, number>();
  let flights = 0;
  let totalMinutes = 0;
  for (const entry of entries) {
    if (entry.date < firstDate || entry.date > today) continue;
    minutesByDate.set(
      entry.date,
      (minutesByDate.get(entry.date) ?? 0) + entry.minutes,
    );
    flights += 1;
    totalMinutes += entry.minutes;
  }

  const max = Math.max(0, ...minutesByDate.values());

  const weeks = Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const ms = firstSunday + (week * 7 + day) * DAY_MS;
      if (ms > todayMs) return null;

      const date = toIso(ms);
      const minutes = minutesByDate.get(date) ?? 0;
      return { date, minutes, level: getLevel(minutes, max) };
    }),
  );

  // A month label sits over the first week that starts in it. Labels too close
  // to the next one are dropped so they never overlap.
  const labels: HeatmapMonthLabel[] = [];
  let previousMonth = -1;
  for (let week = 0; week < WEEKS; week += 1) {
    const start = new Date(firstSunday + week * 7 * DAY_MS);
    const month = start.getUTCMonth();
    if (month !== previousMonth) {
      labels.push({
        column: week + 1,
        label: start.toLocaleDateString(getDateLocale(i18n.language), {
          month: 'short',
          timeZone: 'UTC',
        }),
      });
      previousMonth = month;
    }
  }
  const months = labels.filter(
    (item, index) =>
      index === labels.length - 1 ||
      labels[index + 1].column - item.column >= 3,
  );

  return { weeks, months, totalMinutes, flights };
};
