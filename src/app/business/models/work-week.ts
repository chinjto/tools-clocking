import {WorkDay} from './work-day';

export interface WorkWeek {
  weeklyContract: number;
  days: WorkDay[];
}
