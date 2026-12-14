import {TimeSlot} from '../../business/models/time-slot';
import {WorkSlot} from '../../business/models/work-slot';

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function computeDuration(slot: TimeSlot|undefined): number | null {
  if (!slot || !slot.start || !slot.end) {
    return null;
  }

  return (toMinutes(slot.end) - toMinutes(slot.start) + 1440) % 1440;
}

export function computeTotalDuration(slots: (TimeSlot|undefined)[]): number {
  return slots.reduce(
    (total, slot) => total + (computeDuration(slot) ?? 0),
    0
  );
}

export function computeProjectedDuration(slots: WorkSlot[]): number {
  return computeTotalDuration(
    slots.map(slot => {
      const start = slot.actual?.start || slot.scheduled?.start;
      const end = slot.actual?.end || slot.scheduled?.end;

      return start && end ? { start, end } : undefined;
    })
  );
}
