import {TimeSlot} from './time-slot';

export type NonWorkingPeriodType =
  | 'Rest'
  | 'PaidLeave'
  | 'SickLeave'
  | 'UnpaidLeave'
  | 'PublicHoliday'
  | 'OtherAbsence';

export interface NonWorkingPeriod {
  uuid: string;
  type: NonWorkingPeriodType;
  fullDay: boolean;
  timeSlot?: TimeSlot;
  durationMinutes: number | null;
  contractualAdjustmentMinutes: number;
}
