import { type Entry } from '@services/entriesService/entries.service.types.ts';
import { describe, expect, it } from 'vitest';
import { buildHeatmap, WEEKS } from './ActivityHeatmap.helpers.ts';

const entry = (date: string, minutes: number): Entry => ({
  id: `${date}-${minutes}`,
  type: 'INDIVIDUAL',
  date,
  minutes,
});

// 2026-03-11 is a Wednesday
const TODAY = '2026-03-11';

describe('buildHeatmap', () => {
  it('should build 53 weeks of 7 days, leaving the days to come empty', () => {
    const { weeks } = buildHeatmap([], TODAY);

    expect(weeks).toHaveLength(WEEKS);
    expect(weeks.every((week) => week.length === 7)).toBe(true);

    const lastWeek = weeks[WEEKS - 1];
    // Sunday, Monday, Tuesday and Wednesday (today) exist; the rest has not happened
    expect(lastWeek.map((day) => day?.date ?? null)).toEqual([
      '2026-03-08',
      '2026-03-09',
      '2026-03-10',
      '2026-03-11',
      null,
      null,
      null,
    ]);
  });

  it('should sum the minutes of a day and shade by the busiest day', () => {
    const { weeks, flights, totalMinutes } = buildHeatmap(
      [
        entry('2026-03-09', 20),
        entry('2026-03-09', 20),
        entry('2026-03-10', 10),
      ],
      TODAY,
    );
    const lastWeek = weeks[WEEKS - 1];

    expect(lastWeek[1]).toMatchObject({ minutes: 40, level: 4 });
    expect(lastWeek[2]).toMatchObject({ minutes: 10, level: 1 });
    expect(lastWeek[3]).toMatchObject({ minutes: 0, level: 0 });
    expect(flights).toBe(3);
    expect(totalMinutes).toBe(50);
  });

  it('should ignore flights older than the window or in the future', () => {
    const { flights } = buildHeatmap(
      [
        entry('2024-01-01', 30),
        entry('2026-12-31', 30),
        entry('2026-03-10', 5),
      ],
      TODAY,
    );

    expect(flights).toBe(1);
  });

  it('should label months without overlapping labels', () => {
    const { months } = buildHeatmap([], TODAY);

    expect(months.at(-1)?.label).toBe('Mar');
    for (let i = 1; i < months.length; i += 1) {
      expect(months[i].column - months[i - 1].column).toBeGreaterThanOrEqual(3);
    }
  });
});
