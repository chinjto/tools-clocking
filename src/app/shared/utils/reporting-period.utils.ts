import {MonthlyMode, ReportingConfiguration} from '../../business/models/reporting-configuration';

export interface ReportingPeriod {
  year: number;
  month: number;
  mode: MonthlyMode;
  start: string;
  end: string;
  monthStart: string;
  monthEnd: string;
  weekStarts: string[];
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateString(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function getISOWeekStart(date: Date): Date {
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = result.getUTCDay() || 7;
  result.setUTCDate(result.getUTCDate() - day + 1);
  return result;
}

export function getISOWeekNumber(date: Date): number {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function normalizeMonthlyMode(mode: MonthlyMode): 'calendar'|'iso-weeks'|'overlap' {
  if (mode === 'calendar-month') return 'calendar';
  if (mode === 'iso-weeks' || mode === 'iso' || mode === 'four-five-four'
    || mode === 'four-four-five' || mode === 'five-four-four'
    || mode === '4-4-5' || mode === '4-5-4' || mode === '5-4-4') return 'iso-weeks';
  return mode === 'overlap' ? 'overlap' : 'calendar';
}

export function getReportingPeriod(
  yearOrDate: number|Date,
  month: number = 1,
  mode: MonthlyMode = 'calendar'
): ReportingPeriod {
  let year = typeof yearOrDate === 'number' ? yearOrDate : yearOrDate.getUTCFullYear();
  if (typeof yearOrDate !== 'number') month = yearOrDate.getUTCMonth() + 1;
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = new Date(Date.UTC(year, month, 0));
  const normalized = normalizeMonthlyMode(mode);

  let start = monthStart;
  let end = monthEnd;
  if (normalized === 'iso-weeks') {
    start = getISOWeekStart(monthStart);
    end = addDays(getISOWeekStart(monthEnd), 6);
  }

  const weekStarts: string[] = [];
  for (let cursor = getISOWeekStart(start); cursor <= end; cursor = addDays(cursor, 7)) {
    weekStarts.push(toDateString(cursor));
  }

  return {
    year,
    month,
    mode,
    start: toDateString(start),
    end: toDateString(end),
    monthStart: toDateString(monthStart),
    monthEnd: toDateString(monthEnd),
    weekStarts
  };
}

export function navigateReportingPeriod(
  yearOrDate: number|Date|ReportingPeriod,
  monthOrDelta: number = 1,
  deltaOrMode: number|MonthlyMode = 0,
  mode: MonthlyMode = 'calendar'
): ReportingPeriod {
  if (typeof yearOrDate === 'object' && 'year' in yearOrDate) {
    return navigateMonth(yearOrDate, monthOrDelta);
  }
  let year = typeof yearOrDate === 'number' ? yearOrDate : yearOrDate.getUTCFullYear();
  let month = typeof yearOrDate === 'number' ? monthOrDelta : yearOrDate.getUTCMonth() + 1;
  let delta = typeof yearOrDate === 'number'
    ? (typeof deltaOrMode === 'number' ? deltaOrMode : 0)
    : monthOrDelta;
  if (typeof deltaOrMode === 'string') mode = deltaOrMode;
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return getReportingPeriod(date.getUTCFullYear(), date.getUTCMonth() + 1, mode);
}

export function navigateMonth(period: ReportingPeriod, delta: number): ReportingPeriod {
  return navigateReportingPeriod(period.year, period.month, delta, period.mode);
}

export function getPreviousReportingPeriod(period: ReportingPeriod): ReportingPeriod {
  return navigateMonth(period, -1);
}

export function getNextReportingPeriod(period: ReportingPeriod): ReportingPeriod {
  return navigateMonth(period, 1);
}

export const getWeekStart = getISOWeekStart;

export function getMonthKey(year: number, month: number): string {
  return `${year}-${pad(month)}`;
}
