import {WorkSlot} from './work-slot';

export interface WorkDay {
  date: string; // YYYY-MM-DD
  slots: WorkSlot[];
}
