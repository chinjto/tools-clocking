import {WorkDay} from './work-day';

export interface WorkWeek {
  weeklyContract: string; // hh:mm
  days: WorkDay[];
}
