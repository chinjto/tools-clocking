import {
  MonthlyMode,
  Weekday
} from './reporting-configuration';

export type ClockingRounding = 'none' | 'nearest-quarter';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  weeklyWorkingMinutes: number;
  clockingRounding: ClockingRounding;
  monthlyReportingMode?: MonthlyMode;
  defaultWorkingDays?: Weekday[];
  themePreference?: ThemePreference;
}
