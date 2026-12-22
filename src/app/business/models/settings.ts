import {
  MonthlyMode,
  Weekday
} from './reporting-configuration';
import {
  ContractualAdjustmentMode,
  NonWorkingPeriodType
} from './non-working-period';

export type ClockingRounding = 'none' | 'nearest-quarter';
export type ThemePreference = 'system' | 'light' | 'dark';
export type AbsenceAdjustmentPolicies = Partial<
Record<Exclude<NonWorkingPeriodType, 'Rest'>, ContractualAdjustmentMode>
>;

export interface Settings {
  weeklyWorkingMinutes: number;
  clockingRounding: ClockingRounding;
  monthlyReportingMode?: MonthlyMode;
  defaultWorkingDays?: Weekday[];
  themePreference?: ThemePreference;
  absenceAdjustmentPolicies?: AbsenceAdjustmentPolicies;
}
