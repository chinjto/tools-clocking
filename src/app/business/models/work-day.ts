import {WorkSlot} from './work-slot';
import {NonWorkingPeriod} from './non-working-period';

export interface WorkDay {
  date: string; // YYYY-MM-DD
  slots: WorkSlot[];
  nonWorkingPeriods?: NonWorkingPeriod[];
}
