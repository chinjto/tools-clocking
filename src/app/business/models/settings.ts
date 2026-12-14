export type ClockingRounding = 'none' | 'nearest-quarter';

export interface Settings {
  weeklyWorkingMinutes: number;
  clockingRounding: ClockingRounding;
}
