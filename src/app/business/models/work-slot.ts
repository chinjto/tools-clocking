import {TimeSlot} from './time-slot';

export interface WorkSlot {
  uuid: string;
  scheduled?: TimeSlot;
  actual?: TimeSlot;
  cancelled?: boolean;
}
