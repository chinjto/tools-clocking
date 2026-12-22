import {TimeSlot} from './time-slot';

export type NonWorkingPeriodType =
  | 'Rest'
  | 'PaidLeave'
  | 'SickLeave'
  | 'UnpaidLeave'
  | 'PublicHoliday'
  | 'OtherAbsence';

export type NonWorkingDurationResolution = 'automatic' | 'manual';
export type ContractualAdjustmentMode = 'none' | 'absence' | 'manual';

export interface NonWorkingPeriod {
  uuid: string;
  type: NonWorkingPeriodType;
  fullDay: boolean;
  timeSlot?: TimeSlot;
  durationResolution?: NonWorkingDurationResolution;
  durationMinutes: number | null;
  scheduleKnownNonWorking?: boolean;
  contractualAdjustmentMode?: ContractualAdjustmentMode;
  contractualAdjustmentMinutes: number;
}
