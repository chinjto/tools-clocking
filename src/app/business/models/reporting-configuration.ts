export type MonthlyMode =
  | 'calendar'
  | 'calendar-month'
  | 'iso-weeks'
  | 'iso'
  | 'overlap'
  | 'four-five-four'
  | 'four-four-five'
  | 'five-four-four'
  | '4-4-5'
  | '4-5-4'
  | '5-4-4';

export interface ReportingConfiguration {
  monthlyMode: MonthlyMode;
  monthlyModeOverrides: Record<string, MonthlyMode>;
  workingDays: number[];
  weekWorkingDayOverrides: Record<string, number[]>;
  workingWeekDays?: number[];
  sharedWeekWorkingDays?: Record<string, number[]>;
}

export const DEFAULT_REPORTING_CONFIGURATION: ReportingConfiguration = {
  monthlyMode: 'calendar',
  monthlyModeOverrides: {},
  workingDays: [1, 2, 3, 4, 5],
  weekWorkingDayOverrides: {}
};
