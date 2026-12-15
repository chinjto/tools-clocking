export type MonthlyMode =
  | 'calendar-month'
  | 'full-weeks-first-day'
  | 'full-weeks-last-day';

export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ReportingConfiguration {
  monthlyModeOverrides: Partial<Record<string, MonthlyMode>>;
  weekWorkingDayOverrides: Partial<Record<string, Weekday[]>>;
}

export const DEFAULT_REPORTING_CONFIGURATION: ReportingConfiguration = {
  monthlyModeOverrides: {},
  weekWorkingDayOverrides: {}
};

export const DEFAULT_WORKING_DAYS: Weekday[] = [1, 2, 3, 4, 5];

export function isMonthlyMode(value: unknown): value is MonthlyMode {
  return value === 'calendar-month'
    || value === 'full-weeks-first-day'
    || value === 'full-weeks-last-day';
}

export function isWeekdays(value: unknown): value is Weekday[] {
  return Array.isArray(value)
    && value.length > 0
    && value.every(day =>
      Number.isInteger(day) && day >= 1 && day <= 7
    )
    && new Set(value).size === value.length;
}
