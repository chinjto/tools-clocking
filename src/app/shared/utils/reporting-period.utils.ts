import {MonthlyMode} from '../../business/models/reporting-configuration';

export interface ReportingPeriod {
  year: number;
  month: number;
  mode: MonthlyMode;
  start: string;
  end: string;
  weekStarts: string[];
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getWeekStart(date: Date): Date {
  const result = new Date(date);
  const weekday = result.getDay() || 7;
  result.setDate(result.getDate() - weekday + 1);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function getISOWeekNumber(date: Date): number {
  const value = new Date(Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ));
  const weekday = value.getUTCDay() || 7;
  value.setUTCDate(value.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(value.getUTCFullYear(), 0, 1));
  return Math.ceil(
    (((value.getTime() - yearStart.getTime()) / 86400000) + 1) / 7
  );
}

export function getReportingPeriod(
  year: number,
  month: number,
  mode: MonthlyMode = 'calendar-month'
): ReportingPeriod {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);
  let start = monthStart;
  let end = monthEnd;

  if (mode === 'full-weeks-first-day') {
    start = getWeekStart(monthStart);
    if (start.getMonth() !== monthStart.getMonth()) {
      start = addDays(start, 7);
    }
    end = addDays(getWeekStart(monthEnd), 6);
  } else if (mode === 'full-weeks-last-day') {
    const firstSundayOffset = (7 - monthStart.getDay()) % 7;
    start = addDays(monthStart, firstSundayOffset - 6);

    const lastSunday = addDays(monthEnd, -(monthEnd.getDay() % 7));
    end = lastSunday;
  }

  const weekStarts: string[] = [];
  for (
    let cursor = getWeekStart(start);
    cursor <= end;
    cursor = addDays(cursor, 7)
  ) {
    weekStarts.push(formatDate(cursor));
  }

  return {
    year,
    month,
    mode,
    start: formatDate(start),
    end: formatDate(end),
    weekStarts
  };
}

export function addMonths(
  year: number,
  month: number,
  amount: number
): {year: number; month: number} {
  const date = new Date(year, month - 1 + amount, 1);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1
  };
}

export function getMonthKey(year: number, month: number): string {
  return `${year}-${pad(month)}`;
}

export function getReportingCoverageWarnings(
  current: ReportingPeriod,
  previous: ReportingPeriod,
  next: ReportingPeriod
): {type: 'overlap' | 'gap'; before: ReportingPeriod; after: ReportingPeriod}[] {
  const warnings: {
    type: 'overlap' | 'gap';
    before: ReportingPeriod;
    after: ReportingPeriod;
  }[] = [];

  [
    [previous, current],
    [current, next]
  ].forEach(([before, after]) => {
    const expected = formatDate(addDays(parseDate(before.end), 1));
    if (after.start < expected) {
      warnings.push({type: 'overlap', before, after});
    } else if (after.start > expected) {
      warnings.push({type: 'gap', before, after});
    }
  });

  return warnings;
}
