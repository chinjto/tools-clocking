import {
  MonthlyMode,
  Weekday
} from './reporting-configuration';

export type ClockingRounding = 'none' | 'nearest-quarter';

export interface Settings {
  weeklyWorkingMinutes: number;
  clockingRounding: ClockingRounding;
  monthlyReportingMode?: MonthlyMode;
  defaultWorkingDays?: Weekday[];
}
